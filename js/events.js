// Event trains: big days across the network, with extra trains to the stations nearest the venue.
// `when` holds the 2025 dates (from the organisers and local news). `years` holds the announced dates for later years
// (2027 as checked in December 2026); a year that isn't listed is estimated from 2025: weekend events keep their weekday
// (same Friday-to-Sunday every year), fixed: true events keep their date (Rose Parade on January 1, or the 2nd when
// the 1st is a Sunday: notSunday). `until` is the last year an event happens on the network.
// Stations are given by name and rough position, so they survive rebuilds and renames: the station with that name
// near the position, or failing that the nearest station. Texts come in English and Spanish: [en, es].
const EVENTS = [
  { id: 'rose', kind: 'parade', fixed: true, notSunday: true, when: [['2025-01-01']],
    name: ['Rose Parade & Rose Bowl Game', 'Desfile de las Rosas y Rose Bowl'],
    place: ['Pasadena', 'Pasadena'],
    stations: [['Memorial Park', 34.1456, -118.14], ['Rose Bowl', 34.1613, -118.1676]],
    text: ['Floats down Colorado Boulevard in the morning, kickoff at the Rose Bowl in the afternoon. A, F and P every 4 minutes from 5 AM, and P trains straight to the stadium until everyone is home.',
      'Carrozas por Colorado Boulevard por la mañana y el partido en el Rose Bowl por la tarde. A, F y P cada 4 minutos desde las 5 AM, y trenes P directos al estadio hasta que todos lleguen a casa.'] },
  { id: 'sundance', kind: 'film', until: 2026, when: [['2025-01-23', '2025-02-02']],
    name: ['Sundance Film Festival', 'Festival de Cine de Sundance'],
    place: ['Park City', 'Park City'],
    stations: [['Town Lift Plaza', 40.6461, -111.498], ['Park City', 40.66, -111.5]],
    text: ['Premieres on Main Street and screenings into the night. The Prospect Line runs every 6 minutes until 2 AM, and extra trains up from Salt Lake Central.',
      'Estrenos en Main Street y proyecciones hasta la madrugada. La Prospect Line pasa cada 6 minutos hasta las 2 AM, con trenes adicionales desde Salt Lake Central.'] },
  { id: 'marathon', kind: 'sports', years: { 2027: [['2027-03-07']] }, when: [['2025-03-16']],
    name: ['Los Angeles Marathon', 'Maratón de Los Ángeles'],
    place: ['Dodger Stadium to Century City', 'De Dodger Stadium a Century City'],
    stations: [['Dodger Stadium', 34.0739, -118.24], ['Century City', 34.0575, -118.416]],
    text: ['26.2 miles from Dodger Stadium to Century City. Runners ride free with their bib, and the N and D lines start at 4 AM.',
      '42 km de Dodger Stadium a Century City. Los corredores viajan gratis con su dorsal, y las líneas N y D empiezan a las 4 AM.'] },
  { id: 'dodgers', kind: 'sports', years: { 2027: [['2027-03-25']] }, when: [['2025-03-27']],
    name: ['Dodgers home opener', 'Primer partido de los Dodgers en casa'],
    place: ['Dodger Stadium', 'Dodger Stadium'],
    stations: [['Dodger Stadium', 34.0739, -118.24]],
    text: ['Opening Day at Chavez Ravine. N trains every 3 minutes from two hours before first pitch, and they keep coming after the last out.',
      'Día inaugural en Chavez Ravine. Trenes N cada 3 minutos desde dos horas antes del primer lanzamiento, y siguen pasando después del último out.'] },
  { id: 'coachella', kind: 'music', years: { 2027: [['2027-04-09', '2027-04-11'], ['2027-04-16', '2027-04-18']] }, when: [['2025-04-11', '2025-04-13'], ['2025-04-18', '2025-04-20']],
    name: ['Coachella', 'Coachella'],
    place: ['Empire Polo Club, Indio', 'Empire Polo Club, Indio'],
    stations: [['Coachella Festival Site', 33.6823, -116.2381]],
    text: ['DL1 runs around the clock to the festival gates, every 5 minutes. Extra IC13 trains from Union Station on Friday morning and back on Monday.',
      'La DL1 circula toda la noche hasta la entrada del festival, cada 5 minutos. IC13 adicionales desde Union Station el viernes por la mañana y de vuelta el lunes.'] },
  { id: 'lbgp', kind: 'sports', years: { 2027: [['2027-04-16', '2027-04-18']] }, when: [['2025-04-11', '2025-04-13']],
    name: ['Grand Prix of Long Beach', 'Gran Premio de Long Beach'],
    place: ['Downtown Long Beach', 'Centro de Long Beach'],
    stations: [['Downtown Long Beach', 33.7675, -118.1921]],
    text: ['IndyCar on the streets of downtown. Some A and O trains end at 1st St while the circuit is closed; Downtown Long Beach stays open.',
      'IndyCar por las calles del centro. Algunos trenes A y O terminan en 1st St mientras el circuito está cerrado; Downtown Long Beach sigue abierta.'] },
  { id: 'stagecoach', kind: 'music', years: { 2027: [['2027-04-23', '2027-04-25']] }, when: [['2025-04-25', '2025-04-27']],
    name: ['Stagecoach', 'Stagecoach'],
    place: ['Empire Polo Club, Indio', 'Empire Polo Club, Indio'],
    stations: [['Coachella Festival Site', 33.6823, -116.2381]],
    text: ['Country weekend on the polo fields. DL1 every 5 minutes until 2 AM, and boots welcome on board.',
      'Fin de semana country en los campos de polo. DL1 cada 5 minutos hasta las 2 AM, y las botas son bienvenidas a bordo.'] },
  { id: 'books', kind: 'festival', years: { 2027: [['2027-04-17', '2027-04-18']] }, when: [['2025-04-26', '2025-04-27']],
    name: ['L.A. Times Festival of Books', 'Festival del Libro de L.A. Times'],
    place: ['USC', 'USC'],
    stations: [['USC/Expo Park', 34.0183, -118.2851], ['USC North Side', 34.0224, -118.2851]],
    text: ['Authors, stages and food trucks all over campus. E1, E2 and the X2 lines run extra trains both days.',
      'Autores, escenarios y food trucks por todo el campus. E1, E2 y las líneas X2 suman trenes los dos días.'] },
  { id: 'lacfair', kind: 'festival', years: { 2027: [['2027-05-06', '2027-05-31']] }, when: [['2025-05-02', '2025-05-26']],
    name: ['L.A. County Fair', 'Feria del Condado de Los Ángeles'],
    place: ['Fairplex, Pomona', 'Fairplex, Pomona'],
    stations: [['North Pomona', 34.0835, -117.765], ['La Verne', 34.0835, -117.765]],
    text: ['Rides, fried everything and the livestock barns, Thursday to Sunday. Free shuttles from North Pomona and La Verne to the gates.',
      'Juegos mecánicos, comida frita de todo tipo y los establos, de jueves a domingo. Lanzaderas gratis desde North Pomona y La Verne hasta la entrada.'] },
  { id: 'edc', kind: 'music', years: { 2027: [['2027-05-14', '2027-05-16'], ['2027-05-21', '2027-05-23']] }, when: [['2025-05-16', '2025-05-18']],
    name: ['Electric Daisy Carnival', 'Electric Daisy Carnival'],
    place: ['Las Vegas Motor Speedway', 'Las Vegas Motor Speedway'],
    stations: [['LV Valley', 36.2722, -115.0101]],
    text: ['Sunset to sunrise at the Speedway (two weekends from 2027, Dusk and Dawn). TLV S1 runs all night, with shuttle buses from LV Valley to the gates.',
      'Del atardecer al amanecer en el Speedway (dos fines de semana desde 2027, Dusk y Dawn). El TLV S1 circula toda la noche, con autobuses lanzadera desde LV Valley hasta la entrada.'] },
  { id: 'b2b', kind: 'sports', years: { 2027: [['2027-05-16']] }, when: [['2025-05-18']],
    name: ['Bay to Breakers', 'Bay to Breakers'],
    place: ['San Francisco', 'San Francisco'],
    stations: [['Embarcadero', 37.7929, -122.3971], ['Judah Street & La Playa Street', 37.7604, -122.5087]],
    text: ['Twelve kilometres from the Embarcadero to Ocean Beach, costumes strongly encouraged. MUNI N back from the beach every 3 minutes.',
      'Doce kilómetros del Embarcadero a Ocean Beach, y se recomienda disfrazarse. MUNI N de vuelta desde la playa cada 3 minutos.'] },
  { id: 'bottlerock', kind: 'music', years: { 2027: [['2027-05-28', '2027-05-30']] }, when: [['2025-05-23', '2025-05-25']],
    name: ['BottleRock Napa Valley', 'BottleRock Napa Valley'],
    place: ['Napa Valley Expo', 'Napa Valley Expo'],
    stations: [['Napa', 38.2979, -122.2836]],
    text: ['Music and wine country, a short walk from Napa station. Extra TSF S4 trains from Transbay every evening.',
      'Música y región vinícola, a un corto paseo de la estación de Napa. TSF S4 adicionales desde Transbay cada noche.'] },
  { id: 'pride', kind: 'parade', when: [['2025-06-08']],
    name: ['LA Pride Parade', 'Desfile del Orgullo LA'],
    place: ['Hollywood Boulevard', 'Hollywood Boulevard'],
    stations: [['Hollywood/Highland', 34.1016, -118.3387], ['Hollywood/Vine', 34.1016, -118.3256]],
    text: ['Down Hollywood Boulevard from Highland. B and C trains every 3 minutes, and rainbow flags on every Grid train all June.',
      'Por Hollywood Boulevard desde Highland. Trenes B y C cada 3 minutos, y banderas arcoíris en todos los trenes del Grid durante junio.'] },
  { id: 'sdfair', kind: 'festival', when: [['2025-06-11', '2025-07-06']],
    name: ['San Diego County Fair', 'Feria del Condado de San Diego'],
    place: ['Del Mar Fairgrounds', 'Recinto ferial de Del Mar'],
    stations: [['Solana Beach', 32.9747, -117.2612]],
    text: ['A month of the fair by the sea. TSD S1 stops at Solana Beach every 15 minutes, with a beach shuttle to the fairgrounds.',
      'Un mes de feria junto al mar. El TSD S1 para en Solana Beach cada 15 minutos, con lanzadera por la playa hasta el recinto.'] },
  { id: 'july4', kind: 'holiday', fixed: true, when: [['2025-07-04']],
    name: ['Fourth of July in Surf City', 'Cuatro de Julio en Surf City'],
    place: ['Huntington Beach', 'Huntington Beach'],
    stations: [['Huntington Beach', 33.6553, -118.0029]],
    text: ['A parade down Main Street and fireworks off the pier. H and O trains every 4 minutes, and the last ones wait for the finale.',
      'Desfile por Main Street y fuegos artificiales desde el muelle. Trenes H y O cada 4 minutos, y los últimos esperan al final del espectáculo.'] },
  { id: 'comiccon', kind: 'festival', years: { 2027: [['2027-07-22', '2027-07-25']] }, when: [['2025-07-24', '2025-07-27']],
    name: ['Comic-Con', 'Comic-Con'],
    place: ['San Diego Convention Center', 'Centro de Convenciones de San Diego'],
    stations: [['Convention Center', 32.7063, -117.1617], ['Gaslamp Quarter', 32.7063, -117.1617]],
    text: ['Four days of capes, lines and panels. Every TSD line through downtown runs every 4 minutes, and there are extra ICE trains from Union Station.',
      'Cuatro días de capas, filas y paneles. Todas las líneas de TSD por el centro pasan cada 4 minutos, y hay trenes ICE adicionales desde Union Station.'] },
  { id: 'usopen', kind: 'sports', when: [['2025-07-26', '2025-08-03']],
    name: ['US Open of Surfing', 'US Open de Surf'],
    place: ['Huntington Beach Pier', 'Muelle de Huntington Beach'],
    stations: [['Huntington Beach', 33.6553, -118.0029]],
    text: ['Nine days of the world\'s best surfers south of the pier. Bring your board: H and O trains carry surf racks at both ends.',
      'Nueve días con los mejores surfistas del mundo al sur del muelle. Trae tu tabla: los trenes H y O llevan portatablas en ambos extremos.'] },
  { id: 'outsidelands', kind: 'music', years: { 2027: [['2027-08-06', '2027-08-08']] }, when: [['2025-08-08', '2025-08-10']],
    name: ['Outside Lands', 'Outside Lands'],
    place: ['Golden Gate Park', 'Golden Gate Park'],
    stations: [['Judah & Sunset', 37.7694, -122.4935], ['31st Avenue', 37.7694, -122.4935]],
    text: ['Three days in the fog in Golden Gate Park. MUNI N every 3 minutes to Judah & Sunset, the closest stop to the polo field.',
      'Tres días en la niebla de Golden Gate Park. MUNI N cada 3 minutos hasta Judah & Sunset, la parada más cercana al campo de polo.'] },
  { id: 'nisei', kind: 'festival', when: [['2025-08-09', '2025-08-17']],
    name: ['Nisei Week', 'Nisei Week'],
    place: ['Little Tokyo', 'Little Tokyo'],
    stations: [['Little Tokyo', 34.0499, -118.2401]],
    text: ['Japanese American festival over two weekends, with the Grand Parade on the first Sunday. A, E1 and E2 stop right in the middle of it.',
      'Festival japonés-estadounidense durante dos fines de semana, con el Gran Desfile el primer domingo. A, E1 y E2 paran justo en el centro.'] },
  { id: 'hsb', kind: 'music', when: [['2025-10-03', '2025-10-05']],
    name: ['Hardly Strictly Bluegrass', 'Hardly Strictly Bluegrass'],
    place: ['Golden Gate Park', 'Golden Gate Park'],
    stations: [['25th Avenue', 37.7703, -122.4869]],
    text: ['Free bluegrass, and lots that isn\'t, on six stages in Hellman Hollow. MUNI N every 4 minutes to 25th Avenue.',
      'Bluegrass gratis, y mucho más que bluegrass, en seis escenarios en Hellman Hollow. MUNI N cada 4 minutos hasta 25th Avenue.'] },
  { id: 'muertos', kind: 'holiday', fixed: true, when: [['2025-11-01', '2025-11-02']],
    name: ['Día de los Muertos on Olvera Street', 'Día de los Muertos en la calle Olvera'],
    place: ['El Pueblo', 'El Pueblo'],
    stations: [['Union Station', 34.0574, -118.2377]],
    text: ['Altars, marigolds and the evening procession, right across from Union Station. Every line into Union runs late both nights.',
      'Altares, cempasúchil y la procesión de la tarde, justo enfrente de Union Station. Todas las líneas que llegan a Union circulan hasta tarde las dos noches.'] },
  { id: 'lvgp', kind: 'sports', years: { 2027: [['2027-11-18', '2027-11-20']] }, when: [['2025-11-20', '2025-11-22']],
    name: ['Las Vegas Grand Prix', 'Gran Premio de Las Vegas'],
    place: ['The Strip', 'El Strip'],
    stations: [['Paradise', 36.1147, -115.1728], ['Flamingo', 36.1147, -115.1728]],
    text: ['Formula 1 under the lights on the Strip. TLV S1 every 4 minutes all night, and extra ICE trains back to Los Angeles on Sunday.',
      'Fórmula 1 de noche en el Strip. TLV S1 cada 4 minutos toda la noche, y trenes ICE adicionales de vuelta a Los Ángeles el domingo.'] },
  { id: 'zoolights', kind: 'holiday', years: { 2026: [['2026-11-20', '2027-01-10']] }, when: [['2025-11-13', '2026-01-11']],
    name: ['L.A. Zoo Lights', 'L.A. Zoo Lights'],
    place: ['Los Angeles Zoo', 'Zoológico de Los Ángeles'],
    stations: [['Los Angeles Zoo', 34.1484, -118.2841]],
    text: ['The zoo after dark, lit up in thousands of lights. TLA S10 runs every 15 minutes until 11 PM on light nights.',
      'El zoológico de noche, iluminado con miles de luces. El TLA S10 pasa cada 15 minutos hasta las 11 PM las noches de luces.'] },
  { id: 'xmasparade', kind: 'parade', when: [['2025-11-30']],
    name: ['Hollywood Christmas Parade', 'Desfile navideño de Hollywood'],
    place: ['Hollywood Boulevard', 'Hollywood Boulevard'],
    stations: [['Hollywood/Highland', 34.1016, -118.3387], ['Hollywood/Vine', 34.1016, -118.3256]],
    text: ['Santa, marching bands and a few celebrities down Hollywood Boulevard. B and C trains every 3 minutes from 3 PM.',
      'Santa Claus, bandas de música y alguna celebridad por Hollywood Boulevard. Trenes B y C cada 3 minutos desde las 3 PM.'] },
  { id: 'posadas', kind: 'holiday', fixed: true, when: [['2025-12-16', '2025-12-24']],
    name: ['Las Posadas on Olvera Street', 'Las Posadas en la calle Olvera'],
    place: ['El Pueblo', 'El Pueblo'],
    stations: [['Union Station', 34.0574, -118.2377]],
    text: ['Nine nights of candlelit processions, songs and pan dulce, as on Olvera Street every year. Union Station is right across the road.',
      'Nueve noches de procesiones con velas, cantos y pan dulce, como cada año en la calle Olvera. Union Station está justo cruzando la calle.'] },
];

