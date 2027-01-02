// Developers & open data (#developers): the GTFS Schedule feed (built by tools/gtfs.mjs on every deploy) and three
// GTFS Realtime feeds (vehicle positions, trip updates, service alerts). The site has no server, so the realtime
// feeds are computed here in the browser from the same timetable the live map uses, in GTFS-RT's JSON form.
// IDs match tools/gtfs.mjs: route_id = line code with spaces as dashes, trip_id = route_id-direction,
// stop_id = S<station>-<platform>. Uses LINES, PLANNER, sched, liveTrains, serviceStatus, stName from the other scripts.

const GTFS_ZIP = 'gtfs/soltrans-gtfs.zip';
const gtfsRoute = L => L.code.replace(/\s+/g, '-');
const gtfsTime = s => [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map(n => String(n).padStart(2, '0')).join(':');
const gtfsDate = d => `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;

// ---------- GTFS Realtime, as JSON (the protobuf FeedMessage's field names) ----------
function realtimeFeed(kind, now = new Date()) {
  const secs = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
  const ts = Math.floor(now / 1000), header = { gtfs_realtime_version: '2.0', incrementality: 'FULL_DATASET', timestamp: ts };
  const tripOf = tr => {
    const L = LINES[tr.line];
    return { trip_id: `${gtfsRoute(L)}-${tr.dir}`, route_id: gtfsRoute(L), direction_id: tr.dir,
      start_time: gtfsTime(tr.t0 - tr.delay), start_date: gtfsDate(now), schedule_relationship: 'SCHEDULED' };
  };
  const stopId = (tr, j) => { const s = LINES[tr.line].dirs[tr.dir][j]; return `S${s.k}-${s.pl}`; };
  if (kind === 'vehicles') {
    return { header, entity: liveTrains(secs).map(tr => {
      const next = tr.at ? tr.j : tr.j + 1;
      return { id: `v-${tr.key}`, vehicle: { trip: tripOf(tr), vehicle: { id: tr.key, label: `${LINES[tr.line].badge} ${tr.i + 1}` },
        position: { latitude: +tr.pos[0].toFixed(6), longitude: +tr.pos[1].toFixed(6) },
        current_stop_sequence: next + 1, stop_id: stopId(tr, next), current_status: tr.at ? 'STOPPED_AT' : 'IN_TRANSIT_TO', timestamp: ts } };
    }) };
  }
  if (kind === 'trips') {
    // late trains only: a frequency-based trip with no update runs to its timetable
    return { header, entity: liveTrains(secs).filter(tr => tr.delay > 0).map(tr => {
      const d = LINES[tr.line].dirs[tr.dir];
      return { id: `t-${tr.key}`, trip_update: { trip: tripOf(tr), timestamp: ts, delay: tr.delay,
        stop_time_update: d.slice(tr.j + 1).map((s, n) => ({ stop_sequence: tr.j + n + 2, stop_id: `S${s.k}-${s.pl}`,
          arrival: { delay: tr.delay }, departure: { delay: tr.delay } })) } };
    }) };
  }
  // service alerts: today's disruptions and planned works from the service updates page
  const day0 = new Date(now); day0.setHours(0, 0, 0, 0);
  const EFFECT = { minor: ['UNKNOWN_CAUSE', 'SIGNIFICANT_DELAYS'], works: ['MAINTENANCE', 'MODIFIED_SERVICE'], severe: ['TECHNICAL_PROBLEM', 'REDUCED_SERVICE'] };
  const text = s => ({ translation: [{ text: s, language: 'en' }] });
  // lifts out of service, as accessibility alerts on their station (from #access)
  const lifts = typeof Access === 'undefined' ? [] : [...Access.outages(isoOf(now)).values()].map(o => {
    const from = new Date(o.since + 'T05:00:00'), until = new Date(o.until + 'T05:00:00');
    return { id: `lift-${o.lift.id}`, alert: {
      active_period: [{ start: Math.floor(from / 1000), end: Math.floor(until / 1000) }],
      informed_entity: [{ stop_id: `S${o.lift.k}` }],
      cause: /maintenance|inspection/i.test(o.why) ? 'MAINTENANCE' : 'TECHNICAL_PROBLEM', effect: 'ACCESSIBILITY_ISSUE',
      header_text: text(`${stName(o.lift.k)}: lift ${o.lift.letter} out of service`),
      description_text: text(`Lift ${o.lift.letter} (${o.lift.name}): ${o.why}. ${Access.status(o.lift.k, isoOf(now)).level === 'full' ? 'The station is still step-free by the other lift.' : 'There is no step-free access to some platforms until it is back. Staff can book a free accessible taxi.'}`),
      url: text(`${location.origin}${location.pathname}#station=${o.lift.k}`) } };
  });
  return { header, entity: [...lifts, ...[...serviceStatus().issues].map(([i, x]) => ({ id: `a-${gtfsRoute(LINES[i])}`, alert: {
    active_period: [{ start: Math.floor(day0 / 1000), end: Math.floor(day0 / 1000) + 86400 }],
    informed_entity: [{ agency_id: FARES.opOf(LINES[i]), route_id: gtfsRoute(LINES[i]) }],
    cause: EFFECT[x.level][0], effect: EFFECT[x.level][1],
    header_text: text(`${LINES[i].badge} ${LINES[i].title}: ${x.level === 'works' ? 'planned works' : x.level === 'severe' ? 'reduced service' : 'delays'}`),
    description_text: text(x.msg), url: text(`${location.origin}${location.pathname}#updates`) } }))] };
}

