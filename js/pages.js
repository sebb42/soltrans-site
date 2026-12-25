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
  if (/^HR\d/.test(c)) return 'heritage';     // heritage steam railways
  if (/^(TLA |TSF |TSC |SLC )?RE\d/.test(c)) return 're';
  if (/^(TLA |TSD |TSF |TSC |SLC |TLV )?S\d/.test(c)) return 's';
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
  heritage: { name: 'Heritage steam', svg: '<path d="M4 17V9h7v8M11 11h7l2 3v3M6 9V5h3v4M14 11V8M15 8h-2"/><circle cx="7" cy="18.5" r="2"/><circle cx="16" cy="18.5" r="2"/><path d="M15 3.5c1.5-1 3-.5 4 .5"/>' },
};
function modeIcon(L) {
  const m = MODES[modeOf(L)];
  const cls = `mode${m.fill ? ' fill' : ''}${m.text && m.text.length > 2 ? ' long' : ''}`;
  const inner = m.text ? `<b>${m.text}</b>`
    : `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${m.svg}</svg>`;
  return `<span class="${cls}" title="${m.name}">${inner}</span>`;
}
// Grid lines to the beach and up the coast carry surf racks at both ends of the train (settings.js "surf", admin page)
const SURF_SVG = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19.6 4.4c-2.6-.9-7.6 1.6-11 5.8S3.6 19.6 4.4 19.6s7.2-1.8 10.7-6 5.4-8.3 4.5-9.2Z"/><path d="M6.8 17.2 17 7"/><path d="M8.6 18.6 7 21"/></svg>';
const hasSurf = L => !!lineSettings(L).surf;
const surfIcon = L => hasSurf(L) ? `<span class="surf" title="Surf racks at both ends of the train">${SURF_SVG}</span>` : '';
// Lines to the slopes (settings.js "ski", admin page): ski racks in the Mountain Pass's winter, December to April, bike racks in its summer
const SKI_SVG = '<svg width="15" height="15" viewBox="0 -960 960 960" fill="currentColor" aria-hidden="true"><path d="M741.48-35.93q-24.72 0-49.32-4-24.59-4-47.59-11.24L96.13-250.41q-8.48-3.24-12.34-11.34-3.86-8.1-.62-16.58 3.24-8.47 11.22-12.33 7.98-3.86 16.7-.62l268.8 97.52 68.81-175.5-157.33-163.85q-24.91-27.43-20.39-62.71 4.52-35.27 35.67-53.94l154.52-90q14.72-8.24 31.44-9.22 16.72-.98 31.19 3.78 14.48 4.53 26.34 15.41Q562-718.91 567-703.67l13.48 44.19q16.52 53.28 48.9 85.33 32.38 32.04 78.9 47.32l14.76-45.28q2.48-8.24 10.08-12.1 7.6-3.86 15.84-1.62 8.47 2.24 12.59 10.22 4.12 7.98 1.88 16.46L729-453.33q-69.67-14.47-119.6-52.2-49.92-37.73-78.12-103.58l-128.17 73.37 109.61 128.61q5.95 6.96 8.07 16.77 2.12 9.82-1.59 18.77l-78.05 199.98 137.74 49.85 94-289.61q10.24 3.24 19.96 5.86t19.43 4.62L618.52-106.8l41 14.23q18.76 7 39.12 10.5 20.36 3.5 42.84 3.5 23.76 0 46-3.5t43.48-11.5q8.71-3 17.07-.26t10.6 11.22q3.24 9.48-1.5 17.96t-14.22 11.48q-24.71 8.24-50.07 12.74t-51.36 4.5ZM620.57-736.34q-22.22-22.33-22.22-53.41t22.22-53.41q22.21-22.34 53.29-22.34 31.07 0 53.41 22.34 22.34 22.33 22.34 53.41t-22.34 53.41Q704.93-714 673.86-714q-31.08 0-53.29-22.34Z"/></svg>';
const BIKE_SVG = '<svg width="15" height="15" viewBox="0 -960 960 960" fill="currentColor" aria-hidden="true"><path d="M193.37-74.02q-80.33 0-136.85-56.36Q0-186.74 0-267.18q0-80.45 56.48-136.97 56.47-56.52 136.8-56.52 80.57 0 137.09 56.47 56.52 56.48 56.52 136.81 0 80.56-56.48 136.97-56.47 56.4-137.04 56.4Zm90.34-103.02q36.72-36.57 36.72-90.15 0-53.57-36.68-90.3-36.69-36.73-90.26-36.73-53.58 0-90.31 36.69-36.72 36.68-36.72 90.26 0 53.57 36.68 90.18 36.69 36.61 90.26 36.61 53.58 0 90.31-36.56Zm250.72-472.92L426.3-540.83l68.42 74.18q9.19 9.43 13.91 21.81 4.72 12.38 4.72 25.17v190.6q0 14.44-9.58 23.9-9.57 9.45-23.77 9.45t-23.65-9.45q-9.46-9.46-9.46-23.9v-168.32l-133.8-118.28q-11.48-9.48-16.84-23.01-5.36-13.53-5.36-28.15 0-14.37 5.74-27.14 5.74-12.77 15.98-23.25l120.9-120.66q11.01-11.01 24.78-16.49 13.76-5.48 29.19-5.48 15.72 0 29.93 5.24 14.22 5.24 25.46 16.48l78.96 78.96q25.28 25.28 56.58 41.92 31.31 16.64 66.35 21.64 13.23 2.42 21.19 13.77 7.96 11.34 5.78 24.56-2.19 13.22-13.56 21.17-11.37 7.96-24.56 5.72-45.28-6.24-86.57-27.24-41.28-21-73.8-53.52l-38.81-38.81Zm35.22-124.94q-21.98-21.86-21.98-52.82 0-30.95 21.98-52.93t52.82-21.98q30.83 0 52.81 21.98 21.98 21.98 21.98 52.93 0 30.96-21.98 52.82t-52.81 21.86q-30.84 0-52.82-21.86ZM766.72-74.02q-80.57 0-136.97-56.36-56.4-56.36-56.4-136.8 0-80.45 56.36-136.97 56.35-56.52 136.92-56.52 80.33 0 136.85 56.47Q960-347.72 960-267.27q0 80.44-56.48 136.85-56.47 56.4-136.8 56.4Zm90.1-103.02q36.72-36.57 36.72-90.15 0-53.57-36.68-90.3-36.69-36.73-90.26-36.73-53.58 0-90.19 36.69-36.61 36.68-36.61 90.26 0 53.57 36.57 90.18 36.57 36.61 90.14 36.61 53.58 0 90.31-36.56Z"/></svg>';
const hasSki = L => !!lineSettings(L).ski;
const SKI = d => FARES.season(d || todayISO()) === 'winter'
  ? { svg: SKI_SVG, racks: 'Ski racks', on: b => `Ski racks on ${b}`, none: 'No ski racks', here: 'Ski racks on this train', not: 'No ski racks on this train', hi: 'Skis and snowboards welcome.', line: 'Every train on this line has ski racks from December to April.' }
  : { svg: BIKE_SVG, racks: 'Bike racks', on: b => `Bike racks on ${b}`, none: 'No bike racks', here: 'Bike racks on this train', not: 'No bike racks on this train', hi: 'Mountain bikes welcome.', line: 'Every train on this line has bike racks from May to November, and ski racks in winter.' };
