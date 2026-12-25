// SolTrans core: data model, helpers, schedule, track shapes, maps and journey planning.
// Shared by the website (app.js) and the Wave app (wave.js). No page-specific UI in here.

const DATA = window.SOLTRANS;
const ST = DATA.stations; // key -> [name|null, lat, lon]

// ---------- operators ----------
// logo: image in assets/logos/ (round mark) · mono: fallback monogram · accent: brand colour(s) from the SolTrans docs
const SUNSET = 'linear-gradient(180deg,#f7a531 0 25%,#f0663a 25% 50%,#b04c31 50% 75%,#1A5E8A 75%)'; // the livery bands, top to bottom (a line page's side stripe)
const GRID_LOGO = 'assets/logos/grid.svg'; // sunset over the street grid; older options from the PDF: grid_a … grid_d.png
// RE and IC lines share one network-wide scheme: product + region digit + number (ICE has its own series).
// Regions: 1 Los Angeles, Ventura & Inland Empire · 2 Bay Area & North Coast · 3 Sacramento & the Valley
//          4 Utah & Nevada · 5 San Diego & the desert
// The code doesn't say who runs a line: IC/ICE are Alta's, an RE belongs to its region's operator,
// and the exceptions are listed in LINE_GROUP (by group id).
// HR (heritage steam) has its own network-wide series and goes to TLA Coastline unless LINE_GROUP says otherwise.
const REGION_GROUP = { 1: 'coast', 2: 'tsf', 3: 'tsc', 4: 'mtn', 5: 'tsd' };
const LINE_GROUP = { IC21: 'tsf', IC22: 'tsf', IC23: 'tsf' };
function regionalGroup(c) {
  if (LINE_GROUP[c]) return LINE_GROUP[c];
  if (/^ICE?\d/.test(c)) return 'alta';
  const m = c.match(/^RE(\d)\d$/);
  return m ? REGION_GROUP[m[1]] : null;
}
const GROUPS = [
  { id: 'grid',  name: 'The Grid',          op: 'TLA', short: 'Grid',      logo: GRID_LOGO,             accent: SUNSET,    test: c => /^[A-P]\d?$/.test(c) },
  { id: 'cr',    name: 'Crossrail',         op: 'TLA', short: 'Crossrail', logo: 'assets/logos/cr.svg', accent: 'linear-gradient(90deg,#E8815F,#8B3A2A)', test: c => /^TLA X/.test(c) },
  { id: 'coast', name: 'Coastline',         op: 'TLA', short: 'Coastline', logo: 'assets/logos/coastline.png', accent: 'linear-gradient(90deg,#00a2b1,#06355b)', test: c => /^(TLA )?(S|RE|HR)\d/.test(c) },
  { id: 'tram',  name: 'Trams & Shuttles',  op: 'TLA', short: 'Trams',     logo: 'assets/logos/tram.svg', accent: SUNSET, test: c => /^(T\d|LAX)/.test(c) },
  { id: 'alta',  name: 'Alta InterCity',    op: 'ALTA', short: 'Alta',      logo: 'assets/logos/alta.png',      accent: 'linear-gradient(90deg,#c4552e,#032a49)', test: c => /^ICE?\d/.test(c) },
  { id: 'tsd',   name: 'San Diego',         op: 'TSD', short: 'TSD',       logo: 'assets/logos/tsd.svg', accent: '#6b3fa0', test: c => /^(TSD|VM)/.test(c) },
  { id: 'tps',   name: 'Palm Springs',      op: 'TPS', short: 'TPS',       logo: 'assets/logos/tps.svg', accent: '#C97B2A', test: c => /^DL/.test(c) },
  { id: 'tsf',   name: 'San Francisco',     op: 'TSF', short: 'TSF',       logo: 'assets/logos/tsf.svg', accent: '#2f7a6d', test: c => /^(TSF|BART|MUNI|VTA|OAK|\dXX)/.test(c) },
  { id: 'tsc',   name: 'Sacramento',        op: 'TSC', short: 'TSC',       logo: 'assets/logos/tsc.svg', accent: '#7a8b2e', test: c => /^TSC/.test(c) },
  { id: 'mtn',   name: 'Utah & Nevada',     op: '',    short: 'UT/NV',     logo: 'assets/logos/mtn.svg', accent: '#8a4b3a', test: c => /^(SLC|PC|UTA|TLV)/.test(c) },
  { id: 'other', name: 'Other',             op: '',    short: 'Other',     mono: '?',  monoBg: '#7a7166', accent: '#7a7166', test: () => true },
];
// Alta is its own operator, and its group name already says so: no "ALTA · " prefix
GROUPS.forEach(g => g.full = g.op && g.op !== 'ALTA' ? `${g.op} · ${g.name}` : g.name);
function groupMark(g, size = 22) {
  if (g.logo) return `<img class="gmark" src="${g.logo}" width="${size}" height="${size}" alt="">`;
  return `<span class="gmark mono" style="width:${size}px;height:${size}px;font-size:${Math.round(size * .4)}px;background:${g.monoBg}">${g.mono}</span>`;
}

