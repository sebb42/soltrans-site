// SolTrans fares, the way NIMBY Rails charges: every line has a base price plus a price per km, and each ride
// costs base + per-km × distance on that line. Prices per line come from settings.js (edit them in admin.html);
// a line without its own price uses the recommended one for its mode (metro, S-Bahn, ICE, …).
// On top of the game's fares the site adds what the game can't: kids, 1st class, returns, day caps and passes.
// Uses LINES, hav, modeOf, lineSettings from the other scripts (only once functions run).
const FARES = (() => {
  // ---------- recommended prices per mode ----------
  // A ladder modelled on real fares (LA Metro, BART, Metrolink, Amtrak, Swiss/German rail): the faster and
  // longer the service, the higher the base, and long-distance rates stay low enough that 500 km doesn't cost a fortune.
  // every: suggested minutes between trains.
  const RECOMMENDED = {
    tram:  { base: 1.75, km: 0.04, every: 10, why: 'Short hops: mostly the base price, a little for distance' },
    metro: { base: 1.50, km: 0.08, every: 6,  why: 'Low base so changing trains on the Grid costs little; distance part like BART' },
    air:   { base: 0,    km: 0,    every: 5,  why: 'Airport people movers are free (as at LAX); costs are covered by the airport' },
    x:     { base: 2.50, km: 0.08, every: 10, why: 'Cross-city express: a bit above metro, below S-Bahn per km' },
    s:     { base: 2.50, km: 0.10, every: 15, why: 'Commuter rail, close to Metrolink per km' },
    re:    { base: 3.00, km: 0.12, every: 30, why: 'Faster regional trains: slightly more than S per km' },
    ic:    { base: 8.00, km: 0.12, every: 60, why: 'Like Amtrak Pacific Surfliner: LA–San Diego about $30, clearly above RE' },
    ice:   { base: 9.00, km: 0.16, every: 60, why: 'High speed: LA–SF about $100, cheaper than flying (use about $0.13 on lines over 850 km)' },
  };
  const FIRST = 1.5;              // 1st class surcharge, on S-Bahn, RE, Crossrail, IC and ICE
  const FIRST_MODES = new Set(['s', 're', 'x', 'ic', 'ice']);
  const CHILD = 0.5;
  const RESERVATION = 5.00;       // seat reservation on ICE and long-distance trains
  // Fare caps and the City day ticket cover city lines only (metro, tram, airport shuttle), per city operator.
  // Crossrail, S-Bahn, RE and Alta always pay the fare; FreePass Local and HalfPass are for those riders.
  const CITY_MODES = new Set(['metro', 'tram', 'air']);
  const CAPS = { day: 7.50, week: 28.00, month: 100.00 };
  const PASSES = {
    freepass: { name: 'FreePass', price: { day: 49, month: 390, year: 3900 },
      blurb: 'Every train and tram in the SolTrans family, InterCity included, as often as you like. Half price on ICE.' },
    local: { name: 'FreePass Local', price: null, // per city, see LOCAL
      blurb: 'Everything one city operator runs: metro, tram, Crossrail, S-Bahn and RE, as often as you like.' },
    halfpass: { name: 'HalfPass', price: { month: 25, year: 250 },
      blurb: 'Half price on every single and return ticket, Alta included. Pays for itself in about four trips.' },
  };

  // FreePass Local per city operator: monthly price (annual = 10 months) and Local Day (weekends 40% off).
  // Priced from what a commuter would pay: about 30 typical regional trips a month, a Local Day about 3 trips.
  // Palm Springs has only trams, so its city day ticket already is the day pass.
  const LOCAL = {
    TLA: { month: 190, day: 20 }, TSF: { month: 180, day: 18 }, TSD: { month: 150, day: 16 }, TSC: { month: 170, day: 22 },
    UT: { month: 110, day: 12 }, TPS: { month: 70, day: null }, TLV: { month: 60, day: 8 },
  };
  PASSES.local.price = { month: Math.min(...Object.values(LOCAL).map(p => p.month)) }; // "from" price for lists
  const isWeekend = iso => [0, 6].includes(new Date(iso + 'T12:00').getDay());
  const WEEKEND = 0.6;
  function passPeriods(product, op) {
    if (product === 'halfpass') return ['month', 'year'];
    if (product === 'local' && !(LOCAL[op] || {}).day) return ['month', 'year'];
    return ['day', 'month', 'year'];
  }
  function passPrice(product, period, op, start) {
    if (product !== 'local') return PASSES[product].price[period];
    const p = LOCAL[op] || LOCAL.TLA;
    if (period === 'year') return p.month * 10;
    if (period === 'day' && start && isWeekend(start)) return Math.round(p.day * WEEKEND * 2) / 2;
    return p[period];
  }

  // ---------- operators ----------
  const OPS = {
    TLA: { name: 'Transit Los Angeles' },
    TSD: { name: 'Transit San Diego' },
    TPS: { name: 'Transit Palm Springs' },
    TSF: { name: 'Transit San Francisco' },
    TSC: { name: 'Transit Sacramento' },
    UT:  { name: 'Transit Utah' }, // name is a placeholder (WIP)
    TLV: { name: 'Transit Las Vegas' },
  };
  const ALTA = 'ALTA';
  const isAlta = L => /^(TSF )?(IC|ICE)\d/.test(L.code);
  const isICE = L => /ICE\d/.test(L.code);
  function opOf(L) {
    if (isAlta(L)) return ALTA;
    return { grid: 'TLA', cr: 'TLA', coast: 'TLA', tram: 'TLA', tsd: 'TSD', tps: 'TPS', tsf: 'TSF', tsc: 'TSC' }[L.group.id]
      || (/^TLV/.test(L.code) ? 'TLV' : L.group.id === 'mtn' ? 'UT' : 'TLA');
  }
  const opsWithLines = () => Object.entries(OPS).filter(([id]) => LINES.some(L => opOf(L) === id));
  const opAt = k => { const L = LINES.find(L => L.stops.some(s => s[0] === k)); return L ? opOf(L) : ALTA; };

  // ---------- price of one line ----------
  const recommended = L => RECOMMENDED[modeOf(L)];
  function lineFare(L) {
    const o = lineSettings(L), r = recommended(L);
    return { base: o.base ?? r.base, km: o.km ?? r.km };
  }
  // km along the line between stop positions i and j of direction d
  function rideKm(d, i, j) { let km = 0; for (let n = i + 1; n <= j; n++) km += hav(d[n - 1].k, d[n].k); return km; }
  const lineKm = L => Math.max(...L.dirs.map(d => rideKm(d, 0, d.length - 1)));
  const rideFare = (L, km) => { const f = lineFare(L); return Math.round((f.base + f.km * km) * 20) / 20; }; // to 5 cents

  // ---------- wallet helpers ----------
  const wallet = () => (typeof TICKETS !== 'undefined' ? TICKETS : []);
  const passesOn = date => wallet().filter(t => t.kind === 'pass' && t.start <= date && date <= t.end);
  function weekStart(iso) { const d = new Date(iso + 'T12:00'); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.toISOString().slice(0, 10); }
  // what one person already paid on an operator's local network in the day/week/month of `date`
  function spent(op, date) {
    const out = { day: 0, week: 0, month: 0 }, wk = weekStart(date);
    for (const t of wallet()) {
      if (t.kind === 'pass' || !t.local || !t.local[op] || !t.capped) continue;
      if (t.date === date) out.day += t.local[op];
      if (weekStart(t.date) === wk) out.week += t.local[op];
      if (t.date.slice(0, 7) === date.slice(0, 7)) out.month += t.local[op];
    }
    return out;
  }

  // ---------- quote a journey ----------
  // Each ride is priced on its own, as in the game. j: planner journey ·
  // o: { type: single|return|day, cls: 1|2, adults, kids, date, reservation }
  function quote(j, o) {
    const rides = j.legs.filter(x => !x.walk).map(x => {
      const L = LINES[x.line], km = rideKm(L.dirs[x.dir], x.i, x.j);
      // ld: long-distance line (set in the admin page, e.g. the Eureka trains): like Alta, not in FreePass Local, seats can be reserved
      return { L, op: opOf(L), km, first: FIRST_MODES.has(modeOf(L)), city: CITY_MODES.has(modeOf(L)), ice: isICE(L), ld: !!lineSettings(L).ld };
    });
    const allCity = rides.every(r => r.city);
    const hasAlta = rides.some(r => r.op === ALTA);
    const hasIce = rides.some(r => r.ice);
    const canReserve = rides.some(r => r.ice || r.ld);
    const type = o.type === 'day' && !allCity ? 'single' : o.type; // City day ticket: city lines only
    const passes = passesOn(o.date);
    const free = passes.find(p => p.product === 'freepass');
    const half = passes.find(p => p.product === 'halfpass');
    const others = Math.max(0, o.adults - 1) + o.kids * CHILD; // everyone except the pass holder
    const holder = o.adults >= 1 ? 1 : 0;
    const canCap = o.adults === 1 && o.kids === 0 && type === 'single';
    const round = v => Math.round(v * 100) / 100;

    let total = 0;
    const out = [], local = {}, dayDone = new Set();
    for (const r of rides) {
      let base = rideFare(r.L, r.km);
      let detail = `${r.L.badge} · ${Math.round(r.km)} km`;
      if (type === 'day') {
        // City day ticket: the day cap of each city operator, charged once
        base = dayDone.has(r.op) ? 0 : CAPS.day; dayDone.add(r.op);
        detail += ' · City day ticket';
      }
      if (o.cls === 1 && r.first) { base *= FIRST; detail += ' · 1st class'; }
      if (type === 'return') base *= 2;
      const notes = [];
      let mine = base; // the pass holder (first adult)
      if (holder) {
        if (free && !r.ice) { mine = 0; notes.push('FreePass'); }
        else if (free) { mine = base / 2; notes.push('FreePass: ICE −50%'); }
        else if (r.op !== ALTA && !r.ld && passes.some(x => x.product === 'local' && x.op === r.op)) { mine = 0; notes.push('FreePass Local'); }
        else if (half && type !== 'day') { mine = base / 2; notes.push('HalfPass −50%'); }
        if (canCap && r.city && mine > 0) {
          const s = spent(r.op, o.date), now = local[r.op] || 0;
          const room = Math.max(0, Math.min(CAPS.day - s.day, CAPS.week - s.week, CAPS.month - s.month) - now);
          if (room < mine) { notes.push(room === 0 ? 'Capped: free for the rest of the period' : `Capped (saves $${(mine - room).toFixed(2)})`); mine = room; }
        }
      }
      const amount = round(mine * holder + base * others);
      if (r.city) local[r.op] = round((local[r.op] || 0) + mine * holder); // counts toward the city cap
      total += amount;
      out.push({ op: r.op, label: r.op === ALTA ? (isICE(r.L) ? 'Alta ICE' : 'Alta InterCity') : OPS[r.op].name, detail, amount, notes, lines: [r.L] });
    }
    let reservation = 0;
    if (canReserve && o.reservation) { reservation = RESERVATION * (o.adults + o.kids) * (type === 'return' ? 2 : 1); total += reservation; }
    return { total: round(total), parts: out, reservation, hasAlta, hasIce, canReserve, type, local, capped: canCap, dayOK: allCity,
      noFirst: !rides.some(r => r.first) };
  }

  return { OPS, PASSES, LOCAL, WEEKEND, passPrice, passPeriods, isWeekend, CAPS, CITY_MODES, RESERVATION, FIRST, CHILD, RECOMMENDED, ALTA,
    opOf, opAt, opsWithLines, quote, passesOn, isAlta, lineFare, lineKm, rideKm, rideFare, recommended };
})();
