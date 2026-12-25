// SolTrans website UI: routing, network view, line pages, journey planner page, events.
// Shared data and helpers come from core.js.

function readHash() {
  const p = new URLSearchParams(location.hash.slice(1));
  const ok = k => k !== null && ST[k] ? k : null, end = k => k !== null && endOK(k) ? k : null; // an end of a trip can be a place too (door.js)
  state.map = p.has('map');
  state.view = p.has('plan') ? 'plan' : p.has('board') ? 'board' : p.has('fares') ? 'fares' : p.has('updates') ? 'updates' : p.has('about') ? 'about' : p.has('developers') ? 'developers' : p.has('access') ? 'access'
    : p.has('fleet') ? 'fleet' : p.has('gallery') ? 'gallery' : p.has('trips') ? 'trips' : p.has('heritage') ? 'heritage'
    : p.has('wallet') || p.has('tickets') ? 'wallet' : p.has('station') || p.has('st') ? 'station' : p.has('network') || p.has('line') ? 'network' : 'home';
  if (state.view === 'board') { state.board = ok(p.get('st')); return; }
  if (state.view === 'fleet') state.fleet = p.get('fleet') || null;
  if (state.view === 'station') { state.stationPage = ok(p.get('station') ?? p.get('st')); state.line = null; return; }
  if (state.view !== 'network' && state.view !== 'plan') { state.line = null; state.station = null; return; }
  if (state.view === 'plan') {
    state.pFrom = end(p.get('from')); state.pTo = end(p.get('to'));
    if (p.get('t')) state.pT = p.get('t');
    state.pArr = p.get('arr') === '1';
    if (p.has('sf') && typeof Access !== 'undefined') Access.setWanted(p.get('sf') === '1'); // a shared step-free search
    state.pSel = null;
    state.station = null; state.line = null;
    return;
  }
  state.line = p.has('line') ? +p.get('line') : null;
  state.dir = +(p.get('dir') || 0);
  state.station = p.get('st');
}
function go(params) {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== null && v !== undefined) p.set(k, v);
  location.hash = p.toString();
}

function renderChips() {
  const present = GROUPS.filter(g => LINES.some(L => L.group === g));
  $('#chips').innerHTML = [`<button class="chip ${state.group === 'all' ? 'on' : ''}" data-g="all">All ${LINES.length}</button>`]
    .concat(present.map(g => `<button class="chip ${state.group === g.id ? 'on' : ''}" data-g="${g.id}">${g.short}</button>`)).join('');
}
function renderList() {
  const q = state.q.trim().toLowerCase();
  const match = L => !q || L.raw.toLowerCase().includes(q) || L.code.toLowerCase().includes(q) ||
    L.stops.some(s => stName(s[0]).toLowerCase().includes(q));
  let html = '';
  for (const g of GROUPS) {
    if (state.group !== 'all' && state.group !== g.id) continue;
    const ls = LINES.filter(L => L.group === g && match(L)).sort(byLineOrder);
    if (!ls.length) continue;
    html += `<div class="group-title"><span class="gt">${groupMark(g, 20)}${esc(g.full)}</span><span>${ls.length}</span></div>`;
    html += ls.map(L => `<div class="row ${state.line === L.i ? 'active' : ''}" data-line="${L.i}">
      ${badgeHTML(L)}<div><div class="row-title">${esc(L.title)}${hasSurf(L) ? ` ${surfIcon(L)}` : ''}${hasSki(L) ? ` ${skiIcon(L)}` : ''}</div><div class="row-sub">${esc(endpoints(L))}</div></div></div>`).join('');
  }
  const net = `<div class="net-row" data-netmap><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2Z"/><path d="M9 4v14M15 6v14"/></svg><div>Network map<small>All ${LINES.length} lines and live trains</small></div></div>`;
  $('#list').innerHTML = (q ? '' : net) + (html || '<div class="empty">No lines match.</div>');
}

// ---------- render: main ----------
function setMain(html) {
  const m = $('#main');
  m.innerHTML = html + footerHTML();
  Trains.settle(m);
  m.scrollTop = 0;
}
function renderMain() {
  for (const v of ['plan', 'board', 'network', 'fares', 'trips', 'heritage', 'updates', 'fleet', 'gallery', 'about', 'developers', 'access', 'wallet']) $('#nav-' + v).classList.toggle('on', state.view === v);
  $('#navMore .drop-btn').classList.toggle('on', ['fleet', 'gallery', 'about', 'developers', 'access'].includes(state.view));
  // phones: the bottom tab bar (css/mobile.css); a page under More lights up More
  const tabView = { st: 'board', line: 'network', station: 'network' }[state.view] || state.view;
  for (const a of document.querySelectorAll('[data-tab]')) a.classList.toggle('on', a.dataset.tab === tabView);
  const more = document.querySelector('.tabbar [data-tab="more"]');
  if (more) more.classList.toggle('on', !!document.querySelector(`#tabSheet [data-tab="${tabView}"]`));
  closeDrops();
  $('.app').classList.toggle('no-aside', state.view !== 'network');
  // phones show the network's line list or its detail (line, station, map), one at a time
  document.body.classList.toggle('net-detail', state.view === 'network' && (state.line !== null || !!state.station || state.map));
  if (MAP) { MAP.remove(); MAP = null; }
  if (state.view === 'home') return renderHome();
  if (state.view === 'plan') return renderPlanner();
  if (state.view === 'board') return renderBoard();
  if (state.view === 'fares') return renderFares();
  if (state.view === 'updates') return renderUpdates();
  if (state.view === 'about') return renderAbout();
  if (state.view === 'developers') return renderDevelopers();
  if (state.view === 'access') return setMain(Access.pageHTML());
  if (state.view === 'fleet') return renderFleet(state.fleet);
  if (state.view === 'gallery') return renderGallery();
  if (state.view === 'trips') return renderTrips();
  if (state.view === 'heritage') return renderHeritage();
  if (state.view === 'station') return renderStation();
  if (state.view === 'wallet') return setMain(walletHTML());
  const m = $('#main');
  const L = LINES[state.line];
  let html = '';
  if (!L) {
    setMain(welcome());
    drawMap(null, null);
    return;
  }
  const dir = L.dirs[Math.min(state.dir, L.dirs.length - 1)];
  const last = dir[dir.length - 1];
  let km = 0; for (let j = 1; j < dir.length; j++) km += hav(dir[j - 1].k, dir[j].k);
  const speed = last.arr > 0 ? km / (last.arr / 3600) : 0;

  const g = L.group;
  const iss = serviceStatus().issues.get(L.i);
  html += `<div class="hero" style="--accent:${g.accent}">${badgeHTML(L, 'lg')}<div class="hero-text">
      <div class="op">${opPill(FARES.opOf(L))} ${modeIcon(L)} ${MODES[modeOf(L)].name} · ${esc(g.name)} · ${esc(L.code)}</div>
      <h1>${esc(L.title)}</h1>
      <div class="route">${esc(endpoints(L))}</div>
      ${lineFleetHTML(L)}
      ${hasSurf(L) ? `<div class="surf-note">${SURF_SVG}<span><b>Surfboards welcome.</b> Every train on this line has surf racks at both ends.</span></div>` : ''}
      ${hasSki(L) ? `<div class="surf-note">${SKI().svg}<span><b>${SKI().hi}</b> <span>${SKI().line}</span></span></div>` : ''}
      <a class="line-status ${iss ? iss.level : 'good'}" href="#updates"><span class="pill ${iss ? iss.level : 'good'}">${LEVEL[iss ? iss.level : 'good']}</span>${iss ? esc(iss.msg) : 'Running to timetable.'}</a>
      ${withEvents(() => { const ev = eventsOnLine(L, 3); return ev.length ? `<div class="line-events">${EVENT_SVG}<span><b>Extra trains:</b> ${ev.map(o => `${esc(tx(o.ev.name))} (${esc(eventWhen(o))})`).join(' · ')}</span></div>` : ''; })}
      ${modeOf(L) === 'heritage' && HISTORY[L.badge] ? `<div class="history"><b>The line that ran here before.</b> ${HISTORY[L.badge]}</div>` : ''}</div>
      ${sceneHTML(sceneFor(L), 'hero-scene')}
      <div class="brand-marks">${g.op === 'TLA' ? '<img class="tla-mark" src="assets/logos/tla.png" alt="TLA">' : ''}${groupMark(g, 64)}</div></div>
    <div class="stats">
      <div class="stat"><div class="k">Stops</div><div class="v">${dir.length}</div></div>
      <div class="stat"><div class="k">Journey time</div><div class="v">${fmtDur(last.arr)}</div></div>
      <div class="stat"><div class="k">Distance (straight-line)</div><div class="v">${fmtDist(km, 1)}</div></div>
      <div class="stat"><div class="k">Avg. speed</div><div class="v">${fmtSpeed(speed)}</div></div>
      <div class="stat"><div class="k">Round trip</div><div class="v">${fmtDur(roundTrip(L))}</div></div>
    </div>`;
  if (L.dirs.length > 1) {
    html += `<div class="seg">${L.dirs.map((d, j) =>
      `<button class="${j === state.dir ? 'on' : ''}" data-dir="${j}">→ ${esc(stName(d[d.length - 1].k))}</button>`).join('')}</div>`;
  }
  html += `<div class="ts-solo">${Trains.strip(L, state.dir)}</div>`;
  html += lineDiagram(L, dir);
  html += `<div class="cols">
    <div class="card"><h3>Stops <small>min from departure</small></h3><ol class="stops">${dir.map((s, j) => stopHTML(L, s, j, dir.length)).join('')}</ol></div>
    <div>
      <div class="card map"><h3>Map ${liveBadge('lineLive')}</h3><div id="map" class="leaflet-host"></div></div>
      <div class="card" style="margin-top:24px">${timetableHTML(L, dir)}</div>
    </div></div>`;
  setMain(html);
  drawMap(L, dir);
}

