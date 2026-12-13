// SolTrans site pages: home, departure boards, fares & passes, service updates, footer, mode pictograms.
// Uses globals from app.js (LINES, ST, AT, PLANNER, state, sched, stName, badgeHTML, placeKeys, …),
// fares.js (FARES) and tickets.js (money, passHTML, walletHTML), all defined before any of these run.

// ---------- modes & pictograms ----------
function modeOf(L) {
  const set = typeof LINE_SETTINGS !== 'undefined' && LINE_SETTINGS[L.code];
  if (set && set.mode && MODES[set.mode]) return set.mode; // chosen in the admin page (e.g. a fast "tram" that is really regional)
  const c = L.code;
  if (/^(TSF )?ICE/.test(c)) return 'ice';
  if (/^(TSF )?IC\d/.test(c)) return 'ic';
  if (/^TLA X/.test(c)) return 'x';
  if (/^(TSF |TSC |SLC )?RE\d/.test(c)) return 're';
  if (/^(TSD |TSF |TSC |SLC |TLV )?S\d/.test(c)) return 's';
  if (/^(LAX|OAK)/.test(c)) return 'air';
  if (/^1XX/.test(c)) return 's';            // Caltrain Local
  if (/^[45]XX/.test(c)) return 're';        // Caltrain Limited, Baby Bullet
  if (/^(MUNI|VTA|UTA|DL|T\d|SLC Emma|PC)/.test(c)) return 'tram';
  return 'metro';
}
// One badge per mode, all the same size: letters for rail services, a pictogram only where letters don't work.
const MODES = {
  metro: { name: 'Metro', text: 'M' },
  tram: { name: 'Tram / light rail', svg: '<path d="M9 2.5h6M12 2.5V6"/><rect x="5" y="6" width="14" height="12" rx="2.5"/><path d="M5 11.5h14M9 21.5l1-3.5M15 21.5l-1-3.5"/>' },
  air: { name: 'Airport shuttle', svg: '<path fill="currentColor" stroke="none" d="M10.5 3.5c0-.8.7-1.5 1.5-1.5s1.5.7 1.5 1.5V9l7 4v2l-7-2v5l2 1.5V21l-3.5-1-3.5 1v-1.5l2-1.5v-5l-7 2v-2l7-4z"/>' },
  s: { name: 'S-Bahn', text: 'S' }, re: { name: 'RegioExpress', text: 'RE' }, x: { name: 'Crossrail', text: 'X' },
  ic: { name: 'InterCity', text: 'IC' }, ice: { name: 'ICE', text: 'ICE', fill: true },
};
function modeIcon(L) {
  const m = MODES[modeOf(L)];
  const cls = `mode${m.fill ? ' fill' : ''}${m.text && m.text.length > 2 ? ' long' : ''}`;
  const inner = m.text ? `<b>${m.text}</b>`
    : `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${m.svg}</svg>`;
  return `<span class="${cls}" title="${m.name}">${inner}</span>`;
}
const lineTag = (L, size = 'sm') => `<span class="linetag">${modeIcon(L)}${badgeHTML(L, size)}</span>`;

// operator colours: TLA blue, TSD purple, Alta red, TPS amber come from the Wave palette; the rest are provisional
const OP_COLOR = { TLA: '#1A5E8A', TSD: '#6b3fa0', ALTA: '#b8322a', TPS: '#C97B2A', TSF: '#2f7a6d', TSC: '#7a8b2e', UT: '#8a4b3a', TLV: '#a8456b' };
const OP_SHORT = { ALTA: 'Alta' };
const opPill = op => `<span class="opill" style="--op:${OP_COLOR[op] || '#7a7166'}">${OP_SHORT[op] || op}</span>`;

// SolTrans Radio: one stream per operator, local hosts in short seasons (sounds from the culture book)
const RADIO = {
  TLA: ['East LA Latin', 'South Central R&B and hip hop', 'Silver Lake indie', 'Arts District electronic'],
  TSF: ['Oakland hip hop', 'Fillmore jazz', 'Wine country acoustic'],
  TPS: ['Desert and festival sounds from the Coachella Valley'],
  ALTA: ['Long-distance listening for the desert, the mountains and the coast'],
};
function radioHTML(op) {
  const shows = RADIO[op] || ['This season\'s local hosts'];
  const show = shows[new Date().getHours() % shows.length];
  const name = op === 'ALTA' ? 'Alta' : op;
  return `<div class="card radio"><span class="eq"><i></i><i></i><i></i><i></i></span>
    <div><b>SolTrans Radio · ${name}</b><small>On now: ${esc(show)}. Scan the code in any carriage to listen.</small></div></div>`;
}

// the line that ran here before
const HISTORY = {
  TLA: 'Pacific Electric\'s Red Cars once ran over a thousand miles of track across Southern California. The last one, to Long Beach, ran in 1961.',
  TSD: 'John D. Spreckels\' San Diego Electric Railway carried the city until 1949. TSD picks up where it left off.',
  TSF: 'Key System trains crossed the Bay Bridge until 1958. The Second Transbay Tube is how we get that crossing back.',
  UT: 'The Bamberger interurban linked Salt Lake City and Ogden until 1952.',
};