const skiIcon = L => hasSki(L) ? `<span class="surf" title="${SKI().here}">${SKI().svg}</span>` : '';
// the resort at a station, by the Mountain Pass's list for that day's season (fares.js), or undefined
const resortAt = (k, d) => FARES.MOUNTAIN.regions.flatMap(r => r[FARES.season(d)]).find(x => x[1].includes(stName(k)));
// "Mountain Day covers the S8 and your lift ticket": for a trip that ends at a resort, with no Mountain Pass for that day yet.
// It names the trains it covers: the ICE there isn't one of them
function mountainTip(j, d) {
  const R = j.legs.filter(x => !x.walk), end = R.length && resortAt(R[R.length - 1].to, d), own = [...new Set(R.map(x => LINES[x.line]).filter(FARES.MOUNTAIN.covers).map(L => L.badge))];
  if (!end || !own.length || FARES.passesOn(d).some(p => p.product === 'mountain')) return null;
  return { name: end[0], lines: own.join(', '), winter: FARES.season(d) === 'winter', price: FARES.MOUNTAIN.price[FARES.season(d)].day };
}
const mountainTipHTML = t => `<b>${t.winter ? 'Going skiing?' : 'A day in the mountains?'}</b> <span>Mountain Day covers ${esc(t.lines)} and ${t.winter ? 'your lift ticket' : 'the summer rides'} at ${esc(t.name)}: ${dollars(t.price)}</span>`;
const lineTag = (L, size = 'sm', branch = false) => `<span class="linetag">${modeIcon(L)}${badgeHTML(L, size, branch)}${surfIcon(L)}${skiIcon(L)}</span>`;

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

// the line that ran here before: only on the heritage lines (HR…), per line code
const HISTORY = {
  HR1: 'The Pacific Coast Railway\'s narrow-gauge trains ran from San Luis Obispo to the wharf at Port Harford, today\'s Avila Beach, from 1876 until 1942.',
};

