// SolTrans core: data model, helpers, schedule, track shapes, maps and journey planning.
// Shared by the website (app.js) and the Wave app (wave.js). No page-specific UI in here.

const DATA = window.SOLTRANS;
const ST = DATA.stations; // key -> [name|null, lat, lon]

// ---------- operators ----------
// logo: image in logos/ (round mark) · mono: fallback monogram · accent: brand colour(s) from the SolTrans docs
const SUNSET = 'linear-gradient(135deg,#f7a531,#f0663a 30%,#d63f8c 55%,#8a49d6 80%,#2f62d8)';
const GRID_LOGO = 'logos/grid.svg'; // sunset over the street grid; older options from the PDF: grid_a … grid_d.png
const GROUPS = [
  { id: 'grid',  name: 'The Grid',          op: 'TLA', short: 'Grid',      logo: GRID_LOGO,             accent: SUNSET,    test: c => /^[A-P]\d?$/.test(c) },
  { id: 'cr',    name: 'Crossrail',         op: 'TLA', short: 'Crossrail', logo: 'logos/cr.svg', accent: 'linear-gradient(90deg,#E8815F,#8B3A2A)', test: c => /^TLA X/.test(c) },
  { id: 'coast', name: 'Coastline',         op: 'TLA', short: 'Coastline', logo: 'logos/coastline.png', accent: 'linear-gradient(90deg,#00a2b1,#06355b)', test: c => /^(S|RE)\d/.test(c) },
  { id: 'tram',  name: 'Trams & Shuttles',  op: 'TLA', short: 'Trams',     logo: 'logos/tram.svg', accent: SUNSET, test: c => /^(T\d|LAX)/.test(c) },
  { id: 'alta',  name: 'Alta InterCity',    op: 'TLA', short: 'Alta',      logo: 'logos/alta.png',      accent: 'linear-gradient(90deg,#c4552e,#032a49)', test: c => /^(IC|ICE)\d/.test(c) },
  { id: 'tsd',   name: 'San Diego',         op: 'TSD', short: 'TSD',       logo: 'logos/tsd.svg', accent: '#6b3fa0', test: c => /^(TSD|VM)/.test(c) },
  { id: 'tps',   name: 'Palm Springs',      op: 'TPS', short: 'TPS',       logo: 'logos/tps.svg', accent: '#C97B2A', test: c => /^DL/.test(c) },
  { id: 'tsf',   name: 'San Francisco',     op: 'TSF', short: 'TSF',       logo: 'logos/tsf.svg', accent: '#2f7a6d', test: c => /^(TSF|BART|MUNI|VTA|OAK|\dXX)/.test(c) },
  { id: 'tsc',   name: 'Sacramento',        op: 'TSC', short: 'TSC',       logo: 'logos/tsc.svg', accent: '#7a8b2e', test: c => /^TSC/.test(c) },
  { id: 'mtn',   name: 'Utah & Nevada',     op: '',    short: 'UT/NV',     logo: 'logos/mtn.svg', accent: '#8a4b3a', test: c => /^(SLC|PC|UTA|TLV)/.test(c) },
  { id: 'other', name: 'Other',             op: '',    short: 'Other',     mono: '?',  monoBg: '#7a7166', accent: '#7a7166', test: () => true },
];
GROUPS.forEach(g => g.full = g.op ? `${g.op} · ${g.name}` : g.name);
function groupMark(g, size = 22) {
  if (g.logo) return `<img class="gmark" src="${g.logo}" width="${size}" height="${size}" alt="">`;
  return `<span class="gmark mono" style="width:${size}px;height:${size}px;font-size:${Math.round(size * .4)}px;background:${g.monoBg}">${g.mono}</span>`;
}

