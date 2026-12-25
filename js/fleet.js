// Fleet and gallery pages. The fleet comes from the save (data.js: models + trains, each train with its line);
// FLEET_INFO turns the mod names from the game into SolTrans names. The gallery reads gallery.js (your screenshots).
// Uses core.js (LINES, badgeHTML, esc, …), fares.js (FARES.opOf) and pages.js (setMain, opPill).

// Keyed by the model name in the save. Models with the same `name` are shown as one type with variants.
const FLEET_INFO = {
  'SolTrans Pacific Stock (8-car)': { name: 'Pacific Stock', maker: 'SolTrans · based on London S Stock', kind: 'Metro',
    note: 'The Grid workhorse: eight cars you can walk through end to end, air-conditioned, with wide doors for quick stops downtown.' },
  'KISS160 USA': { name: 'Stadler KISS', maker: 'Stadler', kind: 'Double-deck EMU',
    note: 'Double-deckers for S-Bahn, RE and InterCity across California, Las Vegas and Utah. Two floors of seats and a view over the freeway traffic.' },
  'DE Tram | Stadler Citylink TramTrain': { name: 'Stadler Citylink', maker: 'Stadler', kind: 'Tram-train',
    note: 'Street-running in town, mainline speeds outside it. The backbone of San Diego, and the Prospect Line through Park City.' },
  'BR Class 555 Stadler METRO EMU Colourable': { name: 'Stadler METRO', maker: 'Stadler', kind: 'Metro', variant: 'SolTrans livery' },
  'BR Class 555 Stadler METRO EMU': { name: 'Stadler METRO', maker: 'Stadler', kind: 'Metro', variant: 'Original livery',
    note: 'Low-floor walk-through metro trains for the K, O, P and G lines.' },
  'Avelia Horizon': { name: 'Avelia Horizon', maker: 'Alstom', kind: 'High-speed double-deck',
    note: 'Alta\'s ICE fleet: 200 mph (320 km/h) on two floors, from Los Angeles to San Francisco, Sacramento, Las Vegas and Park City.' },
  'Stadler FLIRT 500 Crossrail': { name: 'FLIRT Crossrail', maker: 'Stadler', kind: 'Crossrail EMU',
    note: '8-car fixed formations, 160 m long, 1,260 passengers each. Built for TLA Crossrail under downtown Los Angeles.' },
  'BART A,B, and C Class Train': { name: 'BART Legacy Fleet', maker: 'Rohr · Alstom', kind: 'Metro',
    note: 'The A, B and C cars, kept running and restored. Heritage, as on every TSF line.' },
  'Siemens S700 (30m)': { name: 'Siemens S700', maker: 'Siemens', kind: 'Light rail', variant: '30 m' },
  'Siemens S700 (60m)': { name: 'Siemens S700', maker: 'Siemens', kind: 'Light rail', variant: '60 m, coupled' },
  'Siemens S700 (25m/US)': { name: 'Siemens S700', maker: 'Siemens', kind: 'Light rail', variant: '25 m',
    note: 'Light rail in Salt Lake City, San Jose, San Diego and Palm Springs.' },
  'LRV4': { name: 'Siemens LRV4', maker: 'Siemens', kind: 'Light rail', note: 'Muni Metro\'s light rail vehicles, in and out of the Market Street subway.' },
  'Stadler FLIRT 400': { name: 'SolTrans FLIRT 400', maker: 'Stadler · SolTrans spec', kind: 'Regional EMU', variant: 'Regio',
    note: 'Our own FLIRT: 4- and 6-car sets with 1st class, for S-Bahn and RE where a double-decker would be too much train.' },
  'Stadler FLIRT 400 S-Bahn': { name: 'SolTrans FLIRT 400', maker: 'Stadler · SolTrans spec', kind: 'Regional EMU', variant: 'S-Bahn' },
  'Stadler FLIRT NC': { name: 'FLIRT North Coast', maker: 'Stadler · SolTrans spec', kind: 'Battery EMU',
    note: 'Battery cabs for the unwired North Coast, plus a bistro car and room for luggage and bikes. To Eureka and through the redwoods.' },
  'Stadler Euro DuFour': { name: 'AltaLink', maker: 'Stadler', kind: 'Locomotive and coaches',
    note: 'A Stadler Euro dual-mode locomotive with a rake of coaches, on the RE13 to Victorville and the RE18.' },
  'Honolulu Skyline': { name: 'Skyline people mover', maker: 'Hitachi Rail', kind: 'Driverless metro',
    note: 'Driverless airport trains at LAX and Oakland. Free to ride.' },
  'End Car (Coupled)': { name: 'Skyline people mover', maker: 'Hitachi Rail', kind: 'Driverless metro', variant: '2-car' },
  'GB Tram | Stadler Variobahn London': { name: 'Stadler Variobahn', maker: 'Stadler', kind: 'Tram', note: 'Low-floor trams for the T1.' },
  'Stadler MARTA CQ400': { name: 'Stadler CQ400', maker: 'Stadler', kind: 'Metro', note: 'The newest metro trains in the Bay, on BART S.' },
  'Kinkisharyo P3010': { name: 'Kinkisharyo P3010', maker: 'Kinkisharyo', kind: 'Light rail', note: 'Extra light rail cars for the desert lines in Palm Springs.' },
  'ABe 4/16 RhB Capricorn': { name: 'Stadler Capricorn', maker: 'Stadler · Rhaetian Railway design', kind: 'Mountain EMU',
    note: 'Swiss mountain railway trains for the Emma Line up Little Cottonwood Canyon to Snowbird and Alta.' },
  'RhB ABe 8/12': { name: 'Stadler Allegra', maker: 'Stadler · Rhaetian Railway design', kind: 'Mountain EMU',
    note: 'The Allegra climbs the Emma Line alongside the Capricorns, ski racks and all.' },
};

