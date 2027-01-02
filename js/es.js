// Spanish for the website (index.html), loaded by lang.js only when Spanish is on. The pages are written in English; this file
// translates the page as it's drawn: every text node, placeholder, title and aria-label goes through the list below.
// Station names, line names, people and train models stay as they are (they're names, as on LA Metro's Spanish pages).
//
// Adding text to the site? Add its Spanish here: [english, spanish]. {} stands for a changing part (a number, a name):
// it's matched in the English and put back in the Spanish in the same order, or by number with {0}, {1}, ….
// A function instead of a string gets the changing parts as arguments (for plurals).
// Text that isn't in the list stays in English; open the console and look at ES_MISSING to find it.
(function () {
  if (window.SOLTRANS_LANG !== 'es-US') return; // lang.js loads this file only for Spanish
  document.documentElement.lang = 'es';

  const pl = (n, one, many) => (String(n).trim() === '1' ? one : many);
  const kids = n => `${n} ${pl(n, 'niño', 'niños')}`, adults = n => `${n} ${pl(n, 'adulto', 'adultos')}`;
  const WAVE = /wave/.test(location.pathname);
  const T = [
    // ---------- header, navigation, everywhere ----------
    ['Journey planner', 'Planificador de viajes'], ['Departures', 'Salidas'], ['Network', 'Red'], ['Fares & passes', 'Tarifas y pases'],
    ['Service updates', 'Estado del servicio'], ['Fleet', 'Flota'], ['About', 'Nosotros'], ['Gallery', 'Galería'], ['Heritage trail', 'Ruta del patrimonio'],
    ['Wave app', 'App Wave'], ['The Wave app', 'La app Wave'], ['Wave wallet', 'Cartera Wave'], ['Wave wallet{}', 'Cartera Wave{}'],
    ['Wave · journeys & tickets', 'Wave · viajes y boletos'], ['Lines', 'Líneas'], ['Back to lines', 'Volver a las líneas'],
    ['Search lines or stations', 'Busca líneas o estaciones'], ['Close', 'Cerrar'], ['More', 'Más'], ['Fewer', 'Menos'],
    ['Built from {}, saved {}', 'Datos de {}, guardado {}'], ['Swap from and to', 'Invertir origen y destino'],
    ['Sound on/off', 'Sonido sí/no'], ['Optional', 'Opcional'], ['Open line', 'Ver línea'], ['Open the {} →', 'Abrir {} →'],
    ['Have a good trip.', 'Buen viaje.'], ['You, probably', 'Tú, seguramente'],
    // ---------- modes and line groups ----------
    ['Metro', 'Metro'], ['Tram / light rail', 'Tranvía / tren ligero'], ['Heritage steam', 'Tren histórico de vapor'], ['Airport shuttle', 'Tren al aeropuerto'], ['Light rail', 'Tren ligero'],
    ['The Grid', 'The Grid'], ['Trams & Shuttles', 'Tranvías y lanzaderas'], ['San Diego', 'San Diego'], ['Palm Springs', 'Palm Springs'],
    ['Utah & Nevada', 'Utah y Nevada'], ['Other', 'Otras'], ['All lines', 'Todas las líneas'], ['All {}', 'Todas: {}'],
    ['Intercity · High speed', 'Interurbano · Alta velocidad'], ['Palm Springs · Desert', 'Palm Springs · Desierto'],
    ['San Francisco · NorCal', 'San Francisco · Norte de California'], ['Los Angeles', 'Los Ángeles'],
    ['Transit Los Angeles', 'Transit Los Angeles'], ['Transit Utah', 'Transit Utah'],
    // ---------- home ----------
    ['Plan a journey', 'Planea tu viaje'], ['Next departures', 'Próximas salidas'], ['Full departure board', 'Ver todas las salidas'],
    ['Good service', 'Servicio normal'], ['Minor delays', 'Retrasos leves'], ['Planned works', 'Obras programadas'], ['Part closure', 'Cierre parcial'],
    ['Good news', 'Buenas noticias'], ['Get the Wave app', 'Descarga la app Wave'], ['Get a pass', 'Compra un pase'],
    ['Busiest stations', 'Estaciones más concurridas'], ['Which station?', '¿Qué estación?'], ['No station matches', 'Ninguna estación coincide'],
    ['Every station, live: times, platforms and minutes to go.', 'Todas las estaciones, en vivo: horas, andenes y minutos que faltan.'],
    ['Every connection, every change, every platform, on one ticket.', 'Cada conexión, cada transbordo, cada andén, con un solo boleto.'],
    ['One ticket across every operator. Fair caps, simple passes, no surge pricing.', 'Un solo boleto para todos los operadores. Topes justos, pases sencillos y sin precios dinámicos.'],
    ['Check in, ride, check out: best fare, automatically', 'Registra tu entrada, viaja, registra tu salida: la mejor tarifa, automáticamente'],
    ['The family behind TLA, TSF, TSD, TPS, Alta and TSC. One ticket, one timetable, one Wave app, and every operator keeps its own name.',
      'La familia detrás de TLA, TSF, TSD, TPS, Alta y TSC. Un boleto, un horario, una app Wave, y cada operador conserva su propio nombre.'],
    ['{} · Good service on {} of {} lines.', '{} · Servicio normal en {} de {} líneas.'],
    ['Good service on all {} lines.', 'Servicio normal en las {} líneas.'],
    ['{} line{} with delays or works', (n) => `${n} ${pl(n, 'línea con retrasos u obras', 'líneas con retrasos u obras')}`],
    ['good service everywhere else', 'servicio normal en todas las demás'], ['All updates →', 'Todas las novedades →'], ['Service updates →', 'Estado del servicio →'],
    // ---------- network, lines, stations ----------
    ['Network map', 'Mapa de la red'], ['Network map {}', 'Mapa de la red {}'], ['Map {}', 'Mapa {}'], ['Network state', 'Estado de la red'], ['Network state {}', 'Estado de la red {}'], ['Language', 'Idioma'], ['Units', 'Unidades'], ['Language and units', 'Idioma y unidades'],
    ['{} lines across {} networks. Pick a line from the list, or tap any station or train on the map.',
      '{} líneas en {} redes. Elige una línea de la lista, o toca cualquier estación o tren en el mapa.'],
    ['All {} lines and live trains', 'Las {} líneas y los trenes en vivo'],
    ['{} line{}', (n) => `${n} ${pl(n, 'línea', 'líneas')}`], ['{} train{} running', (n) => `${n} ${pl(n, 'tren en servicio', 'trenes en servicio')}`],
    ['No trains running right now', 'Ahora mismo no circula ningún tren'], ['No lines match.', 'Ninguna línea coincide.'],
    ['Line diagram', 'Diagrama de la línea'], ['Line diagram of the {}', 'Diagrama de la línea {}'],
    ['to {} · minutes from departure · click a station', 'a {} · minutos desde la salida · haz clic en una estación'],
    ['min from departure', 'min desde la salida'], ['Runs with {}', 'Circula con {}'], ['Avg. speed', 'Velocidad media'],
    ['Journey time', 'Duración del viaje'], ['Round trip', 'Ida y vuelta'], ['Trains in service', 'Trenes en servicio'],
    ['First departure', 'Primera salida'], ['Last departure', 'Última salida'], ['time estimated', 'hora estimada'],
    ['Every {} min from {} to {}. Run and dwell times come from the line in your save; frequency and hours are set per line in the admin page.',
      'Cada {} min de {} a {}. Los tiempos de viaje y de parada salen de la línea en tu partida; la frecuencia y el horario se fijan por línea en la página de administración.'],
    ['Fictional timetable: lines without their own hours in the admin page run from the first to the last departure here. Frequencies are set per line. Run and dwell times come from your save.',
      'Horario ficticio: las líneas sin horario propio en la página de administración circulan de la primera a la última salida indicadas aquí. Las frecuencias se fijan por línea. Los tiempos de viaje y de parada salen de tu partida.'],
    ['fictional · built from in-game run times', 'ficticio · basado en los tiempos de viaje del juego'],
    ['Around the station {}', 'Alrededor de la estación {}'], ['Nearby stations', 'Estaciones cercanas'], ['walking', 'a pie'],
    ['{} min walk', '{} min a pie'], ['Walk {}', 'Camina {}'], ['Journey from here', 'Viaje desde aquí'], ['Journey to here', 'Viaje hasta aquí'],
    ['to here', 'hasta aquí'], ['from {} to', 'de {} a'], ['Station name', 'Nombre de la estación'], ['Name this station', 'Ponle nombre a esta estación'],
    ['Give this station a name', 'Dale un nombre a esta estación'], ['Save name', 'Guardar nombre'], ['from the game', 'del juego'],
    ['auto-named in the game', 'sin nombre en el juego'], ['Unnamed ({}, {})', 'Sin nombre ({}, {})'],
    ['{} platform{}', (n) => `${n} ${pl(n, 'andén', 'andenes')}`], ['Platform', 'Andén'], ['Pl. {}', 'And. {}'],
    ['which train goes where', 'qué tren va adónde'], ['The map needs an internet connection to load OpenStreetMap.', 'El mapa necesita conexión a internet para cargar OpenStreetMap.'],
    ['Light', 'Claro'],
    // ---------- departure boards ----------
    ['Time', 'Hora'], ['Line', 'Línea'], ['Destination', 'Destino'], ['To', 'Destino'], ['Via', 'Vía'], ['Platf.', 'Andén'], ['Pl.', 'And.'],
    ['On time', 'A tiempo'], ['Running to timetable.', 'Circula según el horario.'], ['now', 'ahora'], ['{} min', '{} min'], ['+{} min', '+{} min'],
    ["That's it for tonight. First trains leave at {}.", 'Eso es todo por esta noche. Los primeros trenes salen a las {}.'],
    ['There are no departures after {}, the last departure you set.', 'No hay salidas después de las {}, la última salida que fijaste.'],
    ['No more trips that day.', 'No hay más viajes ese día.'], ['Replacement shuttle on part of the route', 'Autobús sustituto en parte del recorrido'],
    // ---------- journey planner ----------
    ['From', 'Origen'], ['Depart', 'Salida'], ['Departure', 'Salida'], ['Arrival', 'Llegada'], ['Search', 'Buscar'],
    ['Earlier connections', 'Conexiones anteriores'], ['Later connections', 'Conexiones posteriores'], ['Fastest', 'Más rápida'], ['Fewest changes', 'Menos transbordos'],
    ['Change at', 'Transbordo en'], ['· change for', '· transbordo a'], ['Change time (min)', 'Tiempo de transbordo (min)'],
    ['Direct', 'Directo'], ['{} change{}', (n) => `${n} ${pl(n, 'transbordo', 'transbordos')}`], ['Buy ticket', 'Comprar boleto'],
    ['From and To are the same station.', 'El origen y el destino son la misma estación.'],
    ["Choose where you're travelling from and to. You can also pick stations from any station panel with", 'Elige de dónde sales y adónde vas. También puedes elegir estaciones desde el panel de cualquier estación con'],
    ['No connection found with up to 5 changes. These stations may be on networks that are not linked.', 'No hay ninguna conexión con hasta 5 transbordos. Puede que estas estaciones estén en redes que no se conectan.'],
    ['Distance (straight-line)', 'Distancia (en línea recta)'], ['Travel date', 'Fecha del viaje'],
    // ---------- service updates ----------
    ['Signal fault near {}. A crew is on site and trains are running a few minutes behind.', 'Falla de señales cerca de {}. Un equipo ya está en el lugar y los trenes circulan con unos minutos de retraso.'],
    ["Door fault on a train at {}. It's been taken out of service, and the next one is right behind it.", 'Falla en las puertas de un tren en {}. Se retiró del servicio y el siguiente viene justo detrás.'],
    ["A train is held at {} while staff help a passenger. We'd rather be a few minutes late than leave someone behind.", 'Un tren está detenido en {} mientras el personal ayuda a un pasajero. Preferimos llegar unos minutos tarde que dejar a alguien atrás.'],
    ['Busy platforms at {} after an event. Staff are on the platform and extra trains are on the way.', 'Andenes llenos en {} después de un evento. Hay personal en el andén y vienen trenes adicionales.'],
    ['A family of ducks crossed the track near {}. We waited.', 'Una familia de patos cruzó la vía cerca de {}. Esperamos.'],
    ['Track renewal between {} and {} tonight after 22:00. Trains run every 20 minutes on the other track.', 'Renovación de vías entre {} y {} esta noche a partir de las 22:00. Los trenes pasan cada 20 minutos por la otra vía.'],
    ['Overnight work between {} and {}. Last trains leave 15 minutes earlier. Sorry, night owls.', 'Obras nocturnas entre {} y {}. Los últimos trenes salen 15 minutos antes. Perdón, noctámbulos.'],
    ['New roof and warmer lighting going in at {} this weekend. Some trains towards {} use a different platform, so check the board.', 'Este fin de semana instalamos techo nuevo e iluminación más cálida en {}. Algunos trenes hacia {} usan otro andén, así que revisa el tablero.'],
    ["No trains between {} and {} after a power fault. Replacement shuttles run every 10 minutes, and staff at both stations will point the way. We'll post here when it's fixed.", 'No hay trenes entre {} y {} por una falla eléctrica. Hay autobuses sustitutos cada 10 minutos y el personal de ambas estaciones te indicará el camino. Avisaremos aquí cuando se resuelva.'],
    ['Every {} departure left on time this week. The night crew at the depot gets the credit.', 'Todas las salidas de la {} fueron puntuales esta semana. El mérito es del turno de noche del depósito.'],
    ['The {} now runs later on Friday and Saturday nights, because you asked.', 'La {} ahora circula más tarde los viernes y sábados por la noche, porque nos lo pediste.'],
    ['New trains on the {}: comfier seats and more room for bikes. Old friends, new trains.', 'Trenes nuevos en la {}: asientos más cómodos y más espacio para bicis. Viejos amigos, trenes nuevos.'],
    ['Station Wi-Fi is free everywhere on the network now. No login, no catch.', 'El Wi-Fi de las estaciones ya es gratis en toda la red. Sin registro, sin trampa.'],
    ['SolTrans Radio has new hosts this season. Scan the code in any carriage to listen.', 'SolTrans Radio estrena locutores esta temporada. Escanea el código en cualquier vagón para escuchar.'],
    // ---------- fares ----------
    ['Fares', 'Tarifas'], ['How single fares work', 'Cómo funcionan los boletos sencillos'], ['Every line has two prices:', 'Cada línea tiene dos precios:'],
    ['a base fare for getting on, and a small amount per {} you ride. Metro and trams are mostly the base fare; S-Bahn, RE, InterCity and ICE add more per {}. Change trains and the next line starts its own fare. The price of every line is in the list below.',
      'una tarifa base por subir y una pequeña cantidad por cada {} que viajas. En metro y tranvía pagas sobre todo la tarifa base; S-Bahn, RE, InterCity e ICE suman más por {}. Si cambias de tren, la siguiente línea cobra su propia tarifa. El precio de cada línea está en la lista de abajo.'],
    ['mile', 'milla'], ['base fare + per {}', 'tarifa base + por {}'], ['Per {}', 'Por {}'],
    ['Price of every line', 'Precio de cada línea'], ['base fare + per km', 'tarifa base + por km'], ['Priced per city, see below', 'Precio por ciudad, ver abajo'],
    ['Short hops: mostly the base price, a little for distance', 'Trayectos cortos: casi todo es el precio base, un poco por distancia'],
    ['Low base so changing trains on the Grid costs little; distance part like BART', 'Base baja para que cambiar de tren en el Grid cueste poco; la parte por distancia, como en BART'],
    ['Cross-city express like the Elizabeth line: metro per km, $1 more to board', 'Exprés que cruza la ciudad, como la Elizabeth line: precio de metro por km y $1 más al subir'],
    ['Commuter rail, close to Metrolink per km', 'Tren de cercanías, por km parecido a Metrolink'],
    ['Faster regional trains: slightly more than S per km', 'Trenes regionales más rápidos: por km, algo más que el S'],
    ['Like Amtrak Pacific Surfliner: LA–San Diego about $30, clearly above RE', 'Como el Amtrak Pacific Surfliner: LA–San Diego unos $30, claramente más que el RE'],
    ['High speed, one rate on every ICE: LA–SF about $85, LA–Salt Lake about $138', 'Alta velocidad, una sola tarifa en todos los ICE: LA–SF unos $85, LA–Salt Lake unos $138'],
    ['Airport people movers are free (as at LAX); costs are covered by the airport', 'Los trenes del aeropuerto son gratis (como en LAX); los paga el aeropuerto'],
    ['Fare caps', 'Topes de tarifa'], ['Per day', 'Por día'], ['Per week (Mon–Sun)', 'Por semana (lun–dom)'], ['Per month', 'Por mes'],
    ["Metro, tram, Crossrail and airport shuttle rides count. Buy single tickets for yourself and we keep count: once you hit a cap, the rest of that day, week or month on city lines is free. Crossrail counts too, like the Elizabeth line in London. S-Bahn, RE and Alta aren't capped; FreePass Local and HalfPass are made for those trips. A",
      'Cuentan los viajes en metro, tranvía, Crossrail y tren del aeropuerto. Compra boletos sencillos y nosotros llevamos la cuenta: al llegar a un tope, el resto de ese día, semana o mes en las líneas urbanas es gratis. Crossrail también cuenta, como la Elizabeth line de Londres. S-Bahn, RE y Alta no tienen tope; FreePass Local y HalfPass están hechos para esos viajes. Un'],
    ['costs the day cap up front.', 'cuesta el tope diario por adelantado.'],
    ['Capped (saves ${})', 'Con tope (ahorras ${})'], ['Capped: free for the rest of the period', 'Tope alcanzado: gratis el resto del periodo'], ['Free connection between trains', 'Conexión gratis entre trenes'], ['Leave at', 'Salir a las'], ['Arrive by', 'Llegar antes de las'], ['Leave at or arrive by', 'Salida o llegada'], ['Arrival time', 'Hora de llegada'], ['Departure time', 'Hora de salida'], [' · arrive by {}', ' · llegada antes de las {}'], ['No connection arrives by {}. Try a later time.', 'Ninguna conexión llega antes de las {}. Prueba una hora más tarde.'],
    ['Pocket change', 'Cambio de bolsillo'], ['Exact fare, promise', 'Tarifa exacta, prometido'], ['Pay for itself, honestly', 'Se paga solo, de verdad'],
    ['Tap on, tap off', 'Valida al entrar, valida al salir'],
    ['Day passes & FreePass Local', 'Pases de día y FreePass Local'], ['City day ticket', 'Boleto de día urbano'], ['Local Day', 'Local Day'],
    ['per city · Local Day {}% off on weekends', 'por ciudad · Local Day con {}% de descuento los fines de semana'],
    ['city lines · per person, per city operator', 'líneas urbanas · por persona y por operador urbano'],
    ['The City day ticket is offered when you buy a trip on city lines only. Local Day and FreePass Local cover every line one operator runs, except Alta and the long-distance trains (SF–Eureka).',
      'El boleto de día urbano se ofrece cuando compras un viaje solo por líneas urbanas. Local Day y FreePass Local cubren todas las líneas de un operador, excepto Alta y los trenes de larga distancia (SF–Eureka).'],
    ['Whole network', 'Toda la red'], ['every line up to InterCity, ICE half price', 'todas las líneas hasta InterCity, ICE a mitad de precio'],
    ['FreePass Day {}', 'FreePass Día {}'], ['Get FreePass', 'Comprar FreePass'], ['Get FreePass Local', 'Comprar FreePass Local'], ['Get HalfPass', 'Comprar HalfPass'],
    ['Every train and tram in the SolTrans family, InterCity included, as often as you like. Half price on ICE.', 'Todos los trenes y tranvías de la familia SolTrans, InterCity incluido, todas las veces que quieras. ICE a mitad de precio.'],
    ['Everything one city operator runs: metro, tram, Crossrail, S-Bahn and RE, as often as you like.', 'Todo lo que opera un operador urbano: metro, tranvía, Crossrail, S-Bahn y RE, todas las veces que quieras.'],
    ['Half price on every single and return ticket, Alta included. Pays for itself in about four trips.', 'Mitad de precio en todos los boletos sencillos y de ida y vuelta, Alta incluido. Se paga solo en unos cuatro viajes.'],
    ['All operators, every line', 'Todos los operadores, todas las líneas'], ['All operators', 'Todos los operadores'],
    ['Alta InterCity included, ICE half price', 'Alta InterCity incluido, ICE a mitad de precio'],
    ['50% off singles and returns', '50% de descuento en sencillos y de ida y vuelta'], ['50% off singles & returns · incl. Alta', '50% de descuento en sencillos y de ida y vuelta · incl. Alta'],
    ['Works on InterCity and ICE too', 'También vale en InterCity e ICE'], ['Not on Alta or long-distance trains', 'No vale en Alta ni en trenes de larga distancia'],
    ['Annual: {}', 'Anual: {}'], ['Annual: {} (two months free)', 'Anual: {} (dos meses gratis)'], ["Annual: ten months' price", 'Anual: precio de diez meses'],
    ['Just one day: {}', 'Solo un día: {}'], ['Every train up to InterCity, every day: {}/month', 'Todos los trenes hasta InterCity, todos los días: {}/mes'],
    ['Or half price on everything with HalfPass, {}/month.', 'O mitad de precio en todo con HalfPass, {}/mes.'], ['and never think about fares again.', 'y olvídate de las tarifas.'],
    ['Entire SolTrans network · incl. InterCity · ICE −50%', 'Toda la red SolTrans · incl. InterCity · ICE −50%'],
    ['· every line but long-distance', '· todas las líneas menos larga distancia'], ['· weekend price', '· precio de fin de semana'], ['· City day ticket', '· Boleto de día urbano'],
    ['Kids:', 'Niños:'], ['6–15 ride half price, under 6 ride free.', 'de 6 a 15 años pagan la mitad, los menores de 6 viajan gratis.'],
    ['6–15 · half price · under 6 ride free', '6–15 · mitad de precio · menores de 6 gratis'],
    ['Kids under 6 always ride free, and ages 6–15 ride half price.', 'Los menores de 6 siempre viajan gratis, y de 6 a 15 años pagan la mitad.'],
    ['1st class:', '1.ª clase:'], ['1st class', '1.ª clase'], ['2nd class', '2.ª clase'], ['· 1st class', '· 1.ª clase'], ['{} · 2nd class', '{} · 2.ª clase'], ['{} · 1st class', '{} · 1.ª clase'], ['{} · {} class', '{} · {} clase'],
    ['{}% more, on S-Bahn, RE, InterCity and ICE.', '{}% más, en S-Bahn, RE, InterCity e ICE.'],
    ['City lines have no classes. Everyone rides first class on the Grid.', 'Las líneas urbanas no tienen clases. En el Grid todos viajan en primera.'],
    ['ICE and long-distance trains:', 'ICE y trenes de larga distancia:'], ['reserve a seat for {}.', 'reserva un asiento por {}.'],
    ['Seat reserved on ICE', 'Asiento reservado en ICE'], ['FreePass: ICE −50%', 'FreePass: ICE −50%'], ['HalfPass −50%', 'HalfPass −50%'],
    ['Alta ICE', 'Alta ICE'], ['Included in your pass', 'Incluido en tu pase'], ['city day ticket covers it', 'lo cubre el boleto de día urbano'],
    ['no city lines', 'sin líneas urbanas'], ['metro, tram, Crossrail', 'metro, tranvía, Crossrail'],
    // mountain passes
    ['Mountain Pass', 'Pase de montaña'], ['Mountain Day · {}', 'Día de montaña · {}'], ['Wasatch & Big Bear trains · {}', 'Trenes de Wasatch y Big Bear · {}'],
    ['Every train in the mountains we serve, plus your lift ticket in winter and the best of the mountains in summer.', 'Todos los trenes de las montañas que servimos, más tu forfait en invierno y lo mejor de la montaña en verano.'],
    ['Every Utah line and the S8 to Big Bear, as often as you like.', 'Todas las líneas de Utah y el S8 a Big Bear, todas las veces que quieras.'],
    ['1 Dec – 30 Apr · lift ticket included', '1 dic – 30 abr · forfait incluido'], ['1 May – 30 Nov · summer rides included', '1 may – 30 nov · actividades de verano incluidas'],
    ['lift ticket included', 'forfait incluido'], ['summer rides included', 'actividades de verano incluidas'],
    ['{} season', 'temporada {}'], ['{} season · {}', 'temporada {} · {}'], ['Winter', 'Invierno'], ['Summer', 'Verano'],
    ["The season you get follows the start date. ICE to Park City and Salt Lake isn't included (HalfPass halves it). A day lift ticket alone costs more than $150 at Snowbird or Park City, so the Mountain Day pays for itself before you've left the station.",
      'La temporada depende de la fecha de inicio. El ICE a Park City y Salt Lake no está incluido (con HalfPass cuesta la mitad). Solo el forfait de un día cuesta más de $150 en Snowbird o Park City, así que el Día de montaña se paga solo antes de salir de la estación.'],
    ['San Bernardino Mountains · S8 from San Bernardino', 'Montañas de San Bernardino · S8 desde San Bernardino'],
    ['Utah · from Salt Lake Central and SLC Airport', 'Utah · desde Salt Lake Central y el aeropuerto de SLC'], ['Wasatch Mountains', 'Montes Wasatch'],
    ['Lift ticket at Big Bear Mountain Resort, straight off the S8.', 'Forfait en Big Bear Mountain Resort, nada más bajar del S8.'],
    ['Lift ticket at Snow Valley Mountain Resort above Running Springs.', 'Forfait en Snow Valley Mountain Resort, sobre Running Springs.'],
    ['Lift ticket at the end of the Emma Line. Skiers only, as it has always been.', 'Forfait al final de la Emma Line. Solo esquiadores, como siempre.'],
    ['Lift ticket for both sides: Town Lift and the Park City base, or the Cabriolet and Waldorf Gondola on the Canyons side.', 'Forfait para los dos lados: Town Lift y la base de Park City, o el Cabriolet y la Waldorf Gondola del lado de Canyons.'],
    ['Lift ticket incl. the Aerial Tram to Hidden Peak. Emma Line up Little Cottonwood Canyon.', 'Forfait con el Aerial Tram a Hidden Peak. Emma Line por Little Cottonwood Canyon.'],
    ['Terrain park and tubing hill, a stop on the RE41 to Park City.', 'Snowpark y pista de tubing, una parada del RE41 a Park City.'],
    ['Aerial Tram to Hidden Peak and a ride on the Mountain Coaster.', 'Aerial Tram a Hidden Peak y una vuelta en el Mountain Coaster.'],
    ['Alpine Coaster, scenic lift rides and the lift-served bike park.', 'Alpine Coaster, telesillas panorámicos y el bike park con remonte.'],
    ['An hour on a kayak, SUP or pontoon boat from Boulder Bay.', 'Una hora en kayak, SUP o pontón desde Boulder Bay.'],
    ['Bike park and a session in the indoor action sports hub.', 'Bike park y una sesión en el centro de deportes extremos bajo techo.'],
    ['Guided wildflower walk in Albion Basin.', 'Caminata guiada entre flores silvestres en Albion Basin.'],
    ['Scenic Sky Chair to the top and the bike park.', 'Sky Chair panorámico hasta la cima y el bike park.'],
    // ---------- shop, tickets, wallet ----------
    ['Pretend shop: no money changes hands. Press and hold (or hold Space) until it fills.', 'Tienda de mentira: no se cobra nada. Mantén pulsado (o mantén la barra espaciadora) hasta que se llene.'],
    ['Hold to pay {}', 'Mantén pulsado para pagar {}'], ['Hold to get your ticket · included', 'Mantén pulsado para obtener tu boleto · incluido'],
    ['Printing your ticket', 'Imprimiendo tu boleto'], ["It's in your Wave wallet.", 'Ya está en tu cartera Wave.'],
    ["It's in your Wave wallet. See you on the train.", 'Ya está en tu cartera Wave. Nos vemos en el tren.'], ['View wallet', 'Ver cartera'],
    ['Pay with', 'Pagar con'], ['Pay in the app', 'Paga en la app'], ['SolTrans card', 'Tarjeta SolTrans'], ['Name on pass', 'Nombre en el pase'],
    ['Your pass', 'Tu pase'], ['Your ticket today', 'Tu boleto de hoy'], ['Valid today', 'Válido hoy'], ['Valid until {}', 'Válido hasta {}'], ['Valid {} – {}', 'Válido {} – {}'],
    ['{} adult{}', (n) => `${n} ${pl(n, 'adulto', 'adultos')}`], ['{} child{}', (n) => `${n} ${pl(n, 'niño', 'niños')}`], ['{} includes', '{} incluye'],
    ['Trains included:', 'Trenes incluidos:'], ['Single', 'Sencillo'], ['Return', 'Ida y vuelta'], ['Adults', 'Adultos'], ['Children', 'Niños'],
    ['Total', 'Total'], ['PAID', 'PAGADO'], ['On sale now', 'A la venta'], ['month · year', 'mes · año'], ['weekday · weekend', 'entre semana · fin de semana'],
    ['No auto-renewal. You decide when to come back.', 'Sin renovación automática. Tú decides cuándo volver.'],
    ['Remove this from your wallet?', '¿Quitar esto de tu cartera?'], ['Your tickets and passes live here, in this browser.', 'Tus boletos y pases viven aquí, en este navegador.'],
    ['Nothing here yet. Find a connection in the journey planner and tap', 'Todavía no hay nada. Busca una conexión en el planificador y toca'],
    [': valid ticket{} · {} used', ': boleto{} válido{} · {} usado'],
    ['Welcome aboard. For a whole', 'Bienvenido a bordo. Por todo un'],
    // ---------- fleet and gallery ----------
    ['Every train in the SolTrans family, straight from the game: {} trains of {} types. Pictures in the', 'Todos los trenes de la familia SolTrans, directo del juego: {} trenes de {} tipos. Fotos en la'],
    ['Biggest fleet', 'Flota más grande'], ['Made by Stadler', 'Hechos por Stadler'], ['Original livery', 'Librea original'], ['SolTrans livery', 'Librea SolTrans'],
    ['Unit {}', 'Unidad {}'], ['Units {} – {}', 'Unidades {} – {}'], ['60 m, coupled', '60 m, acoplado'],
    ['Driverless metro', 'Metro sin conductor'], ['Double-deck EMU', 'Tren eléctrico de dos pisos'], ['Regional EMU', 'Tren eléctrico regional'],
    ['High-speed double-deck', 'Alta velocidad de dos pisos'], ['Battery EMU', 'Tren eléctrico a batería'], ['Crossrail EMU', 'Tren eléctrico Crossrail'],
    ['Mountain EMU', 'Tren eléctrico de montaña'], ['Locomotive and coaches', 'Locomotora y coches'], ['Skyline people mover', 'Tren automático Skyline'],
    ['End Car (Coupled)', 'Coche de cola (acoplado)'],
    ['8-car fixed formations, 160 m long, 1,260 passengers each. Built for TLA Crossrail under downtown Los Angeles.', 'Composiciones fijas de 8 coches, 160 m de largo, 1,260 pasajeros cada una. Construidas para el Crossrail de TLA bajo el centro de Los Ángeles.'],
    ["Alta's ICE fleet: 320 km/h on two floors, from Los Angeles to San Francisco, Sacramento, Las Vegas and Park City.", 'La flota ICE de Alta: 320 km/h en dos pisos, de Los Ángeles a San Francisco, Sacramento, Las Vegas y Park City.'],
    ['A Stadler Euro dual-mode locomotive with a rake of coaches, on the RE13 to Victorville and the RE18.', 'Una locomotora bimodo Stadler Euro con sus coches, en el RE13 a Victorville y el RE18.'],
    ['A Karlsruhe-style tram-train network on Stadler Citylink, still being roughed out.', 'Una red de tren-tranvía al estilo de Karlsruhe con Stadler Citylink, todavía en borrador.'],
    ['Battery cabs for the unwired North Coast, plus a bistro car and room for luggage and bikes. To Eureka and through the redwoods.', 'Cabinas a batería para la Costa Norte sin catenaria, más un coche bistró y espacio para maletas y bicis. Hasta Eureka, entre las secuoyas.'],
    ['Double-deckers for S-Bahn, RE and InterCity across California, Las Vegas and Utah. Two floors of seats and a view over the freeway traffic.', 'Trenes de dos pisos para S-Bahn, RE e InterCity en California, Las Vegas y Utah. Dos pisos de asientos y vista por encima del tráfico de la autopista.'],
    ['Driverless airport trains at LAX and Oakland. Free to ride.', 'Trenes sin conductor en los aeropuertos de LAX y Oakland. Gratis.'],
    ['Extra light rail cars for the desert lines in Palm Springs.', 'Tranvías adicionales para las líneas del desierto en Palm Springs.'],
    ['Low-floor trams for the T1.', 'Tranvías de piso bajo para el T1.'], ['Low-floor walk-through metro trains for the K, O, P and G lines.', 'Trenes de metro de piso bajo y pasillo continuo para las líneas K, O, P y G.'],
    ['Light rail in Salt Lake City, San Jose, San Diego and Palm Springs.', 'Tren ligero en Salt Lake City, San José, San Diego y Palm Springs.'],
    ["Muni Metro's light rail vehicles, in and out of the Market Street subway.", 'Los tranvías de Muni Metro, entrando y saliendo del túnel de Market Street.'],
    ['Our own FLIRT: 4- and 6-car sets with 1st class, for S-Bahn and RE where a double-decker would be too much train.', 'Nuestro propio FLIRT: unidades de 4 y 6 coches con 1.ª clase, para S-Bahn y RE donde un tren de dos pisos sería demasiado tren.'],
    ['Street-running in town, mainline speeds outside it. The backbone of San Diego, and the Prospect Line through Park City.', 'Por la calle en la ciudad y a velocidad de tren fuera de ella. La columna vertebral de San Diego, y la Prospect Line por Park City.'],
    ['Swiss mountain railway trains for the Emma Line up Little Cottonwood Canyon to Snowbird and Alta.', 'Trenes de montaña suizos para la Emma Line, que sube por Little Cottonwood Canyon hasta Snowbird y Alta.'],
    ['The A, B and C cars, kept running and restored. Heritage, as on every TSF line.', 'Los coches A, B y C, restaurados y en servicio. Patrimonio, como en todas las líneas de TSF.'],
    ['The Allegra climbs the Emma Line alongside the Capricorns, ski racks and all.', 'El Allegra sube la Emma Line junto a los Capricorn, con portaesquís y todo.'],
    ['The Grid workhorse: eight cars you can walk through end to end, air-conditioned, with wide doors for quick stops downtown.', 'El caballo de batalla del Grid: ocho coches que se recorren de punta a punta, con aire acondicionado y puertas anchas para paradas rápidas en el centro.'],
    ['The newest metro trains in the Bay, on BART S.', 'Los trenes de metro más nuevos de la Bahía, en BART S.'],
    ['The network in pictures: trains, stations and the places in between.', 'La red en fotos: trenes, estaciones y los lugares de en medio.'],
    ['ICE5 crossing the Mojave at dawn ends most arguments about the best view.', 'El ICE5 cruzando el Mojave al amanecer zanja casi cualquier discusión sobre la mejor vista.'],
    ['ICE5 at dawn', 'ICE5 al amanecer'], ['Mojave Desert', 'Desierto de Mojave'], ['A FLIRT in the rain at Ukiah', 'Un FLIRT bajo la lluvia en Ukiah'],
    ['Ukiah in autumn', 'Ukiah en otoño'], ['Ukiah in winter', 'Ukiah en invierno'], ['Ukiah, another view', 'Ukiah, otra vista'], ['North Coast', 'Costa Norte'],
    // ---------- about ----------
    ['About SolTrans', 'Sobre SolTrans'], ['In one sentence', 'En una frase'], ['A correction, not an invention', 'Una corrección, no un invento'],
    ['A network people are proud to be part of.', 'Una red de la que la gente se siente orgullosa.'], ['The theme', 'El tema'], ['What we believe', 'Lo que creemos'],
    ['Six values, built into the network', 'Seis valores, construidos en la red'], ['How we work', 'Cómo trabajamos'], ['The founding five', 'Los cinco fundadores'],
    ['The operators', 'Los operadores'], ['One family, many characters', 'Una familia, muchos caracteres'], ['From our CEO', 'De nuestro director general'],
    ['This season\'s local hosts', 'Los locutores locales de esta temporada'], ['The network', 'La red'],
    ['Transit is a public good', 'El transporte es un bien público'], ['Humans first', 'Primero las personas'], ['Build local', 'Construir en casa'],
    ["Blend in, don't impose", 'Integrarse, no imponerse'], ['Respect what was already there', 'Respetar lo que ya estaba'], ['Everyone rides', 'Todos viajamos'],
    ['Chief Executive Officer', 'Director general'], ['Chief Operating Officer', 'Directora de operaciones'], ['Chief Technology Officer', 'Director de tecnología'],
    ['Chief Design & Experience Officer', 'Directora de diseño y experiencia'], ['Chief Community Officer', 'Director de comunidad'],
    ['Every corridor here once had a train. We\'re putting them back. SolTrans is a fictional network, built line by line in NIMBY Rails; every train on this site runs in the game. Timetables are made up from real run times, and fares are placeholders for now.',
      'Cada corredor de aquí tuvo un tren alguna vez. Los estamos trayendo de vuelta. SolTrans es una red ficticia, construida línea a línea en NIMBY Rails; cada tren de este sitio circula en el juego. Los horarios se inventan a partir de tiempos de viaje reales, y las tarifas son provisionales por ahora.'],
    ["“We're not building something new — we're finishing something that was interrupted.”", '“No estamos construyendo algo nuevo: estamos terminando algo que se interrumpió.”'],
    ["“Every city we serve had this. All of it was taken away. We're not building something new — we're finishing something that was interrupted.”", '“Cada ciudad que servimos tuvo esto. Se lo quitaron todo. No estamos construyendo algo nuevo: estamos terminando algo que se interrumpió.”'],
    ['“No station should feel like a punishment.”', '“Ninguna estación debería sentirse como un castigo.”'],
    ['The rigour is European: Swiss Takt, S-Bahn logic, ETCS. The soul is Californian: sun, surf, desert light, fog on the redwoods.', 'El rigor es europeo: Takt suizo, lógica de S-Bahn, ETCS. El alma es californiana: sol, surf, luz del desierto, niebla entre las secuoyas.'],
    ["Pacific Electric's Red Cars, the Los Angeles Railway, the San Diego Electric Railway and Utah's Bamberger interurbans were all real, and all dismantled when the highways arrived. Every SolTrans corridor carries a ghost: the line that ran there before. We honour that history and finish the job, from the Tijuana border towards the Oregon border.",
      'Los Red Cars de Pacific Electric, el Los Angeles Railway, el San Diego Electric Railway y los interurbanos Bamberger de Utah fueron todos reales, y todos se desmantelaron cuando llegaron las autopistas. Cada corredor de SolTrans lleva un fantasma: la línea que pasaba por ahí antes. Honramos esa historia y terminamos el trabajo, desde la frontera de Tijuana hasta la de Oregón.'],
    ['The network is for everyone, not just city centres or commuters with good jobs. It serves whole communities and makes car dependency optional.', 'La red es para todos, no solo para los centros de las ciudades o para quien tiene un buen trabajo. Sirve a comunidades enteras y hace que depender del coche sea opcional.'],
    ['For the rider who needs a refund and for the worker who wants time with a newborn. The policies back it up.', 'Para el pasajero que necesita un reembolso y para el trabajador que quiere tiempo con su recién nacido. Las políticas lo respaldan.'],
    ['Local procurement and local labour wherever possible. Our Stadler line in Salt Lake City builds trains on SolTrans territory and delivers them over SolTrans track.', 'Compras locales y mano de obra local siempre que se pueda. Nuestra línea de Stadler en Salt Lake City fabrica trenes en territorio SolTrans y los entrega por vías SolTrans.'],
    ['Warm light, honest materials, rail left to weather to brown. The goal is to be loved by the places the line passes through, not merely tolerated.', 'Luz cálida, materiales honestos, rieles que se dejan oxidar hasta el marrón. La meta es que los lugares por donde pasa la línea la quieran, no solo la toleren.'],
    ['Like MTR, we buy the land around future stations before a line opens, so the rise in land value funds the network instead of riders\' wallets.', 'Como MTR, compramos el terreno alrededor de las futuras estaciones antes de abrir una línea, para que la subida del valor del suelo financie la red y no el bolsillo de los pasajeros.'],
    ["Every corporate employee rides the trains at least once a week. It's a requirement, not a suggestion: nobody making decisions about the network experiences it only from a car. Pay is fair from top to bottom, the benefits are real, and leaders turn up at depots at 2am and come back the next week with food.",
      'Todo el personal corporativo viaja en tren al menos una vez por semana. Es un requisito, no una sugerencia: nadie que decida sobre la red la conoce solo desde un coche. El sueldo es justo de arriba abajo, las prestaciones son reales, y los directivos se presentan en los depósitos a las 2 de la mañana y vuelven la semana siguiente con comida.'],
    ["You won't find these on a poster in the lobby. They show up in the choices: where a station goes, who builds it, what colour the train is.", 'No los vas a encontrar en un póster del vestíbulo. Se ven en las decisiones: dónde va una estación, quién la construye, de qué color es el tren.'],
    ["They went to college together and have seen each other fail and figure things out. They're out on the network more than they're at a desk.", 'Fueron juntos a la universidad y se han visto fracasar y encontrar la salida. Pasan más tiempo en la red que en un escritorio.'],
    ["One ticket, one timetable, one Wave app. Each operator keeps its own identity, its own heritage and its own sound. On the nose of every train there's just the SolTrans logo: a signature, not a branding iron.",
      'Un boleto, un horario, una app Wave. Cada operador conserva su identidad, su patrimonio y su sonido. En el frente de cada tren solo está el logo de SolTrans: una firma, no un hierro de marcar.'],
    ['Caltrain and SMART keep their liveries, TLA and TSD keep their own branding, and historic depots get restored instead of bulldozed.', 'Caltrain y SMART conservan sus libreas, TLA y TSD conservan su propia imagen, y los depósitos históricos se restauran en lugar de derribarse.'],
    ['Diego dreams it, Maya makes it run on time.', 'Diego lo sueña, Maya hace que llegue a tiempo.'], ['He carries the vision and the soul.', 'Él lleva la visión y el alma.'],
    ['He makes sure SolTrans belongs to the people, not the boardroom.', 'Él se asegura de que SolTrans sea de la gente, no del consejo de administración.'],
    ["If it beeps, flashes, or predicts a delay before it happens, it's Rafa.", 'Si pita, parpadea o predice un retraso antes de que pase, es cosa de Rafa.'],
    ['SoCal-born engineer and surfer. Rides regular seats in a hoodie, often incognito, and presents with no notes because he knows every line.', 'Ingeniero y surfista nacido en el sur de California. Viaja en asientos normales con sudadera, muchas veces de incógnito, y presenta sin notas porque se sabe todas las líneas.'],
    ['Former operations lead at a major Asian metro. Lethal on timetables, reliability and incident response, with zero ego.', 'Exjefa de operaciones de un gran metro asiático. Letal en horarios, fiabilidad y respuesta a incidentes, con cero ego.'],
    ['Former organiser and city mobility strategist who turns sceptics into allies. Owns SolTrans Radio and protects its independence.', 'Exorganizador y estratega de movilidad urbana que convierte a los escépticos en aliados. Está a cargo de SolTrans Radio y protege su independencia.'],
    ['Industrial and urban designer who grew up on buses and trains. Light, materials, colour and flow.', 'Diseñadora industrial y urbana que creció en autobuses y trenes. Luz, materiales, color y flujo.'],
    ["Signalling and automation nerd who came up with the Wave app. Can't stand ugly apps or broken screens.", 'Fanático de la señalización y la automatización que inventó la app Wave. No soporta las apps feas ni las pantallas rotas.'],
    ['The Grid, the Coastline S-Bahn and RE, and Crossrail, all running from Union Station and the Arts District.', 'El Grid, el S-Bahn y RE de Coastline, y Crossrail, todos desde Union Station y el Arts District.'],
    ['IC and ICE services to San Francisco, Las Vegas and Salt Lake City. The cinematic one: desert, mountains and coast.', 'Servicios IC e ICE a San Francisco, Las Vegas y Salt Lake City. El de película: desierto, montañas y costa.'],
    ['Trolley and S-Bahn with a Citylink backbone, continuing the San Diego Electric Railway.', 'Trolley y S-Bahn con columna vertebral Citylink, continuando el San Diego Electric Railway.'],
    ['Desert light rail through the Coachella Valley.', 'Tren ligero del desierto por el valle de Coachella.'],
    ['The Bay, the Peninsula, Wine Country and the North Coast. Caltrain and SMART keep their heritage liveries; the Second Transbay Tube is under construction.', 'La Bahía, la Península, la región vinícola y la Costa Norte. Caltrain y SMART conservan sus libreas históricas; el segundo túnel bajo la bahía está en construcción.'],
    // radio
    ['SolTrans Radio · {}', 'SolTrans Radio · {}'], ['On now: {}. Scan the code in any carriage to listen.', 'Al aire: {}. Escanea el código en cualquier vagón para escuchar.'],
    ['Sounds like: {}', 'Suena a: {}'], ['Long-distance listening for the desert, the mountains and the coast', 'Para escuchar en los viajes largos por el desierto, la montaña y la costa'],
    ['Desert and festival sounds from the Coachella Valley', 'Sonidos del desierto y de festival desde el valle de Coachella'], ['Festival and desert music.', 'Música de festival y del desierto.'],
    ['East LA Latin, South Central R&B and hip hop, Silver Lake indie, Arts District electronic.', 'Latino del Este de LA, R&B y hip hop de South Central, indie de Silver Lake, electrónica del Arts District.'],
    ['Oakland hip hop, the Fillmore jazz legacy, wine country acoustic.', 'Hip hop de Oakland, el legado del jazz del Fillmore, acústico de la región vinícola.'],
    // ---------- short labels (found by rendering every page) ----------
    ['Show kilometres and 24-hour times', 'Ver kilómetros y horario de 24 horas'], ['Show miles and AM/PM times', 'Ver millas y horario AM/PM'],
    // event trains and day trips (event and trip texts carry their own Spanish in events.js / trips.js)
    ['California, by train', 'California, en tren'], ['Where to today?', '¿A dónde vamos hoy?'],
    ["Long Beach to Big Bear Lake, San Diego to San Francisco. One ticket on every operator's trains.", 'De Long Beach a Big Bear Lake, de San Diego a San Francisco. Un solo boleto en los trenes de todos los operadores.'],
    ['lines', 'líneas'], ['stations', 'estaciones'], ['ticket for all of them', 'boleto para todos'], ['{} · from {}', '{} · desde {}'],
    ['Beach', 'Playa'], ['Mountains', 'Montaña'], ['Desert', 'Desierto'],
    ['All events →', 'Todos los eventos →'], ['Beach, desert or mountains?', '¿Playa, desierto o montaña?'], ['Days out by train, with the journey there worked out live.', 'Excursiones en tren, con el viaje calculado en vivo.'],
    ['Every train up to InterCity: {}/month', 'Todos los trenes hasta InterCity: {}/mes'], ['Check in, ride, check out', 'Entra, viaja, sal'],
    ['At the end of the day Wave charges the cheapest fare for what you rode.', 'Al final del día, Wave te cobra la tarifa más barata por lo que viajaste.'],
    ['Event trains', 'Trenes para eventos'], ['Extra trains for the big days', 'Trenes extra para los grandes días'],
    ['Day trips & events →', 'Excursiones y eventos →'], ['Day trips & events', 'Excursiones y eventos'], ['Day trips', 'Excursiones'],
    ['Events & extra trains', 'Eventos y trenes extra'], ['next two weeks', 'próximas dos semanas'], ['Extra trains:', 'Trenes extra:'],
    ['The beach, the desert, the mountains and wine country, all by train. Journey times are worked out live from the timetable, leaving at 9 AM.',
      'La playa, el desierto, la montaña y la región vinícola, todo en tren. Los tiempos de viaje se calculan en vivo con el horario, saliendo a las 9 AM.'],
    ['From {}', 'Desde {}'], ['From {} · working it out…', 'Desde {} · calculando…'], ['Plan this trip →', 'Planificar este viaje →'],
    ['Coming up', 'Próximamente'], ['event trains in the next two months', 'trenes para eventos en los próximos dos meses'],
    ['The year in events', 'El año en eventos'], ['extra trains for every one of them', 'trenes extra para cada uno'],
    ['Surf racks at both ends of the train', 'Portatablas de surf en ambos extremos del tren'], ['Surfboards welcome.', 'Tablas de surf bienvenidas.'],
    ['Every train on this line has surf racks at both ends.', 'Todos los trenes de esta línea tienen portatablas en ambos extremos.'],
    ['Journey', 'Viaje'], ['Connections', 'Conexiones'], ['Earlier', 'Antes'], ['Later', 'Después'], ['Map', 'Mapa'], ['Station', 'Estación'],
    ['Stations', 'Estaciones'], ['Trains', 'Trenes'], ['trains', 'trenes'], ['Types', 'Tipos'], ['All', 'Todas'], ['Seasons', 'Temporadas'],
    ['Leaves', 'Sale'], ['Arrivals', 'Llegadas'], ['Arrives', 'Llega'], ['due', 'llegando'], ['Both', 'Ambas'],
    ['Terminates here', 'Termina aquí'], ['Delayed · expected {}', 'Con retraso · previsto {}'], ['min', 'min'], ['dep', 'sal.'], ['Station info', 'Info de la estación'], ['Live', 'En vivo'], ['Right now', 'Ahora mismo'],
    ['Runs with', 'Circula con'], ['Stops', 'Paradas'], ['Timetable', 'Horario'], ['Trips', 'Viajes'], ['Platforms', 'Andenes'],
    ['Around the station', 'Alrededor de la estación'], ['Base', 'Base'], ['Per km', 'Por km'], ['Per mile', 'Por milla'], ['End to end', 'De punta a punta'],
    ['/month', '/mes'], ['/day', '/día'], ['/season', '/temporada'], ['/week', '/semana'], ['/year', '/año'], ['from', 'desde'], ['City', 'Ciudad'],
    ['Leadership', 'Dirección'], ['gallery', 'galería'], ['Diego Vasquez, CEO', 'Diego Vasquez, director general'], [', or grab a', ', o compra un'],
    ['· good service everywhere else', '· servicio normal en todas las demás'], ['Trams', 'Tranvías'], ['Tram', 'Tranvía'], ['Tram-train', 'Tren-tranvía'],
    ['SolTrans spec', 'especificación SolTrans'], ['Rhaetian Railway design', 'diseño del Ferrocarril Rético'], ['based on London S Stock', 'basado en el S Stock de Londres'],
    ['change for {}', 'transbordo a {}'], ['The line that ran here before.', 'La línea que pasaba por aquí antes.'],
    ["The Pacific Coast Railway's narrow-gauge trains ran from San Luis Obispo to the wharf at Port Harford, today's Avila Beach, from 1876 until 1942.", 'Los trenes de vía estrecha del Pacific Coast Railway unieron San Luis Obispo con el muelle de Port Harford, hoy Avila Beach, de 1876 a 1942.'],
    ['Timetables per line, set in the admin page', 'Horarios por línea, fijados en la página de administración'], ['platforms from the game', 'andenes del juego'],
    ['via {}', 'vía {}'], ['to {}', 'hacia {}'], ['{} · direct', '{} · directo'], ['direct', 'directo'],
    ['East LA Latin', 'Latino del Este de LA'], ['South Central R&B and hip hop', 'R&B y hip hop de South Central'], ['Silver Lake indie', 'Indie de Silver Lake'],
    ['Arts District electronic', 'Electrónica del Arts District'], ['Oakland hip hop', 'Hip hop de Oakland'], ['Fillmore jazz', 'Jazz del Fillmore'], ['Wine country acoustic', 'Acústico de la región vinícola'],
    // ---------- Wave app (wave.html, js/wave.js) ----------
    ['Plan', 'Planear'], ['Ride', 'Viajar'], ['Tickets', 'Boletos'], ['Settings', 'Ajustes'], ['Back', 'Atrás'],
    ['Change', 'Cambiar'], ['Where to?', '¿Adónde?'], ['From where?', '¿Desde dónde?'], ['Where are you?', '¿Dónde estás?'],
    ['Leave now', 'Salir ahora'], ['Leave at {}', 'Salir a las {}'], ['Arrive by {}', 'Llegar antes de las {}'], ['Step-free', 'Sin escalones'],
    ['When?', '¿Cuándo?'], ['Now', 'Ahora'], ['Done', 'Listo'], ['Your trips', 'Tus viajes'], ['Saved journeys', 'Trayectos guardados'],
    ['From {} to', 'De {} a'], ['Leaves in', 'Sale en'], ['Leaves at', 'Sale a las'], ['Leaving', 'Saliendo'], ['Departs in', 'Sale en'], ['Arrives in', 'Llega en'],
    ['Steps ›', 'Pasos ›'], ['Route ›', 'Ruta ›'], ['Ticket {}', 'Boleto {}'], ['Show ticket', 'Ver boleto'], ['Covered by {}', 'Cubierto por {}'], ['Covered by your {}', 'Cubierto por tu {}'],
    ['{} change{}', (n) => `${n} ${pl(n, 'transbordo', 'transbordos')}`], ['{} stop{}', (n) => `${n} ${pl(n, 'parada', 'paradas')}`],
    ['{} adult{}', (n) => `${n} ${pl(n, 'adulto', 'adultos')}`], ['2nd class', '2.ª clase'], ['1st class', '1.ª clase'],
    ['Save a trip with', 'Guarda un viaje con'], ['on its connections and it stays here, with its next train, platform and ticket.', 'en sus conexiones y se queda aquí, con su próximo tren, andén y boleto.'],
    ['Departures from {}', 'Salidas desde {}'], ['Next trains, platforms and delays', 'Próximos trenes, andenes y retrasos'],
    ['Delays on', 'Retrasos en'], ['today. The times below include them.', 'hoy. Los horarios de abajo ya los incluyen.'], ['today. The times include them.', 'hoy. Los horarios ya los incluyen.'],
    ['on its way', 'en camino'], ['platform {}', 'andén {}'], ['ticket ✓', 'boleto ✓'], ['Ticket ✓', 'Boleto ✓'], ['covered', 'cubierto'], ['Covered', 'Cubierto'],
    ['Station or city', 'Estación o ciudad'], ['Recent', 'Recientes'], ['Cities', 'Ciudades'], ['Your station', 'Tu estación'], ['No station by that name.', 'No hay ninguna estación con ese nombre.'],
    ['Save', 'Guardar'], ['Saved', 'Guardado'], ['To {}', 'A {}'], ['delays', 'retrasos'], ['Towards {}', 'Hacia {}'], ['get off at', 'bájate en'],
    // the trains, and where to stand (trains.js)
    ['Car {}', 'Coche {}'], ['Any car', 'Cualquier coche'], ['Any door', 'Cualquier puerta'], ['Your train', 'Tu tren'], ['Board here', 'Sube aquí'],
    ['closest to the exit', 'el más cercano a la salida'], ['closest to your change to the {}', 'el más cercano a tu transbordo a {}'],
    ['your next train leaves from the same platform', 'tu próximo tren sale del mismo andén'], ["it's a short train", 'es un tren corto'],
    ['{} car{}', (n) => `${n} ${pl(n, 'coche', 'coches')}`], ['usually', 'normalmente'], ['Direction of travel', 'Sentido de la marcha'],
    ['The train, front on the right', 'El tren, con el frente a la derecha'], ['Step-free doors', 'Puertas sin escalones'], ['Bistro', 'Bistró'], ['Quiet car', 'Coche silencioso'],
    ['Bikes and luggage', 'Bicis y equipaje'], ['Steam train', 'Tren de vapor'],
    ['Stops on the way', 'Paradas en el camino'], ['Change · {}', 'Transbordo · {}'], ['Stay on platform', 'Quédate en el andén'], ['Arrive {}', 'Llegada {}'], ['Walk {}', 'Camina {}'],
    ['Single · {}', 'Sencillo · {}'], ['Ticket bought', 'Boleto comprado'], ['No ticket needed', 'No necesitas boleto'], ['Show pass', 'Ver pase'],
    ['Next trains', 'Próximos trenes'], ['Plan from here', 'Planear desde aquí'], ['Check in here', 'Entrar aquí'], ['Live trains', 'Trenes en vivo'],
    ['Every train on the network, on a map', 'Todos los trenes de la red, en un mapa'], ['{} trains running', '{} trenes en circulación'],
    ['Used', 'Usados'], ['Ticket for a trip', 'Boleto para un viaje'], ['Day passes', 'Pases de un día'], ['Show', 'Ver'], ['/day', '/día'],
    ['Get FreePass Day', 'Comprar FreePass Day'], ['Get Local Day', 'Comprar Local Day'], ['Get Mountain Day', 'Comprar Mountain Day'],
    ['Every train and tram, every operator', 'Todos los trenes y tranvías, de todos los operadores'], ['Alta InterCity included, ICE half price', 'Alta InterCity incluido, ICE a mitad de precio'],
    ['Until the last train tonight', 'Hasta el último tren de esta noche'], ['Every line {} runs', 'Todas las líneas de {}'], ['Not on Alta or long-distance trains', 'No vale en Alta ni en trenes de larga distancia'],
    ['{}% off on Saturdays and Sundays', '{}% de descuento sábados y domingos'], ['Weekend price: {}% off today', 'Precio de fin de semana: {}% de descuento hoy'],
    ['Every Utah line and the S8 to Big Bear', 'Todas las líneas de Utah y el S8 a Big Bear'], ['Your lift ticket included', 'Pase de remontes incluido'], ['Summer rides included', 'Atracciones de verano incluidas'],
    ['Winter season price', 'Precio de temporada de invierno'], ['Summer season price', 'Precio de temporada de verano'],
    ['No ticket for today. Plan a trip and buy it at the end, check in with Wave Ride, or pick a day pass.', 'No tienes boleto para hoy. Planea un viaje y cómpralo al final, entra con Wave Ride o elige un pase de un día.'],
    ['Ride most days? Monthly and annual passes are on the', '¿Viajas casi todos los días? Los pases mensuales y anuales están en el'], ['website', 'sitio web'],
    ['Single ticket · today', 'Boleto sencillo · hoy'], ['under 16, half price', 'menores de 16, mitad de precio'], ['Pay {}', 'Pagar {}'], ['Get ticket · free', 'Obtener boleto · gratis'],
    ['Charged to Wave Pay. Valid on these trains today.', 'Se cobra en Wave Pay. Válido en estos trenes hoy.'], ['Charged to Wave Pay.', 'Se cobra en Wave Pay.'],
    ['Day ticket · {}', 'Boleto de un día · {}'], ['From now until the last train tonight.', 'Desde ahora hasta el último tren de esta noche.'],
    ["Paid. Here's your ticket.", 'Pagado. Aquí tienes tu boleto.'], ['SolTrans · valid today', 'SolTrans · válido hoy'], ['SolTrans · not valid today', 'SolTrans · no válido hoy'],
    ["Not sure where you'll get off?", '¿No sabes dónde te vas a bajar?'], ['Check in, ride, check out.', 'Entra, viaja, sal.'],
    ['Swipe in, ride, swipe out. Wave charges the best fare for the trip you took.', 'Desliza para entrar, viaja y desliza para salir. Wave cobra la mejor tarifa por el viaje que hiciste.'],
    ['At', 'En'], ['Your location is simulated: Wave uses your usual station.', 'Tu ubicación es simulada: Wave usa tu estación habitual.'],
    ['Swipe to check in', 'Desliza para entrar'], ['Swipe to check out', 'Desliza para salir'], ['Swipe to start the demo', 'Desliza para empezar la demo'],
    ['Try a demo ride (fast-forward)', 'Prueba un viaje de demostración (en cámara rápida)'], ['Checked in · {}', 'Dentro desde las {}'],
    ['Which train are you taking?', '¿Qué tren vas a tomar?'], ['Missed the connection? Next trains from here', '¿Perdiste el transbordo? Próximos trenes desde aquí'],
    ["I'm on it", 'Ya subí'], ['Getting off', 'Me bajo aquí'], ['Arrived', 'Llegaste'], ['Checked out', 'Saliste'], ['Skip 2 min', 'Saltar 2 min'],
    ['No ride, no charge.', 'Sin viaje, sin cobro.'], ['Charged to your Wave account', 'Cobrado en tu cuenta Wave'], ['Demo ride · not charged', 'Viaje de demostración · sin cobro'],
    ['Appearance', 'Apariencia'], ['Dark', 'Oscuro'], ['Auto follows your phone.', 'Auto sigue la configuración de tu teléfono.'], ['Travel', 'Viaje'],
    ['the one you use most', 'la que más usas'], ['Use the station I use most', 'Usar la estación que más uso'], ['Step-free journeys', 'Viajes sin escalones'],
    ['Only platforms without steps, around lift outages', 'Solo andenes sin escalones, evitando ascensores averiados'], ['Sounds', 'Sonidos'],
    ['Check-in chime, ticket and ride sounds', 'Sonidos al entrar, al comprar y durante el viaje'], ['{} saved', (n) => `${n} ${pl(n, 'guardada', 'guardadas')}`], ['{} today', '{} hoy'], ['Clear', 'Borrar'],
    ['About Wave', 'Acerca de Wave'],
    ['SolTrans website', 'Sitio web de SolTrans'], ['Lines, maps, fares and monthly passes', 'Líneas, mapas, tarifas y pases mensuales'], ['Install Wave', 'Instalar Wave'],
    ["On your phone, choose Add to Home Screen in the browser's share or menu.", 'En tu teléfono, elige Agregar a inicio en el menú del navegador.'],
    ['Tickets, trips and settings stay on this device.', 'Tus boletos, viajes y ajustes se quedan en este dispositivo.'], ['US', 'EE. UU.'], ['Metric', 'Métrico'],
    ['Just landed at LAX?', '¿Acabas de aterrizar en LAX?'], ['Welcome to Los Angeles. Where are you heading first?', 'Bienvenido a Los Ángeles. ¿Adónde vas primero?'],
    ['Downtown LA', 'Centro de LA'], ['Union Station, Little Tokyo, the Arts District', 'Union Station, Little Tokyo, el Arts District'],
    ['The Walk of Fame and Hollywood Boulevard', 'El Paseo de la Fama y Hollywood Boulevard'], ['The pier and the beach', 'El muelle y la playa'],
    ['The boardwalk and the canals', 'El paseo marítimo y los canales'], ['Downtown and the waterfront', 'El centro y el puerto'], ['Anaheim and the parks', 'Anaheim y los parques'],
    ['Game days and concerts', 'Partidos y conciertos'], ['Trains to other cities', 'Trenes a otras ciudades'],
    ['ICE from Arts District, InterCity from Union Station', 'ICE desde Arts District, InterCity desde Union Station'],
    ['next {}', 'próximo {}'], ['Somewhere else', 'A otro lugar'], ['The Theme Building at LAX by night', 'El Theme Building de LAX de noche'],
    ['Save trip', 'Guardar viaje'], ['Version', 'Versión'], ['Site version', 'Versión del sitio'], ['Swipe in, ride, swipe out. Wave picks the cheapest fare.', 'Desliza, viaja, desliza al salir. Wave elige la tarifa más barata.'], ['Good service on all lines', 'Servicio normal en todas las líneas'], ['Service status', 'Estado del servicio'], ['No trains', 'Sin trenes'], ['Delays', 'Retrasos'], ['Works', 'Obras'], ['your station', 'tu estación'], ['All updates', 'Todos los avisos'], ['{} more · ', '{} más · '], ['Next stop', 'Próxima parada'], ['Next stop in', 'Próxima parada en'], ['Get off', 'Bájate'], ['Get off in', 'Bájate en'], ['Board', 'Sube'], ['Walk to', 'Camina a'], ['Now at', 'Ahora en'], ['End of the line', 'Final de línea'],
    ['Connection missed. Wave follows the next one, same fare.', 'Conexión perdida. Wave sigue la siguiente, misma tarifa.'], ['Phone away. Wave spots your train.', 'Guarda el teléfono. Wave detecta tu tren.'], ['Checked in {}', 'Dentro {}'], ['You made it. Swipe out when you leave.', 'Llegaste. Desliza para salir al irte.'], ['Single ticket', 'Boleto sencillo'], ['whole trip', 'todo el viaje'], ['Same platform', 'Mismo andén'], ['Changes: gaps', 'Transbordos: huecos'], ['Changes: notches', 'Transbordos: marcas'], ['Get off at', 'Bájate en'], ['At {} in', 'En {} en'], ['At {} {} · in', 'En {} {} · en'], ['{} stops · {}', '{} paradas · {}'], ['1 stop · {}', '1 parada · {}'], ['leaving now', 'sale ahora'],
    ['Show your check-in code', 'Muestra tu código de entrada'], ['15 minutes earlier', '15 minutos antes'], ['15 minutes later', '15 minutos después'], ['Checked in {} at {}', 'Entrada {} a las {}'],
    ['Good morning', 'Buenos días'], ['Good afternoon', 'Buenas tardes'], ['Good evening', 'Buenas noches'], ['Good night', 'Buenas noches'],
    ['Next from {}:', 'Próximo desde {}:'], ['No more trains from {} tonight.', 'No hay más trenes desde {} esta noche.'],
    ['Leave {}', 'Salir {}'], ['Show trains', 'Ver trenes'],
    ['Skip the ticket machine.', 'Olvídate de la máquina de boletos.'],
    ['Swipe in and put your phone away. Wave follows your trip and charges the best fare for it.', 'Desliza para entrar y guarda el teléfono. Wave sigue tu viaje y te cobra la mejor tarifa.'],
    ['Put your phone away. Wave notices the train you get on.', 'Guarda el teléfono. Wave detecta el tren al que subes.'],
    ['Your connection has already left. Wave will follow the next one; the fare stays the same.', 'Tu conexión ya salió. Wave seguirá la siguiente; la tarifa no cambia.'],
    ['Testing', 'Pruebas'], ['Test mode', 'Modo de prueba'], ['Remove buttons on tickets and passes, and used tickets', 'Botones para quitar boletos y pases, y boletos usados'],
    ['Tickets and passes', 'Boletos y pases'], ['{} on this device', '{} en este dispositivo'], ['Remove all', 'Quitar todo'],
    ['Clear wallet', 'Vaciar cartera'], ['from {}', 'desde {}'], ['in {}', 'en {}'], ['Remove tickets and passes. Tap “Tickets” 5 times to hide.', 'Quita boletos y pases. Toca “Boletos” 5 veces para ocultarlo.'],
    // ---------- ski racks, bike racks in summer, the Mountain Day tip ----------
    ['Ski racks', 'Portaesquís'], ['Ski racks on {}', 'Portaesquís en {}'], ['No ski racks', 'Sin portaesquís'], ['Ski racks on this train', 'Este tren lleva portaesquís'], ['No ski racks on this train', 'Este tren no lleva portaesquís'],
    ['Bike racks', 'Portabicis'], ['Bike racks on {}', 'Portabicis en {}'], ['No bike racks', 'Sin portabicis'], ['Bike racks on this train', 'Este tren lleva portabicis'], ['No bike racks on this train', 'Este tren no lleva portabicis'],
    ['Skis and snowboards welcome.', 'Esquís y snowboards bienvenidos.'], ['Every train on this line has ski racks from December to April.', 'Todos los trenes de esta línea llevan portaesquís de diciembre a abril.'],
    ['Mountain bikes welcome.', 'Bicis de montaña bienvenidas.'], ['Every train on this line has bike racks from May to November, and ski racks in winter.', 'Todos los trenes de esta línea llevan portabicis de mayo a noviembre, y portaesquís en invierno.'],
    ['Going skiing?', '¿Vas a esquiar?'], ['A day in the mountains?', '¿Un día en la montaña?'], ['Get Mountain Day', 'Comprar Día de montaña'],
    ['Mountain Day covers {} and your lift ticket at {}: {}', 'Día de montaña incluye {} y tu forfait en {}: {}'], ['Mountain Day covers {} and the summer rides at {}: {}', 'Día de montaña incluye {} y las atracciones de verano en {}: {}'],
    // ---------- Wave: surf racks ----------
    ['More options', 'Más opciones'], ['Only ICE', 'Solo ICE'],
    // the website's planner: home and work, the extras
    ['Add home', 'Añadir casa'], ['Add work', 'Añadir trabajo'], ['Change home or work', 'Cambiar casa o trabajo'], ['Change home', 'Cambiar casa'], ['Change work', 'Cambiar trabajo'],
    ['Type your home address, then pick it from the list.', 'Escribe la dirección de tu casa y elígela de la lista.'], ['Type your work address, then pick it from the list.', 'Escribe la dirección de tu trabajo y elígela de la lista.'],
    ['Show', 'Mostrar'], ['another line, up to 15 minutes longer', 'otra línea, hasta 15 minutos más'],
    // the thank-you page (thanks.js)
    ['Thank you', 'Gracias'], ['SolTrans learned from the best.', 'SolTrans aprendió de los mejores.'], ['Zurich', 'Zúrich'], ['London', 'Londres'],
    ['For the clock that waits for the minute, and connections that wait for you. Four minutes to change is enough when everything runs on time.', 'Por el reloj que espera al minuto y las conexiones que te esperan a ti. Cuatro minutos bastan para el transbordo cuando todo va a su hora.'],
    ['For a map that made a whole city make sense, and for proving a railway can have a style of its own.', 'Por un mapa que le dio sentido a toda una ciudad y por demostrar que un ferrocarril puede tener estilo propio.'],
    ["For a train that's always just about to come, and stations you know by the color of their walls.", 'Por ese tren que siempre está a punto de llegar y las estaciones que reconoces por el color de sus paredes.'],
    ['And Los Angeles.', 'Y a Los Ángeles.'], ["Every corridor here once had a train. We're putting them back.", 'Todos estos corredores tuvieron tren alguna vez. Los estamos devolviendo.'],
    ["SolTrans isn't connected to any of them. Just a fan.", 'SolTrans no tiene relación con ninguno de ellos. Solo es un fan.'],
    ['Sunny & Monarch', 'Sunny y Monarch'], ['say hi. One holds hands so nobody drifts off. The other is named after the bear on the California flag.', 'te saludan. Uno da la mano para que nadie se pierda. El otro se llama como el oso de la bandera de California.'],
    // Los Angeles, 2016 (la2016.js)
    ['Los Angeles, 2016', 'Los Ángeles, 2016'], ['Back to today', 'Volver a hoy'], ['Back to today.', 'De vuelta a hoy.'], ['Welcome to 2016.', 'Bienvenido al 2016.'],
    ['The train just reached the beach. Tap to go there.', 'El tren acaba de llegar a la playa. Toca para ir.'], ['Pink sunsets, and more to find on the map', 'Atardeceres rosas y más por descubrir en el mapa'],
    ['Seen in the wild', 'Vistos en libertad'], ['You caught {}! {} of {}', '¡Atrapaste a {}! {} de {}'], ['{} again!', '¡{} otra vez!'], ['Something wild', 'Algo salvaje'], ['Other ways', 'Otras rutas'], ['Just as fast', 'Igual de rápido'], ['No ICE', 'Sin ICE'], ["You can't get there without an ICE right now. These are the ones that go.", 'Ahora mismo no se puede llegar sin un ICE. Estos son los que van.'],
    ['No more trains tonight without an ICE.', 'No hay más trenes sin ICE esta noche.'], ['No more trains that day without an ICE.', 'No hay más trenes sin ICE ese día.'], ['No ICE connection in the next hours. These are the other trains.', 'No hay conexiones con ICE en las próximas horas. Estos son los otros trenes.'],
    ['Surf racks all the way', 'Portatablas en todo el viaje'], ['Surf racks', 'Con portatablas'], ['No surf racks', 'Sin portatablas'], ['No surf racks on {}', 'Sin portatablas en {}'], ['No surf racks on this train', 'Este tren no lleva portatablas'],
    ["No connection has surf racks all the way. Each one below says which trains don't.", 'Ninguna conexión lleva portatablas en todo el viaje. Cada una indica qué trenes no las llevan.'],
    ['No more trains tonight with surf racks.', 'No hay más trenes con portatablas esta noche.'], ['No more trains that day with surf racks.', 'No hay más trenes con portatablas ese día.'],
    // ---------- Wave: earlier stops, dates, search and labels ----------
    ['Earlier stops', 'Paradas anteriores'], ['Later stops', 'Paradas siguientes'], ['Where to head first', 'Por dónde empezar'],
    ['Fastest', 'Más rápido'], ['Cheapest', 'Más barato'], ['Tight change', 'Transbordo justo'], ['Price details', 'Detalles del precio'],
    ['No more trains tonight.', 'No hay más trenes esta noche.'], ['No more trains that day.', 'No hay más trenes ese día.'], ['The first ones {}:', 'Los primeros, {}:'], ['The first ones tomorrow:', 'Los primeros, mañana:'],
    ['Station, city or sight', 'Estación, ciudad o lugar'], ['No station or place by that name. Try a street, a neighborhood or a city:', 'No hay ninguna estación ni lugar con ese nombre. Prueba con una calle, un barrio o una ciudad:'],
    ['{} away', 'a {}'], ['near {}', 'cerca de {}'], ['International flights', 'Vuelos internacionales'], ['Change here for trains', 'Transbordo a los trenes'], ['Parking, no terminal', 'Estacionamiento, sin terminal'], ['Freight, no terminal', 'Carga, sin terminal'],
    ['Part closed', 'Cierre parcial'], ['Not set: trips start where your last one did', 'Sin elegir: los viajes empiezan donde empezó el último'], ['Slide the arrow all the way across.', 'Desliza la flecha hasta el final.'], ['Travel date', 'Fecha del viaje'],
    // ---------- Wave: the plan screen, saved connections and the map ----------
    ['Next from', 'Próximo desde'], ['Save a connection and it stays here, with its platform and ticket.', 'Guarda una conexión y se queda aquí, con su andén y su boleto.'],
    ['Saved connections', 'Conexiones guardadas'], ['Recent trips', 'Viajes recientes'], ['Other times', 'Otros horarios'], ['On its way', 'En camino'], ['Tomorrow at', 'Mañana a las'],
    ['Save this connection', 'Guardar esta conexión'], ['Remove this connection', 'Quitar esta conexión'], ['Saved. Find it on your Plan screen.', 'Guardada. La tienes en la pantalla Planear.'],
    ['Removed from your saved connections.', 'Quitada de tus conexiones guardadas.'], ['tomorrow', 'mañana'], ['in {} min', 'en {} min'], ['in {} h {}', 'en {} h {}'], ['in {} h', 'en {} h'], ['{} more', '{} más'],
    ['When', 'Cuándo'], ['Platform {}', 'Andén {}'], ['Same {}', 'Mismo {}'], ['Same', 'Mismo'], ['Included', 'Incluido'], ['Free', 'Gratis'], ['Free ride', 'Viaje gratis'], ['Day cap reached', 'Tope diario alcanzado'],
    ['No connection found. Nothing arrives in time. Try a later time.', 'No hay conexiones. Ninguna llega a tiempo. Prueba con una hora más tarde.'],
    ['No connection found. Try another time, or a station nearby.', 'No hay conexiones. Prueba con otra hora o una estación cercana.'],
    ['No step-free connection found. Nothing arrives in time. Try a later time.', 'No hay conexiones sin escalones. Ninguna llega a tiempo. Prueba con una hora más tarde.'],
    ['No step-free connection found. Try another time, or a station nearby.', 'No hay conexiones sin escalones. Prueba con otra hora o una estación cercana.'],
    ["That's it for tonight. First trains leave at {}.", 'Eso es todo por esta noche. Los primeros trenes salen a las {}.'],
    ['Which map', 'Qué mapa'], ['The Grid map', 'Mapa de The Grid'], ['Next', 'Próxima'], ['Go here', 'Ir aquí'], ['Departures ›', 'Salidas ›'], ['Every line, station and live train', 'Todas las líneas, estaciones y trenes en vivo'],
    ['Zoom in', 'Acercar'], ['Zoom out', 'Alejar'], ['Layers', 'Capas'], ['contributors', 'colaboradores'], ['Basemap © Esri, HERE, Garmin, ©', 'Mapa base © Esri, HERE, Garmin, ©'],
    ['Lines, day trips and news', 'Líneas, excursiones y noticias'], ['Photo: {}', 'Foto: {}'],
    ['The SolTrans app. Your next train, its platform and your ticket, first. Or just check in, ride and check out: Wave works out the best fare for you.', 'La app de SolTrans. Tu próximo tren, su andén y tu boleto, primero. O simplemente entra, viaja y sal: Wave calcula la mejor tarifa por ti.'],
    ['On your phone, open this page and choose', 'En tu teléfono, abre esta página y elige'], ['Add to Home Screen', 'Agregar a inicio'], ['← SolTrans website', '← Sitio web de SolTrans'],
    // ---------- Wave and the website: buying tickets and passes, and the wallet ----------
    ['No ticket for today.', 'No tienes boleto para hoy.'], ['Buy a ticket', 'Compra un boleto'], ['Single, return or city day ticket', 'Sencillo, ida y vuelta o boleto urbano de un día'],
    ['Passes', 'Pases'], ['Day', 'Día'], ['Monthly', 'Mensual'], ['Annual', 'Anual'], ['Half price on singles and returns', 'Mitad de precio en sencillos y de ida y vuelta'],
    ['Get Mountain Pass', 'Comprar pase de montaña'], ['Two months free', 'Dos meses gratis'], ['{} used', (n) => `${n} ${pl(n, 'usado', 'usados')}`], ['Today', 'Hoy'],
    ['{} ride{} · {} paid', (n, s, m) => `${n} ${pl(n, 'viaje', 'viajes')} · ${m} ${pl(n, 'pagado', 'pagados')}`], ['{} of the {} city day cap', '{} del tope diario urbano de {}'], ['city lines free for the rest of today', 'líneas urbanas gratis el resto del día'],
    ['Ticket', 'Boleto'], ['Class', 'Clase'], ['Date', 'Fecha'], ['Travellers', 'Viajeros'], ['Paid', 'Pagado'], ['Holder', 'Titular'], ['Valid', 'Válido'], ['Duration', 'Duración'], ['Starts', 'Empieza'], ['Starts {}', 'Empieza el {}'],
    ['Your city', 'Tu ciudad'], ['Reserve seats', 'Reservar asientos'], ['Seat reservations', 'Reserva de asientos'], ['Seat reserved on ICE', 'Asiento reservado en ICE'],
    ['{} per person and trip. Not covered by passes.', '{} por persona y viaje. No incluido en los pases.'], ['Local Day is {}% off on Saturdays and Sundays.', 'Local Day tiene {}% de descuento sábados y domingos.'],
    ['Works out to {} a month', 'Sale a {} al mes'], ['every line but long-distance', 'todas las líneas, menos larga distancia'],
    ['{} adult{}, {} child{}', (a, _, k) => `${adults(a)}, ${kids(k)}`], ['{} child{}', (n) => kids(n)],
    ['Pretend shop: no money changes hands.', 'Tienda de mentira: no se cobra nada.'], ['Paying with {}', 'Pagando con {}'], ['Pull your ticket down to tear it off', 'Jala tu boleto hacia abajo para arrancarlo'],
    ['Welcome aboard. For a whole day.', 'Te damos la bienvenida a bordo. Por un día entero.'], ['Welcome aboard. For a whole month.', 'Te damos la bienvenida a bordo. Por un mes entero.'],
    ['Welcome aboard. For a whole year.', 'Te damos la bienvenida a bordo. Por un año entero.'], ['Welcome aboard. For a whole season.', 'Te damos la bienvenida a bordo. Por toda la temporada.'],
    ['Your ticket', 'Tu boleto'], ['Remove', 'Quitar'], ['{} pass{}', (n) => `${n} ${pl(n, 'pase', 'pases')}`],
    // ---------- Wave Ride ----------
    ['Demo', 'Demo'], ['Demo · {}× speed', 'Demo · velocidad {}×'], ['Demo journey', 'Viaje de demostración'], ['Following your journey', 'Siguiendo tu viaje'], ['On board', 'A bordo'], ['checked in', 'dentro'], ['Your Wave Ride check-in', 'Tu entrada en Wave Ride'],
    ['Arrived at {}', 'Llegaste a {}'], ['swipe out', 'desliza para salir'], ['Check out when you leave the station. Wave charges the best fare for the trip.', 'Desliza para salir cuando dejes la estación. Wave cobra la mejor tarifa por el viaje.'],
    ["Best fare: we priced each line you rode and checked your passes and today's caps.", 'Mejor tarifa: calculamos el precio de cada línea y revisamos tus pases y los topes de hoy.'],
    // ---------- door to door: places, addresses, ways to and from the station (door.js), sharing ----------
    ['Station, place or address', 'Estación, lugar o dirección'], ['Search street addresses', 'Buscar direcciones'], ['Looking up addresses…', 'Buscando direcciones…'], ['Nothing by that name', 'Nada con ese nombre'],
    ["Addresses can't be looked up right now. Try a station or a place.", 'Ahora no se pueden buscar direcciones. Prueba con una estación o un lugar.'],
    ['My location', 'Mi ubicación'], ['Finding you…', 'Buscándote…'], ['Home', 'Casa'], ['Work', 'Trabajo'], ['Not set', 'Sin definir'], ['Add', 'Agregar'],
    ['Walk', 'A pie'], ['Bike', 'Bici'], ['Scooter', 'Patineta'], ['Bus', 'Autobús'], ['Drop-off', 'Te llevan'], ['Pick-up', 'Te recogen'],
    ['{} {} min', '{} {} min'], ['Take the bus', 'Toma el autobús'], ['Take a scooter', 'Toma una patineta'],
    ['To and from the station', 'Hacia y desde la estación'], ['To the first station', 'Hasta la primera estación'], ['From the last station', 'Desde la última estación'],
    ['Longest walk', 'Caminata máxima'], ['Shorter', 'Más corta'], ['Longer', 'Más larga'], ['Ways to the station', 'Cómo llegar a la estación'],
    ['Checking the real streets and buses…', 'Revisando calles y autobuses reales…'], ["What's around", 'Qué hay cerca'], ['walking', 'a pie'], ['{} min on foot', '{} min a pie'], ['{} min on foot in all', '{} min a pie en total'],
    ['You can walk it: {} min', 'Puedes ir a pie: {} min'], ['{} all the way', '{} en total'], ["A real city bus. Its fare isn't part of this ticket.", 'Un autobús urbano real. Su tarifa no está incluida en este boleto.'],
    ['No station within reach the way you like to travel. Choose more ways above.', 'No hay ninguna estación a tu alcance con esas opciones. Elige más opciones arriba.'],
    ['No station within reach the way you like to travel. Choose more ways under the plus.', 'No hay ninguna estación a tu alcance con esas opciones. Elige más en el signo +.'],
    ['Cycle · {} min', 'En bici · {} min'], ['Ride a scooter · {} min', 'En patineta · {} min'], ['Take the bus · {} min', 'Toma el autobús · {} min'], ['Walk · {} min', 'Camina · {} min'], ['Get dropped off · {} min', 'Te llevan · {} min'], ['Get picked up · {} min', 'Te recogen · {} min'],
    ['Trains to', 'Trenes a'], ['Trains from', 'Trenes desde'], ['the closest station', 'la estación más cercana'],
    ["You're too far from a SolTrans station. Type an address instead.", 'Estás muy lejos de una estación de SolTrans. Escribe una dirección.'], ["Your browser doesn't share your location with this page. Type an address instead.", 'Tu navegador no comparte tu ubicación con esta página. Escribe una dirección.'], ["Your location isn't available right now. Type an address instead.", 'Tu ubicación no está disponible ahora. Escribe una dirección.'],
    ['about {}', 'unos {}'], ['{} min walk from', '{} min a pie desde'], ['{} from', '{} desde'], ['to', 'hacia'],
    ['Set off', 'Sal'], ['Set off in', 'Sal en'], ['Set off at', 'Sal a las'], ['Places, streets and addresses: ©', 'Lugares, calles y direcciones: ©'], ['contributors and Overture Maps Foundation. Buses: Transitous.', 'colaboradores y Overture Maps Foundation. Autobuses: Transitous.'],
    ['Share', 'Compartir'], ['Share this connection', 'Compartir esta conexión'], ['Link copied', 'Enlace copiado'], ['Not available', 'No disponible'], ['Link copied. Paste it in a message.', 'Enlace copiado. Pégalo en un mensaje.'], ["Sharing isn't available here.", 'Aquí no se puede compartir.'],
    ["That link doesn't work any more.", 'Ese enlace ya no funciona.'], ["That train doesn't run any more. These are the ones around that time.", 'Ese tren ya no circula. Estos son los de esa hora.'],
    ['Someone wants to meet you on this train.', 'Alguien quiere verte en este tren.'], ['Getting on somewhere else? See Earlier stops and Later stops.', '¿Subes en otra estación? Mira las paradas anteriores y siguientes.'],
  ];
  // the same English word means something else in Wave than on the website, or has less room there
  if (WAVE) T.push(['From', 'Desde'], ['To', 'A'], ['At', 'En'], ['Coming up', 'Próximos'], ['Arrive by', 'Llegar a las'], ['Get off', 'Bájate'], ['Saved', 'Guardada']);

  const norm = s => s.replace(/\s+/g, ' ').trim();
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const exact = new Map(), pats = [];
  for (const [en, es] of T) {
    if (!en.includes('{}')) { exact.set(norm(en), es); continue; }
    // a {} right after a letter is a plural ending ("line{}" = line/lines): at most three letters ("children")
    const parts = en.replace(/\s+/g, ' ').split('{}');
    const re = parts.map(esc).reduce((acc, p, i) => acc + (/[A-Za-z]$/.test(parts[i - 1]) ? '([a-z]{0,3})' : '(.*?)') + p);
    pats.push([new RegExp(`^${re}$`), es, parts.join('').length]);
  }
  pats.sort((a, b) => b[2] - a[2]); // longest (most specific) sentences first
  const fill = (es, parts) => {
    parts = parts.map(p => exact.get(norm(p)) ?? p); // the changing parts can be text with a translation too
    if (typeof es === 'function') return es(...parts);
    let i = 0;
    return es.replace(/\{(\d*)\}/g, (_, d) => parts[d === '' ? i++ : +d] ?? '');
  };
  const memo = new Map(), OUT = new Set(), MISSING = window.ES_MISSING = new Set();
  function tr(s) {
    const n = norm(s);
    if (!/[A-Za-z]{2}/.test(n) || OUT.has(n)) return null;
    let r = memo.get(n);
    if (r === undefined) {
      r = exact.get(n) ?? null;
      const pattern = whole => { for (const [re, es] of pats) { const m = n.match(re); if (m && (whole || !m.slice(1).some(x => /(^|\s)·(\s|$)/.test(x)))) return fill(es, m.slice(1)); } return null; };
      if (r === null) r = pattern(false); // a changing part with a · in it is really several parts: "47 min · 1 change"
      if (r === null) { const m = n.match(/^(· )?(.+?)( ·)?$/); if (m[1] || m[3]) { const x = tr(m[2]); if (x) r = (m[1] || '') + x + (m[3] || ''); } }
      if (r === null && n.includes(' · ')) { // "Stadler · Light rail", "Metro · The Grid · C": each part on its own
        const parts = n.split(' · '), out = parts.map(p => tr(p) ?? p);
        if (out.some((p, i) => p !== parts[i])) r = out.join(' · ');
      }
      if (r === null) r = pattern(true);
      memo.set(n, r);
      if (r === null) MISSING.add(n); else OUT.add(norm(r));
    }
    return r === null ? null : s.match(/^\s*/)[0] + r + s.match(/\s*$/)[0];
  }

  window.ES_TR = tr; // for checking translations from the console

  // ---------- applying it to the page ----------
  const SKIP = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'CODE', 'svg']);
  const ATTRS = ['placeholder', 'title', 'aria-label'];
  const done = new WeakMap(); // text node -> the Spanish we put in (so our own change isn't translated again)
  const skipped = el => !el || SKIP.has(el.nodeName) || (el.closest && el.closest('[translate="no"], [data-no-tr], svg text.dg-name'));
  function textNode(t) {
    if (done.get(t) === t.data || skipped(t.parentElement)) return;
    const r = tr(t.data);
    if (r !== null && r !== t.data) { t.data = r; done.set(t, r); }
  }
  function element(el) {
    if (skipped(el)) return;
    for (const a of ATTRS) { const v = el.getAttribute(a); if (v) { const r = tr(v); if (r !== null && r !== v) el.setAttribute(a, r); } }
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      if (n.nodeType === 3) textNode(n);
      else if (!skipped(n)) for (const a of ATTRS) { const v = n.getAttribute(a); if (v) { const r = tr(v); if (r !== null && r !== v) n.setAttribute(a, r); } }
    }
  }
  new MutationObserver(list => {
    for (const m of list) {
      if (m.type === 'characterData') textNode(m.target);
      else if (m.type === 'attributes') { const v = m.target.getAttribute(m.attributeName); const r = v && tr(v); if (r && r !== v && !skipped(m.target)) m.target.setAttribute(m.attributeName, r); }
      else m.addedNodes.forEach(n => n.nodeType === 3 ? textNode(n) : n.nodeType === 1 && element(n));
    }
  }).observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  document.addEventListener('DOMContentLoaded', () => element(document.body));
})();