// natural order inside a group: S-Bahn, then RE, then IC, then ICE, then everything else by name/number
const PREFIX_ORDER = ['S', 'RE', 'IR', 'IC', 'ICE', 'X'];
function sortKey(L) {
  const c = L.code.replace(/^(TSD|TSF|TSC|TLA|SLC|TLV)\s+/, '').trim().toUpperCase();
  const m = c.match(/^([A-Z]*)\s*(\d*)\s*(.*)$/);
  const pre = m[1], num = m[2] === '' ? -1 : +m[2];
  const rank = PREFIX_ORDER.indexOf(pre);
  return [rank < 0 ? 99 : rank, pre, num, m[3]];
}
const netOrder = (a, b) => GROUPS.indexOf(a.group) - GROUPS.indexOf(b.group) || byLineOrder(a, b);
function byLineOrder(a, b) {
  const x = sortKey(a), y = sortKey(b);
  for (let i = 0; i < x.length; i++) {
    if (x[i] < y[i]) return -1;
    if (x[i] > y[i]) return 1;
  }
  return 0;
}
const ROUND = new Set(['grid', 'tram']);
// per-line settings from settings.js (prices, frequency, first/last train), keyed by line code; edited in admin.html
const LINE_SETTINGS = (window.SOLTRANS_SETTINGS || {}).lines || {};
const lineSettings = L => LINE_SETTINGS[L.code] || {};