// built on first use: this file loads before core.js defines LINES
let FLEET_CACHE = null;
const fleet = () => FLEET_CACHE || (FLEET_CACHE = (() => {
  const models = DATA.models || [], byCode = new Map(LINES.map(L => [L.code, L]));
  const types = new Map();
  for (const [name, mi, code] of DATA.trains || []) {
    const raw = models[mi], info = FLEET_INFO[raw] || { name: raw, maker: '', kind: 'Train' };
    if (!types.has(info.name)) types.set(info.name, { name: info.name, maker: info.maker, kind: info.kind, note: '', trains: [], variants: new Map(), lines: new Map() });
    const t = types.get(info.name);
    if (info.note) t.note = info.note;
    const L = byCode.get(code);
    t.trains.push({ name, L, raw });
    if (info.variant) t.variants.set(info.variant, (t.variants.get(info.variant) || 0) + 1);
    if (L) t.lines.set(L, (t.lines.get(L) || 0) + 1);
  }
  const list = [...types.values()].sort((a, b) => b.trains.length - a.trains.length);
  for (const t of list) t.ops = [...new Set([...t.lines.keys()].map(L => FARES.opOf(L)))];
  // per line: [{ type, n }] for the line pages
  const perLine = new Map();
  for (const t of list) for (const [L, n] of t.lines) {
    if (!perLine.has(L)) perLine.set(L, []);
    perLine.get(L).push({ t, n });
  }
  return { list, perLine, total: (DATA.trains || []).length };
})());
const fleetSlug = name => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// "12 × Stadler KISS" for a line page
function lineFleetHTML(L) {
  const xs = fleet().perLine.get(L);
  if (!xs) return '';
  return `<div class="line-fleet">Runs with ${xs.map(({ t, n }) => `<a href="#fleet=${fleetSlug(t.name)}">${n} × ${esc(t.name)}</a>`).join(', ')}</div>`;
}