// ---------- shared bits ----------
function footerHTML() {
  return `<footer class="site-foot">
    <div class="foot-brand"><div class="foot-palms">${palmSVG({ sun: false })}</div><div class="brand-name"><span>Sol</span>Trans <small>Rail</small></div>
      <p>The family behind TLA, TSF, TSD, TPS, Alta and TSC. One ticket, one timetable, one Wave app, and every operator keeps its own name.</p></div>
    <nav class="foot-links"><a href="#plan">Journey planner</a><a href="#board">Departures</a><a href="#network">Network</a><a href="#fares">Fares &amp; passes</a><a href="#trips">Day trips</a><a href="#updates">Service updates</a><a href="#access">Accessibility</a><a href="#fleet">Fleet</a><a href="#gallery">Gallery</a><a href="#about">About SolTrans</a><a href="#developers">Developers &amp; open data</a><a href="wave.html">Wave app</a><a href="#wallet">Wave wallet</a></nav>
    <p class="foot-note">Every corridor here once had a train. We're putting them back. SolTrans is a fictional network, built line by line in NIMBY Rails;
      every train on this site runs in the game. Timetables are made up from real run times, and fares are placeholders for now.</p>
    <p class="foot-note">Places, streets and addresses: © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors and Overture Maps Foundation. Buses: Transitous.</p>
  </footer>`;
}
function stationPicker(id, label, k, ph) {
  return `<label class="pfield">${label}
    <input id="${id}" type="text" autocomplete="off" spellcheck="false" placeholder="${ph}" value="${k !== null && k !== undefined ? esc(endName(k)) : ''}">
    <div class="sug" id="${id}Sug"></div></label>`;
}
// the journey time: "Leave at" or "Arrive by", switched in the field's label so the form doesn't grow
function timeField() {
  const w = (v, t) => `<button type="button" role="radio" aria-checked="${(v === 'arr') === !!state.pArr}" class="${(v === 'arr') === !!state.pArr ? 'on' : ''}" data-when="${v}">${t}</button>`;
  return `<div class="pfield ptime"><span class="when" role="radiogroup" aria-label="Leave at or arrive by">${w('dep', 'Leave at')}${w('arr', 'Arrive by')}</span>
    <input id="pTime" type="time" value="${state.pT}" aria-label="${state.pArr ? 'Arrival time' : 'Departure time'}"></div>`;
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
function recents() {
  const r = JSON.parse(localStorage.getItem(RECENT_KEY) || '{"trips":[],"stations":[]}');
  r.trips = r.trips.filter(t => t.from !== t.to); // a "trip" from a station to itself isn't one
  return r;
}
function remember(kind, item) {
  if (kind === 'trips' && item.from === item.to) return;
  const r = recents(), id = JSON.stringify(item);
  r[kind] = [item, ...r[kind].filter(x => JSON.stringify(x) !== id)].filter(x => (x.from !== undefined ? [x.from, x.to] : [x]).every(endOK)).slice(0, 5);
  localStorage.setItem(RECENT_KEY, JSON.stringify(r));
}
// ---------- crossed palms: two palms leaning across each other in front of a striped sunset ----------
function palmSVG(opts = {}) {
  const sun = opts.sun !== false, id = opts.id || 'p';
  const f = n => n.toFixed(1);
  const bez = (a, c, b, t) => [(1 - t) ** 2 * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0], (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1]];
  function trunk(a, c, b) {
    const L = [], R = [], rings = [];
    for (let i = 0; i <= 16; i++) {
      const t = i / 16, p = bez(a, c, b, t), q = bez(a, c, b, Math.min(1, t + .01)), o = bez(a, c, b, Math.max(0, t - .01));
      let dx = q[0] - o[0], dy = q[1] - o[1]; const n = Math.hypot(dx, dy); dx /= n; dy /= n;
      const w = 8 * (1 - t) + 3.6 * t;
      L.push([p[0] - dy * w, p[1] + dx * w]); R.push([p[0] + dy * w, p[1] - dx * w]);
      if (i > 0 && i < 16) rings.push(`M${f(p[0] - dy * w)} ${f(p[1] + dx * w)}L${f(p[0] + dy * w)} ${f(p[1] - dx * w)}`);
    }
    return `<path d="M${[...L, ...R.reverse()].map(p => f(p[0]) + ' ' + f(p[1])).join('L')}Z" class="pt"/><path d="${rings.join('')}" class="pr"/>`;
  }
  function crown([x, y], flip) {
    let s = '';
    const fronds = [[-168, 78, 34], [-140, 70, 16], [-108, 52, 4], [-74, 58, 6], [-40, 72, 18], [-10, 80, 36], [18, 62, 44], [196, 58, 44]];
    for (let [a, L, d] of fronds) {
      if (flip) a = 180 - a;
      const r = a * Math.PI / 180, cx = Math.cos(r), cy = Math.sin(r);
      const E = [x + L * cx, y + L * cy + d], C = [x + .5 * L * cx, y + .5 * L * cy - .22 * L * Math.abs(cx) - 6];
      const nx = -cy, ny = cx, w = 7;
      s += `<path d="M${f(x)} ${f(y)}Q${f(C[0] + nx * w)} ${f(C[1] + ny * w)} ${f(E[0])} ${f(E[1])}Q${f(C[0] - nx * w * .3)} ${f(C[1] - ny * w * .3)} ${f(x)} ${f(y)}Z" class="pf"/>`;
      let lf = '';
      for (let i = 2; i <= 9; i++) {
        const t = i / 10, p = bez([x, y], C, E, t), len = 15 * (1 - t) + 5, side = cx >= 0 ? 1 : -1;
        lf += `M${f(p[0])} ${f(p[1])}l${f(side * len * .35)} ${f(len)}`;
      }
      s += `<path d="${lf}" class="pl"/>`;
    }
    return s + `<circle cx="${f(x - 3)}" cy="${f(y + 5)}" r="3.6" class="pt"/><circle cx="${f(x + 4)}" cy="${f(y + 6)}" r="3.6" class="pt"/><circle cx="${f(x)}" cy="${f(y + 9)}" r="3.6" class="pt"/>`;
  }
  const A = [[124, 250], [152, 140], [228, 52]], B = [[208, 250], [176, 140], [104, 60]];
  return `<svg class="palms" viewBox="0 0 330 262" aria-hidden="true">
    ${sun ? `<defs><linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="s1"/><stop offset="1" class="s2"/></linearGradient>
      <mask id="${id}m"><rect width="330" height="262" fill="#fff"/>${[[150, 3], [166, 4], [181, 5], [195, 6], [208, 7], [220, 8]].map(([y, h]) => `<rect x="0" y="${y}" width="330" height="${h}" fill="#000"/>`).join('')}</mask></defs>
      <circle cx="166" cy="150" r="92" fill="url(#${id}g)" mask="url(#${id}m)" class="sun"/>
      <path d="M0 232q20-9 41 0t41 0 41 0 41 0 41 0 41 0 41 0 43 0V262H0Z" class="wv1"/>` : ''}
    ${trunk(...A)}${trunk(...B)}${crown(A[2], false)}${crown(B[2], true)}
    ${sun ? `<path d="M84 262c14-16 46-24 82-24s68 8 82 24Z" class="sand"/><path d="M0 250q20-8 41 0t41 0 41 0 41 0 41 0 41 0 41 0 43 0V262H0Z" class="wv2"/>` : ''}</svg>`;
}
let PALMS_HERO = null;
// a little scene for a line or a station page: what you'd see out of the window
function sceneFor(L) {
  const c = L.code, g = L.group.id;
  if (hasSurf(L)) return 'surf';
  if (c === 'TLA S8') return 'mountain';
  if (/^TLV/.test(c)) return 'neon';
  if (/Emma/.test(c)) return 'snow';
  if (g === 'mtn') return 'mountain';
  if (g === 'tps' || c === 'ICE5') return 'desert';
  if (g === 'tsd') return 'beach';
  if (c === 'TSF S4') return 'wine';
  if (c === 'IC23') return 'forest';
  if (g === 'tsf') return /^(BART|MUNI|VTA|OAK)/.test(c) ? 'city' : 'coast';
  if (g === 'tsc') return 'valley';
  if (g === 'alta') return 'coast';
  if (g === 'coast') return 'mission';
  return 'city';
}
function stationScene(k, lines) {
  if (/beach|pier|coast|ocean|surf|playa|del mar|bay|harbor|harbour|marina/i.test(stName(k))) return 'beach';
  const L = lines.find(L => !hasSurf(L)) || lines[0];
  return L ? (hasSurf(L) ? 'city' : sceneFor(L)) : 'city';
}
const sceneHTML = (kind, cls) => (typeof tripArt === 'function' ? `<div class="${cls}" aria-hidden="true">${tripArt(kind)}</div>` : '');
function renderHome() {
  const S = serviceStatus(), tab = state.homeTab || 'journey', r = recents();
  const today = todayISO();
  const mine = TICKETS.filter(t => t.kind !== 'pass' && t.date === today).slice(0, 2);
  const pass = TICKETS.find(t => t.kind === 'pass' && t.start <= today && today <= t.end);
  const issues = [...S.issues].map(([i, x]) => ({ L: LINES[i], ...x }));
  const tripChips = r.trips.map(t => `<a class="recent" href="#plan=&from=${encodeURIComponent(t.from)}&to=${encodeURIComponent(t.to)}&t=${encodeURIComponent(nowHM())}">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>
      ${esc(endName(t.from))} → ${esc(endName(t.to))}</a>`).join('');
  const stChips = r.stations.map(k => `<a class="recent" href="#board=&st=${k}">${esc(stName(k))}</a>`).join('');
  setMain(`<section class="search-band bleed">
      <div class="band-inner">
        <div class="sky-hero">
          <div class="sky-hero-text"><div class="sky-hero-k">California, by train</div>
            <h1>Where to today?</h1>
            <p>Long Beach to Big Bear Lake, San Diego to San Francisco. One ticket on every operator's trains.</p>
            <div class="sky-facts"><span><b>${LINES.length}</b> lines</span><span><b>${Object.keys(ST).filter(named).length.toLocaleString('en-US')}</b> stations</span><span><b>1</b> ticket for all of them</span></div></div>
          <div class="sky-hero-art">${PALMS_HERO || (PALMS_HERO = palmSVG({ id: 'hero' }))}</div>
        </div>
        <div class="tabs" role="tablist">
          <button role="tab" class="${tab === 'journey' ? 'on' : ''}" data-home-tab="journey">Journey</button>
          <button role="tab" class="${tab === 'board' ? 'on' : ''}" data-home-tab="board">Departures</button>
        </div>
        <div class="card search-card">
          ${tab === 'journey' ? `<div class="pform quick">
              ${stationPicker('pFrom', 'From', state.pFrom, 'Station, place or address')}
              <button class="swap" id="pSwap" title="Swap from and to" aria-label="Swap from and to">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4v16M3 8l4-4 4 4M17 20V4M13 16l4 4 4-4"/></svg></button>
              ${stationPicker('pTo', 'To', state.pTo, 'Station, place or address')}
              ${timeField()}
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
    <a class="status-strip ${issues.length ? 'warn' : ''}" href="#updates"><span class="dot"></span>
      ${issues.length ? `<b>${issues.length} line${issues.length > 1 ? 's' : ''} with delays or works</b><span class="ss-lines">${issues.slice(0, 6).map(x => badgeHTML(x.L, 'sm')).join('')}</span><span class="ss-rest">good service everywhere else</span>`
        : `<b>Good service on all ${LINES.length} lines.</b>`}<span class="more">Service updates →</span></a>
    ${withEvents(() => { const ev = eventsSoon(21).slice(0, 3); return ev.length ? `<div class="home-events"><div class="he-head"><h2>Event trains</h2><span>Extra trains for the big days</span><a href="#trips">All events →</a></div>
      <div class="home-row events">${ev.map(eventCardHTML).join('')}</div></div>` : ''; })}
    <div class="home-row tiles">
      <a class="card tile tile-trips" href="#trips">${typeof tripArt === 'function' ? `<div class="tile-art">${tripArt('beach').replace('<svg', '<svg preserveAspectRatio="xMidYMid slice"')}</div>` : ''}
        <div class="tile-body"><div class="hc-k">Day trips</div><h3>Beach, desert or mountains?</h3><p>Days out by train, with the journey there worked out live.</p>${homeTrips()}</div></a>
      <a class="card tile tile-pass" href="#fares"><div class="tile-body"><div class="hc-k">FreePass</div><h3>Every train up to InterCity: ${dollars(FARES.PASSES.freepass.price.month)}/month</h3><p>Or half price on everything with HalfPass, ${dollars(FARES.PASSES.halfpass.price.month)}/month.</p></div></a>
      <a class="card tile tile-wave" href="wave.html"><div class="tile-body"><div class="hc-k">Wave app</div><h3>Check in, ride, check out</h3><p>At the end of the day Wave charges the cheapest fare for what you rode.</p></div></a>
    </div>`);
  const first = tab === 'board' ? $('#bSt') : state.pFrom === null ? $('#pFrom') : state.pTo === null ? $('#pTo') : null;
  if (first) first.focus();
}

// three real day trips in the home page's big tile, one of each kind (trips.js is only on the website)
function homeTrips() {
  if (typeof TRIPS === 'undefined') return '';
  const col = { Beach: 'var(--ocean)', Mountains: 'var(--sage)', Desert: 'var(--amber)' };
  return `<div class="tt-list">${Object.keys(col).map(tag => TRIPS.find(t => t.tag[0] === tag)).filter(Boolean).map(t =>
    `<span style="--c:${col[t.tag[0]]}"><b>${esc(t.name[0])}</b>${esc(t.tag[0])} · from ${esc(t.hub[0])}</span>`).join('')}</div>`;
}

// events.js is only on the website (not in Wave)
const withEvents = f => (typeof EVENTS !== 'undefined' ? f() : '');

// ---------- departure board ----------
let BOARD_TIMER = null;
// departures (or, with arrivals, the trains coming in) at a set of stations within the next three hours
function boardRows(keys, now, S0, limit = 20, arrivals = false) {
  const K = new Set(keys.map(Number)), out = [];
  const status = serviceStatus().issues;
  PLANNER.routes.forEach((r, ri) => {
    const L = LINES[r.line], d = L.dirs[r.dir], S = S0.line(r.line);
    r.stops.forEach((s, j) => {
      if (!K.has(s) || (arrivals ? j === 0 : j === r.stops.length - 1)) return;
      const off = arrivals ? r.arr[j] : r.dep[j];
      let i = Math.max(0, Math.ceil((now - 60 - S.first - off) / S.every));
      for (let n = 0; n < 6; n++, i++) {
        const t0 = S.first + i * S.every;
        if (t0 > S.last) break;
        const t = t0 + off;
        if (t > now + 3 * 3600) break;
        // calling points: the next three on a departure, the last three before here on an arrival
        const calls = arrivals ? d.slice(1, j) : d.slice(j + 1, -1);
        const named3 = calls.map(x => x.k).filter(named).filter((k, n2, a) => a.indexOf(k) === n2);
        const via = arrivals ? named3.slice(-3) : named3.slice(0, 3);
        const iss = status.get(L.i);
        const delay = tripDelay(L.i, i);
        out.push({ t, L, dest: d[d.length - 1].k, from: d[0].k, ends: j === d.length - 1, via, pl: d[j].pl, delay,
          works: iss && iss.level === 'severe', ri, i, j, k: s, t0 });
      }
    });
  });
  return out.filter(x => x.t + x.delay >= now - 30).sort((a, b) => a.t - b.t).slice(0, limit);
}
// a departure (mode 'dep') or arrivals ('arr') board as a table; board.js turns its cells into split-flap tiles
function boardTable(k, limit = 20, mode = 'dep') {
  const S = sched(), now = nowSecs(), arr = mode === 'arr';
  const rows = boardRows(placeKeys(k), now, S, limit, arr);
  const np = !arr && window.NorthPole ? NorthPole.tableRow(k) : ''; // northpole.js: a December easter egg at Union Station
  if (!rows.length && !np) return `<div class="board-empty">That's it for tonight. First trains leave at ${clock(S.first)}.</div>`;
  return `<table class="board-t"><thead><tr><th>Time</th><th>Line</th><th>${arr ? 'From' : 'Destination'}</th><th class="pl">Platform</th><th class="in">${arr ? 'Arrives' : 'Leaves'}</th></tr></thead><tbody>
    ${rows.map(x => {
      const mins = Math.max(0, Math.round((x.t + x.delay - now) / 60));
      const calls = x.via.length ? `<div class="via">via ${x.via.map(v => esc(stName(v))).join(' · ')}</div>` : '';
      return `<tr data-line="${x.L.i}">
        <td class="tm">${clock(x.t).replace(/ (AM|PM)$/, '<small class="ampm">$1</small>')}${x.delay ? `<span class="late">+${Math.round(x.delay / 60)}</span>` : ''}</td>
        <td>${lineTag(x.L)}</td>
        <td><div class="dest">${esc(stName(arr ? x.from : x.dest))}</div>${calls}${arr && x.ends ? '<div class="via">Terminates here</div>' : ''}${x.delay >= 60 ? `<div class="via warn">Delayed · expected ${clock(x.t + x.delay)}</div>` : ''}${x.works ? '<div class="via warn">Replacement shuttle on part of the route</div>' : ''}</td>
        <td class="pl"><span class="plat">${x.pl || '–'}</span></td>
        <td class="in">${mins === 0 ? `<b class="now">${arr ? 'due' : 'now'}</b>` : `${mins}<small>min</small>`}</td></tr>`;
    }).join('')}${np}</tbody></table>`;
}
// Keeps the boards on the page current: the clock every second, the boards every five seconds, and only when what
// they show has changed (board.js flips just the characters that differ). Returns the timer, for clearInterval.
const BOARD_SHOWN = new Map(); // "mode/limit" -> the table HTML that board shows now
function tickBoards(k, view) {
  let clockShown = clock(nowSecs()), last = Date.now();
  const id = setInterval(() => {
    if (state.view !== view) return clearInterval(id);
    const c = clock(nowSecs());
    if (c !== clockShown) { clockShown = c; document.querySelectorAll('[data-board-clock]').forEach(el => { el.textContent = c; }); }
    if (Date.now() - last < 5000) return;
    last = Date.now();
    document.querySelectorAll('[data-board]').forEach(el => {
      const key = el.dataset.board + '/' + el.dataset.limit, html = boardTable(k, +el.dataset.limit, el.dataset.board);
      if (BOARD_SHOWN.get(key) !== html) { BOARD_SHOWN.set(key, html); el.innerHTML = html; }
    });
  }, 1000);
  return id;
}
const boardBody = (k, limit, mode) => {
  const html = boardTable(k, limit, mode);
  BOARD_SHOWN.set(mode + '/' + limit, html);
  return `<div class="board-body" data-board="${mode}" data-limit="${limit}" data-flap="tbody tr">${html}</div>`;
};
const boardClock = () => `<div class="board-clock" data-board-clock data-flap-clock>${clock(nowSecs())}</div>`;
const BOARD_MODES = [['dep', 'Departures'], ['arr', 'Arrivals'], ['both', 'Both']];
// departures, arrivals or both: from the link (&mode=arr) if it says, else the last one picked
function boardMode() {
  const ok = m => BOARD_MODES.some(x => x[0] === m);
  const h = new URLSearchParams(location.hash.slice(1)).get('mode');
  if (ok(h)) return h;
  try { const m = localStorage.getItem('soltrans.boardMode'); return ok(m) ? m : 'dep'; } catch (e) { return 'dep'; }
}
function renderBoard() {
  const k = state.board, mode = boardMode();
  if (k !== null) remember('stations', k);
  const one = m => `<div class="board">
      <div class="board-head"><div><div class="board-k">${m === 'arr' ? 'Arrivals' : 'Departures'}</div><h2>${esc(stName(k))}</h2></div>${boardClock()}</div>
      ${boardBody(k, 20, m)}
      <div class="board-foot">Timetables per line, set in the admin page · platforms from the game</div></div>`;
  setMain(`<div class="page-head"><h1>Departures</h1><p>Every station, live: times, platforms and minutes to go.</p></div>
    <div class="card board-pick"><div class="pform one">${stationPicker('bSt', 'Station', k, 'Which station?')}</div></div>
    ${k !== null ? `${withEvents(() => eventBannerHTML(eventsAtStation(placeKeys(k), 7)))}
      <div class="seg board-modes">${BOARD_MODES.map(([m, t]) => `<button type="button" data-board-mode="${m}" class="${m === mode ? 'on' : ''}">${t}</button>`).join('')}</div>
      ${mode === 'both' ? `<div class="board-pair">${one('dep')}${one('arr')}</div>` : one(mode)}
      <div class="plan-btns" style="margin-top:14px"><button data-pfrom="${k}">Journey from here</button><button data-pto="${k}">Journey to here</button><a class="btn-link" href="#station=${k}">Station info</a></div>
      <div style="margin-top:14px">${radioHTML(FARES.opAt(k))}</div>`
    : popularStations()}`);
  clearInterval(BOARD_TIMER);
  if (k !== null) BOARD_TIMER = tickBoards(k, 'board');
  if (k === null) $('#bSt').focus();
}
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-board-mode]');
  if (!b) return;
  try { localStorage.setItem('soltrans.boardMode', b.dataset.boardMode); } catch (x) {}
  if (new URLSearchParams(location.hash.slice(1)).has('mode')) go({ board: '', st: state.board, mode: b.dataset.boardMode });
  else renderBoard();
});
function popularStations() {
  const top = Object.keys(AT).filter(named).sort((a, b) => AT[b].size - AT[a].size).slice(0, 12);
  return `<div class="card" style="margin-top:20px"><h3>Busiest stations</h3><div class="pop">${top.map(k =>
    `<a href="#board=&st=${k}" class="pop-st"><b>${esc(stName(k))}</b><small>${AT[k].size} lines</small></a>`).join('')}</div></div>`;
}

