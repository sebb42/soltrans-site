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
      routes.push({ line: L.i, dir: di, stops: d.map(s => +s.k), arr: d.map(s => s.arr), dep: d.map(s => s.dep) });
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
      const S = S0.line ? S0.line(r.line) : S0;
      const i = Math.max(0, Math.ceil((t - S.first - r.dep[j]) / S.every));
      const t0 = S.first + i * S.every;
      return t0 <= S.last ? t0 : null;
    }

    // one RAPTOR run. starts: [[stop, time, label]]. Returns the Pareto journeys (one per ride count).
    function raptor(starts, targetSet, S) {
      const F = footpaths();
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
            if (t0 !== null && j > bj) {
              const a = t0 + r.arr[j];
              if (a < best[s] && a < tb) {
                tau[k][s] = a; best[s] = a; lab[k][s] = { k, type: 'ride', ri, t0, i: bj, j }; marked.add(s);
                if (targetSet.has(s)) tb = a;
              }
            }
            const prev = tau[k - 1][s];
            if (prev < Infinity && j < n - 1) {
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
              if (targetSet.has(s2)) tb = a;
            }
          }
        }
        // best arrival at the destination using at most k rides
        let tgt = -1;
        for (const s of targetSet) if (tau[k][s] < (tgt < 0 ? Infinity : tau[k][tgt])) tgt = s;
        if (tgt >= 0 && tau[k][tgt] < bestTarget) {
          bestTarget = tau[k][tgt];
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
      const F = footpaths();
      const origin = fromKeys.map(Number), targetSet = new Set(toKeys.map(Number));
      if (origin.some(o => targetSet.has(o))) return [];
      // access: start stations at offset 0, plus stations a short walk away
      const access = new Map();
      for (const o of origin) access.set(o, { off: 0, label: { type: 'origin' } });
      for (const o of origin) for (const [s, w0] of F[o]) {
        const w = w0;
        if (!access.has(s) || access.get(s).off > w) access.set(s, { off: w, label: { k: 0, type: 'foot', from: o, w } });
      }
      // every moment someone could leave the origin to catch a departure in the window
      const cand = new Set();
      for (const [s, { off }] of access) for (const [ri, j] of routesAt[s]) {
        const r = routes[ri], RS = S.line ? S.line(r.line) : S;
        for (let t0 = nextTrip(r, j, T + off, S); t0 !== null && t0 + r.dep[j] - off <= T + windowS; t0 += RS.every) {
          if (t0 > RS.last) break;
          cand.add(t0 + r.dep[j] - off);
        }
      }
      const found = new Map();
      for (const tau of [...cand].sort((a, b) => a - b)) {
        const starts = [...access].map(([s, a]) => [s, tau + a.off, a.label]);
        for (const j of raptor(starts, targetSet, S)) if (!found.has(j.key)) found.set(j.key, j);
      }
      // keep Pareto-optimal journeys (later departure, earlier arrival, fewer changes)
      // compared to the minute, as shown, so a few seconds never justify an extra change
      const all = [...found.values()].filter(j => j.dep >= T - 60);
      const mn = s => Math.round(s / 60);
      const keep = all.filter(j => !all.some(m => m !== j && mn(m.dep) >= mn(j.dep) && mn(m.arr) <= mn(j.arr) && m.changes <= j.changes &&
        (mn(m.dep) > mn(j.dep) || mn(m.arr) < mn(j.arr) || m.changes < j.changes)));
      // identical times and changes via different routes: keep one
      const seen = new Set();
      return keep.sort((a, b) => a.dep - b.dep || a.arr - b.arr || a.changes - b.changes)
        .filter(j => { const id = `${mn(j.dep)}|${mn(j.arr)}|${j.changes}`; if (seen.has(id)) return false; seen.add(id); return true; });
    }

    return { plan, routes };
  }

  if (typeof module !== 'undefined') module.exports = createPlanner;
  else window.createPlanner = createPlanner;
})();