function roundTrip(L) {
  return L.dirs.reduce((t, d) => t + d[d.length - 1].arr, 0);
}

function stopHTML(L, s, j, n) {
  const others = [...(AT[s.k] || [])].filter(i => i !== L.i).map(i => LINES[i]).sort(netOrder);
  const dwell = s.dep - s.arr;
  const t = j === 0 ? 0 : s.arr;
  return `<li class="stop ${j === 0 || j === n - 1 ? 'term' : ''}" style="--c:${L.color}">
    <div class="t">${j === 0 ? 'dep' : Math.round(t / 60)}${j === 0 ? '' : '<small>min</small>'}</div>
    <div class="rail"></div>
    <div class="n"><span class="nm ${named(s.k) ? '' : 'unnamed'}" data-st="${s.k}">${esc(stName(s.k))}</span>${s.pl ? `<span class="plat sm" title="Platform">${s.pl}</span>` : ''}${
      j > 0 && j < n - 1 && dwell >= 90 ? `<span class="dwell">${Math.round(dwell / 60)} min stop</span>` : ''}${
      s.estimated ? '<span class="dwell">time estimated</span>' : ''}
      ${others.length ? `<div class="x">${others.slice(0, 10).map(o => `<span data-line="${o.i}" title="${esc(o.raw)}">${badgeHTML(o, 'sm', true)}</span>`).join('')}${others.length > 10 ? `<span class="dwell">+${others.length - 10}</span>` : ''}</div>` : ''}
    </div></li>`;
}

function drawMap(line, dir) {
  const el = document.getElementById('map');
  if (el && !el.offsetParent) { if (MAP) { MAP.remove(); MAP = null; } return; } // hidden (phone line list): drawn when shown
  const map = baseMap();
  if (!map) return;
  const LF = window.L, tip = lineTip;

  // every other line, as context (click one to open it)
  for (const O of LINES) {
    if (O === line) continue;
    LF.polyline(trackPath(O.dirs[0].map(s => s.k)), { color: O.color, weight: line ? 2.5 : 3.5, opacity: line ? 0.35 : 0.85 })
      .bindTooltip(tip(O), { sticky: true }).on('click', () => go({ line: O.i, dir: 0 })).addTo(map);
  }

  if (line) {
    const pts = trackPath(dir.map(s => s.k));
    LF.polyline(pts, { color: mapCasing(), weight: 11, opacity: 0.9 }).addTo(map);
    LF.polyline(pts, { color: line.color, weight: 6 }).addTo(map);
    dir.forEach((s, j) => {
      const term = j === 0 || j === dir.length - 1;
      LF.circleMarker(ll(s.k), { radius: term ? 7 : 5, color: term ? '#1d2433' : line.color, weight: 3, fillColor: '#fff', fillOpacity: 1 })
        .bindTooltip(esc(stName(s.k)), { permanent: term, direction: 'right', offset: [8, 0], className: term ? 'stn-tip term' : 'stn-tip' })
        .on('click', () => go({ station: s.k })).addTo(map);
    });
    map.fitBounds(LF.latLngBounds(pts), { padding: [36, 36] });
  } else {
    const keys = Object.keys(AT);
    const dots = LF.layerGroup(keys.map(k => LF.circleMarker(ll(k), { radius: 3.5, color: '#1d2433', weight: 1.5, fillColor: '#fff', fillOpacity: 1 })
      .bindTooltip(esc(stName(k)), { direction: 'right', offset: [6, 0], className: 'stn-tip' })
      .on('click', () => go({ station: k }))));
    const toggleDots = () => map.getZoom() >= 9 ? dots.addTo(map) : dots.remove();
    map.on('zoomend', toggleDots);
    map.fitBounds(LF.latLngBounds(keys.map(ll)), { padding: [20, 20] });
    toggleDots();
  }
  attachLive(map, line ? { lines: new Set([line.i]), big: true, onCount: liveCount('lineLive') } : { onCount: liveCount('netLive') });
}

