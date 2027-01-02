// The Grid map: a Tube-style schematic of The Grid and Crossrail.
//
//   1. graph     stations and the line sections between them, from data.js (express hops folded onto the
//                stopping line, so an X1 that skips a stop is drawn on top of the X1 that calls there)
//   2. chains    runs of stations between junctions
//   3. layout    junctions sit where tubemap-config.js puts them (a hand-drawn design on a 45-degree grid);
//                each chain follows its bend points, and the stations in between are spaced evenly.
//                A junction that's new in the game and not in the config yet is placed from its real position.
//   4. drawing   parallel lines in a sensible order, interchange marks, regional rail symbols,
//                labels that avoid each other, and schematic geography: coast, rivers, hills, place names
//
// Open map.html?edit to drag junctions; the config text for the new positions appears on the right.
(function () {
'use strict';
const CFG = window.TUBEMAP_CONFIG;
const EDIT = new URLSearchParams(location.search).has('edit');

// sizes, in grid units
const LW = 0.17;            // line width
const SLOT = 0.2;           // distance between parallel lines
const FONT = 0.36;          // label size
const DIRS = { e: [1, 0], se: [1, 1], s: [0, 1], sw: [-1, 1], w: [-1, 0], nw: [-1, -1], n: [0, -1], ne: [1, -1] };

const lat0 = 34.0, COS0 = Math.cos(lat0 * Math.PI / 180);
const proj = k => [(ST[k][2] + 118.25) * 111.32 * COS0, -(ST[k][1] - lat0) * 110.57]; // km, y down
const label = k => nameOf(k) || '';
const FONT_FAMILY = CFG.font || '"DM Sans", system-ui, sans-serif';
const TILT = CFG.tiltLabels !== false; // the Tube map keeps every name level
const shown = k => (CFG.short || {})[label(k)] || label(k); // the name printed on the map (short names for tight spots)

// ---------- small vector helpers ----------
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
const mul = (a, s) => [a[0] * s, a[1] * s];
const len = a => Math.hypot(a[0], a[1]);
const norm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l]; };
const cross = (a, b) => a[0] * b[1] - a[1] * b[0];
const leftN = d => [d[1], -d[0]]; // left of travel direction d, with y pointing down
const near = (a, b) => Math.abs(a - b) < 1e-6;
const isOcti = (dx, dy) => near(dx, 0) || near(dy, 0) || near(Math.abs(dx), Math.abs(dy));
function distSeg(p, a, b) {
  const d = sub(b, a), L2 = d[0] * d[0] + d[1] * d[1];
  const t = L2 ? Math.max(0, Math.min(1, ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / L2)) : 0;
  return len(sub(p, add(a, mul(d, t))));
}

// =====================================================================================================
// 1. graph
// =====================================================================================================
const ML = [];          // map lines: {id, color, srcs: [LINES], badge}
const EXTRA = (CFG.extra || []).map(x => ({ ...x, re: new RegExp(x.match) }));
for (const L of LINES) {
  const ex = EXTRA.find(x => x.re.test(L.code));
  if (!ex && !CFG.color.includes(L.group.id)) continue;
  const key = ex ? 'extra|' + ex.match : L.group.id + '|' + L.color.toLowerCase(); // lines sharing a colour (E1/E2, X1A/B/C) are one map line
  let m = ML.find(x => x.id === key);
  if (!m) ML.push(m = { id: key, color: ex ? ex.color : L.color, srcs: [], group: L.group, extra: ex || null });
  m.srcs.push(L);
}
ML.forEach(m => {
  const b = m.srcs.map(L => L.badge);
  let p = b[0]; b.forEach(x => { while (!x.startsWith(p)) p = p.slice(0, -1); });
  m.badge = m.extra?.badge || p.replace(/[A-Z]$/, s => b.length > 1 && /\d/.test(p) ? '' : s) || b[0];
  m.title = m.extra?.title || m.srcs[0].title;
  m.thin = !!m.extra?.thin;
});
ML.sort((a, b) => (!!a.extra - !!b.extra) || GROUPS.indexOf(a.group) - GROUPS.indexOf(b.group) || byLineOrder(a.srcs[0], b.srcs[0]));
ML.forEach((m, i) => m.n = i);

const EDGES = new Map(); // "a|b" -> {a, b, mls: Set}
const ekey = (a, b) => a < b ? a + '|' + b : b + '|' + a;
const mlAdj = new Map(); // ml -> Map(node -> Set(node))
const SEQS = [];         // {ml, seq: [keys]} per line direction
function addEdge(m, a, b) {
  const k = ekey(a, b);
  let e = EDGES.get(k);
  if (!e) EDGES.set(k, e = { a: a < b ? a : b, b: a < b ? b : a, mls: new Set() });
  e.mls.add(m);
  if (!mlAdj.has(m)) mlAdj.set(m, new Map());
  const A = mlAdj.get(m);
  (A.get(a) || A.set(a, new Set()).get(a)).add(b);
  (A.get(b) || A.set(b, new Set()).get(b)).add(a);
}
for (const m of ML) for (const L of m.srcs) for (const dir of L.dirs) {
  const seq = dir.map(s => s.k).filter((k, i, a) => i === 0 || k !== a[i - 1]);
  if (seq.length < 2) continue;
  SEQS.push({ m, seq });
  for (let i = 1; i < seq.length; i++) addEdge(m, seq[i - 1], seq[i]);
}

// fold express hops onto the stopping line, so they share one drawn line
const DETOUR = new Map(); // ml.id + ekey -> [a ... b]
function shortPath(m, a, b, skipKey, maxKm) {
  const A = mlAdj.get(m), dist = new Map([[a, 0]]), prev = new Map(), todo = [a];
  while (todo.length) {
    todo.sort((x, y) => dist.get(y) - dist.get(x));
    const u = todo.pop();
    if (u === b) break;
    for (const v of A.get(u) || []) {
      if (ekey(u, v) === skipKey || !EDGES.get(ekey(u, v))?.mls.has(m)) continue;
      const d = dist.get(u) + hav(u, v);
      if (d > maxKm || d >= (dist.has(v) ? dist.get(v) : Infinity)) continue;
      dist.set(v, d); prev.set(v, u); todo.push(v);
    }
  }
  if (!prev.has(b)) return null;
  const path = [b];
  while (path[path.length - 1] !== a) path.push(prev.get(path[path.length - 1]));
  return path.reverse();
}
[...EDGES.entries()].sort((x, y) => hav(y[1].a, y[1].b) - hav(x[1].a, x[1].b)).forEach(([k, e]) => {
  for (const m of [...e.mls]) {
    if (m.extra) continue; // people movers stop everywhere they go; there are no express hops to fold
    const p = shortPath(m, e.a, e.b, k, hav(e.a, e.b) * 1.25 + 0.2);
    if (p && p.length > 2) { e.mls.delete(m); DETOUR.set(m.id + '#' + k, p); }
  }
  if (!e.mls.size) EDGES.delete(k);
});
function expand(m, seq) { // a line's stop list with folded hops replaced by the path they now follow
  const out = [seq[0]];
  for (let i = 1; i < seq.length; i++) {
    const d = DETOUR.get(m.id + '#' + ekey(seq[i - 1], seq[i]));
    if (d) (d[0] === seq[i - 1] ? d : [...d].reverse()).slice(1).forEach(k => out.push(k));
    else out.push(seq[i]);
  }
  return out;
}

