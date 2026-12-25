// Day trips (#trips): the best places to ride to from each hub, with the journey time worked out by the planner,
// events coming up there, and the year's events calendar (events.js). Texts in English and Spanish: [en, es].
// Stations are given by name and rough position, as in events.js.
const TRIPS = [
  { id: 'smpier', art: 'beach', hub: ['Union Station', 34.0556, -118.2343], to: ['Santa Monica Pier', 34.0094, -118.4973],
    name: ['Santa Monica Pier', 'Muelle de Santa Mónica'], tag: ['Beach', 'Playa'],
    text: ['The pier, the Ferris wheel and the bike path to Venice. Ride the O line along the sand and get off wherever the waves look good.',
      'El muelle, la noria y el carril bici hasta Venice. Toma la línea O junto a la arena y bájate donde las olas se vean bien.'] },
  { id: 'hb', art: 'surf', hub: ['Union Station', 34.0556, -118.2343], to: ['Huntington Beach', 33.6553, -118.0029],
    name: ['Huntington Beach', 'Huntington Beach'], tag: ['Surf', 'Surf'],
    text: ['Surf City USA: the pier, Main Street and the longest stretch of sand in Orange County. H and O trains carry your board at both ends.',
      'Surf City USA: el muelle, Main Street y la playa más larga de Orange County. Los trenes H y O llevan tu tabla en ambos extremos.'] },
  { id: 'disney', art: 'park', hub: ['Union Station', 34.0556, -118.2343], to: ['Disneyland', 33.8121, -117.919],
    name: ['Anaheim resort', 'Resort de Anaheim'], tag: ['Theme parks', 'Parques temáticos'],
    text: ['Rides all day and fireworks at night, then a train home without the parking lot. The RE17 has you at the gates in twenty minutes.',
      'Atracciones todo el día y fuegos artificiales por la noche, y luego tren a casa sin pasar por el estacionamiento. El RE17 te deja en la entrada en veinte minutos.'] },
  { id: 'bigbear', art: 'mountain', hub: ['Union Station', 34.0556, -118.2343], to: ['Big Bear Lake', 34.2439, -116.9114],
    name: ['Big Bear Lake', 'Big Bear Lake'], tag: ['Mountains', 'Montaña'],
    text: ['Snow in winter, a lake and pine trails in summer, two hours from the palm trees. The Mountain Pass covers the trains and your lift ticket.',
      'Nieve en invierno, lago y senderos entre pinos en verano, a dos horas de las palmeras. El Pase de montaña cubre los trenes y tu forfait.'] },
  { id: 'palmsprings', art: 'desert', hub: ['Union Station', 34.0556, -118.2343], to: ['Palm Springs Central', 33.8303, -116.5453],
    name: ['Palm Springs', 'Palm Springs'], tag: ['Desert', 'Desierto'],
    text: ['Mid-century houses, pool days and the tramway up Mount San Jacinto. The IC13 runs straight there, and the DL lines go around the valley.',
      'Casas de mediados de siglo, días de piscina y el teleférico al monte San Jacinto. El IC13 va directo y las líneas DL recorren el valle.'] },
  { id: 'joshua', art: 'desert', hub: ['Union Station', 34.0556, -118.2343], to: ['Twentynine Palms', 34.1356, -116.0542],
    name: ['Joshua Tree', 'Joshua Tree'], tag: ['Desert', 'Desierto'],
    text: ['Boulders, Joshua trees and the darkest skies near LA. DL3 runs from Palm Springs to Twentynine Palms, at the park\'s north entrance.',
      'Rocas, árboles de Josué y los cielos más oscuros cerca de LA. La DL3 va de Palm Springs a Twentynine Palms, junto a la entrada norte del parque.'] },
  { id: 'sb', art: 'mission', hub: ['Union Station', 34.0556, -118.2343], to: ['Santa Barbara', 34.4138, -119.6905],
    name: ['Santa Barbara', 'Santa Bárbara'], tag: ['Coast', 'Costa'],
    text: ['White walls, red tiles and State Street down to the beach. The coastal ride on the IC13 is half the reason to go.',
      'Paredes blancas, tejas rojas y State Street hasta la playa. El viaje por la costa en el IC13 es la mitad del motivo para ir.'] },
  { id: 'ojai', art: 'valley', hub: ['Union Station', 34.0556, -118.2343], to: ['Ojai', 34.448, -119.2429],
    name: ['Ojai', 'Ojai'], tag: ['Valley', 'Valle'],
    text: ['Orange groves, bookshops and the pink moment, when the Topatopa Mountains glow at sunset. The TLA S52 climbs up from Ventura.',
      'Huertos de naranjos, librerías y el pink moment, cuando las montañas Topatopa brillan al atardecer. El TLA S52 sube desde Ventura.'] },
  { id: 'sd', art: 'city', hub: ['Union Station', 34.0556, -118.2343], to: ['San Diego', 32.7157, -117.1611],
    name: ['San Diego', 'San Diego'], tag: ['City', 'Ciudad'],
    text: ['Balboa Park, Old Town and tacos by the harbour. Under an hour on the ICE, so lunch in San Diego and dinner back in LA.',
      'Balboa Park, Old Town y tacos junto al puerto. Menos de una hora en el ICE: almuerzo en San Diego y cena de vuelta en LA.'] },
  { id: 'vegas', art: 'neon', hub: ['Union Station', 34.0556, -118.2343], to: ['Las Vegas Station', 36.17, -115.14],
    name: ['Las Vegas', 'Las Vegas'], tag: ['City', 'Ciudad'],
    text: ['Across the Mojave at 200 mph on the ICE, with no traffic at the state line. Out on Saturday, back on Sunday.',
      'A través del Mojave a 320 km/h en el ICE, sin tráfico en la frontera estatal. Ida el sábado, vuelta el domingo.'] },
  { id: 'coronado', art: 'beach', hub: ['San Diego', 32.7157, -117.1611], to: ['Coronado City Beach', 32.6859, -117.1831],
    name: ['Coronado', 'Coronado'], tag: ['Beach', 'Playa'],
    text: ['Wide sand that sparkles, the grand old hotel and a sunset over Point Loma. A short ride from downtown San Diego.',
      'Arena ancha que brilla, el gran hotel antiguo y la puesta de sol sobre Point Loma. A un paso del centro de San Diego.'] },
  { id: 'napa', art: 'wine', hub: ['Transbay Transit Center', 37.7897, -122.3972], to: ['Napa', 38.2979, -122.2836],
    name: ['Napa', 'Napa'], tag: ['Wine country', 'Región vinícola'],
    text: ['Tasting rooms, the Oxbow market and vineyards out of every window. Nobody has to drive home.',
      'Salas de cata, el mercado Oxbow y viñedos desde cada ventana. Nadie tiene que manejar de vuelta.'] },
  { id: 'santacruz', art: 'beach', hub: ['Transbay Transit Center', 37.7897, -122.3972], to: ['Santa Cruz Boardwalk', 36.9643, -122.0177],
    name: ['Santa Cruz', 'Santa Cruz'], tag: ['Beach', 'Playa'],
    text: ['The wooden roller coaster, the wharf and surfers at Steamer Lane. The TSF S1a runs right to the boardwalk.',
      'La montaña rusa de madera, el muelle y los surfistas de Steamer Lane. El TSF S1a llega justo al paseo marítimo.'] },
  { id: 'monterey', art: 'coast', hub: ['Transbay Transit Center', 37.7897, -122.3972], to: ['Monterey', 36.6002, -121.8947],
    name: ['Monterey', 'Monterey'], tag: ['Coast', 'Costa'],
    text: ['Cannery Row, sea otters in the kelp and the road to Big Sur. The TSF S1b to Monterey follows the bay.',
      'Cannery Row, nutrias marinas entre las algas y el camino a Big Sur. El TSF S1b a Monterey sigue la bahía.'] },
  { id: 'redwoods', art: 'forest', hub: ['Transbay Transit Center', 37.7897, -122.3972], to: ['Eureka', 40.8021, -124.1637],
    name: ['The redwoods', 'Las secuoyas'], tag: ['Weekend', 'Fin de semana'],
    text: ['The tallest trees on Earth and Victorian Eureka. Four hours up the North Coast on the IC23, so make it a weekend.',
      'Los árboles más altos del planeta y la Eureka victoriana. Cuatro horas por la Costa Norte en el IC23: mejor un fin de semana.'] },
  { id: 'parkcity', art: 'mountain', hub: ['Salt Lake Central', 40.7608, -111.91], to: ['Park City', 40.66, -111.5],
    name: ['Park City', 'Park City'], tag: ['Mountains', 'Montaña'],
    text: ['Old mining town, Main Street and two mountains of skiing. Twenty minutes up from Salt Lake Central on the ICE; the Prospect Line does the rest.',
      'Antiguo pueblo minero, Main Street y dos montañas para esquiar. Veinte minutos desde Salt Lake Central en el ICE; la Prospect Line hace el resto.'] },
  { id: 'alta', art: 'snow', hub: ['Salt Lake Central', 40.7608, -111.91], to: ['Alta', 40.588, -111.638],
    name: ['Snowbird & Alta', 'Snowbird y Alta'], tag: ['Mountains', 'Montaña'],
    text: ['The deepest powder in Utah, at the top of Little Cottonwood Canyon. The Emma Line\'s mountain trains climb all the way.',
      'La nieve más profunda de Utah, en lo alto de Little Cottonwood Canyon. Los trenes de montaña de la Emma Line suben hasta arriba.'] },
];

