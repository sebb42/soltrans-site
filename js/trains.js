// The trains, drawn from the side and to scale (10 units = 1 meter), and where to stand on the platform for them. Website and Wave.
//
// Which type runs on a line comes from the save (data.js: models, trains). How long it is and what's in each car is TRAINS below:
// the real train's usual formation, or the one named in fleet.js. Correct one there and every drawing and tip follows.
// Everything is drawn facing right, the way it goes: the first car is the last one in the row.

// ---------- liveries, by operator ----------
// body, roof, sill (the strip at the bottom), mask (the face around the windscreen), sweep: the colors sweeping back from the cab
// (or the ends of a car), stripe: a line along the side. door: null = the line's own color
const LIVERY = {
  grid: { body: '#f8f3e8', roof: '#c9c6bd', sill: '#0f3550', mask: '#0f3550', sweep: ['#1A5E8A', '#b04c31', '#f0663a', '#f7a531'], door: null },
  coast: { body: '#f7f8f6', roof: '#c3cacb', sill: '#0b3354', mask: '#0b3354', sweep: ['#0b3354', '#00a3b4', '#7fd0d6'], wave: '#00a3b4', door: '#0b3354' },
  cr: { body: '#f8f3e8', roof: '#cbc5bb', sill: '#0b2d4a', mask: '#0b2d4a', sweep: ['#8B3A2A', '#E8815F', '#f3b79f'], door: '#E8815F' },
  alta: { body: '#cfd3d8', roof: '#8d949b', sill: '#7b8289', mask: '#c8203a', sweep: ['#c8203a', '#eceef0', '#a9afb6'], door: '#c8203a', logo: true },
  tsf: { body: '#d3d8da', roof: '#a9b0b3', sill: '#0b2d4a', mask: '#1d2f3a', sweep: ['#2f7a6d', '#74b3a4'], stripe: '#2f7a6d', door: '#e4e8e9' },
  tsd: { body: '#f7f3f8', roof: '#c5bfcc', sill: '#2d1a4a', mask: '#4a2a75', sweep: ['#4a2a75', '#6b3fa0', '#9a72cc'], door: '#6b3fa0' },
  tps: { body: '#fbf4e4', roof: '#d0c6b2', sill: '#0b2d4a', mask: '#0b2d4a', sweep: ['#C97B2A', '#f2b45c', '#f7d9a4'], door: '#C97B2A' },
  tsc: { body: '#f8f5ea', roof: '#c8c7b6', sill: '#33401a', mask: '#33401a', sweep: ['#56652a', '#7a8b2e', '#bcc77f'], door: '#7a8b2e' },
  ut: { body: '#f8f4ee', roof: '#c9c1b9', sill: '#3b2620', mask: '#3b2620', sweep: ['#8a4b3a', '#d9965c', '#f0cfa6'], door: '#8a4b3a' },
  tlv: { body: '#1f2747', roof: '#4b5270', sill: '#0e1430', mask: '#0e1430', sweep: ['#e5487f', '#f7a531', '#ffd98a'], door: '#f7a531' },
  mtn: { body: '#c2202b', roof: '#8c9094', sill: '#4a4d50', mask: '#25282b', sweep: ['#a3141f'], stripe: '#eceae4', door: '#d9dadb' },
  skyline: { body: '#eef1f2', roof: '#bfc5c8', sill: '#59636a', mask: '#1f2a33', sweep: ['#1A5E8A', '#5fa9d0'], door: '#1A5E8A' },
  steam: { body: '#6e1f28', roof: '#5b5b58', sill: '#2a1417', mask: '#2a1417', sweep: [], stripe: '#e3c27a', door: '#7a2630' },
};