// ---------- helpers ----------
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// your own names for stations the game auto-names (stored in this browser, keyed by position)
const NAMES = JSON.parse(localStorage.getItem('soltrans.names') || '{}');
const geoKey = k => `${ST[k][1].toFixed(4)},${ST[k][2].toFixed(4)}`;
const stName = k => NAMES[geoKey(k)] || ST[k][0] || `Unnamed (${ST[k][1].toFixed(3)}, ${ST[k][2].toFixed(3)})`;
const named = k => !!(NAMES[geoKey(k)] || ST[k][0]);
function setName(k, v) {
  v = v.trim();
  if (v && v !== ST[k][0]) NAMES[geoKey(k)] = v; else delete NAMES[geoKey(k)];
  localStorage.setItem('soltrans.names', JSON.stringify(NAMES));
}
function textOn(hex) {
  const n = parseInt(hex.slice(1), 16), r = n >> 16, g = n >> 8 & 255, b = n & 255;
  return (0.299 * r + 0.587 * g + 0.114 * b) > 165 ? '#1d2433' : '#fff';
}
function hav(a, b) {
  const R = 6371, toR = Math.PI / 180;
  const [la1, lo1] = [ST[a][1] * toR, ST[a][2] * toR], [la2, lo2] = [ST[b][1] * toR, ST[b][2] * toR];
  const h = Math.sin((la2 - la1) / 2) ** 2 + Math.cos(la1) * Math.cos(la2) * Math.sin((lo2 - lo1) / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
const fmtMin = s => `${Math.round(s / 60)} min`;
function fmtDur(s) { const m = Math.round(s / 60); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}`; }
function clock(s) { s = ((s % 86400) + 86400) % 86400; const m = Math.round(s / 60); return `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; }

// ---------- build line models ----------
const LINES = DATA.lines.map((L, i) => {
  const pipe = L.name.indexOf('|');
  let badge = pipe > 0 ? L.name.slice(0, pipe).trim() : L.code;
  if (badge.length > 7) badge = L.code;
  badge = badge.replace(/^(TSD|TSF|TSC|TLA|MUNI|BART|VTA|UTA|SLC|TLV)\s+/, '').trim() || L.code;
  const title = pipe > 0 ? L.name.slice(pipe + 1).trim() : L.name;
  const group = GROUPS.find(g => g.test(L.code, L.name));
  const dirs = splitDirections(L.stops);
  return { i, code: L.code, raw: L.name, badge, title, group, color: L.color, fg: textOn(L.color), stops: L.stops, dirs };
});

// A line in NIMBY Rails is one closed loop of stops. Split it into two directions at the turnaround.
function splitDirections(stops) {
  const n = stops.length, ids = stops.map(s => s[0]);
  const mk = s => ({ k: s[0], arr: s[1], dep: s[2], pl: s[3] });
  if (n < 2) return [stops.map(mk)];
  // termini of an out-and-back loop are visited once; everything else twice (or skipped one way)
  const count = {};
  ids.forEach(k => count[k] = (count[k] || 0) + 1);
  const singles = ids.map((k, j) => j).filter(j => count[ids[j]] === 1);
  let p = 0, q = -1;
  if (singles.length >= 2) {
    let best = -1;
    for (const a of singles) for (const b of singles) if (a < b) {
      const dist = hav(ids[a], ids[b]);
      if (dist > best) { best = dist; p = a; q = b; }
    }
  } else { // ring line or unusual loop: split at the stop farthest from the start
    q = 0;
    for (let j = 1; j < n; j++) if (hav(ids[0], ids[j]) > hav(ids[0], ids[q])) q = j;
    if (q === 0) q = Math.floor(n / 2);
  }
  // the save does not store the hop from the last stop back to stop 0: estimate it from the line's pace
  let secs = 0, km = 0;
  for (let j = 1; j < n; j++) { secs += stops[j][1] - stops[j - 1][2]; km += hav(ids[j - 1], ids[j]); }
  const pace = km > 0 ? secs / km : 60;
  const closeHop = Math.max(60, Math.round(hav(ids[n - 1], ids[0]) * pace));
  const T = stops[n - 1][2] + closeHop;
  // two laps of the loop, so any direction can be read as one contiguous slice
  const laps = [];
  for (let lap = 0; lap < 2; lap++) stops.forEach((s, j) => laps.push({
    k: s[0], pl: s[3], arr: (j === 0 && lap === 1 ? T : s[1] + lap * T), dep: s[2] + lap * T,
    estimated: lap === 1 && j === 0,
  }));
  const a = laps.slice(p, q + 1), b = laps.slice(q, p + n + 1);
  // normalise times so each direction starts at 0
  const norm = arr => { const o = arr[0].dep; return arr.map((s, j) => ({ ...s, arr: j === 0 ? 0 : s.arr - o, dep: s.dep - o, estimated: s.estimated && j > 0 })); };
  return [norm(a), norm(b)];
}

// station -> lines serving it
const AT = {};
LINES.forEach(L => L.stops.forEach(s => { (AT[s[0]] ||= new Set()).add(L.i); }));

// ---------- state ----------
// fictional timetable assumptions, shared by the line timetable and the journey planner (kept in this browser)
const SCHED_DEFAULTS = { first: '06:00', last: '23:30', every: 15, change: 3 };
const SCHED = { ...SCHED_DEFAULTS, ...JSON.parse(localStorage.getItem('soltrans.sched') || '{}') };
const saveSched = () => localStorage.setItem('soltrans.sched', JSON.stringify({ first: state.first, last: state.last, every: state.every, change: state.change }));
const nowHM = () => { const d = new Date(); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };

let state = { group: 'all', q: '', line: null, dir: 0, station: null, trips: 6, ...SCHED,
  view: 'home', pFrom: null, pTo: null, pT: nowHM(), pSel: 0, board: null };

// views: home (#) · plan · board · network (#network, #line=…, #st=…) · fares · updates · wallet
// ---------- render: sidebar ----------
function badgeHTML(L, size = '') {
  const round = ROUND.has(L.group.id) && L.badge.length <= 2 ? ' round' : '';
  return `<span class="badge ${size}${round}" style="background:${L.color};color:${L.fg}">${esc(L.badge)}</span>`;
}
function endpoints(L) {
  const d = L.dirs[0];
  return `${stName(d[0].k)} ↔ ${stName(d[d.length - 1].k)}`;
}

// ---------- map (Leaflet + OpenStreetMap) ----------
let MAP = null;
const ll = k => [ST[k][1], ST[k][2]];
// track shapes between stations (shapes.js, built from the game's map export); straight line if missing
const SHAPES = window.SOLTRANS_SHAPES || {}, SHAPE_CACHE = {};
function decodePolyline(str) {
  const out = []; let i = 0, lat = 0, lon = 0;
  while (i < str.length) {
    for (const k of [0, 1]) {
      let b, sh = 0, r = 0;
      do { b = str.charCodeAt(i++) - 63; r |= (b & 31) << sh; sh += 5; } while (b >= 32);
      const v = r & 1 ? ~(r >> 1) : r >> 1;
      if (k === 0) lat += v; else lon += v;
    }
    out.push([lat / 1e5, lon / 1e5]);
  }
  return out;
}
function hop(a, b) {
  const [x, y] = +a < +b ? [a, b] : [b, a], id = `${x}-${y}`;
  if (!(id in SHAPE_CACHE)) SHAPE_CACHE[id] = SHAPES[id] ? decodePolyline(SHAPES[id]) : null;
  const p = SHAPE_CACHE[id];
  if (!p) return [ll(a), ll(b)];
  return x === a ? p : p.slice().reverse();
}
// path through a list of station keys, following the tracks where we know them
function trackPath(keys) {
  const out = [];
  keys.forEach((k, n) => { if (n === 0) out.push(ll(k)); else out.push(...hop(keys[n - 1], k).slice(1)); });
  return out;
}
const lineTip = O => `<b>${esc(O.badge)}</b> ${esc(O.title)}`;
// fresh Leaflet map in #map with the basemap layers, or null if there is no map element / no Leaflet
function baseMap() {
  const el = document.getElementById('map');
  if (MAP) { MAP.remove(); MAP = null; }
  if (!el) return null;
  const LF = window.L;
  if (!LF) { el.innerHTML = '<div class="map-off">The map needs an internet connection to load OpenStreetMap.</div>'; return null; }
  const map = LF.map(el);
  const light = LF.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}', {
    maxZoom: 16, attribution: 'Basemap &copy; Esri, HERE, Garmin, &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' });
  const lightLabels = LF.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}', { maxZoom: 16, pane: 'shadowPane' });
  const osm = LF.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' });
  const lightGroup = LF.layerGroup([light, lightLabels]);
  lightGroup.addTo(map);
  LF.control.layers({ 'Light': lightGroup, 'OpenStreetMap': osm }, null, { position: 'topright' }).addTo(map);
  MAP = map;
  return map;
}

