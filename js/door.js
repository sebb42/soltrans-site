// Door to door: the way to the first station and from the last one, when a trip starts or ends at a place (a sight, an address,
// where you are) instead of a station. On the website and in Wave.
//
// An end of a trip is a station's key ("512") or a place written as a token: "@34.0780,-118.4741~Getty Center". endName, endLL
// and endStation work with either. For a place, ends() gives the planner every station worth going to and how long it takes on foot,
// by bike, scooter, car or (real) bus, whichever of those the traveler allows; the planner then finds the fastest trip as
// a whole, which isn't always from the closest station. See planner.js for what it does with them: j.first and j.last.
//
// Times start as estimates, so results show at once, also offline: the straight line, stretched for the detours of an
// American street grid. check() then asks for the real distances over the streets and the real buses, and says when
// there's something new. Services, all free and without a key, for light use:
//   streets    routing.openstreetmap.de (OSRM on OpenStreetMap)
//   buses      api.transitous.org (MOTIS on the agencies' own timetables): real buses only, trains here are SolTrans's
//   addresses  photon.komoot.io, and Transitous if that doesn't answer
// Any of them can be down: then the estimates stay, and there are no buses to offer.
const isPlace = x => typeof x === 'string' && x[0] === '@';
const makePlace = (name, lat, lon) => `@${(+lat).toFixed(5)},${(+lon).toFixed(5)}~${name}`;
const endLL = x => isPlace(x) ? x.slice(1, x.indexOf('~')).split(',').map(Number) : ll(x);
const endName = x => isPlace(x) ? x.slice(x.indexOf('~') + 1) : stName(x);
const endOK = x => isPlace(x) ? /^@-?\d+(\.\d+)?,-?\d+(\.\d+)?~./.test(x) : x !== null && x !== undefined && !!ST[x];
const endStation = x => isPlace(x) ? placeKeys(closest(...endLL(x)).k).sort()[0] : x;
const kmBetween = (a, b) => { const c = Math.cos(a[0] * Math.PI / 180); return Math.hypot(a[0] - b[0], (a[1] - b[1]) * c) * 111.2; };