// ---------- shared bits ----------
function footerHTML() {
  return `<footer class="site-foot">
    <div class="foot-brand"><div class="brand-name"><span>Sol</span>Trans <small>Rail</small></div>
      <p>The family behind TLA, TSF, TSD, TPS, Alta and TSC. One ticket, one timetable, one Wave app, and every operator keeps its own name.</p></div>
    <nav class="foot-links"><a href="#plan">Journey planner</a><a href="#board">Departures</a><a href="#network">Network</a><a href="#fares">Fares &amp; passes</a><a href="#updates">Service updates</a><a href="#about">About SolTrans</a><a href="wave.html">Wave app</a><a href="#wallet">Wave wallet</a></nav>
    <p class="foot-note">Every corridor here once had a train. We're putting them back. SolTrans is a fictional network, built line by line in NIMBY Rails;
      every train on this site runs in the game. Timetables are made up from real run times, and fares are placeholders for now.</p>
  </footer>`;
}
function stationPicker(id, label, k, ph) {
  return `<label class="pfield">${label}
    <input id="${id}" type="text" autocomplete="off" spellcheck="false" placeholder="${ph}" value="${k !== null && k !== undefined ? esc(stName(k)) : ''}">
    <div class="sug" id="${id}Sug"></div></label>`;
}
const nowSecs = () => { const d = new Date(); return d.getHours() * 3600 + d.getMinutes() * 60 + d.getSeconds(); };

// deterministic random numbers for a given day (so the "news" stays put all day)
function seeded(str) {
  let h = 1779033703 ^ str.length;
  for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 3432918353), h = h << 13 | h >>> 19;
  return () => { h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; };
}

// ---------- service status (fictional, generated per day) ----------
let STATUS_CACHE = null;
function serviceStatus() {
  const day = todayISO();
  if (STATUS_CACHE && STATUS_CACHE.day === day) return STATUS_CACHE;
  const rnd = seeded('soltrans-' + day), pick = a => a[Math.floor(rnd() * a.length)];
  const namedStops = L => [...new Set(L.stops.map(s => s[0]))].filter(named);
  const minor = [
    s => `Signal fault near ${s}. A crew is on site and trains are running a few minutes behind.`,
    s => `A train is held at ${s} while staff help a passenger. We'd rather be a few minutes late than leave someone behind.`,
    s => `Door fault on a train at ${s}. It's been taken out of service, and the next one is right behind it.`,
    s => `Busy platforms at ${s} after an event. Staff are on the platform and extra trains are on the way.`,
    s => `A family of ducks crossed the track near ${s}. We waited.`,
  ];
  const works = [
    (a, b) => `Track renewal between ${a} and ${b} tonight after 22:00. Trains run every 20 minutes on the other track.`,
    (a, b) => `New roof and warmer lighting going in at ${a} this weekend. Some trains towards ${b} use a different platform, so check the board.`,
    (a, b) => `Overnight work between ${a} and ${b}. Last trains leave 15 minutes earlier. Sorry, night owls.`,
  ];
  const severe = [
    (a, b) => `No trains between ${a} and ${b} after a power fault. Replacement shuttles run every 10 minutes, and staff at both stations will point the way. We'll post here when it's fixed.`,
  ];
  const lines = LINES.filter(L => namedStops(L).length >= 2);
  const issues = new Map();
  const n = 3 + Math.floor(rnd() * 3);
  for (let i = 0; i < n * 3 && issues.size < n; i++) {
    const L = pick(lines);
    if (issues.has(L.i)) continue;
    const st = namedStops(L), a = pick(st);
    let b = pick(st); if (b === a) b = st[(st.indexOf(a) + 1) % st.length];
    const r = rnd();
    const level = r < 0.55 ? 'minor' : r < 0.92 ? 'works' : 'severe';
    const msg = level === 'minor' ? pick(minor)(stName(a)) : level === 'works' ? pick(works)(stName(a), stName(b)) : pick(severe)(stName(a), stName(b));
    issues.set(L.i, { level, msg, delay: level === 'minor' ? 2 + Math.floor(rnd() * 5) : 0 });
  }
  const goodNews = [
    L => `Every ${L.badge} departure left on time this week. The night crew at the depot gets the credit.`,
    L => `New trains on the ${L.badge}: comfier seats and more room for bikes. Old friends, new trains.`,
    L => `The ${L.badge} now runs later on Friday and Saturday nights, because you asked.`,
    () => `SolTrans Radio has new hosts this season. Scan the code in any carriage to listen.`,
    () => `Station Wi-Fi is free everywhere on the network now. No login, no catch.`,
    () => `Kids under 6 always ride free, and ages 6–15 ride half price.`,
  ];
  const news = [];
  while (news.length < 2) { const s = pick(goodNews)(pick(lines)); if (!news.includes(s)) news.push(s); }
  STATUS_CACHE = { day, issues, news };
  return STATUS_CACHE;
}
const LEVEL = { good: 'Good service', minor: 'Minor delays', works: 'Planned works', severe: 'Part closure' };