const ADJ = new Map(); // node -> Map(node -> edge)
for (const e of EDGES.values()) {
  (ADJ.get(e.a) || ADJ.set(e.a, new Map()).get(e.a)).set(e.b, e);
  (ADJ.get(e.b) || ADJ.set(e.b, new Map()).get(e.b)).set(e.a, e);
}
const NODES = [...ADJ.keys()];
const nodeSet = new Set(NODES);
const byName = {};
NODES.forEach(k => { const n = label(k); if (n) (byName[n] ||= []).push(k); });
const ref = r => nodeSet.has(String(r)) ? String(r) : (byName[r] || [])[0] || null;
const refName = k => (byName[label(k)] || []).length === 1 ? label(k) : k;

const WALK = (CFG.walk || []).map(([a, b]) => [ref(a), ref(b)]).filter(([a, b]) => a && b && a !== b);
const LAYOUT = {}; // node -> designed grid position
for (const [r, p] of Object.entries(CFG.layout || {})) { const k = ref(r); if (k) LAYOUT[k] = p; else console.warn('Grid map: no station called', r); }

// =====================================================================================================
// 2. chains
// =====================================================================================================
const lineSet = e => [...e.mls].map(m => m.n).sort((a, b) => a - b).join(',');
const KEY = new Set(Object.keys(LAYOUT));
for (const k of NODES) {
  const nb = [...ADJ.get(k).values()];
  if (nb.length !== 2 || lineSet(nb[0]) !== lineSet(nb[1])) KEY.add(k);
}
const CHAINS = [], chainAt = new Map(); // node -> Map(next node -> chain)
const seenE = new Set();
function walkChain(k, nb) {
  const nodes = [k, nb];
  seenE.add(ekey(k, nb));
  while (!KEY.has(nodes[nodes.length - 1])) {
    const cur = nodes[nodes.length - 1], prev = nodes[nodes.length - 2];
    const nx = [...ADJ.get(cur).keys()].find(x => x !== prev);
    seenE.add(ekey(cur, nx));
    nodes.push(nx);
  }
  const e = ADJ.get(k).get(nb);
  const c = { id: CHAINS.length, nodes, A: k, B: nodes[nodes.length - 1], mls: [...e.mls].sort((x, y) => x.n - y.n), hops: nodes.length - 1 };
  CHAINS.push(c);
  (chainAt.get(c.A) || chainAt.set(c.A, new Map()).get(c.A)).set(nodes[1], c);
  (chainAt.get(c.B) || chainAt.set(c.B, new Map()).get(c.B)).set(nodes[nodes.length - 2], c);
}
for (const k of KEY) for (const nb of (ADJ.get(k) || new Map()).keys()) if (!seenE.has(ekey(k, nb))) walkChain(k, nb);
for (const e of EDGES.values()) if (!seenE.has(ekey(e.a, e.b))) { KEY.add(e.a); for (const nb of ADJ.get(e.a).keys()) if (!seenE.has(ekey(e.a, nb))) walkChain(e.a, nb); }
const KEYS = [...KEY].filter(k => nodeSet.has(k));
const chainsOf = new Map(KEYS.map(k => [k, [...(chainAt.get(k) || new Map()).values()]]));

// each line's way through the chains (for line order and drawing)
const TRAV = []; // {m, steps: [{c, fwd}]}
const travSeen = new Set();
for (const { m, seq } of SEQS) {
  const s = expand(m, seq);
  const steps = [];
  let i = 0;
  while (i < s.length - 1 && !KEY.has(s[i])) i++; // start at a junction
  while (i < s.length - 1) {
    const c = chainAt.get(s[i])?.get(s[i + 1]);
    if (!c) { i++; continue; }
    steps.push({ c, fwd: c.A === s[i] && c.nodes[1] === s[i + 1] });
    i += c.hops;
  }
  const sig = m.id + ':' + steps.map(x => x.c.id + (x.fwd ? '+' : '-')).join(',');
  const rsig = m.id + ':' + [...steps].reverse().map(x => x.c.id + (x.fwd ? '-' : '+')).join(',');
  if (steps.length && !travSeen.has(sig) && !travSeen.has(rsig)) { travSeen.add(sig); TRAV.push({ m, steps }); }
}

// =====================================================================================================
// 3. layout
// =====================================================================================================
const P = {}; // key node -> [x, y]
KEYS.forEach(k => { if (LAYOUT[k]) P[k] = [...LAYOUT[k]]; });
(function placeNewJunctions() {
  // Junctions the config doesn't know yet: a least-squares map from real positions to the designed ones,
  // fitted on the nearest designed junctions, then snapped to the grid next to a free spot.
  const todo = KEYS.filter(k => !P[k]);
  if (!todo.length) return;
  const known = KEYS.filter(k => P[k]);
  const taken = new Set(known.map(k => P[k].join(',')));
  for (const k of todo) {
    const g = proj(k);
    const nn = known.map(j => [len(sub(proj(j), g)), j]).sort((a, b) => a[0] - b[0]).slice(0, 6);
    let w = 0, x = 0, y = 0, sc = 0, n = 0;
    for (const [d, j] of nn) { const wt = 1 / (d + 0.5); w += wt; x += wt * P[j][0]; y += wt * P[j][1]; }
    // local scale: designed distance per real km among those neighbours
    for (let i = 0; i < nn.length; i++) for (let j = i + 1; j < nn.length; j++) {
      const dk = len(sub(proj(nn[i][1]), proj(nn[j][1]))); if (dk > 0.3) { sc += len(sub(P[nn[i][1]], P[nn[j][1]])) / dk; n++; }
    }
    sc = n ? sc / n : 1;
    let gx = x / w, gy = y / w;
    const cx = nn.reduce((s, [d, j]) => s + proj(j)[0] / (d + 0.5), 0) / w, cy = nn.reduce((s, [d, j]) => s + proj(j)[1] / (d + 0.5), 0) / w;
    gx += (g[0] - cx) * sc; gy += (g[1] - cy) * sc;
    let p = [Math.round(gx), Math.round(gy)];
    for (let r = 0; taken.has(p.join(',')) && r < 6; r++) p = [p[0] + 1, p[1]];
    P[k] = p; taken.add(p.join(','));
    console.warn(`Grid map: "${refName(k)}" isn't in tubemap-config.js yet; placed at [${p}]`);
  }
})();