// ---------- journey planner ----------
const PLANNER = createPlanner({ lines: LINES, nStations: Object.keys(ST).length, distKm: hav, lat: k => ST[k][1] });
const hm2s = t => { const [h, m] = t.split(':').map(Number); return (h * 60 + m) * 60; };
// Timetable of one line: its own first/last train and frequency from settings.js (admin page). Without them:
// first/last from the planner's site-wide setting, frequency recommended for the line's mode.
// sched().line(i) gives one line's; sched().first/last are the whole network's span.
function lineSched(i) {
  const o = lineSettings(LINES[i]);
  const first = hm2s(o.first || state.first);
  let last = hm2s(o.last || state.last);
  if (last < first) last += 86400; // e.g. last departure 00:30 = after midnight
  return { first, last, every: Math.max(1, o.every || FARES.recommended(LINES[i]).every) * 60 };
}
function sched() {
  const per = LINES.map((L, i) => lineSched(i));
  return { first: Math.min(...per.map(s => s.first)), last: Math.max(...per.map(s => s.last)),
    change: Math.max(0, state.change) * 60, line: i => per[i] };
}
// a "place" is every station with the same name within 1.5 km (e.g. a tram stop next to the rail station)
function placeKeys(k) {
  const n = stName(k);
  return Object.keys(AT).filter(x => x === k || (stName(x) === n && hav(x, k) < 1.5));
}
const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
function suggest(q) {
  q = norm(q.trim());
  if (!q) return [];
  const seen = new Set(), hits = [];
  for (const k of Object.keys(AT)) {
    const n = stName(k), nn = norm(n);
    const pos = nn.indexOf(q);
    if (pos < 0) continue;
    const id = placeKeys(k).sort()[0];
    if (seen.has(id)) continue;
    seen.add(id);
    const lines = [...new Set(placeKeys(k).flatMap(x => [...AT[x]]))].map(i => LINES[i]).sort(netOrder);
    hits.push({ k: id, name: n, lines, rank: nn === q ? -1 : pos === 0 ? 0 : /\W/.test(nn[pos - 1]) ? 1 : 2 });
  }
  return hits.sort((a, b) => a.rank - b.rank || b.lines.length - a.lines.length || a.name.localeCompare(b.name)).slice(0, 8);
}
let RESULTS = [];
const DEFAULT_FARE = () => ({ type: 'single', cls: 2, adults: 1, kids: 0, date: todayISO(), reservation: false });

function priceLabel(j) {
  const q = FARES.quote(j, DEFAULT_FARE());
  return q.total === 0 ? 'Included in your pass' : money(q.total);
}