// ---------- Mountain Pass ----------
const stByName = name => Object.keys(ST).find(k => ST[k][0] === name);
function mountainHTML() {
  const F = FARES, M = F.MOUNTAIN, now = F.season(todayISO());
  const where = names => names.map(n => stByName(n)).filter(k => k !== undefined)
    .map(k => `<a href="#station=${k}">${esc(stName(k))}</a>`).join(' · ');
  const col = sea => `<div class="mtn-col ${sea}${sea === now ? ' now' : ''}">
      <div class="mtn-season"><b>${F.SEASON_NAME[sea]}</b> <small>${sea === 'winter' ? '1 Dec – 30 Apr · lift ticket included' : '1 May – 30 Nov · summer rides included'}</small>
        ${sea === now ? '<span class="mtn-now">On sale now</span>' : ''}</div>
      <div class="mtn-price">${dollars(M.price[sea].day)}<small>/day</small> · ${dollars(M.price[sea].season)}<small>/season</small></div>
      ${M.regions.map(r => `<div class="mtn-region"><h4>${esc(r.name)} <small>${esc(r.where)}</small></h4><ul>
        ${r[sea].map(([n, st, what]) => `<li><b>${esc(n)}</b> ${esc(what)}<div class="mtn-st">${where(st)}</div></li>`).join('')}</ul></div>`).join('')}
    </div>`;
  const lines = LINES.filter(M.covers).sort(netOrder);
  return `<section class="card mtn-card" style="margin-top:24px">
    <div class="mtn-top"><div><div class="pc-name">${F.PASSES.mountain.name}</div><p>${esc(F.PASSES.mountain.blurb)}</p></div>
      <div class="mtn-buy"><button class="primary" data-buy-pass="mountain" data-period="day">Mountain Day · ${dollars(M.price[now].day)}</button>
        <button class="primary ghost" data-buy-pass="mountain" data-period="season">${F.SEASON_NAME[now]} season · ${dollars(M.price[now].season)}</button></div></div>
    <div class="mtn-cols">${col('winter')}${col('summer')}</div>
    <div class="mtn-lines"><span class="muted">Trains included:</span> ${lines.map(L => `<a href="#line=${L.i}" title="${esc(L.title)}">${badgeHTML(L)}</a>`).join(' ')}</div>
    <div class="note">The season you get follows the start date. ICE to Park City and Salt Lake isn't included (HalfPass halves it). A day lift ticket
      alone costs more than $150 at Snowbird or Park City, so the Mountain Day pays for itself before you've left the station.</div>
  </section>`;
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
    ${mountainHTML()}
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
        <p><b>Every line has two prices:</b> a base fare for getting on, and a small amount per ${US ? 'mile' : 'km'} you ride.
          Metro and trams are mostly the base fare; S-Bahn, RE, InterCity and ICE add more per ${US ? 'mile' : 'km'}. Change trains and the next line starts its own fare.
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
    <div class="card" style="margin-top:24px"><h3>Price of every line <small>base fare + per ${US ? 'mile' : 'km'}</small></h3>
      ${byGroup.map(({ g, ls }) => `<details class="fare-group"><summary>${groupMark(g, 20)} <b>${esc(g.full)}</b> <small>${ls.length} lines</small></summary>
        <table class="fare-list"><thead><tr><th>Line</th><th>Base</th><th>Per ${US ? 'mile' : 'km'}</th><th>End to end</th></tr></thead><tbody>
        ${ls.map(L => { const f = F.lineFare(L), km = F.lineKm(L);
          return `<tr><td>${lineTag(L)} ${esc(L.title)}</td><td>${money(f.base)}</td><td>${money(US ? f.km / MI : f.km)}</td><td>${money(F.rideFare(L, km))} <small>${fmtDist(km)}</small></td></tr>`; }).join('')}
        </tbody></table></details>`).join('')}</div>`);
}

// ---------- service updates ----------
function renderUpdates() {
  const S = serviceStatus();
  const byGroup = GROUPS.map(g => ({ g, ls: LINES.filter(L => L.group === g).sort(byLineOrder) })).filter(x => x.ls.length);
  const issues = [...S.issues].map(([i, x]) => ({ L: LINES[i], ...x })).sort((a, b) => ['severe', 'minor', 'works'].indexOf(a.level) - ['severe', 'minor', 'works'].indexOf(b.level));
  setMain(`<div class="page-head upd-head">${Sunny.svg({ mood: issues.length ? 'sorry' : 'cheer', size: 84, spot: 'status' })}<h1>Service updates</h1><p>${new Date().toLocaleDateString(window.SOLTRANS_LANG || 'en-US', { weekday: 'long', month: 'long', day: 'numeric' })} ·
      Good service on ${LINES.length - S.issues.size} of ${LINES.length} lines.</p></div>
    ${issues.length ? `<div class="card"><h3>Right now</h3>${issues.map(x => `<div class="upd ${x.level}">
      <div class="upd-l">${lineTag(x.L)}<b>${esc(x.L.title)}</b><span class="pill ${x.level}">${LEVEL[x.level]}</span></div>
      <p>${esc(x.msg)}</p></div>`).join('')}</div>` : ''}
    ${withEvents(() => { const ev = eventsSoon(14); return ev.length ? `<div class="card upd-events"><h3>Events &amp; extra trains <small>next two weeks</small></h3>${eventBannerHTML(ev)}</div>` : ''; })}
    ${typeof Access !== 'undefined' ? Access.liftsCardHTML() : ''}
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
  // the connection chips under each station: a split train's chip also says where it goes ("S1 › Santa Cruz")
  const chip = l => {
    const label = l.badge.length > 4 ? l.badge.slice(0, 4) : l.badge, br = l.branch ? (l.branch.length > 11 ? l.branch.slice(0, 10).trimEnd() + '…' : l.branch) : '';
    return { label, br, w: Math.max(18, label.length * 6.4 + 8 + (br ? br.length * 4.1 + 10 : 0)) };
  };
  const chips = others.map(o => o.slice(0, rows).map(chip));
  // stations sit STEP apart, further where wide chips need the room
  const half = chips.map(c => Math.max(0, ...c.map(ch => ch.w / 2)));
  const X = [PAD];
  for (let j = 1; j < n; j++) X.push(X[j - 1] + Math.max(STEP, half[j - 1] + half[j] + 4));
  const W = X[n - 1] + PAD + 150, H = TOP + 40 + rows * 17 + 10;
  const x = j => X[j];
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
      const { label, br, w } = chips[j][r];
      g += `<a href="#line=${l.i}&dir=0"><title>${esc(l.raw)}</title><rect x="${xc - w / 2}" y="${TOP + 37 + r * 17}" width="${w}" height="14" rx="3.5" fill="${l.color}"/>
        <text x="${xc}" y="${TOP + 47.5 + r * 17}" class="dg-badge" fill="${l.fg}">${esc(label)}${br ? `<tspan class="dg-br"> › ${esc(br)}</tspan>` : ''}</text></a>`;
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
  const heritage = window.Heritage ? Heritage.at(k) : null;
  setMain(`<div class="page-head station-head">
      ${heritage ? Heritage.sceneHTML(heritage) : sceneHTML(stationScene(k, lines), 'head-scene')}
      <div class="eyebrow">Station</div>
      <h1>${esc(stName(k))}</h1>
      <div class="st-meta">${ops.map(opPill).join(' ')}
        <span class="sep">·</span><span>${lines.length} line${lines.length === 1 ? '' : 's'}</span><span class="sep">·</span><span>${platforms} platform${platforms === 1 ? '' : 's'}</span>${typeof Access !== 'undefined' ? `<span class="sep">·</span>${Access.pill(k)}` : ''}</div>
      <div class="plan-btns"><button data-pfrom="${k}">Journey from here</button><button data-pto="${k}">Journey to here</button><a class="btn-link" href="#board=&st=${k}">Full departure board</a></div>
    </div>
    ${withEvents(() => eventBannerHTML(eventsAtStation(keys, 10)))}
    <div class="cols station-cols">
      <div>
        <div class="board compact"><div class="board-head"><div><div class="board-k">Next departures</div></div>${boardClock()}</div>
          ${boardBody(k, 8, 'dep')}</div>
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
        <div id="nearBox"></div>
        ${typeof Access !== 'undefined' ? Access.cardHTML(k) : ''}
        <div class="card" style="margin-top:24px"><h3>${named(k) ? 'Station name' : 'Name this station'} <small>${ST[k][0] ? 'from the game' : 'auto-named in the game'}</small></h3>
          <form class="rename" data-rename="${k}" style="padding:0 20px 18px">
            <input name="nm" value="${esc(named(k) ? stName(k) : '')}" placeholder="${ST[k][0] ? esc(ST[k][0]) : 'Give this station a name'}">
            <button type="submit">Save name</button></form></div>
      </div>
    </div>
    ${heritage ? Heritage.plaqueHTML(heritage) : ''}`);
  // sights and other places within a walk (places-data.js)
  loadPlaces().then(() => {
    const box = $('#nearBox'), l = box && state.stationPage === k ? around(k) : [];
    if (l.length) box.innerHTML = `<div class="card" style="margin-top:24px"><h3>What's around <small>walking</small></h3><div class="st-lines">${l.map(x =>
      `<a class="sg-row" href="#plan=&to=${encodeURIComponent(makePlace(x.name, x.lat, x.lon))}&t=${encodeURIComponent(nowHM())}"><span class="sg-t">${esc(x.name)}</span><span class="muted">${Math.max(1, Math.round(x.km * 1.38 / 4.7 * 60))} min walk</span></a>`).join('')}</div></div>`;
  });
  // map: the lines through here, nearby stations, and their live trains
  const map = baseMap();
  if (map) {
    const LF = window.L;
    for (const L of lines) L.dirs.slice(0, 1).forEach(d => {
      const p = trackPath(d.map(s => s.k));
      LF.polyline(p, { color: mapCasing(), weight: 8, opacity: .9 }).addTo(map);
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
  BOARD_TIMER = tickBoards(k, 'station');
  if (heritage) Heritage.stationShown(k);
}
