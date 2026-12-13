// SolTrans website UI: routing, network view, line pages, journey planner page, events.
// Shared data and helpers come from core.js.

function readHash() {
  const p = new URLSearchParams(location.hash.slice(1));
  const ok = k => k !== null && ST[k] ? k : null;
  state.map = p.has('map');
  state.view = p.has('plan') ? 'plan' : p.has('board') ? 'board' : p.has('fares') ? 'fares' : p.has('updates') ? 'updates' : p.has('about') ? 'about'
    : p.has('wallet') || p.has('tickets') ? 'wallet' : p.has('station') || p.has('st') ? 'station' : p.has('network') || p.has('line') ? 'network' : 'home';
  if (state.view === 'board') { state.board = ok(p.get('st')); return; }
  if (state.view === 'station') { state.stationPage = ok(p.get('station') ?? p.get('st')); state.line = null; return; }
  if (state.view !== 'network' && state.view !== 'plan') { state.line = null; state.station = null; return; }
  if (state.view === 'plan') {
    state.pFrom = ok(p.get('from')); state.pTo = ok(p.get('to'));
    if (p.get('t')) state.pT = p.get('t');
    state.pSel = 0;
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
      ${badgeHTML(L)}<div><div class="row-title">${esc(L.title)}</div><div class="row-sub">${esc(endpoints(L))}</div></div></div>`).join('');
  }
  const net = `<div class="net-row" data-netmap><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2Z"/><path d="M9 4v14M15 6v14"/></svg><div>Network map<small>All ${LINES.length} lines and live trains</small></div></div>`;
  $('#list').innerHTML = (q ? '' : net) + (html || '<div class="empty">No lines match.</div>');
}

// ---------- render: main ----------
function setMain(html) {
  const m = $('#main');
  m.innerHTML = html + footerHTML();
  m.scrollTop = 0;
}
function renderMain() {
  for (const v of ['plan', 'board', 'network', 'fares', 'updates', 'about', 'wallet']) $('#nav-' + v).classList.toggle('on', state.view === v);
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
      <a class="line-status ${iss ? iss.level : 'good'}" href="#updates"><span class="pill ${iss ? iss.level : 'good'}">${LEVEL[iss ? iss.level : 'good']}</span>${iss ? esc(iss.msg) : 'Running to timetable.'}</a>
      ${HISTORY[FARES.opOf(L)] ? `<div class="history"><b>The line that ran here before.</b> ${HISTORY[FARES.opOf(L)]}</div>` : ''}</div>
      <div class="brand-marks">${g.op === 'TLA' ? '<img class="tla-mark" src="logos/tla.png" alt="TLA">' : ''}${groupMark(g, 64)}</div></div>
    <div class="stats">
      <div class="stat"><div class="k">Stops</div><div class="v">${dir.length}</div></div>
      <div class="stat"><div class="k">Journey time</div><div class="v">${fmtDur(last.arr)}</div></div>
      <div class="stat"><div class="k">Distance (straight-line)</div><div class="v">${km.toFixed(1)} km</div></div>
      <div class="stat"><div class="k">Avg. speed</div><div class="v">${Math.round(speed)} km/h</div></div>
      <div class="stat"><div class="k">Round trip</div><div class="v">${fmtDur(roundTrip(L))}</div></div>
    </div>`;
  if (L.dirs.length > 1) {
    html += `<div class="seg">${L.dirs.map((d, j) =>
      `<button class="${j === state.dir ? 'on' : ''}" data-dir="${j}">→ ${esc(stName(d[d.length - 1].k))}</button>`).join('')}</div>`;
  }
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
      ${others.length ? `<div class="x">${others.slice(0, 10).map(o => `<span data-line="${o.i}" title="${esc(o.raw)}">${badgeHTML(o, 'sm')}</span>`).join('')}${others.length > 10 ? `<span class="dwell">+${others.length - 10}</span>` : ''}</div>` : ''}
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
    LF.polyline(pts, { color: '#fff', weight: 11, opacity: 0.9 }).addTo(map);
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
  history.replaceState(null, '', '#' + p.toString());
}

function renderPlanner() {
  const field = stationPicker;
  setMain(`<div class="page-head"><h1>Journey planner</h1><p>Every connection, every change, every platform, on one ticket.</p></div>
    <div class="card">
      <div class="pform">
        ${field('pFrom', 'From', state.pFrom, 'Station')}
        <button class="swap" id="pSwap" title="Swap from and to" aria-label="Swap from and to">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4v16M3 8l4-4 4 4M17 20V4M13 16l4 4 4-4"/></svg></button>
        ${field('pTo', 'To', state.pTo, 'Station')}
        <label class="pfield">Departure<input id="pTime" type="time" value="${state.pT}"></label>
      </div>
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

function renderResults() {
  const out = $('#planOut');
  if (!out) return;
  if (state.pFrom === null || state.pTo === null) {
    out.innerHTML = `<div class="card" style="margin-top:24px"><div class="phint">Choose where you're travelling from and to.
      You can also pick stations from any station panel with <b>Journey from here</b> / <b>to here</b>.</div></div>`;
    drawMap(null, null);
    return;
  }
  const from = placeKeys(state.pFrom), to = placeKeys(state.pTo);
  if (from.some(k => to.includes(k))) {
    out.innerHTML = `<div class="card" style="margin-top:24px"><div class="phint">From and To are the same station.</div></div>`;
    if (MAP) { MAP.remove(); MAP = null; }
    return;
  }
  const S = sched();
  let T = hm2s(state.pT);
  if (S.last >= 86400 && T < S.first && T + 86400 <= S.last) T += 86400; // after midnight, still in service
  RESULTS = PLANNER.plan(from, to, T, S).slice(0, 6);
  remember('trips', { from: state.pFrom, to: state.pTo });
  if (!RESULTS.length) {
    const reason = T > S.last ? `There are no departures after ${clock(S.last)}, the last departure you set.`
      : 'No connection found with up to 5 changes. These stations may be on networks that are not linked.';
    out.innerHTML = `<div class="card" style="margin-top:24px"><div class="phint">${reason}</div>
      <div class="conn-more"><button data-shift="earlier">Earlier connections</button></div></div>`;
    if (MAP) { MAP.remove(); MAP = null; }
    return;
  }
  const dur = j => j.arr - j.dep;
  const fastest = Math.min(...RESULTS.map(dur)), fewest = Math.min(...RESULTS.map(j => j.changes));
  const showFew = RESULTS.some(j => j.changes !== fewest);
  state.pSel = Math.min(state.pSel, RESULTS.length - 1);
  const j = RESULTS[state.pSel];

  const rows = RESULTS.map((c, n) => {
    const rides = c.legs.filter(x => !x.walk);
    const tags = (Math.round(dur(c) / 60) === Math.round(fastest / 60) ? '<span class="tag">Fastest</span>' : '') +
      (showFew && c.changes === fewest ? '<span class="tag few">Fewest changes</span>' : '');
    return `<li class="conn ${n === state.pSel ? 'on' : ''}" data-conn="${n}">
      <div class="top"><span class="times">${clock(c.dep)} – ${clock(c.arr)}</span><span class="dur">${fmtDur(dur(c))}</span></div>
      <div class="meta">${c.changes === 0 ? 'Direct' : `${c.changes} change${c.changes > 1 ? 's' : ''}`}${tags}<span class="price">${priceLabel(c)}</span></div>
      <div class="chain">${rides.map(x => lineTag(LINES[x.line])).join('<span class="sep">›</span>')}</div></li>`;
  }).join('');

  out.innerHTML = `<div class="pcols">
    <div class="card"><h3>Connections <small>${esc(stName(state.pFrom))} → ${esc(stName(state.pTo))}</small></h3>
      <ul class="conns">${rows}</ul>
      <div class="conn-more"><button data-shift="earlier">Earlier</button><button data-shift="later">Later</button></div></div>
    <div>
      <div class="card"><h3>${clock(j.dep)} – ${clock(j.arr)} <small>${fmtDur(dur(j))} · ${j.changes === 0 ? 'direct' : `${j.changes} change${j.changes > 1 ? 's' : ''}`}</small></h3>
        <div class="legs">${legsHTML(j)}</div>
        <div class="buy-bar"><div><b>${priceLabel(j)}</b><small>${FARES.quote(j, DEFAULT_FARE()).parts.map(p => `${esc(p.label)} · ${esc(p.detail)}`).join(' + ')}</small></div>
          <button class="buy-btn" data-buy>Buy ticket</button></div></div>
      <div class="card map" style="margin-top:24px"><h3>Map</h3><div id="map" class="leaflet-host"></div></div>
    </div></div>`;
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
      <div class="n"><span class="nm ${named(k) ? '' : 'unnamed'}">${esc(stName(k))}</span>${pl ? `<span class="plat sm" title="Platform">Pl. ${pl}</span>` : ''}</div></li>`;
    return `${pre}<ol class="stops" style="--c:${L.color}">
      ${stopRow(x.dep, x.from, d[x.i].pl)}
      <li class="stop via"><div class="t"></div><div class="rail"></div><div class="n">
        <div class="legline" data-line="${L.i}" title="Open line">${lineTag(L)}<b>${esc(L.title)}</b><span class="dwell">→ ${esc(stName(d[d.length - 1].k))}</span></div>
        ${mid.length ? `<details><summary>${mid.length} stop${mid.length > 1 ? 's' : ''} · ${fmtDur(x.arr - x.dep)}</summary>
          <ul class="mids">${mid.map(s => `<li><span>${clock(x.t0 + s.arr)}</span>${esc(stName(s.k))}</li>`).join('')}</ul></details>`
          : `<details><summary>no stops · ${fmtDur(x.arr - x.dep)}</summary></details>`}
      </div></li>
      ${stopRow(x.arr, x.to, d[x.j].pl)}</ol>`;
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
    LF.polyline(path, { color: '#fff', weight: 11, opacity: 0.9 }).addTo(map);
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
  map.fitBounds(LF.latLngBounds(pts), { padding: [36, 36] });
}

// station pickers: type to search, arrows + Enter to choose
function openSug(input) {
  const box = $('#' + input.id + 'Sug');
  const hits = suggest(input.value);
  box._hits = hits; box._hi = 0;
  box.innerHTML = hits.length ? hits.map((h, n) => `<div data-pick="${n}" class="${n === 0 ? 'hi' : ''}"><span>${esc(h.name)}</span>
      <span class="bx">${h.lines.slice(0, 5).map(L => badgeHTML(L, 'sm')).join('')}</span></div>`).join('')
    : '<div class="none">No station matches</div>';
  box.classList.toggle('open', !!input.value.trim());
}
const PICKERS = ['pFrom', 'pTo', 'bSt'];
function pick(input, n) {
  const box = $('#' + input.id + 'Sug'), h = box._hits && box._hits[n];
  box.classList.remove('open');
  if (!h) return;
  input.value = h.name;
  if (input.id === 'bSt') { go({ board: '', st: h.k }); return; }
  if (input.id === 'pFrom') state.pFrom = h.k; else state.pTo = h.k;
  state.pSel = 0;
  if (state.view === 'plan') { planHash(); renderResults(); }
  else if (state.pFrom !== null && state.pTo !== null) { go({ plan: '', from: state.pFrom, to: state.pTo, t: state.pT }); return; }
  if (input.id === 'pFrom' && state.pTo === null) $('#pTo').focus();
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
document.addEventListener('focusout', e => {
  if (PICKERS.includes(e.target.id)) $('#' + e.target.id + 'Sug').classList.remove('open');
});

// ---------- events ----------
document.addEventListener('click', e => {
  const t = e.target;
  if (t.closest('#back')) { go({ network: 1 }); return; }
  if (t.closest('[data-netmap]')) { go({ network: 1, map: 1 }); return; }
  if (t.closest('[data-go-plan]')) {
    if (state.pFrom === null) { $('#pFrom').focus(); return; }
    if (state.pTo === null) { $('#pTo').focus(); return; }
    go({ plan: '', from: state.pFrom, to: state.pTo, t: state.pT }); return;
  }
  const conn = t.closest('[data-conn]'); if (conn) { state.pSel = +conn.dataset.conn; renderResults(); return; }
  const shift = t.closest('[data-shift]');
  if (shift) {
    const T = shift.dataset.shift === 'later' && RESULTS.length ? RESULTS[RESULTS.length - 1].dep + 60 : hm2s(state.pT) - 3600;
    state.pT = clock(Math.max(0, T)); state.pSel = 0;
    $('#pTime').value = state.pT; planHash(); renderResults(); return;
  }
  const ht = t.closest('[data-home-tab]'); if (ht) { state.homeTab = ht.dataset.homeTab; renderHome(); return; }
  if (t.closest('#pSwap')) { [state.pFrom, state.pTo] = [state.pTo, state.pFrom]; if (state.view === 'plan') { planHash(); renderPlanner(); } else renderHome(); return; }
  const pf = t.closest('[data-pfrom]'); if (pf) { go({ plan: '', from: pf.dataset.pfrom, to: state.pTo, t: state.pT }); return; }
  const pt = t.closest('[data-pto]'); if (pt) { go({ plan: '', from: state.pFrom, to: pt.dataset.pto, t: state.pT }); return; }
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
  if (id === 'pTime' && v) { state.pT = v; state.pSel = 0; if (state.view === 'plan') { planHash(); renderResults(); } }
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
window.addEventListener('hashchange', () => { readHash(); renderList(); renderMain(); });

$('#saveInfo').innerHTML = `Network state <b>${esc(DATA.saved.slice(0, 10))}</b>`;
$('#saveInfo').title = `Built from ${DATA.save}, saved ${DATA.saved}`;
readHash(); renderChips(); renderList(); renderMain(); updateTicketNav();