const EVENT_KINDS = {
  sports: ['Sports', 'Deportes'], music: ['Music', 'Música'], festival: ['Festival', 'Festival'], parade: ['Parade', 'Desfile'],
  holiday: ['Holiday', 'Fiesta'], film: ['Film', 'Cine'],
};
const tx = pair => (window.SOLTRANS_LANG === 'es-US' ? pair[1] : pair[0]);

// ---------- dates ----------
const isoDay = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const dayOf = iso => new Date(iso + 'T12:00');
function shiftEvent(iso, fixed, k) {
  const d = dayOf(iso);
  if (fixed) { d.setFullYear(d.getFullYear() + k); return d; }
  // same weekday: 52 weeks a year, plus a week whenever the calendar has drifted by more than half of one
  d.setDate(d.getDate() + 364 * k + 7 * Math.round((k * 365.2425 - 364 * k) / 7));
  return d;
}
// an event's dates in year Y: as announced (years), else estimated from 2025 (when)
function eventDates(ev, Y) {
  if (ev.until && Y > ev.until) return [];
  if (ev.years && ev.years[Y]) return ev.years[Y].map(([a, b = a]) => [a, b]);
  return ev.when.map(([a, b = a]) => {
    const s = shiftEvent(a, ev.fixed, Y - 2025), e = shiftEvent(b, ev.fixed, Y - 2025);
    if (e < s) e.setFullYear(e.getFullYear() + 1);
    if (ev.notSunday && s.getDay() === 0) { s.setDate(s.getDate() + 1); e.setDate(e.getDate() + 1); }
    return [isoDay(s), isoDay(e)];
  });
}
// every occurrence overlapping [fromISO, toISO], with its stations resolved
function eventsBetween(fromISO, toISO) {
  const y = new Date().getFullYear(), out = [];
  for (const ev of EVENTS) for (let Y = y - 1; Y <= y + 1; Y++) for (const [S, E] of eventDates(ev, Y)) {
    if (E >= fromISO && S <= toISO) out.push({ ev, start: S, end: E, keys: eventStations(ev) });
  }
  return out.sort((p, q) => p.start.localeCompare(q.start));
}
const addDays = (iso, n) => { const d = dayOf(iso); d.setDate(d.getDate() + n); return isoDay(d); };
const STATION_CACHE = new Map();
function eventStations(ev) {
  if (STATION_CACHE.has(ev.id)) return STATION_CACHE.get(ev.id);
  const keys = [];
  for (const [nm, lat, lon] of ev.stations) {
    const d = k => Math.hypot(ST[k][1] - lat, (ST[k][2] - lon) * Math.cos(lat * Math.PI / 180)) * 111;
    const used = Object.keys(AT);
    const byName = used.filter(k => norm(stName(k)) === norm(nm) && d(k) < 6).sort((a, b) => d(a) - d(b))[0];
    const k = byName ?? used.sort((a, b) => d(a) - d(b))[0];
    if (k !== undefined && !keys.includes(k)) keys.push(k);
  }
  STATION_CACHE.set(ev.id, keys);
  return keys;
}
function eventWhen(o) {
  const loc = window.SOLTRANS_LANG || 'en-US', today = todayISO();
  const f = (iso, opt) => dayOf(iso).toLocaleDateString(loc, opt);
  const es = loc === 'es-US';
  if (o.start <= today && today <= o.end) return o.start === o.end ? (es ? 'Hoy' : 'Today') : `${es ? 'Ahora · hasta el' : 'On now · until'} ${f(o.end, { weekday: 'short', month: 'short', day: 'numeric' })}`;
  if (o.start === addDays(today, 1)) return es ? 'Mañana' : 'Tomorrow';
  if (o.start === o.end) return f(o.start, { weekday: 'short', month: 'short', day: 'numeric' });
  return `${f(o.start, { month: 'short', day: 'numeric' })} – ${f(o.end, { month: 'short', day: 'numeric' })}`;
}
// events on now or within `days`, at these stations / on this line
const eventsSoon = (days = 14) => { const t = todayISO(); return eventsBetween(t, addDays(t, days)); };
const eventsAtStation = (keys, days = 7) => eventsSoon(days).filter(o => o.keys.some(k => keys.includes(k)));
const eventsOnLine = (L, days = 3) => eventsSoon(days).filter(o => o.keys.some(k => AT[k] && AT[k].has(L.i)));