// ---------- home ----------
// Most people come to check a train or find a journey, so the search is the page; the brand comes after.
const RECENT_KEY = 'soltrans.recent';
const recents = () => JSON.parse(localStorage.getItem(RECENT_KEY) || '{"trips":[],"stations":[]}');
function remember(kind, item) {
  const r = recents(), id = JSON.stringify(item);
  r[kind] = [item, ...r[kind].filter(x => JSON.stringify(x) !== id)].filter(x => (x.from !== undefined ? [x.from, x.to] : [x]).every(k => ST[k])).slice(0, 5);
  localStorage.setItem(RECENT_KEY, JSON.stringify(r));
}
function renderHome() {
  const S = serviceStatus(), tab = state.homeTab || 'journey', r = recents();
  const today = todayISO();
  const mine = TICKETS.filter(t => t.kind !== 'pass' && t.date === today).slice(0, 2);
  const pass = TICKETS.find(t => t.kind === 'pass' && t.start <= today && today <= t.end);
  const issues = [...S.issues].map(([i, x]) => ({ L: LINES[i], ...x }));
  const tripChips = r.trips.map(t => `<a class="recent" href="#plan=&from=${t.from}&to=${t.to}&t=${encodeURIComponent(nowHM())}">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>
      ${esc(stName(t.from))} → ${esc(stName(t.to))}</a>`).join('');
  const stChips = r.stations.map(k => `<a class="recent" href="#board=&st=${k}">${esc(stName(k))}</a>`).join('');
  setMain(`<section class="search-band bleed">
      <div class="band-inner">
        <div class="tabs" role="tablist">
          <button role="tab" class="${tab === 'journey' ? 'on' : ''}" data-home-tab="journey">Journey</button>
          <button role="tab" class="${tab === 'board' ? 'on' : ''}" data-home-tab="board">Departures</button>
        </div>
        <div class="card search-card">
          ${tab === 'journey' ? `<div class="pform quick">
              ${stationPicker('pFrom', 'From', state.pFrom, 'Station')}
              <button class="swap" id="pSwap" title="Swap from and to" aria-label="Swap from and to">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4v16M3 8l4-4 4 4M17 20V4M13 16l4 4 4-4"/></svg></button>
              ${stationPicker('pTo', 'To', state.pTo, 'Station')}
              <label class="pfield">Departure<input id="pTime" type="time" value="${state.pT}"></label>
              <button class="primary big" data-go-plan>Search</button>
            </div>
            ${tripChips ? `<div class="recents"><span>Recent</span>${tripChips}</div>` : ''}`
          : `<div class="pform quick board-q">${stationPicker('bSt', 'Station', null, 'Which station?')}</div>
            ${stChips ? `<div class="recents"><span>Recent</span>${stChips}</div>` : ''}`}
        </div>
      </div>
    </section>
    ${mine.length || pass ? `<div class="home-row mine">
      ${mine.map(t => `<a class="card today" href="#wallet"><div class="hc-k">Your ticket today</div>
        <b>${clock(t.dep)} ${esc(t.from)} → ${esc(t.to)}</b><small>${t.lines.map(snapBadge).join(' ')}</small></a>`).join('')}
      ${pass ? `<a class="card today" href="#wallet"><div class="hc-k">Your pass</div><b>${FARES.PASSES[pass.product].name}${pass.op ? ' · ' + pass.op : ''}</b><small>Valid until ${fmtShort(pass.end)}</small></a>` : ''}
    </div>` : ''}
    ${issues.length ? `<div class="card home-issues"><div class="hi-head"><span class="dot"></span><b>${issues.length} line${issues.length > 1 ? 's' : ''} with delays or works</b> · good service everywhere else<a href="#updates">All updates →</a></div>
      ${issues.map(x => `<a class="hi-row" href="#line=${x.L.i}&dir=0">${lineTag(x.L)}<span class="pill ${x.level}">${LEVEL[x.level]}</span><span class="hi-msg">${esc(x.msg)}</span></a>`).join('')}</div>`
    : `<a class="status-strip" href="#updates"><span class="dot"></span><b>Good service on all ${LINES.length} lines.</b><span class="more">Service updates →</span></a>`}
    <div class="home-row brand">
      <div class="card ceo"><div class="hc-k">From our CEO</div>
        <p>“We're not building something new — we're finishing something that was interrupted.”</p>
        <div class="sig">— Diego Vasquez · <a href="#about">About SolTrans</a></div></div>
      <a class="card home-card accent" href="#fares"><div class="hc-k">FreePass</div><h3>Every train up to InterCity, every day: ${dollars(FARES.PASSES.freepass.price.month)}/month</h3><p>Or half price on everything with HalfPass, ${dollars(FARES.PASSES.halfpass.price.month)}/month.</p></a>
      <div class="home-stack">${radioHTML('TLA')}
        <a class="card home-link" href="wave.html"><b>Get the Wave app</b><small>Check in, ride, check out: best fare, automatically</small></a></div>
    </div>`);
  const first = tab === 'board' ? $('#bSt') : state.pFrom === null ? $('#pFrom') : state.pTo === null ? $('#pTo') : null;
  if (first) first.focus();
}

