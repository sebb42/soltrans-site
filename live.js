// Live trains: where every train is right now, from the fictional timetable, drawn along the real tracks.
// A train on trip i of a route left its first stop at first + i·every (+ its delay, if its line has one today),
// then follows the in-game run and dwell times. Uses PLANNER, LINES, sched, hop, ll, nowSecs, serviceStatus …
// from app.js / pages.js, all defined before anything here runs.

// delay of trip i on a line today, in seconds (same rule the departure boards use)
function tripDelay(line, i) {
  const iss = serviceStatus().issues.get(line);
  return iss && iss.delay && i % 3 === 0 ? iss.delay * 60 : 0;
}

// point at fraction f (0..1) along a polyline; cumulative lengths are cached per path
const PATH_LEN = new WeakMap();
function along(path, f) {
  if (path.length < 2) return path[0];
  let cum = PATH_LEN.get(path);
  if (!cum) {
    cum = [0];
    const k = Math.cos(path[0][0] * Math.PI / 180);
    for (let n = 1; n < path.length; n++) {
      const dy = path[n][0] - path[n - 1][0], dx = (path[n][1] - path[n - 1][1]) * k;
      cum.push(cum[n - 1] + Math.hypot(dx, dy));
    }
    PATH_LEN.set(path, cum);
  }
  const target = f * cum[cum.length - 1];
  let n = 1;
  while (n < cum.length - 1 && cum[n] < target) n++;
  const seg = cum[n] - cum[n - 1] || 1, t = (target - cum[n - 1]) / seg;
  return [path[n - 1][0] + (path[n][0] - path[n - 1][0]) * t, path[n - 1][1] + (path[n][1] - path[n - 1][1]) * t];
}

// every train running at time `now` (seconds since midnight). lines: optional Set of line indices
function liveTrains(now, lines = null) {
  const S0 = sched(), out = [];
  PLANNER.routes.forEach((r, ri) => {
    if (lines && !lines.has(r.line)) return;
    const S = S0.line(r.line);
    const n = r.stops.length, dur = r.arr[n - 1];
    const iMin = Math.max(0, Math.ceil((now - dur - 900 - S.first) / S.every));
    const iMax = Math.floor((now - S.first) / S.every);
    for (let i = iMin; i <= iMax; i++) {
      const t0 = S.first + i * S.every;
      if (t0 > S.last) break;
      const delay = tripDelay(r.line, i), t = now - t0 - delay;
      if (t < 0 || t >= dur) continue;
      let j = 0;
      while (j < n - 1 && r.arr[j + 1] <= t) j++;
      if (j >= n - 1) continue;
      const at = t < r.dep[j];
      let pos;
      if (at) pos = ll(r.stops[j]);
      else {
        const f = (t - r.dep[j]) / Math.max(1, r.arr[j + 1] - r.dep[j]);
        pos = along(hop(r.stops[j], r.stops[j + 1]), f * f * (3 - 2 * f)); // ease out of and into stations
      }
      out.push({ key: `${ri}:${i}`, ri, i, line: r.line, dir: r.dir, j, at, pos, t0: t0 + delay, delay });
    }
  });
  return out;
}

function trainPopup(tr) {
  const L = LINES[tr.line], d = L.dirs[tr.dir], r = PLANNER.routes[tr.ri];
  const dest = d[d.length - 1].k;
  const stop = tr.at ? tr.j : tr.j + 1, s = d[stop];
  const when = tr.at ? tr.t0 + r.dep[stop] : tr.t0 + r.arr[stop];
  const late = tr.delay ? `<span class="pill minor">+${Math.round(tr.delay / 60)} min</span>` : '<span class="pill good">On time</span>';
  return `<div class="train-pop">
    <div class="tp-head">${lineTag(L)}<b>to ${esc(stName(dest))}</b></div>
    <div class="tp-row"><span>${tr.at ? 'At' : 'Next'}</span><a href="#station=${s.k}">${esc(stName(s.k))}</a>${s.pl ? `<span class="plat sm">Pl. ${s.pl}</span>` : ''}</div>
    <div class="tp-row"><span>${tr.at ? 'Leaves' : 'Arrives'}</span><b>${clock(when)}</b>${late}</div>
    <a class="tp-link" href="#line=${L.i}&dir=${tr.dir}">Open the ${esc(L.badge)} →</a></div>`;
}

// add moving trains to a Leaflet map. opts.lines: Set of line indices (default all), opts.big: larger dots,
// opts.onCount(n): called with the number of trains after every update
function attachLive(map, opts = {}) {
  const LF = window.L;
  if (!LF || !map) return;
  const renderer = LF.canvas({ padding: 0.3 });
  const markers = new Map();
  const radius = () => (opts.big ? 7 : 3.5) + Math.max(0, map.getZoom() - 11) * 0.8;
  function tick() {
    const list = liveTrains(nowSecs(), opts.lines || null), seen = new Set();
    for (const tr of list) {
      seen.add(tr.key);
      let m = markers.get(tr.key);
      if (!m) {
        const L = LINES[tr.line];
        m = LF.circleMarker(tr.pos, { renderer, radius: radius(), color: '#fff', weight: 2, fillColor: L.color, fillOpacity: 1, bubblingMouseEvents: false })
          .bindPopup('', { className: 'train-popup', autoPan: false, closeButton: false, offset: [0, -4] })
          .on('click', () => { m.setPopupContent(trainPopup(m._tr)); })
          .addTo(map);
        markers.set(tr.key, m);
      } else m.setLatLng(tr.pos);
      m._tr = tr;
      if (m.isPopupOpen()) m.setPopupContent(trainPopup(tr));
    }
    for (const [k, m] of markers) if (!seen.has(k)) { m.remove(); markers.delete(k); }
    if (opts.onCount) opts.onCount(markers.size);
  }
  map.on('zoomend', () => markers.forEach(m => m.setRadius(radius())));
  tick();
  const iv = setInterval(tick, 1000);
  map.on('unload', () => clearInterval(iv));
}
const liveBadge = id => `<span class="live-badge" id="${id}"><i></i><span>Live</span></span>`;
function liveCount(id) {
  return n => { const el = document.getElementById(id); if (el) el.lastElementChild.textContent = n ? `${n} train${n === 1 ? '' : 's'} running` : 'No trains running right now'; };
}