// bend points for a chain: "A|B" (either order), or "A|B|station inside" when two chains join the same pair
const VIA = new Map();
for (const [key, pts] of Object.entries(CFG.via || {})) {
  const [a, b, inner] = key.split('|');
  const A = ref(a), B = ref(b), I = inner ? ref(inner) : null;
  if (!A || !B) { console.warn('Grid map: via for unknown stations', key); continue; }
  VIA.set(key, { A, B, I, pts });
}
function viaFor(c) {
  for (const v of VIA.values()) {
    if (v.I && !c.nodes.includes(v.I)) continue;
    if (v.A === c.A && v.B === c.B) return v.pts;
    if (v.A === c.B && v.B === c.A) return [...v.pts].reverse();
  }
  return null;
}
function route(c) {
  const pa = P[c.A], pb = P[c.B];
  const v = viaFor(c);
  const pts = [pa, ...(v || []), pb];
  const out = [pts[0]];
  for (let i = 1; i < pts.length; i++) { // any leg that isn't at 0/45/90 degrees gets one bend, diagonal first
    const a = out[out.length - 1], b = pts[i], dx = b[0] - a[0], dy = b[1] - a[1];
    if (!isOcti(dx, dy)) {
      const m = Math.min(Math.abs(dx), Math.abs(dy));
      out.push([a[0] + Math.sign(dx) * m, a[1] + Math.sign(dy) * m]);
      if (!v) console.warn(`Grid map: "${refName(c.A)}|${refName(c.B)}" needs bend points`);
    }
    out.push(b);
  }
  return out;
}

// =====================================================================================================
// 4. geometry for drawing
// =====================================================================================================
const SP = {};      // every station -> [x, y]
const SDIR = {};    // station on a chain -> [travel direction of its chain there, chain]
const ROUTE = new Map();
function segCross(a, b, c, d) { // where segment ab properly crosses cd, as a fraction along ab (or null)
  const r = sub(b, a), s = sub(d, c), den = cross(r, s);
  if (Math.abs(den) < 1e-9) return null;
  const t = cross(sub(c, a), s) / den, u = cross(sub(c, a), r) / den;
  return t > 1e-6 && t < 1 - 1e-6 && u > 1e-6 && u < 1 - 1e-6 ? t : null;
}
function layoutChains() {
  for (const k of KEYS) SP[k] = P[k];
  for (const c of CHAINS) ROUTE.set(c, route(c));
  // where other lines cross each chain, as distances along it: stations keep clear of those
  const lens = new Map(), crossAt = new Map(CHAINS.map(c => [c, []]));
  for (const c of CHAINS) { const r = ROUTE.get(c), L = [0]; for (let i = 1; i < r.length; i++) L.push(L[i - 1] + len(sub(r[i], r[i - 1]))); lens.set(c, L); }
  for (let x = 0; x < CHAINS.length; x++) for (let y = x + 1; y < CHAINS.length; y++) {
    const c = CHAINS[x], d = CHAINS[y], rc = ROUTE.get(c), rd = ROUTE.get(d);
    for (let i = 1; i < rc.length; i++) for (let j = 1; j < rd.length; j++) {
      const t = segCross(rc[i - 1], rc[i], rd[j - 1], rd[j]);
      if (t === null) continue;
      const u = segCross(rd[j - 1], rd[j], rc[i - 1], rc[i]);
      crossAt.get(c).push(lens.get(c)[i - 1] + t * len(sub(rc[i], rc[i - 1])));
      crossAt.get(d).push(lens.get(d)[j - 1] + u * len(sub(rd[j], rd[j - 1])));
    }
  }
  for (const c of CHAINS) for (const rv of CFG.rivers || []) { // and where rivers pass under it
    const rc = ROUTE.get(c);
    for (let i = 1; i < rc.length; i++) for (let j = 1; j < rv.pts.length; j++) {
      const t = segCross(rc[i - 1], rc[i], rv.pts[j - 1], rv.pts[j]);
      if (t !== null) crossAt.get(c).push(lens.get(c)[i - 1] + t * len(sub(rc[i], rc[i - 1])));
    }
  }
  for (const c of CHAINS) {
    const r = ROUTE.get(c), L = lens.get(c), tot = L[L.length - 1], n = c.hops;
    const at = [];
    for (let j = 1; j < n; j++) at.push(tot * j / n);
    const gap = Math.min(0.7, tot / n / 2.2);
    for (const x of crossAt.get(c)) at.forEach((s, j) => {
      if (Math.abs(s - x) >= gap) return;
      const lo = j ? at[j - 1] + gap : gap, hi = j < at.length - 1 ? at[j + 1] - gap : tot - gap;
      const want = s <= x ? x - gap : x + gap, alt = s <= x ? x + gap : x - gap;
      at[j] = want >= lo && want <= hi ? want : alt >= lo && alt <= hi ? alt : s;
    });
    // and off the corners
    const pad = Math.min(0.45, tot / n / 3);
    at.forEach((s, j) => {
      for (let i = 1; i < L.length - 1; i++) if (Math.abs(s - L[i]) < pad) at[j] = s < L[i] ? L[i] - pad : L[i] + pad;
    });
    at.forEach((s, jj) => {
      let i = 0;
      while (i < L.length - 2 && s > L[i + 1]) i++;
      const d = norm(sub(r[i + 1], r[i]));
      SP[c.nodes[jj + 1]] = add(r[i], mul(d, s - L[i]));
      SDIR[c.nodes[jj + 1]] = [d, c];
    });
  }
}
layoutChains();

// line order on each chain: lines heading off to the left of the chain go on its left
const ORDER = new Map(); // chain -> [ml ...] left to right (looking from A to B)
function computeOrder() {
  const pathPts = st => { const r = ROUTE.get(st.c); return st.fwd ? r : [...r].reverse(); };
  function pointAlong(t, j, dirn, D) { // walk D units from the end (dirn=+1) or start (dirn=-1) of step j
    const pts = [];
    if (dirn > 0) { for (let i = j + 1; i < t.steps.length; i++) pts.push(...pathPts(t.steps[i])); }
    else { for (let i = j - 1; i >= 0; i--) pts.push(...[...pathPts(t.steps[i])].reverse()); }
    if (!pts.length) return null;
    let cur = pts[0], left = D;
    for (let i = 1; i < pts.length; i++) {
      const l = len(sub(pts[i], cur));
      if (l >= left) return add(cur, mul(norm(sub(pts[i], cur)), left));
      left -= l; cur = pts[i];
    }
    return cur;
  }
  for (const c of CHAINS) {
    const r = ROUTE.get(c), dA = norm(sub(r[1], r[0])), dB = norm(sub(r[r.length - 1], r[r.length - 2]));
    const score = new Map(c.mls.map(m => [m, 0]));
    for (const t of TRAV) {
      if (!score.has(t.m)) continue;
      t.steps.forEach((st, j) => {
        if (st.c !== c) return;
        for (const D of [1, 2, 4, 8, 16]) {
          const aheadB = st.fwd ? pointAlong(t, j, 1, D) : pointAlong(t, j, -1, D);
          const aheadA = st.fwd ? pointAlong(t, j, -1, D) : pointAlong(t, j, 1, D);
          let s = 0;
          if (aheadB) { const v = sub(aheadB, P[c.B]); s += (v[0] * leftN(dB)[0] + v[1] * leftN(dB)[1]) / D; }
          if (aheadA) { const v = sub(aheadA, P[c.A]); s += (v[0] * leftN(dA)[0] + v[1] * leftN(dA)[1]) / D; }
          score.set(t.m, score.get(t.m) + s);
        }
      });
    }
    ORDER.set(c, [...c.mls].sort((a, b) => (score.get(b) - score.get(a)) || a.n - b.n));
  }
}
computeOrder();