function timetableHTML(L, dir) {
  const S = lineSched(L.i), trips = Math.min(Math.max(1, state.trips), 24);
  // first trip leaving the first stop at or after the "From" time, then the next ones
  let from = hm2s(state.ttFrom || state.first) - dir[0].dep;
  if (from < S.first && from + 86400 <= S.last) from += 86400; // after midnight, still in service
  const i0 = Math.max(0, Math.ceil((from - S.first) / S.every));
  const starts = Array.from({ length: trips }, (_, n) => S.first + (i0 + n) * S.every).filter(t0 => t0 <= S.last);
  const rows = dir.map((s, j) => {
    const t = j === 0 ? s.dep : s.arr;
    return `<tr><th title="${esc(stName(s.k))}">${esc(stName(s.k))}</th>${starts.map(t0 => `<td>${clock(t0 + t)}</td>`).join('')}</tr>`;
  }).join('');
  return `<h3>Timetable <small>fictional · built from in-game run times</small></h3>
    <div class="tt-controls">
      <label>From<input type="time" id="ttFirst" value="${state.ttFrom || state.first}"></label>
      <label>Trips<input type="number" id="ttTrips" min="1" max="24" value="${state.trips}"></label>
    </div>
    ${starts.length ? `<div class="tt-wrap"><table class="tt">${rows}</table></div>` : '<div class="phint">No more trips that day.</div>'}
    <div class="note">Every ${S.every / 60} min from ${clock(S.first)} to ${clock(S.last)}. Run and dwell times come from the line in your save; frequency and hours are set per line in the admin page.</div>`;
}


function welcome() {
  const groups = GROUPS.filter(g => LINES.some(L => L.group === g)).length;
  return `<div class="page-head"><h1>The network</h1>
    <p>${LINES.length} lines across ${groups} networks. Pick a line from the list, or tap any station or train on the map.</p></div>
    <div class="card map"><h3>Network map ${liveBadge('netLive')}</h3><div id="map" class="leaflet-host tall"></div></div>`;
}

function planHash() {
  const p = new URLSearchParams();
  p.set('plan', '');
  if (state.pFrom !== null) p.set('from', state.pFrom);
  if (state.pTo !== null) p.set('to', state.pTo);
  p.set('t', state.pT);
  if (state.pArr) p.set('arr', '1');
  if (typeof Access !== 'undefined' && Access.wanted()) p.set('sf', '1');
  history.replaceState(null, '', '#' + p.toString());
}