// Photos on the trip cards (assets/photos/trips/<id>.jpg), all from Wikimedia Commons under free licences: [author, licence, file page].
const TRIP_PHOTOS = {
  smpier: ["Busition", "CC BY 4.0", "https://commons.wikimedia.org/wiki/File:Santa_Monica_Pier_(June_2026).jpg"],
  hb: ["Mike Peel", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Ruby%27s,_Huntington_Beach_pier,_California.jpg"],
  disney: ["CrispyCream27", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Sleeping_Beauty_Castle_2019.jpg"],
  bigbear: ["John Murphy", "CC BY-SA 2.0", "https://commons.wikimedia.org/wiki/File:Big_Bear_Lake_(7891777826)_(2).jpg"],
  palmsprings: ["Carol M. Highsmith", "Public domain", "https://commons.wikimedia.org/wiki/File:Mid-century_modern_home_built_by_the_Alexander_Construction_Company,_Palm_Springs,_California_LCCN2010630226.tif"],
  joshua: ["Dietmar Rabich", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Joshua_Tree_National_Park_(California,_USA)_--_2012_--_5689.jpg"],
  sb: ["Ligocsicnarf89", "CC BY 4.0", "https://commons.wikimedia.org/wiki/File:Mission_Santa_Barbara_(2025)-3-2.jpg"],
  ojai: ["Ken Lund", "CC BY-SA 2.0", "https://commons.wikimedia.org/wiki/File:Ojai,_California1.jpg"],
  sd: ["Tuxyso", "CC BY-SA 3.0", "https://commons.wikimedia.org/wiki/File:Wedding_Skyline_San_Diego_2013.jpg"],
  vegas: ["Clément Bardot", "CC BY-SA 3.0", "https://commons.wikimedia.org/wiki/File:Las_Vegas_Strip_at_night,_2012.jpg"],
  coronado: ["Beyond My Ken", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:2019_Hotel_del_Coronado_from_beach.jpg"],
  napa: ["Fluous", "CC BY-SA 3.0", "https://commons.wikimedia.org/wiki/File:Napawineryvines.jpg"],
  santacruz: ["The wub", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Giant_Dipper_at_Santa_Cruz_Beach_Boardwalk_2023-07-16_(1).jpg"],
  monterey: ["Tony Hisgett", "CC BY 2.0", "https://commons.wikimedia.org/wiki/File:Cannery_Row_2_(15398349067).jpg"],
  redwoods: ["Miguel Vieira", "CC BY 2.0", "https://commons.wikimedia.org/wiki/File:Ancient_redwoods_in_Humboldt_State_Park.jpg"],
  parkcity: ["Farragutful", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:2019_Park_City,_Utah_02.jpg"],
  alta: ["PalauanReich", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Panoramic_Alta.jpg"],
};

// ---------- art: a little scene per kind of trip, drawn inside a Mission arch ----------
function tripArt(kind) {
  const sky = { beach: ['#7cc6e8', '#fde2b3'], surf: ['#5fb5dd', '#ffe1a8'], park: ['#3b2a6b', '#f28c5b'], mountain: ['#8ab8e0', '#eaf2f8'],
    desert: ['#f6b26b', '#fde7c2'], mission: ['#8fc3e6', '#fdf0d8'], valley: ['#e78a9a', '#f9d3a8'], city: ['#79b8e0', '#fde6c4'],
    neon: ['#1d1442', '#7a2c78'], wine: ['#f3b36b', '#fbe3bb'], coast: ['#9cc8e2', '#eef3f3'], forest: ['#a8cbb5', '#eef1e6'], snow: ['#9cc4ea', '#f4f8fc'] }[kind];
  const scene = {
    beach: '<circle cx="150" cy="62" r="20" fill="#ffd36e"/><path d="M0 112q40-10 80 0t80 0 80 0v48H0Z" fill="#2c8fbf"/><path d="M0 128q40-8 80 0t80 0 80 0v32H0Z" fill="#1f6f9a"/><path d="M0 146h240v14H0Z" fill="#f1d9a7"/><path d="M38 146c2-28 6-48 14-62" stroke="#5b4636" stroke-width="3" fill="none"/><path d="M52 84c-14-6-26-2-32 6m32-6c-8-10-20-12-28-8m28 8c2-12 10-18 20-18m-20 18c12-4 22 2 26 10" stroke="#2f6b3a" stroke-width="4" fill="none" stroke-linecap="round"/>',
    surf: '<circle cx="60" cy="58" r="18" fill="#ffd36e"/><path d="M0 120c40-6 60-40 110-40 34 0 46 22 34 34-8-12-26-14-36-4 30-4 54 6 132 10v40H0Z" fill="#1f7fb0"/><path d="M0 140q60-10 120 0t120 0v20H0Z" fill="#165d86"/><path d="M172 132l40-46" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M172 132l40-46" stroke="#f0663a" stroke-width="2"/>',
    park: '<circle cx="62" cy="52" r="3" fill="#ffd36e"/><path d="M62 52l-14-10m14 10 4-16m-4 16 16-6m-16 6 12 12m-12-12-16 8" stroke="#ffd36e" stroke-width="2"/><circle cx="178" cy="42" r="3" fill="#ff8fb2"/><path d="M178 42l-12-8m12 8 2-14m-2 14 14-4m-14 4 10 10" stroke="#ff8fb2" stroke-width="2"/><circle cx="120" cy="102" r="40" fill="none" stroke="#fff" stroke-width="3" opacity=".9"/><path d="M120 62v80M80 102h80M92 74l56 56m0-56-56 56" stroke="#fff" stroke-width="1.5" opacity=".7"/><path d="M0 142h240v18H0Z" fill="#2a1d4d"/>',
    mountain: '<path d="M0 126 60 58l34 34 40-52 60 70 46-30v80H0Z" fill="#5d7f9e"/><path d="M134 40l14 16-8 4-6-6-6 8-8-6Z" fill="#fff"/><path d="M60 58l10 12-6 2-4-4-4 6-6-4Z" fill="#fff"/><path d="M0 140l40-14 50 10 60-16 90 18v22H0Z" fill="#2f5a3c"/><path d="M30 150l8-22 8 22Zm170-4 8-24 8 24Zm-60 8 7-20 7 20Z" fill="#1f4029"/>',
    desert: '<circle cx="170" cy="60" r="22" fill="#fff3c4"/><path d="M0 120q60-24 120-6t120-10v56H0Z" fill="#e0a167"/><path d="M0 140q70-14 140 0t100-4v24H0Z" fill="#c9824d"/><path d="M58 146V96m0 18c-10 0-12-12-12-18m12 8c10 0 12-10 12-16" stroke="#3e6a3a" stroke-width="7" stroke-linecap="round" fill="none"/>',
    mission: '<circle cx="190" cy="50" r="16" fill="#ffd36e"/><path d="M56 150V86l34-22 34 22v64Z" fill="#fbf6ec"/><path d="M50 88l40-28 40 28" stroke="#c2573a" stroke-width="7" fill="none" stroke-linejoin="round"/><path d="M80 150v-28a10 10 0 0 1 20 0v28Z" fill="#7a4a2c"/><path d="M124 150v-40h40v40Z" fill="#f4ead8"/><path d="M120 112h48" stroke="#c2573a" stroke-width="6"/><path d="M0 150h240v10H0Z" fill="#8aa86b"/>',
    valley: '<path d="M0 104 50 64l40 26 50-40 50 36 50-20v94H0Z" fill="#b8607a"/><path d="M0 130q60-18 120 0t120-6v36H0Z" fill="#5f8a4a"/><g fill="#f2a23a"><circle cx="40" cy="138" r="5"/><circle cx="64" cy="142" r="5"/><circle cx="88" cy="138" r="5"/><circle cx="150" cy="142" r="5"/><circle cx="174" cy="138" r="5"/><circle cx="198" cy="142" r="5"/></g>',
    city: '<circle cx="190" cy="52" r="16" fill="#ffd36e"/><path d="M20 150v-50h24v50Zm30 0V78h20v72Zm26 0v-40h30v40Zm36 0V64h18v86Zm24 0v-34h26v34Z" fill="#335f86"/><path d="M0 150h240v10H0Z" fill="#2c8fbf"/><path d="M214 150c0-30 2-50 6-64" stroke="#5b4636" stroke-width="3" fill="none"/><path d="M220 86c-10-4-18 0-22 6m22-6c-4-8-12-10-18-6m18 6c2-8 8-12 14-12" stroke="#2f6b3a" stroke-width="3" fill="none"/>',
    neon: '<g fill="#ffd36e" opacity=".9"><circle cx="40" cy="30" r="1.5"/><circle cx="90" cy="48" r="1.2"/><circle cx="200" cy="26" r="1.5"/><circle cx="160" cy="54" r="1"/></g><path d="M30 150V96h22v54Zm30 0V60h16v90Zm24 0v-70h28v70Zm36 0V40h14v110Zm22 0v-56h24v56Zm32 0V84h20v66Z" fill="#2b1f55"/><path d="M60 60h16M120 40h14M84 80h28" stroke="#ff4fa3" stroke-width="2"/><path d="M142 94h24M30 96h22" stroke="#4fd8ff" stroke-width="2"/><path d="M0 150h240v10H0Z" fill="#f6b26b"/>',
    wine: '<circle cx="60" cy="54" r="18" fill="#fff3c4"/><path d="M0 112q60-30 120-10t120-12v70H0Z" fill="#8fa65a"/><g stroke="#4f6b2e" stroke-width="3"><path d="M10 150l40-34M40 150l40-34M70 150l40-34M100 150l40-34M130 150l40-34M160 150l40-34M190 150l40-34"/></g>',
    coast: '<path d="M0 90h70l30 20 20 40H0Z" fill="#7b6a55"/><path d="M0 130q60-8 120 4t120-6v32H0Z" fill="#2c7fa8"/><path d="M42 92c0-18-12-24-20-24m20 24c4-16 18-20 30-16m-30 16c-6-12-20-10-26-4" stroke="#2f5a3c" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M42 92v-20" stroke="#4a3a2a" stroke-width="3"/>',
    forest: '<g fill="#2f5a3c"><path d="M30 150 46 40l16 110Z"/><path d="M70 150 90 24l20 126Z"/><path d="M126 150l14-96 14 96Z"/><path d="M168 150l18-118 18 118Z"/></g><g fill="#7a4a2c"><path d="M42 150h8v-20h-8Zm44 0h8v-24h-8Zm50 0h8v-18h-8Zm46 0h8v-22h-8Z"/></g><path d="M0 150h240v10H0Z" fill="#4c6b3a"/>',
    snow: '<path d="M0 130 70 50l40 40 50-60 80 100v30H0Z" fill="#fff"/><path d="M70 50l40 40 50-60" stroke="#c7d8e8" stroke-width="3" fill="none"/><path d="M0 150l240-40v50H0Z" fill="#e6eef6"/><path d="M40 150l90-90 6 6-90 90Z" fill="#7a8ea3" opacity=".5"/><g fill="#2f5a3c"><path d="M180 150l8-22 8 22Zm20-6 7-18 7 18Z"/></g>',
  }[kind] || '';
  return `<svg viewBox="0 0 240 160" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><linearGradient id="sky-${kind}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient></defs>
    <rect width="240" height="160" fill="url(#sky-${kind})"/>${scene}</svg>`;
}

// ---------- page ----------
const tripStation = ([nm, lat, lon]) => eventStations({ id: `trip:${nm}:${lat}`, stations: [[nm, lat, lon]] })[0];
const TRIP_TIMES = new Map(); // trip id -> { dur, lines, changes } once worked out
function renderTrips() {
  const hubs = [...new Set(TRIPS.map(t => t.hub[0]))];
  const hub = state.tripHub && hubs.includes(state.tripHub) ? state.tripHub : null;
  const list = TRIPS.filter(t => !hub || t.hub[0] === hub);
  const soon = eventsSoon(60);
  const year = eventsBetween(todayISO(), addDays(todayISO(), 365));
  const months = new Map();
  for (const o of year) { const m = dayOf(o.start < todayISO() ? todayISO() : o.start).toLocaleDateString(window.SOLTRANS_LANG || 'en-US', { month: 'long', year: 'numeric' }); (months.get(m) || months.set(m, []).get(m)).push(o); }
  setMain(`<div class="page-head trips-head"><h1>Day trips &amp; events</h1>
      <p>The beach, the desert, the mountains and wine country, all by train. Journey times are worked out live from the timetable, leaving at 9 AM.</p></div>
    <div class="chips trip-hubs"><button class="chip ${hub ? '' : 'on'}" data-trip-hub="">All</button>${hubs.map(h => `<button class="chip ${hub === h ? 'on' : ''}" data-trip-hub="${esc(h)}">From ${esc(h)}</button>`).join('')}</div>
    <div class="trip-grid">${list.map(tripCardHTML).join('')}</div>
    ${soon.length ? `<h2 class="sec-h">Coming up <small>event trains in the next two months</small></h2><div class="home-row events">${soon.map(eventCardHTML).join('')}</div>` : ''}
    <h2 class="sec-h">The year in events <small>extra trains for every one of them</small></h2>
    <div class="card ev-year">${[...months].map(([m, os]) => `<div class="ev-month"><h3>${esc(m)}</h3>${os.map(o => `<a class="ev-row" href="#station=${o.keys[0] ?? ''}">
      <span class="ev-d">${esc(eventWhen(o))}</span><b>${esc(tx(o.ev.name))}</b><span class="muted">${esc(tx(o.ev.place))}</span></a>`).join('')}</div>`).join('')}</div>`);
  fillTripTimes(list);
}
function tripCardHTML(t) {
  const from = tripStation(t.hub), to = tripStation(t.to), x = TRIP_TIMES.get(t.id);
  const ev = to !== undefined ? eventsAtStation(placeKeys(to), 60).slice(0, 2) : [];
  return `<div class="card trip-card" data-trip-card="${t.id}">
    ${tripPhotoHTML(t)}
    <div class="trip-body">
      <div class="trip-tag">${esc(tx(t.tag))}</div>
      <h3>${esc(tx(t.name))}</h3>
      <p>${esc(tx(t.text))}</p>
      ${ev.map(o => `<div class="trip-ev">${EVENT_SVG}<span><b>${esc(tx(o.ev.name))}</b> · ${esc(eventWhen(o))}</span></div>`).join('')}
      <div class="trip-time" data-trip-time="${t.id}">${tripTimeHTML(t, x)}</div>
      ${from !== undefined && to !== undefined ? `<a class="btn-link trip-go" href="#plan=&from=${from}&to=${to}&t=09:00">Plan this trip →</a>` : ''}
    </div></div>`;
}
function tripPhotoHTML(t) {
  const p = TRIP_PHOTOS[t.id];
  if (!p) return `<div class="trip-art">${tripArt(t.art)}</div>`;
  return `<div class="trip-art trip-photo"><img src="assets/photos/trips/${t.id}.jpg" alt="${esc(tx(t.name))}" loading="lazy" decoding="async">
    <a class="trip-credit" href="${esc(p[2])}" target="_blank" rel="noopener" title="Photo: ${esc(p[0])}, ${esc(p[1])}, via Wikimedia Commons">${esc(p[0])} · ${esc(p[1])}</a></div>`;
}
function tripTimeHTML(t, x) {
  if (x === undefined) return `<span class="muted">From ${esc(t.hub[0])} · working it out…</span>`;
  if (x === null) return `<span class="muted">From ${esc(t.hub[0])}</span>`;
  return `<span>From ${esc(t.hub[0])}</span><b>${fmtDur(x.dur)}</b><span class="tt-lines">${x.lines.map(i => lineTag(LINES[i])).join(' ')}</span>`;
}
// one planner search per card, one at a time, so the page shows straight away
function fillTripTimes(list) {
  const todo = list.filter(t => !TRIP_TIMES.has(t.id));
  const step = () => {
    const t = todo.shift(); if (!t || state.view !== 'trips') return;
    const from = tripStation(t.hub), to = tripStation(t.to);
    let x = null;
    if (from !== undefined && to !== undefined) {
      const S = sched(), T = Math.max(9 * 3600, S.first);
      const js = PLANNER.plan(placeKeys(from), placeKeys(to), T, S);
      if (js.length) {
        const j = js.reduce((a, b) => (b.arr - b.dep < a.arr - a.dep ? b : a));
        x = { dur: j.arr - j.dep, lines: [...new Set(j.legs.filter(l => !l.walk).map(l => l.line))], changes: j.changes };
      }
    }
    TRIP_TIMES.set(t.id, x);
    const el = document.querySelector(`[data-trip-time="${t.id}"]`);
    if (el) el.innerHTML = tripTimeHTML(t, x);
    setTimeout(step, 0);
  };
  setTimeout(step, 30);
}