// ---------- departure board ----------
let BOARD_TIMER = null;
function boardRows(keys, now, S0, limit = 20) {
  const K = new Set(keys.map(Number)), out = [];
  const status = serviceStatus().issues;
  PLANNER.routes.forEach((r, ri) => {
    const L = LINES[r.line], d = L.dirs[r.dir], S = S0.line(r.line);
    r.stops.forEach((s, j) => {
      if (!K.has(s) || j === r.stops.length - 1) return;
      let i = Math.max(0, Math.ceil((now - 60 - S.first - r.dep[j]) / S.every));
      for (let n = 0; n < 6; n++, i++) {
        const t0 = S.first + i * S.every;
        if (t0 > S.last) break;
        const t = t0 + r.dep[j];
        if (t > now + 3 * 3600) break;
        const via = d.slice(j + 1, -1).map(x => x.k).filter(named).filter((k, n2, a) => a.indexOf(k) === n2).slice(0, 3);
        const iss = status.get(L.i);
        const delay = tripDelay(L.i, i);
        out.push({ t, L, dest: d[d.length - 1].k, via, pl: d[j].pl, delay, works: iss && iss.level === 'severe', ri, i, j, k: s, t0 });
      }
    });
  });
  return out.filter(x => x.t + x.delay >= now - 30).sort((a, b) => a.t - b.t).slice(0, limit);
}
function boardTable(k, limit = 20) {
  const S = sched(), now = nowSecs();
  const rows = boardRows(placeKeys(k), now, S, limit);
  if (!rows.length) return `<div class="board-empty">That's it for tonight. First trains leave at ${clock(S.first)}.</div>`;
  return `<table class="board-t"><thead><tr><th>Time</th><th>Line</th><th>Destination</th><th class="pl">Platform</th><th class="in">Leaves</th></tr></thead><tbody>
    ${rows.map(x => {
      const mins = Math.max(0, Math.round((x.t + x.delay - now) / 60));
      return `<tr data-line="${x.L.i}">
        <td class="tm">${clock(x.t)}${x.delay ? `<span class="late">+${Math.round(x.delay / 60)}</span>` : ''}</td>
        <td>${lineTag(x.L)}</td>
        <td><div class="dest">${esc(stName(x.dest))}</div>${x.via.length ? `<div class="via">via ${x.via.map(v => esc(stName(v))).join(' · ')}</div>` : ''}${x.works ? '<div class="via warn">Replacement shuttle on part of the route</div>' : ''}</td>
        <td class="pl"><span class="plat">${x.pl || '–'}</span></td>
        <td class="in">${mins === 0 ? '<b class="now">now</b>' : `${mins}<small>min</small>`}</td></tr>`;
    }).join('')}</tbody></table>`;
}
function renderBoard() {
  const k = state.board;
  if (k !== null) remember('stations', k);
  setMain(`<div class="page-head"><h1>Departures</h1><p>Every station, live: times, platforms and minutes to go.</p></div>
    <div class="card board-pick"><div class="pform one">${stationPicker('bSt', 'Station', k, 'Which station?')}</div></div>
    ${k !== null ? `<div class="board">
      <div class="board-head"><div><div class="board-k">Departures</div><h2>${esc(stName(k))}</h2></div>
        <div class="board-clock" id="boardClock">${clock(nowSecs())}</div></div>
      <div id="boardBody">${boardTable(k)}</div>
      <div class="board-foot">Timetables per line, set in the admin page · platforms from the game</div></div>
      <div class="plan-btns" style="margin-top:14px"><button data-pfrom="${k}">Journey from here</button><button data-pto="${k}">Journey to here</button><a class="btn-link" href="#station=${k}">Station info</a></div>
      <div style="margin-top:14px">${radioHTML(FARES.opAt(k))}</div>`
    : popularStations()}`);
  clearInterval(BOARD_TIMER);
  if (k !== null) BOARD_TIMER = setInterval(() => {
    if (state.view !== 'board') return clearInterval(BOARD_TIMER);
    const c = $('#boardClock'), b = $('#boardBody');
    if (c) c.textContent = clock(nowSecs());
    if (b) b.innerHTML = boardTable(k);
  }, 15000);
  if (k === null) $('#bSt').focus();
}
function popularStations() {
  const top = Object.keys(AT).filter(named).sort((a, b) => AT[b].size - AT[a].size).slice(0, 12);
  return `<div class="card" style="margin-top:20px"><h3>Busiest stations</h3><div class="pop">${top.map(k =>
    `<a href="#board=&st=${k}" class="pop-st"><b>${esc(stName(k))}</b><small>${AT[k].size} lines</small></a>`).join('')}</div></div>`;
}