// ---------- the types ----------
// cars, front to back when the train runs "down" its line (dir 0): [kind, length in m, what's in it]. In it: 1 = 1st class, b = bistro,
// w = wheelchair and step-free doors, r = room for boards, skis and bikes, q = quiet car
// under: a tram's wheels: 'mid' = under the middle cars and near the cabs, 'alt' = under every other car, else at the joints
// doors: how far from the middle of the car, in m (cab cars: shifted away from the cab). Each: leaves (2 = double), dw = width in m
const many = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const TRAINS = {
  s8: { name: 'Pacific Stock', h: 3.7, nose: 's', doors: [-5, 0, 5], dw: 1.6, win: 'pane', cars: many(8, i => [i % 7 ? 'mid' : 'cab', 16.6, i % 7 === 0 ? 'r' : i === 3 || i === 4 ? 'w' : '']) },
  kiss: { name: 'Stadler KISS', h: 4.6, nose: 'kiss', decks: 2, doors: [-5.6, 5.6], dw: 1.4, win: 'ribbon', pan: [1, 5], cars: [['cab', 24, '1'], ['mid', 21.6, ''], ['mid', 21.6, 'w'], ['mid', 21.6, 'wr'], ['mid', 21.6, ''], ['mid', 21.6, 'r'], ['cab', 24, 'q']] },
  citylink: { name: 'Stadler Citylink', h: 3.6, nose: 'tram', low: 1, doors: [-1.8], midDoors: [-2.6, 2.6], dw: 1.4, win: 'ribbon', jacobs: 1, pan: [1], cars: [['cab', 13, 'w'], ['mid', 11, 'r'], ['cab', 13, 'w']] },
  metro: { name: 'Stadler METRO', h: 3.6, nose: 'metro', doors: [-2.6, 2.4], dw: 1.6, win: 'ribbon', jacobs: 1, cars: many(5, i => [i % 4 ? 'mid' : 'cab', i % 4 ? 11 : 13.4, i === 2 ? 'w' : i % 4 ? '' : 'r']) },
  avelia: { name: 'Avelia Horizon', h: 4.35, nose: 'tgv', decks: 2, doors: [-6.4], dw: 1.1, leaves: 1, win: 'ribbon', jacobs: 1, pan: [0, 9], cars: [['power', 19, ''], ['mid', 18.7, '1q'], ['mid', 18.7, '1'], ['mid', 18.7, 'b'], ['mid', 18.7, 'w'], ['mid', 18.7, ''], ['mid', 18.7, 'r'], ['mid', 18.7, ''], ['mid', 18.7, 'q'], ['power', 19, '']] },
  crossrail: { name: 'FLIRT Crossrail', h: 4.0, nose: 'flirt', doors: [-5.4, 0, 5.4], dw: 1.6, win: 'ribbon', jacobs: 1, pan: [2, 5], cars: many(8, i => [i % 7 ? 'mid' : 'cab', i % 7 ? 19.2 : 22, i === 0 ? '1' : i === 3 || i === 4 ? 'w' : i === 7 ? 'r' : '']) },
  bart: { name: 'BART Legacy Fleet', h: 3.2, nose: 'bart', doors: [-5.2, 5.2], dw: 1.5, win: 'pane', cars: many(8, i => [i % 7 ? 'mid' : 'cab', i % 7 ? 21.3 : 22.9, i % 7 === 0 ? 'w' : i === 3 ? 'r' : '']) },
  s700: { name: 'Siemens S700', h: 3.7, nose: 'tram2', low: 1, under: 'mid', doors: [-1.4], midDoors: [0], dw: 1.4, win: 'pane', jacobs: 1, pan: [0], cars: [['cab', 12.4, 'r'], ['mid', 5.4, 'w'], ['cab', 12.4, '']] },
  s700x2: { name: 'Siemens S700', h: 3.7, nose: 'tram2', low: 1, under: 'mid', doors: [-1.4], midDoors: [0], dw: 1.4, win: 'pane', jacobs: 1, pan: [0, 3], split: 3, cars: [['cab', 12.2, 'r'], ['mid', 5.4, 'w'], ['cab', 12.2, ''], ['cab', 12.2, ''], ['mid', 5.4, 'w'], ['cab', 12.2, 'r']] },
  lrv4: { name: 'Siemens LRV4', h: 3.5, nose: 'tram2', doors: [-2.6, 2.2], dw: 1.3, win: 'pane', jacobs: 1, pan: [0, 2], split: 2, cars: [['cab', 11.5, 'w'], ['cab', 11.5, ''], ['cab', 11.5, ''], ['cab', 11.5, 'w']] },
  p3010: { name: 'Kinkisharyo P3010', h: 3.7, nose: 'box', doors: [-3.2, 1.6], dw: 1.3, win: 'pane', jacobs: 1, pan: [0], cars: [['cab', 13.5, 'w'], ['cab', 13.5, 'r']] },
  flirt4: { name: 'SolTrans FLIRT 400', h: 4.0, nose: 'flirt', doors: [-3.6, 3.6], dw: 1.4, win: 'ribbon', jacobs: 1, pan: [1], cars: [['cab', 21.5, '1'], ['mid', 17, 'w'], ['mid', 17, 'r'], ['cab', 21.5, 'r']] },
  flirt6: { name: 'SolTrans FLIRT 400', h: 4.0, nose: 'flirt', doors: [-3.6, 3.6], dw: 1.4, win: 'ribbon', jacobs: 1, pan: [1, 4], cars: [['cab', 21.5, '1'], ['mid', 17, ''], ['mid', 17, 'w'], ['mid', 17, 'r'], ['mid', 17, ''], ['cab', 21.5, 'r']] },
  flirtnc: { name: 'FLIRT North Coast', h: 4.0, nose: 'flirt', doors: [-5], dw: 1.3, win: 'ribbon', jacobs: 1, battery: 1, livery: 'alta', cars: [['cab', 21.5, '1'], ['mid', 17, 'b'], ['mid', 17, 'w'], ['mid', 17, 'r'], ['cab', 21.5, 'r']] },
  altalink: { name: 'AltaLink', h: 4.0, nose: 'loco', doors: [-10.6, 10.6], dw: 0.95, leaves: 1, win: 'pane', cars: [['loco', 23, ''], ['mid', 25.4, '1'], ['mid', 25.4, 'b'], ['mid', 25.4, 'w'], ['mid', 25.4, ''], ['mid', 25.4, ''], ['mid', 25.4, 'r']] },
  skyline: { name: 'Skyline people mover', h: 3.6, nose: 'box', doors: [-4, 4], dw: 1.7, win: 'ribbon', livery: 'skyline', cars: many(4, i => [i % 3 ? 'mid' : 'cab', 19.5, i % 3 ? 'w' : 'r']) },
  skyline2: { name: 'Skyline people mover', h: 3.6, nose: 'box', doors: [-4, 4], dw: 1.7, win: 'ribbon', livery: 'skyline', cars: many(2, i => ['cab', 19.5, 'wr']) },
  vario: { name: 'Stadler Variobahn', h: 3.45, nose: 'tram', low: 1, under: 'alt', doors: [-1], midDoors: [0], dw: 1.4, win: 'ribbon', jacobs: 1, pan: [2], cars: [['cab', 8.2, ''], ['mid', 5.2, 'w'], ['mid', 5.6, ''], ['mid', 5.2, 'r'], ['cab', 8.2, '']] },
  cq400: { name: 'Stadler CQ400', h: 3.6, nose: 'metro', doors: [-6.6, 0, 6.6], dw: 1.5, win: 'ribbon', split: 4, cars: many(8, i => [i % 4 === 0 || i % 4 === 3 ? 'cab' : 'mid', 21.5, i % 4 === 1 ? 'w' : i % 7 ? '' : 'r']) },
  capricorn: { name: 'Stadler Capricorn', h: 3.8, nose: 'alpine', doors: [-3.8], dw: 1.3, win: 'pane', jacobs: 1, pan: [1], livery: 'mtn', cars: [['cab', 20.2, '1'], ['mid', 18, 'w'], ['mid', 18, 'r'], ['cab', 20.2, '']] },
  allegra: { name: 'Stadler Allegra', h: 3.8, nose: 'alpine', doors: [-4.4], dw: 1.3, win: 'pane', pan: [1], livery: 'mtn', cars: [['cab', 16.9, '1'], ['mid', 15.7, 'wr'], ['cab', 16.9, '']] },
  steam: { name: 'Steam train', h: 3.8, nose: 'box', doors: [-9, 0, 9], dw: 0.8, leaves: 1, win: 'pane', livery: 'steam', cars: [['steam', 17, ''], ['mid', 19.8, ''], ['mid', 19.8, 'b'], ['mid', 19.8, 'w'], ['mid', 19.8, '']] },
};
const TRAIN_OF = { // the model's name in the save -> TRAINS
  'SolTrans Pacific Stock (8-car)': 's8', 'KISS160 USA': 'kiss', 'DE Tram | Stadler Citylink TramTrain': 'citylink', 'BR Class 555 Stadler METRO EMU Colourable': 'metro', 'BR Class 555 Stadler METRO EMU': 'metro',
  'Avelia Horizon': 'avelia', 'Stadler FLIRT 500 Crossrail': 'crossrail', 'BART A,B, and C Class Train': 'bart', 'Siemens S700 (30m)': 's700', 'Siemens S700 (60m)': 's700x2', 'Siemens S700 (25m/US)': 's700',
  'LRV4': 'lrv4', 'Stadler FLIRT 400': 'flirt6', 'Stadler FLIRT 400 S-Bahn': 'flirt4', 'Stadler FLIRT 160 XL - FLIRT 3 Design': 'flirt4', 'Stadler FLIRT 200 - FLIRT 3 Design': 'flirt4', 'Stadler FLIRT NC': 'flirtnc',
  'Stadler Euro DuFour': 'altalink', 'Honolulu Skyline': 'skyline', 'End Car (Coupled)': 'skyline2', 'GB Tram | Stadler Variobahn London': 'vario', 'Stadler MARTA CQ400': 'cq400', 'Kinkisharyo P3010': 'p3010',
  'ABe 4/16 RhB Capricorn': 'capricorn', 'RhB ABe 8/12': 'allegra', 'BR Standard Class 2 2-6-0': 'steam', 'BR Standard Class 3 2-6-2T': 'steam',
};
const TRAIN_FALLBACK = { ice: 'avelia', ic: 'kiss', re: 'flirt6', s: 'flirt4', metro: 's8', tram: 's700', heritage: 'steam', shuttle: 'skyline' };