// natural order inside a group: S-Bahn, then RE, then IC, then ICE, then everything else by name/number
const PREFIX_ORDER = ['S', 'RE', 'IR', 'IC', 'ICE', 'X', 'HR'];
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
const SETTINGS = window.SOLTRANS_SETTINGS || (window.SOLTRANS_SETTINGS = {});
const LINE_SETTINGS = SETTINGS.lines || (SETTINGS.lines = {});
// names for stations the game auto-names, keyed by position (geoKey); edited in admin.html, shared by every device
const STATION_NAMES = SETTINGS.stations || (SETTINGS.stations = {});
const lineSettings = L => LINE_SETTINGS[L.code] || {};

// ---------- helpers ----------
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// Station names: this browser's own (station page) first, then the game's, then the shared ones from settings.js
// (admin page), which only fill in stations the game auto-names. All keyed by position.
const NAMES = JSON.parse(localStorage.getItem('soltrans.names') || '{}');
const geoKey = k => `${ST[k][1].toFixed(4)},${ST[k][2].toFixed(4)}`;
const nameOf = k => NAMES[geoKey(k)] || ST[k][0] || STATION_NAMES[geoKey(k)];
const stName = k => nameOf(k) || `Unnamed (${ST[k][1].toFixed(3)}, ${ST[k][2].toFixed(3)})`;
const named = k => !!nameOf(k);
function setName(k, v) {
  v = v.trim();
  if (v && v !== ST[k][0]) NAMES[geoKey(k)] = v; else delete NAMES[geoKey(k)];
  localStorage.setItem('soltrans.names', JSON.stringify(NAMES));
}
// text on a line's colour: white or dark ink, whichever has more contrast (WCAG relative luminance)
function textOn(hex) {
  const n = parseInt(hex.slice(1), 16), lin = c => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  const L = 0.2126 * lin(n >> 16) + 0.7152 * lin(n >> 8 & 255) + 0.0722 * lin(n & 255);
  const white = 1.05 / (L + 0.05), ink = (L + 0.05) / 0.0672; // #1d2433 has a relative luminance of 0.0172
  // a mid colour neither reads well on (under 5:1, a little headroom over WCAG's 4.5:1, which GTFS validators ask for
  // too): black text if that's better (e.g. HR1's green: dark ink 4.7:1, black 6.3:1)
  if (Math.max(white, ink) < 5 && (L + 0.05) / 0.05 > Math.max(white, ink)) return '#000';
  return white >= ink ? '#fff' : '#1d2433';
}
function hav(a, b) {
  const R = 6371, toR = Math.PI / 180;
  const [la1, lo1] = [ST[a][1] * toR, ST[a][2] * toR], [la2, lo2] = [ST[b][1] * toR, ST[b][2] * toR];
  const h = Math.sin((la2 - la1) / 2) ** 2 + Math.cos(la1) * Math.cos(la2) * Math.sin((lo2 - lo1) / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
const fmtMin = s => `${Math.round(s / 60)} min`;
function fmtDur(s) { const m = Math.round(s / 60); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}`; }
// Units: US (miles, mph, 5:42 PM) by default, or metric (km, km/h, 17:42); a switch in the website's header, shared with Wave.
const UNITS = (() => { try { return localStorage.getItem('soltrans.units'); } catch (e) { return null; } })() === 'metric' ? 'metric' : 'us';
const US = UNITS === 'us';
function setUnits(u) { try { localStorage.setItem('soltrans.units', u); } catch (e) {} location.reload(); }
const MI = 0.621371;
const fmtDist = (km, digits = 0) => US ? `${(km * MI).toFixed(digits)} mi` : `${km.toFixed(digits)} km`;
const fmtSpeed = kmh => US ? `${Math.round(kmh * MI)} mph` : `${Math.round(kmh)} km/h`;
// clock24 is for time fields and the URL (always HH:MM); clock is what people read
function clock24(s) { s = ((s % 86400) + 86400) % 86400; const m = Math.round(s / 60); return `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; }
function clock(s) {
  const t = clock24(s);
  if (!US) return t;
  const h = +t.slice(0, 2);
  return `${h % 12 || 12}:${t.slice(3)} ${h < 12 ? 'AM' : 'PM'}`;
}

// ---------- build line models ----------
const LINES = DATA.lines.map((L, i) => {
  const pipe = L.name.indexOf('|');
  let badge = pipe > 0 ? L.name.slice(0, pipe).trim() : L.code;
  if (badge.length > 7) badge = L.code;
  badge = badge.replace(/^(TSD|TSF|TSC|TLA|MUNI|BART|VTA|UTA|SLC|TLV)\s+/, '').trim() || L.code;
  const title = pipe > 0 ? L.name.slice(pipe + 1).trim() : L.name;
  const rg = regionalGroup(L.code);
  const group = (rg && GROUPS.find(g => g.id === rg)) || GROUPS.find(g => g.test(L.code, L.name));
  const dirs = splitDirections(L.stops);
  return { i, code: L.code, raw: L.name, badge, title, group, color: L.color, fg: textOn(L.color), stops: L.stops, dirs };
});
// Lines that share a badge and colour but end in different places (a train that splits, like the S1 to Santa Cruz and
// to Monterey) get a branch: the end only they go to. Small badges add it ("S1 › Santa Cruz"), so it's clear which
// one goes where. Loops in two directions (same ends) don't get one.
(() => {
  const ends = L => new Set(L.dirs.flatMap(d => [d[0].k, d[d.length - 1].k]).map(stName));
  const same = new Map();
  for (const L of LINES) { const key = L.badge + L.color; (same.get(key) || same.set(key, []).get(key)).push(L); }
  for (const ls of same.values()) if (ls.length > 1) for (const L of ls) {
    const mine = [...ends(L)].filter(n => !ls.some(o => o !== L && ends(o).has(n)));
    if (mine.length === 1) L.branch = mine[0].replace(/\s+(Boardwalk|Transit Center|Station|Central|Terminal)$/, '');
  }
})();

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
// branch: add where the train goes when it's one of several with this badge (see L.branch)
function badgeHTML(L, size = '', branch = false) {
  const br = branch && L.branch;
  const round = ROUND.has(L.group.id) && L.badge.length <= 2 && !br ? ' round' : '';
  const n = parseInt(L.color.slice(1), 16), pale = (0.299 * (n >> 16) + 0.587 * (n >> 8 & 255) + 0.114 * (n & 255)) > 205 ? ' pale' : '';
  return `<span class="badge ${size}${round}${pale}" style="background:${L.color};color:${L.fg}">${esc(L.badge)}${br ? `<span class="br">› ${esc(L.branch)}</span>` : ''}</span>`;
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
// the outline under a line drawn on the map: white on the light map, charcoal on the dark one
const mapCasing = () => document.documentElement.dataset.theme === 'dark' ? '#1e1c19' : '#fff';
const lineTip = O => `<b>${esc(O.badge)}</b> ${esc(O.title)}`;
// fresh Leaflet map in #map with the basemap layers, or null if there is no map element / no Leaflet
function baseMap() {
  const el = document.getElementById('map');
  if (MAP) { MAP.remove(); MAP = null; }
  if (!el) return null;
  const LF = window.L;
  if (!LF) { el.innerHTML = '<div class="map-off">The map needs an internet connection to load OpenStreetMap.</div>'; return null; }
  const map = LF.map(el);
  // Esri's grey canvas: light, or dark when the page is in dark mode (and it follows a switch while the map is open)
  const canvas = part => `https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_${document.documentElement.dataset.theme === 'dark' ? 'Dark' : 'Light'}_Gray_${part}/MapServer/tile/{z}/{y}/{x}`;
  const light = LF.tileLayer(canvas('Base'), {
    maxZoom: 16, attribution: 'Basemap &copy; Esri, HERE, Garmin, &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' });
  const lightLabels = LF.tileLayer(canvas('Reference'), { maxZoom: 16, pane: 'shadowPane' });
  map.on('unload', () => document.removeEventListener('themechange', retile));
  function retile() { light.setUrl(canvas('Base')); lightLabels.setUrl(canvas('Reference')); }
  document.addEventListener('themechange', retile);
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
// how long a connection takes in minutes, counted between the two times as they're shown
// (door to door, when an end is a place: with the walk, ride or bus at both ends, see door.js)
const doorDep = j => j.dep - (j.first ? j.first.secs : 0), doorArr = j => j.arr + (j.last ? j.last.secs : 0);
const shownMin = j => Math.round(doorArr(j) / 60) - Math.round(doorDep(j) / 60);
// which of a list are the lowest (fastest, cheapest …): every one that ties, and none when they're all the same. null = doesn't count
const lowest = v => { const n = v.filter(x => x !== null), m = Math.min(...n); return v.map(x => x === m && n.some(y => y !== m)); };
const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
// Main stations of each city, by station name as in the game, best first. Typing the city (or a short form such as
// "LA") lists these first, also where their names don't say the city: Arts District is LA's ICE terminal, so the ICE
// lines don't go to Union. Short forms of two letters match only exactly ("la", not "la jolla").
const CITY_HUBS = [
  { city: 'Los Angeles', alias: ['los angeles', 'la'], st: ['Union Station', 'Arts District-La Grande'] },
  { city: 'San Francisco', alias: ['san francisco', 'sf', 'frisco'], st: ['Transbay Transit Center', 'San Francisco 4th & King'] },
  { city: 'San Diego', alias: ['san diego', 'sd'], st: ['San Diego'] },
  { city: 'San Jose', alias: ['san jose', 'sj'], st: ['San Jose Diridon'] },
  { city: 'Oakland', alias: ['oakland'], st: ['Oakland Central'] },
  { city: 'Sacramento', alias: ['sacramento', 'sac'], st: ['Sacramento'] },
  { city: 'Salt Lake City', alias: ['salt lake city', 'salt lake', 'slc'], st: ['Salt Lake Central'] },
  { city: 'Las Vegas', alias: ['las vegas', 'vegas', 'lv'], st: ['Las Vegas Station'] },
  { city: 'Palm Springs', alias: ['palm springs'], st: ['Palm Springs Central'] },
  { city: 'Santa Rosa', alias: ['santa rosa'], st: ['Santa Rosa Downtown'] },
  { city: 'Long Beach', alias: ['long beach'], st: ['Downtown Long Beach'] },
  { city: 'San Bernardino', alias: ['san bernardino'], st: ['San Bernardino'] },
];
const hubMatch = (q, a) => a === q || (q.length >= 3 && a.startsWith(q));
// how people type: no accents, capitals or punctuation ("Pico/Flower", "Knott's" -> "pico flower", "knotts")
const plain = s => norm(s).replace(/['’.]/g, '').replace(/[^a-z0-9&]+/g, ' ').trim();
const kmFrom = (k, lat, lon) => { const [a, b] = ll(k), c = Math.cos(lat * Math.PI / 180); return Math.hypot(a - lat, (b - lon) * c) * 111.2; };
const closest = (lat, lon) => { let best = null; for (const k of Object.keys(AT)) { const km = kmFrom(k, lat, lon); if (!best || km < best.km) best = { k, km }; } return best; };
const linesAt = k => [...new Set(placeKeys(k).flatMap(x => [...AT[x]]))].map(i => LINES[i]).sort(netOrder);
// names that more than one place has ("San Pedro" in the harbor and downtown): those say what they're near
let TWINS = null;
function nearText(k) {
  if (!TWINS) {
    const ids = {};
    for (const x of Object.keys(AT)) (ids[stName(x)] = ids[stName(x)] || []).push(x);
    TWINS = new Set(Object.keys(ids).filter(n => ids[n].length > 1 && ids[n].some(x => hav(x, ids[n][0]) >= 1.5)));
  }
  if (typeof PLACES === 'undefined' || !TWINS.has(stName(k))) return '';
  const spots = [...PLACES.areas.map(a => [a[0], a[1], a[2]]),
    ...CITY_HUBS.map(h => [h.city, Object.keys(AT).find(x => stName(x) === h.st[0])]).filter(h => h[1] !== undefined).map(([c, x]) => [c, ...ll(x)])];
  const best = spots.filter(p => p[0] !== stName(k)).map(p => [p[0], kmFrom(k, p[1], p[2])]).sort((a, b) => a[1] - b[1])[0];
  return best && best[1] < 40 ? `near ${best[0]}` : '';
}
// how many letters are wrong, missing, extra or swapped between a and b; gives up above max
function typos(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let p2 = null, p = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const c = [i];
    for (let j = 1; j <= b.length; j++) {
      c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) c[j] = Math.min(c[j], p2[j - 2] + 1);
    }
    if (Math.min(...c) > max) return max + 1;
    p2 = p; p = c;
  }
  return p[b.length];
}
// "santa monca" -> "santa monica": the names, or words of names, closest to what was typed
function meant(q) {
  if (q.length < 4) return [];
  const max = q.length < 7 ? 1 : 2, found = new Map();
  const names = new Set(Object.keys(AT).map(k => plain(stName(k))));
  CITY_HUBS.forEach(h => h.alias.forEach(a => names.add(a)));
  if (typeof PLACES !== 'undefined') { PLACES.sights.forEach(p => [p[0], ...p.slice(1).filter(x => typeof x === 'string')].forEach(x => names.add(plain(x)))); PLACES.areas.forEach(p => names.add(plain(p[0]))); }
  for (const n of names) {
    const w = n.split(' ');
    for (let i = 0; i < w.length; i++) for (let j = i + 1; j <= w.length; j++) {
      const part = w.slice(i, j).join(' ');
      if (part.length > q.length + max) break;
      if (part.length < 4 || found.has(part)) continue;
      const d = typos(q, part, max);
      if (d <= max) found.set(part, d);
    }
  }
  const best = Math.min(...found.values());
  return [...found].filter(x => x[1] === best).map(x => x[0]).slice(0, 3);
}
// ---------- the long list of places (places-data.js, made by tools/places/build.py), fetched the first time someone searches ----------
let MORE = null, MORE_WAIT = null;
function loadPlaces() {
  if (typeof PLACES === 'undefined' || PLACES.more) return Promise.resolve();
  return MORE_WAIT = MORE_WAIT || new Promise(ok => {
    const s = document.createElement('script');
    s.src = 'js/places-data.js'; s.onload = ok; s.onerror = () => { MORE_WAIT = null; ok(); };
    document.head.appendChild(s);
  });
}
// every place: { name, p (plain name), kind, score 3-1, lat, lon, reach }
function places() {
  if (typeof PLACES === 'undefined' || !PLACES.more) return [];
  return MORE = MORE || PLACES.more.flatMap(([kind, score, list]) => list.split('|').map(x => { const [name, a, b, km] = x.split(';');
    return { name, p: plain(name), kind: PLACES.KINDS[kind], score, lat: 32 + a / 1e4, lon: b / 1e4 - 125, reach: +km || 0 }; }));
}
// the city somewhere is in, roughly: the closest one, seen from the edge of town
let CITIES = null;
function cityAt(lat, lon) {
  if (!places().length) return '';
  CITIES = CITIES || places().filter(x => x.kind === 'city');
  const c = Math.cos(lat * Math.PI / 180), km = x => Math.hypot(x.lat - lat, (x.lon - lon) * c) * 111.2 - x.reach;
  // inside a small city that's inside a big one's reach (Pasadena, near LA): the small one
  let best = null, least = 25;
  for (const x of CITIES) { const d = km(x), v = d < 0 ? x.reach - 1000 : d; if (v < least) { least = v; best = x; } }
  return best ? best.name : '';
}
// "monterey aquarium" -> Monterey Bay Aquarium: every word typed starts a word of the name, in any order
const wordsIn = (q, name) => { const n = name.split(' '); return q.includes(' ') && q.split(' ').every(w => n.some(x => x.startsWith(w))); };
function morePlaces(q, hits, from) {
  const words = q.split(' '), out = [], c = from ? Math.cos(from[0] * Math.PI / 180) : 1;
  const have = new Set(hits.filter(h => h.place).map(h => plain(h.place))), at = new Set(hits.map(h => plain(h.name)));
  for (const x of places()) {
    const i = ` ${x.p}`.indexOf(` ${q}`), exact = x.p === q;
    let base = exact ? .22 : i === 0 ? .5 : i > 0 ? .8 : -1;
    if (base < 0) {
      if (words.length < 2) continue;
      const n = x.p.split(' '), rest = words.filter(w => !n.some(y => y.startsWith(w)));
      if (!rest.length) base = .55;
      // "chinatown oakland", "best museum in fresno" minus the filler: the words left over are the city
      else if (rest.length < words.length && rest.some(w => w.length > 2) && words.every(w => rest.includes(w) || n.includes(w))) { const t = ` ${plain(cityAt(x.lat, x.lon))}`; if (rest.every(w => w === 'in' || w === 'near' || t.includes(` ${w}`))) base = .3; }
      if (base < 0) continue;
    }
    if (have.has(x.p) || (x.kind === 'city' && CITY_HUBS.some(h => h.alias.includes(x.p)))) continue;
    const km = from ? Math.hypot(x.lat - from[0], (x.lon - from[1]) * c) * 111.2 : 0;
    out.push({ x, rank: base + (3 - x.score) * .15 + (x.kind === 'area' && !exact ? .1 : 0) + Math.min(.12, km / 2000) });
  }
  // the best few get their station looked up. One whose station has the same name, next door, is that station
  return out.sort((a, b) => a.rank - b.rank).slice(0, 12).map(({ x, rank }) => {
    const near = closest(x.lat, x.lon), k = placeKeys(near.k).sort()[0];
    return { k, name: stName(near.k), lines: linesAt(near.k), place: x.name, km: near.km, lat: x.lat, lon: x.lon, kind: x.kind, city: ['area', 'city'].includes(x.kind) && x.p === plain(cityAt(x.lat, x.lon)) ? '' : cityAt(x.lat, x.lon), rank };
  }).filter(h => !(h.km < .7 && at.has(plain(h.place)) && plain(h.name) === plain(h.place)));
}
// what's around a station that people go to, best known first: [{ name, lat, lon, kind, km }]
function around(k, n = 8, reach = 1.4) {
  const [lat, lon] = ll(k), c = Math.cos(lat * Math.PI / 180), km = (a, b) => Math.hypot(a - lat, (b - lon) * c) * 111.2;
  const skip = new Set(['area', 'city', 'hospital', 'airport']), seen = [];
  const hand = typeof PLACES === 'undefined' ? [] : PLACES.sights.filter(p => typeof p[1] === 'number').map(p => ({ name: p[0], p: plain(p[0]), lat: p[1], lon: p[2], kind: 'sight', score: 4 }));
  const same = (a, b) => a.p.includes(b.p) || b.p.includes(a.p) || a.p.split(' ').filter(w => w.length > 4 && b.p.includes(w)).length >= 2;
  return [...hand, ...places()].filter(x => !skip.has(x.kind) && Math.abs(x.lat - lat) < .02).map(x => ({ ...x, km: km(x.lat, x.lon) })).filter(x => x.km <= reach)
    .sort((a, b) => (b.score - b.km * .8 - (b.kind === 'park' ? .7 : 0)) - (a.score - a.km * .8 - (a.kind === 'park' ? .7 : 0)))
    .filter(x => !seen.some(y => same(x, y)) && seen.push(x)).slice(0, n).sort((a, b) => a.km - b.km);
}
// Stations for what was typed: [{ k, name, lines, city | place | near, km }]. A station's name, a city, a neighbourhood or a
// sight (places.js, places-data.js; those have a lat and lon to travel to), and if nothing fits, the same for the closest spelling.
// near: [lat, lon] of where they are; of two places with the same name, the one around the corner comes first
function suggest(q, limit = 8, near = null) {
  q = plain(q);
  if (!q) return [];
  const hits = find(q, near);
  if (!hits.length) { const seen = new Set(); for (const m of meant(q)) for (const h of find(m, near)) { const id = h.k + (h.place || ''); if (!seen.has(id)) { seen.add(id); hits.push(h); } } }
  return hits.slice(0, limit);
}
function find(q, from = null) {
  const seen = new Set(), hits = [], known = typeof PLACES !== 'undefined';
  const add = (key, rank, more = {}) => {
    const id = placeKeys(key).sort()[0];
    if (seen.has(id)) return;
    seen.add(id);
    const n = stName(key), extra = known && PLACES.notes[n];
    hits.push({ k: id, name: n, lines: linesAt(key), near: extra && extra.note || nearText(key), rank: rank - (extra && extra.up || 0), ...more });
  };
  // a city's main stations first, in the order listed
  for (const h of CITY_HUBS) {
    if (!h.alias.some(a => hubMatch(q, a))) continue;
    h.st.forEach((name, n) => { const k = Object.keys(AT).find(x => stName(x) === name); if (k !== undefined) add(k, -10 + n / 10, { city: h.city }); });
  }
  const names = Object.keys(AT).map(k => [k, plain(stName(k))]).map(([k, n]) => [k, n, ` ${n}`.indexOf(` ${q}`), n.indexOf(q)]).filter(x => x[3] >= 0);
  names.filter(x => x[2] === 0).forEach(x => add(x[0], x[1] === q ? -1 : 0));
  if (known && q.length >= 3) {
    const says = list => list.some(n => ` ${plain(n)}`.includes(` ${q}`));
    // a sight: its closest station, and how far that is. Listed under its own name, also when the station is there already
    for (const p of PLACES.sights) {
      const at = typeof p[1] === 'string', names = [p[0], ...p.slice(at ? 2 : 3)];
      if (!says(names) && !names.some(n => wordsIn(q, plain(n)))) continue;
      const near = at ? { k: Object.keys(AT).find(x => stName(x) === p[1]), km: 0 } : closest(p[1], p[2]);
      if (!near || near.k === undefined || (at && seen.has(placeKeys(near.k).sort()[0])) || plain(stName(near.k)) === plain(p[0])) continue;
      hits.push({ k: placeKeys(near.k).sort()[0], name: stName(near.k), lines: linesAt(near.k), place: p[0], km: near.km, ...(at ? {} : { lat: p[1], lon: p[2], city: cityAt(p[1], p[2]) }), rank: plain(p[0]).startsWith(q) ? 0.3 : 0.4 });
    }
    // a city or neighbourhood: the stations in it, nearest to its centre first
    if (q.length >= 4) for (const a of PLACES.areas) {
      if (![a[0], ...a.slice(4)].some(n => plain(n).startsWith(q))) continue;
      const inside = Object.keys(AT).map(k => [k, kmFrom(k, a[1], a[2])]).filter(x => x[1] <= a[3] && named(x[0])).sort((x, y) => x[1] - y[1]).slice(0, 6);
      inside.forEach(([k, km]) => add(k, 0.5 + km / 100, { city: a[0] }));
      if (!inside.length) { const c = closest(a[1], a[2]); if (c.km < 15) hits.push({ k: placeKeys(c.k).sort()[0], name: stName(c.k), lines: linesAt(c.k), place: a[0], km: c.km, rank: 0.5 }); }
    }
  }
  names.filter(x => x[2] !== 0).forEach(x => add(x[0], x[2] > 0 ? 1 : 2));
  if (known && q.length >= 3) hits.push(...morePlaces(q, hits, from));
  return hits.sort((a, b) => a.rank - b.rank || b.lines.length - a.lines.length || a.name.localeCompare(b.name));
}
let RESULTS = [];
const DEFAULT_FARE = () => ({ type: 'single', cls: 2, adults: 1, kids: 0, date: todayISO(), reservation: false });

function priceLabel(j) {
  const q = FARES.quote(j, DEFAULT_FARE());
  return q.total === 0 ? 'Included in your pass' : money(q.total);
}