// ---------- fares & passes ----------
function renderFares() {
  const F = FARES, P = F.PASSES;
  const ops = F.opsWithLines();
  const opSelect = `<select id="passOp">${ops.map(([id, o]) => `<option value="${id}">${id} · ${esc(o.name.replace('Transit ', ''))}</option>`).join('')}</select>`;
  const byGroup = GROUPS.map(g => ({ g, ls: LINES.filter(L => L.group === g).sort(byLineOrder) })).filter(x => x.ls.length);
  setMain(`<div class="page-head"><h1>Fares &amp; passes</h1><p>One ticket across every operator. Fair caps, simple passes, no surge pricing.</p></div>
    <div class="passes">
      <div class="card pass-card free"><div class="pc-name">${P.freepass.name}</div><div class="pc-price">${dollars(P.freepass.price.month)}<small>/month</small></div>
        <p>${P.freepass.blurb}</p><ul><li>All operators, every line</li><li>Alta InterCity included, ICE half price</li><li>Annual: ${dollars(P.freepass.price.year)} (two months free)</li><li>Just one day: ${dollars(P.freepass.price.day)}</li></ul>
        <button class="primary" data-buy-pass="freepass">Get FreePass</button></div>
      <div class="card pass-card"><div class="pc-name">${P.local.name}</div><div class="pc-price"><small>from </small>${dollars(P.local.price.month)}<small>/month</small></div>
        <p>${P.local.blurb}</p><ul><li>Priced per city, see below</li><li>Not on Alta or long-distance trains</li><li>Annual: ten months' price</li></ul>
        <label class="pc-op">City ${opSelect}</label>
        <button class="primary" data-buy-pass="local">Get FreePass Local</button></div>
      <div class="card pass-card"><div class="pc-name">${P.halfpass.name}</div><div class="pc-price">${dollars(P.halfpass.price.month)}<small>/month</small></div>
        <p>${P.halfpass.blurb}</p><ul><li>50% off singles and returns</li><li>Works on InterCity and ICE too</li><li>Annual: ${dollars(P.halfpass.price.year)}</li></ul>
        <button class="primary" data-buy-pass="halfpass">Get HalfPass</button></div>
    </div>
    <div class="card" style="margin-top:24px"><h3>Day passes &amp; FreePass Local <small>per city · Local Day ${Math.round((1 - F.WEEKEND) * 100)}% off on weekends</small></h3>
      <table class="fare-list day-passes"><thead><tr><th>City</th><th>City day ticket<br><small>metro, tram, Crossrail</small></th><th>Local Day<br><small>weekday · weekend</small></th><th>FreePass Local<br><small>month · year</small></th></tr></thead><tbody>
        ${ops.map(([id, o]) => { const L = F.LOCAL[id] || {}, hasCity = LINES.some(x => F.opOf(x) === id && F.CITY_MODES.has(modeOf(x)));
          return `<tr><td>${opPill(id)} ${esc(o.name.replace('Transit ', ''))}</td>
          <td>${hasCity ? money(F.CAPS.day) : '<small>no city lines</small>'}</td>
          <td>${L.day ? `<button class="link-btn" data-buy-pass="local" data-op="${id}" data-period="day">${money(L.day)}</button> · ${money(Math.round(L.day * F.WEEKEND * 2) / 2)}` : '<small>city day ticket covers it</small>'}</td>
          <td><button class="link-btn" data-buy-pass="local" data-op="${id}">${dollars(L.month)}</button> · ${dollars(L.month * 10)}</td></tr>`; }).join('')}
        <tr><td><b>Whole network</b></td><td></td><td colspan="2"><button class="link-btn" data-buy-pass="freepass" data-period="day">FreePass Day ${dollars(P.freepass.price.day)}</button> <small>every line up to InterCity, ICE half price</small></td></tr>
      </tbody></table>
      <div class="note">The City day ticket is offered when you buy a trip on city lines only. Local Day and FreePass Local cover every line one operator runs, except Alta and the long-distance trains (SF–Eureka).</div></div>
    <div class="fare-cols">
      <div class="card"><h3>How single fares work</h3><div class="prose">
        <p><b>Every line has two prices:</b> a base fare for getting on, and a small amount per km you ride.
          Metro and trams are mostly the base fare; S-Bahn, RE, InterCity and ICE add more per km. Change trains and the next line starts its own fare.
          The price of every line is in the list below.</p>
        <p><b>Kids:</b> 6–15 ride half price, under 6 ride free. <b>1st class:</b> ${Math.round((F.FIRST - 1) * 100)}% more, on S-Bahn, RE, InterCity and ICE.
          <b>ICE and long-distance trains:</b> reserve a seat for ${money(F.RESERVATION)}.</p></div></div>
      <div class="card"><h3>Fare caps <small>city lines · per person, per city operator</small></h3>
        <table class="caps"><tbody>
          ${['day', 'week', 'month'].map(p => `<tr><th>${p === 'day' ? 'Per day' : p === 'week' ? 'Per week (Mon–Sun)' : 'Per month'}</th><td>${money(F.CAPS[p])}</td></tr>`).join('')}
        </tbody></table>
        <div class="note">Metro, tram, Crossrail and airport shuttle rides count. Buy single tickets for yourself and we keep count: once you hit a cap, the rest of that day, week or month on city lines is free.
          Crossrail counts too, like the Elizabeth line in London. S-Bahn, RE and Alta aren't capped; FreePass Local and HalfPass are made for those trips. A <b>City day ticket</b> costs the day cap up front.</div></div>
    </div>
    <div class="card" style="margin-top:24px"><h3>Price of every line <small>base fare + per km</small></h3>
      ${byGroup.map(({ g, ls }) => `<details class="fare-group"><summary>${groupMark(g, 20)} <b>${esc(g.full)}</b> <small>${ls.length} lines</small></summary>
        <table class="fare-list"><thead><tr><th>Line</th><th>Base</th><th>Per km</th><th>End to end</th></tr></thead><tbody>
        ${ls.map(L => { const f = F.lineFare(L), km = F.lineKm(L);
          return `<tr><td>${lineTag(L)} ${esc(L.title)}</td><td>${money(f.base)}</td><td>${money(f.km)}</td><td>${money(F.rideFare(L, km))} <small>${Math.round(km)} km</small></td></tr>`; }).join('')}
        </tbody></table></details>`).join('')}</div>`);
}

// ---------- service updates ----------
function renderUpdates() {
  const S = serviceStatus();
  const byGroup = GROUPS.map(g => ({ g, ls: LINES.filter(L => L.group === g).sort(byLineOrder) })).filter(x => x.ls.length);
  const issues = [...S.issues].map(([i, x]) => ({ L: LINES[i], ...x })).sort((a, b) => ['severe', 'minor', 'works'].indexOf(a.level) - ['severe', 'minor', 'works'].indexOf(b.level));
  setMain(`<div class="page-head"><h1>Service updates</h1><p>${new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })} ·
      Good service on ${LINES.length - S.issues.size} of ${LINES.length} lines.</p></div>
    ${issues.length ? `<div class="card"><h3>Right now</h3>${issues.map(x => `<div class="upd ${x.level}">
      <div class="upd-l">${lineTag(x.L)}<b>${esc(x.L.title)}</b><span class="pill ${x.level}">${LEVEL[x.level]}</span></div>
      <p>${esc(x.msg)}</p></div>`).join('')}</div>` : ''}
    <div class="card good-news"><h3>Good news</h3>${S.news.map(n => `<p>${esc(n)}</p>`).join('')}</div>
    <div class="card" style="margin-top:24px"><h3>All lines</h3><div class="status-grid">${byGroup.map(({ g, ls }) => `
      <div class="sg-group"><div class="group-title"><span class="gt">${groupMark(g, 18)}${esc(g.full)}</span></div>
        ${ls.map(L => { const x = S.issues.get(L.i); return `<a class="sg-row" href="#line=${L.i}&dir=0">${lineTag(L)}<span class="sg-t">${esc(L.title)}</span>
          <span class="pill ${x ? x.level : 'good'}">${LEVEL[x ? x.level : 'good']}</span></a>`; }).join('')}</div>`).join('')}</div></div>`);
}