// ---------- the page ----------
let DEV_TIMER = null, DEV_RT = 'vehicles';
function renderDevelopers() {
  clearInterval(DEV_TIMER);
  const routes = LINES.length, ops = new Set(LINES.map(L => FARES.opOf(L))).size;
  const stations = new Set(LINES.flatMap(L => L.stops.map(s => s[0]))).size;
  const platforms = new Set(LINES.flatMap(L => L.stops.map(s => `${s[0]}-${s[3]}`))).size;
  const base = `${location.origin}${location.pathname.replace(/[^/]*$/, '')}`;
  const files = [
    ['agency.txt', `${ops} operators: TLA, Alta, TSD, TPS, TSF, TSC and the mountain lines`],
    ['stops.txt', `${stations} stations (location_type 1), each with a stop per platform used (${platforms}), with platform_code. Platform positions are approximate: 4 m apart around the station. wheelchair_boarding on every station and platform`],
    ['levels.txt, pathways.txt', 'How you get from the street to each platform: entrances, concourses, lifts (pathway_mode 5), ramps and stairs. Trip planners use them for step-free routes'],
    ['routes.txt', `${routes} lines with their colours, operator and a link to the line's page`],
    ['trips.txt, frequencies.txt', 'One trip pattern per line direction, running every N minutes from the first to the last train (exact_times = 1: a fixed timetable)'],
    ['stop_times.txt', 'Run and dwell times between stops, from the game'],
    ['shapes.txt', 'The track each direction follows'],
    ['transfers.txt', `Minimum change times: ${sched().change / 60} min within a station, longer for a walk to a same-named station next door`],
    ['calendar.txt, feed_info.txt', 'Daily service for a year from the build date; the feed version and who publishes it'],
  ];
  setMain(`<div class="page-head"><h1>Developers &amp; open data</h1>
      <p>The SolTrans timetable, free to use in your own apps, in the formats every trip planner reads.</p></div>
    <div class="dev">
      <section class="card dev-card">
        <div class="dev-k">GTFS Schedule</div>
        <h2>The whole network in one file</h2>
        <p>Every line, station, platform, timetable and track shape, as a <a href="https://gtfs.org/schedule/reference/" target="_blank" rel="noopener">GTFS</a> feed:
          the format Google Maps, Apple Maps, Transit and OpenTripPlanner use. It's rebuilt from the network whenever it changes,
          and every build is checked with the <a href="https://github.com/MobilityData/gtfs-validator" target="_blank" rel="noopener">MobilityData validator</a> before it's published.</p>
        <div class="dev-stats">
          <div><b>${routes}</b><span>lines</span></div><div><b>${stations}</b><span>stations</span></div>
          <div><b>${platforms}</b><span>platforms</span></div><div><b>${ops}</b><span>operators</span></div>
        </div>
        <div class="plan-btns"><a class="btn-link primary" href="${GTFS_ZIP}" download>Download soltrans-gtfs.zip</a>
          <button data-dev-copy="${esc(base + GTFS_ZIP)}">Copy feed URL</button></div>
        <p class="dev-small">Network as of ${esc(DATA.saved)} · save <code>${esc(DATA.sha)}</code> · times in Pacific time (America/Los_Angeles), also for the Utah lines.</p>
        ${window.SOLTRANS_VERSION ? `<p class="dev-small">Site version <b>${esc(SOLTRANS_VERSION.version)}</b> · build <code>${esc(SOLTRANS_VERSION.build)}</code> · ${esc(SOLTRANS_VERSION.date)}</p>` : ''}
        <table class="dev-files"><thead><tr><th>File</th><th>What's in it</th></tr></thead>
          <tbody>${files.map(([f, d]) => `<tr><td><code>${f}</code></td><td>${d}</td></tr>`).join('')}</tbody></table>
        <p class="dev-small"><b>Not included yet:</b> fares. SolTrans fares are a base price plus a price per km, set per line, which GTFS-Fares v1 can't express.
          Until the feed carries GTFS-Fares v2, the <a href="#fares">fares page</a> has the rules.</p>
      </section>

      <section class="card dev-card">
        <div class="dev-k">GTFS Realtime</div>
        <h2>Where every train is, right now</h2>
        <p>Three realtime feeds, in GTFS Realtime 2.0. This site has no server, so they're computed in your browser from the timetable,
          the same way the live maps are. A hosted endpoint would serve exactly this as protobuf. The IDs match the GTFS feed above.</p>
        <div class="seg dev-rt">
          <button data-dev-rt="vehicles">Vehicle positions</button><button data-dev-rt="trips">Trip updates</button><button data-dev-rt="alerts">Service alerts</button>
        </div>
        <div class="dev-rt-meta" id="devRtMeta"></div>
        <pre class="dev-json" id="devRt" tabindex="0" aria-label="Realtime feed preview"></pre>
        <div class="plan-btns"><button data-dev-dl>Download as JSON</button></div>
      </section>

      <section class="card dev-card">
        <div class="dev-k">Licence</div>
        <h2>Use it, credit SolTrans</h2>
        <p>The feeds are published under <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>:
          use them for anything, including commercial apps, as long as you credit "SolTrans". SolTrans is a fictional network built in
          NIMBY Rails, so please don't use the feed to plan a real trip.</p>
        <p class="dev-small">Check a copy yourself: <code>java -jar gtfs-validator-cli.jar -i soltrans-gtfs.zip -o report</code></p>
      </section>
    </div>`);
  showRealtime();
  DEV_TIMER = setInterval(() => { if (state.view !== 'developers' || !document.getElementById('devRt')) return clearInterval(DEV_TIMER); showRealtime(); }, 15000);
}