function offsetPath(r, o) { // polyline r shifted o units to the left, mitred at bends
  const out = [];
  for (let i = 0; i < r.length; i++) {
    const dPrev = i > 0 ? norm(sub(r[i], r[i - 1])) : null, dNext = i < r.length - 1 ? norm(sub(r[i + 1], r[i])) : null;
    if (!dPrev || !dNext) { out.push(add(r[i], mul(leftN(dPrev || dNext), o))); continue; }
    const n1 = leftN(dPrev), n2 = leftN(dNext), mid = norm(add(n1, n2));
    const k = o / (mid[0] * n1[0] + mid[1] * n1[1]);
    out.push(add(r[i], mul(mid, k)));
  }
  return out;
}
const slotOf = (c, m) => { const o = ORDER.get(c), i = o.indexOf(m); return (((o.length - 1) / 2) - i) * SLOT; };

function roundedPath(pts, rad = 0.6) { // SVG path through pts with rounded corners
  pts = pts.filter((p, i) => i === 0 || len(sub(p, pts[i - 1])) > 1e-6);
  if (pts.length < 2) return '';
  const f = v => +v.toFixed(3);
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const a = pts[i - 1], b = pts[i], c = pts[i + 1];
    const u = norm(sub(a, b)), v = norm(sub(c, b));
    if (Math.abs(cross(u, v)) < 1e-6) { d += `L${f(b[0])} ${f(b[1])}`; continue; }
    const r = Math.min(rad, len(sub(a, b)) / 2, len(sub(c, b)) / 2);
    const p1 = add(b, mul(u, r)), p2 = add(b, mul(v, r));
    d += `L${f(p1[0])} ${f(p1[1])}Q${f(b[0])} ${f(b[1])} ${f(p2[0])} ${f(p2[1])}`;
  }
  const z = pts[pts.length - 1];
  return d + `L${f(z[0])} ${f(z[1])}`;
}