// ---------- about (from the SolTrans Culture Book) ----------
function renderAbout() {
  const values = [
    ['Transit is a public good', 'The network is for everyone, not just city centres or commuters with good jobs. It serves whole communities and makes car dependency optional.'],
    ['Humans first', 'For the rider who needs a refund and for the worker who wants time with a newborn. The policies back it up.'],
    ['Respect what was already there', 'Caltrain and SMART keep their liveries, TLA and TSD keep their own branding, and historic depots get restored instead of bulldozed.'],
    ['Blend in, don\'t impose', 'Warm light, honest materials, rail left to weather to brown. The goal is to be loved by the places the line passes through, not merely tolerated.'],
    ['Build local', 'Local procurement and local labour wherever possible. Our Stadler line in Salt Lake City builds trains on SolTrans territory and delivers them over SolTrans track.'],
    ['Pay for itself, honestly', 'Like MTR, we buy the land around future stations before a line opens, so the rise in land value funds the network instead of riders\' wallets.'],
  ];
  const people = [
    ['DV', 'Diego Vasquez', 'Chief Executive Officer', 'SoCal-born engineer and surfer. Rides regular seats in a hoodie, often incognito, and presents with no notes because he knows every line.', 'He carries the vision and the soul.'],
    ['MC', 'Maya Chen', 'Chief Operating Officer', 'Former operations lead at a major Asian metro. Lethal on timetables, reliability and incident response, with zero ego.', 'Diego dreams it, Maya makes it run on time.'],
    ['RA', 'Rafael “Rafa” Alvarez', 'Chief Technology Officer', 'Signalling and automation nerd who came up with the Wave app. Can\'t stand ugly apps or broken screens.', 'If it beeps, flashes, or predicts a delay before it happens, it\'s Rafa.'],
    ['LM', 'Lena Morales', 'Chief Design & Experience Officer', 'Industrial and urban designer who grew up on buses and trains. Light, materials, colour and flow.', '“No station should feel like a punishment.”'],
    ['AW', 'Andre Walker', 'Chief Community Officer', 'Former organiser and city mobility strategist who turns sceptics into allies. Owns SolTrans Radio and protects its independence.', 'He makes sure SolTrans belongs to the people, not the boardroom.'],
  ];
  const ops = [
    ['TLA', 'Los Angeles', 'The Grid, the Coastline S-Bahn and RE, and Crossrail, all running from Union Station and the Arts District.', 'East LA Latin, South Central R&B and hip hop, Silver Lake indie, Arts District electronic.'],
    ['TSF', 'San Francisco · NorCal', 'The Bay, the Peninsula, Wine Country and the North Coast. Caltrain and SMART keep their heritage liveries; the Second Transbay Tube is under construction.', 'Oakland hip hop, the Fillmore jazz legacy, wine country acoustic.'],
    ['TSD', 'San Diego', 'Trolley and S-Bahn with a Citylink backbone, continuing the San Diego Electric Railway.', null],
    ['TPS', 'Palm Springs · Desert', 'Desert light rail through the Coachella Valley.', 'Festival and desert music.'],
    ['ALTA', 'Intercity · High speed', 'IC and ICE services to San Francisco, Las Vegas and Salt Lake City. The cinematic one: desert, mountains and coast.', 'ICE5 crossing the Mojave at dawn ends most arguments about the best view.'],
    ['TSC', 'Sacramento', 'A Karlsruhe-style tram-train network on Stadler Citylink, still being roughed out.', null],
  ];
  setMain(`<div class="about">
    <div class="card about-hero"><div class="hc-k">About SolTrans</div>
      <div class="about-quote">“Every city we serve had this. All of it was taken away. We're not building something new — we're finishing something that was interrupted.”</div>
      <div class="who">Diego Vasquez, CEO</div></div>
    <section><div class="eyebrow">The theme</div><h2>A correction, not an invention</h2>
      <p class="lede">Pacific Electric's Red Cars, the Los Angeles Railway, the San Diego Electric Railway and Utah's Bamberger interurbans were all real,
        and all dismantled when the highways arrived. Every SolTrans corridor carries a ghost: the line that ran there before.
        We honour that history and finish the job, from the Tijuana border towards the Oregon border.</p>
      <p class="lede">The rigour is European: Swiss Takt, S-Bahn logic, ETCS. The soul is Californian: sun, surf, desert light, fog on the redwoods.</p></section>
    <section><div class="eyebrow">What we believe</div><h2>Six values, built into the network</h2>
      <p class="lede">You won't find these on a poster in the lobby. They show up in the choices: where a station goes, who builds it, what colour the train is.</p>
      <div class="values">${values.map(([t, d]) => `<div class="card value"><b>${t}</b><p>${d}</p></div>`).join('')}</div></section>
    <section><div class="eyebrow">How we work</div><h2>Everyone rides</h2>
      <p class="lede">Every corporate employee rides the trains at least once a week. It's a requirement, not a suggestion: nobody making decisions about the network
        experiences it only from a car. Pay is fair from top to bottom, the benefits are real, and leaders turn up at depots at 2am and come back the next week with food.</p></section>
    <section><div class="eyebrow">Leadership</div><h2>The founding five</h2>
      <p class="lede">They went to college together and have seen each other fail and figure things out. They're out on the network more than they're at a desk.</p>
      <div class="people">${people.map(([ini, n, r, d, t]) => `<div class="card person"><div class="ini">${ini}</div><h3>${n}</h3><div class="role">${r}</div><p>${d}</p><div class="tag-line">${t}</div></div>`).join('')}</div></section>
    <section><div class="eyebrow">One family, many characters</div><h2>The operators</h2>
      <p class="lede">One ticket, one timetable, one Wave app. Each operator keeps its own identity, its own heritage and its own sound.
        On the nose of every train there's just the SolTrans logo: a signature, not a branding iron.</p>
      <div class="ops-grid">${ops.map(([op, sub, d, snd]) => `<div class="card op-card" style="--op:${OP_COLOR[op]}">${opPill(op)}<h3>${sub}</h3><p>${d}</p>${snd ? `<div class="sound">Sounds like: ${snd}</div>` : ''}</div>`).join('')}</div></section>
    <section class="card about-hero" style="margin-top:34px"><div class="hc-k">In one sentence</div>
      <div class="about-quote">A network people are proud to be part of.</div></section>
  </div>`);
}