const Trains = (() => {
  // { id, spec, sure }: the type a line usually runs with. sure: every train on it is that type
  let BY = null;
  function of(L) {
    if (!BY) {
      BY = new Map();
      for (const [, mi, code] of DATA.trains || []) { const id = TRAIN_OF[DATA.models[mi]]; if (!id || !code) continue; const m = BY.get(code) || BY.set(code, new Map()).get(code); m.set(id, (m.get(id) || 0) + 1); }
    }
    const m = [...(BY.get(L.code) || [])].sort((a, b) => b[1] - a[1]), id = m.length ? m[0][0] : TRAIN_FALLBACK[modeOf(L)] || 'flirt4';
    return { id, spec: TRAINS[id], sure: m.length === 1 };
  }
  const liveryOf = (L, spec) => {
    if (spec.livery) return LIVERY[spec.livery];
    const g = L.group.id, op = FARES.opOf(L);
    return LIVERY[op === 'ALTA' ? 'alta' : g === 'cr' ? 'cr' : g === 'coast' ? 'coast' : { TSF: 'tsf', TSD: 'tsd', TPS: 'tps', TSC: 'tsc', UT: 'ut', TLV: 'tlv' }[op] || 'grid'];
  };

  // ---------- drawing ----------
  const B = 91; // the bottom of the body; the rail is at 100
  const f1 = n => +n.toFixed(1);
  // The cab, from the roof at (x, T) to the bottom at (x, B). n: how far it sticks out. out: the outline. glass: the windscreen from
  // the side. lamp: the headlight
  const NOSE = {
    s: { n: 10, out: (x, T) => `C${x + 5},${T} ${x + 6.5},${T + 3} ${x + 7.5},${T + 12} L${x + 10},${B - 9} L${x + 9},${B}`, glass: (x, T) => `M${x + 1},${T + 5}H${x + 6.4}L${x + 8.4},${T + 18}H${x + 1}Z`, lamp: T => [7.6, B - 9] },
    metro: { n: 13, out: (x, T) => `C${x + 6},${T} ${x + 8},${T + 3} ${x + 9.4},${T + 11} L${x + 13},${B - 9} Q${x + 13},${B - 2} ${x + 10},${B}`, glass: (x, T) => `M${x - 1},${T + 5}H${x + 7.4}Q${x + 9.4},${T + 9} ${x + 11},${T + 19}H${x + 2}Q${x - 1},${T + 14} ${x - 1},${T + 5}Z`, lamp: T => [9.6, B - 8] },
    kiss: { n: 30, out: (x, T) => `C${x + 11},${T} ${x + 17},${T + 5} ${x + 20.5},${T + 17} L${x + 27},${B - 14} Q${x + 31},${B - 6} ${x + 27},${B}`, glass: (x, T) => `M${x + 7},${T + 8}Q${x + 15},${T + 8} ${x + 18.4},${T + 16}L${x + 22.6},${T + 28}H${x + 9}Q${x + 6},${T + 18} ${x + 7},${T + 8}Z`, lamp: T => [23, B - 11] },
    flirt: { n: 34, out: (x, T) => `C${x + 13},${T} ${x + 21},${T + 5} ${x + 25},${T + 17} L${x + 31},${B - 13} Q${x + 35},${B - 5} ${x + 30},${B}`, glass: (x, T) => `M${x + 9},${T + 5}Q${x + 18},${T + 6} ${x + 22.4},${T + 15}L${x + 25.6},${T + 21.5}H${x + 11}Q${x + 7},${T + 13} ${x + 9},${T + 5}Z`, lamp: T => [26.5, B - 11] },
    tgv: { n: 86, out: (x, T) => `C${x + 30},${T} ${x + 46},${T + 7} ${x + 61},${T + 20} C${x + 74},${T + 27} ${x + 86},${B - 13} ${x + 86},${B - 6} Q${x + 85},${B} ${x + 77},${B}`, glass: (x, T) => `M${x + 25},${T + 4.6}C${x + 38},${T + 6} ${x + 47},${T + 11} ${x + 57},${T + 20}H${x + 38}Q${x + 28},${T + 13} ${x + 25},${T + 4.6}Z`, lamp: T => [72, B - 13] },
    tram: { n: 24, out: (x, T) => `C${x + 9},${T} ${x + 15},${T + 4} ${x + 18},${T + 13} Q${x + 24},${T + 25} ${x + 23.4},${B - 5} Q${x + 23},${B} ${x + 18},${B}`, glass: (x, T) => `M${x + 1},${T + 6}H${x + 13}Q${x + 16.6},${T + 12} ${x + 20.4},${T + 22}H${x + 4}Q${x},${T + 16} ${x + 1},${T + 6}Z`, lamp: T => [18.4, B - 8] },
    tram2: { n: 16, out: (x, T) => `C${x + 6},${T} ${x + 10},${T + 3} ${x + 11.6},${T + 12} L${x + 15.6},${B - 10} Q${x + 17},${B - 2} ${x + 12},${B}`, glass: (x, T) => `M${x + 1},${T + 6}H${x + 8.4}Q${x + 11},${T + 13} ${x + 13},${T + 21}H${x + 1}Z`, lamp: T => [11.8, B - 8] },
    box: { n: 11, out: (x, T) => `C${x + 6},${T} ${x + 8},${T + 2} ${x + 8.6},${T + 8} L${x + 11},${B - 10} L${x + 10},${B}`, glass: (x, T) => `M${x},${T + 5}H${x + 7}L${x + 9.4},${T + 19}H${x}Z`, lamp: T => [7.8, B - 9] },
    bart: { n: 27, out: (x, T) => `L${x + 5},${T} L${x + 23},${B - 15} L${x + 27},${B - 11} L${x + 27},${B - 5} Q${x + 26},${B} ${x + 21},${B}`, glass: (x, T) => `M${x - 1},${T + 4}H${x + 5}L${x + 16.4},${T + 16}H${x - 1}Z`, lamp: T => [22.6, B - 8] },
    alpine: { n: 19, out: (x, T) => `C${x + 8},${T} ${x + 12},${T + 4} ${x + 14},${T + 13} L${x + 18.6},${B - 12} Q${x + 20},${B - 3} ${x + 16},${B}`, glass: (x, T) => `M${x + 2},${T + 6}H${x + 10}Q${x + 13},${T + 12} ${x + 15.4},${T + 21}H${x + 4}Q${x + 1},${T + 14} ${x + 2},${T + 6}Z`, lamp: T => [14.4, B - 9] },
    loco: { n: 25, out: (x, T) => `C${x + 9},${T} ${x + 14},${T + 4} ${x + 17},${T + 15} L${x + 24},${B - 13} Q${x + 26},${B - 4} ${x + 22},${B}`, glass: (x, T) => `M${x + 6},${T + 5}Q${x + 12},${T + 6} ${x + 15.4},${T + 14}L${x + 19},${T + 21}H${x + 8}Q${x + 5},${T + 13} ${x + 6},${T + 5}Z`, lamp: T => [19.6, B - 10] },
  };
  const wheel = (x, r = 4.4) => `<circle cx="${f1(x)}" cy="${100 - r}" r="${r}" fill="#30363b"/><circle cx="${f1(x)}" cy="${100 - r}" r="${f1(r * .62)}" fill="#6f777d"/><circle cx="${f1(x)}" cy="${100 - r}" r="1.1" fill="#24292d"/>`;
  const bogie = (x, half = 12) => `<path d="M${f1(x - half - 4)},${B + 1}h${half * 2 + 8}l-2,4h-${half * 2 + 4}z" fill="#22272b"/>${wheel(x - half)}${wheel(x + half)}<rect x="${f1(x - 3)}" y="${B + .5}" width="6" height="4.4" rx="1" fill="#50575d"/>`;
  const glass = (x, y, w, h, r = 1.6) => w < 2 ? '' : `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${r}" fill="url(#tg)"/>`;
  // light falling across the windows
  const sheen = (x, y, w, h) => w < 14 ? '' : `<path d="M${f1(x + w * .3)},${f1(y)}h${f1(Math.min(9, w * .16))}l-${f1(h * .7)},${f1(h)}h-${f1(Math.min(9, w * .16))}z" fill="#fff" opacity=".16"/>`;
  function door(cx, spec, y, h, col) {
    const w = spec.dw * 10, n = spec.leaves || 2, x = cx - w / 2, lw = w / n;
    return `<rect x="${f1(x - .8)}" y="${f1(y - .8)}" width="${f1(w + 1.6)}" height="${f1(h + .8)}" rx="1.4" fill="#1b2126" opacity=".55"/>` + many(n, i =>
      `<rect x="${f1(x + i * lw + .25)}" y="${f1(y)}" width="${f1(lw - .5)}" height="${f1(h)}" rx=".9" fill="${col}"/><rect x="${f1(x + i * lw + 1.5)}" y="${f1(y + 2.2)}" width="${f1(lw - 3)}" height="${f1(h * .52)}" rx="1" fill="url(#tg)"/>`).join('') +
      `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx=".9" fill="url(#ts)" opacity=".5"/>`;
  }
  const pantograph = (x, T) => `<path d="M${x - 8},${T - .6}h15M${x - 5},${T - 1}L${x + 8},${T - 6}L${x - 3},${T - 11.6}M${x - 7},${T - 11.8}h8" fill="none" stroke="#4a5157" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/>`;

  // One car, facing right. kind: cab (the cab at the right end), mid, power (a TGV's power car), loco, steam
  function car(spec, kind, len, has, V, L, o = {}) {
    if (kind === 'steam') return steamEngine(len * 10);
    const W = len * 10, T = 100 - spec.h * 10 - 2, id = `t${++N}`, cab = kind !== 'mid', nose = NOSE[spec.nose], n = cab ? nose.n : 0, x1 = W - n, low = spec.low, deck2 = spec.decks === 2;
    const left = kind === 'loco' ? `M${n},${T}H${x1}` : `M3,${T}H${cab ? x1 : W - 3}`, r = 3;
    const back = kind === 'loco' ? `H${n}${mirrorNose(nose, T, n)}Z` : `H1.5Q0,${B} 0,${B - 2}V${T + r}Q0,${T} ${r},${T}Z`;
    const body = left + (cab ? nose.out(x1, T) : `Q${W},${T} ${W},${T + r}V${B - 2}Q${W},${B} ${W - 1.5},${B}`) + back;
    const paint = [`<rect x="-2" y="${T - 2}" width="${W + 4}" height="${B - T + 4}" fill="${V.body}"/>`];
    // the colors sweeping back from the cab
    if (cab && V.sweep.length) {
      const s = Math.min(13, (W - n) / 7), sl = (B - T) * .62;
      V.sweep.slice().reverse().forEach((c, i, a) => { const x = x1 - (a.length - i) * s * .8 + (spec.nose === 'tgv' ? 26 : 4); paint.push(`<path d="M${f1(x)},${T - 2}H${W + 4}V${B + 2}H${f1(x - sl)}C${f1(x - sl * .5)},${f1(B - 9)} ${f1(x - 6)},${f1(T + 18)} ${f1(x)},${T - 2}Z" fill="${c}"/>`); });
    }
    if (kind === 'loco') paint.push(...V.sweep.slice().reverse().map((c, i, a) => `<path d="M-4,${T - 2}H${f1(n - 4 + (a.length - i) * 9)}C${f1(n + (a.length - i) * 9)},${T + 18} ${f1(n + 6 + (a.length - i) * 9)},${B - 9} ${f1(n + 14 + (a.length - i) * 9)},${B + 2}H-4Z" fill="${c}"/>`), `<path d="M-4,${T + 2}H${n * .48}Q${n * .26},${B - 14} ${n * .14},${B - 3.6}H-4Z" fill="${V.mask}"/>`);
    if (V.wave) paint.push(`<path d="M-2,${B - 7}${many(Math.ceil(W / 26) + 1, i => `q6.5,-5 13,0t13,0`).join('')}V${B + 2}H-2Z" fill="${V.wave}"/>`);
    if (V.stripe) paint.push(`<rect x="-2" y="${B - 11.5}" width="${W + 4}" height="2.6" fill="${V.stripe}"/>`);
    paint.push(`<rect x="-2" y="${B - 3.6}" width="${W + 4}" height="6" fill="${V.sill}"/>`, `<rect x="-2" y="${T - 2}" width="${W + 4}" height="4.4" fill="${V.roof}"/>`);
    if (cab) paint.push(`<path d="M${x1 + n * .52},${T + 2}L${W + 6},${T + 2}V${B - 3.6}H${x1 + n * .86}Q${x1 + n * .74},${B - 14} ${x1 + n * .52},${T + 2}Z" fill="${V.mask}"/>`);
    if (has.includes('1') && !cab) paint.push(`<rect x="0" y="${T + 2.4}" width="${W}" height="1.5" fill="#f2c230"/>`); // the yellow line of 1st class
    if (has.includes('1') && cab) paint.push(`<rect x="0" y="${T + 2.4}" width="${x1 - 4}" height="1.5" fill="#f2c230"/>`);
    // doors, then windows in what's left
    const dy = deck2 ? 70 : low ? 68 : 66, dh = B - dy - (low ? 1.6 : 3.8), usable = [4, cab ? x1 - (spec.nose === 'tgv' ? -20 : 1) : W - 4], mid = (usable[0] + usable[1]) / 2;
    const passenger = kind === 'cab' || kind === 'mid', ds = passenger ? (kind === 'mid' && spec.midDoors || spec.doors).map(d => mid + d * 10 * (kind === 'cab' ? Math.min(1, (usable[1] - 8) / W * 1.02) : 1)) : [];
    const col = V.door || L.color, parts = [];
    const spans = (pad, y) => { const cut = ds.map(d => [d - spec.dw * 5 - pad, d + spec.dw * 5 + pad]); let a = usable[0] + 1; const out = []; for (const [p, q] of cut) { if (p - a > 4) out.push([a, p]); a = q; } if (usable[1] - 1 - a > 4) out.push([a, usable[1] - 1]); return out; };
    const rows = deck2 ? [[T + 6.4, 8.4, 0], [B - 16.5, 8.4, 1]] : [[T + 8.4, low ? 13.5 : 11.5, 1]];
    if (passenger) for (const [y, h, byDoors] of rows) for (const [a, b] of byDoors ? spans(2.4) : [[usable[0] + 3, usable[1] - 4]]) {
      if (has.includes('b') && b - a > 60) { // the bistro: long windows with a counter and lamps behind them
        parts.push(glass(a, y, b - a, h, 2), many(Math.floor((b - a) / 12), i => `<circle cx="${f1(a + 8 + i * 12)}" cy="${f1(y + 3)}" r="1.1" fill="#ffd27a"/>`).join('')); continue; }
      if (spec.win === 'ribbon') { const k = Math.max(1, Math.round((b - a) / 21)); parts.push(glass(a, y, b - a, h, 2), many(k - 1, i => `<rect x="${f1(a + (b - a) * (i + 1) / k - .35)}" y="${f1(y)}" width=".7" height="${h}" fill="#0c1318" opacity=".7"/>`).join(''), many(k, i => sheen(a + (b - a) * i / k, y, (b - a) / k, h)).join('')); }
      else { const k = Math.max(1, Math.round((b - a) / 17)), w = (b - a) / k; parts.push(many(k, i => glass(a + i * w + 1.1, y, w - 2.2, h) + sheen(a + i * w + 1.1, y, w - 2.2, h)).join('')); }
    }
    if (kind === 'power') parts.push(many(5, i => `<rect x="${12 + i * 13}" y="${T + 11}" width="9" height="13" rx="1" fill="#59616a" opacity=".55"/><path d="M${13 + i * 13},${T + 14}h7M${13 + i * 13},${T + 17}h7M${13 + i * 13},${T + 20}h7" stroke="#2b3238" stroke-width=".7"/>`).join(''));
    if (kind === 'loco') parts.push(many(7, i => `<rect x="${f1(W / 2 - 62 + i * 18)}" y="${T + 9}" width="13" height="11" rx="1" fill="#59616a" opacity=".6"/><path d="M${f1(W / 2 - 60 + i * 18)},${T + 12}h9m-9,2.6h9m-9,2.6h9" stroke="#2b3238" stroke-width=".7"/>`).join(''), door(W - n - 9, { dw: .8, leaves: 1 }, 68, 19, V.body), door(n + 9, { dw: .8, leaves: 1 }, 68, 19, V.body));
    parts.push(ds.map(d => door(d, spec, dy, dh, col)).join(''));
    if (cab) { const [lx, ly] = nose.lamp(T); parts.push(`<path d="${nose.glass(x1, T)}" fill="url(#tg)"/><path d="${nose.glass(x1, T)}" fill="url(#tr)" opacity=".5"/>${kind === 'loco' ? `<g transform="translate(${n},0) scale(-1,1)"><path d="${nose.glass(0, T)}" fill="url(#tg)"/></g>` : ''}<ellipse class="lamp" cx="${f1(x1 + lx)}" cy="${f1(ly)}" rx="2.6" ry="1.5" fill="${o.tail ? '#ff4b3a' : '#fff6d0'}"/>`); }
    // on the roof: air conditioning, and batteries on the North Coast train
    const roof = passenger || kind === 'power' ? [[.2, .24], [.6, .22]].map(([a, w]) => `<rect x="${f1(usable[0] + (usable[1] - usable[0]) * a)}" y="${T - 2.6}" width="${f1((usable[1] - usable[0]) * w)}" height="3.4" rx="1.4" fill="#8f979c"/>`).join('') : `<rect x="${W / 2 - 40}" y="${T - 2.4}" width="80" height="3" rx="1.2" fill="#6d757a"/>`;
    const bog = spec.under ? (o.wheels ? bogie(cab ? spec.under === 'alt' ? x1 / 2 + 4 : x1 - 26 : W / 2, 9) : '')
      : spec.jacobs && !['power', 'loco'].includes(kind) ? (cab ? bogie(x1 - (low ? 34 : 26), low ? 9 : 12) : '') : bogie(28) + bogie(W - 28 - (cab && spec.nose === 'tgv' ? 22 : 0));
    return `${bog}${spec.livery === 'steam' ? '' : roof}${o.pan ? pantograph(W * (cab ? .34 : .5), T - 1.6) : ''}
      <clipPath id="${id}"><path d="${body}"/></clipPath><g clip-path="url(#${id})">${paint.join('')}<rect x="-2" y="${T - 2}" width="${W + 4}" height="${B - T + 4}" fill="url(#ts)"/></g>
      <path d="${body}" fill="none" stroke="#12181d" stroke-opacity=".45" stroke-width=".7"/>${parts.join('')}`;
  }
  const mirrorNose = (nose, T, n) => { // the same outline at the left end, from the bottom up to the roof (a locomotive has two cabs)
    const pts = nose.out(0, T).replace(/([CLQ])/g, ' $1 ').trim().split(/[\s]+(?=[CLQ])/).map(s => { const [c, ...r] = s.trim().split(/\s+/); return [c, r.map(p => p.split(',').map(Number))]; });
    let at = [0, T]; const segs = pts.map(([c, p]) => { const from = at; at = p[p.length - 1]; return [c, [from, ...p.slice(0, -1)]]; });
    return segs.reverse().map(([c, p]) => c + p.slice().reverse().map(([x, y]) => `${f1(n - x)},${f1(y)}`).join(' ')).join('') ;
  };
  function steamEngine(W) {
    const g = '#1f4a35', k = '#1c2023', y = '#e3c27a';
    return `<g>${[W - 46, W - 64, W - 82].map(x => `<circle cx="${x}" cy="91.6" r="8.4" fill="#26302b"/><circle cx="${x}" cy="91.6" r="6.6" fill="none" stroke="#7d8a83" stroke-width="1.1"/><path d="M${x - 6},91.6h12M${x},85.6v12M${x - 4.4},87.2l8.8,8.8M${x + 4.4},87.2l-8.8,8.8" stroke="#7d8a83" stroke-width=".7"/><circle cx="${x}" cy="91.6" r="1.5" fill="#c9ced0"/>`).join('')}
      ${wheel(W - 18, 4.4)}${[16, 34, 52].map(x => wheel(x, 4.8)).join('')}
      <path d="M${W - 84},93.4L${W - 46},93.4L${W - 24},89" stroke="#c9ced0" stroke-width="1.8" fill="none" stroke-linecap="round"/><rect x="${W - 32}" y="83" width="15" height="7.6" rx="1.6" fill="${k}"/>
      <path d="M4,88V67Q4,65 6,65H62V88Z" fill="${g}"/><path d="M7,65q12,-7 26,-5t26,5z" fill="#15181a"/><path d="M8,85V69H58V85Z" fill="none" stroke="${y}" stroke-width=".8"/>
      <path d="M68,88V58H92V88Z" fill="${g}"/><path d="M65,58q14,-5 30,0v2H65z" fill="${k}"/><rect x="73" y="63" width="13" height="10" rx="1.4" fill="url(#tg)"/>
      <path d="M92,66L${W - 20},68Q${W - 14},68 ${W - 14},74V82H92Z" fill="${g}"/><path d="M92,66L${W - 20},68Q${W - 14},68 ${W - 14},74V82H92Z" fill="url(#ts)"/>${[104, 118, 132].map(x => `<rect x="${x}" y="67" width="1.2" height="15" fill="${y}"/>`).join('')}
      <rect x="${W - 34}" y="67.4" width="20" height="15" rx="2" fill="${k}"/><path d="M${W - 28},68V57h-1.6v-2h9.2v2h-1.6v11z" fill="${k}"/><path d="M${W - 58},67.6q0,-6 5,-6t5,6z" fill="#b98a34"/><rect x="66" y="82" width="${W - 82}" height="4" fill="${k}"/><rect x="66" y="82" width="${W - 82}" height="1" fill="#b3322c"/><path d="M${W - 18},84h14v3.6h-14z" fill="#b3322c"/><path d="M${W - 5},82.6v7" stroke="#8b9296" stroke-width="1.6"/><circle cx="${W - 11}" cy="81" r="1.9" fill="#fff6d0" stroke="#1c2023" stroke-width=".8"/></g>`;
  }
  let N = 0;
  const DEFS = `<defs><linearGradient id="tg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#16212a"/><stop offset=".55" stop-color="#2b3f4e"/><stop offset="1" stop-color="#4b6577"/></linearGradient>
    <linearGradient id="ts" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".22" stop-color="#fff" stop-opacity=".1"/><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".24"/></linearGradient>
    <linearGradient id="tr" x1="0" y1="0" x2="1" y2="1"><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".5"/><stop offset=".62" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>`;

  // The cars in the order they're drawn, back to front: [{ x, w, kind, has, no, flip }]. no: its number from the front (engines have none)
  const GAP = 4;
  function layout(spec, dir = 0) {
    const cars = spec.cars.map(([kind, len, has], i) => ({ kind, len, has, i })), n = cars.length;
    // dir 0: the first in the list leads. An engine always leads: it runs around its train at the end of the line
    const order = dir === 0 || /loco|steam/.test(cars[0].kind) ? cars : cars.slice().reverse();
    let x = 0, no = 0;
    for (const c of order) c.no = /cab|mid/.test(c.kind) ? ++no : 0;
    // which way the cab points: out of its own unit (a train can be two units coupled)
    const unit = spec.split || n;
    const out = order.slice().reverse().map((c, k) => { const pos = n - 1 - k, inUnit = pos % unit; const o = { ...c, x, w: c.len * 10, flip: /cab|power/.test(c.kind) && inUnit === unit - 1 && unit > 1, lead: pos === 0, tail: pos === n - 1 }; x += o.w + GAP; return o; });
    return { cars: out, w: x - GAP, total: no };
  }
  function svg(spec, L, dir = 0) {
    const V = liveryOf(L, spec), { cars, w } = layout(spec, dir), seen = new Map(), defs = [], pan = new Set(spec.pan || []), wheels = c => spec.under !== 'alt' || c.i % 2 === 0;
    const use = cars.map(c => {
      const key = [c.kind, c.len, c.has, pan.has(c.i), c.tail && c.flip, wheels(c)].join();
      if (!seen.has(key)) { const id = `c${++N}`; seen.set(key, id); defs.push(`<g id="${id}">${car(spec, c.kind, c.len, inCar(c, L).join(''), V, L, { pan: pan.has(c.i), tail: c.tail && c.flip, wheels: wheels(c) })}</g>`); }
      return `<use href="#${seen.get(key)}" transform="${c.flip ? `translate(${f1(c.x + c.w)},0) scale(-1,1)` : `translate(${f1(c.x)},0)`}"/>`;
    }).join('');
    const joints = cars.slice(1).map((c, i) => { const p = cars[i], x = c.x - GAP / 2, coupled = p.lead === false && /cab/.test(p.kind) && /cab/.test(c.kind) && !p.flip && c.flip; const T = 100 - spec.h * 10 + 3;
      const engine = /loco|steam/.test(c.kind) || /loco|steam/.test(p.kind);
      return (coupled || engine ? `<rect x="${f1(x - 5)}" y="86" width="10" height="2.4" fill="#2b3135"/>` : `<rect x="${f1(x - 3.4)}" y="${f1(T)}" width="6.8" height="${f1(B - T - 3)}" fill="#22282c"/><path d="M${f1(x - 1.2)},${f1(T)}V${B - 3}M${f1(x + 1.2)},${f1(T)}V${B - 3}" stroke="#454d53" stroke-width=".7"/>`)
        + (spec.jacobs && !spec.under && !coupled && !/power|loco/.test(c.kind + p.kind) ? bogie(x, spec.low ? 9 : 12) : ''); }).join('');
    return `<svg class="trn" viewBox="-6 34 ${f1(w + 12)} 68" width="${f1(w + 12)}" height="68" aria-hidden="true" focusable="false">${DEFS}${defs.length ? `<defs>${defs.join('')}</defs>` : ''}${joints}${use}<rect x="-6" y="100" width="${f1(w + 12)}" height="1.6" fill="#8b8378"/></svg>`;
  }
  // ---------- where to stand ----------
  // The game doesn't say where a platform's stairs and exits are. So every platform has one spot for its way out and one for the way to
  // other platforms, made up from its name: always the same one, whoever asks and whichever way the train is going
  const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return ((h ^ h >>> 13) >>> 0); };
  const SPOTS = [.08, .3, .5, .7, .92];
  // where that is along the train, 0 = its back, 1 = its front. The platform has a fixed west end and east end, trains face either
  function spot(x, what) {
    const d = LINES[x.line].dirs[x.dir], a = ll(d[Math.max(0, x.j - 1)].k), b = ll(d[x.j].k), east = (b[1] - a[1]) * .83 + (b[0] - a[0]) * .4 >= 0;
    const p = SPOTS[hash(`${stName(x.to)}|${d[x.j].pl || ''}|${what}`) % SPOTS.length];
    return east ? p : 1 - p;
  }
  // The best car for a ride x (planner.js) that goes on with next (another ride, or nothing). want: 'w' step-free, 'r' racks, '1' 1st class.
  // { no: its number from the front, x: the car, why: 'change' | 'exit' | 'same' | 'any' }
  function board(x, next, want = '') {
    const L = LINES[x.line], { spec } = of(L), lay = layout(spec, x.dir), seats = lay.cars.filter(c => c.no);
    const fits = want ? seats.filter(c => c.has.includes(want)) : seats, list = fits.length ? fits : seats, forWant = !!want && !!fits.length;
    const same = next && String(next.from) === String(x.to) && L.dirs[x.dir][x.j].pl && L.dirs[x.dir][x.j].pl === LINES[next.line].dirs[next.dir][next.i].pl;
    const short = lay.w < 420, why = same ? 'same' : short ? 'any' : next ? 'change' : 'exit';
    if ((same || short) && !forWant) return { why, lay, spec };
    const at = lay.w * spot(x, next ? 'change' : 'exit'), mid = c => c.x + c.w / 2;
    const best = list.reduce((m, c) => Math.abs(mid(c) - at) < Math.abs(mid(m) - at) ? c : m);
    return { why, no: best.no, car: best, lay, spec, want: forWant ? want : '' };
  }

  // ---------- on the page ----------
  const HAS = L => ({ 1: ['<b class="cl1">1</b>', '1st class'], b: [waveIcon('restaurant', 15), 'Bistro'], w: [waveIcon('accessible', 15), 'Step-free doors'], q: [waveIcon('volume_off', 15), 'Quiet car'],
    r: hasSurf(L) ? [SURF_SVG, 'Surf racks'] : hasSki(L) ? [SKI().svg, SKI().racks] : [waveIcon('luggage', 15), 'Bikes and luggage'] });
  // 1st class only where there is one to buy, the quiet car and bistro on the long lines
  const inCar = (c, L) => [...c.has].filter(h => h !== '1' && h !== 'q' && h !== 'b' || (h === '1' ? /^(s|re|ic|ice)$/ : h === 'b' ? /^(re|ic|ice|heritage)$/ : /^(ic|ice)$/).test(modeOf(L)));
  const mini = (lay, best) => `<span class="ts-mini" aria-hidden="true">${lay.cars.map(c => `<i class="${c.no ? '' : 'eng'} ${best && c.no === best ? 'on' : ''} ${c.lead ? 'lead' : ''}" style="flex-grow:${c.len}"></i>`).join('')}</span>`;
  // the drawing in a strip that scrolls sideways, each car's number and what's in it underneath
  function strip(L, dir, best) {
    const { spec, sure } = of(L), lay = layout(spec, dir), H = HAS(L), z = 1.1;
    return `<div class="ts-view" tabindex="0" role="group" aria-label="The train, front on the right"><div class="ts-in" style="width:${Math.round((lay.w + 12) * z)}px">
      ${best ? (c => `<span class="ts-best" style="left:${f1((c.x + 4) * z)}px;width:${f1((c.w + 4) * z)}px"><b>Board here</b></span>`)(lay.cars.find(c => c.no === best)) : ''}
      ${svg(spec, L, dir)}
      <div class="ts-cars">${lay.cars.map(c => `<span class="${best && c.no === best ? 'on' : ''}" style="width:${f1((c.w + GAP) * z)}px">${c.no ? `<b>${c.no}</b>` : ''}${inCar(c, L).map(h => `<i title="${H[h][1]}" role="img" aria-label="${H[h][1]}">${H[h][0]}</i>`).join('')}</span>`).join('')}</div></div></div>
      <p class="ts-cap"><span><span translate="no">${esc(spec.name)}</span> · <span>${lay.total} car${lay.total === 1 ? '' : 's'}</span>${sure ? '' : ' · <span>usually</span>'}</span><span class="ts-dir"><span>Direction of travel</span> ${waveIcon('arrow_forward', 16)}</span></p>`;
  }
  // "Car 3 · closest to your change to the J", and the drawing under it. next: the ride after it, or undefined
  function tipHTML(x, next, want = '', open = false) {
    const L = LINES[x.line], b = board(x, next, want), H = HAS(L), J = next && LINES[next.line].badge;
    const why = { change: `closest to your change to the ${esc(J || '')}`, exit: 'closest to the exit', same: 'your next train leaves from the same platform', any: 'it\'s a short train' }[b.why];
    const head = b.no ? `Car ${b.no}` : b.why === 'any' ? 'Any door' : 'Any car', extra = b.want ? H[b.want][1] : '';
    return `<details class="tstrip" ${open ? 'open' : ''}><summary><span class="ts-txt"><b>${head}</b>${extra ? ` <span class="ts-want">${extra}</span>` : ''} <span>${why}</span></span>${mini(b.lay, b.no)}${waveIcon('expand_more', 20)}</summary>${strip(L, x.dir, b.no)}</details>`;
  }
  // bring the car to board (or the front of the train) into view
  function settle(root = document) {
    for (const v of root.querySelectorAll('.ts-view')) {
      if (!v.clientWidth || v.dataset.set) continue;
      v.dataset.set = 1;
      const b = v.querySelector('.ts-best');
      v.scrollLeft = b ? b.offsetLeft + b.offsetWidth / 2 - v.clientWidth / 2 : v.scrollWidth;
    }
  }
  if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('toggle', e => { if (e.target.classList && e.target.classList.contains('tstrip')) settle(e.target); }, true);
  return { of, svg, layout, liveryOf, board, strip, tipHTML, settle };
})();
