// Wave: the SolTrans app (wave.html). Plan · Departures · Ride · Tickets.
// Runs on the shared engine: core.js (data, planner, maps), pages.js (status, boards, modes), live.js (train positions),
// fares.js (quotes, caps, passes) and tickets.js (shop, wallet, sounds).
//
// Wave Ride works like SBB EasyRide: swipe to check in at a station, ride, swipe to check out. Wave follows the train
// you're on through the (fictional) timetable and charges the best fare for the trip you actually took.
// Location is simulated: the network is in California, you probably aren't.

state.view = 'wave';
const W = { tab: 'plan', parts: [], timer: null, leaveNow: true, rideSig: '', follow: true,
  rideFrom: null, ridePlan: null, rideDemo: false, rideLabel: '' };
const TITLES = { plan: 'Plan', board: 'Departures', ride: 'Wave Ride', tickets: 'Tickets' };
const nav = h => { location.hash = h; };
const keyByName = n => Object.keys(AT).find(k => stName(k) === n);
const linesAt = k => [...new Set(placeKeys(k).flatMap(x => [...(AT[x] || [])]))].map(i => LINES[i]).sort(netOrder);
const mmss = s => { s = Math.max(0, Math.round(s)); return s >= 3600 ? fmtDur(s) : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const ICON = {
  clock: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  live: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="3"/><path d="M5.6 5.6a9 9 0 0 0 0 12.8M18.4 5.6a9 9 0 0 1 0 12.8M8.5 8.5a5 5 0 0 0 0 7M15.5 8.5a5 5 0 0 1 0 7"/></svg>',
  pin: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
  arrow: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  swap: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4v16M3 8l4-4 4 4M17 20V4M13 16l4 4 4-4"/></svg>',
  ticket: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8a2 2 0 0 0 2-2h14a2 2 0 0 0 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 0-2 2H5a2 2 0 0 0-2-2v-2a2 2 0 0 0 0-4Z"/></svg>',
};

// ---------- shell ----------
function route() {
  const parts = (location.hash.slice(1) || 'plan').split('/');
  W.tab = TITLES[parts[0]] ? parts[0] : 'plan';
  W.parts = parts.slice(1);
  render();
}
function renderMain() { render(); } // tickets.js calls this after a purchase
function topBar(title, { back = null, action = '' } = {}) {
  $('#wvTop').innerHTML = `${back !== null ? `<button class="back" data-nav="${back}" aria-label="Back">‹</button>` : '<img class="logo" src="icons/wave.svg" alt="">'}
    <h1>${esc(title)}</h1>${action}`;
}
function screen(html) { const s = $('#screen'); s.innerHTML = html; s.scrollTop = 0; }
function render() {
  clearInterval(W.timer); W.timer = null;
  if (MAP) { MAP.remove(); MAP = null; }
  W.rideMarker = null;
  document.querySelectorAll('#tabs a').forEach(a => a.classList.toggle('on', a.dataset.tab === W.tab));
  updateRideDot();
  ({ plan: renderPlanTab, board: renderBoardTab, ride: renderRideTab, tickets: renderTicketsTab })[W.tab]();
}
function greeting() { const h = new Date().getHours(); return h < 5 ? 'Good night' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'; }

// ---------- station search sheet ----------
let SHEET_CB = null;
function openSheet(placeholder, cb) {
  SHEET_CB = cb;
  const el = $('#sheet');
  el.innerHTML = `<div class="sheet-top"><input id="sheetQ" placeholder="${esc(placeholder)}" autocomplete="off" spellcheck="false" enterkeyhint="search">
    <button data-sheet-close>Cancel</button></div><div class="sheet-list" id="sheetList"></div>`;
  el.classList.add('open'); el.setAttribute('aria-hidden', 'false');
  sheetResults('');
  setTimeout(() => { const q = $('#sheetQ'); if (q) q.focus(); }, 80);
}
function closeSheet() { const el = $('#sheet'); el.classList.remove('open'); el.setAttribute('aria-hidden', 'true'); SHEET_CB = null; }
function sheetResults(q) {
  const row = (k, name, lines, sub = '') => `<button data-sheet-pick="${k}"><span class="ic">${ICON.pin}</span><div class="grow"><div class="t1">${esc(name)}</div>${sub ? `<div class="t2">${sub}</div>` : ''}</div>
    <span class="bx">${lines.slice(0, 4).map(L => badgeHTML(L, 'sm')).join('')}</span></button>`;
  let html;
  if (q.trim()) {
    const hits = suggest(q);
    html = hits.length ? `<div class="w-card w-list">${hits.map(h => row(h.k, h.name, h.lines)).join('')}</div>` : '<div class="empty-state">No station by that name.</div>';
  } else {
    const r = recents();
    const rec = [...new Set([...r.stations, ...r.trips.flatMap(t => [t.from, t.to])])].filter(k => ST[k]).slice(0, 5);
    const busy = Object.keys(AT).filter(named).sort((a, b) => AT[b].size - AT[a].size).filter(k => !rec.includes(k)).slice(0, 8);
    html = (rec.length ? `<div class="w-h">Recent</div><div class="w-card w-list">${rec.map(k => row(k, stName(k), linesAt(k))).join('')}</div>` : '') +
      `<div class="w-h">Big stations</div><div class="w-card w-list">${busy.map(k => row(k, stName(k), linesAt(k), `${AT[k].size} lines`)).join('')}</div>`;
  }
  $('#sheetList').innerHTML = html;
}
function pickStation(kind) {
  const ph = { from: 'From where?', to: 'Where to?', board: 'Which station?', ride: 'Where are you?' }[kind];
  openSheet(ph, k => {
    if (kind === 'from') state.pFrom = k;
    if (kind === 'to') state.pTo = k;
    if (kind === 'board') return nav('board/' + k);
    if (kind === 'ride') { W.rideFrom = k; W.ridePlan = null; W.rideLabel = ''; }
    if ((kind === 'from' || kind === 'to') && state.pFrom !== null && state.pTo !== null) return nav('plan/results');
    if (kind === 'from' && state.pTo === null) { render(); return pickStation('to'); }
    render();
  });
}

// ---------- plan ----------
function renderPlanTab() {
  const [sub, arg] = W.parts;
  if (sub === 'results') return renderResultsW();
  if (sub === 'j') return renderJourneyW(+arg);
  if (sub === 'live') return renderLiveMap();
  topBar('Plan');
  const r = recents(), S = serviceStatus(), bad = [...S.issues];
  const field = (kind, k, cls) => `<button class="w-field" data-pickst="${kind}"><span class="dot ${cls}"></span><div>
      <div class="lbl">${kind === 'from' ? 'From' : 'To'}</div><div class="val ${k === null ? 'ph' : ''}">${k === null ? 'Choose a station' : esc(stName(k))}</div></div></button>`;
  screen(`<div class="greet">${greeting()}.<small>Where are you headed?</small></div>
    <div class="w-card w-search">
      ${field('from', state.pFrom, '')}
      <div class="sepl"><button class="swap2" data-swap aria-label="Swap from and to">${ICON.swap}</button></div>
      ${field('to', state.pTo, 'to')}
      <div class="w-when"><button class="chip ${W.leaveNow ? 'on' : ''}" data-now>Now</button>
        <input type="time" id="wTime" value="${W.leaveNow ? nowHM() : state.pT}" aria-label="Departure time"></div>
      <button class="w-btn" data-search>Search</button>
    </div>
    ${r.trips.length ? `<div class="w-h">Recent</div><div class="w-card w-list">${r.trips.map(t => `<button data-trip="${t.from},${t.to}">
      <span class="ic">${ICON.clock}</span><div class="grow"><div class="t1">${esc(stName(t.from))} → ${esc(stName(t.to))}</div></div><span class="chev">›</span></button>`).join('')}</div>` : ''}
    <div class="w-h">Network</div>
    <div class="w-card w-list">
      <a href="#plan/live"><span class="ic">${ICON.live}</span><div class="grow"><div class="t1">Live trains</div><div class="t2">Every train running right now</div></div><span class="chev">›</span></a>
      <div><span class="ic" style="background:${bad.length ? '#fff4dc' : '#e8f5ec'};color:${bad.length ? '#8a5a00' : '#1d6b35'}">●</span><div class="grow">
        <div class="t1">${bad.length ? `Delays or works on ${bad.length} line${bad.length > 1 ? 's' : ''}` : 'Good service everywhere'}</div>
        <div class="t2">${bad.length ? bad.map(([i]) => LINES[i].badge).join(', ') : `All ${LINES.length} lines running`}</div></div></div>
    </div>
    <p class="w-site">Line maps, fares and news: <a href="index.html?full=1">full SolTrans website</a></p>`);
}
function computeResults() {
  if (state.pFrom === null || state.pTo === null) return [];
  const S = sched();
  let T = W.leaveNow ? nowSecs() : hm2s(state.pT);
  if (S.last >= 86400 && T < S.first && T + 86400 <= S.last) T += 86400;
  RESULTS = PLANNER.plan(placeKeys(state.pFrom), placeKeys(state.pTo), T, S).slice(0, 6);
  return RESULTS;
}
function renderResultsW() {
  if (state.pFrom === null || state.pTo === null) return nav('plan');
  const short = k => { const n = stName(k); return n.length > 16 ? n.slice(0, 15) + '…' : n; };
  topBar(`${short(state.pFrom)} → ${short(state.pTo)}`, { back: 'plan' });
  const res = computeResults();
  remember('trips', { from: state.pFrom, to: state.pTo });
  if (!res.length) return screen(`<div class="w-card empty-state"><b>No connection found</b>Try an earlier time, or a different station nearby.</div>
    <button class="w-btn ghost" data-shift="earlier">Earlier connections</button>`);
  const fastest = Math.min(...res.map(j => j.arr - j.dep));
  screen(`<div class="w-card">${res.map((c, n) => `<a class="w-conn" href="#plan/j/${n}">
      <div class="top"><span class="tm">${clock(c.dep)} – ${clock(c.arr)}</span><span class="du">${fmtDur(c.arr - c.dep)}</span></div>
      <div class="meta">${c.changes === 0 ? 'Direct' : `${c.changes} change${c.changes > 1 ? 's' : ''}`}${c.arr - c.dep === fastest ? '<span class="tag">Fastest</span>' : ''}<span class="pr">${priceLabel(c)}</span></div>
      <div class="chain">${c.legs.filter(x => !x.walk).map(x => lineTag(LINES[x.line])).join('<span class="sep">›</span>')}</div></a>`).join('')}</div>
    <div class="w-row2"><button class="w-btn ghost" data-shift="earlier">Earlier</button><button class="w-btn ghost" data-shift="later">Later</button></div>`);
}
function legsHTMLW(j) {
  return j.legs.map((x, n) => {
    const prev = j.legs[n - 1];
    if (x.walk) return `<div class="w-xfer">Walk <b>${fmtMin(x.w)}</b> to <b>${esc(stName(x.to))}</b></div>`;
    const L = LINES[x.line], d = L.dirs[x.dir];
    const change = prev && !prev.walk ? `<div class="w-xfer">Change at <b>${esc(stName(x.from))}</b> · ${fmtMin(x.dep - prev.arr)}</div>` : '';
    const pl = p => p ? `<span class="plat sm">Pl. ${p}</span>` : '';
    return `${change}<div class="w-leg" style="--c:${L.color}">
      <div class="w-stop"><span class="tt">${clock(x.dep)}</span><b>${esc(stName(x.from))}</b>${pl(d[x.i].pl)}</div>
      <div class="w-ride"><div class="ln">${lineTag(L)} to ${esc(stName(d[d.length - 1].k))}</div><div>${x.j - x.i - 1 > 0 ? `${x.j - x.i - 1} stops · ` : 'Non-stop · '}${fmtDur(x.arr - x.dep)}</div></div>
      <div class="w-stop"><span class="tt">${clock(x.arr)}</span><b>${esc(stName(x.to))}</b>${pl(d[x.j].pl)}</div></div>`;
  }).join('');
}
function renderJourneyW(n) {
  if (!RESULTS.length) computeResults();
  const j = RESULTS[n];
  if (!j) return nav('plan/results');
  state.pSel = n;
  topBar(`${clock(j.dep)} – ${clock(j.arr)}`, { back: 'plan/results' });
  const q = FARES.quote(j, DEFAULT_FARE());
  screen(`<div class="w-card"><div class="w-legs">${legsHTMLW(j)}</div></div>
    <div class="w-card w-pad"><div style="display:flex;justify-content:space-between;align-items:baseline"><b>${priceLabel(j)}</b><span class="muted" style="font-size:13px">single · 2nd class</span></div>
      <div class="muted" style="font-size:13px;margin-top:4px">${q.parts.map(p => `${esc(p.label)} · ${esc(p.detail)}`).join(' + ')}</div></div>
    <div class="w-card"><div id="map" class="leaflet-host wv-map"></div></div>
    <div class="w-actions"><div class="w-row2"><button class="w-btn ghost" data-buy>${ICON.ticket} Buy ticket</button><button class="w-btn" data-ride-plan="${n}">Ride with Wave</button></div></div>`);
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
  map.fitBounds(LF.latLngBounds(pts), { padding: [24, 24] });
}
function renderLiveMap() {
  topBar('Live trains', { back: 'plan' });
  screen(`<div class="w-card"><div class="w-pad">${liveBadge('wLive')}</div><div id="map" class="leaflet-host" style="height:calc(100dvh - 330px);min-height:380px;border-radius:0"></div></div>`);
  const map = baseMap();
  if (!map) return;
  const LF = window.L;
  for (const O of LINES) LF.polyline(trackPath(O.dirs[0].map(s => s.k)), { color: O.color, weight: 2.5, opacity: .55, interactive: false }).addTo(map);
  const home = state.pFrom ?? keyByName('Union Station');
  map.setView(home ? ll(home) : [34.05, -118.24], 11);
  attachLive(map, { onCount: liveCount('wLive') });
}

// ---------- departures ----------
function depRows(k) {
  const rows = boardRows(placeKeys(k), nowSecs(), sched(), 14);
  if (!rows.length) return `<div class="board-empty">That's it for tonight. First trains leave at ${clock(sched().first)}.</div>`;
  const now = nowSecs();
  return rows.map(x => {
    const m = Math.max(0, Math.round((x.t + x.delay - now) / 60));
    return `<div class="w-dep"><div class="tm">${clock(x.t)}${x.delay ? `<span class="late">+${Math.round(x.delay / 60)}</span>` : ''}</div>
      <div style="min-width:0"><div class="dest">${esc(stName(x.dest))}</div><div class="sub">${lineTag(x.L)}${x.pl ? `<span class="plat sm" style="margin:0">Pl. ${x.pl}</span>` : ''}</div></div>
      <div class="in">${m === 0 ? '<span class="now">now</span>' : `${m}<small>min</small>`}</div></div>`;
  }).join('');
}
function renderBoardTab() {
  const k = W.parts[0] && ST[W.parts[0]] ? W.parts[0] : null;
  if (k === null) {
    topBar('Departures');
    const r = recents();
    screen(`<div class="w-card w-search" style="padding:0"><button class="w-field" data-pickst="board"><span class="ic" style="width:auto;background:none">${ICON.pin}</span>
        <div><div class="lbl">Station</div><div class="val ph">Which station?</div></div></button></div>
      ${r.stations.length ? `<div class="w-h">Recent</div><div class="w-card w-list">${r.stations.map(s => `<a href="#board/${s}"><span class="ic">${ICON.clock}</span>
        <div class="grow"><div class="t1">${esc(stName(s))}</div><div class="t2">${linesAt(s).length} lines</div></div><span class="chev">›</span></a>`).join('')}</div>` : ''}`);
    return;
  }
  remember('stations', k);
  topBar(stName(k), { back: 'board' });
  screen(`<div class="w-card w-board"><div class="bh"><b>Departures</b><span id="wClock">${clock(nowSecs())}</span></div><div id="wDeps">${depRows(k)}</div></div>
    <div class="w-row2"><button class="w-btn ghost" data-plan-from="${k}">Plan from here</button><button class="w-btn" data-checkin-here="${k}">Check in here</button></div>`);
  W.timer = setInterval(() => { const c = $('#wClock'), b = $('#wDeps'); if (c) c.textContent = clock(nowSecs()); if (b) b.innerHTML = depRows(k); }, 15000);
}

// ---------- tickets ----------
function renderTicketsTab() {
  topBar('Tickets');
  const today = todayISO();
  const passes = TICKETS.filter(t => t.kind === 'pass' && t.end >= today);
  const valid = TICKETS.filter(t => t.kind !== 'pass' && t.date >= today);
  const used = TICKETS.filter(t => (t.kind === 'pass' ? t.end : t.date) < today);
  const P = FARES.PASSES;
  screen(`${daySummaryHTML()}
    ${passes.length ? `<div class="w-h">Passes</div>${passes.map(p => `<div class="tk-wrap">${passHTML(p)}</div>`).join('')}` : ''}
    ${valid.length ? `<div class="w-h">Tickets &amp; rides</div>${valid.map(t => `<div class="tk-wrap">${ticketHTML(t)}</div>`).join('')}` : ''}
    ${!passes.length && !valid.length ? `<div class="w-card empty-state"><b>No tickets yet</b>Plan a trip and buy a ticket, or just check in with Wave Ride and we'll charge the best fare.</div>` : ''}
    <div class="w-h">Passes</div>
    <div class="w-card w-list">${['freepass', 'local', 'halfpass'].map(id => `<button data-buy-pass="${id}"><span class="ic">${ICON.ticket}</span>
      <div class="grow"><div class="t1">${P[id].name}</div><div class="t2">${id === 'local' ? 'from ' : ''}${dollars(P[id].price.month)}/month · ${esc(P[id].blurb)}</div></div><span class="chev">›</span></button>`).join('')}</div>
    <div class="w-h">Day passes</div>
    <div class="w-card w-list">
      <button data-buy-pass="local" data-period="day"><span class="ic">${ICON.ticket}</span><div class="grow"><div class="t1">Local Day</div><div class="t2">Every line of one city for a day · from ${money(Math.min(...Object.values(FARES.LOCAL).filter(x => x.day).map(x => x.day)))} · ${Math.round((1 - FARES.WEEKEND) * 100)}% off on weekends</div></div><span class="chev">›</span></button>
      <button data-buy-pass="freepass" data-period="day"><span class="ic">${ICON.ticket}</span><div class="grow"><div class="t1">FreePass Day</div><div class="t2">${dollars(P.freepass.price.day)} · every line up to InterCity, ICE half price</div></div><span class="chev">›</span></button>
    </div>
    ${used.length ? `<p class="muted" style="text-align:center;font-size:13px">${used.length} used ticket${used.length > 1 ? 's' : ''} · see them in the <a href="index.html#wallet">website wallet</a></p>` : ''}`);
}
function daySummaryHTML() {
  const today = todayISO();
  const rides = TICKETS.filter(t => t.kind !== 'pass' && t.date === today && t.ride);
  if (!rides.length) return '';
  const paid = rides.reduce((s, t) => s + t.price, 0), spent = {};
  TICKETS.filter(t => t.kind !== 'pass' && t.date === today && t.capped && t.local)
    .forEach(t => Object.entries(t.local).forEach(([op, v]) => spent[op] = (spent[op] || 0) + v));
  const cap = FARES.CAPS.day;
  return `<div class="w-h">Today</div><div class="w-card w-pad"><b>${rides.length} ride${rides.length > 1 ? 's' : ''} · ${money(paid)} paid</b>
    ${Object.entries(spent).map(([op, v]) => `<div style="margin-top:10px;font-size:13.5px">${opPill(op)} ${money(v)} of the ${money(cap)} city day cap${v >= cap ? ' · <b>city lines free for the rest of today</b>' : ''}
      <div class="cap-bar"><i style="width:${Math.min(100, v / cap * 100)}%"></i></div></div>`).join('')}</div>`;
}

// ---------- Wave Ride ----------
let RIDE = JSON.parse(localStorage.getItem('soltrans.ride') || 'null');
if (RIDE && (RIDE.demo || RIDE.date !== todayISO())) RIDE = null; // demos and yesterday's rides don't survive a reload
function saveRide() {
  if (RIDE && !RIDE.demo) localStorage.setItem('soltrans.ride', JSON.stringify(RIDE)); else localStorage.removeItem('soltrans.ride');
  updateRideDot();
}
function updateRideDot() { const d = $('#rideDot'); if (d) d.classList.toggle('on', !!RIDE && RIDE.stage !== 'done'); }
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
  const plan = planFromJourney(j);
  W.rideFrom = String(PLANNER.routes[plan[0].ri].stops[plan[0].j0]);
  W.ridePlan = plan; W.rideDemo = demo;
  W.rideLabel = `${clock(j.dep)} → ${clock(j.arr)} · ${j.legs.filter(x => !x.walk).map(x => lineTag(LINES[x.line])).join(' ')}`;
  W.rideDest = j.legs[j.legs.length - 1].to;
  nav('ride');
}
function startDemo() {
  const r = recents();
  let from = r.trips[0] && r.trips[0].from, to = r.trips[0] && r.trips[0].to;
  if (from == null) { from = keyByName('Union Station'); to = keyByName('Downtown Long Beach'); }
  const S = sched();
  let T = nowSecs();
  if (T < S.first || T > S.last - 3600) T = 8 * 3600; // outside service hours, ride the morning train
  const j = PLANNER.plan(placeKeys(from), placeKeys(to), T, S).find(x => x.legs.some(l => !l.walk));
  if (!j) return;
  prepareRide(j, true);
}
function checkIn() {
  const from = W.rideFrom || defaultRideStation();
  const demo = W.rideDemo && W.ridePlan;
  RIDE = { stage: 'waiting', from, at: from, plan: W.ridePlan, legs: [], demo: !!demo, date: todayISO(), dest: W.rideDest ?? null, label: W.rideLabel };
  if (demo) {
    const first = legTimes(W.ridePlan[0]);
    Object.assign(RIDE, { simBase: first.dep(W.ridePlan[0].j0) - 100, realBase: Date.now(), speed: 40 });
  }
  RIDE.checkin = rideNow();
  W.ridePlan = null; W.rideDemo = false; W.rideLabel = ''; W.rideDest = null;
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
function defaultRideStation() { const r = recents(); return r.stations[0] || (r.trips[0] && r.trips[0].from) || keyByName('Union Station') || Object.keys(AT)[0]; }
function swipeHTML(kind, label) {
  return `<div class="swipe ${kind === 'out' ? 'out' : ''}" data-swipe="${kind}"><div class="fill"></div><div class="label">${label}</div>
    <button class="knob" aria-label="${label}">${ICON.arrow}</button></div>`;
}
const rideSig = () => RIDE ? `${RIDE.stage}|${RIDE.legs.length}|${!!RIDE.plan}|${!!RIDE.missed}|${RIDE.legs.length ? RIDE.legs[RIDE.legs.length - 1].j1 : ''}` : 'none';

function renderRideTab() {
  W.rideSig = rideSig();
  if (!RIDE) return renderRideReady();
  topBar('Wave Ride', { action: RIDE.demo && RIDE.stage !== 'done' ? '<button class="act" data-skip>Skip 2 min ⏩</button>' : '' });
  if (RIDE.stage === 'done') return renderReceipt();
  const demo = RIDE.demo ? '<span class="demo-pill">DEMO · 40× SPEED</span>' : '';
  const head = (k, h2, extra = '') => `<div class="w-card ride-hero ${RIDE.stage === 'arrived' ? 'amber' : ''}"><div class="k">${k}${demo}</div><h2>${h2}</h2><div id="rideLive">${rideLive()}</div>${extra}</div>`;
  if (RIDE.stage === 'waiting') {
    screen(`${head(`Checked in · ${clock(RIDE.checkin)}`, esc(stName(RIDE.at)))}
      ${RIDE.plan ? '' : `<div class="w-h">${RIDE.missed ? 'Missed the connection? Next trains from here' : 'Which train are you taking?'}</div><div class="w-card" id="rideTrains">${trainChoices()}</div>`}
      ${swipeHTML('out', 'Swipe to check out')}`);
  } else if (RIDE.stage === 'onboard') {
    const l = RIDE.legs[RIDE.legs.length - 1], t = legTimes(l);
    screen(`${head(`On board · ${lineTag(t.L)}`, `to ${esc(stName(t.d[t.d.length - 1].k))}`)}
      <div class="w-card"><div id="map" class="leaflet-host wv-map"></div></div>
      <div class="w-h">Stops</div><div class="w-card w-stops" id="rideStops">${rideStops()}</div>
      ${swipeHTML('out', 'Swipe to check out')}`);
    drawRideMap(l);
  } else if (RIDE.stage === 'arrived') {
    screen(`${head('Arrived', esc(stName(RIDE.at)))}${swipeHTML('out', 'Swipe to check out')}
      <p class="muted" style="text-align:center;font-size:13px">Check out when you leave the station. Wave charges the best fare for the trip.</p>`);
  }
}
function renderRideReady() {
  topBar('Wave Ride');
  const from = W.rideFrom || defaultRideStation();
  W.rideFrom = from;
  screen(`<div class="w-card ride-hero"><div class="k">Wave Ride</div><h2>Check in, ride, check out.</h2>
      <p>Swipe in at the station and out when you arrive. Wave works out the best fare for the trip you took: each line's fare, your passes and today's cap.</p></div>
    <div class="w-card w-search" style="padding:0"><button class="w-field" data-pickst="ride"><span class="ic" style="width:auto;background:none">${ICON.pin}</span>
      <div><div class="lbl">You're at <span style="text-transform:none;letter-spacing:0;font-weight:500">(simulated location)</span></div><div class="val">${esc(stName(from))}</div></div></button>
      ${W.ridePlan ? `<div class="w-pad" style="border-top:1px solid var(--hair);font-size:13.5px"><div class="lbl" style="font-size:11.5px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)">${W.rideDemo ? 'Demo journey' : 'Following your journey'}</div>
        <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-top:4px">${W.rideLabel}</div></div>` : ''}</div>
    ${swipeHTML('in', W.rideDemo ? 'Swipe to start the demo' : 'Swipe to check in')}
    ${W.rideDemo ? '' : `<button class="w-btn ghost" data-demo>Try a demo ride (fast-forward)</button>`}
    ${daySummaryHTML()}`);
}
function rideLive() {
  if (!RIDE) return '';
  const now = rideNow();
  if (RIDE.stage === 'waiting') {
    const next = RIDE.plan && RIDE.plan[RIDE.legs.length];
    if (next) {
      const t = legTimes(next), dep = t.dep(next.j0), pl = t.d[next.j0].pl;
      const walk = RIDE.legs.length && String(t.r.stops[next.j0]) !== String(legTimes(RIDE.legs[RIDE.legs.length - 1]).r.stops[RIDE.legs[RIDE.legs.length - 1].j1]);
      return `<p>${walk ? `Walk to <b>${esc(stName(t.r.stops[next.j0]))}</b>. ` : ''}Your train: ${lineTag(t.L)} to ${esc(stName(t.d[t.d.length - 1].k))}${pl ? `, platform ${pl}` : ''}.</p>
        <div class="big">${mmss(dep - now)}<small>leaves ${clock(dep)}</small></div>`;
    }
    return `<p>${RIDE.missed ? 'Your connection has already left. Pick the next train below; the fare stays the same.' : 'Pick the train you\'re boarding below, or swipe out if you changed your mind.'}</p>
      <div class="ride-status"><i></i>Checked in for ${mmss(now - RIDE.checkin)}</div>`;
  }
  if (RIDE.stage === 'onboard') {
    const l = RIDE.legs[RIDE.legs.length - 1], t = legTimes(l), ph = legPhase(l, now);
    const stopName = j => esc(stName(t.r.stops[j]));
    let line1, big;
    if (ph.phase === 'before') { line1 = `Departs ${stopName(l.j0)}${t.d[l.j0].pl ? ` from platform ${t.d[l.j0].pl}` : ''}`; big = `${mmss(t.dep(l.j0) - now)}<small>leaves ${clock(t.dep(l.j0))}</small>`; }
    else if (ph.phase === 'at') { line1 = `At <b>${stopName(ph.j)}</b>`; big = `${mmss(t.dep(ph.j) - now)}<small>until departure</small>`; }
    else if (ph.phase === 'moving') { line1 = `Next: <b>${stopName(ph.j + 1)}</b>`; big = `${mmss(t.arr(ph.j + 1) - now)}<small>arrives ${clock(t.arr(ph.j + 1))}</small>`; }
    else { line1 = 'End of the line'; big = ''; }
    const target = l.j1 !== null && l.j1 !== undefined ? `<div class="ride-status"><i></i>Getting off at ${stopName(l.j1)} · ${clock(t.arr(l.j1))}</div>` : '';
    const next = RIDE.plan && RIDE.plan[RIDE.legs.length];
    const then = next ? (() => { const nt = legTimes(next); return `<p>Then ${lineTag(nt.L)}${nt.d[next.j0].pl ? ` from platform ${nt.d[next.j0].pl}` : ''} at ${clock(nt.dep(next.j0))}.</p>`; })() : '';
    return `<p>${line1}</p><div class="big">${big}</div>${target}${then}`;
  }
  if (RIDE.stage === 'arrived') return `<p>You made it. Swipe out when you leave the station.</p>`;
  return '';
}
function trainChoices() {
  const rows = boardRows(placeKeys(RIDE.at), rideNow(), sched(), 6);
  if (!rows.length) return '<div class="empty-state">No more trains from here tonight.</div>';
  return rows.map(x => `<div class="w-train"><div class="grow"><div style="display:flex;gap:8px;align-items:center">${lineTag(x.L)}<b>${esc(stName(x.dest))}</b></div>
      <div class="muted" style="font-size:13px;margin-top:3px">${clock(x.t)}${x.delay ? ` +${Math.round(x.delay / 60)}` : ''}${x.pl ? ` · Pl. ${x.pl}` : ''}</div></div>
      <button class="board-btn" data-board="${x.ri},${x.i},${x.j}">I'm on it</button></div>`).join('');
}
function rideStops() {
  const l = RIDE.legs[RIDE.legs.length - 1], t = legTimes(l), now = rideNow(), ph = legPhase(l, now), n = t.r.stops.length;
  let html = '';
  for (let j = l.j0; j < n; j++) {
    const time = j === l.j0 ? t.dep(j) : t.arr(j);
    const past = ph.phase !== 'before' && (j < ph.j || (j === ph.j && ph.phase === 'moving'));
    const here = (ph.phase === 'at' || ph.phase === 'before' || ph.phase === 'end') && j === ph.j;
    const canOff = j > l.j0 && !past && !here;
    html += `<div class="st ${past ? 'past' : ''} ${here ? 'here' : ''} ${l.j1 === j ? 'target' : ''}"><span class="tm">${clock(time)}</span>
      <span class="nm">${esc(stName(t.r.stops[j]))}</span>${t.d[j].pl ? `<span class="plat sm" style="margin:0">${t.d[j].pl}</span>` : ''}
      ${canOff ? `<button class="off ${l.j1 === j ? 'on' : ''}" data-off="${j}">${l.j1 === j ? 'Getting off' : 'Get off'}</button>` : ''}</div>`;
  }
  return html;
}
function drawRideMap(l) {
  const map = baseMap();
  if (!map) return;
  const LF = window.L, t = legTimes(l), path = trackPath(t.r.stops.slice(l.j0).map(String));
  LF.polyline(path, { color: '#fff', weight: 9 }).addTo(map);
  LF.polyline(path, { color: t.L.color, weight: 5 }).addTo(map);
  t.r.stops.slice(l.j0).forEach(k => LF.circleMarker(ll(k), { radius: 3.5, color: t.L.color, weight: 2, fillColor: '#fff', fillOpacity: 1 }).bindTooltip(esc(stName(k))).addTo(map));
  W.rideMarker = LF.circleMarker(trainPos(l, rideNow()), { radius: 10, color: '#fff', weight: 3.5, fillColor: t.L.color, fillOpacity: 1 }).addTo(map);
  W.follow = true;
  map.on('dragstart', () => { W.follow = false; });
  map.setView(W.rideMarker.getLatLng(), 13);
}
function renderReceipt() {
  const r = RIDE.receipt;
  if (r.none) return screen(`<div class="w-card receipt">${tickSVG()}<h2>Checked out</h2><div class="route">${esc(stName(r.at))}</div>
      <div class="amt">$0.00</div><div class="muted">No ride, no charge.</div></div><button class="w-btn" data-ride-done>Done</button>`);
  const { j, q } = r, from = j.legs[0].from, to = j.legs[j.legs.length - 1].to;
  screen(`<div class="w-card receipt">${tickSVG()}<h2>Checked out</h2>
      <div class="route">${esc(stName(from))} → ${esc(stName(to))}<br><span class="muted">${clock(j.dep)} – ${clock(j.arr)} · ${j.legs.map(x => lineTag(LINES[x.line])).join(' ')}</span></div>
      <div class="amt">${q.total === 0 ? 'Included' : money(q.total)}</div>
      <div class="muted">${RIDE.demo ? 'Demo ride · not charged' : 'Charged to your Wave account'}</div>
      <div class="tk-fare fare-lines">${q.parts.map(p => `<div class="tk-fare-row"><span>${opPill(p.op)} <b>${esc(p.label)}</b> · ${esc(p.detail)}${p.notes.map(x => `<em>${esc(x)}</em>`).join('')}</span><span>${p.amount === 0 ? 'Included' : money(p.amount)}</span></div>`).join('')}</div>
      <p class="muted" style="font-size:12.5px;margin:12px 0 0">Best fare: we priced each line you rode and checked your passes and today's caps.</p></div>
    ${RIDE.demo ? '' : daySummaryHTML()}
    <button class="w-btn" data-ride-done>Done</button>`);
}
const tickSVG = () => '<svg class="tick tk-check" viewBox="0 0 64 64"><circle cx="32" cy="32" r="29" fill="none" stroke="#1d6b35" stroke-width="4"/><path d="M19 33l9 9 17-19" fill="none" stroke="#1d6b35" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>';

// one clock for the ride: move it forward, then update the screen (full re-render only when the stage changes)
setInterval(() => {
  if (!RIDE || RIDE.stage === 'done') return;
  let changed = false;
  for (let n = 0; n < 12 && advance(); n++) changed = true;
  if (changed) saveRide();
  if (W.tab !== 'ride' || $('#sheet').classList.contains('open')) return;
  if (changed || rideSig() !== W.rideSig) return renderRideTab();
  const live = $('#rideLive'); if (live) live.innerHTML = rideLive();
  if (RIDE.stage === 'onboard') {
    const stops = $('#rideStops'); if (stops) stops.innerHTML = rideStops();
    const l = RIDE.legs[RIDE.legs.length - 1], pos = trainPos(l, rideNow());
    if (W.rideMarker) { W.rideMarker.setLatLng(pos); if (W.follow && MAP) MAP.panTo(pos, { animate: true, duration: .8 }); }
  }
  if (RIDE.stage === 'waiting' && !RIDE.plan && Math.floor(Date.now() / 10000) !== W.choicesAt) {
    W.choicesAt = Math.floor(Date.now() / 10000);
    const box = $('#rideTrains'); if (box) box.innerHTML = trainChoices();
  }
}, 1000);

// ---------- swipe ----------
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
function doSwipe(kind) { if (kind === 'in') checkIn(); else checkOut(); }

// ---------- events ----------
document.addEventListener('click', e => {
  const t = e.target;
  const nv = t.closest('[data-nav]'); if (nv) return nav(nv.dataset.nav);
  const ps = t.closest('[data-pickst]'); if (ps) return pickStation(ps.dataset.pickst);
  if (t.closest('[data-swap]')) { [state.pFrom, state.pTo] = [state.pTo, state.pFrom]; return render(); }
  if (t.closest('[data-now]')) { W.leaveNow = true; return render(); }
  if (t.closest('[data-search]')) {
    if (state.pFrom === null) return pickStation('from');
    if (state.pTo === null) return pickStation('to');
    return nav('plan/results');
  }
  const tr = t.closest('[data-trip]'); if (tr) { [state.pFrom, state.pTo] = tr.dataset.trip.split(','); W.leaveNow = true; return nav('plan/results'); }
  const sh = t.closest('[data-shift]');
  if (sh) {
    const base = sh.dataset.shift === 'later' && RESULTS.length ? RESULTS[RESULTS.length - 1].dep + 60 : (W.leaveNow ? nowSecs() : hm2s(state.pT)) - 3600;
    state.pT = clock(Math.max(0, base)); W.leaveNow = false;
    return render();
  }
  const rp = t.closest('[data-ride-plan]'); if (rp && RESULTS[+rp.dataset.ridePlan]) { if (RIDE && RIDE.stage !== 'done') return nav('ride'); return prepareRide(RESULTS[+rp.dataset.ridePlan], false); }
  if (t.closest('[data-demo]')) return startDemo();
  const bd = t.closest('[data-board]'); if (bd) { const [ri, i, j] = bd.dataset.board.split(',').map(Number); return boardTrain(ri, i, j); }
  const off = t.closest('[data-off]');
  if (off && RIDE) {
    const l = RIDE.legs[RIDE.legs.length - 1], j = +off.dataset.off;
    l.j1 = l.j1 === j ? null : j;
    const planned = RIDE.plan && RIDE.plan[RIDE.legs.length - 1];
    if (planned && planned.j1 !== l.j1) RIDE.plan = null;
    saveRide(); W.rideSig = ''; return;
  }
  if (t.closest('[data-skip]') && RIDE && RIDE.demo) { RIDE.simBase += 120; return; }
  if (t.closest('[data-ride-done]')) { RIDE = null; saveRide(); return render(); }
  if (t.closest('[data-sheet-close]')) return closeSheet();
  const sp = t.closest('[data-sheet-pick]'); if (sp) { const cb = SHEET_CB; closeSheet(); if (cb) cb(sp.dataset.sheetPick); return; }
  const pf = t.closest('[data-plan-from]'); if (pf) { state.pFrom = pf.dataset.planFrom; state.pTo = null; nav('plan'); return setTimeout(() => pickStation('to'), 50); }
  const ci = t.closest('[data-checkin-here]'); if (ci) { W.rideFrom = ci.dataset.checkinHere; W.ridePlan = null; W.rideDemo = false; return nav('ride'); }
});
document.addEventListener('input', e => {
  if (e.target.id === 'sheetQ') sheetResults(e.target.value);
  if (e.target.id === 'wTime' && e.target.value) { state.pT = e.target.value; W.leaveNow = false; const c = $('[data-now]'); if (c) c.classList.remove('on'); }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && $('#sheet').classList.contains('open')) closeSheet();
  if (e.key === 'Enter' && e.target.id === 'sheetQ') { const first = $('#sheetList [data-sheet-pick]'); if (first) first.click(); }
  if ((e.key === 'Enter' || e.key === ' ') && e.target.closest && e.target.closest('.swipe .knob')) { e.preventDefault(); doSwipe(e.target.closest('.swipe').dataset.swipe); }
});
window.addEventListener('hashchange', route);

// status bar clock (desktop phone frame)
const sbTick = () => { const el = $('#sbTime'); if (el) el.textContent = nowHM(); };
sbTick(); setInterval(sbTick, 15000);

route();
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