function showRealtime() {
  const pre = document.getElementById('devRt');
  if (!pre) return;
  document.querySelectorAll('[data-dev-rt]').forEach(b => { b.classList.toggle('on', b.dataset.devRt === DEV_RT); b.setAttribute('aria-pressed', b.dataset.devRt === DEV_RT); });
  const feed = realtimeFeed(DEV_RT), n = feed.entity.length, SHOW = 3;
  const shown = { header: feed.header, entity: feed.entity.slice(0, SHOW) };
  pre.textContent = JSON.stringify(shown, null, 2).replace(/\n  \]\n\}$/, n > SHOW ? `\n    // … and ${n - SHOW} more\n  ]\n}` : '\n  ]\n}');
  const what = { vehicles: 'trains running', trips: 'late trains', alerts: 'alerts' }[DEV_RT];
  document.getElementById('devRtMeta').textContent = `${n} ${what} · updated ${new Date(feed.header.timestamp * 1000).toLocaleTimeString()} · refreshes every 15 s`;
}

document.addEventListener('click', e => {
  const t = e.target.closest && e.target.closest('[data-dev-rt], [data-dev-dl], [data-dev-copy]');
  if (!t) return;
  if (t.dataset.devRt) { DEV_RT = t.dataset.devRt; showRealtime(); return; }
  if (t.hasAttribute('data-dev-dl')) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(realtimeFeed(DEV_RT), null, 2)], { type: 'application/json' }));
    a.download = `soltrans-${DEV_RT}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    return;
  }
  if (t.dataset.devCopy && navigator.clipboard) navigator.clipboard.writeText(t.dataset.devCopy).then(() => { t.textContent = 'Copied'; setTimeout(() => { t.textContent = 'Copy feed URL'; }, 1500); });
});