// ---------- line diagram (schematic strip, like the one above the train doors) ----------
function lineDiagram(L, dir) {
  const STEP = 48, PAD = 26, TOP = 150, n = dir.length;
  const others = dir.map(s => [...(AT[s.k] || [])].filter(i => i !== L.i).map(i => LINES[i]).sort(netOrder));
  const rows = Math.min(3, Math.max(0, ...others.map(o => o.length)));
  const W = PAD * 2 + (n - 1) * STEP + 150, H = TOP + 40 + rows * 17 + 10;
  const x = j => PAD + j * STEP;
  let g = `<rect x="${x(0) - 4}" y="${TOP - 5}" width="${x(n - 1) - x(0) + 8}" height="10" rx="5" fill="${L.color}"/>`;
  dir.forEach((s, j) => {
    const term = j === 0 || j === n - 1, xc = x(j), o = others[j];
    const full = stName(s.k), name = esc(full), t = j === 0 ? 'dep' : Math.round(s.arr / 60) + "'";
    const short = esc(full.length > 24 ? full.slice(0, 23).trimEnd() + '…' : full); // full name stays in the tooltip
    g += `<a href="#station=${s.k}" class="dg-st"><title>${name}${o.length ? ' · change for ' + o.map(l => l.badge).join(', ') : ''}</title>`;
    if (term) g += `<circle cx="${xc}" cy="${TOP}" r="9" fill="${L.color}" stroke="#23262b" stroke-width="3"/><circle cx="${xc}" cy="${TOP}" r="3.5" fill="#fff"/>`;
    else if (o.length) g += `<circle cx="${xc}" cy="${TOP}" r="7.5" fill="#fff" stroke="#23262b" stroke-width="3"/>`;
    else g += `<circle cx="${xc}" cy="${TOP}" r="4.5" fill="#fff" stroke="${L.color}" stroke-width="2.5"/>`;
    g += `<text x="${xc + 3}" y="${TOP - 17}" transform="rotate(-42 ${xc + 3} ${TOP - 17})" class="dg-name${term ? ' term' : ''}${named(s.k) ? '' : ' unnamed'}">${short}</text>`;
    g += `<rect x="${xc - 22}" y="${TOP - 60}" width="44" height="60" fill="transparent"/></a>`;
    g += `<text x="${xc}" y="${TOP + 27}" class="dg-t">${t}</text>`;
    o.slice(0, rows).forEach((l, r) => {
      const label = l.badge.length > 4 ? l.badge.slice(0, 4) : l.badge, w = Math.max(18, label.length * 6.4 + 8);
      g += `<a href="#line=${l.i}&dir=0"><title>${esc(l.raw)}</title><rect x="${xc - w / 2}" y="${TOP + 37 + r * 17}" width="${w}" height="14" rx="3.5" fill="${l.color}"/>
        <text x="${xc}" y="${TOP + 47.5 + r * 17}" class="dg-badge" fill="${l.fg}">${esc(label)}</text></a>`;
    });
    if (o.length > rows && rows) g += `<text x="${xc}" y="${TOP + 47.5 + rows * 17 + 9}" class="dg-more">+${o.length - rows}</text>`;
  });
  return `<div class="card diagram"><h3>Line diagram <small>to ${esc(stName(dir[n - 1].k))} · minutes from departure · click a station</small></h3>
    <div class="dg-scroll"><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Line diagram of the ${esc(L.badge)}">${g}</svg></div></div>`;
}

