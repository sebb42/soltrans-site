// SolTrans fares: local zones per city operator, distance fares on Alta (IC/ICE), fare caps and passes.
// Placeholder prices until the real ones are set: change the constants below.
// Uses LINES, ST, AT, hav, stName from app.js and TICKETS from tickets.js (only once functions run).
const FARES = (() => {
  // ---------- price list ----------
  const LOCAL_BASE = 2.50;        // Zone 1, and any trip within one zone
  const PER_ZONE = 1.50;          // each extra zone passed through
  const ALTA_BASE = 6.00, ALTA_PER_KM = 0.10, ICE_FACTOR = 1.3, RESERVATION = 5.00;
  const FIRST_LOCAL = 1.5, FIRST_ALTA = 1.6;   // 1st class surcharge (no 1st class inside Zone 1)
  const CHILD = 0.5;
  const ZONE1_KM = 12, RING_KM = 25, MAX_ZONE = 9; // Zone 1 within 12 km of the hub (or on an urban line), then a new zone every 25 km
  const CAPS = { day: [7.50, 12.00], week: [30.00, 45.00], month: [150.00, 220.00] }; // [Zone 1 only, any zones]
  const PASSES = {
    freepass: { name: 'FreePass', price: { month: 390, year: 3900 },
      blurb: 'Every train, tram and Alta service in the SolTrans family, as often as you like.' },
    local: { name: 'FreePass Local', price: { month: 190, year: 1900 },
      blurb: 'Your whole city network, all zones, as often as you like.' },
    halfpass: { name: 'HalfPass', price: { month: 25, year: 250 },
      blurb: 'Half price on every single and return ticket, Alta included. Pays for itself in about four trips.' },
  };

  // ---------- operators ----------
  const OPS = {
    TLA: { name: 'Transit Los Angeles', hub: 'Union Station', urban: /^([A-P]\d?|T\d|LAX)/ },
    TSD: { name: 'Transit San Diego', hub: 'San Diego', urban: /^VM/ },
    TPS: { name: 'Transit Palm Springs', hub: 'Palm Springs Central', urban: null },
    TSF: { name: 'Transit San Francisco', hub: 'Transbay Transit Center', urban: /^(MUNI|OAK)/ },
    TSC: { name: 'Transit Sacramento', hub: null, urban: null },
    UT:  { name: 'Transit Utah', hub: 'Salt Lake Central', urban: /^(UTA|SLC Emma|PC)/ }, // name is a placeholder (WIP)
    TLV: { name: 'Transit Las Vegas', hub: 'Las Vegas Station', urban: null },
  };
  const ALTA = 'ALTA';
  const isAlta = L => /^(TSF )?(IC|ICE)\d/.test(L.code);
  const isICE = L => /ICE\d/.test(L.code);
  function opOf(L) {
    if (isAlta(L)) return ALTA;
    return { grid: 'TLA', cr: 'TLA', coast: 'TLA', tram: 'TLA', tsd: 'TSD', tps: 'TPS', tsf: 'TSF', tsc: 'TSC' }[L.group.id]
      || (/^TLV/.test(L.code) ? 'TLV' : L.group.id === 'mtn' ? 'UT' : 'TLA');
  }

  // zone of every station, per operator
  let ZONES = null;
  function zones() {
    if (ZONES) return ZONES;
    ZONES = {};
    for (const [op, o] of Object.entries(OPS)) {
      const ls = LINES.filter(L => opOf(L) === op);
      const count = {};
      ls.forEach(L => new Set(L.stops.map(s => s[0])).forEach(k => count[k] = (count[k] || 0) + 1));
      const keys = Object.keys(count);
      if (!keys.length) continue;
      let hub = o.hub && keys.find(k => stName(k) === o.hub);
      if (!hub) hub = keys.reduce((a, b) => count[b] > count[a] ? b : a);
      o.hubKey = hub;
      const urban = new Set();
      if (o.urban) ls.filter(L => o.urban.test(L.code)).forEach(L => L.stops.forEach(s => urban.add(s[0])));
      const z = {};
      for (const k of keys) {
        const d = hav(k, hub);
        z[k] = urban.has(k) || d <= ZONE1_KM ? 1 : Math.min(MAX_ZONE, 2 + Math.floor((d - ZONE1_KM) / RING_KM));
      }
      ZONES[op] = z;
    }
    return ZONES;
  }
  const zonesAt = k => Object.entries(zones()).filter(([, z]) => z[k]).map(([op, z]) => ({ op, name: OPS[op].name, zone: z[k] }));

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
  // j: planner journey · o: { type: single|return|day, cls: 1|2, adults, kids, date, reservation }
  function quote(j, o) {
    const rides = j.legs.filter(x => !x.walk);
    const parts = [];
    for (const x of rides) {
      const L = LINES[x.line], op = opOf(L), d = L.dirs[x.dir], visited = d.slice(x.i, x.j + 1).map(s => s.k);
      const last = parts[parts.length - 1];
      const part = last && last.op === op ? last : null;
      if (op === ALTA) {
        let km = 0; for (let n = 1; n < visited.length; n++) km += hav(visited[n - 1], visited[n]);
        if (part) { part.km += km; part.ice ||= isICE(L); part.lines.push(L); }
        else parts.push({ op, km, ice: isICE(L), lines: [L] });
      } else {
        const z = visited.map(k => (zones()[op] || {})[k] || 1);
        if (part) { z.forEach(v => part.zs.add(v)); part.lines.push(L); part.lastZ = z[z.length - 1]; }
        else parts.push({ op, zs: new Set(z), lines: [L], firstZ: z[0], lastZ: z[z.length - 1] });
      }
    }
    const hasAlta = parts.some(p => p.op === ALTA);
    const hasIce = parts.some(p => p.op === ALTA && p.ice);
    const type = o.type === 'day' && hasAlta ? 'single' : o.type;
    const passes = passesOn(o.date);
    const free = passes.find(p => p.product === 'freepass');
    const half = passes.find(p => p.product === 'halfpass');
    const others = Math.max(0, o.adults - 1) + o.kids * CHILD; // everyone except the pass holder
    const holder = o.adults >= 1 ? 1 : 0;
    const canCap = o.adults === 1 && o.kids === 0 && type === 'single';
    const round = v => Math.round(v * 100) / 100;

    let total = 0;
    const out = [], local = {};
    for (const p of parts) {
      let base, label, detail;
      if (p.op === ALTA) {
        base = Math.round((ALTA_BASE + ALTA_PER_KM * p.km) * (p.ice ? ICE_FACTOR : 1) * (o.cls === 1 ? FIRST_ALTA : 1) * 10) / 10;
        label = p.ice ? 'Alta ICE' : 'Alta InterCity';
        detail = `${Math.round(p.km)} km${o.cls === 1 ? ' · 1st class' : ''}`;
      } else {
        // every zone the trip passes through counts (so a long ride across the outer zones isn't one flat fare)
        // lowest fare guarantee: start and end in Zone 1 = Zone 1 fare, whatever route the train takes
        if (p.firstZ === 1 && p.lastZ === 1) p.zs = new Set([1]);
        p.zmin = Math.min(...p.zs); p.zmax = Math.max(...p.zs);
        const tier = p.zmax > 1 ? 1 : 0;
        base = type === 'day' ? CAPS.day[tier] : LOCAL_BASE + PER_ZONE * (p.zs.size - 1);
        if (o.cls === 1 && p.zmax > 1) base *= FIRST_LOCAL;
        label = OPS[p.op].name;
        detail = (p.zmin === p.zmax ? `Zone ${p.zmin}` : `Zones ${p.zmin}–${p.zmax}`) + (type === 'day' ? ' · day pass' : '');
        p.tier = tier;
      }
      if (type === 'return') base *= 2;
      const notes = [];
      // the pass holder (first adult)
      let mine = base;
      if (holder) {
        if (free) { mine = 0; notes.push('FreePass'); }
        else if (p.op !== ALTA && passes.some(x => x.product === 'local' && x.op === p.op)) { mine = 0; notes.push('FreePass Local'); }
        else if (half && type !== 'day') { mine = base / 2; notes.push('HalfPass −50%'); }
        if (canCap && p.op !== ALTA && mine > 0) {
          const s = spent(p.op, o.date), c = p.tier;
          const room = Math.max(0, Math.min(CAPS.day[c] - s.day, CAPS.week[c] - s.week, CAPS.month[c] - s.month));
          if (room < mine) { notes.push(room === 0 ? 'Capped: free for the rest of the period' : `Capped (saves $${(mine - room).toFixed(2)})`); mine = room; }
        }
      }
      const amount = round(mine * holder + base * others);
      if (p.op !== ALTA) local[p.op] = round((local[p.op] || 0) + mine * holder);
      total += amount;
      out.push({ op: p.op, label, detail, amount, notes, lines: p.lines });
    }
    let reservation = 0;
    if (hasIce && o.reservation) { reservation = RESERVATION * (o.adults + o.kids) * (type === 'return' ? 2 : 1); total += reservation; }
    return { total: round(total), parts: out, reservation, hasAlta, hasIce, type, local, capped: canCap,
      onlyZone1: parts.every(p => p.op !== ALTA && Math.max(...p.zs) === 1) };
  }

  return { OPS, PASSES, CAPS, LOCAL_BASE, PER_ZONE, ALTA_BASE, ALTA_PER_KM, ICE_FACTOR, RESERVATION, ZONE1_KM, RING_KM,
    opOf, zonesAt, zones, quote, passesOn, isAlta };
})();