const Door = (() => {
  // kmh and detour: for the estimates. extra: seconds that go to locking the bike, getting in the car. pen: how many seconds
  // it has to save to be worth the bother (more for a longer ride). max: the longest it makes sense, in seconds (walking: the traveler's own limit)
  const MODES = {
    walk: { icon: 'directions_walk', label: 'Walk', kmh: 4.7, detour: 1.38, extra: 0, pen: () => 0, max: 2400, osrm: 'foot' },
    bike: { icon: 'directions_bike', label: 'Bike', kmh: 15, detour: 1.35, extra: 120, pen: s => 60 + s * .3, max: 2400, osrm: 'bike' },
    scooter: { icon: 'electric_scooter', label: 'Scooter', kmh: 16, detour: 1.35, extra: 60, pen: s => 60 + s * .3, max: 1800, osrm: 'bike' },
    bus: { icon: 'directions_bus', label: 'Bus', extra: 120, pen: () => 420, max: 3600 },
    car: { icon: 'directions_car', label: 'Car', kmh: 34, detour: 1.35, extra: 180, pen: s => 300 + s * .3, max: 3600, osrm: 'car' },
  };
  const KEY = 'soltrans.door', DEFAULTS = { first: ['walk', 'bus', 'car'], last: ['walk', 'bus'], max: 15 };
  const WALKS = [5, 10, 15, 20, 30, 45];
  function prefs() {
    let p = {}; try { p = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { /* unreadable: the defaults */ }
    const list = (v, d) => Array.isArray(v) ? v.filter(m => MODES[m]) : d;
    return { first: list(p.first, DEFAULTS.first), last: list(p.last, DEFAULTS.last), max: WALKS.includes(p.max) ? p.max : DEFAULTS.max };
  }
  const set = p => localStorage.setItem(KEY, JSON.stringify({ ...prefs(), ...p }));
  function toggle(end, mode) { const l = prefs()[end]; set({ [end]: l.includes(mode) ? l.filter(m => m !== mode) : [...l, mode] }); }
  const stepMax = d => { const i = WALKS.indexOf(prefs().max); set({ max: WALKS[Math.max(0, Math.min(WALKS.length - 1, i + d))] }); };
  const stepFree = () => typeof Access !== 'undefined' && Access.wanted();

  // home and work, on this device only
  const MINE = 'soltrans.places';
  const mine = () => { try { return JSON.parse(localStorage.getItem(MINE) || '{}') || {}; } catch (e) { return {}; } };
  const setMine = (id, token) => { const m = mine(); if (token) m[id] = token; else delete m[id]; localStorage.setItem(MINE, JSON.stringify(m)); };

  // ---------- how long to each station ----------
  const REAL = new Map(); // "lat,lon|first|foot" -> { station key: [seconds, km] }
  const BUSES = new Map(); // "lat,lon|first|key|date|hour" -> runs
  const at = p => endLL(p).map(x => x.toFixed(4)).join(',');
  const slow = (m, s) => Math.round(m === 'walk' && stepFree() ? s * 1.25 : m === 'car' ? s * 1.25 : m === 'scooter' ? s * .95 : s); // car: the map's times know no traffic
  function leg(mode, end, k, p) {
    const M = MODES[mode], real = (REAL.get(`${at(p)}|${end}|${M.osrm}`) || {})[k], km = kmFrom(k, ...endLL(p)) * M.detour, kmh = mode === 'car' ? Math.min(75, 24 + km) : M.kmh; // a longer drive is mostly freeway
    const secs = real ? real[0] : km / kmh * 3600;
    return { mode, k, place: p, end, km: real ? real[1] : km, secs: slow(mode, secs) + M.extra, real: !!real };
  }
  // The closest station of every line, both to keep the list short and because a farther one is only worth it for another line
  function stationsNear(p, reach, n) {
    const [lat, lon] = endLL(p), by = new Map();
    const all = Object.keys(AT).map(k => [k, kmFrom(k, lat, lon)]).filter(x => x[1] <= reach).sort((a, b) => a[1] - b[1]);
    for (const [k] of all) for (const i of AT[k]) if (!by.has(i)) by.set(i, k);
    const keep = new Set(by.values());
    return all.filter(([k], i) => keep.has(k) || i === 0).slice(0, n).map(x => x[0]);
  }
  const reachOf = (mode, max) => { const M = MODES[mode]; return mode === 'walk' ? max / 60 * M.kmh : mode === 'bus' ? 14 : Math.min(M.max / 3600 * M.kmh / M.detour, mode === 'car' ? 24 : 9); };
  const LIMIT = { walk: 14, bike: 10, scooter: 10, car: 10, bus: 3 };
  const near = (p, mode, max = prefs().max) => stationsNear(p, reachOf(mode, max), LIMIT[mode]);

  // Trains come first. Where a station is within a walk, the trip is trains and walking, never a bus or a car. Where none is, they
  // only cover the gap: to and from the stations around there, not from one halfway along a line that goes further.
  function choices(x, end) {
    const P = prefs(), max = P.max * 60, by = {};
    const walk = P[end].includes('walk') ? near(x, 'walk').map(k => leg('walk', end, k, x)).filter(l => l.secs <= max) : [];
    const c = kmFrom(closest(...endLL(x)).k, ...endLL(x)), gap = Math.max(c * 1.4, c + 1);
    for (const m of P[end]) {
      if (m === 'walk') by.walk = walk;
      else if ((m === 'bus' || m === 'car') && walk.length) continue;
      else if (stepFree() && (m === 'bike' || m === 'scooter')) continue;
      else { const keys = near(x, m).filter(k => kmFrom(k, ...endLL(x)) <= gap); by[m] = m === 'bus' ? keys : keys.map(k => leg(m, end, k, x)).filter(l => l.secs <= MODES[m].max); }
    }
    return by;
  }

  // for the planner: the stations this end of the trip can use. when: { date, T } to look up the buses
  function ends(x, end, when) {
    if (!isPlace(x)) return placeKeys(x);
    if (!prefs()[end].length) return placeKeys(closest(...endLL(x)).k); // no ways picked: just the trains, to the closest station
    const by = choices(x, end), best = new Map();
    const offer = l => { const pen = MODES[l.mode].pen(l.secs), o = best.get(l.k); if (!o || l.secs + pen < o.off + o.pen) best.set(l.k, { k: l.k, off: l.secs, pen, leg: l }); };
    for (const m in by) (m === 'bus' ? busLegs(x, end, by.bus, when) : by[m]).forEach(offer);
    if (best.size) return [...best.values()];
    // nothing within reach the way they want to travel: the closest stations all the same, and say so (far)
    const [c, ...more] = stationsNear(x, 200, 3), l = [c, ...more].filter(k => k !== undefined).map(k => leg('walk', end, k, x)).filter(w => w.secs <= 2400);
    const use = l.length ? l : [leg('car', end, c, x)];
    return use.map(w => ({ k: w.k, off: w.secs, pen: 0, leg: { ...w, far: true } }));
  }

  // ---------- asking the services ----------
  const DOWN = {}; // a service that just failed gets a minute's rest
  async function ask(url) {
    const host = new URL(url).host;
    if (DOWN[host] > Date.now()) throw new Error('resting');
    const stop = new AbortController(), t = setTimeout(() => stop.abort(), 9000);
    try {
      const r = await fetch(url, { signal: stop.signal });
      if (!r.ok) throw new Error(String(r.status));
      return await r.json();
    } catch (e) { DOWN[host] = Date.now() + 60000; throw e; } finally { clearTimeout(t); }
  }
  // one place to all its stations over the streets, in one question
  async function streets(p, end, osrm, keys) {
    const id = `${at(p)}|${end}|${osrm}`, have = REAL.get(id) || {}, want = keys.filter(k => !have[k]);
    if (!want.length) return false;
    const pts = [endLL(p), ...want.map(ll)].map(([a, b]) => `${b.toFixed(5)},${a.toFixed(5)}`).join(';');
    const d = await ask(`https://routing.openstreetmap.de/routed-${osrm}/table/v1/driving/${pts}?${end === 'first' ? 'sources' : 'destinations'}=0&annotations=duration,distance`);
    const cell = (t, i) => end === 'first' ? t[0][i + 1] : t[i + 1][0], spot = (end === 'first' ? d.sources : d.destinations)[0];
    const off = spot && spot.distance > 40 ? spot.distance : 0; // from the middle of a park to the street it's measured from
    want.forEach((k, i) => {
      const s = cell(d.durations, i), m = cell(d.distances, i);
      if (s === null || m === null) return;
      // two points across a freeway can snap to the same street: it's never shorter than the straight line
      const km = Math.max((m + off) / 1000, kmFrom(k, ...endLL(p)));
      have[k] = [Math.max(s + off / 1.3, osrm === 'foot' ? km / 5 * 3600 : 0), km];
    });
    REAL.set(id, have);
    return true;
  }

  // ---------- buses ----------
  // SolTrans time is the clock on the wall where the trip is: Utah is an hour ahead of California and Nevada
  const zone = p => { const [a, b] = endLL(p); return a > 37 && b > -114.04 ? 'America/Denver' : 'America/Los_Angeles'; };
  const wall = (ms, tz) => { const o = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' }).formatToParts(ms).map(x => [x.type, +x.value])); return Date.UTC(o.year, o.month - 1, o.day, o.hour, o.minute, o.second); };
  const utc = (date, T, tz) => { const w = Date.parse(date + 'T00:00:00Z') + T * 1000; let u = w; for (let i = 0; i < 2; i++) u += w - wall(u, tz); return u; };
  const secsOf = (iso, date, tz) => Math.round((wall(Date.parse(iso), tz) - Date.parse(date + 'T00:00:00Z')) / 1000);
  const busId = (p, end, k, when) => `${prefs().max}|${at(p)}|${end}|${k}|${when.date}|${Math.floor(when.T / 3600)}|${stepFree()}`;
  async function buses(p, end, k, when, far) {
    const id = busId(p, end, k, when);
    if (BUSES.has(id)) return false;
    const tz = zone(p), here = endLL(p).join(','), there = ll(k).join(','), T = Math.floor(when.T / 3600) * 3600, walk = String(far ? 2100 : prefs().max * 60); // the last bit to a hilltop museum is a walk, if it's the only way there
    const q = new URLSearchParams({ fromPlace: end === 'first' ? here : there, toPlace: end === 'first' ? there : here, time: new Date(utc(when.date, T, tz)).toISOString().replace('.000', ''),
      transitModes: 'BUS', directModes: '', numItineraries: '8', maxItineraries: '20', searchWindow: '12600', maxTransfers: '1', maxPreTransitTime: walk, maxPostTransitTime: walk,
      ...(stepFree() ? { pedestrianProfile: 'WHEELCHAIR' } : {}) });
    const d = await ask(`https://api.transitous.org/api/v5/plan?${q}`);
    const runs = (d.itineraries || []).map(it => {
      const legs = it.legs.map(x => ({ bus: x.mode !== 'WALK', name: x.routeShortName || x.displayName || '', to: x.headsign || '', from: x.from.name, off: x.to.name, agency: x.agencyName || '',
        dep: secsOf(x.startTime, when.date, tz), arr: secsOf(x.endTime, when.date, tz), path: x.legGeometry && x.legGeometry.points, digits: x.legGeometry && x.legGeometry.precision }));
      return { dep: legs[0].dep, arr: legs[legs.length - 1].arr, legs };
    }).filter(r => r.legs.some(x => x.bus) && r.legs.every(x => x.arr >= x.dep)).sort((a, b) => a.dep - b.dep);
    BUSES.set(id, runs);
    return runs.length > 0;
  }
  // buses come when they come. For planning: how long they usually take. fit() then puts the right one with each train
  function busLegs(p, end, keys, when) {
    if (!when) return [];
    return keys.flatMap(k => {
      const runs = BUSES.get(busId(p, end, k, when)) || [];
      if (!runs.length) return [];
      const long = runs.map(r => r.arr - r.dep).sort((a, b) => a - b), mid = long[Math.floor(long.length / 2)];
      return mid > MODES.bus.max ? [] : [{ mode: 'bus', k, place: p, end, km: kmFrom(k, ...endLL(p)), secs: mid + MODES.bus.extra, real: true, runs }];
    });
  }
  // a bus is only for what it saves: when walking takes no longer, it's a walk, also one a bit over their limit (far)
  const onFootInstead = (l, secs) => { const w = leg('walk', l.end, l.k, l.place); return w.secs <= secs + 120 && w.secs <= prefs().max * 96 ? { ...w, far: w.secs > prefs().max * 60 } : null; };
  // the last bus that's there in time for the train, the first one after it. No bus then: null
  function fitLeg(l, j) {
    if (!l || l.mode !== 'bus') return l;
    const { runs, ...rest } = l;
    const r = l.end === 'first' ? runs.filter(x => x.arr <= j.dep - 120).pop() : runs.find(x => x.dep >= j.arr + 120);
    const secs = !r ? MODES.walk.max : l.end === 'first' ? j.dep - r.dep : r.arr - j.arr, walk = onFootInstead(l, secs);
    if (walk || !r) return walk;
    return secs > MODES.bus.max * 1.5 ? null : { ...rest, secs, run: r };
  }
  function fit(list, T) {
    if (!list.some(j => j.first || j.last)) return list;
    const l = list.map(j => { const first = fitLeg(j.first, j), last = fitLeg(j.last, j); return (j.first && !first) || (j.last && !last) ? null : { ...j, first, last }; })
      .filter(j => j && (T === undefined || doorDep(j) >= T - 60)).map(j => { if (!j.first) delete j.first; if (!j.last) delete j.last; return j; });
    // with the real bus in it, another connection may be better after all
    const go = j => Math.round(doorDep(j) / 60), there = j => Math.round(doorArr(j) / 60);
    return l.filter((j, n) => !l.some((m, i) => i !== n && go(m) >= go(j) && there(m) <= there(j) && m.changes <= j.changes && (go(m) > go(j) || there(m) < there(j) || m.changes < j.changes || i < n)))
      .sort((a, b) => doorDep(a) - doorDep(b) || doorArr(a) - doorArr(b));
  }

  // The real distances and buses for this search. Resolves to true when there's something new, so the results should be worked out again
  async function check(a, b, when) {
    if (typeof fetch === 'undefined') return false;
    const P = prefs(), jobs = [];
    for (const [x, end, T] of [[a, 'first', when.T], [b, 'last', when.arr]]) {
      if (!isPlace(x) || !P[end].length) continue;
      const by = {}; // bike and scooter ride the same streets
      const far = ends(x, end).filter(e => e.leg.far).map(e => e.leg);
      for (const m of P[end]) if (MODES[m].osrm) (by[MODES[m].osrm] = by[MODES[m].osrm] || new Set()), near(x, m).forEach(k => by[MODES[m].osrm].add(k));
      for (const l of far.concat(P[end].includes('bus') ? (choices(x, end).bus || []).map(k => ({ mode: 'walk', k })) : [])) (by[MODES[l.mode].osrm] = by[MODES[l.mode].osrm] || new Set()).add(l.k);
      // buses once the real walks are in: they only matter where no station is close enough
      const walks = Promise.allSettled(Object.entries(by).filter(([, keys]) => keys.size).map(([osrm, keys]) => streets(x, end, osrm, [...keys])));
      jobs.push(walks, walks.then(() => T === undefined ? [] : Promise.allSettled((choices(x, end).bus || []).map(k => buses(x, end, k, { date: when.date, T }, far.length > 0)))));
    }
    const r = (await Promise.all(jobs)).flat();
    return r.some(x => x.status === 'fulfilled' && x.value);
  }

  // the way itself, for the map: [[lat, lon], …]. A straight line until the streets are known
  const PATHS = new Map();
  const ordered = l => l.end === 'first' ? [endLL(l.place), ll(l.k)] : [ll(l.k), endLL(l.place)];
  // MOTIS writes its lines with six or seven digits where ours (and Google's) have five
  const busPath = l => l.run.legs.flatMap(x => x.path ? decodePolyline(x.path).map(p => p.map(v => v * 10 ** (5 - (x.digits || 7)))) : []);
  async function path(l) {
    if (l.mode === 'bus') { const p = l.run ? busPath(l) : []; return p.length ? p : ordered(l); }
    const pts = ordered(l), id = l.mode + JSON.stringify(pts);
    if (PATHS.has(id)) return PATHS.get(id);
    try {
      const d = await ask(`https://routing.openstreetmap.de/routed-${MODES[l.mode].osrm}/route/v1/driving/${pts.map(([a, b]) => `${b.toFixed(5)},${a.toFixed(5)}`).join(';')}?overview=full&geometries=polyline`);
      const p = [pts[0], ...decodePolyline(d.routes[0].geometry), pts[1]];
      PATHS.set(id, p); return p;
    } catch (e) { return pts; }
  }

  // two places close together: walking there may be all it takes. Seconds and km, or null when it's too far for that
  function onFoot(a, b) {
    if (!isPlace(a) && !isPlace(b)) return null;
    const M = MODES.walk, km = kmBetween(endLL(a), endLL(b)) * M.detour, secs = slow('walk', km / M.kmh * 3600);
    return secs <= 2700 ? { secs, km } : null;
  }

  // ---------- addresses ----------
  const FOUND = new Map(), AREA = '-124.6,32.3,-111.2,42';
  const inReach = (lat, lon) => { const c = closest(lat, lon); return !!c && c.km <= 80; };
  // looks like a street address, so it's worth asking right away
  const looksLikeAddress = q => /^\s*\d+\s+\S*[a-z]/i.test(q) || /\b(street|avenue|boulevard|road|drive|lane|court|place|st|ave|blvd|rd|dr|ln|ct|hwy|highway|calle|avenida)\b\.?/i.test(q) && /\d/.test(q);
  async function addresses(q, around = [34.05, -118.24]) {
    q = q.trim(); around = around || [34.05, -118.24]; // around: what's near there comes first
    const id = q.toLowerCase();
    if (FOUND.has(id)) return FOUND.get(id);
    let l;
    try {
      const d = await ask(`https://photon.komoot.io/api/?${new URLSearchParams({ q, limit: '8', lang: 'en', bbox: AREA, ...(around ? { lat: around[0].toFixed(2), lon: around[1].toFixed(2) } : {}) })}`);
      l = d.features.map(f => { const x = f.properties, street = [x.housenumber, x.street].filter(Boolean).join(' '), name = x.name || street;
        return { name, sub: [x.name && street, x.city || x.district || x.county, x.state].filter(Boolean).join(', '), lat: f.geometry.coordinates[1], lon: f.geometry.coordinates[0] }; });
    } catch (e) {
      const d = await ask(`https://api.transitous.org/api/v1/geocode?${new URLSearchParams({ text: q, language: 'en', ...(looksLikeAddress(q) ? { type: 'ADDRESS' } : {}), ...(around ? { place: around.map(v => v.toFixed(2)).join(','), placeBias: '1' } : {}) })}`);
      l = d.filter(x => x.type !== 'STOP').map(x => { const street = [x.street, x.houseNumber].filter(Boolean).reverse().join(' '), town = (x.areas || []).filter(a => a.default).map(a => a.name)[0];
        return { name: x.type === 'ADDRESS' ? street || x.name : x.name, sub: [x.type !== 'ADDRESS' && street, town].filter(Boolean).join(', '), lat: x.lat, lon: x.lon }; });
    }
    // the house number they typed first
    const no = (q.match(/^\d+/) || [])[0], hit = x => no && x.name.split(' ')[0] === no ? 0 : 1;
    if (no) l = l.map((x, i) => [x, i]).sort((a, b) => hit(a[0]) - hit(b[0]) || a[1] - b[1]).map(x => x[0]);
    const seen = new Set();
    l = l.filter(x => x.name && inReach(x.lat, x.lon) && !seen.has(x.name + x.sub) && seen.add(x.name + x.sub)).slice(0, 6);
    FOUND.set(id, l);
    return l;
  }
  // where the phone is. Rejects with 'far' when that's nowhere near a SolTrans station
  const locate = () => new Promise((ok, no) => {
    if (!navigator.geolocation) return no(new Error('off'));
    navigator.geolocation.getCurrentPosition(p => { const { latitude: a, longitude: b } = p.coords; inReach(a, b) ? ok(makePlace('My location', a, b)) : no(new Error('far')); },
      e => no(new Error(e.code === 1 ? 'denied' : 'off')), { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 });
  });
  const WHERE_NOT = { far: 'You\'re too far from a SolTrans station. Type an address instead.', denied: 'Your browser doesn\'t share your location with this page. Type an address instead.', off: 'Your location isn\'t available right now. Type an address instead.' };

  // no ways picked for an end that's a place: the trains go to the closest station, and that's it. Its name, to say so
  const onlyTrains = (x, end) => isPlace(x) && !prefs()[end].length ? stName(closest(...endLL(x)).k) : '';

  // ---------- words ----------
  const minutes = l => Math.max(1, Math.round(l.secs / 60));
  // a car at the start drops you off, at the end it picks you up
  const label = l => l.mode === 'car' ? (l.end === 'first' ? 'Drop-off' : 'Pick-up') : MODES[l.mode].label;
  const verb = l => ({ walk: 'Walk', bike: 'Cycle', scooter: 'Ride a scooter', bus: 'Take the bus', car: l.end === 'first' ? 'Get dropped off' : 'Get picked up' }[l.mode]);
  const dist = l => fmtDist(l.km, 1);
  // how a search result sits next to its station: "4 min walk from Monterey", "1.8 mi from UCLA"
  const howFar = h => { const s = h.km * MODES.walk.detour / MODES.walk.kmh * 3600; return s <= 1800 ? `${Math.max(1, Math.round(s / 60))} min walk from` : `${fmtDist(h.km, 1)} from`; };

  return { MODES, WALKS, prefs, set, toggle, stepMax, mine, setMine, ends, check, fit, path, onFoot, onlyTrains, addresses, looksLikeAddress, locate, WHERE_NOT, minutes, label, verb, dist, howFar };
})();