function smoothClosed(pts) { // closed Catmull-Rom curve through pts, for hills
  const n = pts.length, f = v => +v.toFixed(2);
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    const c1 = add(p1, mul(sub(p2, p0), 1 / 6)), c2 = sub(p2, mul(sub(p3, p1), 1 / 6));
    d += `C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d + 'Z';
}

// regional rail: Grid and Crossrail stations where S-Bahn, RE or InterCity trains also call (or call next door)
const RAIL = new Map(); // node -> Set of line badges
(function () {
  const rl = LINES.filter(L => (CFG.railMark || []).includes(L.group.id));
  const at = new Map();
  for (const L of rl) for (const [k] of L.stops) (at.get(k) || at.set(k, new Set()).get(k)).add(L.badge);
  const rk = [...at.keys()];
  for (const k of NODES) {
    const s = new Set();
    for (const q of rk) if (q === k || hav(k, q) < (CFG.railWalkKm ?? 0.3)) at.get(q).forEach(b => s.add(b));
    if (s.size) RAIL.set(k, s);
  }
})();

// points of interest: campuses, airports, stadiums and attractions, as a symbol after the station's name
const POI = new Map(); // node -> [{kind, name, area}]
for (const [r, v] of Object.entries(CFG.poi || {})) {
  const k = ref(r); if (!k) { console.warn('Grid map: poi for unknown station', r); continue; }
  for (const x of [].concat(v)) (POI.get(k) || POI.set(k, []).get(k)).push(x);
}
const SYMS = k => [...(RAIL.has(k) ? [{ kind: 'rail', name: [...RAIL.get(k)].sort().join(' · ') }] : []), ...(POI.get(k) || [])];
const SYM_W = 0.42;
const GLYPH = {
  // a train seen from the front: body, windscreen, headlights, and the rails it stands on
  rail: '<rect class="f" x="-.078" y="-.125" width=".156" height=".18" rx=".035"/><rect class="h" x="-.052" y="-.1" width=".104" height=".058" rx=".012"/>' +
    '<circle class="h" cx="-.038" cy=".018" r=".014"/><circle class="h" cx=".038" cy=".018" r=".014"/><path class="g" d="M-.045 .07l-.035 .055M.045 .07l.035 .055"/>',
  airport: '<path class="f" d="M0 -0.135c.02 0 .03.02.03.05v.04l.1.06v.035l-.1-.03v.06l.035.03v.03l-.065-.02-.065.02v-.03l.035-.03v-.06l-.1.03v-.035l.1-.06v-.04c0-.03.01-.05.03-.05z"/>',
  campus: '<path class="f" d="M0 -0.11l.135.06L0 .01l-.135-.06z"/><path class="f" d="M-.075 -.015v.06c.04.035.11.035.15 0v-.06L0 .02z"/><path class="g" d="M.115 -.04v.08"/>',
  venue: '<path class="f" d="M0 -.125l.035.075.08.01-.06.055.017.08L0 .055l-.072.04.017-.08-.06-.055.08-.01z"/>',
};
const symbolSVG = (s, x, y) => `<g class="tm-sym ${s.kind}" transform="translate(${x.toFixed(3)} ${y.toFixed(3)})"><title>${esc(s.name)}</title><rect x="-0.17" y="-0.17" width="0.34" height="0.34" rx="0.08"/>${GLYPH[s.kind] || ''}</g>`;

// =====================================================================================================
// 5. labels
// =====================================================================================================
const measure = (() => {
  const cv = document.createElement('canvas').getContext('2d');
  // measured at 9px: DM Sans (the fallback) has an optical-size axis, and labels this small use its widest cut (opsz 9)
  return (s, bold) => { cv.font = `${bold ? 600 : 500} 9px ${FONT_FAMILY}`; return cv.measureText(s).width / 9; };
})();
function splitName(s) {
  if (s.length <= 13) return [s];
  const cands = [];
  for (let i = 1; i < s.length - 1; i++) if (s[i] === ' ' || s[i] === '/' || s[i] === '-') cands.push(i);
  if (!cands.length) return [s];
  const mid = s.length / 2, i = cands.reduce((a, b) => Math.abs(b - mid) < Math.abs(a - mid) ? b : a);
  return s[i] === ' ' ? [s.slice(0, i), s.slice(i + 1)] : [s.slice(0, i + 1), s.slice(i + 1)];
}
class Hash { // spatial hash of boxes for label collisions
  constructor() { this.m = new Map(); }
  addBox(b, tag) { for (let x = Math.floor(b[0]); x <= Math.floor(b[2]); x++) for (let y = Math.floor(b[1]); y <= Math.floor(b[3]); y++) { const k = x + ',' + y; (this.m.get(k) || this.m.set(k, []).get(k)).push([b, tag]); } }
  addSeg(a, b, w, tag) { const L = len(sub(b, a)), n = Math.max(1, Math.ceil(L / 0.2)); for (let i = 0; i <= n; i++) { const p = add(a, mul(sub(b, a), i / n)); this.addBox([p[0] - w, p[1] - w, p[0] + w, p[1] + w], tag); } }
  hits(b) {
    let n = 0; const seen = new Set();
    for (let x = Math.floor(b[0]); x <= Math.floor(b[2]); x++) for (let y = Math.floor(b[1]); y <= Math.floor(b[3]); y++) {
      for (const it of this.m.get(x + ',' + y) || []) {
        if (seen.has(it)) continue; seen.add(it);
        const q = it[0];
        if (q[0] < b[2] && q[2] > b[0] && q[1] < b[3] && q[3] > b[1]) n += it[1] === 'label' ? 3 : it[1] === 'sea' ? 0.5 : 1;
      }
    }
    return n;
  }
}

// =====================================================================================================
// 6. render
// =====================================================================================================
function render(svg) {
  const out = { bg: [], places: [], lines: [], marks: [], labels: [], over: [] };
  const H = new Hash();
  const xs = NODES.map(k => SP[k][0]), ys = NODES.map(k => SP[k][1]);
  const minX = Math.min(...xs) - 5, maxX = Math.max(...xs) + 5, minY = Math.min(...ys) - 3, maxY = Math.max(...ys) + 4;

  // --- background: the Pacific, as a schematic coastline
  if (CFG.coast?.length > 1) {
    const c = CFG.coast;
    out.bg.push(`<path class="tm-sea" d="${roundedPath(c, 1.6)}Z"/>`);
  }
  for (const h of CFG.hills || []) out.bg.push(`<path class="tm-hill" d="${smoothClosed(h.pts)}"><title>${esc(h.name || '')}</title></path>`);
  for (const a of CFG.areas || []) out.bg.push(`<path class="tm-area ${a.kind || ''}" d="${roundedPath(a.pts, 0.9)}Z"><title>${esc(a.name || '')}</title></path>`);
  for (const [k, list] of POI) for (const x of list) if (x.area && SP[k]) out.bg.push(`<circle class="tm-area ${x.kind}" cx="${SP[k][0]}" cy="${SP[k][1]}" r="${x.area}"><title>${esc(x.name)}</title></circle>`);
  for (const r of CFG.rivers || []) out.bg.push(`<path class="tm-river" d="${roundedPath(r.pts, 1.2)}"><title>${esc(r.name || '')}</title></path>`);

  // --- lines
  const linePieces = [];
  for (const t of TRAV) {
    const pts = [];
    for (const st of t.steps) {
      const o = offsetPath(ROUTE.get(st.c), slotOf(st.c, t.m));
      pts.push(...(st.fwd ? o : [...o].reverse()));
    }
    linePieces.push([t.m, pts]);
  }
  linePieces.sort((a, b) => b[0].n - a[0].n);
  for (const [m, pts] of linePieces) {
    out.lines.push(`<path class="tm-line${m.thin ? ' thin' : ''}" data-ml="${m.n}" stroke="${m.color}" d="${roundedPath(pts)}"/>`);
    for (let i = 1; i < pts.length; i++) H.addSeg(pts[i - 1], pts[i], 0.12, 'line');
  }

  // --- station marks
  const stationLines = k => { const s = new Set(); for (const e of ADJ.get(k).values()) e.mls.forEach(m => s.add(m)); return s; };
  const isWalk = new Set(WALK.flat());
  const markInfo = {};
  for (const k of NODES) {
    const mls = stationLines(k), p = SP[k];
    const inter = mls.size > 1 || isWalk.has(k);
    let half = 0, dir = null;
    if (!KEY.has(k)) { const [d, c] = SDIR[k]; dir = d; half = (ORDER.get(c).length - 1) / 2 * SLOT; }
    else {
      const cs = chainsOf.get(k) || [];
      const wide = cs.reduce((a, c) => c.mls.length > (a?.mls.length || 0) ? c : a, null);
      if (wide && wide.mls.length > 1 && cs.every(c => c.mls.length <= 1 || c === wide || (() => { const r = ROUTE.get(c), w = ROUTE.get(wide); const u = norm(sub(r[1], r[0])), v = norm(sub(w[1], w[0])); return Math.abs(cross(u, v)) < 1e-6; })())) {
        const r = ROUTE.get(wide); dir = norm(sub(r[1], r[0])); half = (wide.mls.length - 1) / 2 * SLOT;
      }
    }
    markInfo[k] = { inter, half, dir, mls };
    const pad = inter ? 0.32 : 0.22;
    H.addBox([p[0] - half - pad, p[1] - half - pad, p[0] + half + pad, p[1] + half + pad], 'mark');
  }
  for (const [a, b] of WALK) {
    out.marks.push(`<path class="tm-walk-o" d="M${SP[a][0]} ${SP[a][1]}L${SP[b][0]} ${SP[b][1]}"/><path class="tm-walk" d="M${SP[a][0]} ${SP[a][1]}L${SP[b][0]} ${SP[b][1]}"/>`);
    H.addSeg(SP[a], SP[b], 0.18, 'line');
  }
  // the coastline counts a little, so labels prefer the land
  if (CFG.coast?.length > 1) for (let i = 1; i < CFG.coast.length; i++) H.addSeg(CFG.coast[i - 1], CFG.coast[i], 0.05, 'sea');

  // --- labels
  // Candidates are compass sides ("n", "se" ...) for flat labels and "r" + side ("rne" ...) for labels tilted 45 degrees,
  // which let names fit along busy horizontal stretches.
  const labelSide = {};
  const railSide = {};
  const overlaps = (b, list) => list.reduce((n, q) => n + (q[0] < b[2] && q[2] > b[0] && q[1] < b[3] && q[3] > b[1] ? 3 : 0), 0);
  const LBL = {};
  for (const [r, s] of Object.entries(CFG.label || {})) { const k = ref(r); if (k) LBL[k] = s; }
  const place = (k, cands, temp = []) => {
    const named = shown(k);
    if (!named) return null;
    const fs = FONT, bold = markInfo[k].inter;
    const lines = splitName(named), lh = fs * 1.12;
    const ns = SYMS(k).length, rail = ns ? 0.08 + ns * SYM_W : 0; // room for the symbols after the name
    const w = Math.max(...lines.map(s => measure(s, bold))) * fs, h = lines.length * lh;
    const wOne = measure(named, bold) * fs;
    const p = SP[k], r = markInfo[k].half + (markInfo[k].inter ? 0.34 : 0.36);
    let best = null;
    cands.forEach((name, rank) => {
      const tilt = name[0] === 'r', v = DIRS[tilt ? name.slice(1) : name], u = norm(v);
      const q = add(p, mul(u, r + 0.06));
      let boxes, draw;
      if (!tilt) {
        const W = w + rail;
        let x0, y0;
        if (v[0] === 0) x0 = q[0] - W / 2; else x0 = v[0] > 0 ? q[0] : q[0] - W;
        if (v[1] === 0) y0 = q[1] - h / 2; else y0 = v[1] > 0 ? q[1] : q[1] - h;
        boxes = [[x0, y0, x0 + W, y0 + h]];
        draw = { x0, y0, W };
      } else {
        if (v[0] === 0 || v[1] === 0) return;
        boxes = [];
        for (let t = fs * 0.5; t < wOne + rail; t += fs * 0.8) { const c = add(q, mul(u, t)); boxes.push([c[0] - fs * 0.42, c[1] - fs * 0.42, c[0] + fs * 0.42, c[1] + fs * 0.42]); }
        draw = { q, u, ang: Math.atan2(u[0] > 0 ? u[1] : -u[1], u[0] > 0 ? u[0] : -u[0]) * 180 / Math.PI, anchor: u[0] > 0 ? 'start' : 'end' };
      }
      // test with a little gap around the text, so neighbouring names never touch
      const padded = boxes.map(b => [b[0] - 0.09, b[1] - 0.03, b[2] + 0.09, b[3] + 0.03]);
      const hit = padded.reduce((n, b) => n + H.hits(b) + overlaps(b, temp), 0);
      const cost = hit * 10 + rank * 0.8 + (tilt ? 1.5 : 0) + (lines.length > 1 && !tilt ? 0.3 : 0);
      if (!best || cost < best.cost) best = { cost, boxes: padded, name, v, lines, fs, lh, k, tilt, draw, named, w, rail };
    });
    return best;
  };
  const commit = b => {
    b.boxes.forEach(x => H.addBox(x, 'label'));
    labelSide[b.k] = b.v;
    const cls = 'tm-label' + (markInfo[b.k].inter ? ' inter' : '');
    if (b.tilt) {
      const { q, u, ang, anchor } = b.draw;
      const sh = b.rail ? mul(u, b.rail) : [0, 0];
      const tq = anchor === 'start' ? q : add(q, sh); // rail symbol sits between the station and an 'end' name
      out.labels.push(`<text class="${cls}" data-k="${b.k}" font-size="${b.fs.toFixed(3)}" text-anchor="${anchor}" transform="rotate(${ang.toFixed(1)} ${tq[0].toFixed(3)} ${tq[1].toFixed(3)})" x="${tq[0].toFixed(3)}" y="${(tq[1] + b.fs * 0.33).toFixed(3)}">${esc(b.named)}</text>`);
      if (b.rail) railSide[b.k] = [anchor === 'start' ? add(q, mul(u, measure(b.named, markInfo[b.k].inter) * b.fs + 0.24)) : add(q, mul(u, 0.18)), u];
      return;
    }
    const pb = b.boxes[0], bx = [pb[0] + 0.09, pb[1] + 0.03, pb[2] - 0.09, pb[3] - 0.03], anchor = b.v[0] === 0 ? 'middle' : b.v[0] > 0 ? 'start' : 'end';
    const x0 = bx[0], x1 = bx[2] - b.rail;
    const x = anchor === 'middle' ? (x0 + x1) / 2 : anchor === 'start' ? x0 : x1;
    out.labels.push(`<text class="${cls}" data-k="${b.k}" font-size="${b.fs.toFixed(3)}" text-anchor="${anchor}">` +
      b.lines.map((s, i) => `<tspan x="${x.toFixed(3)}" y="${(bx[1] + b.lh * (i + 0.8)).toFixed(3)}">${esc(s)}</tspan>`).join('') + '</text>');
    if (b.rail) {
      const lastW = measure(b.lines[b.lines.length - 1], markInfo[b.k].inter) * b.fs;
      const endX = anchor === 'middle' ? x + lastW / 2 : anchor === 'start' ? x + lastW : x;
      railSide[b.k] = [[endX + 0.3, bx[1] + b.lh * (b.lines.length - 0.5)], [1, 0]];
    }
  };
  const dirName = v => Object.keys(DIRS).find(n => DIRS[n][0] === Math.sign(Math.round(v[0] * 2)) && DIRS[n][1] === Math.sign(Math.round(v[1] * 2)));
  // junctions first, busiest first
  const keyOrder = KEYS.filter(k => SP[k]).sort((a, b) => markInfo[b].mls.size - markInfo[a].mls.size || (chainsOf.get(b) || []).length - (chainsOf.get(a) || []).length);
  for (const k of keyOrder) {
    if (LBL[k]) { const b = place(k, [LBL[k]]); if (b) commit(b); continue; }
    const used = (chainsOf.get(k) || []).map(c => { const r = ROUTE.get(c); return c.A === k ? norm(sub(r[1], r[0])) : norm(sub(r[r.length - 2], r[r.length - 1])); });
    const cands = Object.keys(DIRS).map(n => [n, Math.max(...used.map(u => { const v = norm(DIRS[n]); return u[0] * v[0] + u[1] * v[1]; }), -1)])
      .sort((a, b) => a[1] - b[1]).map(x => x[0]);
    const b = place(k, [...cands, ...(TILT ? cands.filter(n => n.length === 2).map(n => 'r' + n) : [])]); if (b) commit(b);
  }
  // then the stations along each chain: try both sides for the whole chain
  const chainCands = (d, side, tilt) => {
    const l = dirName(leftN(d)), r = dirName(mul(leftN(d), -1));
    const [a, b] = side ? [r, l] : [l, r];
    if (Math.abs(d[1]) < 1e-6) return tilt ? ['r' + a + 'e', 'r' + a + 'w', 'r' + b + 'e', 'r' + b + 'w'] : [a, b, a + 'e', a + 'w', b + 'e', b + 'w'];
    if (Math.abs(d[0]) < 1e-6) return [a, b, 'n' + a, 's' + a, 'n' + b, 's' + b];
    return [a, b, a[0] === 'n' ? 'n' : 's', b[0] === 'n' ? 'n' : 's', a.length === 1 ? a : a[1], b.length === 1 ? b : b[1]];
  };
  for (const c of [...CHAINS].sort((a, b) => b.hops - a.hops)) {
    const inner = c.nodes.slice(1, -1);
    if (!inner.length) continue;
    const flat = inner.every(k => Math.abs(SDIR[k][0][1]) < 1e-6);
    const tries = [[0, 0], [1, 0], ...(flat && TILT ? [[0, 1], [1, 1]] : [])].map(([side, tilt]) => {
      const temp = [], res = [];
      for (const k of inner) {
        const b = LBL[k] ? place(k, [LBL[k]], temp) : place(k, chainCands(SDIR[k][0], side, tilt), temp);
        if (b) { temp.push(...b.boxes); res.push(b); }
      }
      return res;
    });
    const cost = t => t.reduce((s, b) => s + b.cost, 0);
    tries.reduce((a, b) => cost(b) < cost(a) ? b : a).forEach(commit);
  }

  // --- place names (areas, hills, rivers, the sea): after the station names, each at the first of its spots
  // where it touches nothing; a name that fits nowhere is left out, so the map never gets cluttered
  for (const pl of CFG.places || []) {
    const kind = pl.kind || 'area', size = pl.size || (kind === 'area' ? 0.62 : 0.5);
    const text = kind === 'area' ? pl.text.toUpperCase() : pl.text;
    const spacing = kind === 'area' ? 0.14 : kind === 'sea' ? 0.08 : 0.02;
    const lines = text.split('\n'), lh = size * 1.25;
    const w = Math.max(...lines.map(s => measure(s, kind === 'area') * size * (kind === 'area' ? 1 : 0.95) + spacing * size * (s.length - 1)));
    const h = lines.length * lh;
    const spots = Array.isArray(pl.at[0]) ? pl.at : [pl.at];
    const rot = pl.rotate || 0;
    for (const at of spots) {
      // a rotated name is tested as a row of small boxes along its baseline
      const u = [Math.cos(rot * Math.PI / 180), Math.sin(rot * Math.PI / 180)];
      const boxes = rot ? Array.from({ length: Math.ceil(w / (size * 0.8)) + 1 }, (_, i) => {
        const c = add(at, mul(u, -w / 2 + i * size * 0.8)); return [c[0] - size * 0.5, c[1] - size * 0.6, c[0] + size * 0.5, c[1] + size * 0.4];
      }) : [[at[0] - w / 2 - 0.15, at[1] - h / 2 - 0.1, at[0] + w / 2 + 0.15, at[1] + h / 2 + 0.1]];
      if (kind !== 'sea' && boxes.some(b => H.hits(b) >= 1)) continue;
      boxes.forEach(b => H.addBox(b, 'label'));
      const y0 = at[1] - h / 2 + lh * 0.78;
      out.places.push(`<text class="tm-place ${kind}" font-size="${size}" text-anchor="middle"${rot ? ` transform="rotate(${rot} ${at[0]} ${at[1]})"` : ''}>` +
        lines.map((s, i) => `<tspan x="${at[0]}" y="${(y0 + i * lh).toFixed(3)}">${esc(s)}</tspan>`).join('') + '</text>');
      break;
    }
  }

  // --- station marks, drawn now that label sides are known
  for (const k of NODES) {
    const { inter, half, dir, mls } = markInfo[k], p = SP[k];
    if (inter) {
      if (half > 0 && dir) {
        const n = leftN(dir), a = add(p, mul(n, half)), b = sub(p, mul(n, half));
        out.marks.push(`<path class="tm-ic-o" d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}"/><path class="tm-ic" d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}"/>`);
      } else out.marks.push(`<circle class="tm-ic-c" cx="${p[0]}" cy="${p[1]}" r="0.24"/>`);
    } else {
      const m = [...mls][0], side = labelSide[k] ? norm(labelSide[k]) : (dir ? leftN(dir) : [0, -1]);
      let d = dir ? leftN(dir) : [0, -1];
      if (d[0] * side[0] + d[1] * side[1] < 0) d = mul(d, -1);
      const isEnd = KEY.has(k) && (chainsOf.get(k) || []).length === 1;
      const tl = 0.27;
      if (isEnd) { // terminus: a bar across the line
        const c = (chainsOf.get(k) || [])[0], r = ROUTE.get(c), u = c.A === k ? norm(sub(r[1], r[0])) : norm(sub(r[r.length - 2], r[r.length - 1]));
        const n = leftN(u), a = add(p, mul(n, tl)), b = sub(p, mul(n, tl));
        out.marks.push(`<path class="tm-tick${m.thin ? ' thin' : ''}" stroke="${m.color}" d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}"/>`);
      } else {
        const b = add(p, mul(d, m.thin ? 0.2 : tl + LW / 2));
        out.marks.push(`<path class="tm-tick${m.thin ? ' thin' : ''}" stroke="${m.color}" d="M${p[0]} ${p[1]}L${b[0]} ${b[1]}"/>`);
      }
    }
    if (railSide[k]) { // rail, airport, campus and venue symbols after the name
      const [p0, u] = railSide[k];
      SYMS(k).forEach((s, i) => { const q = add(p0, mul(u, i * SYM_W)); out.marks.push(symbolSVG(s, q[0], q[1])); });
    }
  }

  // hit targets for clicking stations / dragging in edit mode
  for (const k of NODES) out.over.push(`<circle class="tm-hit${EDIT && KEY.has(k) ? ' drag' : ''}" data-k="${k}" cx="${SP[k][0]}" cy="${SP[k][1]}" r="0.45"><title>${esc(label(k) || '')}</title></circle>`);

  const vb = [minX, minY, maxX - minX, maxY - minY];
  svg.setAttribute('viewBox', vb.join(' '));
  svg.style.fontFamily = FONT_FAMILY;
  svg.innerHTML = `<rect class="tm-paper" x="${minX - 300}" y="${minY - 300}" width="${maxX - minX + 600}" height="${maxY - minY + 600}"/>
    <g class="tm-bg">${out.bg.join('')}</g><g class="tm-places">${out.places.join('')}</g><g class="tm-lines">${out.lines.join('')}</g>
    <g class="tm-marks">${out.marks.join('')}</g><g class="tm-labels">${out.labels.join('')}</g><g class="tm-over">${out.over.join('')}</g>`;
  return vb;
}

