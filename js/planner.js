// Journey planner for SolTrans: finds connections between two stations on a fictional timetable.
//
// Timetable model (same as the per-line timetable in index.html): every line direction runs a trip
// from its first stop at `first`, then every `every` seconds until `last`. Run and dwell times per
// stop come from the save. Changing trains at a station takes `change` seconds; walking between
// stations less than WALK_M metres apart is allowed too.
//
// Routing is RAPTOR (round-based: round k = k rides), run over every departure in a time window
// ("range RAPTOR"). The result is the set of Pareto-optimal journeys: none departs earlier, arrives
// later and changes more often than another one.
//
// Step-free journeys: pass S.access(station, platform) -> true if you can get on or off there without steps.
// The planner then only boards and leaves trains at such platforms (riding through any station is fine).
// Only some lines (surf racks): pass S.uses(line index) -> false for a line to leave out.
//
// Door to door: an end can be a place instead of a station. Then fromKeys / toKeys is a list of { k, off, pen, leg }: the
// stations it can use, the seconds it takes to get there (or from there), a handicap that only counts when journeys are
// compared (a car has to be worth it), and whatever the caller wants to find back as j.first / j.last (door.js). The
// journey itself stays station to station: dep and arr are the trains', doorDep(j) and doorArr(j) the whole trip's.
(function () {
  const WALK_M = 400;          // max walking transfer between two stations (straight line)
  const WALK_MPS = 1.25 / 1.3; // 4.5 km/h, with 30% detour on the straight-line distance
  const MAX_RIDES = 6;

  function createPlanner({ lines, nStations, distKm, lat }) {
    const NS = nStations;

    // one "route" per line direction
    const routes = [];
    for (const L of lines) L.dirs.forEach((d, di) => {
      if (d.length < 2) return;
      routes.push({ line: L.i, dir: di, stops: d.map(s => +s.k), pl: d.map(s => +s.pl || 1), arr: d.map(s => s.arr), dep: d.map(s => s.dep) });
    });
    const routesAt = Array.from({ length: NS }, () => []);
    routes.forEach((r, ri) => r.stops.forEach((s, j) => { if (j < r.stops.length - 1) routesAt[s].push([ri, j]); }));

    // walking transfers, computed on first use (all pairs is ~800k distance checks)
    let foot = null;
    function footpaths() {
      if (foot) return foot;
      foot = Array.from({ length: NS }, () => []);
      // sweep stations sorted by latitude; only pairs within WALK_M north-south can be close enough
      const byLat = Array.from({ length: NS }, (_, i) => i).sort((a, b) => lat(a) - lat(b));
      const dLat = WALK_M / 111000;
      for (let x = 0; x < NS; x++) for (let y = x + 1; y < NS && lat(byLat[y]) - lat(byLat[x]) <= dLat; y++) {
        const a = byLat[x], b = byLat[y];
        const m = distKm(a, b) * 1000;
        if (m <= WALK_M) {
          const w = Math.round(m / WALK_MPS) + 60;
          foot[a].push([b, w]); foot[b].push([a, w]);
        }
      }
      return foot;
    }

    // earliest trip of route r that leaves stop position j at or after time t; returns its start time
    function nextTrip(r, j, t, S0) {
      if (S0.uses && !S0.uses(r.line)) return null;
      const S = S0.line ? S0.line(r.line) : S0;
      const i = Math.max(0, Math.ceil((t - S.first - r.dep[j]) / S.every));
      const t0 = S.first + i * S.every;
      return t0 <= S.last ? t0 : null;
    }

    // one RAPTOR run. starts: [[stop, time, label]]. Returns the Pareto journeys (one per ride count).
    function raptor(starts, targets, S, place) {
      const F = footpaths(), ok = S.access || null;
      const tau = [new Float64Array(NS).fill(Infinity)], lab = [new Array(NS)];
      const best = new Float64Array(NS).fill(Infinity);
      let marked = new Set();
      for (const [s, t, l] of starts) if (t < tau[0][s]) { tau[0][s] = t; best[s] = t; lab[0][s] = l; marked.add(s); }

      const out = [];
      let bestTarget = Infinity;
      for (let k = 1; k <= MAX_RIDES && marked.size; k++) {
        tau[k] = Float64Array.from(tau[k - 1]); lab[k] = lab[k - 1].slice();
        const Q = new Map();
        for (const s of marked) for (const [ri, j] of routesAt[s]) { const q = Q.get(ri); if (q === undefined || j < q) Q.set(ri, j); }
        marked = new Set();
        let tb = bestTarget;

        for (const [ri, p] of Q) {
          const r = routes[ri], n = r.stops.length;
          let t0 = null, bj = -1;
          for (let j = p; j < n; j++) {
            const s = r.stops[j];
            if (t0 !== null && j > bj && (!ok || ok(s, r.pl[j]))) {
              const a = t0 + r.arr[j];
              if (a < best[s] && a < tb) {
                tau[k][s] = a; best[s] = a; lab[k][s] = { k, type: 'ride', ri, t0, i: bj, j }; marked.add(s);
                if (targets.has(s)) tb = Math.min(tb, a + targets.get(s).cost);
              }
            }
            const prev = tau[k - 1][s];
            if (prev < Infinity && j < n - 1 && (!ok || ok(s, r.pl[j]))) {
              const pl = lab[k - 1][s];
              const ready = prev + (pl && pl.type === 'ride' ? S.change : 0);
              if (t0 === null || ready <= t0 + r.dep[j]) {
                const nt = nextTrip(r, j, ready, S);
                if (nt !== null && (t0 === null || nt < t0)) { t0 = nt; bj = j; }
              }
            }
          }
        }
        // walk from stations reached by train this round
        for (const s of [...marked]) {
          const l = lab[k][s];
          if (!l || l.type !== 'ride') continue;
          for (const [s2, w0] of F[s]) {
            const a = tau[k][s] + Math.max(w0, S.change);
            if (a < best[s2] && a < tb) {
              tau[k][s2] = a; best[s2] = a; lab[k][s2] = { k, type: 'foot', from: s, w: Math.max(w0, S.change) }; marked.add(s2);
              if (!place && targets.has(s2)) tb = a;
            }
          }
        }
        // best arrival at the destination using at most k rides
        let tgt = -1, least = Infinity;
        for (const [s, { cost }] of targets) {
          if (place && (lab[k][s] || {}).type !== 'ride') continue; // walking on from the last station is what `off` is for
          if (tau[k][s] + cost < least) { least = tau[k][s] + cost; tgt = s; }
        }
        if (tgt >= 0 && least < bestTarget) {
          bestTarget = least;
          const j = rebuild(lab, k, tgt);
          if (j) out.push(j);
        }
      }
      return out;
    }

    function rebuild(lab, k, s) {
      const back = [];
      for (let guard = 0; guard < 64; guard++) {
        const l = lab[k][s];
        if (!l || l.type === 'origin') break;
        if (l.type === 'foot') { back.push({ walk: true, from: l.from, to: s, w: l.w }); s = l.from; k = l.k; continue; }
        const r = routes[l.ri];
        back.push({ ri: l.ri, line: r.line, dir: r.dir, t0: l.t0, i: l.i, j: l.j,
          from: r.stops[l.i], to: r.stops[l.j], dep: l.t0 + r.dep[l.i], arr: l.t0 + r.arr[l.j] });
        s = r.stops[l.i]; k = l.k - 1;
      }
      const legs = back.reverse();
      if (!legs.some(x => !x.walk)) return null;
      // place walks in time: after the previous ride, or right before the first one
      legs.forEach((x, n) => {
        if (!x.walk) return;
        if (n > 0) { x.dep = legs[n - 1].arr; x.arr = x.dep + x.w; }
        else { x.arr = legs[n + 1].dep - 60; x.dep = x.arr - x.w; }
      });
      const rides = legs.filter(x => !x.walk);
      return {
        legs, dep: legs[0].dep, arr: legs[legs.length - 1].arr, changes: rides.length - 1,
        key: legs.map(x => x.walk ? `w${x.from}-${x.to}` : `${x.ri}@${x.t0}:${x.i}-${x.j}`).join('|'),
      };
    }

    // all good connections from any of `fromKeys` to any of `toKeys`, departing in [T, T + windowS]
    function plan(fromKeys, toKeys, T, S, windowS = 2 * 3600) {
      const F = footpaths(), ends = l => l.map(x => typeof x === 'object' ? { ...x, k: +x.k, cost: x.off + (x.pen || 0) } : { k: +x, off: 0, cost: 0 });
      const origin = ends(fromKeys), targets = new Map(ends(toKeys).map(x => [x.k, x]));
      const doorA = fromKeys.some(x => typeof x === 'object'), doorB = toKeys.some(x => typeof x === 'object');
      if (!doorA && !doorB && origin.some(o => targets.has(o.k))) return [];
      // access: start stations at offset 0, plus stations a short walk away. From a place: the stations given, as they are
      const access = new Map();
      for (const o of origin) access.set(o.k, { off: o.off, pen: o.pen || 0, end: o, label: { type: 'origin' } });
      if (!doorA) for (const { k: o } of origin) for (const [s, w0] of F[o]) {
        const w = w0;
        if (!access.has(s) || access.get(s).off > w) access.set(s, { off: w, pen: 0, label: { k: 0, type: 'foot', from: o, w } });
      }
      // every moment someone could leave the origin to catch a departure in the window
      const cand = new Set();
      for (const [s, { off, pen }] of access) for (const [ri, j] of routesAt[s]) {
        const r = routes[ri], RS = S.line ? S.line(r.line) : S;
        for (let t0 = nextTrip(r, j, T + off, S); t0 !== null && t0 + r.dep[j] - off <= T + windowS; t0 += RS.every) {
          if (t0 > RS.last) break;
          const t = t0 + r.dep[j] - off - pen;
          cand.add(doorA ? Math.floor(t / 60) * 60 : t); // many stations, many departures: once a minute is enough
        }
      }
      const found = new Map();
      for (const tau of [...cand].sort((a, b) => a - b)) {
        const starts = [...access].map(([s, a]) => [s, Math.max(tau + a.pen, T) + a.off, a.label]);
        for (const j of raptor(starts, targets, S, doorB)) {
          if (found.has(j.key)) continue;
          const a = doorA && access.get(+j.legs[0].from).end, b = doorB && targets.get(+j.legs[j.legs.length - 1].to);
          j.go = j.dep - (a ? a.cost : 0); j.there = j.arr + (b ? b.cost : 0); // what journeys are compared by
          if (a) j.first = a.leg; if (b) j.last = b.leg;
          found.set(j.key, j);
        }
      }
      // keep Pareto-optimal journeys (later departure, earlier arrival, fewer changes)
      // compared to the minute, as shown, so a few seconds never justify an extra change
      const all = [...found.values()].filter(j => j.dep - (doorA ? access.get(+j.legs[0].from).off : 0) >= T - 60);
      const mn = s => Math.round(s / 60);
      const keep = all.filter(j => !all.some(m => m !== j && mn(m.go) >= mn(j.go) && mn(m.there) <= mn(j.there) && m.changes <= j.changes &&
        (mn(m.go) > mn(j.go) || mn(m.there) < mn(j.there) || m.changes < j.changes)));
      // identical times and changes via different routes: keep one
      const seen = new Set();
      return keep.sort((a, b) => a.go - b.go || a.there - b.there || a.changes - b.changes)
        .filter(j => { const id = `${mn(j.go)}|${mn(j.there)}|${j.changes}`; if (seen.has(id)) return false; seen.add(id); return true; });
    }

    // "arrive by": connections that reach the destination by T, the latest departures first in line. Searches the
    // departures before T, widening the window for long trips until a few connections are found.
    function planArriveBy(fromKeys, toKeys, T, S, n = 6) {
      let found = [];
      const off = new Map(toKeys.filter(x => typeof x === 'object').map(x => [+x.k, x.off])), end = j => j.arr + (off.get(+j.legs[j.legs.length - 1].to) || 0);
      for (const h of [3, 8, 20]) {
        const start = Math.max(0, T - h * 3600);
        found = plan(fromKeys, toKeys, start, S, T - start).filter(j => end(j) <= T);
        if (found.length >= 3 || start === 0) break;
      }
      // the same arrival reached by leaving later is the better choice: drop journeys that a later one beats
      const best = found.filter(j => !found.some(m => m !== j && m.go >= j.go && m.there <= j.there && m.changes <= j.changes &&
        (m.go > j.go || m.there < j.there || m.changes < j.changes)));
      return best.slice(-n);
    }

    return { plan, planArriveBy, routes };
  }

  if (typeof module !== 'undefined') module.exports = createPlanner;
  else window.createPlanner = createPlanner;
})();