function renderPlanner() {
  const field = stationPicker;
  setMain(`<div class="page-head"><h1>Journey planner</h1><p>Every connection, every change, every platform, on one ticket.</p></div>
    <div class="card">
      <div class="pform">
        ${field('pFrom', 'From', state.pFrom, 'Station, place or address')}
        <button class="swap" id="pSwap" title="Swap from and to" aria-label="Swap from and to">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4v16M3 8l4-4 4 4M17 20V4M13 16l4 4 4-4"/></svg></button>
        ${field('pTo', 'To', state.pTo, 'Station, place or address')}
        ${timeField()}
      </div>
      ${typeof Access !== 'undefined' ? `<label class="acc-check"><input type="checkbox" id="pStepFree" ${Access.wanted() ? 'checked' : ''}>${Access.ICON}Step-free only
        <small>platforms without steps, today's lift outages, extra time to change</small></label>` : ''}
      ${doorOptions()}
      <div class="tt-controls assume">
        <label>First departure<input type="time" id="sFirst" value="${state.first}"></label>
        <label>Last departure<input type="time" id="sLast" value="${state.last}"></label>
        <label>Change time (min)<input type="number" id="sChange" min="0" max="30" value="${state.change}"></label>
        <div class="note">Fictional timetable: lines without their own hours in the admin page run from the first to the last departure here. Frequencies are set per line. Run and dwell times come from your save.</div>
      </div>
    </div>
    <div id="planOut"></div>`);
  renderResults();
  if (state.pFrom === null) $('#pFrom').focus();
  else if (state.pTo === null) $('#pTo').focus();
}

// ways to the first station and from the last one: only where an end is a place. Shared with Wave (door.js)
function doorOptions() {
  if (!isPlace(state.pFrom) && !isPlace(state.pTo)) return '';
  const P = Door.prefs(), W = Door.WALKS;
  const row = (end, t) => `<div class="ways"><span>${t}</span>${Object.keys(Door.MODES).map(m => `<button type="button" class="way ${P[end].includes(m) ? 'on' : ''}" data-way="${m}" data-end="${end}" aria-pressed="${P[end].includes(m)}">${waveIcon(Door.MODES[m].icon, 20)}<span>${Door.label({ mode: m, end })}</span></button>`).join('')}</div>`;
  return `<div class="door" id="doorOpts">${isPlace(state.pFrom) ? row('first', 'To the first station') : ''}${isPlace(state.pTo) ? row('last', 'From the last station') : ''}
    <label class="wmax">Longest walk <select id="pWalk">${W.map(m => `<option value="${m}" ${m === P.max ? 'selected' : ''}>${m} min</option>`).join('')}</select></label></div>`;
}
// Door to door, the first answer uses estimated distances. This asks for the real streets and buses, and works it out again when they're in
let SEEK = '', DOOR_WHEN = null, DOOR_BUSY = false;
const doorId = () => JSON.stringify([state.pFrom, state.pTo, state.pT, state.pArr, Door.prefs(), Access.wanted(), state.first, state.last, state.change]);
function checkDoors(T) {
  if (!isPlace(state.pFrom) && !isPlace(state.pTo)) { DOOR_WHEN = null; DOOR_BUSY = false; SEEK = ''; return; }
  const id = doorId();
  if (id === SEEK) return;
  SEEK = id; DOOR_BUSY = true;
  const when = { date: todayISO(), T: state.pArr ? Math.max(0, (RESULTS.length ? Math.min(...RESULTS.map(doorDep)) : T - 3600) - 3600) : T, arr: RESULTS.length ? Math.min(...RESULTS.map(j => j.arr)) : undefined };
  Door.check(state.pFrom, state.pTo, when).catch(() => false).then(news => {
    if (id !== SEEK) return;
    DOOR_BUSY = false;
    if (news) { DOOR_WHEN = when; state.pSel = null; }
    if (state.view === 'plan') renderResults();
  });
}
const doorIcon = l => waveIcon(Door.MODES[l.mode].icon, 18);
// the walk, ride or bus before the first train or after the last one
function doorLeg(l, j) {
  const there = l.end === 'first' ? stName(l.k) : endName(l.place);
  return `<div class="xfer doorleg">${doorIcon(l)}<div><span>${l.end === 'first' ? `<b>${clock(doorDep(j))}</b> ` : ''}<span>${Door.verb(l)} · ${Door.minutes(l)} min</span> <span>to <b>${esc(there)}</b></span>${l.mode === 'bus' ? '' : ` <small>${l.real ? '' : 'about '}${Door.dist(l)}</small>`}</span>
    ${l.run ? `${l.run.legs.filter(x => x.bus).map(x => `<div class="busrun"><b translate="no">${esc(x.name || 'Bus')}</b> <span translate="no">${clock(x.dep)} ${esc(x.from)} → ${clock(x.arr)} ${esc(x.off)}${x.agency ? ` · ${esc(x.agency)}` : ''}</span></div>`).join('')}${(m => m >= 1 ? `<small>${m} min on foot in all</small><br>` : '')(Math.round(l.run.legs.filter(x => !x.bus).reduce((t, x) => t + x.arr - x.dep, 0) / 60))}<small>A real city bus. Its fare isn't part of this ticket.</small>` : ''}</div></div>`;
}
function doorNote() {
  const foot = Door.onFoot(state.pFrom, state.pTo), best = RESULTS.length ? Math.min(...RESULTS.map(j => shownMin(j) * 60)) : Infinity;
  const far = RESULTS.length && RESULTS.every(j => [j.first, j.last].some(l => l && l.far));
  const l = [foot && foot.secs < best * 1.15 ? `<b>You can walk it: ${Math.round(foot.secs / 60)} min</b> <span>${fmtDist(foot.km, 1)} all the way</span>` : '', far && !DOOR_BUSY ? '<span>No station within reach the way you like to travel. Choose more ways above.</span>' : '', ...[Door.onlyTrains(state.pFrom, 'first'), Door.onlyTrains(state.pTo, 'last')].map((n, i) => n ? `<span>${i ? 'Trains to' : 'Trains from'}</span> <b translate="no">${esc(n)}</b>, <span>the closest station</span>` : ''), DOOR_BUSY ? '<span role="status">Checking the real streets and buses…</span>' : ''].filter(Boolean);
  return l.length ? `<div class="doornote">${l.map(x => `<p>${x}</p>`).join('')}</div>` : '';
}

// The planner shows the same connections as Wave: one chooser for both (choose.js). PLAN is this page's trip, as it reads it
const PLAN = { get a() { return state.pFrom; }, get b() { return state.pTo; }, get from() { return endStation(state.pFrom); }, get to() { return endStation(state.pTo); },
  get mode() { return state.pArr ? 'arr' : 'dep'; }, when: null, res: [], alt: new Set(), T: 0, S: null };
let CHOOSE = null;
const chooser = () => CHOOSE = CHOOSE || Choose(PLAN, { T: () => PLAN.T, S: () => PLAN.S, dateOf: () => todayISO(), wrap: false });
const isAlt = j => PLAN.alt.has(j);
// what you can ask for, offered where it makes sense (as under Wave's plus): surf racks, ski racks, only ICE or no ICE
function planOptions() {
  const C = chooser(), K = SKI(todayISO()), b = (id, on, html, half = '') => `<button type="button" class="way ${on ? 'on' : ''}" data-popt="${id}" ${half && `data-half="${half}"`} aria-pressed="${on}">${html}</button>`;
  const l = [C.showRacks() && b('surf', C.withBoard(), `${SURF_SVG}<span>Surf racks all the way</span>`), C.skiArea() && b('ski', C.withSki(), `${K.svg}<span>${K.racks}</span>`),
    (C.iceArea() || C.skipICE()) && `<span class="halves" role="group" aria-label="ICE">${b('ice', C.wantICE(), '<span>Only ICE</span>', '1')}${b('ice', C.skipICE(), '<span>No ICE</span>', 'no')}</span>`].filter(Boolean);
  return l.length ? `<div class="door popts"><div class="ways"><span>Show</span>${l.join('')}</div></div>` : '';
}
// with an extra on, each connection says what it has
function rackNote(c) {
  const C = chooser(), L = [...new Set(c.legs.filter(x => !x.walk).map(x => LINES[x.line]))], no = L.filter(l => !hasSurf(l)), ski = L.filter(hasSki), K = SKI(todayISO());
  if (!L.length) return '';
  return (C.withSki() ? `<div class="racks ${ski.length ? '' : 'part'}">${K.svg}<span>${!ski.length ? K.none : ski.length === L.length ? K.racks : K.on(esc(ski.map(l => l.badge).join(', ')))}</span></div>` : '') +
    (C.withBoard() ? `<div class="racks ${no.length ? 'part' : ''}">${SURF_SVG}<span>${!no.length ? 'Surf racks' : no.length === L.length ? 'No surf racks' : `No surf racks on ${esc(no.map(l => l.badge).join(', '))}`}</span></div>` : '');
}
function renderResults() {
  const out = $('#planOut');
  if (!out) return;
  if (state.pFrom === null || state.pTo === null) {
    out.innerHTML = `<div class="card" style="margin-top:24px"><div class="phint">Choose where you're travelling from and to.
      You can also pick stations from any station panel with <b>Journey from here</b> / <b>to here</b>.</div></div>`;
    drawMap(null, null);
    return;
  }
  if (state.pFrom === state.pTo || (!isPlace(state.pFrom) && !isPlace(state.pTo) && placeKeys(state.pFrom).includes(String(state.pTo)))) {
    out.innerHTML = `<div class="card" style="margin-top:24px"><div class="phint">From and To are the same station.</div></div>`;
    if (MAP) { MAP.remove(); MAP = null; }
    return;
  }
  const S = sched();
  let T = hm2s(state.pT);
  if (S.last >= 86400 && T < S.first && T + 86400 <= S.last) T += 86400; // after midnight, still in service
  const stepFree = typeof Access !== 'undefined' && Access.wanted();
  const SS = stepFree ? Access.sched(S) : S;
  const search = when => { PLAN.T = T; PLAN.S = SS; PLAN.when = when; chooser().find(); return PLAN.res; };
  if (doorId() !== SEEK) DOOR_WHEN = null; // a new search: no buses known yet
  RESULTS = search(DOOR_WHEN);
  checkDoors(T);
  remember('trips', { from: state.pFrom, to: state.pTo });
  if (!RESULTS.length) {
    const accNote = stepFree ? Access.noTripHTML(endStation(state.pFrom), endStation(state.pTo)) : '';
    const reason = state.pArr ? `No connection arrives by ${clock(T)}. Try a later time.` : T > S.last ? `There are no departures after ${clock(S.last)}, the last departure you set.`
      : accNote ? 'No step-free connection found.'
      : stepFree ? 'No step-free connection found with up to 5 changes. Try without Step-free only, or a station nearby.'
      : 'No connection found with up to 5 changes. These stations may be on networks that are not linked.';
    out.innerHTML = `${planOptions()}<div class="card" style="margin-top:24px"><div class="phint"><div class="sunny-says">${Sunny.svg({ mood: 'think', hold: 'map', size: 120, spot: 'none' })}</div>${reason}${accNote}</div>
      <div class="conn-more"><button data-shift="earlier">Earlier connections</button></div></div>`;
    if (MAP) { MAP.remove(); MAP = null; }
    return;
  }
  const dur = j => shownMin(j) * 60;
  // the list, then the other ways under it (PLAN.alt): one array, so a connection is picked by its number
  const main = RESULTS.filter(j => !isAlt(j)), price = j => FARES.quote(j, DEFAULT_FARE()).total;
  const fastest = lowest(main.map(shownMin)), cheapest = lowest(main.map(price)), fewest = Math.min(...main.map(j => j.changes)), quick = Math.min(...main.map(shownMin));
  const showFew = main.some(j => j.changes !== fewest);
  // nothing picked yet: the first connection, or for "arrive by" the last one (leaves latest, still on time)
  if (state.pSel === null) state.pSel = state.pArr ? main.length - 1 : 0;
  state.pSel = Math.min(state.pSel, RESULTS.length - 1);
  const j = RESULTS[state.pSel];

  const rows = which => RESULTS.map((c, n) => {
    if (which !== isAlt(c)) return '';
    const rides = c.legs.filter(x => !x.walk), m = main.indexOf(c);
    const tags = isAlt(c) ? `<span class="tag alt">${shownMin(c) > quick ? `+${shownMin(c) - quick} min` : 'Just as fast'}</span>`
      : (fastest[m] ? '<span class="tag">Fastest</span>' : '') + (cheapest[m] ? '<span class="tag cheap">Cheapest</span>' : '') +
      (showFew && c.changes === fewest ? '<span class="tag few">Fewest changes</span>' : '');
    return `<li class="conn ${n === state.pSel ? 'on' : ''}" data-conn="${n}">
      <div class="top"><span class="times">${clock(doorDep(c))} – ${clock(doorArr(c))}</span><span class="dur">${fmtDur(dur(c))}</span></div>
      <div class="meta">${c.changes === 0 ? 'Direct' : `${c.changes} change${c.changes > 1 ? 's' : ''}`}${tags}<span class="price">${priceLabel(c)}</span></div>
      <div class="chain">${[c.first && `<span class="dw">${doorIcon(c.first)}${Door.minutes(c.first)}</span>`, ...rides.map(x => lineTag(LINES[x.line], 'sm', true)), c.last && `<span class="dw">${doorIcon(c.last)}${Door.minutes(c.last)}</span>`].filter(Boolean).join('<span class="sep">›</span>')}</div>${rackNote(c)}</li>`;
  }).join('');
  const none = PLAN.noRacks ? 'No connection has surf racks all the way. Each one below says which trains don\'t.' : PLAN.onlyICE ? 'You can\'t get there without an ICE right now. These are the ones that go.'
    : PLAN.noICE ? 'No ICE connection in the next hours. These are the other trains.' : '';

  out.innerHTML = `${planOptions()}${doorNote()}${none ? `<p class="pnote">${none}</p>` : ''}<div class="pcols">
    <div class="card"><h3>Connections <small>${esc(endName(state.pFrom))} → ${esc(endName(state.pTo))}${state.pArr ? ` · arrive by ${clock(T)}` : ''}${stepFree ? ` · ${Access.ICON}step-free` : ''}</small></h3>
      <ul class="conns">${rows(false)}</ul>
      <div class="conn-more"><button data-shift="earlier">Earlier</button><button data-shift="later">Later</button></div>
      ${RESULTS.some(isAlt) ? `<h3 class="other-ways">Other ways <small>another line, up to 15 minutes longer</small></h3><ul class="conns">${rows(true)}</ul>` : ''}</div>
    <div>
      <div class="card"><h3>${clock(doorDep(j))} – ${clock(doorArr(j))} <small>${fmtDur(dur(j))} · ${j.changes === 0 ? 'direct' : `${j.changes} change${j.changes > 1 ? 's' : ''}`}</small></h3>
        <div class="legs">${j.first ? doorLeg(j.first, j) : ''}${legsHTML(j)}${j.last ? doorLeg(j.last, j) : ''}</div>
        <div class="buy-bar"><div><b>${priceLabel(j)}</b><small>${FARES.quote(j, DEFAULT_FARE()).parts.map(p => `${esc(p.label)} · ${esc(p.detail)}`).join(' + ')}</small></div>
          <button class="share-btn" data-share>${waveIcon('ios_share', 18)}<span>Share</span></button><button class="buy-btn" data-buy>Buy ticket</button></div>${(t => t ? `<div class="mtn-tip">${SKI().svg}<p>${mountainTipHTML(t)}</p><button class="link-btn" data-buy-pass="mountain" data-period="day">Get Mountain Day</button></div>` : '')(mountainTip(j, todayISO()))}</div>
      <div class="card map" style="margin-top:24px"><h3>Map</h3><div id="map" class="leaflet-host"></div></div>
      ${window.Heritage ? Heritage.tripHTML(endStation(state.pFrom), endStation(state.pTo)) : ''}
    </div></div>`;
  Trains.settle(out);
  drawJourneyMap(j);
}

function legsHTML(j) {
  return j.legs.map((x, n) => {
    const prev = j.legs[n - 1], next = j.legs[n + 1];
    if (x.walk) {
      const wait = next ? next.dep - x.arr : 0;
      return `<div class="xfer"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="13" cy="4" r="2"/><path d="m9 20 3-7 3 3v4M7 12l3-4 4 1 3 3"/></svg>
        <span>Walk <b>${fmtMin(x.w)}</b> from ${esc(stName(x.from))} to <b>${esc(stName(x.to))}</b>${wait >= 120 ? ` · ${fmtMin(wait)} wait` : ''}</span></div>`;
    }
    const L = LINES[x.line], d = L.dirs[x.dir], mid = d.slice(x.i + 1, x.j);
    const pre = prev && !prev.walk ? `<div class="xfer"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3l4 4-4 4M3 7h18M7 21l-4-4 4-4M21 17H3"/></svg>
      <span>Change at <b>${esc(stName(x.from))}</b> · ${fmtMin(x.dep - prev.arr)}</span></div>` : '';
    const stopRow = (t, k, pl) => `<li class="stop term"><div class="t">${clock(t)}</div><div class="rail"></div>
      <div class="n"><span class="nm ${named(k) ? '' : 'unnamed'}">${esc(stName(k))}</span>${pl ? `<span class="plat sm" title="Platform">Pl. ${pl}</span>` : ''}${typeof Access !== 'undefined' ? Access.stopNote(k, pl) : ''}</div></li>`;
    // where the train comes from before you board, and where it goes on to: nice to know, not part of the trip
    const beyond = (t, l) => l.length ? `<details class="beyond"><summary>${t}</summary><ul class="mids">${l.map(s => `<li><span>${clock(s.t)}</span>${esc(stName(s.k))}</li>`).join('')}</ul></details>` : '';
    const before = d.slice(0, x.i).filter(s => named(s.k)).map(s => ({ k: s.k, t: x.dep - (d[x.i].dep - s.dep) })), after = d.slice(x.j + 1).filter(s => named(s.k)).map(s => ({ k: s.k, t: x.dep + (s.arr - d[x.i].dep) }));
    return `${pre}${beyond('Earlier stops', before)}<ol class="stops" style="--c:${L.color}">
      ${stopRow(x.dep, x.from, d[x.i].pl)}
      <li class="stop via"><div class="t"></div><div class="rail"></div><div class="n">
        <div class="legline" data-line="${L.i}" title="Open line">${lineTag(L)}<b>${esc(L.title)}</b><span class="dwell">→ ${esc(stName(d[d.length - 1].k))}</span></div>
        ${mid.length ? `<details><summary>${mid.length} stop${mid.length > 1 ? 's' : ''} · ${fmtDur(x.arr - x.dep)}</summary>
          <ul class="mids">${mid.map(s => `<li><span>${clock(x.t0 + s.arr)}</span>${esc(stName(s.k))}</li>`).join('')}</ul></details>`
          : `<details><summary>no stops · ${fmtDur(x.arr - x.dep)}</summary></details>`}
      </div></li>
      ${stopRow(x.arr, x.to, d[x.j].pl)}</ol>${beyond('Later stops', after)}
      <div class="legtrain">${Trains.tipHTML(x, j.legs.slice(n + 1).find(y => !y.walk), Access.wanted() ? 'w' : '', !j.legs.slice(0, n).some(y => !y.walk))}</div>`;
  }).join('');
}

function drawJourneyMap(j) {
  const map = baseMap();
  if (!map) return;
  const LF = window.L, pts = [];
  for (const O of LINES) LF.polyline(trackPath(O.dirs[0].map(s => s.k)), { color: O.color, weight: 2, opacity: 0.25, interactive: false }).addTo(map);
  const ends = [];
  j.legs.forEach(x => {
    if (x.walk) {
      const seg = [ll(x.from), ll(x.to)];
      LF.polyline(seg, { color: '#1d2433', weight: 4, dashArray: '1 8', lineCap: 'round' }).bindTooltip(`Walk ${fmtMin(x.w)}`, { sticky: true }).addTo(map);
      pts.push(...seg);
      return;
    }
    const L = LINES[x.line], seg = L.dirs[x.dir].slice(x.i, x.j + 1);
    const path = trackPath(seg.map(s => s.k));
    LF.polyline(path, { color: mapCasing(), weight: 11, opacity: 0.9 }).addTo(map);
    LF.polyline(path, { color: L.color, weight: 6 }).bindTooltip(lineTip(L), { sticky: true }).addTo(map);
    seg.slice(1, -1).forEach(s => LF.circleMarker(ll(s.k), { radius: 3.5, color: L.color, weight: 2, fillColor: '#fff', fillOpacity: 1 })
      .bindTooltip(`${clock(x.t0 + s.arr)} ${esc(stName(s.k))}`, { direction: 'right', offset: [6, 0], className: 'stn-tip' }).addTo(map));
    ends.push([x.from, clock(x.dep)], [x.to, clock(x.arr)]);
    pts.push(...path);
  });
  const first = j.legs[0].from, last = j.legs[j.legs.length - 1].to;
  for (const [k, t] of ends) {
    const term = k === first || k === last;
    LF.circleMarker(ll(k), { radius: term ? 8 : 6, color: '#1d2433', weight: 3, fillColor: '#fff', fillOpacity: 1 })
      .bindTooltip(`${t} ${esc(stName(k))}`, { permanent: term, direction: 'right', offset: [9, 0], className: term ? 'stn-tip term' : 'stn-tip' }).addTo(map);
  }
  for (const l of [j.first, j.last]) if (l) {
    pts.push(endLL(l.place));
    LF.circleMarker(endLL(l.place), { radius: 8, color: '#fff', weight: 3, fillColor: '#C97B2A', fillOpacity: 1 }).bindTooltip(esc(endName(l.place)), { permanent: true, direction: 'right', offset: [9, 0], className: 'stn-tip term' }).addTo(map);
    Door.path(l).then(p => { if (MAP === map) LF.polyline(p, { color: '#1d2433', weight: 4, dashArray: '1 8', lineCap: 'round' }).bindTooltip(`${Door.label(l)} ${Door.minutes(l)} min`, { sticky: true }).addTo(map); });
  }
  map.fitBounds(LF.latLngBounds(pts), { padding: [36, 36] });
}

// station pickers: type to search, arrows + Enter to choose
// Planning a trip, a place or an address does as well (door.js): those hits carry a token. Addresses are looked up online, when what's
// typed looks like one or nothing here has that name
let LOOK = null, MINE_SET = null; // MINE_SET: the next place picked in that field becomes home or work
const MINE_T = { home: ['Home', 'Add home', 'Type your home address, then pick it from the list.'], work: ['Work', 'Add work', 'Type your work address, then pick it from the list.'] };
const TRIP_FIELDS = ['pFrom', 'pTo'];
function openSug(input) {
  const box = $('#' + input.id + 'Sug'), trip = TRIP_FIELDS.includes(input.id), q = input.value.trim();
  loadPlaces().then(() => { if (!box._full) { box._full = true; if (document.activeElement === input && input.value.trim()) openSug(input); } });
  if (trip && !q) {
    const my = Door.mine();
    if (MINE_SET && MINE_SET.input === input.id) return showSug(box, [], true, MINE_T[MINE_SET.id][2]);
    const hits = [{ locate: true, name: 'My location', icon: 'my_location' }, ...['home', 'work'].map(id => my[id] ? { token: my[id], name: MINE_T[id][0], sub: endName(my[id]), icon: id } : { mine: id, name: MINE_T[id][1], sub: '', icon: id }),
      ...(my.home || my.work ? [{ edit: true, name: 'Change home or work', sub: '', icon: 'settings' }] : [])];
    return showSug(box, hits, true);
  }
  let hits = suggest(q, 8, state.pFrom !== null && endOK(state.pFrom) ? endLL(state.pFrom) : null).map(h => ({ ...h, token: trip && h.lat ? makePlace(h.place, h.lat, h.lon) : h.k }));
  let note = '';
  if (trip && q.length >= 4) {
    const street = Door.looksLikeAddress(q);
    if (LOOK && LOOK.q === q) {
      const l = (LOOK.list || []).map(x => { const c = closest(x.lat, x.lon); return { address: x.name, sub: x.sub, k: c.k, km: c.km, name: stName(c.k), lines: linesAt(c.k), token: makePlace(x.name, x.lat, x.lon) }; });
      hits = street ? [...l, ...hits] : [...hits, ...l];
      note = LOOK.busy ? 'Looking up addresses…' : LOOK.off ? 'Addresses can\'t be looked up right now. Try a station or a place.' : '';
    } else {
      clearTimeout(openSug.T); LOOK = null;
      if (street || !hits.length || !find(plain(q)).length) { LOOK = { q, busy: true }; note = 'Looking up addresses…'; openSug.T = setTimeout(() => lookUp(input, q), 450); }
      else hits.push({ look: true, name: 'Search street addresses' });
    }
  }
  showSug(box, hits, !!q, note);
}
async function lookUp(input, q) {
  LOOK = { q, busy: true };
  let f; try { f = { q, list: await Door.addresses(q, state.pFrom !== null && endOK(state.pFrom) ? endLL(state.pFrom) : null) }; } catch (e) { f = { q, off: true }; }
  if (input.value.trim() !== q) return;
  LOOK = f;
  if (document.activeElement === input) openSug(input);
}
function showSug(box, hits, open, note = '') {
  box._hits = hits; box._hi = 0;
  const words = h => h.locate || h.look ? `<b>${esc(h.name)}</b>` : h.icon ? `<b>${esc(h.name)}</b> <small translate="no">${esc(h.sub)}</small>`
    : h.address || h.place ? `${esc(h.address || h.place)} <small>${[h.sub || h.city ? `<span>${esc(h.sub || h.city)}</span>` : '', `<span>${Door.howFar(h)}</span> <span>${esc(h.name)}</span>`].filter(Boolean).map(x => '· ' + x).join(' ')}</small>`
    : `${esc(h.name)}${h.near ? ` <small>· ${esc(h.near)}</small>` : ''}`;
  box.innerHTML = (hits.length ? hits.map((h, n) => `<div data-pick="${n}" class="${n === 0 ? 'hi' : ''}"><span>${h.icon ? waveIcon(h.icon, 18) : ''}${words(h)}</span>
      <span class="bx">${(h.lines || []).slice(0, 5).map(L => badgeHTML(L, 'sm')).join('')}</span></div>`).join('')
    : note ? '' : `<div class="none">${box.id === 'bStSug' ? 'No station matches' : 'Nothing by that name'}</div>`) + (note ? `<div class="none" role="status">${note}</div>` : '');
  box.classList.toggle('open', open);
}
const PICKERS = ['pFrom', 'pTo', 'bSt'];
function pick(input, n) {
  const box = $('#' + input.id + 'Sug'), h = box._hits && box._hits[n];
  if (!h) return;
  if (h.look) return lookUp(input, input.value.trim()), openSug(input);
  if (h.edit) return showSug(box, ['home', 'work'].map(id => ({ mine: id, name: id === 'home' ? 'Change home' : 'Change work', sub: Door.mine()[id] ? endName(Door.mine()[id]) : '', icon: id })), true);
  if (h.mine) { MINE_SET = { id: h.mine, input: input.id }; input.value = ''; return openSug(input); }
  if (h.locate) { showSug(box, box._hits, true, 'Finding you…'); return Door.locate().then(t => chosen(input, box, t, 'My location'), e => showSug(box, box._hits, true, Door.WHERE_NOT[e.message] || Door.WHERE_NOT.off)); }
  chosen(input, box, h.token, h.icon || isPlace(h.token) ? endName(h.token) : h.name);
}
function chosen(input, box, t, name) {
  box.classList.remove('open');
  if (MINE_SET && MINE_SET.input === input.id) { Door.setMine(MINE_SET.id, t); MINE_SET = null; }
  input.value = name;
  if (input.id === 'bSt') { go({ board: '', st: t }); return; }
  if (input.id === 'pFrom') state.pFrom = t; else state.pTo = t;
  state.pSel = null;
  if (state.view === 'plan') { planHash(); redoDoor(); renderResults(); }
  else if (state.pFrom !== null && state.pTo !== null) { go({ plan: '', from: state.pFrom, to: state.pTo, t: state.pT, arr: state.pArr ? 1 : null }); return; }
  if (input.id === 'pFrom' && state.pTo === null) $('#pTo').focus();
}
function redoDoor() {
  const old = $('#doorOpts'), html = doorOptions();
  if (old) old.outerHTML = html; else if (html) document.querySelector('.assume').insertAdjacentHTML('beforebegin', html);
}
document.addEventListener('keydown', e => {
  const input = e.target;
  if (!PICKERS.includes(input.id)) return;
  const box = $('#' + input.id + 'Sug');
  if (!box.classList.contains('open') || !box._hits || !box._hits.length) return;
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault();
    box._hi = (box._hi + (e.key === 'ArrowDown' ? 1 : -1) + box._hits.length) % box._hits.length;
    box.querySelectorAll('[data-pick]').forEach((d, n) => d.classList.toggle('hi', n === box._hi));
  } else if (e.key === 'Enter') { e.preventDefault(); pick(input, box._hi); }
  else if (e.key === 'Escape') box.classList.remove('open');
});
document.addEventListener('mousedown', e => {
  const d = e.target.closest('[data-pick]'); if (!d) return;
  e.preventDefault();
  pick(d.closest('.pfield').querySelector('input'), +d.dataset.pick);
});
document.addEventListener('focusin', e => { if (TRIP_FIELDS.includes(e.target.id)) { loadPlaces(); if (!e.target.value.trim()) openSug(e.target); } });
document.addEventListener('focusout', e => {
  if (PICKERS.includes(e.target.id)) { $('#' + e.target.id + 'Sug').classList.remove('open'); MINE_SET = null; }
});

// ---------- events ----------
document.addEventListener('click', e => {
  const t = e.target;
  if (t.closest('#back')) { go({ network: 1 }); return; }
  if (t.closest('[data-netmap]')) { go({ network: 1, map: 1 }); return; }
  if (t.closest('[data-go-plan]')) {
    if (state.pFrom === null) { $('#pFrom').focus(); return; }
    if (state.pTo === null) { $('#pTo').focus(); return; }
    go({ plan: '', from: state.pFrom, to: state.pTo, t: state.pT, arr: state.pArr ? 1 : null }); return;
  }
  const when = t.closest('[data-when]');
  if (when) {
    state.pArr = when.dataset.when === 'arr'; state.pSel = null;
    for (const b of document.querySelectorAll('[data-when]')) { const on = b === when; b.classList.toggle('on', on); b.setAttribute('aria-checked', String(on)); }
    $('#pTime').setAttribute('aria-label', state.pArr ? 'Arrival time' : 'Departure time');
    if (state.view === 'plan') { planHash(); renderResults(); }
    return;
  }
  const way = t.closest('[data-way]');
  if (way) { Door.toggle(way.dataset.end, way.dataset.way); state.pSel = null; redoDoor(); renderResults(); const b = document.querySelector(`[data-way="${way.dataset.way}"][data-end="${way.dataset.end}"]`); if (b) b.focus(); return; }
  const po = t.closest('[data-popt]');
  if (po) { const C = chooser(), id = po.dataset.popt, half = po.dataset.half;
    if (id === 'surf') localStorage.setItem(C.SURF_KEY, C.withBoard() ? '0' : '1');
    if (id === 'ski') localStorage.setItem(C.SKI_KEY, C.withSki() ? '0' : '1');
    if (id === 'ice') localStorage.setItem(C.ICE_KEY, localStorage.getItem(C.ICE_KEY) === half ? '0' : half);
    state.pSel = null; renderResults(); const b = document.querySelector(`[data-popt="${id}"]${half ? `[data-half="${half}"]` : ''}`); if (b) b.focus(); return; }
  const sh = t.closest('[data-share]');
  if (sh) { const j = RESULTS[state.pSel]; if (j) Saved.share(j, todayISO()).then(r => { const l = sh.querySelector('span'); if (r === 'copied') l.textContent = 'Link copied'; if (r === 'failed') l.textContent = 'Not available'; setTimeout(() => { l.textContent = 'Share'; }, 2500); }); return; }
  const conn = t.closest('[data-conn]'); if (conn) { state.pSel = +conn.dataset.conn; renderResults(); return; }
  const shift = t.closest('[data-shift]');
  if (shift) {
    const later = shift.dataset.shift === 'later', now = hm2s(state.pT);
    const T = state.pArr ? (later ? now + 3600 : RESULTS.length ? doorArr(RESULTS[0]) - 60 : now - 3600)
      : later && RESULTS.length ? doorDep(RESULTS[RESULTS.length - 1]) + 60 : now - 3600;
    state.pT = clock24(Math.max(0, T)); state.pSel = null;
    $('#pTime').value = state.pT; planHash(); renderResults(); return;
  }
  const th = t.closest('[data-trip-hub]'); if (th) { state.tripHub = th.dataset.tripHub || null; renderTrips(); return; }
  const ht = t.closest('[data-home-tab]'); if (ht) { state.homeTab = ht.dataset.homeTab; renderHome(); return; }
  if (t.closest('#pSwap')) { [state.pFrom, state.pTo] = [state.pTo, state.pFrom]; if (state.view === 'plan') { planHash(); renderPlanner(); } else renderHome(); return; }
  const pf = t.closest('[data-pfrom]'); if (pf) { go({ plan: '', from: pf.dataset.pfrom, to: state.pTo, t: state.pT, arr: state.pArr ? 1 : null }); return; }
  const pt = t.closest('[data-pto]'); if (pt) { go({ plan: '', from: state.pFrom, to: pt.dataset.pto, t: state.pT, arr: state.pArr ? 1 : null }); return; }
  const chip = t.closest('[data-g]'); if (chip) { state.group = chip.dataset.g; renderChips(); renderList(); return; }
  const dirB = t.closest('[data-dir]'); if (dirB) { go({ line: state.line, dir: dirB.dataset.dir, st: state.station }); return; }
  const st = t.closest('[data-st]'); if (st) { go({ station: st.dataset.st }); return; }
  const ln = t.closest('[data-line]'); if (ln) { go({ line: ln.dataset.line, dir: 0 }); return; }
});
document.addEventListener('input', e => {
  if (e.target.id === 'q') { state.q = e.target.value; renderList(); }
  if (e.target.id === 'ttFirst' && e.target.value) { state.ttFrom = e.target.value; refreshTT(); }
  if (e.target.id === 'ttTrips') { state.trips = +e.target.value || 6; refreshTT(); }
  // journey planner
  const id = e.target.id, v = e.target.value;
  if (PICKERS.includes(id)) { openSug(e.target); return; }
  if (id === 'pTime' && v) { state.pT = v; state.pSel = null; if (state.view === 'plan') { planHash(); renderResults(); } }
  if (id === 'pWalk') { Door.set({ max: +v }); state.pSel = null; renderResults(); }
  if (id === 'pStepFree') { Access.setWanted(e.target.checked); state.pSel = null; planHash(); renderResults(); }
  if (['sFirst', 'sLast', 'sChange'].includes(id)) {
    if (id === 'sFirst' && v) state.first = v;
    if (id === 'sLast' && v) state.last = v;
    if (id === 'sChange') state.change = Math.max(0, v === '' ? SCHED_DEFAULTS.change : +v);
    saveSched(); renderResults();
  }
});
function refreshTT() {
  const L = LINES[state.line]; if (!L) return;
  const dir = L.dirs[Math.min(state.dir, L.dirs.length - 1)];
  const tbl = document.querySelector('.tt-wrap');
  const tmp = document.createElement('div'); tmp.innerHTML = timetableHTML(L, dir);
  tbl.replaceWith(tmp.querySelector('.tt-wrap'));
}
document.addEventListener('submit', e => {
  const f = e.target.closest('[data-rename]'); if (!f) return;
  e.preventDefault();
  setName(f.dataset.rename, f.nm.value);
  renderList(); renderMain();
});
window.addEventListener('resize', () => {
  if (MAP) MAP.invalidateSize();
  else if (state.view === 'network' && document.getElementById('map')?.offsetParent) renderMain();
});
window.addEventListener('hashchange', () => {
  readHash();
  const update = () => { renderList(); renderMain(); };
  window.pageTransition ? pageTransition(update) : update(); // motion.js: morphs between pages where the browser can
});

$('#saveInfo').innerHTML = `Network state <b>${esc(DATA.saved.slice(0, 10))}</b>`;
$('#saveInfo').title = `Built from ${DATA.save}, saved ${DATA.saved}`;
// phones: More in the bottom tab bar opens a sheet with the other pages; a tap on a link or outside closes it
{
  const sheet = $('#tabSheet'), btn = document.querySelector('.tabbar [data-tab="more"]');
  const setSheet = open => { sheet.classList.toggle('open', open); sheet.setAttribute('aria-hidden', String(!open)); btn.setAttribute('aria-expanded', String(open)); };
  btn.addEventListener('click', () => setSheet(!sheet.classList.contains('open')));
  sheet.addEventListener('click', e => { if (e.target === sheet || e.target.closest('a')) setSheet(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setSheet(false); });
}
// header drop-downs (More, language & units): one open at a time, closed by a click elsewhere or Escape
function closeDrops(except) {
  for (const d of document.querySelectorAll('header .drop.open')) if (d !== except) { d.classList.remove('open'); d.querySelector('.drop-btn').setAttribute('aria-expanded', 'false'); }
}
for (const d of document.querySelectorAll('header .drop')) {
  d.querySelector('.drop-btn').addEventListener('click', e => {
    e.stopPropagation(); closeDrops(d);
    const open = d.classList.toggle('open'); e.currentTarget.setAttribute('aria-expanded', String(open));
  });
}
document.addEventListener('click', e => { if (!e.target.closest('header .drop .menu') || e.target.closest('a')) closeDrops(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeDrops(); });
for (const b of document.querySelectorAll('[data-units]')) {
  b.classList.toggle('on', (b.dataset.units === 'us') === US);
  b.addEventListener('click', () => { if ((b.dataset.units === 'us') !== US) setUnits(b.dataset.units); });
}
// golden hour: the home page sky follows the time of day in California
function setSky() {
  const h = +new Intl.DateTimeFormat('en-US', { hour: 'numeric', hourCycle: 'h23', timeZone: 'America/Los_Angeles' }).format(new Date());
  document.documentElement.dataset.sky = h < 5 ? 'night' : h < 8 ? 'dawn' : h < 16 ? 'day' : h < 19 ? 'golden' : h < 21 ? 'dusk' : 'night';
}
setSky(); setInterval(setSky, 10 * 60 * 1000);
{ const b = document.querySelector('header .brand-name'); if (b) b.insertAdjacentHTML('beforeend', `<span class="brand-palms" aria-hidden="true">${palmSVG({ sun: false, id: 'brand' })}</span>`); }
readHash(); renderChips(); renderList(); renderMain(); updateTicketNav();
