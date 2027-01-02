// Step-free access: which stations and platforms you can reach without steps, their lifts, which lifts are out
// of service today, and the pages that show it (station page card, #access, the lifts card on #updates).
// The exceptions are in data/access.js; everything else is step-free (see the note there).
// Uses ST, AT, LINES, stName, placeKeys, hav, seeded, todayISO, esc, clock from the other scripts.
//
// Lifts aren't in the game either. A station gets them by its shape:
//   underground or elevated (the Grid, Crossrail, BART, the Market St subway, and any station with 6+ platforms):
//     lifts from the street to the concourse, and one per pair of platforms (two each at the big stations)
//   at street level with 1–2 platforms: ramps, no lifts
//   at street level with more: a footbridge with a lift to each pair of platforms
// When a lift is out and there's no second one, its platforms aren't step-free that day.
const Access = (() => {
  const DATA_ = window.SOLTRANS_ACCESS || { stations: {} };
  const EX = DATA_.stations;
  let INFO = null, ALL_LIFTS = null;

  const exception = k => EX[ST[k][0]] || EX[stName(k)] || null;
  const pairLabel = ps => ps.length === 1 ? `Platform ${ps[0]}` : `Platforms ${ps[0]}–${ps[ps.length - 1]}`;

  function build() {
    if (INFO) return INFO;
    INFO = {}; ALL_LIFTS = [];
    const used = {};
    LINES.forEach(L => L.dirs.forEach(d => d.forEach(s => (used[s.k] ||= new Set()).add(+s.pl || 1))));
    for (const k of Object.keys(AT)) {
      const ex = exception(k) || {};
      const pls = [...(used[k] || [1])].sort((a, b) => a - b);
      const P = Math.max(ST[k][3] || 0, ...pls);
      const lines = [...AT[k]].map(i => LINES[i]);
      const muni = lines.filter(L => /^MUNI/.test(L.code)).length;
      const deep = ex.step === 'partial' || P >= 6 || muni >= 4 ||
        lines.some(L => ['grid', 'cr'].includes(L.group.id) || /^BART/.test(L.code));
      const step = ex.step || 'full';
      const platforms = Object.fromEntries(pls.map(pl => [pl, step === 'none' ? false : step === 'partial' ? !!(ex.platforms || {})[pl] : true]));
      // lifts
      const lifts = [];
      const add = (name, serves) => { const L = { id: `${k}-${lifts.length + 1}`, k, name, serves }; lifts.push(L); ALL_LIFTS.push(L); };
      if (step !== 'none') {
        const twin = P >= 6 ? 2 : 1;
        const groups = [];
        const sf = pls.filter(pl => platforms[pl]);
        if (step === 'partial') sf.forEach(pl => groups.push([pl]));
        else for (let i = 0; i < sf.length; i += 2) groups.push(sf.slice(i, i + 2));
        if (deep) {
          for (let n = 0; n < twin; n++) add(`Street ↔ ${step === 'partial' ? 'mezzanine' : 'concourse'}${twin > 1 ? ` (${n ? 'east' : 'west'})` : ''}`, 'all');
          for (const g of groups) for (let n = 0; n < twin; n++) add(`${step === 'partial' ? 'Mezzanine' : 'Concourse'} ↔ ${pairLabel(g)}`, g);
        } else if (P > 2) {
          for (const g of groups) add(`Footbridge ↔ ${pairLabel(g)}`, g);
        }
      }
      lifts.forEach((L, n) => L.letter = String.fromCharCode(65 + n));
      const name = stName(k);
      INFO[k] = {
        k, step, platforms, lifts, deep, ex: exception(k),
        board: ex.board || 'level',
        ramps: step !== 'none' && !lifts.length,
        staffed: P >= 4 || ex.board === 'ramp' || lines.length >= 3,
        toilets: P >= 6,
        name,
      };
    }
    return INFO;
  }
  const info = k => build()[k];

  // ---------- lift outages (fictional, the same all day; an outage lasts a few days, like real ones) ----------
  const addDays = (iso, n) => { const d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
  const REASONS = [
    { why: 'Planned maintenance', days: [1, 3] },
    { why: 'Being repaired. An engineer is on site', days: [1, 1] },
    { why: 'Out of service while a part is on order', days: [4, 9] },
    { why: 'Yearly safety inspection', days: [1, 1] },
    { why: 'Door fault. Being repaired', days: [1, 2] },
  ];
  const OUT_CACHE = new Map();
  function outages(day = todayISO()) {
    if (OUT_CACHE.has(day)) return OUT_CACHE.get(day);
    build();
    const out = new Map();
    for (let back = 9; back >= 0; back--) {
      const start = addDays(day, -back), rnd = seeded('lifts-' + start);
      const n = 1 + Math.floor(rnd() * 2);
      for (let i = 0; i < n; i++) {
        const lift = ALL_LIFTS[Math.floor(rnd() * ALL_LIFTS.length)];
        const r = REASONS[Math.floor(rnd() * REASONS.length)];
        const days = r.days[0] + Math.floor(rnd() * (r.days[1] - r.days[0] + 1));
        const until = addDays(start, days); // back in service that morning
        if (until > day && !out.has(lift.id)) out.set(lift.id, { lift, since: start, until, why: r.why });
      }
    }
    OUT_CACHE.set(day, out);
    return out;
  }

  // ---------- can you get on or off here without steps? ----------
  // today: outages count (pass a day, or null for the permanent picture)
  function platformOK(k, pl, day = todayISO()) {
    const I = info(k);
    if (!I) return true;
    pl = +pl || 1;
    if (!I.platforms[pl]) return false;
    if (!day || !I.lifts.length) return true;
    const out = outages(day);
    const works = L => !out.has(L.id);
    const street = I.lifts.filter(L => L.serves === 'all'), mine = I.lifts.filter(L => L.serves !== 'all' && L.serves.includes(pl));
    return (!street.length || street.some(works)) && (!mine.length || mine.some(works));
  }
  // a test the planner calls for every stop it boards or leaves at (station key, platform)
  function tester(day = todayISO()) {
    const memo = new Map();
    return (k, pl) => { const id = k + '|' + pl; if (!memo.has(id)) memo.set(id, platformOK(String(k), pl, day)); return memo.get(id); };
  }
  // the whole place: 'full' (every platform, today), 'partial', 'none'; plus whether a lift outage made it so
  function status(k, day = todayISO()) {
    const keys = placeKeys(k);
    let ok = 0, all = 0, perm = 0;
    for (const x of keys) for (const pl of Object.keys(info(x).platforms)) { all++; if (platformOK(x, pl, day)) ok++; if (platformOK(x, pl, null)) perm++; }
    const level = ok === all ? 'full' : ok ? 'partial' : 'none';
    return { level, liftOut: ok < perm, ramp: keys.some(x => info(x).board === 'ramp') };
  }
  // step-free stations close by, for "use this one instead"
  function alternatives(k, day = todayISO()) {
    const ex = info(k).ex;
    const byName = n => Object.keys(AT).find(x => stName(x) === n);
    let alts = ex && ex.alt ? ex.alt.map(byName).filter(x => x !== undefined) : [];
    if (!alts.length) {
      const mine = new Set(placeKeys(k).flatMap(x => [...AT[x]]));
      alts = Object.keys(AT).filter(x => !placeKeys(k).includes(x) && [...AT[x]].some(i => mine.has(i)))
        .sort((a, b) => hav(a, k) - hav(b, k)).slice(0, 6);
    }
    return alts.filter(x => status(x, day).level === 'full').slice(0, 2);
  }

  // ---------- pieces of pages ----------
  const ICON = '<svg class="acc-ic" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="4" r="1.8"/><path d="M10 8v6h6l3 6"/><path d="M10 11H7"/><path d="M8.5 13.5a5 5 0 1 0 6.8 6.3"/></svg>';
  const LABEL = { full: 'Step-free', partial: 'Partly step-free', none: 'No step-free access' };
  function pill(k, day) {
    const s = status(k, day);
    const text = s.liftOut ? (s.level === 'none' ? 'Lift out of service' : `${LABEL[s.level]} today`) : LABEL[s.level];
    return `<span class="acc-pill ${s.level}${s.liftOut ? ' out' : ''}" title="${esc(text)}">${ICON}${esc(text)}</span>`;
  }
  // the lines and directions that use a platform, for "Platform 2 (to Embarcadero)"
  function platUse(k, pl) {
    const ends = new Set();
    LINES.forEach(L => L.dirs.forEach(d => d.forEach((s, j) => { if (s.k === k && (+s.pl || 1) === +pl && j < d.length - 1) ends.add(stName(d[d.length - 1].k)); })));
    return [...ends].slice(0, 2).join(', ');
  }
  const fmtDay = iso => new Date(iso + 'T12:00:00').toLocaleDateString(window.SOLTRANS_LANG || 'en-US', { weekday: 'short', month: 'short', day: 'numeric' });

  function cardHTML(k) {
    const keys = placeKeys(k), day = todayISO(), out = outages(day);
    const s = status(k, day);
    const I = keys.map(info);
    const ex = I.map(x => x.ex).find(Boolean);
    const lifts = I.flatMap(x => x.lifts);
    const many = keys.length > 1;
    const lines = [];
    // street to platform
    if (s.level === 'full' && !s.liftOut) lines.push(['ok', 'Step-free from the street to every platform', lifts.length ? `by lift` : 'by ramps, no steps anywhere']);
    else if (ex && ex.step === 'none') lines.push(['no', 'No step-free access: stairs only', '']);
    else if (ex && ex.step === 'partial') {
      for (const x of I) for (const [pl, ok] of Object.entries(x.platforms)) lines.push([ok ? 'ok' : 'no', `Platform ${pl}${platUse(x.k, pl) ? ` (to ${esc(platUse(x.k, pl))})` : ''}`, ok ? 'step-free by lift' : 'stairs only']);
    } else lines.push(['ok', 'Step-free from the street to every platform', 'when the lifts are working']);
    // platform to train
    lines.push(s.ramp ? ['ramp', 'Staff ramp to board the train', 'the platform is lower than the train. Staff meet every train with a ramp, no booking needed']
      : ['ok', 'Level boarding', 'the platform is at the height of the train floor']);
    const row = ([c, a, b]) => `<li class="acc-${c}"><b>${a}</b>${b ? ` <span>· ${b}</span>` : ''}</li>`;
    const liftRows = lifts.map(L => {
      const o = out.get(L.id);
      return `<li class="${o ? 'down' : 'up'}"><span class="lift-l">${L.letter}</span><span class="lift-n">${many ? esc(stName(L.k)) + ' · ' : ''}${esc(L.name)}</span>
        <span class="lift-s">${o ? `Out of service · back ${esc(fmtDay(o.until))}` : 'Working'}</span></li>`;
    }).join('');
    const downHere = lifts.filter(L => out.has(L.id));
    const alts = s.level !== 'full' ? alternatives(k, day) : [];
    return `<div class="card acc-card" id="st-access"><h3>${ICON}Accessibility <small>step-free access and help</small></h3>
      <div class="acc-body">
        <div class="acc-status">${pill(k, day)}</div>
        <ul class="acc-list">${lines.map(row).join('')}</ul>
        ${downHere.length ? `<div class="acc-alert"><b>Lift out of service.</b> ${downHere.map(L => `Lift ${L.letter} (${esc(L.name)}): ${esc(out.get(L.id).why.toLowerCase())}. Expected back ${esc(fmtDay(out.get(L.id).until))}.`).join(' ')}
          ${s.level !== 'full' ? ' Staff will book you a free accessible taxi to the nearest step-free station.' : ' The other lift is working, so the station stays step-free.'}</div>` : ''}
        ${ex && ex.why ? `<p class="acc-why">${esc(ex.why)}</p>` : ''}
        ${ex && ex.plan ? `<p class="acc-plan"><b>What's planned:</b> ${esc(ex.plan)}</p>` : ''}
        ${alts.length ? `<p class="acc-alt">Nearest step-free: ${alts.map(x => `<a href="#station=${x}">${esc(stName(x))}</a>`).join(' or ')}</p>` : ''}
        ${lifts.length ? `<h4>Lifts</h4><ul class="lifts">${liftRows}</ul>` : ''}
        <h4>At this station</h4>
        <ul class="acc-fac">
          <li>${I.some(x => x.staffed) ? 'Staffed from the first train to the last' : 'Help point on every platform, answered 24/7'}</li>
          <li>Tactile paving on every platform edge</li>
          <li>Hearing loop at ${I.some(x => x.staffed) ? 'the ticket office and ' : ''}help points</li>
          <li>Audio and visual announcements</li>
          ${I.some(x => x.toilets) ? '<li>Accessible toilets (with a changing bench) on the concourse</li>' : ''}
          <li>Wheelchair spaces in every train, next to the doors with the ${ICON} sign</li>
        </ul>
        <p class="acc-more"><a href="#access">How to get help on SolTrans</a></p>
      </div></div>`;
  }

  // the lifts card on the service updates page
  function liftsCardHTML() {
    const out = [...outages().values()].sort((a, b) => stName(a.lift.k).localeCompare(stName(b.lift.k)));
    if (!out.length) return `<div class="card acc-lifts"><h3>${ICON}Lifts <small>all working</small></h3><p class="acc-pad">Every lift on the network is working.</p></div>`;
    return `<div class="card acc-lifts"><h3>${ICON}Lifts out of service <small>${out.length} of ${(build(), ALL_LIFTS.length).toLocaleString()}</small></h3>
      <ul class="lift-out">${out.map(o => { const s = status(o.lift.k); return `<li><a href="#station=${o.lift.k}">${esc(stName(o.lift.k))}</a>
        <span>Lift ${o.lift.letter} · ${esc(o.lift.name)}</span><span class="muted">${esc(o.why)} · back ${esc(fmtDay(o.until))}</span>
        ${s.level === 'full' ? '<span class="acc-pill full">Still step-free</span>' : `<span class="acc-pill ${s.level} out">${s.level === 'none' ? 'Not step-free today' : 'Partly step-free today'}</span>`}</li>`; }).join('')}</ul></div>`;
  }

  function stats() {
    const I = Object.values(build());
    const places = new Map();
    for (const x of I) { const id = placeKeys(x.k).sort()[0]; if (!places.has(id)) places.set(id, x.k); }
    const st = [...places.values()].map(k => ({ k, s: status(k, null) }));
    return { places: st.length, full: st.filter(x => x.s.level === 'full').length, lifts: ALL_LIFTS.length,
      level: st.filter(x => !x.s.ramp).length, notFull: st.filter(x => x.s.level !== 'full'), ramp: st.filter(x => x.s.ramp) };
  }

  function pageHTML() {
    const S = stats();
    const pct = n => (Math.floor(n / S.places * 1000) / 10).toFixed(1);
    const station = ({ k, s }) => { const ex = info(k).ex || {}; return `<div class="acc-st"><div class="acc-st-h"><a href="#station=${k}">${esc(stName(k))}</a>${pill(k, null)}</div>
      ${ex.why ? `<p>${esc(ex.why)}</p>` : ''}${ex.plan ? `<p class="acc-plan"><b>What's planned:</b> ${esc(ex.plan)}</p>` : ''}</div>`; };
    return `<div class="page-head"><h1>Accessibility</h1><p>Getting around SolTrans without steps: which stations are step-free, which lifts are working, and how to get help.</p></div>
      <div class="acc-stats">
        <div><b>${pct(S.full)}%</b><span>of stations step-free from street to train (${S.full.toLocaleString()} of ${S.places.toLocaleString()})</span></div>
        <div><b>${pct(S.level)}%</b><span>with level boarding: no gap, no step into the train</span></div>
        <div><b>${S.lifts.toLocaleString()}</b><span>lifts across the network, ${outages().size} out of service today</span></div>
      </div>
      <div class="cols">
        <div>
          <div class="card"><h3>Plan a step-free journey</h3><div class="acc-pad">
            <p>Tick <b>Step-free only</b> in the journey planner. It only uses platforms you can reach without steps, leaves time for the lifts at each change, and works around today's lift outages.</p>
            <p><a class="btn-link primary" href="#plan">Journey planner</a></p></div></div>
          <div class="card" style="margin-top:24px"><h3>Help when you travel</h3><div class="acc-pad">
            <p><b>Turn up and go.</b> No booking needed. Ask any staff member or press a help point, and someone will help you to the train, put a ramp down if you need one, and call ahead so someone meets you when you get off.</p>
            <p><b>Booking ahead</b> is there if you'd like the peace of mind: call 1-800-SOL-HELP or ask at any ticket office, up to two hours before you travel.</p>
            <p><b>If a lift is out</b> at the station you need, staff will book you a free accessible taxi to the nearest step-free station, or to where you're going if that's closer.</p>
            <p><b>Companions travel free</b> with anyone who has a FreePass or a disability discount card.</p>
            <p><b>Assistance animals</b> are welcome on every train, and so are mobility scooters up to 27 × 47 in.</p></div></div>
        </div>
        <div>
          ${liftsCardHTML()}
          <div class="card" style="margin-top:24px"><h3>Stations that aren't step-free yet <small>${S.notFull.length}</small></h3>
            <div class="acc-pad">${S.notFull.map(station).join('')}</div></div>
          <div class="card" style="margin-top:24px"><h3>Step-free, with a ramp to the train <small>${S.ramp.length}</small></h3>
            <div class="acc-pad"><p class="muted">Step-free to the platform, but the platform is lower than the train floor. Staff meet every train with a ramp.</p>
            ${S.ramp.map(station).join('')}</div></div>
        </div>
      </div>
      <p class="note">Accessibility information updated ${esc(fmtDay(DATA_.updated || todayISO()))}. Lift status updates every morning. The same data is in our open GTFS feed (wheelchair_boarding, pathways) and the service alerts feed.</p>`;
  }

  // note for one stop of a planned journey: how you get on or off there
  function stopNote(k, pl) {
    const I = info(String(k));
    if (!I) return '';
    pl = +pl || 1;
    if (!platformOK(String(k), pl)) return `<span class="acc-note no">${ICON}${I.platforms[pl] ? 'Lift out of service' : 'Stairs only'}</span>`;
    if (I.board === 'ramp') return `<span class="acc-note ramp">${ICON}Staff ramp</span>`;
    return '';
  }

  // the planner's settings for a step-free journey: only step-free platforms, today's lifts, and 2 more minutes
  // at each change (lifts take longer than stairs)
  const STEP_KEY = 'soltrans.stepfree';
  const wanted = () => { try { return localStorage.getItem(STEP_KEY) === '1'; } catch (e) { return false; } };
  const setWanted = on => { try { localStorage.setItem(STEP_KEY, on ? '1' : '0'); } catch (e) {} };
  const sched = (S, day) => ({ ...S, change: S.change + 120, access: tester(day) });
  // why a step-free search found nothing: the start or the end isn't step-free (today)
  function noTripHTML(from, to) {
    const bad = [from, to].filter(k => status(k).level === 'none');
    if (!bad.length) return '';
    const ends = new Set([...placeKeys(from), ...placeKeys(to)]);
    return bad.map(k => { const s = status(k), alts = alternatives(k).filter(x => !ends.has(x));
      return `<p class="acc-why">${ICON}<b>${esc(stName(k))}</b> ${s.liftOut ? 'has a lift out of service today, so it isn\'t step-free' : 'has no step-free access'}.
        ${alts.length ? `The nearest step-free station${alts.length > 1 ? 's are' : ' is'} ${alts.map(x => `<a href="#station=${x}">${esc(stName(x))}</a>`).join(' and ')}.` : ''}
        Staff can book you a free accessible taxi.</p>`; }).join('');
  }

  return { wanted, setWanted, sched, noTripHTML, info, outages, platformOK, tester, status, alternatives, pill, cardHTML, liftsCardHTML, pageHTML, stats, stopNote, ICON,
    lifts: () => (build(), ALL_LIFTS) };
})();