let FLEET_OP = '';
function renderFleet(focus) {
  const FLEET = fleet();
  const ops = [...new Set(FLEET.list.flatMap(t => t.ops))];
  const shown = FLEET.list.filter(t => !FLEET_OP || t.ops.includes(FLEET_OP));
  const photo = t => (window.SOLTRANS_GALLERY || []).find(p => p.fleet === t.name);
  // unit numbers, only when every train of the type follows one naming scheme (some keep names from another model)
  const numbers = t => {
    const names = t.trains.map(x => x.name).sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
    if (new Set(names.map(n => n.replace(/[\d\s/-]+$/, ''))).size > 1) return '';
    return names.length > 1 ? `Units ${names[0]} – ${names[names.length - 1]}` : `Unit ${names[0]}`;
  };
  setMain(`<div class="page-head"><h1>Fleet</h1><p>Every train in the SolTrans family, straight from the game: ${FLEET.total.toLocaleString('en-US')} trains of ${FLEET.list.length} types.
      Pictures in the <a href="#gallery">gallery</a>.</p></div>
    <div class="fleet-stats">
      <div class="card stat"><div class="k">Trains in service</div><div class="v">${FLEET.total.toLocaleString('en-US')}</div></div>
      <div class="card stat"><div class="k">Types</div><div class="v">${FLEET.list.length}</div></div>
      <div class="card stat"><div class="k">Biggest fleet</div><div class="v">${esc(FLEET.list[0].name)} <small>${FLEET.list[0].trains.length}</small></div></div>
      <div class="card stat"><div class="k">Made by Stadler</div><div class="v">${FLEET.list.filter(t => /Stadler/.test(t.maker)).reduce((n, t) => n + t.trains.length, 0)}</div></div>
    </div>
    <div class="fleet-filter"><button class="${FLEET_OP ? '' : 'on'}" data-fleet-op="">All operators</button>${ops.map(op =>
      `<button class="${FLEET_OP === op ? 'on' : ''}" data-fleet-op="${op}">${opPill(op)}</button>`).join('')}</div>
    <div class="fleet-grid">${shown.map(t => { const ph = photo(t); return `
      <article class="card fleet-card${focus === fleetSlug(t.name) ? ' focus' : ''}" id="fleet-${fleetSlug(t.name)}">
        <div class="fleet-pic${ph ? '' : ' empty'}">${ph ? `<img src="${esc(ph.src)}" alt="${esc(ph.title || t.name)}" loading="lazy">` : (x => TRAIN_OF[x.raw] && x.L ? Trains.svg(TRAINS[TRAIN_OF[x.raw]], x.L, 0) : `<span>${esc(t.kind)}</span>`)(t.trains.find(x => x.L) || {})}</div>
        <div class="fleet-body">
          <div class="fleet-top"><div><h3>${esc(t.name)}</h3><div class="fleet-maker">${esc(t.maker)}${t.maker ? ' · ' : ''}${esc(t.kind)}</div></div>
            <div class="fleet-n">${t.trains.length}<small>train${t.trains.length > 1 ? 's' : ''}</small></div></div>
          ${t.note ? `<p>${esc(t.note)}</p>` : ''}
          <div class="fleet-ops">${t.ops.map(opPill).join(' ')}</div>
          ${t.variants.size > 1 ? `<div class="fleet-var">${[...t.variants].map(([v, n]) => `<span>${esc(v)} <b>${n}</b></span>`).join('')}</div>` : ''}
          <div class="fleet-lines">${[...t.lines].sort((a, b) => netOrder(a[0], b[0])).map(([L, n]) =>
            `<a href="#line=${L.i}" title="${esc(L.title)}">${badgeHTML(L)}<small>×${n}</small></a>`).join('')}</div>
          <div class="fleet-nums">${esc(numbers(t))}</div>
        </div></article>`; }).join('')}</div>`);
  if (focus) { const el = document.getElementById('fleet-' + focus); if (el) el.scrollIntoView({ block: 'center' }); }
}

// ---------- gallery ----------
// Add pictures to gallery.js: { src: 'assets/gallery/ice5-mojave.jpg', title: 'ICE5 at dawn', place: 'Mojave', fleet: 'Avelia Horizon', tags: ['ICE'] }.
// `fleet` (a type name from the fleet page) also puts the picture on that fleet card.
let GALLERY_TAG = '';
function renderGallery() {
  const all = window.SOLTRANS_GALLERY || [];
  const tags = [...new Set(all.flatMap(p => p.tags || []))].sort();
  const shown = all.filter(p => !GALLERY_TAG || (p.tags || []).includes(GALLERY_TAG));
  setMain(`<div class="page-head"><h1>Gallery</h1><p>The network in pictures: trains, stations and the places in between.</p></div>
    ${all.length ? `${tags.length ? `<div class="fleet-filter"><button class="${GALLERY_TAG ? '' : 'on'}" data-gallery-tag="">All</button>${tags.map(t =>
      `<button class="${GALLERY_TAG === t ? 'on' : ''}" data-gallery-tag="${esc(t)}">${esc(t)}</button>`).join('')}</div>` : ''}
    <div class="gallery">${shown.map((p, i) => `<figure class="card gal-item"><a href="${esc(p.src)}" target="_blank" rel="noopener"><img src="${esc(p.src)}" alt="${esc(p.title || '')}" loading="lazy"></a>
      <figcaption><b>${esc(p.title || '')}</b>${p.place ? `<small>${esc(p.place)}</small>` : ''}</figcaption></figure>`).join('')}</div>`
    : `<div class="card gal-empty"><div class="gal-frames"><i></i><i></i><i></i></div>
      <h3>Pictures are on their way</h3>
      <p>Screenshots from the game will live here: ICE5 crossing the Mojave, the Emma Line in the snow, the Grid at dusk.</p></div>`}`);
}

document.addEventListener('click', e => {
  const f = e.target.closest('[data-fleet-op]');
  if (f) { FLEET_OP = f.dataset.fleetOp; renderFleet(); return; }
  const g = e.target.closest('[data-gallery-tag]');
  if (g) { GALLERY_TAG = g.dataset.galleryTag; renderGallery(); }
});