// ---------- HTML ----------
const EVENT_SVG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7Z"/></svg>';
function eventLinesHTML(o) {
  const ls = [...new Set(o.keys.flatMap(k => [...(AT[k] || [])]))].map(i => LINES[i]).sort(netOrder);
  return ls.slice(0, 5).map(L => lineTag(L)).join(' ') + (ls.length > 5 ? ` <span class="ec-more">+${ls.length - 5}</span>` : '');
}
// a banner for station pages, boards and line pages
function eventBannerHTML(list) {
  if (!list.length) return '';
  return list.map(o => `<div class="event-banner kind-${o.ev.kind}">${EVENT_SVG}<div>
      <div class="eb-top"><b>${esc(tx(o.ev.name))}</b><span class="eb-when">${esc(eventWhen(o))}</span><span class="eb-kind">${esc(tx(EVENT_KINDS[o.ev.kind]))}</span></div>
      <p>${esc(tx(o.ev.text))}</p></div></div>`).join('');
}
// a card per event (home page, day trips page)
function eventCardHTML(o) {
  const k = o.keys[0];
  return `<a class="card event-card kind-${o.ev.kind}" href="${k !== undefined ? `#station=${k}` : '#trips'}">
    <div class="ec-when">${esc(eventWhen(o))}</div>
    <b>${esc(tx(o.ev.name))}</b>
    <div class="ec-place">${esc(tx(o.ev.place))}${k !== undefined && stName(k) !== tx(o.ev.place) ? ` · ${esc(stName(k))}` : ''}</div>
    <div class="ec-lines">${eventLinesHTML(o)}</div></a>`;
}