// ---------- station page ----------
function renderStation() {
  const k = state.stationPage;
  if (k === null) return go({ network: '' });
  const keys = placeKeys(k);
  remember('stations', k);
  const lineIdx = [...new Set(keys.flatMap(x => [...(AT[x] || [])]))];
  const lines = lineIdx.map(i => LINES[i]).sort(netOrder);
  const ops = [...new Set(lines.map(L => FARES.opOf(L)))];
  const platforms = keys.reduce((n, x) => n + (ST[x][3] || 0), 0);
  // which lines stop at which platform, in which direction
  const plats = new Map();
  for (const L of lines) L.dirs.forEach((d, di) => d.forEach((s, j) => {
    if (!keys.includes(s.k) || j === d.length - 1) return;
    const id = `${keys.length > 1 ? s.k : ''}|${s.pl || '?'}`;
    if (!plats.has(id)) plats.set(id, { pl: s.pl, k: s.k, uses: [] });
    const dest = d[d.length - 1].k, u = plats.get(id).uses;
    if (!u.some(x => x.L === L && x.dest === dest)) u.push({ L, dest, di });
  }));
  const platList = [...plats.values()].sort((a, b) => (a.pl || 99) - (b.pl || 99));
  const nearby = Object.keys(AT).filter(x => !keys.includes(x) && hav(x, k) < 0.8)
    .map(x => ({ x, m: hav(x, k) * 1000 })).sort((a, b) => a.m - b.m).slice(0, 6);
  setMain(`<div class="page-head station-head">
      <div class="eyebrow">Station</div>
      <h1>${esc(stName(k))}</h1>
      <div class="st-meta">${ops.map(opPill).join(' ')}
        <span class="sep">·</span><span>${lines.length} line${lines.length === 1 ? '' : 's'}</span><span class="sep">·</span><span>${platforms} platform${platforms === 1 ? '' : 's'}</span></div>
      <div class="plan-btns"><button data-pfrom="${k}">Journey from here</button><button data-pto="${k}">Journey to here</button><a class="btn-link" href="#board=&st=${k}">Full departure board</a></div>
    </div>
    <div class="cols station-cols">
      <div>
        <div class="board compact"><div class="board-head"><div><div class="board-k">Next departures</div></div><div class="board-clock" id="boardClock">${clock(nowSecs())}</div></div>
          <div id="boardBody">${boardTable(k, 8)}</div></div>
        <div class="card" style="margin-top:24px"><h3>Platforms <small>which train goes where</small></h3>
          <div class="plats">${platList.map(p => `<div class="plat-row"><span class="plat">${p.pl || '–'}</span><div class="plat-uses">${p.uses.map(u =>
            `<a href="#line=${u.L.i}&dir=${u.di}" class="plat-use">${lineTag(u.L)}<span>to ${esc(stName(u.dest))}</span></a>`).join('')}</div></div>`).join('')}</div></div>
      </div>
      <div>
        <div class="card map"><h3>Around the station ${liveBadge('stLive')}</h3><div id="map" class="leaflet-host"></div></div>
        <div class="card" style="margin-top:24px"><h3>Lines</h3><div class="st-lines">${lines.map(L =>
          `<a class="sg-row" href="#line=${L.i}&dir=0">${lineTag(L)}<span class="sg-t">${esc(L.title)}</span>${opPill(FARES.opOf(L))}</a>`).join('')}</div></div>
        ${nearby.length ? `<div class="card" style="margin-top:24px"><h3>Nearby stations <small>walking</small></h3><div class="st-lines">${nearby.map(({ x, m }) =>
          `<a class="sg-row" href="#station=${x}"><span class="sg-t">${esc(stName(x))}</span><span class="muted">${Math.max(1, Math.round(m * 1.3 / 75))} min walk</span></a>`).join('')}</div></div>` : ''}
        <div class="card" style="margin-top:24px"><h3>${named(k) ? 'Station name' : 'Name this station'} <small>${ST[k][0] ? 'from the game' : 'auto-named in the game'}</small></h3>
          <form class="rename" data-rename="${k}" style="padding:0 20px 18px">
            <input name="nm" value="${esc(named(k) ? stName(k) : '')}" placeholder="${ST[k][0] ? esc(ST[k][0]) : 'Give this station a name'}">
            <button type="submit">Save name</button></form></div>
      </div>
    </div>`);
  // map: the lines through here, nearby stations, and their live trains
  const map = baseMap();
  if (map) {
    const LF = window.L;
    for (const L of lines) L.dirs.slice(0, 1).forEach(d => {
      const p = trackPath(d.map(s => s.k));
      LF.polyline(p, { color: '#fff', weight: 8, opacity: .9 }).addTo(map);
      LF.polyline(p, { color: L.color, weight: 4.5 }).bindTooltip(lineTip(L), { sticky: true }).addTo(map);
    });
    nearby.forEach(({ x }) => LF.circleMarker(ll(x), { radius: 5, color: '#23262b', weight: 2, fillColor: '#fff', fillOpacity: 1 })
      .bindTooltip(esc(stName(x)), { direction: 'right', offset: [6, 0], className: 'stn-tip' }).on('click', () => go({ station: x })).addTo(map));
    keys.forEach(x => LF.circleMarker(ll(x), { radius: 9, color: '#23262b', weight: 3.5, fillColor: '#fff', fillOpacity: 1 })
      .bindTooltip(esc(stName(x)), { permanent: true, direction: 'right', offset: [10, 0], className: 'stn-tip term' }).addTo(map));
    map.setView(ll(k), 14);
    attachLive(map, { lines: new Set(lineIdx), big: true, onCount: liveCount('stLive') });
  }
  clearInterval(BOARD_TIMER);
  BOARD_TIMER = setInterval(() => {
    if (state.view !== 'station') return clearInterval(BOARD_TIMER);
    const c = $('#boardClock'), b = $('#boardBody');
    if (c) c.textContent = clock(nowSecs());
    if (b) b.innerHTML = boardTable(k, 8);
  }, 15000);
}