// The map may be drawn from a frozen copy of the network (tubemap-data.js) while the website follows the game.
// A station's key can change between saves, so find it again in the live data: same spot, or same name close by.
function liveKey(k) {
  const live = window.SOLTRANS_LIVE?.stations;
  if (!live) return k;
  const [, la, lo] = ST[k], name = label(k);
  let best = null, bd = 0.5;
  for (const [q, s] of Object.entries(live)) {
    const d = Math.hypot((s[1] - la) * 110.57, (s[2] - lo) * 111.32 * COS0);
    if (d < 0.03) return q;
    if (d < bd && (s[0] === name || s[0] === ST[k][0])) { bd = d; best = q; }
  }
  return best;
}

// =====================================================================================================
// 7. page: pan / zoom, legend, clicks, edit mode
// =====================================================================================================
window.TubeMap = {
  ML, KEYS, CHAINS, P, SP,
  mount(svg) {
    let vb = render(svg);
    // start with the whole map in view, beside the legend panel on wide screens
    const panel = document.getElementById('panel'), box = svg.getBoundingClientRect();
    if (panel && box.width > 700) {
      const f = Math.min(0.4, (panel.getBoundingClientRect().right + 12) / box.width);
      const s = Math.max(vb[2] / (box.width * (1 - f)), vb[3] / box.height); // map units per pixel
      vb = [vb[0] - f * box.width * s, vb[1] - (box.height * s - vb[3]) / 2, box.width * s, box.height * s];
      svg.setAttribute('viewBox', vb.join(' '));
    }
    const home = [...vb];
    const setVB = () => svg.setAttribute('viewBox', vb.map(v => v.toFixed(3)).join(' '));
    const toMap = (cx, cy) => { const r = svg.getBoundingClientRect(), s = Math.max(vb[2] / r.width, vb[3] / r.height); return [vb[0] + (cx - r.left - (r.width - vb[2] / s) / 2) * s, vb[1] + (cy - r.top - (r.height - vb[3] / s) / 2) * s]; };
    const zoom = (f, cx, cy) => {
      const [mx, my] = toMap(cx, cy);
      const w = Math.min(home[2] * 1.5, Math.max(6, vb[2] * f)), k = w / vb[2];
      vb = [mx - (mx - vb[0]) * k, my - (my - vb[1]) * k, vb[2] * k, vb[3] * k]; setVB();
    };
    svg.addEventListener('wheel', e => { e.preventDefault(); zoom(Math.exp(e.deltaY * (e.ctrlKey ? 0.01 : 0.0022)), e.clientX, e.clientY); }, { passive: false });
    if (window.parent !== window && box.width < 700) { zoom(0.42, box.left + box.width * .55, box.top + box.height * .47); } // in Wave: start close enough to read, downtown
    const ptrs = new Map();
    let drag = null, moved = false;
    svg.addEventListener('pointerdown', e => {
      ptrs.set(e.pointerId, [e.clientX, e.clientY]); moved = false;
      const t = e.target.closest('.tm-hit.drag');
      drag = t && EDIT ? { k: t.dataset.k } : null;
      svg.setPointerCapture(e.pointerId);
    });
    svg.addEventListener('pointermove', e => {
      if (!ptrs.has(e.pointerId)) return;
      const prev = ptrs.get(e.pointerId), now = [e.clientX, e.clientY];
      if (Math.hypot(now[0] - prev[0], now[1] - prev[1]) > 2) moved = true;
      if (drag) {
        const q = toMap(...now).map(v => Math.round(v * 2) / 2);
        if (q[0] !== P[drag.k][0] || q[1] !== P[drag.k][1]) { P[drag.k] = q; MOVED.add(drag.k); redraw(); }
        ptrs.set(e.pointerId, now); return;
      }
      if (ptrs.size === 2) {
        const [o] = [...ptrs.entries()].filter(([id]) => id !== e.pointerId);
        const d0 = Math.hypot(prev[0] - o[1][0], prev[1] - o[1][1]), d1 = Math.hypot(now[0] - o[1][0], now[1] - o[1][1]);
        ptrs.set(e.pointerId, now);
        if (d0 > 0 && d1 > 0) zoom(d0 / d1, (now[0] + o[1][0]) / 2, (now[1] + o[1][1]) / 2);
        return;
      }
      const a = toMap(...prev), b = toMap(...now);
      vb[0] -= b[0] - a[0]; vb[1] -= b[1] - a[1]; setVB();
      ptrs.set(e.pointerId, now);
    });
    const up = e => {
      ptrs.delete(e.pointerId);
      if (!moved && !EDIT) {
        const t = e.target.closest('[data-k]');
        const k = t && liveKey(t.dataset.k);
        if (k !== null && k !== undefined) {
          if (window.parent !== window) window.parent.postMessage({ soltransStation: String(k) }, '*'); // inside Wave's Map tab: it shows the station
          else location.href = 'index.html#station=' + encodeURIComponent(k);
        }
      }
      drag = null;
    };
    svg.addEventListener('pointerup', up);
    svg.addEventListener('pointercancel', e => { ptrs.delete(e.pointerId); drag = null; });
    const MOVED = new Set();
    function redraw() {
      ROUTE.clear(); layoutChains(); computeOrder();
      const keep = [...vb]; render(svg); vb = keep; setVB();
      if (EDIT) showConfig();
    }
    function showConfig() {
      const rows = [...MOVED].map(k => `    ${JSON.stringify(refName(k))}: [${P[k].join(', ')}],`);
      document.getElementById('tm-edit-out').value = rows.length ? `// changed positions, for layout in tubemap-config.js\n${rows.join('\n')}` : '// drag a junction to move it';
    }
    document.getElementById('tm-home')?.addEventListener('click', () => { vb = [...home]; setVB(); });
    document.getElementById('tm-in')?.addEventListener('click', () => { const r = svg.getBoundingClientRect(); zoom(0.7, r.left + r.width / 2, r.top + r.height / 2); });
    document.getElementById('tm-out')?.addEventListener('click', () => { const r = svg.getBoundingClientRect(); zoom(1.4, r.left + r.width / 2, r.top + r.height / 2); });
    if (EDIT) { document.body.classList.add('tm-editing'); showConfig(); }
    // highlight a line from the legend
    document.querySelectorAll('[data-hl]').forEach(el => {
      el.addEventListener('mouseenter', () => { svg.classList.add('hl'); svg.querySelectorAll(`.tm-line[data-ml="${el.dataset.hl}"]`).forEach(p => p.classList.add('on')); });
      el.addEventListener('mouseleave', () => { svg.classList.remove('hl'); svg.querySelectorAll('.tm-line.on').forEach(p => p.classList.remove('on')); });
    });
  },
  legend() {
    return ML.map(m => `<li data-hl="${m.n}"><span class="tm-key${m.thin ? ' thin' : ''}" style="background:${m.color}"></span><b>${esc(m.badge)}</b> ${esc(m.title)}</li>`).join('');
  },
  stats() { return { stations: NODES.length, junctions: KEYS.length, chains: CHAINS.length, lines: ML.length }; },
};
})();
