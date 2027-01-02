/* Wave: the SolTrans app (wave.html). Plan · Map · Ride · Tickets · Settings.
   Built around one question: which train, from where, and do I have a ticket? The app opens on From › Where to?,
   with a sign for each connection you've saved (when it leaves, platform, ticket). The journey is a list of steps with
   the ticket at the end. Map has the whole network with its live trains, and the Grid's own map. Tickets sells what the
   website sells, through the same shop (tickets.js), as a sheet.
   Runs on the shared engine: core.js (stations, lines, planner schedule, maps), pages.js (boards, recents, service
   status), live.js (delays, train positions), fares.js and tickets.js (prices, shop, wallet, sounds),
   saved.js (saved connections) and icons.js.

   Wave Ride works like SBB EasyRide: swipe to check in at a station, ride, swipe to check out. Wave follows the train
   you're on through the (fictional) timetable and charges the best fare for the trip you actually took.
   Location is simulated: the network is in California, you probably aren't. Wave uses your usual station instead.

   Routes: #plan (home) · #plan/results[/<from>/<to>] · #plan/j/<n> · #pick/<to|from|board|ride> · #board[/<station>]
   · #map[/grid] · #ride · #tickets · #settings */
state.view = 'wave';
(() => {
  const qs = s => document.querySelector(s);
  const view = qs('#view'), layer = qs('#layer');
  // both ends of the trip: a station's key or a place's token (door.js). A.from and A.to are always stations, for a place the
  // closest one; A.a and A.b are what was picked
  const END = { a: null, b: null, from: null, to: null };
  const putEnd = (x, k, v) => { END[x] = v; END[k] = isPlace(v) ? endStation(v) : v; };
  const A = { get from() { return END.from; }, set from(v) { putEnd('a', 'from', v); }, get to() { return END.to; }, set to(v) { putEnd('b', 'to', v); },
    get a() { return END.a; }, get b() { return END.b; }, mode: 'now', quick: 0, t: nowHM(), res: [], card: 0, fromRes: true, timer: null, tab: 'plan', shop: 'day', net: null, fresh: null, date: null, wrap: false };

  // ---------- helpers ----------
  const keyByName = n => Object.keys(AT).find(k => stName(k) === n);
  // the station you use most: one you've started from on at least three different days, so a single trip from the airport
  // doesn't move you there. { station: [days, last day] }
  const USUAL_KEY = 'soltrans.wave.usual', USUAL_DAYS = 3;
  const usualDays = () => { try { return JSON.parse(localStorage.getItem(USUAL_KEY) || '{}'); } catch (e) { return {}; } };
  function useStation(k) {
    if (k === null || k === undefined || !ST[k]) return;
    const u = usualDays(), [n, last] = u[k] || [0, ''];
    if (last === todayISO()) return;
    u[k] = [n + 1, todayISO()];
    localStorage.setItem(USUAL_KEY, JSON.stringify(u));
  }
  const HOME_KEY = 'soltrans.wave.home'; // your station, if you set one in Settings
  const homeSet = () => { try { const k = localStorage.getItem(HOME_KEY); return k && ST[k] && AT[k] ? k : null; } catch (e) { return null; } };
  function homeKnown() { // your station: the one you set, else the one you use most, else none yet
    if (homeSet()) return homeSet();
    const best = Object.entries(usualDays()).filter(([k, u]) => ST[k] && AT[k] && u[0] >= USUAL_DAYS).sort((a, b) => b[1][0] - a[1][0])[0];
    return best ? best[0] : null;
  }
  function home() { // where a trip starts unless you say so: your station, else where you last started
    const h = homeKnown(); if (h) return h;
    const r = recents();
    return (r.trips[0] && r.trips[0].from) || r.stations[0] || keyByName('Union Station') || Object.keys(AT)[0];
  }
  const homeStop = () => endStation(home()); // the same as a station: home() can be an address (door.js)
  // a line colour so light it melts into the cream page (the LAX shuttles' #e9e9e9) gets an outline
  const pale = L => { const n = parseInt(L.color.slice(1), 16); return (0.299 * (n >> 16) + 0.587 * (n >> 8 & 255) + 0.114 * (n & 255)) > 205; };
  const B = L => `<span class="b${pale(L) ? ' pale' : ''}" style="background:${L.color};color:${L.fg}">${esc(L.badge)}</span>`;
  // a platform: always says so ("Pl. 14"), so the text around it doesn't have to
  const P = (p, cls = '') => p ? `<span class="pl tag ${cls}" aria-label="Platform ${esc(String(p))}"><i aria-hidden="true">Pl.</i>${esc(String(p))}</span>` : '';
  const url = (a, b) => `plan/results/${encodeURIComponent(a)}/${encodeURIComponent(b)}`; // the results for a trip
  const sameEnd = (a, b) => isPlace(a) || isPlace(b) ? a === b : placeKeys(a).includes(String(b));
  const rides = j => j.legs.filter(x => !x.walk);
  const platOf = (x, end) => LINES[x.line].dirs[x.dir][end ? x.j : x.i].pl;
  const towards = x => { const d = LINES[x.line].dirs[x.dir]; return stName(d[d.length - 1].k); };
  // "in 5 min" / "leaving now" / "tomorrow" for a train that's already gone today (an earlier time was picked)
  function soon(t) { const d = t - nowSecs(); return d < -60 ? 'tomorrow' : d > 6 * 3600 ? '' : inMin(t) === 'now' ? 'leaving now' : `in ${inMin(t)}`; }
  function inMin(t) { const m = Math.round((t - nowSecs()) / 60); return m <= 0 ? 'now' : m < 60 ? `${m} min` : fmtDur(m * 60); }
  const mmss = s => { s = Math.max(0, Math.round(s)); return s >= 3600 ? fmtDur(s) : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  const changes = j => j.changes === 0 ? 'Direct' : `${j.changes} change${j.changes > 1 ? 's' : ''}`;
  function legDelay(x) {
    const r = PLANNER.routes[x.ri], S = sched().line(r.line);
    return typeof tripDelay === 'function' ? tripDelay(r.line, Math.round((x.t0 - S.first) / S.every)) : 0;
  }
  const issues = () => serviceStatus().issues;
  // Which day a connection in the results is on. A.date: the day picked (null = today); A.wrap: nothing ran any more that day,
  // so these are the first trains of the next one. A saved connection opened from the home screen means its next run
  const addDays = (iso, n) => { const d = new Date(iso + 'T12:00'); d.setDate(d.getDate() + n); return isoOf(d); };
  function dateOf(j) {
    if (!A.fromRes) return A.shared && A.shared.j === j && A.shared.date >= todayISO() ? A.shared.date : Saved.date(j);
    if (A.wrap) return addDays(A.date || todayISO(), 1);
    return A.date || Saved.date(j);
  }
  const isToday = j => dateOf(j) === todayISO();
  // "tomorrow", "Thu, Dec 24"
  const dayName = iso => iso === addDays(todayISO(), 1) ? 'tomorrow' : new Date(iso + 'T12:00').toLocaleDateString(window.SOLTRANS_LANG || 'en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  const lateOf = (x, j) => isToday(j) ? legDelay(x) : 0; // delays are today's
  // from one shown time to another: the minutes between the two as they're printed
  const span = (a, b) => fmtDur((Math.round(b / 60) - Math.round(a / 60)) * 60);
  function trouble(j) { // delays or works on this journey's lines only
    const I = issues();
    return rides(j).map(x => LINES[x.line]).filter((L, n, a) => I.has(L.i) && a.indexOf(L) === n);
  }
  function planTime() {
    const S = sched();
    let T = A.mode === 'now' ? nowSecs() : hm2s(A.t);
    if (S.last >= 86400 && T < S.first && T + 86400 <= S.last) T += 86400;
    return T;
  }
  const schedule = () => (Access.wanted() ? Access.sched(sched()) : sched());
  function plan(from, to, T = nowSecs()) {
    const S = schedule(), f = Door.ends(from, 'first'), t = Door.ends(to, 'last');
    return PLANNER.plan(f, t, T, S, 1800)[0] || PLANNER.plan(f, t, T, S)[0] || null;
  }
  // what this rider pays: a ticket they already have, a pass that covers it (or nothing to pay), or a price. For the
  // connection's next run: a train that has left today is priced, and bought, for tomorrow
  function fare(j, date = Saved.date(j)) {
    const have = ticketFor(j, date);
    if (have) return { state: 'have', ticket: have, date };
    const q = FARES.quote(j, { ...DEFAULT_FARE(), date });
    if (q.total > 0) return { state: 'pay', price: q.total, q, date };
    const notes = q.parts.flatMap(p => p.notes || []);
    const pass = FARES.passesOn(date).find(p => notes.includes(FARES.PASSES[p.product].name));
    return { state: 'covered', pass, date, note: pass ? `Covered by your ${FARES.PASSES[pass.product].name}` : notes.some(n => /^Capped/.test(n)) ? 'Day cap reached' : 'Free ride' };
  }
  function journeyLine(j) { // "L1 › Washington/Long Beach › A"
    const R = rides(j);
    return R.map((x, n) => `${B(LINES[x.line])}${n < R.length - 1 ? `<span class="via">${esc(stName(R[n + 1].from))}</span>` : ''}`).join('');
  }
  const BAR_NOTCH = () => localStorage.getItem('soltrans.wave.bar') === 'notch';
  function bar(j) {
    // a thin track, laid out by time: each train is as long as it rides but never shorter than its name; a walk is
    // the walking figure; a change is a gap (or a notch, Settings › Testing)
    const parts = [], end = l => l ? parts.push(`<b class="wk" style="flex-grow:${l.secs}">${ms(Door.MODES[l.mode].icon, 18)}</b>`) : 0; let cur = j.dep, walked = false;
    end(j.first);
    j.legs.forEach(x => {
      if (x.walk) { parts.push(`<b class="wk" style="flex-grow:${Math.max(1, x.w || 0)}">${ms('directions_walk', 18)}</b>`); cur += x.w || 0; walked = true; return; }
      if (parts.length && x.dep > cur) parts.push(`<s style="flex-grow:${x.dep - cur}">${BAR_NOTCH() && !walked ? '<b class="nt"></b>' : ''}</s>`);
      const L = LINES[x.line];
      parts.push(`<i class="${pale(L) ? 'pale' : ''}" style="flex-grow:${Math.max(60, x.arr - x.dep)};background:${L.color};color:${L.fg}">${esc(L.badge)}</i>`);
      cur = x.arr; walked = false;
    });
    end(j.last);
    return `<div class="jb" aria-hidden="true">${parts.join('')}</div>`;
  }


  // ---------- the shell: top bar, tabs, the live ride bar ----------
  function walletChip() {
    const today = todayISO();
    const pass = TICKETS.find(t => t.kind === 'pass' && t.start <= today && today <= t.end);
    const tk = TICKETS.find(t => t.kind !== 'pass' && t.date === today);
    if (pass) return `<button class="chip ok" data-x="show" data-id="${pass.id}"><i></i>${esc(passName(pass))}</button>`;
    if (tk) return `<button class="chip ok" data-x="show" data-id="${tk.id}"><i></i>Ticket · ${clock(tk.dep)}</button>`;
    return '';
  }
  const passName = t => t.product === 'mountain' ? 'Mountain Pass' : FARES.PASSES[t.product] ? FARES.PASSES[t.product].name : 'Pass';
  // title '' = the home bar (Wave mark, theme); back = a route; act = what sits on the right (default: today's ticket)
  const top = (title, back, act) => `<header class="top ${!back && title ? 'root' : ''}">${back ? `<a class="back" href="#${back}" aria-label="Back">${ms('arrow_back', 24)}</a>` : title ? '' : '<span class="mark"><img src="assets/icons/wave.svg" alt="" width="28" height="28">Wave</span>'}
    ${title ? `<h1>${title}</h1>` : '<span class="grow"></span>'}${act !== undefined ? act : walletChip()}</header>`;
  function paint(html) {
    view.innerHTML = html;
    const s = view.querySelector('.scroll'); if (s) s.scrollTop = 0;
    Trains.settle(view);
    if (window.Theme) Theme.apply();
  }
  function setTab(tab) {
    A.tab = tab;
    document.querySelectorAll('#tabs a').forEach(a => { const on = a.dataset.tab === tab; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    updateRideBar();
  }
  function updateRideBar() {
    const bar = qs('#rideBar'), dot = qs('#rideDot'), live = !!RIDE && RIDE.stage !== 'done';
    if (dot) dot.classList.toggle('on', live);
    if (!bar) return;
    const on = live && A.tab !== 'ride';
    bar.hidden = !on;
    if (!on) return;
    const what = RIDE.stage === 'onboard' ? (() => { const l = RIDE.legs[RIDE.legs.length - 1], t = legTimes(l); return `On board · ${B(t.L)} to ${esc(stName(t.d[t.d.length - 1].k))}`; })()
      : RIDE.stage === 'arrived' ? `Arrived at ${esc(stName(RIDE.at))} · swipe out` : `Checked in at ${esc(stName(RIDE.at))}`;
    bar.innerHTML = `<i></i><span>${what}</span><b>›</b>`;
  }

  // ---------- home: where to, then a sign for each trip you make ----------
  function homeView() {
    setTab('plan');
    if (A.from === null || !ST[A.from]) A.from = home();
    A.mode = 'now'; A.date = null; A.wrap = false; A.extras = false; A.edit = null; // a new trip starts from now, not from the last search's time
    const here = A.from, cards = Saved.list();
    A.card = Math.min(A.card, Math.max(0, cards.length - 1));
    const mine = [...new Set(cards.flatMap(c => trouble(c.j)))];
    paint(`${top('', '')}
      <div class="scroll">
        ${hello(here)}
        <section class="ask">
          <a class="here" href="#pick/from"><span class="dot"></span><span class="lbl">From</span><b>${esc(endName(A.a))}</b><small>Change</small></a>
          <a class="where" href="#pick/to"><span class="dot to"></span><span>Where to?</span></a>
        </section>
        ${laxMini(here)}
        ${mine.length ? `<p class="trouble">${SVG.warn}<span>Delays on ${mine.map(B).join(' ')} today. The times below include them.</span></p>` : ''}
        ${cards.length ? `<h2 class="h">Saved connections</h2><div class="signs" id="signs">${cards.map((c, n) => sign(c, n)).join('')}</div>
          ${cards.length > 1 ? `<div class="dots" aria-hidden="true">${cards.map((c, n) => `<i class="${n === A.card ? 'on' : ''}"></i>`).join('')}</div>` : ''}`
        : ''}
        ${recentHTML(cards)}
        <a class="ckin" href="#board/${here}">${SVG.board}<span><b>Departures</b>${esc(stName(here))}</span>${SVG.next}</a>
        ${statusBox(here)}
      </div>`);
    const s = qs('#signs');
    if (s) {
      s.scrollLeft = A.card * s.clientWidth;
      s.addEventListener('scroll', () => { const n = Math.round(s.scrollLeft / s.clientWidth); if (n !== A.card) { A.card = n; document.querySelectorAll('.dots i').forEach((d, i) => d.classList.toggle('on', i === n)); } }, { passive: true });
    }
    A.timer = setInterval(() => document.querySelectorAll('[data-left]').forEach(el => { el.textContent = inMin(+el.dataset.left); }), 15000);
    if (isLAX(here) && !layer.innerHTML && localStorage.getItem(LAX_KEY) !== todayISO()) laxPop();
  }

  // network status: lines through your station first, worst first; tap one for what's going on
  function statusBox(here) {
    const LV = { severe: ['Part closed', 0], minor: ['Delays', 1], works: ['Works', 2] };
    const mine = new Set(boardRows(placeKeys(here), nowSecs(), sched(), 40).map(x => x.L.i));
    const all = [...serviceStatus().issues].map(([i, x]) => ({ L: LINES[i], ...x })).filter(x => x.L && LV[x.level])
      .sort((a, b) => (mine.has(b.L.i) - mine.has(a.L.i)) || LV[a.level][1] - LV[b.level][1]);
    if (!all.length) return `<section class="status ok"><h2>${SVG.check}Good service on all lines</h2>${Sunny.svg({ mood: 'cheer', size: 52, spot: 'status' })}</section>`;
    const show = A.allStatus ? all : all.slice(0, 3), twin = L => LINES.some(o => o !== L && o.badge === L.badge); // there's an S2 in LA and one in San Diego
    return `<section class="status">${Sunny.svg({ mood: 'sorry', size: 52, spot: 'status' })}<h2>${SVG.warn}Service status</h2>
      ${show.map(x => `<details class="${x.level}"><summary>${B(x.L)}<b>${LV[x.level][0]}</b>${mine.has(x.L.i) ? '<small>your station</small>' : twin(x.L) ? `<small>${esc((FARES.OPS[FARES.opOf(x.L)] || { name: x.L.group.name }).name.replace('Transit ', ''))}</small>` : ''}${SVG.down}</summary><p>${esc(x.msg)}</p></details>`).join('')}
      ${all.length > show.length ? `<button class="all" data-x="all-status">${all.length - show.length} more</button>` : ''}</section>`;
  }

  // a friendly hello: the time of day, and the next train from your station in plain words
  function hello(here) {
    const h = new Date().getHours(), hi = h < 5 ? 'Good night' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
    const x = boardRows(placeKeys(here), nowSecs(), schedule(), 1)[0];
    return `<section class="hello ${LA16.golden() ? 'golden' : ''}"><div class="sky" aria-hidden="true"><i class="sun"></i>${typeof palmSVG === 'function' ? palmSVG({ sun: false, id: 'wh' }) : ''}</div>
      <p class="hi">${hi}</p>
      ${x ? `<p class="nx1">Next from <a href="#board/${here}">${esc(stName(here))}</a>: <a href="#plan/results/${here}/${x.dest}">${B(x.L)} to ${esc(stName(x.dest))}</a>, ${inMin(x.t) === 'now' ? '<b>leaving now</b>' : `in <b data-left="${x.t}">${inMin(x.t)}</b>`}</p>` : `<p class="nx1">No more trains from ${esc(stName(here))} tonight.</p>`}</section>`;
  }

  // ---------- just landed at LAX? When you start at one of LAX's stations: where people head first. It opens by itself once a day; closed, it's a small row ----------
  const LAX_KEY = 'soltrans.wave.lax'; // the day it last opened by itself
  const isLAX = k => k != null && ST[k] && /^LAX\b/.test(stName(k)) && !/Cargo/i.test(stName(k));
  const LAX_TO = [ // [where, what's there, station name] — by name, so a rebuild of the stations doesn't break it
    ['Downtown LA', 'Union Station, Little Tokyo, the Arts District', 'Union Station'],
    ['Hollywood', 'The Walk of Fame and Hollywood Boulevard', 'Hollywood/Highland'],
    ['Santa Monica', 'The pier and the beach', 'Santa Monica Pier'],
    ['Venice Beach', 'The boardwalk and the canals', 'Venice Beach'],
    ['Long Beach', 'Downtown and the waterfront', 'Downtown Long Beach'],
    ['Disneyland', 'Anaheim and the parks', 'Disneyland'],
    ['SoFi Stadium', 'Game days and concerts', 'SoFi Stadium'],
    ['Trains to other cities', 'ICE from Arts District, InterCity from Union Station', 'Arts District-La Grande'],
  ];
  const laxOpts = () => LAX_TO.map(([t, sub, st]) => [t, sub, keyByName(st)]).filter(o => o[2] !== undefined);
  const laxMini = here => isLAX(here) ? `<button class="laxmini" data-x="lax-open"><img src="assets/photos/lax.jpg" alt="" width="1280" height="853"><span><b>Just landed at LAX?</b><small>Where to head first</small></span>${SVG.next}</button>` : '';
  function laxPop() {
    localStorage.setItem(LAX_KEY, todayISO());
    layer.innerHTML = `<div class="veil" data-x="lax-close"></div><section class="pop" role="dialog" aria-modal="true" aria-labelledby="laxT">
      <div class="pop-img"><img src="assets/photos/lax.jpg" alt="The Theme Building at LAX by night" width="1280" height="853">
        <button class="pop-x" data-x="lax-close" aria-label="Close">${SVG.x}</button><small>Photo: Junkyardsparkle, CC0</small></div>
      <div class="pop-body">
        <h2 id="laxT">Just landed at LAX?</h2>
        <p class="sub">Welcome to Los Angeles. Where are you heading first?</p>
        <div class="list lax">${laxOpts().map(([t, sub, k], n) => `<button class="hit" data-x="lax-go" data-k="${k}"><b>${t}</b><small>${sub}</small><span class="nx" data-lax="${n}"></span></button>`).join('')}</div>
        <div class="two-btns"><a class="btn line" href="#tickets">Day passes</a><a class="btn line" href="#pick/to">Somewhere else</a></div>
      </div></section>`;
    setTimeout(() => layer.querySelector('.pop-x') && layer.querySelector('.pop-x').focus(), 30);
    // each row's next train, worked out after the popup is up so it opens at once
    laxOpts().forEach(([, , k], n) => setTimeout(() => {
      const el = layer.querySelector(`[data-lax="${n}"]`); if (!el) return;
      const j = plan(A.from, k, nowSecs());
      el.innerHTML = j ? `<b>${fmtDur(j.arr - j.dep)}</b><small>next ${clock(j.dep)}</small>` : '';
    }, 40 + n * 25));
  }
  // closing it shrinks it into its small row on the page
  function laxShut() {
    const pop = layer.querySelector('.pop'), mini = view.querySelector('.laxmini');
    const done = () => { if (pop && pop.isConnected) layer.innerHTML = ''; if (mini && mini.isConnected) mini.focus({ preventScroll: true }); };
    if (!pop || !mini || calm() || !pop.animate) return done();
    const a = pop.getBoundingClientRect(), b = mini.getBoundingClientRect();
    layer.querySelector('.veil').animate({ opacity: [1, 0] }, { duration: 260, fill: 'forwards' });
    pop.animate({ transform: ['translateY(-50%)', `translate(${b.left - a.left}px, calc(-50% + ${b.top - a.top}px)) scale(${b.width / a.width}, ${b.height / a.height})`], opacity: [1, 1, 0] },
      { duration: 280, easing: 'cubic-bezier(.4, 0, .2, 1)', fill: 'forwards' });
    setTimeout(done, 280);
  }
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  // the last places you looked up, one tap away, with the next train: nothing to save, the planner remembers them
  function recentHTML(cards) {
    const mine = new Set(cards.map(c => `${c.from}>${c.to}`));
    const list = recents().trips.filter(t => endOK(t.from) && endOK(t.to) && !mine.has(`${t.from}>${t.to}`)).slice(0, 3);
    if (!list.length) return cards.length ? '' : '<p class="hint">' + ms('star', 18) + '<span>Save a connection and it stays here, with its platform and ticket.</span></p>';
    return `<h2 class="h">Recent trips</h2><div class="list">${list.map(t => {
      const j = plan(t.from, t.to);
      return `<a class="hit" href="#${url(t.from, t.to)}"><b>${esc(endName(t.to))}</b><small>from ${esc(endName(t.from))}</small>${j ? `<span class="nxt"><b>${clock(doorDep(j))}</b><small>${fmtDur(doorArr(j) - doorDep(j))}</small></span>` : ''}</a>`;
    }).join('')}</div>`;
  }
  // one saved connection, as a sign: its next run, today's or tomorrow's
  function sign(c, n) {
    const j = c.j, first = rides(j)[0], f = fare(j), lead = j.first ? j.first.secs : 0, t = Saved.next(j) - lead, going = Saved.running(j), tomorrow = !going && t + lead >= 86400;
    const late = first && !tomorrow ? legDelay(first) : 0;
    const tick = f.state === 'pay' ? `<button class="btn amber" data-x="buy" data-id="${esc(c.id)}">Ticket ${money(f.price)}</button>`
      : f.state === 'have' ? `<button class="btn line" data-x="show" data-id="${f.ticket.id}">Show ticket</button>`
      : `<span class="covered">${SVG.check}<span>${esc(f.note)}</span></span>`;
    const big = going ? `<small>On its way</small><b class="sm">${clock(j.arr)}</b>`
      : tomorrow ? `<small>Tomorrow at</small><b>${clock(j.dep - lead)}</b>`
      : t - nowSecs() > 3600 ? `<small>${lead ? 'Set off at' : 'Leaves at'}</small><b>${clock(j.dep - lead)}</b>`
      : inMin(t) === 'now' ? `<small>${lead ? 'Set off' : 'Leaving'}</small><b>now</b>` : `<small>${lead ? 'Set off in' : 'Leaves in'}</small><b data-left="${t}">${inMin(t)}</b>`;
    return `<article class="sign">
      <button class="unsave" data-x="unsave" data-id="${esc(c.id)}" aria-label="Remove this connection">${ms('star', 22, true)}</button>
      <p class="k">From ${esc(j.first ? endName(j.first.place) : stName(c.from))} to</p><h3>${esc(j.last ? endName(j.last.place) : stName(c.to))}</h3>
      <div class="big"><div>${big}</div>
        <div class="right">${P(first && platOf(first), 'xl')}</div></div>
      <p class="times">${clock(j.dep)}${late >= 60 ? `<em>+${Math.round(late / 60)}</em>` : ''} → ${clock(j.arr)} · ${fmtDur(j.arr - j.dep)} · ${changes(j)}</p>
      <div class="route">${journeyLine(j)}</div>${endsLine(j)}
      <div class="acts">${tick}<button class="btn ghost" data-x="openj" data-id="${esc(c.id)}">Route ›</button></div>
      <a class="other" href="#${url(j.first ? j.first.place : c.from, j.last ? j.last.place : c.to)}">Other times</a>
    </article>`;
  }

  // ---------- when and step-free: one tidy line; the time choice opens in a sheet ----------
  // when: one row of chips. Now is the default; +15 / +30 / +1h are one tap; Later opens the phone's own time wheel
  function whenLabel() {
    if (A.mode === 'now') return 'Now';
    return `${A.mode === 'arr' ? 'Arrive' : 'Leave'} ${clock(hm2s(A.t))}`;
  }
  function whenRow() {
    const sf = Access.wanted();
    if (A.mode !== 'now' && !A.t) A.t = nowHM();
    return `<div class="opts whenbox">
      <div class="wrow"><div class="seg3" role="radiogroup" aria-label="When">${[['now', 'Now'], ['dep', 'Leave at'], ['arr', 'Arrive by']].map(([v, t]) =>
        `<button class="${A.mode === v ? 'on' : ''}" data-x="mode" data-v="${v}" role="radio" aria-checked="${A.mode === v}">${t}</button>`).join('')}</div>
        <button class="sfree ${sf ? 'on' : ''}" data-x="stepfree" aria-pressed="${sf}" aria-label="Step-free">${SVG.access}</button></div>
      ${A.mode !== 'now' ? `<div class="trow"><input class="tin day" type="date" id="day" value="${A.date || todayISO()}" min="${todayISO()}" aria-label="Travel date"></div><div class="trow"><button class="nudge" data-x="nudge" data-v="-15" aria-label="15 minutes earlier">${ms('remove', 20)}</button>
        <input class="tin" type="time" id="t" value="${A.t}" aria-label="${A.mode === 'arr' ? 'Arrive by' : 'Leave at'}">
        <button class="nudge" data-x="nudge" data-v="15" aria-label="15 minutes later">${ms('add', 20)}</button></div>` : ''}</div>`;
  }
  function refreshOpts() { if (A.route === 'pick') { const o = view.querySelector('.opts'); if (o) o.outerHTML = whenRow(); } else render(); }

  // ---------- pick a station: one field, at the top of a full screen ----------
  const PICK = { to: ['Where to?', 'plan'], from: ['From where?', 'plan'], board: ['Which station?', 'board'], ride: ['Where are you?', 'ride'], home: ['Your station', 'settings'], addhome: ['Home address', 'settings'], addwork: ['Work address', 'settings'] };
  function pickView(kind) {
    if (!PICK[kind]) kind = 'to';
    A.pick = kind;
    setTab(kind === 'ride' ? 'ride' : 'plan');
    if (A.from === null || !ST[A.from]) A.from = home();
    const back = kind === 'board' ? `board/${A.boardAt || A.from}` : A.edit && (kind === 'to' || kind === 'from') ? url(...A.edit) : PICK[kind][1];
    paint(`<header class="top"><a class="back" href="#${back}" aria-label="Back">${ms('arrow_back', 24)}</a><h1>${PICK[kind][0]}</h1></header>
      <div class="scroll">
        ${kind === 'to' ? `<a class="here flat" href="#pick/from"><span class="dot"></span><span class="lbl">From</span><b>${esc(endName(A.a))}</b><small>Change</small></a>` : ''}
        <label class="q">${SVG.search}<input id="q" placeholder="${/^add/.test(kind) ? 'Street and number' : TRIP.has(kind) ? 'Station, place or address' : 'Station, city or sight'}" autocomplete="off" spellcheck="false" enterkeyhint="search" aria-label="${PICK[kind][0]}"></label>
        ${kind === 'to' ? whenRow() : ''}
        <div id="hits">${hits('')}</div>
      </div>`);
    loadPlaces().then(() => { const f = qs('#q'); if (f && f.value.trim()) redoHits(f.value); });
    qs('#q').focus({ preventScroll: true }); // at once, still inside the tap: an iPhone only opens the keyboard then (see go)
  }
  // where a trip can start or end anywhere, not only at a station
  const TRIP = new Set(['to', 'from', 'addhome', 'addwork']);
  function hits(q) {
    const badges = L => L && L.length ? `<span class="hl">${L.slice(0, 3).map(B).join('')}${L.length > 3 ? `<i>+${L.length - 3}</i>` : ''}</span>` : '';
    const row = (k, name, sub, L) => `<button class="hit" data-x="picked" data-k="${esc(k)}"><b>${esc(name)}</b>${sub ? `<small>${sub}</small>` : ''}${badges(L)}</button>`;
    const trip = TRIP.has(A.pick), adding = /^add/.test(A.pick);
    if (trip && !adding && LA16.search(q)) return LA16.search(q); // an easter egg
    if (q.trim()) {
      const h = suggest(q, 10, endLL(A.a));
      const sub = x => !x.place ? esc(x.city || x.near || '') : [x.city && x.lat ? `<span>${esc(x.city)}</span>` : '', x.km ? `<span>${Door.howFar(x)}</span> <span>${esc(x.name)}</span>` : `<span>${esc(x.name)}</span>`].filter(Boolean).join(' · ');
      const list = h.map(x => row(trip && x.lat ? makePlace(x.place, x.lat, x.lon) : x.k, x.place || x.name, sub(x), x.lines)).join('');
      const F = trip && A.found && A.found.q === q.trim() ? A.found : null;
      const found = F && F.list ? F.list.map(x => { const c = closest(x.lat, x.lon); return row(makePlace(x.name, x.lat, x.lon), x.name, [x.sub ? `<span>${esc(x.sub)}</span>` : '', `<span>${Door.howFar(c)}</span> <span>${esc(stName(c.k))}</span>`].filter(Boolean).join(' · ')); }).join('') : '';
      const addr = !trip || q.trim().length < 4 ? '' : found ? `<h2 class="h">Addresses</h2><div class="list">${found}</div>`
        : F && F.busy ? '<p class="none left small" role="status">Looking up addresses…</p>'
        : F ? `<p class="none left small">${F.off ? 'Addresses can\'t be looked up right now. Try a station or a place.' : 'No address found.'}</p>`
        : `<button class="more left" data-x="addresses">Search street addresses</button>`;
      if (h.length || (trip && F)) return Door.looksLikeAddress(q) ? `${addr}${h.length ? `<h2 class="h">Stations and places</h2><div class="list">${list}</div>` : ''}` : `${h.length ? `<div class="list">${list}</div>` : ''}${addr}`;
    }
    if (adding) return '<p class="none left">Start typing the street and number. It\'s saved on this phone only.</p>';
    const my = Door.mine(), quick = trip ? `<div class="list quick"><button class="hit ico" data-x="locate">${ms('my_location', 21)}<b>My location</b></button>${[['home', 'Home'], ['work', 'Work']].map(([id, t]) =>
      my[id] ? `<button class="hit ico" data-x="picked" data-k="${esc(my[id])}">${ms(id, 21)}<b>${t}</b><small translate="no">${esc(endName(my[id]))}</small></button>` : '').join('')}</div>` : '';
    const r = recents(), seen = new Set(A.pick === 'to' ? [String(A.a)] : []);
    const rec = [...(A.pick === 'to' ? r.trips.map(t => t.to) : [home()]), ...r.stations].map(String).filter(k => (trip ? endOK(k) : !!ST[k]) && !seen.has(k) && seen.add(k)).slice(0, 5);
    const hubs = CITY_HUBS.map(h => [h.city, keyByName(h.st[0])]).filter(([, k]) => k !== undefined && !seen.has(String(k))).slice(0, 8);
    return `${q.trim() ? '<p class="none">No station or place by that name. Try a street, a neighborhood or a city:</p>' : quick}${rec.length ? `<h2 class="h">Recent</h2><div class="list">${rec.map(k => row(k, endName(k), isPlace(k) ? '' : String(k) === String(homeKnown()) ? 'Your station' : nearText(k))).join('')}</div>` : ''}
      <h2 class="h">Cities</h2><div class="list">${hubs.map(([c, k]) => row(k, c, stName(k) !== c ? esc(stName(k)) : '')).join('')}</div>`;
  }
  // the list for what's typed. An address is looked up online, but only when it looks like one or nothing here has that name
  function redoHits(q) {
    const box = qs('#hits'); if (!box) return;
    q = q.trim(); clearTimeout(A.lookT);
    if (TRIP.has(A.pick) && q.length >= 4 && q !== '2016' && !(A.found && A.found.q === q)) {
      A.found = null;
      if (Door.looksLikeAddress(q) || !find(plain(q)).length) { A.found = { q, busy: true }; A.lookT = setTimeout(() => lookUp(q), 450); }
    }
    box.innerHTML = hits(q);
  }
  async function lookUp(q) {
    A.found = { q, busy: true };
    let f; try { f = { q, list: await Door.addresses(q, endLL(A.a)) }; } catch (e) { f = { q, off: true }; }
    const i = qs('#q');
    if (!i || i.value.trim() !== q) return;
    A.found = f; qs('#hits').innerHTML = hits(q);
  }
  // k: a station's key, or a place's token
  function picked(k) {
    const kind = A.pick;
    if (kind === 'addhome' || kind === 'addwork') {
      const id = kind.slice(3), was = A.adding; A.adding = null;
      const t = isPlace(k) ? k : makePlace(stName(k), ...ll(k));
      Door.setMine(id, t);
      if (!was) return nav('settings');
      A.pick = was; return picked(t); // added from the search: it's what they were looking for
    }
    if (!TRIP.has(kind)) k = endStation(k);
    if (kind === 'from') { A.from = k; useStation(A.from); A.card = 0;
      if (A.edit && !sameEnd(k, A.edit[1])) return nav(url(k, A.edit[1])); // changed from the results: straight back to them
      return go('pick/to', true); }
    if (kind === 'board') { useStation(k); return nav('board/' + k); }
    if (kind === 'home') { localStorage.setItem(HOME_KEY, String(k)); A.from = k; return nav('settings'); }
    if (kind === 'ride') { R.from = k; R.plan = null; R.label = ''; return nav('ride'); }
    A.to = k; nav(url(A.a, k));
  }

  // ---------- which connections to show, and the extras (choose.js, shared with the website) ----------
  const { find: find1, SURF_KEY, SKI_KEY, ICE_KEY, withBoard, showRacks, surfArea, isICE, iceArea, hasICE, wantICE, skipICE, slopes, skiArea, withSki, skiRides, long } = Choose(A, { T: planTime, S: schedule, dateOf });
  const skiDay = () => A.date || todayISO();
  // The extras few people need, behind a plus over the results. One that's on stays in sight next to it. To add one:
  // another line here, and its own filter in compute(). Two that can't both be on share one button (halves): [value, label, on]
  const EXTRAS = [
    { id: 'surf', icon: SURF_SVG, label: 'Surf racks all the way', on: withBoard, offered: showRacks, toggle: () => localStorage.setItem(SURF_KEY, withBoard() ? '0' : '1') },
    { id: 'ski', get icon() { return SKI(skiDay()).svg; }, get label() { return SKI(skiDay()).racks; }, on: withSki, offered: skiArea, toggle: () => localStorage.setItem(SKI_KEY, withSki() ? '0' : '1') },
    { id: 'ice', get icon() { return ms('train', 17); }, offered: () => iceArea() || skipICE(), on: () => iceArea() && (wantICE() || skipICE()),
      halves: () => [['1', 'Only ICE', wantICE()], ['no', 'No ICE', skipICE()]], toggle: v => localStorage.setItem(ICE_KEY, localStorage.getItem(ICE_KEY) === v ? '0' : v) },
  ];
  // open: both halves in one pill. Closed: only the one that's on
  const halvesHTML = x => { const l = x.halves().filter(h => A.extras || h[2]), one = l.length === 1;
    const b = ([v, label, on], n) => `<button class="${one ? 'boardopt' : ''} ${on ? 'on' : ''}" data-x="extra" data-v="${x.id}" data-half="${v}" aria-pressed="${on}">${n ? '' : x.icon}<span>${label}</span></button>`;
    return one ? b(l[0], 0) : `<div class="boardopt halves ${x.on() ? 'held' : ''}" role="group" aria-label="ICE">${l.map(b).join('')}</div>`; };
  function extrasHTML() {
    const all = EXTRAS.filter(x => x.offered()), show = all.filter(x => A.extras || x.on());
    const ways = A.extras && door() ? waysHTML() : '';
    if (!all.length && !door()) return '';
    return `<div class="extras ${show.length || !A.res.length || A.wrap || ways || doorNotes() ? '' : 'tuck'}"><button class="plus ${A.extras ? 'open' : ''}" data-x="extras" aria-expanded="${!!A.extras}" aria-label="More options">${ms('add', 22)}</button>
      ${show.map(x => x.halves ? halvesHTML(x) : `<button class="boardopt ${x.on() ? 'on' : ''}" data-x="extra" data-v="${x.id}" aria-pressed="${x.on()}">${x.icon}<span>${x.label}</span></button>`).join('')}</div>${ways}`;
  }
  // ---------- door to door (door.js): how to get to the first station and from the last one ----------
  const door = () => isPlace(A.a) || isPlace(A.b);
  const WAY_ICONS = end => ['walk', 'bike', 'scooter', 'bus', 'car'].map(m => { const on = Door.prefs()[end].includes(m), t = Door.label({ mode: m, end });
    return `<button class="way ${on ? 'on' : ''}" data-x="way" data-end="${end}" data-v="${m}" aria-pressed="${on}">${ms(Door.MODES[m].icon, 22)}<span>${t}</span></button>`; }).join('');
  const walkMax = () => { const m = Door.prefs().max, W = Door.WALKS;
    return `<div class="wmax"><span>Longest walk</span><button class="nudge" data-x="maxwalk" data-v="-1" ${m === W[0] ? 'disabled' : ''} aria-label="Shorter">${ms('remove', 20)}</button><b>${m} min</b><button class="nudge" data-x="maxwalk" data-v="1" ${m === W[W.length - 1] ? 'disabled' : ''} aria-label="Longer">${ms('add', 20)}</button></div>`; };
  const waysHTML = (all = false) => `<div class="card ways">${all || isPlace(A.a) ? `<h3>To the first station</h3><div class="wayrow">${WAY_ICONS('first')}</div>` : ''}
      ${all || isPlace(A.b) ? `<h3>From the last station</h3><div class="wayrow">${WAY_ICONS('last')}</div>` : ''}${walkMax()}</div>`;
  // "Walk 8 min to Allen · Bus 12 min from Monterey", under a connection
  const endText = l => `${ms(Door.MODES[l.mode].icon, 16)}<span>${Door.label(l)} ${Door.minutes(l)} min</span> <span>${l.end === 'first' ? 'to' : 'from'} ${esc(stName(l.k))}</span>`;
  const endsLine = j => j.first || j.last ? `<p class="ends">${[j.first, j.last].filter(Boolean).map(l => `<span class="${l.far ? 'far' : ''}">${endText(l)}</span>`).join('')}</p>` : '';
  // over the results: what's being checked, a walk that's longer than they like, and when walking all the way is quicker
  function doorNotes() {
    if (!door()) return '';
    const far = A.res.length && A.res.every(j => [j.first, j.last].some(l => l && l.far)), foot = Door.onFoot(A.a, A.b), best = A.res.length ? Math.min(...mainRes().map(j => shownMin(j) * 60)) : Infinity;
    return `${foot && foot.secs < best * 1.15 ? `<p class="none left footit">${ms('directions_walk', 20)}<span><b>You can walk it: ${Math.round(foot.secs / 60)} min</b> <span>${fmtDist(foot.km, 1)} all the way</span></span></p>` : ''}${
      far && !A.checking ? '<p class="none left">No station within reach the way you like to travel. Choose more ways under the plus.</p>' : ''}${[Door.onlyTrains(A.a, 'first'), Door.onlyTrains(A.b, 'last')].map((n, i) => n ? `<p class="none left">${i ? 'Trains to' : 'Trains from'} <b translate="no">${esc(n)}</b>, <span>the closest station</span></p>` : '').join('')}`;
  }
  // travelling with a board: which of a connection's lines carry it
  function rackHTML(j) {
    const L = [...new Set(rides(j).map(x => LINES[x.line]))], no = L.filter(l => !hasSurf(l));
    const ski = L.filter(hasSki), K = SKI(dateOf(j));
    const S = L.length && withSki() ? `<p class="racks ${ski.length ? '' : 'part'}">${K.svg}<span>${!ski.length ? K.none : ski.length === L.length ? K.racks : K.on(esc(ski.map(l => l.badge).join(', ')))}</span></p>` : '';
    if (!L.length || !withBoard()) return S;
    return `${S}<p class="racks ${no.length ? 'part' : ''}">${SURF_SVG}<span>${!no.length ? 'Surf racks' : no.length === L.length ? 'No surf racks' : `No surf racks on ${esc(no.map(l => l.badge).join(', '))}`}</span></p>`;
  }

  // ---------- results: scan, pick ----------
  function results(f, t) {
    setTab('plan');
    const read = x => { try { return x === undefined ? x : decodeURIComponent(x); } catch (e) { return undefined; } };
    f = read(f); t = read(t);
    if (endOK(f) && endOK(t)) { A.from = f; A.to = t; }
    if (A.from === null || A.to === null) return nav('plan');
    A.fromRes = true; A.shared = null;
    compute();
    remember('trips', { from: A.a, to: A.b });
    paint(`${top(`<a class="to" href="#pick/to"><span>To ${esc(endName(A.b))}</span>${SVG.down}</a><a class="fr" href="#pick/from"><span>from ${esc(endName(A.a))}</span>${SVG.down}</a>`, 'plan', `<button class="swap" data-x="swap" aria-label="Swap from and to">${SVG.swap}</button>`)}
      <div class="scroll">
        ${whenRow()}
        <div id="conns">${connsHTML()}</div>
      </div>`);
    LA16.hill(A.a, A.b, planTime()); // an easter egg
  }
  // the quickest and the cheapest of the list. A trip you already have a ticket for has no price to compare
  // A.res is the list, then the other ways (A.alt) under it: one array, so every card opens, saves and swipes by its number
  const isAlt = j => !!A.alt && A.alt.has(j), mainRes = () => A.res.filter(j => !isAlt(j));
  function picks() {
    const res = mainRes();
    const fast = lowest(res.map(shownMin)), cheap = lowest(res.map(j => { const f = fare(j, dateOf(j)); return f.state === 'pay' ? f.price : f.state === 'have' ? null : 0; }));
    const quick = Math.min(...res.map(shownMin)), extra = j => shownMin(j) > quick ? `+${shownMin(j) - quick} min` : 'Just as fast';
    return A.res.map((j, n) => isAlt(j) ? [extra(j)] : [fast[n] ? 'Fastest' : '', cheap[n] ? 'Cheapest' : ''].filter(Boolean));
  }
  function connsHTML() {
    const others = A.res.some(isAlt);
    const best = A.res.length ? picks() : [], day = A.res.length ? dateOf(A.res[0]) : '';
    const none = A.noRacks ? '<p class="none left noracks">No connection has surf racks all the way. Each one below says which trains don\'t.</p>' : A.onlyICE ? '<p class="none left noracks">You can\'t get there without an ICE right now. These are the ones that go.</p>' : A.noICE ? '<p class="none left noracks">No ICE connection in the next hours. These are the other trains.</p>' : '';
    const cards = which => A.res.map((j, n) => {
      if (!which(j)) return '';
      const first = rides(j)[0], date = dateOf(j), f2 = fare(j, date), today = date === todayISO(), late = first ? lateOf(first, j) : 0, tr = today ? trouble(j) : [];
      return `<div class="connw" data-n="${n}">${swipeBack(j, f2)}<a class="conn ${LA16.mamba(j, A.b) ? 'mamba' : ''}" href="#plan/j/${n}" draggable="false">
        <div class="c1"><span class="t">${clock(doorDep(j))}${late >= 60 ? `<em>+${Math.round(late / 60)}</em>` : ''}</span><span class="in">${today ? soon(doorDep(j)) : esc(dayName(date))}</span><span class="t2">${clock(doorArr(j))}</span></div>
        ${bar(j)}${endsLine(j)}
        <div class="c3">${P(first && platOf(first), 'tag')}<span>${best[n].map(x => `<i class="best ${x === 'Cheapest' ? 'cheap' : isAlt(j) ? 'alt' : ''}">${x}</i>`).join('')}<span class="len">${span(doorDep(j), doorArr(j))} · <span>${changes(j)}</span></span>${tr.length ? ' · <em>delays</em>' : ''}</span>
          <b class="${f2.state === 'pay' ? '' : 'ok'}">${f2.state === 'pay' ? money(f2.price) : f2.state === 'have' ? 'Ticket ✓' : f2.pass ? 'Covered' : 'Free'}</b></div>${rackHTML(j)}</a>${starBtn(j, n)}</div>`;
    }).join('');
    return `${extrasHTML()}${doorNotes()}${none}${A.checking ? `<p class="checking" role="status"><span>${Sunny.svg({ size: 26, spot: 'checking' })}<span>Checking the real streets and buses…</span></span></p>` : ''}${A.res.length ? `${A.wrap ? `<p class="none left wrapday"><span>No more trains ${A.date && A.date !== todayISO() ? 'that day' : 'tonight'}${withBoard() && !A.noRacks ? ' with surf racks' : skipICE() && !A.onlyICE ? ' without an ICE' : ''}.</span> <b>The first ones ${esc(dayName(day))}:</b></p>` : `<div class="morerow"><button class="more" data-x="shift" data-v="-1">Earlier</button>${others ? `<button class="toother" data-x="toother"><span>Other ways</span>${ms('expand_more', 18)}</button>` : ''}</div>`}
        <div class="conns">${cards(j => !isAlt(j))}</div>
        <button class="more" data-x="shift" data-v="1">Later</button>${others ? `<h2 class="h" id="otherWays" tabindex="-1">Other ways</h2><div class="conns">${cards(isAlt)}</div>` : ''}`
        : `<div class="sunny-says">${Sunny.svg({ mood: 'think', hold: 'map', size: 120, spot: 'none' })}</div><p class="none center big">No ${Access.wanted() ? 'step-free ' : ''}connection found. ${A.mode === 'arr' ? 'Nothing arrives in time. Try a later time.' : 'Try another time, or a station nearby.'}</p>
          ${Access.wanted() ? Access.noTripHTML(A.from, A.to) : ''}`}`;
  }
  // the star on a connection in the list (the journey's own page has the button with the word, saveJBtn)
  const starBtn = (j, n) => { if (!rides(j).length) return ''; const on = Saved.has(j);
    return `<button class="cstar ${on ? 'on' : ''}" data-x="savec" data-j="${n}" aria-pressed="${on}" aria-label="Save this connection">${ms('star', 24, on)}</button>`; };
  // with a board: only lines with racks. If those don't get you there, everything, and each connection says what's missing
  // Door to door, the first answer uses estimated distances; the real streets and buses come in a moment later and it's worked out again
  function compute() {
    A.when = null; A.checking = false; A.seek = (A.seek || 0) + 1;
    find1();
    if (!door()) return;
    const id = A.seek, l = A.res, T = A.mode === 'arr' || A.wrap ? l.length ? Math.min(...l.map(doorDep)) - 3600 : planTime() - 7200 : planTime();
    const when = { date: A.wrap ? addDays(A.date || todayISO(), 1) : A.date || todayISO(), T: Math.max(0, T), arr: l.length ? Math.min(...l.map(j => j.arr)) : undefined };
    A.checking = true;
    Door.check(A.a, A.b, when).catch(() => false).then(news => {
      if (id !== A.seek) return;
      A.checking = false;
      if (news) { A.when = when; find1(); }
      const c = qs('#conns');
      if (c && !SWIPE) c.innerHTML = connsHTML();
    });
  }

  // ---------- a connection someone sent (#plan/c/…, saved.js) ----------
  function sharedView(parts) {
    const read = x => { try { return decodeURIComponent(x); } catch (e) { return ''; } };
    const s = Saved.unlink(...parts.map(read));
    if (!s) { toast('That link doesn\'t work any more.'); return nav('plan'); }
    if (!s.j) { // the timetable changed: the trains around that time
      A.from = s.from; A.to = s.to; A.mode = 'dep'; A.t = clock24(s.dep); A.date = s.date > todayISO() ? s.date : null;
      toast('That train doesn\'t run any more. These are the ones around that time.');
      return go(url(s.from, s.to), true);
    }
    if (!A.shared || A.shared.id !== parts.join('/')) A.shared = { ...s, id: parts.join('/') };
    const l = A.shared.j.legs;
    A.from = String(l[0].from); A.to = String(l[l.length - 1].to); A.res = [A.shared.j]; A.fromRes = false;
    steps(0);
  }

  // ---------- one journey: the steps, ticket at the end ----------
  function steps(n) {
    setTab('plan');
    if (!A.res.length && A.from !== null && A.to !== null) compute();
    const j = A.res[n];
    if (!j) return nav('plan');
    A.sel = n; A.seek = (A.seek || 0) + 1; A.checking = false; // the list stays as it is while one of it is open
    const date = dateOf(j), f = fare(j, date), today = date === todayISO(), tr = today ? trouble(j) : [];
    const tip = mountainTip(j, date), out = [], racks = x => withBoard() || (hasSurf(x) && surfArea());
    let prev = null;
    if (j.first) out.push(endStep(j.first, j));
    j.legs.forEach(x => {
      if (x.walk) { out.push(`<li class="st walk"><div class="ic">${SVG.walk}</div><div><b>Walk ${fmtMin(x.w)}</b><p>to ${esc(stName(x.to))}</p></div></li>`); return; }
      const L = LINES[x.line], d = L.dirs[x.dir], late = lateOf(x, j);
      if (prev) {
        const a = platOf(prev, true), b = platOf(x), same = a && b && String(a) === String(b), tight = !same && x.dep - prev.arr < sched().change + 90;
        out.push(`<li class="st chg"><div class="ic">${SVG.change}</div><div><b>Change · ${span(prev.arr, x.dep)}</b>
          <p>${same ? `Same ${P(b)}` : `${P(a)} <span class="arrow">→</span> ${P(b)}`}${tight ? '<em>Tight change</em>' : ''}</p></div></li>`);
      } else {
        out.push(`<li class="st first"><div class="ic">${P(platOf(x), 'xl')}</div><div><b>${esc(stName(x.from))}</b>
          <p>Leaves <b class="tm">${clock(x.dep)}</b>${late >= 60 ? `<em>+${Math.round(late / 60)} min</em>` : ''} ${!today ? ` · ${esc(dayName(date))}` : soon(x.dep) ? ` · ${soon(x.dep)}` : ''}</p></div></li>`);
      }
      const stops = d.slice(x.i + 1, x.j).filter(s => named(s.k)).map(s => ({ k: s.k, t: x.dep + (s.arr - d[x.i].dep) }));
      // where this train has been before you get on: when it left each stop since the start of the line
      const before = d.slice(0, x.i).filter(s => named(s.k)).map(s => ({ k: s.k, t: x.dep - (d[x.i].dep - s.dep) }));
      // … and where it goes on to after you get off. Both small and grey: nice to know, not part of the trip
      const after = d.slice(x.j + 1).filter(s => named(s.k)).map(s => ({ k: s.k, t: x.dep + (s.arr - d[x.i].dep) }));
      const beyond = (t, l) => l.length ? `<details class="beyond"><summary>${t}${SVG.down}</summary>${list(l, 'gone')}</details>` : '';
      const list = (l, cls = '') => `<ol class="stops ${cls}">${l.map(s => `<li><span class="tm">${clock(s.t)}</span><span class="nm">${esc(stName(s.k))}</span></li>`).join('')}</ol>`;
      // a leg as a little timetable: on (time, station, platform), the stops, off (time, station, platform)
      const tt = (cls, t, k, pl, em = '') => `<div class="tt ${cls}"><span class="tm">${clock(t)}${em}</span><span class="nm">${esc(stName(k)).replace(/\//g, '/<wbr>')}</span>${pl ? P(pl) : ''}</div>`;
      out.push(`<li class="st ride${pale(L) ? ' pale' : ''}" style="--c:${L.color}"><div class="ic">${B(L)}</div><div><b>Towards ${esc(towards(x))}</b>
        ${racks(L) ? `<p class="racks ${hasSurf(L) ? '' : 'part'}">${SURF_SVG}<span>${hasSurf(L) ? 'Surf racks at both ends of the train' : 'No surf racks on this train'}</span></p>` : ''}
        ${withSki() || (hasSki(L) && skiArea()) ? `<p class="racks ${hasSki(L) ? '' : 'part'}">${SKI(date).svg}<span>${hasSki(L) ? SKI(date).here : SKI(date).not}</span></p>` : ''}
        ${Trains.tipHTML(x, j.legs.slice(j.legs.indexOf(x) + 1).find(y => !y.walk), carWant(L), !prev)}
        ${beyond('Earlier stops', before)}
        ${tt('on', x.dep, x.from, platOf(x), late >= 60 ? `<em>+${Math.round(late / 60)}</em>` : '')}
        ${stops.length ? `<details><summary>${x.j - x.i} stops · ${span(x.dep, x.arr)}</summary>${list(stops)}</details>`
          : `<p class="meta">1 stop · ${span(x.dep, x.arr)}</p>`}
        ${tt('off', x.arr, x.to, platOf(x, true))}
        ${beyond('Later stops', after)}</div></li>`);
      prev = x;
    });
    const last = rides(j).slice(-1)[0];
    if (j.last) out.push(endStep(j.last, j));
    out.push(`<li class="st end"><div class="ic">${SVG.flag}</div><div><b>Arrive ${clock(doorArr(j))}</b><p>${j.last ? esc(endName(j.last.place)) : `${esc(stName(j.legs[j.legs.length - 1].to))}${last ? ` ${P(platOf(last, true))}` : ''}`}</p></div></li>`);
    const act = f.state === 'pay'
      ? `<div class="pay two"><div class="pay-row"><div><b>${money(f.price)}</b><small>${f.date > todayISO() ? `Single ticket · ${esc(dayName(f.date))}` : f.q.parts.length > 1 ? 'Single ticket · whole trip' : 'Single ticket'}</small></div>${saveJBtn(j)}</div>
         <div class="opts"><button class="btn amber" data-x="buy" data-j="${n}">Buy ticket</button>${f.date > todayISO() ? '' : `<button class="btn line ride" data-x="ride-plan" data-j="${n}">${SVG.wave}Wave Ride</button>`}</div></div>`
      : f.state === 'have' ? `<div class="pay state"><div><b>Ticket bought</b><small>${esc(f.ticket.id)}</small></div>${saveJBtn(j)}<button class="btn line" data-x="show" data-id="${f.ticket.id}">Show ticket</button></div>`
      : `<div class="pay state"><div><b>${esc(f.note)}</b><small>No ticket needed</small></div>${saveJBtn(j)}${f.pass ? `<button class="btn line" data-x="show" data-id="${f.pass.id}">Show pass</button>` : ''}</div>`;
    paint(`${top(`${clock(doorDep(j))} → ${clock(doorArr(j))}`, A.fromRes ? url(A.a, A.b) : 'plan', rides(j).length ? `<button class="swap" data-x="share" aria-label="Share this connection">${ms('ios_share', 20)}</button>` : '')}
      <div class="scroll">
        ${A.shared && A.shared.j === j ? `<p class="trouble shared">${ms('ios_share', 18)}<span><b>Someone wants to meet you on this train.</b> <span>Getting on somewhere else? See Earlier stops and Later stops.</span></span></p>` : ''}
        <p class="sum">${esc(j.first ? endName(j.first.place) : stName(j.legs[0].from))} → ${esc(j.last ? endName(j.last.place) : stName(j.legs[j.legs.length - 1].to))}<span>${span(doorDep(j), doorArr(j))} · ${changes(j)}</span></p>
        ${tr.length ? `<p class="trouble">${SVG.warn}<span>Delays on ${tr.map(B).join(' ')} today. The times include them.</span></p>` : ''}
        <ol class="steps">${out.join('')}</ol>
        ${tip ? `<button class="mtn-tip" data-x="pass" data-p="mountain" data-period="day" data-op="">${SKI(date).svg}<span>${mountainTipHTML(tip)}</span>${ms('chevron_right', 20)}</button>` : ''}
        <div class="mapbox"><div id="map" class="leaflet-host"></div></div>
        ${f.state === 'pay' && f.q.parts.length > 1 ? `<details class="why"><summary>Price details${SVG.down}</summary>${f.q.parts.map(p => `<div><span>${opPill(p.op)} <b>${esc(p.label)}</b> <span>· ${esc(p.detail)}</span></span><b>${p.amount === 0 ? 'Included' : money(p.amount)}</b></div>`).join('')}</details>` : ''}
      </div>
      <footer class="foot">${act}</footer>`);
    journeyMap(j);
  }
  // the car they need: step-free doors, then the racks they asked for (trains.js)
  const carWant = L => Access.wanted() ? 'w' : (withBoard() && hasSurf(L)) || (withSki() && hasSki(L)) ? 'r' : '';
  // the walk, ride or bus before the first train or after the last one
  function endStep(l, j) {
    const first = l.end === 'first', t0 = first ? doorDep(j) : j.arr, there = first ? stName(l.k) : endName(l.place);
    const run = l.run ? l.run.legs.filter(x => x.bus).map(x => `<div class="tt on"><span class="tm">${clock(x.dep)}</span><span class="nm">${esc(x.from)}</span></div>
        <p class="meta"><b class="busn" translate="no">${esc(x.name || 'Bus')}</b>${x.to ? ` <span>to ${esc(x.to)}</span>` : ''}${x.agency ? ` · <span translate="no">${esc(x.agency)}</span>` : ''}</p>
        <div class="tt off"><span class="tm">${clock(x.arr)}</span><span class="nm">${esc(x.off)}</span></div>`).join('') : '';
    const foot = l.run ? [l.run.legs[0], l.run.legs[l.run.legs.length - 1]].map(x => x.bus || x.arr - x.dep < 60 ? '' : `<p class="meta">${ms('directions_walk', 16)}<span>${Math.round((x.arr - x.dep) / 60)} min on foot</span></p>`) : ['', ''];
    return `<li class="st walk door"><div class="ic">${ms(Door.MODES[l.mode].icon, 26)}</div><div><b>${Door.verb(l)} · ${Door.minutes(l)} min</b>
      <p><span>to ${esc(there)}</span>${l.mode === 'bus' ? '' : ` · <span>${l.real ? '' : 'about '}${Door.dist(l)}</span>`}</p>
      ${first ? `<p>Leave at <b class="tm">${clock(t0)}</b></p>` : ''}${foot[0]}${run}${foot[1]}${run ? '<p class="meta">A real city bus. Its fare isn\'t part of this ticket.</p>' : ''}</div></li>`;
  }
  const saveJBtn = j => { if (!rides(j).length) return ''; const on = Saved.has(j);
    return `<button class="savej ${on ? 'on' : ''}" data-x="savej" aria-pressed="${on}" aria-label="Save this connection">${ms('star', 20, on)}<span>${on ? 'Saved' : 'Save'}</span></button>`; };
  // save or remove a connection, and say what happened
  function toggleSaved(j) {
    const on = Saved.toggle(j);
    SFX.pop(on);
    toast(on ? 'Saved. Find it on your Plan screen.' : 'Removed from your saved connections.');
    return on;
  }
  function toast(text) {
    const t = qs('#toast'); if (!t) return;
    t.textContent = text; t.classList.add('on');
    clearTimeout(A.toastT); A.toastT = setTimeout(() => t.classList.remove('on'), 2600);
  }
  function journeyMap(j) {
    const map = baseMap();
    if (!map) return;
    const LF = window.L, pts = [];
    j.legs.forEach(x => {
      if (x.walk) { const seg = [ll(x.from), ll(x.to)]; LF.polyline(seg, { color: '#23262b', weight: 3, dashArray: '1 7' }).addTo(map); pts.push(...seg); return; }
      const L = LINES[x.line], path = trackPath(L.dirs[x.dir].slice(x.i, x.j + 1).map(s => s.k));
      LF.polyline(path, { color: '#fff', weight: 9 }).addTo(map);
      LF.polyline(path, { color: L.color, weight: 5 }).addTo(map);
      [x.from, x.to].forEach(k => LF.circleMarker(ll(k), { radius: 6, color: '#23262b', weight: 3, fillColor: '#fff', fillOpacity: 1 }).bindTooltip(esc(stName(k))).addTo(map));
      pts.push(...path);
    });
    const D = [j.first, j.last].filter(Boolean);
    D.forEach(l => { pts.push(endLL(l.place)); LF.circleMarker(endLL(l.place), { radius: 7, color: '#fff', weight: 3, fillColor: '#C97B2A', fillOpacity: 1 }).bindTooltip(esc(endName(l.place))).addTo(map);
      Door.path(l).then(p => { if (MAP === map) LF.polyline(p, { color: '#23262b', weight: 4, dashArray: '1 8', lineCap: 'round' }).addTo(map); }); });
    map.fitBounds(LF.latLngBounds(pts), { padding: [24, 24] });
  }

  // ---------- departures: a split-flap board for one station (board.js flips what changes) ----------
  function depRows(k) {
    const rows = boardRows(placeKeys(k), nowSecs(), sched(), 14);
    const np = window.NorthPole ? NorthPole.waveRow(k) : ''; // northpole.js: a December easter egg at Union Station
    if (!rows.length && !np) return `<div class="board-empty">That's it for tonight. First trains leave at ${clock(sched().first)}.</div>`;
    const now = nowSecs();
    return rows.map(x => {
      const m = Math.max(0, Math.round((x.t + x.delay - now) / 60));
      // the flaps turn letter by letter, so a screen reader gets its own plain line instead
      return `<div class="w-dep"><p class="vh"><span>${clock(x.t)}</span>, <span>${esc(x.L.badge)}</span> <span>to ${esc(stName(x.dest))}</span>, ${x.pl ? `<span>Platform ${x.pl}</span>, ` : ''}<span>${m === 0 ? 'now' : `in ${m} min`}</span></p><div class="tm" aria-hidden="true">${clock(x.t).replace(/ (AM|PM)$/, '<small class="ampm">$1</small>')}${x.delay ? `<span class="late">+${Math.round(x.delay / 60)}</span>` : ''}</div>
        <div style="min-width:0" aria-hidden="true"><div class="dest">${esc(stName(x.dest))}</div><div class="sub">${lineTag(x.L)}${x.pl ? `<span class="plat sm">Pl. ${x.pl}</span>` : ''}</div></div>
        <div class="in" aria-hidden="true">${m === 0 ? '<span class="now">now</span>' : `${m}<small>min</small>`}</div></div>`;
    }).join('') + np;
  }
  function boardView(k) {
    setTab('plan');
    k = k && ST[k] ? k : (A.from !== null && ST[A.from] ? A.from : homeStop());
    A.boardAt = k;
    remember('stations', k);
    const r = recents(), others = [...new Set([homeStop(), ...r.stations].map(String))].filter(s => s !== String(k) && ST[s]).slice(0, 4);
    let rows = depRows(k), shown = clock(nowSecs()), last = Date.now();
    paint(`${top('Departures', 'plan')}
      <div class="scroll">
        <section class="ask"><a class="here" href="#pick/board"><span class="dot"></span><b>${esc(stName(k))}</b><small>Change</small></a></section>
        ${others.length ? `<div class="chips">${others.map(s => `<a href="#board/${s}">${esc(stName(s))}</a>`).join('')}</div>` : ''}
        <div class="w-board"><div class="bh"><b>Next trains</b><span id="wClock" data-flap-clock>${shown}</span></div><div id="wDeps" data-flap=".w-dep">${rows}</div></div>
        <div class="two-btns"><button class="btn line" data-x="plan-from" data-k="${k}">Plan from here</button><button class="btn ocean" data-x="checkin-here" data-k="${k}">${SVG.wave}Check in here</button></div>
        <a class="ckin" href="#map">${ms('map', 22)}<span><b>Network map</b>Every line, station and live train</span>${SVG.next}</a>
        <div id="nearBox"></div>
      </div>`);
    loadPlaces().then(() => { const b = qs('#nearBox'), l = b && A.boardAt === k ? around(k) : [];
      if (l.length) b.innerHTML = `<h2 class="h">What's around</h2><div class="list">${l.map(x => `<button class="hit" data-x="plan-place" data-k="${esc(makePlace(x.name, x.lat, x.lon))}"><b>${esc(x.name)}</b><small>${Math.max(1, Math.round(x.km * 1.38 / 4.7 * 60))} min walk</small></button>`).join('')}</div>`; });
    // the clock when the minute turns, the departures every five seconds but only when they've changed
    A.timer = setInterval(() => {
      const c = clock(nowSecs());
      if (c !== shown) { shown = c; const el = qs('#wClock'); if (el) el.textContent = c; }
      if (Date.now() - last < 5000) return;
      last = Date.now();
      const nr = depRows(k), b = qs('#wDeps');
      if (b && nr !== rows) { rows = nr; b.innerHTML = nr; }
    }, 1000);
  }
  // ---------- the map: the whole network with its live trains, or the Grid's own map (map.html) ----------
  // Tap anywhere near a station for its card: departures, or a trip from or to it. The chips show one network.
  function mapView(which) {
    setTab('map');
    const grid = which === 'grid';
    const nets = GROUPS.filter(g => g.id !== 'other' && LINES.some(L => L.group === g));
    const net = nets.find(g => g.id === A.net) || null;
    paint(`<header class="top map-top"><h1>Map</h1><div class="seg" role="group" aria-label="Which map">
        <a class="${grid ? '' : 'on'}" href="#map" ${grid ? '' : 'aria-current="true"'}>Network</a><a class="${grid ? 'on' : ''}" href="#map/grid" ${grid ? 'aria-current="true"' : ''}>The Grid</a></div></header>
      ${grid ? `<div class="mapfull"><iframe class="gridmap" src="map.html" title="The Grid map"></iframe><div id="stCard"></div></div>`
    : `<div class="chips nets">${[{ id: '', short: 'All' }, ...nets].map(g => `<button class="${(net ? net.id : '') === g.id ? 'on' : ''}" data-x="net" data-v="${g.id}" aria-pressed="${(net ? net.id : '') === g.id}">${esc(g.id ? g.name : 'All')}</button>`).join('')}</div>
      <div class="mapfull"><div id="map" class="leaflet-host full"></div><div class="livebar">${liveBadge('wLive')}</div><div id="stCard"></div></div>`}`);
    if (grid) return;
    const on = view.querySelector('.nets .on'); if (on) on.parentElement.scrollLeft = on.offsetLeft - 60;
    const map = baseMap();
    if (!map) return;
    const LF = window.L, lines = LINES.filter(L => !net || L.group === net), renderer = LF.canvas({ padding: .3 });
    const keys = [...new Set(lines.flatMap(L => L.stops.map(s => String(s[0]))))];
    map.zoomControl.remove(); // two fingers do it, and it would sit under the live count
    for (const L of LINES) if (net && L.group !== net) LF.polyline(trackPath(L.dirs[0].map(s => s.k)), { renderer, color: L.color, weight: 2, opacity: .18, interactive: false }).addTo(map);
    for (const L of lines) LF.polyline(trackPath(L.dirs[0].map(s => s.k)), { renderer, color: L.color, weight: 3.5, opacity: .85, interactive: false }).addTo(map);
    // stations from a city's zoom, their names from a neighbourhood's
    const dots = LF.layerGroup(keys.map(k => LF.circleMarker(ll(k), { renderer, radius: 4, color: '#1d2433', weight: 1.5, fillColor: '#fff', fillOpacity: 1, interactive: false })));
    const names = LF.layerGroup().addTo(map);
    const redraw = () => {
      const z = map.getZoom(), b = map.getBounds(), seen = new Set();
      if (z >= 10) dots.addTo(map); else dots.remove();
      names.clearLayers();
      if (z >= 13) keys.filter(k => named(k) && b.contains(ll(k)) && !seen.has(stName(k)) && seen.add(stName(k))).slice(0, 50)
        .forEach(k => names.addLayer(LF.tooltip({ permanent: true, direction: 'right', offset: [6, 0], className: 'stn-tip', interactive: false }).setLatLng(ll(k)).setContent(esc(stName(k)))));
    };
    map.on('moveend', redraw);
    const start = homeStop();
    if (net) map.fitBounds(LF.latLngBounds(keys.map(ll)), { padding: [24, 24] });
    else if (A.net === 'all') map.fitBounds(LF.latLngBounds(Object.keys(AT).map(ll)), { padding: [16, 16] });
    else map.setView(ll(start), 11);
    redraw();
    let ring = null;
    map.on('click', e => {
      const at = e.containerPoint, near = keys.map(k => [k, map.latLngToContainerPoint(ll(k)).distanceTo(at)]).sort((a, b) => a[1] - b[1])[0];
      if (ring) { ring.remove(); ring = null; }
      if (!near || near[1] > 30 || map.getZoom() < 9) return stationCard(null);
      ring = LF.circleMarker(ll(near[0]), { radius: 9, color: '#C97B2A', weight: 4, fillColor: '#fff', fillOpacity: 1, interactive: false }).addTo(map);
      stationCard(near[0]);
    });
    LA16.wild(map, (c, n, fresh) => { SFX.coin(); toast(fresh ? `You caught ${c.name}! ${n} of ${LA16.CRITTERS.length}` : `${c.name} again!`); }); // an easter egg
    attachLive(map, { lines: net ? new Set(lines.map(L => L.i)) : null, onCount: liveCount('wLive') });
  }
  function stationCard(k) {
    const el = qs('#stCard'); if (!el) return;
    if (k === null || !ST[k] || !AT[k]) { el.innerHTML = ''; return; }
    const lines = [...new Set(placeKeys(k).flatMap(x => [...AT[x]]))].map(i => LINES[i]).sort(netOrder);
    el.innerHTML = `<section class="stcard"><button class="x" data-x="card-close" aria-label="Close">${SVG.x}</button>
      <h2>${esc(stName(k))}</h2><p>${lines.slice(0, 9).map(B).join('')}${lines.length > 9 ? `<small>+${lines.length - 9}</small>` : ''}</p>
      <div class="two-btns"><button class="btn line" data-x="plan-from" data-k="${k}">From here</button><button class="btn ocean" data-x="plan-to" data-k="${k}">Go here</button></div>
      <a class="all" href="#board/${k}">Departures ›</a></section>`;
  }
  // map.html, in the Grid tab, says which station was tapped
  window.addEventListener('message', e => {
    const f = view.querySelector('.gridmap'), k = e.data && e.data.soltransStation;
    if (f && e.source === f.contentWindow && typeof k === 'string') stationCard(k);
  });

  // "2.0.0 · build 3775559 · Dec 21" from js/version.js (written by tools/stamp_sw.py)
  function versionText() {
    const v = window.SOLTRANS_VERSION; if (!v) return 'unknown';
    const d = new Date(v.date + 'T12:00:00');
    return `${v.version} · build ${v.build} · ${d.toLocaleDateString(window.SOLTRANS_LANG || 'en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;
  }

  // ---------- settings ----------
  function settingsView() {
    setTab('settings');
    const theme = window.Theme ? Theme.pref() : 'auto', es = window.SOLTRANS_LANG === 'es-US', metric = typeof UNITS !== 'undefined' && UNITS === 'metric';
    const seg = (items, cur, x) => `<div class="seg" role="radiogroup">${items.map(([v, t]) => `<button class="${v === cur ? 'on' : ''}" role="radio" aria-checked="${v === cur}" ${x(v)}>${t}</button>`).join('')}</div>`;
    const sw = (x, on, label, sub) => `<button class="set sw-row" data-x="${x}" role="switch" aria-checked="${on}"><span><b>${label}</b>${sub ? `<small>${sub}</small>` : ''}</span><i class="sw ${on ? 'on' : ''}"></i></button>`;
    const js = Saved.list().length, mine = homeSet(), known = homeKnown();
    paint(`${top('Settings', '', '')}
      <div class="scroll">
        <h2 class="h">Appearance</h2>
        <div class="card pad">${seg([['auto', 'Auto'], ['light', 'Light'], ['dark', 'Dark']], theme, v => `data-theme-set="${v}"`)}<p class="note">Auto follows your phone.</p></div>
        ${LA16.settings() ? `<div class="list">${LA16.settings()}</div>` : ''}
        <h2 class="h">Language</h2>
        <div class="card pad" translate="no" data-no-tr>${seg([['en', 'English'], ['es', 'Español']], es ? 'es' : 'en', v => `data-x="lang" data-v="${v}"`)}</div>
        <h2 class="h">Units</h2>
        <div class="card pad">${seg([['us', 'US · mi · 5:42 PM'], ['metric', 'Metric · km · 17:42']], metric ? 'metric' : 'us', v => `data-x="units" data-v="${v}"`)}</div>
        <h2 class="h">Travel</h2>
        <div class="list">
          <a class="set" href="#pick/home"><span><b>Your station</b><small>${known ? `${esc(stName(known))}${mine ? '' : ' · the one you use most'}` : 'Not set: trips start where your last one did'}</small></span><em>Change</em></a>
          ${mine ? `<button class="set" data-x="home-auto"><span><b>Use the station I use most</b></span></button>` : ''}
          ${sw('stepfree-set', Access.wanted(), 'Step-free journeys', 'Only platforms without steps, around lift outages')}
          ${sw('sound', SFX.enabled(), 'Sounds', 'Check-in chime, ticket and ride sounds')}
        </div>
        <h2 class="h">To and from the station</h2>
        ${waysHTML(true)}
        <div class="list">${[['home', 'Home'], ['work', 'Work']].map(([id, t]) => { const m = Door.mine()[id];
          return `<div class="set"><span><b>${t}</b><small translate="${m ? 'no' : 'yes'}">${m ? esc(endName(m)) : 'Not set'}</small></span>${m ? `<button class="mini" data-x="forget" data-v="${id}">Remove</button>` : ''}<a class="mini" href="#pick/add${id}">${m ? 'Change' : 'Add'}</a></div>`; }).join('')}</div>
        <h2 class="h">Saved</h2>
        <div class="list">
          <div class="set"><span><b>Saved connections</b><small>${js} saved</small></span>${js ? '<button class="mini" data-x="clear-journeys">Clear</button>' : ''}</div>
        </div>
        <details class="testing" ${A.testing ? 'open' : ''}><summary class="h">Testing${SVG.down}</summary>
        <div class="card pad">${seg([['gap', 'Changes: gaps'], ['notch', 'Changes: notches']], BAR_NOTCH() ? 'notch' : 'gap', v => `data-x="barstyle" data-v="${v}"`)}</div>
        <div class="list">${sw('dev-toggle', devMode(), 'Test mode', 'Remove buttons on tickets and passes, and used tickets')}
          <div class="set"><span><b>Tickets and passes</b><small>${TICKETS.length} on this device</small></span>${TICKETS.length ? '<button class="mini" data-x="clear-wallet">Remove all</button>' : ''}</div></div></details>
        <h2 class="h">About Wave</h2>
        <div class="list">
          <a class="set" href="index.html"><span><b>SolTrans website</b><small>Lines, day trips and news</small></span><em>›</em></a>
          <div class="set" data-x="version"><span><b>Version</b><small translate="no">${versionText()}</small></span></div>
          <div class="set"><span><b>Install Wave</b><small>On your phone, choose Add to Home Screen in the browser's share or menu.</small></span></div>
        </div>
        <p class="none left small">Tickets, trips and settings stay on this device.</p>
        <p class="none left small">Places, streets and addresses: © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors and Overture Maps Foundation. Buses: Transitous.</p>
      </div>`);
  }

  // ---------- tickets ----------
  function ticketsView() {
    setTab('tickets');
    if (A.route === 'wallet') A.fresh = TICKETS[0] && TICKETS[0].id;
    const today = todayISO();
    const valid = [...TICKETS.filter(t => t.kind === 'pass' && t.start <= today && today <= t.end), ...TICKETS.filter(t => t.kind !== 'pass' && t.date === today)];
    const later = TICKETS.filter(t => (t.kind === 'pass' ? t.start : t.date) > today);
    const used = TICKETS.filter(t => (t.kind === 'pass' ? t.end : t.date) < today);
    const dev = devMode();
    const row = t => {
      const pass = t.kind === 'pass';
      const show = `<button class="stub ${pass ? 'is-pass ' + t.product : ''} ${t.id === A.fresh ? 'fresh' : ''}" data-x="show" data-id="${t.id}">
        <span class="when">${pass ? ms('star', 24, true) : `<b>${clock(t.dep).replace(/ (AM|PM)$/, '<small>$1</small>')}</b>`}</span><span class="what">
        <b>${pass ? `${esc(passName(t))}${t.period === 'day' ? ' · Day' : ''}` : `${esc(t.from)} → ${esc(t.to)}`}</b>
        <small>${pass ? (t.start === t.end ? fmtShort(t.start) : `${fmtShort(t.start)} – ${fmtShort(t.end)}`) : `${t.ride ? 'Wave Ride' : TYPES[t.type] || 'Single'} · ${fmtShort(t.date)} · ${whoText(t)}`}</small></span><span class="qr">${ms('qr_code_2', 26)}</span></button>`;
      return dev ? `<div class="stubrow">${show}<button class="rm" data-x="rm" data-id="${t.id}" aria-label="Remove">${SVG.x}</button></div>` : show;
    };
    paint(`${top('Tickets', '', '')}
      <div class="scroll">
        ${daySummary()}
        ${valid.length ? `<h2 class="h">Valid today</h2><div class="stubs">${valid.map(row).join('')}</div>`
        : `<p class="none left">No ticket for today.</p>`}
        ${later.length ? `<h2 class="h">Coming up</h2><div class="stubs">${later.map(row).join('')}</div>` : ''}
        <h2 class="h">Buy a ticket</h2>
        <a class="buytrip" href="#pick/to">${ms('confirmation_number', 28)}<span><b>Ticket for a trip</b><small>Single, return or city day ticket</small></span>${SVG.next}</a>
        <h2 class="h">Passes</h2>
        <div class="seg shopseg" role="radiogroup" aria-label="Passes">${[['day', 'Day'], ['month', 'Monthly'], ['year', 'Annual']].map(([v, l]) => `<button class="${A.shop === v ? 'on' : ''}" role="radio" aria-checked="${A.shop === v}" data-x="shop" data-v="${v}">${l}</button>`).join('')}</div>
        <div class="passes">${passCard('freepass')}${passCard('local')}${A.shop === 'day' ? '' : passCard('halfpass')}${passCard('mountain')}</div>
        ${used.length ? `<details class="used"><summary>${used.length} used</summary><div class="stubs">${used.map(row).join('')}</div></details>` : ''}
      </div>`);
    A.fresh = null;
  }
  // a pass, as on the website's fares page: name, price, what's in it, one button. The button opens the shop (tickets.js)
  const localOps = () => FARES.opsWithLines().filter(([id]) => (FARES.LOCAL[id] || {}).day);
  function city() {
    if (A.city && FARES.LOCAL[A.city]) return A.city;
    const h = homeStop(); let op = FARES.opAt(Number(h));
    if (!FARES.LOCAL[op]) op = FARES.opAt(String(h));
    return localOps().some(([id]) => id === op) ? op : 'TLA';
  }
  function passCard(p) {
    const today = todayISO(), shop = A.shop, mtn = p === 'mountain', op = p === 'local' ? city() : null;
    const period = mtn && shop !== 'day' ? 'season' : shop, day = period === 'day';
    const price = FARES.passPrice(p, period, op, today), per = { day: '/day', month: '/month', year: '/year', season: '/season' }[period];
    const name = !day ? FARES.PASSES[p].name : { freepass: 'FreePass Day', local: 'Local Day', mountain: 'Mountain Day' }[p];
    const season = FARES.season(today), off = Math.round((1 - FARES.WEEKEND) * 100);
    const has = FARES.passesOn(today).find(t => t.product === p && (!op || t.op === op));
    const points = {
      freepass: ['Every train and tram, every operator', 'Alta InterCity included, ICE half price', day ? 'Until the last train tonight' : ''],
      local: [`Every line ${FARES.OPS[op || 'TLA'].name} runs`, 'Not on Alta or long-distance trains', !day ? '' : FARES.isWeekend(today) ? `Weekend price: ${off}% off today` : `${off}% off on Saturdays and Sundays`],
      halfpass: ['Half price on singles and returns', 'Works on InterCity and ICE too'],
      mountain: ['Every Utah line and the S8 to Big Bear', season === 'winter' ? 'Your lift ticket included' : 'Summer rides included', season === 'winter' ? 'Winter season price' : 'Summer season price'],
    }[p].concat(period === 'year' ? 'Two months free' : '').filter(Boolean);
    return `<article class="pass ${p === 'freepass' ? 'feat' : ''}" ${p === 'local' ? 'id="localCard"' : ''}>
        <div class="ph"><h3>${name}</h3><p class="pp">${dollars(price)}<small>${per}</small></p></div>
        ${has ? `<p class="yours">${SVG.check}<span>Valid until ${fmtShort(has.end)}</span></p>` : ''}
        ${op ? `<label class="city"><span>City</span><select id="city">${localOps().map(([id, o]) => `<option value="${id}" ${id === op ? 'selected' : ''}>${esc(o.name.replace('Transit ', ''))}</option>`).join('')}</select></label>` : ''}
        <ul>${points.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
        <button class="btn ${p === 'freepass' ? 'light' : 'amber'}" data-x="pass" data-p="${p}" data-period="${period}" data-op="${op || ''}">Get ${name}</button></article>`;
  }
  const DEV_KEY = 'soltrans.wave.dev';
  const devMode = () => { try { return localStorage.getItem(DEV_KEY) === '1'; } catch (e) { return false; } };
  function daySummary() {
    const today = todayISO();
    const done = TICKETS.filter(t => t.kind !== 'pass' && t.date === today && t.ride);
    if (!done.length) return '';
    const paid = done.reduce((s, t) => s + t.price, 0), spent = {};
    TICKETS.filter(t => t.kind !== 'pass' && t.date === today && t.capped && t.local)
      .forEach(t => Object.entries(t.local).forEach(([op, v]) => spent[op] = (spent[op] || 0) + v));
    const cap = FARES.CAPS.day;
    return `<h2 class="h">Today</h2><div class="card pad"><b class="strong">${done.length} ride${done.length > 1 ? 's' : ''} · ${money(paid)} paid</b>
      ${Object.entries(spent).map(([op, v]) => `<div class="cap">${opPill(op)} ${money(v)} of the ${money(cap)} city day cap${v >= cap ? ' · <b>city lines free for the rest of today</b>' : ''}
        <div class="cap-bar"><i style="width:${Math.min(100, v / cap * 100)}%"></i></div></div>`).join('')}</div>`;
  }

  // ---------- buying: the website's shop (tickets.js) as a sheet: options, hold to pay, and the ticket prints ----------
  const buy = (j, date = Saved.date(j)) => { if (j) openBuy(j, { date }); };
  // the printed ticket comes off in your hand: pull it down until it tears, and it's in your wallet
  let TEAR = null;
  document.addEventListener('pointerdown', e => {
    const card = e.target.closest('#tk .tk-paper.out > article');
    if (!card || !card.querySelector('.tk-stamp.on')) return;
    TEAR = { card, y0: e.clientY, y: 0 };
    card.classList.add('pulling');
  });
  document.addEventListener('pointermove', e => {
    if (!TEAR) return;
    TEAR.y = Math.max(0, e.clientY - TEAR.y0);
    const y = TEAR.y < 24 ? TEAR.y * .4 : TEAR.y - 14; // it holds for a moment, then gives
    TEAR.card.style.transform = `translateY(${y}px) rotate(${Math.min(5, y / 26)}deg)`;
  });
  function tearEnd(e) {
    if (!TEAR) return;
    const { card, y } = TEAR; TEAR = null;
    card.classList.remove('pulling');
    if (y < 70 || e.type === 'pointercancel') { card.style.transform = ''; return; }
    card.classList.add('torn'); card.style.transform = 'translateY(110vh) rotate(9deg)';
    SFX.tear(); if (navigator.vibrate) navigator.vibrate([12, 20, 12]);
    setTimeout(() => { closeBuy(); toWallet(); }, 380);
  }
  document.addEventListener('pointerup', tearEnd);
  document.addEventListener('pointercancel', tearEnd);
  // the shop is on the website too, where you don't pull: the hint is only here
  new MutationObserver(() => {
    const p = document.querySelector('#tk .tk-printer');
    if (p && !p.nextElementSibling.matches('.tear-hint')) p.insertAdjacentHTML('afterend', '<p class="tear-hint">Pull your ticket down to tear it off</p>');
  }).observe(qs('#modalRoot'), { childList: true, subtree: true });
  function toWallet() { A.fresh = TICKETS[0] && TICKETS[0].id; nav('tickets'); }

  // ---------- the ticket for the conductor: today's colour, a moving band, the time to the second ----------
  const DAY = ['#1A5E8A', '#a8432b', '#3f6b35', '#9a6a12', '#0d6e64', '#7a3524', '#2d5f73']; // a different one each day, no purple
  function show(id) {
    const t = TICKETS.find(x => x.id === id);
    if (!t) return;
    const d = new Date(), col = DAY[Math.floor(d.getTime() / 864e5) % DAY.length];
    const what = t.kind === 'pass'
      ? `<h2>${esc(passName(t))}${t.period === 'day' ? ' · Day' : ''}</h2><p>${t.start === t.end ? fmtDate(t.start) : `${fmtShort(t.start)} – ${fmtShort(t.end)}`}${t.op ? ' · ' + esc(FARES.OPS[t.op].name) : ''}${t.name ? ' · ' + esc(t.name) : ''}</p>`
      : `<h2>${esc(t.from)} → ${esc(t.to)}</h2><p>${fmtDate(t.date)} · ${clock(t.dep)} · ${t.ride ? 'Wave Ride' : TYPES[t.type] || 'Single'} · ${whoText(t)} · ${t.cls === 1 ? '1st' : '2nd'} class${t.reservation ? ' · Seat reserved on ICE' : ''}</p>`;
    layer.innerHTML = `<section class="insp" style="--day:${col}" role="dialog" aria-label="Your ticket">
      <div class="band"></div>
      <div class="ib"><p class="k">SolTrans · ${(t.kind === 'pass' ? t.start <= todayISO() && todayISO() <= t.end : t.date === todayISO()) ? 'valid today' : 'not valid today'}</p>${what}
        <p class="clk" id="clk"></p>
        <div class="code">${fakeCode(t.id, 196)}<b>${esc(t.id)}</b></div>
        <button class="btn light wide" data-x="close">Done</button></div></section>`;
    const tick = () => { const c = qs('#clk'); if (!c) return clearInterval(T); c.textContent = new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: US }); };
    const T = setInterval(tick, 1000); tick();
  }

  // ---------- Wave Ride ----------
  const R = { from: null, plan: null, demo: false, label: '', dest: null, sig: '', follow: true, marker: null, choicesAt: 0 };
  let RIDE = null;
  try { RIDE = JSON.parse(localStorage.getItem('soltrans.ride') || 'null'); } catch (e) {}
  if (RIDE && (RIDE.demo || RIDE.date !== todayISO())) RIDE = null; // demos and yesterday's rides don't survive a reload
  function saveRide() {
    if (RIDE && !RIDE.demo) localStorage.setItem('soltrans.ride', JSON.stringify(RIDE)); else localStorage.removeItem('soltrans.ride');
    updateRideBar();
  }
  const rideNow = () => RIDE && RIDE.demo ? RIDE.simBase + (Date.now() - RIDE.realBase) / 1000 * RIDE.speed : nowSecs();
  function legTimes(l) {
    const r = PLANNER.routes[l.ri], L = LINES[r.line], S = sched().line(r.line);
    const t0 = S.first + l.i * S.every + tripDelay(r.line, l.i);
    return { r, L, d: L.dirs[r.dir], t0, arr: j => t0 + r.arr[j], dep: j => t0 + r.dep[j] };
  }
  // where the train of a boarded leg is: before departure, at stop j, moving from j to j+1, or at the end of the line
  function legPhase(l, now) {
    const { r, arr, dep } = legTimes(l), n = r.stops.length;
    if (now < dep(l.j0)) return { phase: 'before', j: l.j0 };
    if (now >= arr(n - 1)) return { phase: 'end', j: n - 1 };
    let j = l.j0;
    while (j < n - 1 && arr(j + 1) <= now) j++;
    return { phase: now < dep(j) ? 'at' : 'moving', j };
  }
  function trainPos(l, now) {
    const { r, arr, dep } = legTimes(l), ph = legPhase(l, now);
    if (ph.phase !== 'moving') return ll(r.stops[ph.j]);
    const f = Math.min(1, (now - dep(ph.j)) / Math.max(1, arr(ph.j + 1) - dep(ph.j)));
    return along(hop(r.stops[ph.j], r.stops[ph.j + 1]), f * f * (3 - 2 * f));
  }
  function planFromJourney(j) {
    const S = sched();
    return j.legs.filter(x => !x.walk).map(x => { const s = S.line(PLANNER.routes[x.ri].line);
      return { ri: x.ri, i: Math.round((x.t0 - s.first) / s.every), j0: x.i, j1: x.j }; });
  }
  function prepareRide(j, demo) {
    if (RIDE && RIDE.stage !== 'done') return nav('ride');
    const p = planFromJourney(j);
    if (!p.length) return;
    R.from = String(PLANNER.routes[p[0].ri].stops[p[0].j0]);
    R.plan = p; R.demo = demo;
    R.label = `${clock(j.dep)} → ${clock(j.arr)} · ${rides(j).map(x => B(LINES[x.line])).join(' ')}`;
    R.dest = j.legs[j.legs.length - 1].to;
    nav('ride');
  }
  function startDemo() {
    const r = recents();
    let from = r.trips[0] && r.trips[0].from, to = r.trips[0] && r.trips[0].to;
    if (from == null) { from = keyByName('Union Station'); to = keyByName('Downtown Long Beach'); }
    const S = sched();
    let T = nowSecs();
    if (T < S.first || T > S.last - 3600) T = 8 * 3600; // outside service hours, ride the morning train
    // the last trip can be from an address (door.js); if that one has no train right now, the stock trip
    const find = (a, b) => Door.fit(PLANNER.plan(Door.ends(a, 'first'), Door.ends(b, 'last'), T, S), T).find(x => x.legs.some(l => !l.walk));
    const j = find(from, to) || find(keyByName('Union Station'), keyByName('Downtown Long Beach'));
    if (!j) return toast('No train to ride right now.');
    prepareRide(j, true);
    render();
  }
  function defaultRideStation() { return A.from !== null && ST[A.from] ? A.from : homeStop(); }
  function checkIn() {
    const from = R.from || defaultRideStation();
    const demo = R.demo && R.plan;
    RIDE = { id: newId(), stage: 'waiting', from, at: from, plan: R.plan, legs: [], demo: !!demo, date: todayISO(), dest: R.dest ?? null, label: R.label };
    if (demo) {
      const first = legTimes(R.plan[0]);
      Object.assign(RIDE, { simBase: first.dep(R.plan[0].j0) - 100, realBase: Date.now(), speed: 40 });
    }
    RIDE.checkin = rideNow();
    R.plan = null; R.demo = false; R.label = ''; R.dest = null;
    SFX.chime(); if (navigator.vibrate) navigator.vibrate(30);
    saveRide(); render();
  }
  function boardTrain(ri, i, j0) {
    const plannedNext = RIDE.plan && RIDE.plan[RIDE.legs.length];
    if (!plannedNext || plannedNext.ri !== ri || plannedNext.i !== i) RIDE.plan = null; // the rider went their own way
    RIDE.legs.push({ ri, i, j0, j1: plannedNext && plannedNext.ri === ri ? plannedNext.j1 : null });
    RIDE.stage = 'onboard'; RIDE.missed = false;
    SFX.pop(); saveRide(); render();
  }
  // move the ride forward in time; returns true when something changed
  function advance() {
    if (!RIDE || RIDE.stage === 'done' || RIDE.stage === 'arrived') return false;
    const now = rideNow();
    if (RIDE.stage === 'waiting' && !RIDE.plan) {
      if (RIDE.dest != null) { // you said where you're going: follow the best way there from here
        const j = PLANNER.plan(placeKeys(RIDE.at), placeKeys(RIDE.dest), now, sched()).find(x => x.legs.some(l => !l.walk));
        if (j) { RIDE.plan = planFromJourney(j); return true; }
      }
      const x = boardRows(placeKeys(RIDE.at), now - 1, sched(), 1)[0]; // otherwise: the first train out is the one you're on
      if (x && now >= x.t) { RIDE.legs.push({ ri: x.ri, i: x.i, j0: x.j, j1: null }); RIDE.stage = 'onboard'; RIDE.missed = false; SFX.pop(); return true; }
      return false;
    }
    if (RIDE.stage === 'waiting' && RIDE.plan) {
      const next = RIDE.plan[RIDE.legs.length];
      if (!next) { RIDE.stage = 'arrived'; return true; }
      if (now >= legTimes(next).dep(next.j0)) { RIDE.legs.push({ ...next }); RIDE.stage = 'onboard'; SFX.pop(); return true; }
      return false;
    }
    if (RIDE.stage === 'onboard') {
      const l = RIDE.legs[RIDE.legs.length - 1], t = legTimes(l), n = t.r.stops.length;
      const target = l.j1 !== null && l.j1 !== undefined ? l.j1 : null;
      const reached = target !== null && now >= t.arr(target) ? target : now >= t.arr(n - 1) ? n - 1 : null;
      if (reached === null) return false;
      l.j1 = reached;
      const at = String(t.r.stops[reached]), arrived = t.arr(reached);
      const next = RIDE.plan && RIDE.plan[RIDE.legs.length];
      if (RIDE.plan && !next && String(t.r.stops[reached]) === String(t.r.stops[RIDE.plan[RIDE.plan.length - 1].j1])) {
        RIDE.at = at; RIDE.stage = 'arrived';
      } else if (next) {
        const nt = legTimes(next);
        RIDE.at = String(nt.r.stops[next.j0]);
        if (arrived + sched().change * 0.5 > nt.dep(next.j0)) { RIDE.plan = null; RIDE.missed = true; } // connection gone
        RIDE.stage = 'waiting';
      } else { RIDE.at = at; RIDE.plan = null; RIDE.stage = 'waiting'; }
      SFX.tick();
      return true;
    }
    return false;
  }
  function checkOut() {
    if (!RIDE) return;
    const now = rideNow();
    if (RIDE.stage === 'onboard') {
      const l = RIDE.legs[RIDE.legs.length - 1], ph = legPhase(l, now);
      const reached = ph.phase === 'before' ? null : ph.j;
      l.j1 = reached !== null && reached > l.j0 ? reached : null;
    }
    const legs = RIDE.legs.filter(l => l.j1 !== null && l.j1 !== undefined && l.j1 > l.j0).map(l => {
      const t = legTimes(l);
      return { line: t.r.line, dir: t.r.dir, ri: l.ri, t0: t.t0, i: l.j0, j: l.j1, from: t.r.stops[l.j0], to: t.r.stops[l.j1], dep: t.dep(l.j0), arr: t.arr(l.j1) };
    });
    let receipt = { none: true, at: RIDE.at };
    if (legs.length) {
      const j = { legs, dep: legs[0].dep, arr: legs[legs.length - 1].arr, changes: legs.length - 1 };
      const q = FARES.quote(j, { type: 'single', cls: 2, adults: 1, kids: 0, date: RIDE.date, reservation: false });
      receipt = { j, q };
      if (!RIDE.demo) {
        TICKETS.unshift({ id: newId(), kind: 'ticket', ride: true, created: Date.now(), ...journeySnapshot(j), type: 'single', cls: 2, adults: 1, kids: 0,
          date: RIDE.date, pay: 'wave', price: q.total, parts: q.parts.map(p => ({ label: p.label, detail: p.detail, amount: p.amount })), local: q.local, capped: q.capped });
        saveTickets();
      }
    }
    RIDE.receipt = receipt; RIDE.stage = 'done';
    SFX.coin(); setTimeout(() => SFX.chime(), 220); if (navigator.vibrate) navigator.vibrate([20, 60, 30]);
    saveRide(); render();
  }
  function swipeHTML(kind, label) {
    return `<div class="swipe ${kind === 'out' ? 'out' : ''}" data-swipe="${kind}"><div class="fill"></div><div class="label">${label}</div>
      <button class="knob" aria-label="${label}">${SVG.arrow}</button></div>`;
  }
  const rideSig = () => RIDE ? `${RIDE.stage}|${RIDE.legs.length}|${!!RIDE.plan}|${!!RIDE.missed}|${RIDE.legs.length ? RIDE.legs[RIDE.legs.length - 1].j1 : ''}` : 'none';

  function rideView() {
    setTab('ride');
    R.sig = rideSig(); R.marker = null;
    if (!RIDE) return rideReady();
    const skip = RIDE.demo && RIDE.stage !== 'done' ? '<button class="chip" data-x="skip">Skip 2 min</button>' : '';
    if (RIDE.stage === 'done') return receipt();
    const demo = RIDE.demo ? '<span class="demo-pill">Demo · 40× speed</span>' : '';
    const head = (k, h, extra = '') => `<article class="sign ride-hero ${RIDE.stage === 'arrived' ? 'amber' : ''}"><p class="k">${k}${demo}</p><h3>${h}</h3><div id="rideLive">${rideLive()}</div>${extra}</article>`;
    // the live card, the swipe and the check-in code stay where you swiped in: they never scroll away
    const pin = h => `<div class="ride-pin">${h}<div class="pin-acts">${swipeHTML('out', 'Swipe to check out')}<button class="qrb" data-x="ride-code" aria-label="Show your check-in code">${ms('qr_code_2', 30)}</button></div></div>`;
    if (RIDE.stage === 'waiting') {
      paint(`${top('Wave Ride', '', skip)}${pin(head(`Checked in · ${clock(RIDE.checkin)}`, esc(stName(RIDE.at))))}<div class="scroll">${rideCar()}</div>`);
    } else if (RIDE.stage === 'onboard') {
      const l = RIDE.legs[RIDE.legs.length - 1], t = legTimes(l);
      paint(`${top('Wave Ride', '', skip)}${pin(head(`On board · ${B(t.L)}`, `to ${esc(stName(t.d[t.d.length - 1].k))}`))}<div class="scroll">
        <div class="mapbox"><div id="map" class="leaflet-host"></div></div>
        <h2 class="h">Stops</h2><div class="list rstops" id="rideStops" style="--c:${t.L.color}">${rideStops()}</div></div>`);
      rideMap(l);
    } else if (RIDE.stage === 'arrived') {
      paint(`${top('Wave Ride', '', skip)}${pin(head('Arrived', esc(stName(RIDE.at))))}<div class="scroll">
        <p class="none center">Check out when you leave the station. Wave charges the best fare for the trip.</p></div>`);
    }
  }
  // while you wait: where on the platform, for the next train of the plan
  function rideCar() {
    const as = l => { if (!l || l.j1 === null || l.j1 === undefined) return null; const t = legTimes(l); return { line: t.L.i, dir: t.r.dir, i: l.j0, j: l.j1, from: t.r.stops[l.j0], to: t.r.stops[l.j1] }; };
    const n = RIDE.legs.length, x = as(RIDE.plan && RIDE.plan[n]);
    return x ? `<h2 class="h">Your train</h2>${Trains.tipHTML(x, as(RIDE.plan[n + 1]) || undefined, carWant(LINES[x.line]), true)}` : '';
  }
  // for the ticket inspector: you're checked in, since when, where, and on which train
  function rideCode() {
    if (!RIDE) return;
    if (!RIDE.id) { RIDE.id = newId(); saveRide(); }
    const d = new Date(), col = DAY[Math.floor(d.getTime() / 864e5) % DAY.length];
    const l = RIDE.stage === 'onboard' && RIDE.legs[RIDE.legs.length - 1], t = l && legTimes(l);
    layer.innerHTML = `<section class="insp" style="--day:${col}" role="dialog" aria-label="Your Wave Ride check-in">
      <div class="band"></div>
      <div class="ib"><p class="k">SolTrans · Wave Ride · checked in</p><h2>${esc(stName(RIDE.from))}${t ? ` → ${B(t.L)}` : ''}</h2>
        <p>Checked in ${fmtDate(RIDE.date)} at ${clock(RIDE.checkin)}${t ? ` · on the ${esc(t.L.badge)} to ${esc(stName(t.d[t.d.length - 1].k))}` : ` · at ${esc(stName(RIDE.at))}`}${RIDE.demo ? ' · demo' : ''}</p>
        <p class="clk" id="clk"></p>
        <div class="code">${fakeCode(RIDE.id, 196)}<b>${esc(RIDE.id)}</b></div>
        <button class="btn light wide" data-x="close">Done</button></div></section>`;
    const tick = () => { const c = qs('#clk'); if (!c) return clearInterval(T); c.textContent = new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: US }); };
    const T = setInterval(tick, 1000); tick();
  }
  function rideReady() {
    const from = R.from || defaultRideStation();
    R.from = from;
    paint(`${top('Wave Ride', '')}<div class="scroll">
      <article class="sign ride-hero"><p class="k">Wave Ride</p><h3>Skip the ticket machine.</h3>
        <p class="txt">Swipe in, ride, swipe out. Wave picks the cheapest fare.</p></article>
      <section class="ask"><a class="here" href="#pick/ride"><span class="dot"></span><span class="lbl">At</span><b>${esc(stName(from))}</b><small>Change</small></a>
        ${R.plan ? `<div class="following"><small>${R.demo ? 'Demo journey' : 'Following your journey'}</small><span>${R.label}</span></div>` : ''}</section>
      <p class="none left small">Your location is simulated: Wave uses your usual station.</p>
      ${swipeHTML('in', R.demo ? 'Swipe to start the demo' : 'Swipe to check in')}
      ${R.demo ? '' : `<button class="more" data-x="demo">Try a demo ride (fast-forward)</button>`}
      ${daySummary()}</div>`);
  }
  function rideLive() {
    if (!RIDE) return '';
    const now = rideNow();
    // a few short rows (label · what · when) under one big countdown: no sentences
    // label | what | platform | time: the platform always has its own column, so it lines up row to row
    const row = (k, what, when = '', cls = '', pl = '') => `<div class="rr ${cls}"><span>${k}</span><b>${what}</b><i>${pl ? P(pl) : ''}</i><em>${when}</em></div>`;
    const rows = r => `<div class="rrs">${r.filter(Boolean).join('')}</div>`;
    const big = (k, secs) => `<div class="big"><div><small>${k}</small><b>${mmss(Math.max(0, secs))}</b></div></div>`;
    if (RIDE.stage === 'waiting') {
      const next = RIDE.plan && RIDE.plan[RIDE.legs.length];
      if (next) {
        const t = legTimes(next), dep = t.dep(next.j0), pl = t.d[next.j0].pl;
        const walk = RIDE.legs.length && String(t.r.stops[next.j0]) !== String(legTimes(RIDE.legs[RIDE.legs.length - 1]).r.stops[RIDE.legs[RIDE.legs.length - 1].j1]);
        return `${big('Leaves in', dep - now)}${rows([
          walk ? row('Walk to', esc(stName(t.r.stops[next.j0]))) : '',
          row('Board', `${B(t.L)} ${esc(stName(t.d[t.d.length - 1].k))}`, clock(dep), '', pl)])}`;
      }
      return `<p class="txt">${RIDE.missed ? 'Connection missed. Wave follows the next one, same fare.' : 'Phone away. Wave spots your train.'}</p>
        <p class="ride-status"><i></i>Checked in ${mmss(now - RIDE.checkin)}</p>`;
    }
    if (RIDE.stage === 'onboard') {
      const l = RIDE.legs[RIDE.legs.length - 1], t = legTimes(l), ph = legPhase(l, now);
      const nm = j => esc(stName(t.r.stops[j])), pl = j => t.d[j].pl;
      const tg = l.j1 !== null && l.j1 !== undefined ? l.j1 : null; // where you get off
      const toTarget = tg !== null && ph.phase !== 'end' && !(ph.phase === 'at' && ph.j === tg);
      let head = '', r1 = '';
      if (ph.phase === 'before') { head = big('Leaves in', t.dep(l.j0) - now); r1 = row('Board', nm(l.j0), clock(t.dep(l.j0)), '', pl(l.j0)); }
      else if (ph.phase === 'at') { head = toTarget ? big('Get off in', t.arr(tg) - now) : big('Leaves in', t.dep(ph.j) - now); r1 = row('Now at', nm(ph.j), '', '', pl(ph.j)); }
      else if (ph.phase === 'moving') { head = toTarget ? big('Get off in', t.arr(tg) - now) : big('Next stop in', t.arr(ph.j + 1) - now); if (!(toTarget && ph.j + 1 === tg)) r1 = row('Next stop', nm(ph.j + 1), clock(t.arr(ph.j + 1)), '', pl(ph.j + 1)); }
      else r1 = row('End of the line', nm(ph.j));
      const off = tg !== null ? row('Get off', nm(tg), clock(t.arr(tg)), 'hl', pl(tg)) : '';
      const next = RIDE.plan && RIDE.plan[RIDE.legs.length];
      const chg = next ? (() => { const nt = legTimes(next); return row('Change', B(nt.L), clock(nt.dep(next.j0)), '', nt.d[next.j0].pl); })() : '';
      return `${head}${rows([r1, off, chg])}`;
    }
    if (RIDE.stage === 'arrived') return `<p class="txt">You made it. Swipe out when you leave.</p>`;
    return '';
  }
  function rideStops() {
    const l = RIDE.legs[RIDE.legs.length - 1], t = legTimes(l), now = rideNow(), ph = legPhase(l, now), n = t.r.stops.length;
    let html = '';
    for (let j = l.j0; j < n; j++) {
      const time = j === l.j0 ? t.dep(j) : t.arr(j);
      const past = ph.phase !== 'before' && (j < ph.j || (j === ph.j && ph.phase === 'moving'));
      const here = (ph.phase === 'at' || ph.phase === 'before' || ph.phase === 'end') && j === ph.j;
      const canOff = j > l.j0 && !past && !here;
      html += `<div class="rs ${past ? 'past' : ''} ${here ? 'here' : ''} ${l.j1 === j ? 'target' : ''}"><span class="tm">${clock(time)}</span>
        <span class="nm">${esc(stName(t.r.stops[j]))}</span>${t.d[j].pl ? P(t.d[j].pl) : ''}
</div>`;
    }
    return html;
  }
  function rideMap(l) {
    const map = baseMap();
    if (!map) return;
    const LF = window.L, t = legTimes(l), path = trackPath(t.r.stops.slice(l.j0).map(String));
    LF.polyline(path, { color: '#fff', weight: 9 }).addTo(map);
    LF.polyline(path, { color: t.L.color, weight: 5 }).addTo(map);
    t.r.stops.slice(l.j0).forEach(k => LF.circleMarker(ll(k), { radius: 3.5, color: t.L.color, weight: 2, fillColor: '#fff', fillOpacity: 1 }).bindTooltip(esc(stName(k))).addTo(map));
    R.marker = LF.circleMarker(trainPos(l, rideNow()), { radius: 10, color: '#fff', weight: 3.5, fillColor: t.L.color, fillOpacity: 1 }).addTo(map);
    R.follow = true;
    map.on('dragstart', () => { R.follow = false; });
    map.setView(R.marker.getLatLng(), 13);
  }
  function receipt() {
    const r = RIDE.receipt;
    const tickSVG = '<svg class="tick" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="29" fill="none" stroke="currentColor" stroke-width="4"/><path d="M19 33l9 9 17-19" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    if (r.none) return paint(`${top('Wave Ride', '')}<div class="scroll"><div class="card receipt">${tickSVG}<h2>Checked out</h2><p>${esc(stName(r.at))}</p>
        <div class="amt">$0.00</div><p class="muted">No ride, no charge.</p></div><button class="btn ocean wide" data-x="ride-done">Done</button></div>`);
    const { j, q } = r, from = j.legs[0].from, to = j.legs[j.legs.length - 1].to;
    paint(`${top('Wave Ride', '')}<div class="scroll"><div class="card receipt">${tickSVG}<h2>Checked out</h2>
        <p>${esc(stName(from))} → ${esc(stName(to))}<br><span class="muted">${clock(j.dep)} – ${clock(j.arr)} · ${j.legs.map(x => B(LINES[x.line])).join(' ')}</span></p>
        <div class="amt">${q.total === 0 ? 'Included' : money(q.total)}</div>
        <p class="muted">${RIDE.demo ? 'Demo ride · not charged' : 'Charged to your Wave account'}</p>
        <div class="fl">${q.parts.map(p => `<div><span>${opPill(p.op)} <b>${esc(p.label)}</b> · ${esc(p.detail)}${p.notes.map(x => `<em>${esc(x)}</em>`).join('')}</span><span>${p.amount === 0 ? 'Included' : money(p.amount)}</span></div>`).join('')}</div>
        <p class="muted small">Best fare: we priced each line you rode and checked your passes and today's caps.</p></div>
      ${RIDE.demo ? '' : daySummary()}
      <button class="btn ocean wide" data-x="ride-done">Done</button></div>`);
  }
  // one clock for the ride: move it forward, then update the screen (full re-render only when the stage changes)
  setInterval(() => {
    if (!RIDE || RIDE.stage === 'done') return;
    let changed = false;
    for (let n = 0; n < 12 && advance(); n++) changed = true;
    if (changed) saveRide();
    if (A.route !== 'ride' || layer.innerHTML) return;
    if (changed || rideSig() !== R.sig) return render();
    const live = qs('#rideLive'); if (live) live.innerHTML = rideLive();
    if (RIDE.stage === 'onboard') {
      const stops = qs('#rideStops'); if (stops) stops.innerHTML = rideStops();
      const l = RIDE.legs[RIDE.legs.length - 1], pos = trainPos(l, rideNow());
      if (R.marker) { R.marker.setLatLng(pos); if (R.follow && MAP) MAP.panTo(pos, { animate: true, duration: .8 }); }
    }
    if (RIDE.stage === 'waiting' && !RIDE.plan && Math.floor(Date.now() / 10000) !== R.choicesAt) {
      R.choicesAt = Math.floor(Date.now() / 10000);
    }
  }, 1000);

  // ---------- swipe to check in / out ----------
  let DRAG = null;
  document.addEventListener('pointerdown', e => {
    const knob = e.target.closest('.swipe .knob');
    if (!knob) return;
    e.preventDefault();
    const sw = knob.parentElement;
    DRAG = { sw, x0: e.clientX, x: 0, max: sw.clientWidth - 66 };
    sw.classList.add('dragging');
  });
  document.addEventListener('pointermove', e => {
    if (!DRAG) return;
    DRAG.x = Math.max(0, Math.min(DRAG.max, e.clientX - DRAG.x0));
    DRAG.sw.style.setProperty('--x', DRAG.x + 'px');
  });
  function endDrag() {
    if (!DRAG) return;
    const { sw, x, max } = DRAG;
    DRAG = null;
    sw.classList.remove('dragging');
    if (x > max * 0.82) { sw.style.setProperty('--x', max + 'px'); setTimeout(() => doSwipe(sw.dataset.swipe), 120); }
    else sw.style.setProperty('--x', '0px');
  }
  document.addEventListener('pointerup', endDrag);
  document.addEventListener('pointercancel', endDrag);
  const doSwipe = kind => { if (kind === 'in') checkIn(); else checkOut(); };

  // ---------- swipe a connection: to the left saves it (the star), to the right is its ticket ----------
  // Both are also a tap away, on the star and on the connection's own page. The browser keeps scrolling up and down (CSS touch-action)
  let SWIPE = null;
  const swipeBack = (j, f) => { if (!rides(j).length) return ''; const on = Saved.has(j);
    return `<div class="under" aria-hidden="true"><span class="tk">${ms('confirmation_number', 24)}<span>${f.state === 'have' ? 'Show ticket' : f.state === 'pay' ? 'Buy ticket' : f.pass ? 'Show pass' : 'No ticket needed'}</span></span><span class="sv"><span>${on ? 'Remove' : 'Save'}</span>${ms('star', 24, !on)}</span></div>`; };
  const swipeMove = x => { SWIPE.w.style.setProperty('--dx', x + 'px'); SWIPE.w.classList.toggle('right', x > 0); SWIPE.w.classList.toggle('set', Math.abs(x) >= 84); };
  view.addEventListener('touchstart', e => {
    const w = e.target.closest('.connw'), t = e.touches[0];
    // from the very edge it's the phone's own "back"
    if (!w || !w.querySelector('.under') || e.touches.length > 1 || t.clientX < 22 || e.target.closest('.cstar')) return;
    SWIPE = { w, x: t.clientX, y: t.clientY, dx: 0, on: false };
  }, { passive: true });
  view.addEventListener('touchmove', e => {
    if (!SWIPE) return;
    const t = e.touches[0], dx = t.clientX - SWIPE.x, dy = t.clientY - SWIPE.y;
    if (!SWIPE.on) {
      if (Math.abs(dy) > 9 && Math.abs(dy) >= Math.abs(dx)) { SWIPE = null; return; }
      if (Math.abs(dx) < 10) return;
      SWIPE.on = true; SWIPE.x += Math.sign(dx) * 10; SWIPE.w.classList.add('swiping');
      return;
    }
    if (e.cancelable) e.preventDefault();
    SWIPE.dx = Math.abs(dx) <= 120 ? dx : Math.sign(dx) * (120 + (Math.abs(dx) - 120) * .25); // past what's needed it gets heavier
    swipeMove(SWIPE.dx);
  }, { passive: false });
  function swipeEnd(done) {
    if (!SWIPE) return;
    const { w, dx, on } = SWIPE;
    if (on) { swipeMove(0); w.classList.remove('swiping'); A.swiped = Date.now(); }
    SWIPE = null;
    const n = +w.dataset.n, j = A.res[n];
    if (!on || !done || Math.abs(dx) < 84 || !j) return;
    if (dx < 0) { const star = w.querySelector('.cstar'); if (star) setTimeout(() => { if (star.isConnected) star.click(); }, 0); return; }
    const f = fare(j, dateOf(j));
    if (f.state === 'pay') buy(j, dateOf(j)); else if (f.state === 'have') show(f.ticket.id); else if (f.pass) show(f.pass.id); else toast(f.note);
  }
  view.addEventListener('touchend', () => swipeEnd(true));
  view.addEventListener('touchcancel', () => swipeEnd(false));

  // ---------- routing ----------
  function nav(h) { if (location.hash.slice(1) === h) render(); else location.hash = h; }
  function render() {
    clearInterval(A.timer); A.timer = null;
    if (MAP) { MAP.remove(); MAP = null; }
    R.marker = null;
    const [v, a, b, c] = (location.hash.slice(1) || 'plan').split('/');
    A.route = v;
    if (v === 'pick') pickView(a);
    else if (v === 'board') boardView(a);
    else if (v === 'map' || v === 'live') mapView(a);
    else if (v === 'ride') rideView();
    else if (v === 'tickets' || v === 'wallet') ticketsView(); // #wallet: the shop's "View wallet"
    else if (v === 'settings') settingsView();
    else if (v === 'plan' && a === 'results') results(b, c);
    else if (v === 'plan' && a === 'j') steps(+b);
    else if (v === 'plan' && a === 'c') sharedView(location.hash.slice(1).split('/').slice(2));
    else homeView();
  }
  // to another screen without waiting for the browser's hashchange, so what the tap opens can take the keyboard
  function go(h, replace) { history[replace ? 'replaceState' : 'pushState'](null, '', '#' + h); arrive(); }
  function arrive() { layer.innerHTML = ''; qs('#toast').classList.remove('on'); enter(); render(); }
  window.renderMain = () => { if (!layer.innerHTML) render(); }; // tickets.js calls this after a purchase
  // a new screen slides its parts in (CSS .view.enter); redraws on the same screen don't
  const enter = () => { view.classList.add('enter'); clearTimeout(A.enterT); A.enterT = setTimeout(() => view.classList.remove('enter'), 600); };
  window.addEventListener('hashchange', arrive);

  // ---------- events ----------
  const byId = id => Saved.list().find(c => c.id === id);
  document.addEventListener('touchstart', () => {}, { passive: true }); // iPhone Safari shows :active (the press) only with a touch listener
  document.addEventListener('click', e => {
    // a train's popup on the map (live.js) links to the website's pages: here a station is its departures
    const st = e.target.closest('.train-pop a[href^="#station="]');
    if (st) { e.preventDefault(); return nav('board/' + st.getAttribute('href').slice(9)); }
    const pick = e.target.closest('a[href^="#pick/"]');
    if (pick && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
      e.preventDefault();
      // the names over the results: change one, keep the other. A.edit = [from, to] as they were
      A.adding = null;
      if (/^#plan\/results/.test(location.hash)) A.edit = [A.a, A.b]; else if (A.route !== 'pick') A.edit = null;
      return go(pick.getAttribute('href').slice(1));
    }
    // the swipe's arrow: a screen reader or a keyboard "clicks" it, and that's enough; a finger that only taps gets told how
    const knob = e.target.closest('.swipe .knob');
    if (knob) { if (e.detail === 0) doSwipe(knob.parentElement.dataset.swipe); else if (!knob.parentElement.style.getPropertyValue('--x').replace(/^0px$/, '')) toast('Slide the arrow all the way across.'); return; }
    // the finger lifting off a card it just swiped isn't a tap on it
    if (e.isTrusted && A.swiped && Date.now() - A.swiped < 350 && e.target.closest('.connw')) { e.preventDefault(); return; }
    const el = e.target.closest('[data-x]');
    if (!el) return;
    const x = el.dataset.x;
    if (x === 'picked') return picked(el.dataset.k);
    if (x === 'addresses') { const q = qs('#q').value.trim(); A.found = { q, busy: true }; qs('#hits').innerHTML = hits(q); qs('#q').focus({ preventScroll: true }); return lookUp(q); }
    if (x === 'add') { A.adding = A.pick; return go('pick/add' + el.dataset.v); }
    if (x === 'forget') { Door.setMine(el.dataset.v, null); return render(); }
    if (x === 'locate') { const l = el.querySelector('b'); l.textContent = 'Finding you…'; return Door.locate().then(p => { if (A.route === 'pick') picked(p); }, err => { l.textContent = 'My location'; toast(Door.WHERE_NOT[err.message] || Door.WHERE_NOT.off); }); }
    if (x === 'plan-place') { A.to = el.dataset.k; if (sameEnd(A.boardAt, A.from) || A.from === null) { A.edit = null; return go('pick/from'); } A.mode = 'now'; return nav(url(A.a, A.b)); }
    if (x === 'way' || x === 'maxwalk') {
      if (x === 'way') Door.toggle(el.dataset.end, el.dataset.v); else Door.stepMax(+el.dataset.v);
      const box = el.closest('.ways'), pick = `[data-x="${x}"][data-v="${el.dataset.v}"]${x === 'way' ? `[data-end="${el.dataset.end}"]` : ''}`;
      if (A.route === 'settings') box.outerHTML = waysHTML(true); else { compute(); qs('#conns').innerHTML = connsHTML(); }
      const again = view.querySelector(`.ways ${pick}`); if (again) again.focus({ preventScroll: true });
      return;
    }
    if (x === 'mode') {
      const was = A.mode; A.mode = el.dataset.v;
      if (A.mode === 'now') { A.date = null; return refreshOpts(); }
      if (was === 'now' || !A.t) A.t = nowHM();
      // arriving by now is too late: start an hour ahead, on the quarter hour
      if (A.mode === 'arr' && !A.date && hm2s(A.t) <= nowSecs() + 60) { const t = Math.ceil((nowSecs() + 3600) / 900) * 900; if (t >= 86400) A.date = addDays(todayISO(), 1); A.t = clock24(t); }
      return refreshOpts();
    }
    if (x === 'all-status') { A.allStatus = true; const s = view.querySelector('.scroll').scrollTop; render(); view.querySelector('.scroll').scrollTop = s; return; }
    if (x === 'nudge') { const base = (A.t ? hm2s(A.t) : nowSecs()) + +el.dataset.v * 60; A.t = clock24(((base % 86400) + 86400) % 86400); return refreshOpts(); }
    if (x === 'whendone') { layer.innerHTML = ''; return refreshOpts(); }
    if (x === 'extras' || x === 'extra') {
      // what came out goes back in before the row closes
      const out = [...view.querySelectorAll('.boardopt:not(.on, .held)')], box = view.querySelector('.extras');
      if (x === 'extras' && A.extras && out.length && !calm()) {
        if (box.classList.contains('shut')) return;
        box.classList.add('shut');
        if (out.length === view.querySelectorAll('.boardopt').length && A.res.length && !A.wrap) box.classList.add('tuck');
        setTimeout(() => { A.extras = false; if (box.isConnected) { qs('#conns').innerHTML = connsHTML(); view.querySelector('.plus').focus({ preventScroll: true }); } }, 200);
        return;
      }
      if (x === 'extras') A.extras = !A.extras;
      else { EXTRAS.find(o => o.id === el.dataset.v).toggle(el.dataset.half); A.extras = false; compute(); }
      qs('#conns').innerHTML = connsHTML();
      const plus = view.querySelector('.plus'); if (plus) plus.focus({ preventScroll: true }); // gone where none of them apply
      return;
    }
    if (x === 'stepfree') { Access.setWanted(!Access.wanted()); return refreshOpts(); }
    if (x === 'swap') { [A.from, A.to] = [A.b, A.a]; return nav(url(A.a, A.b)); }
    if (x === 'shift') {
      const later = el.dataset.v === '1';
      const base = later && A.res.length ? Math.max(...mainRes().map(doorDep)) + 60 : (A.res.length ? Math.min(...mainRes().map(doorDep)) : planTime()) - 3600;
      if (A.wrap) { A.date = addDays(A.date || todayISO(), 1); A.wrap = false; }
      A.mode = 'dep'; A.t = clock24(Math.min(86340, Math.max(0, base))); return render();
    }
    if (x === 'version') { if (Thanks.tap()) { layer.innerHTML = Thanks.html(SVG.x); Thanks.run(layer); SFX.chime(); layer.querySelector('.pop-x').focus({ preventScroll: true }); } return; } // an easter egg
    if (x === 'thanks-close') { layer.innerHTML = ''; return; }
    if (x === 'la2016') { const now = LA16.toggle(); if (A.route === 'pick') nav('plan'); else render(); return toast(now ? 'Welcome to 2016.' : 'Back to today.'); }
    if (x === 'toother') { const h = qs('#otherWays'); h.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block: 'start' }); h.focus({ preventScroll: true }); return; }
    if (x === 'share') { const j = A.res[A.sel]; if (j) Saved.share(j, dateOf(j)).then(r => { if (r === 'copied') toast('Link copied. Paste it in a message.'); if (r === 'failed') toast('Sharing isn\'t available here.'); }); return; }
    if (x === 'savej') { const j = A.res[A.sel]; if (!j) return; toggleSaved(j); el.outerHTML = saveJBtn(j); view.querySelector('.savej').classList.add('flip'); return; }
    if (x === 'savec') { const j = A.res[+el.dataset.j]; if (!j) return; const w = el.parentElement; toggleSaved(j); el.outerHTML = starBtn(j, +el.dataset.j); w.querySelector('.cstar').classList.add('flip'); const u = w.querySelector('.under'); if (u) u.outerHTML = swipeBack(j, fare(j, dateOf(j))); return; }
    if (x === 'unsave') { Saved.remove(el.dataset.id); SFX.pop(false); toast('Removed from your saved connections.'); return render(); }
    if (x === 'openj') { const c = byId(el.dataset.id); if (!c) return render(); A.from = c.j.first ? c.j.first.place : c.from; A.to = c.j.last ? c.j.last.place : c.to; A.res = [c.j]; A.shared = null; A.fromRes = false; return nav('plan/j/0'); }
    if (x === 'net') { A.net = el.dataset.v || 'all'; return render(); }
    if (x === 'card-close') return stationCard(null);
    if (x === 'plan-to') { A.to = el.dataset.k; if (A.from === null || !ST[A.from]) A.from = home(); if (sameEnd(A.a, A.b)) { A.edit = null; return go('pick/from'); } A.mode = 'now'; return nav(url(A.a, A.b)); }
    if (x === 'shop') { A.shop = el.dataset.v; const p = view.querySelector('.scroll'), y = p.scrollTop; render(); view.querySelector('.scroll').scrollTop = y; return; }
    if (x === 'pass') return openPass(el.dataset.p, el.dataset.op || null, el.dataset.period);
    if (x === 'lang') { if ((el.dataset.v === 'es') !== (window.SOLTRANS_LANG === 'es-US') && window.setSiteLang) window.setSiteLang(el.dataset.v); return; }
    if (x === 'units') { const cur = typeof UNITS !== 'undefined' ? UNITS : 'us'; if (el.dataset.v !== cur) setUnits(el.dataset.v); return; }
    if (x === 'stepfree-set') { Access.setWanted(!Access.wanted()); return render(); }
    if (x === 'sound') { SFX.toggle(); if (SFX.enabled()) SFX.pop(); return render(); }
    if (x === 'home-auto') { localStorage.removeItem(HOME_KEY); A.from = null; return render(); }
    if (x === 'clear-journeys') { Saved.clear(); return render(); }
    if (x === 'barstyle') { localStorage.setItem('soltrans.wave.bar', el.dataset.v); return render(); }
    if (x === 'dev-toggle') { if (devMode()) localStorage.removeItem(DEV_KEY); else localStorage.setItem(DEV_KEY, '1'); return render(); }
    if (x === 'lax-open') return laxPop();
    if (x === 'lax-close') return laxShut();
    if (x === 'lax-go') { A.to = el.dataset.k; A.mode = 'now'; return nav(url(A.a, A.b)); }
    if (x === 'rm') { const i = TICKETS.findIndex(t => t.id === el.dataset.id); if (i >= 0) { TICKETS.splice(i, 1); saveTickets(); } return render(); }
    if (x === 'clear-wallet') { TICKETS.splice(0, TICKETS.length); saveTickets(); return render(); }
    if (x === 'buy') { const c = el.dataset.id && byId(el.dataset.id); const j = c ? c.j : A.res[+el.dataset.j]; return j && buy(j, c ? Saved.date(j) : dateOf(j)); }
    if (x === 'show') return show(el.dataset.id);
    if (x === 'close') { layer.innerHTML = ''; return render(); }
    if (x === 'ride-plan') { const j = A.res[+el.dataset.j]; return j && prepareRide(j, false); }
    if (x === 'plan-from') { A.from = el.dataset.k; useStation(A.from); A.edit = null; return go('pick/to'); }
    if (x === 'checkin-here') { R.from = el.dataset.k; R.plan = null; R.demo = false; R.label = ''; return nav('ride'); }
    if (x === 'demo') return startDemo();
    if (x === 'board-train' && RIDE) { const [ri, i, j] = el.dataset.b.split(',').map(Number); return boardTrain(ri, i, j); }
    if (x === 'off' && RIDE) {
      const l = RIDE.legs[RIDE.legs.length - 1], j = +el.dataset.j;
      l.j1 = l.j1 === j ? null : j;
      const planned = RIDE.plan && RIDE.plan[RIDE.legs.length - 1];
      if (planned && planned.j1 !== l.j1) RIDE.plan = null;
      saveRide(); R.sig = ''; return;
    }
    if (x === 'skip' && RIDE && RIDE.demo) { RIDE.simBase += 120; return; }
    if (x === 'ride-code') return rideCode();
    if (x === 'ride-done') { RIDE = null; saveRide(); return render(); }
  });
  document.addEventListener('toggle', e => { if (e.target.matches && e.target.matches('.testing')) A.testing = e.target.open; }, true);
  document.addEventListener('input', e => {
    if (e.target.id === 'q') redoHits(e.target.value);
    if (e.target.id === 't' && e.target.value) A.t = e.target.value;
  });
  document.addEventListener('change', e => {
    // the time stays as it is while its wheel is open (redrawing it would close the wheel): only the connections change
    if (e.target.id === 't' && e.target.value) { A.t = e.target.value; const c = qs('#conns'); if (c) { compute(); c.innerHTML = connsHTML(); } return; }
    if (e.target.id === 'day') { const v = e.target.value; A.date = v && v > todayISO() ? v : null; const c = qs('#conns'); if (c) { compute(); c.innerHTML = connsHTML(); } return; }
    if (e.target.id === 'city') { A.city = e.target.value; const c = qs('#localCard'); if (c) c.outerHTML = passCard('local'); }
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target.id === 'q') { const f = qs('#hits .hit'); if (f) f.click(); }
    if (e.key === 'Escape' && layer.querySelector('.pop')) return laxShut();
    if (e.key === 'Escape' && layer.innerHTML) { layer.innerHTML = ''; refreshOpts(); }
    if ((e.key === 'Enter' || e.key === ' ') && e.target.closest && e.target.closest('.swipe .knob')) { e.preventDefault(); doSwipe(e.target.closest('.swipe').dataset.swipe); }
  });

  // ---------- icons ----------
  const ms = waveIcon; // icons.js
  document.querySelectorAll('#tabs [data-icon]').forEach(el => { el.innerHTML = ms(el.dataset.icon, 25) + ms(el.dataset.icon, 25, true); }); // the filled one shows on the current tab
  const SVG = {
    search: ms('search'), wave: ms('contactless'), warn: ms('warning', 18), walk: ms('directions_walk'), change: ms('swap_vert'), swap: ms('swap_vert', 20),
    flag: ms('flag'), clock: ms('schedule', 18), down: ms('expand_more', 18), access: ms('accessible', 20), check: ms('check', 18), board: ms('train', 22),
    live: ms('sensors'), arrow: ms('arrow_forward', 26), x: ms('close', 20), star: ms('star', 19), starOn: ms('star', 19, true), next: ms('chevron_right', 22),
  };

  render();
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
