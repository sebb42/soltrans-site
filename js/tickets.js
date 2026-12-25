// SolTrans ticket shop: a pretend purchase flow for journey tickets and passes, plus the wallet.
// Nothing is charged or sent anywhere; tickets are kept in this browser (localStorage 'soltrans.tickets').
// Uses globals from index.html (LINES, RESULTS, state, stName, badgeHTML, clock, fmtDur, hav, esc, $),
// which exist by the time any of these functions run.

// ---------- sounds (synthesised with Web Audio, no files) ----------
const SFX = (() => {
  let ctx = null;
  const enabled = () => localStorage.getItem('soltrans.sound') !== 'off';
  const ac = () => {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  };
  function tone(f, at, dur, { type = 'sine', gain = 0.12, f2 = null } = {}) {
    if (!enabled()) return;
    const c = ac(), t = c.currentTime + at, o = c.createOscillator(), g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(c.destination);
    o.start(t); o.stop(t + dur + 0.05);
  }
  function noise(at, dur, { gain = 0.1, freq = 2000, q = 1 } = {}) {
    if (!enabled()) return;
    const c = ac(), t = c.currentTime + at;
    const buf = c.createBuffer(1, Math.max(1, Math.floor(c.sampleRate * dur)), c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    src.buffer = buf; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(c.destination);
    src.start(t);
  }
  return {
    enabled,
    toggle() { localStorage.setItem('soltrans.sound', enabled() ? 'off' : 'on'); },
    tick() { tone(1500, 0, 0.035, { type: 'triangle', gain: 0.05 }); },
    pop(up = true) { tone(up ? 520 : 700, 0, 0.09, { gain: 0.12, f2: up ? 880 : 420 }); },
    // rising hum while the pay button is held; returns a stop function
    hold(ms) {
      if (!enabled()) return () => {};
      const c = ac(), t = c.currentTime, o = c.createOscillator(), g = c.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(220, t); o.frequency.exponentialRampToValueAtTime(880, t + ms / 1000);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.06, t + 0.08);
      o.connect(g).connect(c.destination); o.start(t);
      return () => { const n = c.currentTime; g.gain.cancelScheduledValues(n); g.gain.setValueAtTime(g.gain.value, n); g.gain.exponentialRampToValueAtTime(0.0001, n + 0.08); o.stop(n + 0.1); };
    },
    coin() { tone(1976, 0, 0.09, { type: 'square', gain: 0.045 }); tone(2637, 0.08, 0.4, { type: 'square', gain: 0.045 }); },
    chime() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * 0.09, 0.55, { type: 'triangle', gain: 0.11 }));
      [2093, 2637, 3136].forEach((f, i) => tone(f, 0.42 + i * 0.06, 0.4, { gain: 0.025 }));
    },
    // ticket printer: a burst of short filtered-noise clicks
    whirr(sec) { for (let t = 0; t < sec; t += 0.045) noise(t, 0.035, { gain: 0.05, freq: 1400 + Math.random() * 900, q: 4 }); },
    // a ticket torn off along its perforation
    tear() { for (let t = 0; t < 0.24; t += 0.016) noise(t, 0.022, { gain: 0.16, freq: 2400 + t * 9000, q: 1.4 }); },
    stamp() { tone(150, 0, 0.22, { gain: 0.35, f2: 45 }); noise(0, 0.07, { gain: 0.18, freq: 2600, q: 0.7 }); },
  };
})();

// ---------- confetti ----------
function confetti() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cv = document.createElement('canvas');
  cv.className = 'tk-confetti';
  document.body.appendChild(cv);
  const dpr = devicePixelRatio || 1, W = innerWidth, H = innerHeight;
  cv.width = W * dpr; cv.height = H * dpr;
  const g = cv.getContext('2d'); g.scale(dpr, dpr);
  const colors = ['#f7a531', '#f0663a', '#b04c31', '#1A5E8A', '#ffd166', '#6f8f5f'];
  const P = Array.from({ length: 170 }, (_, i) => {
    const left = i % 2 === 0, a = (left ? -60 : -120) * Math.PI / 180 + (Math.random() - 0.5) * 0.9;
    const v = 9 + Math.random() * 9;
    return { x: left ? W * 0.18 : W * 0.82, y: H * 0.62, vx: Math.cos(a) * v, vy: Math.sin(a) * v,
      r: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.35, w: 6 + Math.random() * 6, h: 9 + Math.random() * 8,
      c: colors[i % colors.length], round: Math.random() < 0.25 };
  });
  const t0 = performance.now();
  (function frame(now) {
    const age = now - t0;
    g.clearRect(0, 0, W, H);
    for (const p of P) {
      p.vy += 0.32; p.vx *= 0.985; p.vy *= 0.985; p.x += p.vx; p.y += p.vy; p.r += p.vr;
      g.save(); g.translate(p.x, p.y); g.rotate(p.r);
      g.globalAlpha = Math.max(0, 1 - age / 2800);
      g.fillStyle = p.c;
      if (p.round) { g.beginPath(); g.arc(0, 0, p.w / 2, 0, 7); g.fill(); }
      else g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.r * 2)) + 2);
      g.restore();
    }
    if (age < 2800) requestAnimationFrame(frame); else cv.remove();
  })(t0);
}

// ---------- wallet storage ----------
// one list for everything bought: journey tickets ({ kind: 'ticket' }) and passes ({ kind: 'pass' })
const TICKETS = JSON.parse(localStorage.getItem('soltrans.tickets') || '[]');
const saveTickets = () => localStorage.setItem('soltrans.tickets', JSON.stringify(TICKETS));
const TYPES = { single: 'Single', return: 'Return', day: 'City day ticket' };
const PAY = [
  { id: 'wave', name: 'Wave', sub: 'Pay in the app', icon: '<circle cx="12" cy="12" r="5"/><path d="M12 1v3M12 20v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M1 12h3M20 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>' },
  { id: 'card', name: 'SolTrans card', sub: 'Tap on, tap off', icon: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>' },
  { id: 'coins', name: 'Pocket change', sub: 'Exact fare, promise', icon: '<ellipse cx="9" cy="7" rx="6" ry="3"/><path d="M3 7v4c0 1.7 2.7 3 6 3s6-1.3 6-3V7"/><path d="M9 14v3c0 1.7 2.7 3 6 3s6-1.3 6-3v-4c0-1.6-2.4-2.9-5.5-3"/>' },
];
const money = n => `$${n.toFixed(2)}`;
const dollars = n => n % 1 ? money(n) : `$${n.toLocaleString('en-US')}`; // whole prices without cents
const isoOf = d => { d = new Date(d); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };
const todayISO = () => isoOf(new Date());
const fmtDate = iso => new Date(iso + 'T12:00').toLocaleDateString(window.SOLTRANS_LANG || 'en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
const fmtShort = iso => new Date(iso + 'T12:00').toLocaleDateString(window.SOLTRANS_LANG || 'en-US', { month: 'short', day: 'numeric', year: 'numeric' });
function passEnd(start, period) {
  if (period === 'day') return start;
  if (period === 'season') return FARES.seasonEnd(start); // Mountain Pass: to the end of winter or summer
  const d = new Date(start + 'T12:00');
  if (period === 'year') d.setFullYear(d.getFullYear() + 1); else d.setMonth(d.getMonth() + 1);
  d.setDate(d.getDate() - 1);
  return isoOf(d);
}
const newId = () => 'ST-' + Array.from({ length: 6 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 31)]).join('');

// the ticket you already have for this journey on this date, if any: a single for this train, a return (its way back is good
// on any train), or a City day ticket when the whole journey is on city lines it covers
function ticketFor(j, date) {
  const s = journeySnapshot(j), sameTrain = t => Math.abs(t.dep % 86400 - j.dep % 86400) < 60;
  return TICKETS.find(t => {
    if (t.kind === 'pass' || t.ride || t.date !== date) return false;
    if (t.type === 'day') return j.legs.filter(x => !x.walk).every(x => { const L = LINES[x.line]; return FARES.CITY_MODES.has(modeOf(L)) && FARES.opOf(L) in (t.local || {}); });
    if (t.type === 'return' && t.from === s.to && t.to === s.from) return true;
    return t.from === s.from && t.to === s.to && sameTrain(t);
  }) || null;
}
// "2 adults, 1 child"
const whoText = t => [t.adults ? `${t.adults} adult${t.adults > 1 ? 's' : ''}` : '', t.kids ? `${t.kids} child${t.kids > 1 ? 'ren' : ''}` : ''].filter(Boolean).join(', ');

function journeySnapshot(j) {
  return {
    from: stName(j.legs[0].from), to: stName(j.legs[j.legs.length - 1].to),
    dep: j.dep, arr: j.arr, changes: j.changes,
    lines: j.legs.filter(x => !x.walk).map(x => { const L = LINES[x.line]; return { badge: L.badge, color: L.color, fg: L.fg, round: ROUND.has(L.group.id) && L.badge.length <= 2 }; }),
  };
}
const snapBadge = b => `<span class="badge sm${b.round ? ' round' : ''}" style="background:${b.color};color:${b.fg}">${esc(b.badge)}</span>`;

// a decorative code (looks a bit like a QR code, encodes nothing)
function fakeCode(seed, size = 84) {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const rnd = () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)) >>> 0) / 4294967296;
  const N = 21, cell = size / N;
  let r = '';
  const finder = (x, y) => r += `<rect x="${x * cell}" y="${y * cell}" width="${7 * cell}" height="${7 * cell}" fill="currentColor"/>
    <rect x="${(x + 1) * cell}" y="${(y + 1) * cell}" width="${5 * cell}" height="${5 * cell}" fill="#fff"/>
    <rect x="${(x + 2) * cell}" y="${(y + 2) * cell}" width="${3 * cell}" height="${3 * cell}" fill="currentColor"/>`;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const inFinder = (x < 8 && y < 8) || (x > 12 && y < 8) || (x < 8 && y > 12);
    if (!inFinder && rnd() < 0.5) r += `<rect x="${x * cell}" y="${y * cell}" width="${cell + 0.3}" height="${cell + 0.3}" fill="currentColor"/>`;
  }
  finder(0, 0); finder(N - 7, 0); finder(0, N - 7);
  return `<svg class="tk-code" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true">${r}</svg>`;
}

function ticketHTML(t, { stamp = false } = {}) {
  const expired = t.date < todayISO();
  const who = whoText(t);
  const valid = (t.parts || []).map(p => `${esc(p.label)} · ${esc(p.detail)}`).join('<br>');
  return `<article class="tk-ticket ${expired ? 'expired' : ''}">
    <div class="tk-t-top"><span class="brand-name tk-brand"><span>Sol</span>Trans</span><span class="tk-kind">${TYPES[t.type]} · ${t.cls === 1 ? '1st' : '2nd'} class</span></div>
    <div class="tk-t-main">
      <div class="tk-t-route">
        <div><div class="tk-lbl">From</div><div class="tk-stn">${esc(t.from)}</div><div class="tk-time">${clock(t.dep)}</div></div>
        <svg class="tk-arrow" width="34" height="14" viewBox="0 0 34 14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 7h31M26 1l6 6-6 6"/></svg>
        <div><div class="tk-lbl">To</div><div class="tk-stn">${esc(t.to)}</div><div class="tk-time">${clock(t.arr)}</div></div>
      </div>
      <div class="tk-t-lines">${t.lines.map(snapBadge).join('<span class="sep">›</span>')}</div>
      ${valid ? `<div class="tk-valid">${valid}${t.reservation ? '<br>Seat reserved on ICE' : ''}</div>` : ''}
      <div class="tk-t-grid">
        <div><div class="tk-lbl">Date</div><b>${fmtDate(t.date)}</b></div>
        <div><div class="tk-lbl">Travellers</div><b>${who}</b></div>
        <div><div class="tk-lbl">Paid</div><b>${t.price === 0 ? 'Included' : money(t.price)}</b></div>
      </div>
    </div>
    <div class="tk-t-stub">${fakeCode(t.id)}<div class="tk-id">${t.id}</div></div>
    ${stamp ? '<div class="tk-stamp">PAID</div>' : ''}${expired ? '<div class="tk-stamp used">USED</div>' : ''}
  </article>`;
}

function passHTML(p, { stamp = false } = {}) {
  const P = FARES.PASSES[p.product], today = todayISO();
  const state_ = p.end < today ? 'expired' : p.start > today ? 'future' : 'active';
  const scope = p.product === 'local' ? FARES.OPS[p.op].name + ' · every line but long-distance'
    : p.product === 'freepass' ? 'Entire SolTrans network · incl. InterCity · ICE −50%'
    : p.product === 'mountain' ? `Wasatch & Big Bear trains · ${FARES.season(p.start) === 'winter' ? 'lift ticket included' : 'summer rides included'}`
    : '50% off singles & returns · incl. Alta';
  return `<article class="tk-pass ${p.product} ${state_}">
    <div class="tk-pass-top"><span class="brand-name tk-brand"><span>Sol</span>Trans</span>
      <span class="tk-kind">${p.period === 'season' ? FARES.SEASON_NAME[FARES.season(p.start)] + ' season' : { day: 'Day', year: 'Annual' }[p.period] || 'Monthly'}</span></div>
    <div class="tk-pass-body">
      <div class="tk-pass-name">${P.name}</div>
      <div class="tk-pass-scope">${esc(scope)}</div>
      <div class="tk-pass-grid">
        <div><div class="tk-lbl">Holder</div><b>${esc(p.name || 'You, probably')}</b></div>
        <div><div class="tk-lbl">Valid</div><b>${p.start === p.end ? fmtShort(p.start) : `${fmtShort(p.start)} – ${fmtShort(p.end)}`}</b></div>
      </div>
      <div class="tk-pass-foot"><span class="tk-id">${p.id}</span>${state_ === 'active' ? '<span class="tk-live"><i></i>Valid today</span>' : state_ === 'future' ? '<span class="tk-live soon">Starts ' + fmtShort(p.start) + '</span>' : ''}</div>
    </div>
    <div class="tk-pass-code">${fakeCode(p.id, 70)}</div>
    ${stamp ? '<div class="tk-stamp">PAID</div>' : ''}${state_ === 'expired' ? '<div class="tk-stamp used">EXPIRED</div>' : ''}
  </article>`;
}

// ---------- purchase modal ----------
let BUY = null; // journey: { kind: 'ticket', j, snap, o } · pass: { kind: 'pass', product, o }
const HOLD_MS = 1100;

function modalShell(eyebrow, title, sub) {
  let el = document.getElementById('tk');
  if (!el) { el = document.createElement('div'); el.id = 'tk'; el.className = 'tk-overlay'; (document.getElementById('modalRoot') || document.body).appendChild(el); } // inside the phone in Wave
  el.innerHTML = `<div class="tk-modal" role="dialog" aria-modal="true" aria-label="${esc(eyebrow)}">
      <div class="tk-head">
        <div class="tk-head-text"><div class="tk-eyebrow">${eyebrow}</div><h2>${title}</h2><div class="tk-sub">${sub}</div></div>
        <button class="tk-icon" data-tk="sound" title="Sound on/off" aria-label="Sound on/off">${soundIcon()}</button>
        <button class="tk-icon" data-tk="close" title="Close" aria-label="Close"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
      </div>
      <div class="tk-body" id="tkBody"></div>
    </div>`;
  requestAnimationFrame(() => el.classList.add('open'));
  document.body.style.overflow = 'hidden';
  SFX.pop();
}
// o: options to start with, e.g. { date } (Wave: a train that has left today is bought for tomorrow)
function openBuy(j, o = {}) {
  BUY = { kind: 'ticket', j, snap: journeySnapshot(j), o: { type: 'single', cls: 2, adults: 1, kids: 0, date: todayISO(), pay: 'wave', reservation: false, ...o }, step: 'choose' };
  modalShell('Buy ticket', `${esc(BUY.snap.from)} → ${esc(BUY.snap.to)}`,
    `${clock(j.dep)} – ${clock(j.arr)} · ${fmtDur(j.arr - j.dep)} · ${j.changes === 0 ? 'direct' : `${j.changes} change${j.changes > 1 ? 's' : ''}`}
     <span class="tk-chain">${BUY.snap.lines.map(snapBadge).join('<span class="sep">›</span>')}</span>`);
  renderChoose();
}
function openPass(product, op, period = 'month') {
  const P = FARES.PASSES[product];
  BUY = { kind: 'pass', product, o: { period, op: op || 'TLA', start: todayISO(), name: '', pay: 'wave' }, step: 'choose' };
  modalShell('Get a pass', P.name, esc(P.blurb));
  renderChoose();
}
function closeBuy() {
  const el = document.getElementById('tk');
  if (!el || (BUY && BUY.step === 'processing')) return;
  el.classList.remove('open');
  document.body.style.overflow = '';
  setTimeout(() => { if (!el.classList.contains('open')) el.innerHTML = ''; }, 250);
  BUY = null;
}
const soundIcon = () => SFX.enabled()
  ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/></svg>'
  : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="m23 9-6 6M17 9l6 6"/></svg>';

const passTotal = () => FARES.passPrice(BUY.product, BUY.o.period, BUY.o.op, BUY.o.start);
const price = () => BUY.kind === 'pass' ? passTotal() : FARES.quote(BUY.j, BUY.o).total;
const seg = (key, opts) => `<div class="seg tk-seg">${opts.map(([v, label]) =>
  `<button class="${BUY.o[key] === v ? 'on' : ''}" data-opt="${key}" data-val="${v}">${label}</button>`).join('')}</div>`;
const payHTML = () => `<div class="tk-row"><div class="tk-lbl">Pay with</div><div class="tk-pay">${PAY.map(p => `
    <button class="tk-pm ${BUY.o.pay === p.id ? 'on' : ''}" data-opt="pay" data-val="${p.id}">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${p.icon}</svg>
      <b>${p.name}</b><small>${p.sub}</small></button>`).join('')}</div></div>`;
const holdHTML = total => total === 0
  ? `<button class="tk-hold" id="tkHold"><span class="tk-fill"></span><span class="tk-hold-label">Hold to get your ticket · included</span></button>`
  : `<button class="tk-hold" id="tkHold"><span class="tk-fill"></span><span class="tk-hold-label">Hold to pay ${money(total)}</span></button>`;

// Redraw the shop's form. A date field you're using stays as it is: replacing it would shut the phone's date wheel
// (and lose your place when typing a date), so only what's around it is redrawn.
function setBody(html) {
  const body = $('#tkBody'), input = document.activeElement;
  const mine = input && input.type === 'date' && body.contains(input) ? [...body.children].find(c => c.contains(input)) : null;
  if (!mine) { body.innerHTML = html; return; }
  const next = document.createElement('div'); next.innerHTML = html;
  const kids = [...next.children], at = kids.findIndex(c => c.querySelector('#' + input.id));
  [...body.children].forEach(c => { if (c !== mine) c.remove(); });
  mine.before(...kids.slice(0, at)); mine.after(...kids.slice(at + 1));
}

const demoText = () => matchMedia('(pointer: coarse)').matches ? 'Pretend shop: no money changes hands.' : 'Pretend shop: no money changes hands. Press and hold (or hold Space) until it fills.';
function renderChoose() {
  if (BUY.kind === 'pass') return renderChoosePass();
  const o = BUY.o, q = FARES.quote(BUY.j, o);
  const stepper = (key, label, sub, min) => `<div class="tk-step"><div><b>${label}</b><small>${sub}</small></div>
    <div class="tk-stepper"><button data-step="${key}" data-d="-1" ${o[key] <= min ? 'disabled' : ''} aria-label="Fewer">−</button>
    <span>${o[key]}</span><button data-step="${key}" data-d="1" ${o[key] >= 9 ? 'disabled' : ''} aria-label="More">+</button></div></div>`;
  const types = [['single', 'Single'], ['return', 'Return']].concat(q.dayOK ? [['day', 'City day ticket']] : []);
  const passes = FARES.passesOn(o.date);
  setBody(`
    ${passes.length ? `<div class="tk-haspass">${passes.map(p => `Your <b>${FARES.PASSES[p.product].name}${p.product === 'local' ? ' ' + p.op : ''}</b>`).join(' and ')} counts for one adult on this date.</div>` : ''}
    <div class="tk-row"><div class="tk-lbl">Ticket</div>${seg('type', types)}</div>
    <div class="tk-row"><div class="tk-lbl">Class</div>${q.noFirst
      ? '<div class="tk-quip">City lines have no classes. Everyone rides first class on the Grid.</div>'
      : seg('cls', [[2, '2nd class'], [1, '1st class']])}</div>
    <div class="tk-row tk-two">
      ${stepper('adults', 'Adults', '16+', o.kids ? 0 : 1)}
      ${stepper('kids', 'Children', '6–15 · half price · under 6 ride free', o.adults ? 0 : 1)}
    </div>
    ${q.canReserve ? `<label class="tk-check-row"><input type="checkbox" data-opt-check="reservation" ${o.reservation ? 'checked' : ''}>
      <span><b>Reserve seats</b><small>${money(FARES.RESERVATION)} per person and trip. Not covered by passes.</small></span></label>` : ''}
    <div class="tk-row"><label class="tk-lbl" for="tkDate">Travel date</label><input type="date" id="tkDate" value="${o.date}" min="${todayISO()}"></div>
    ${payHTML()}
    <div class="tk-fare">${q.parts.map(p => `<div class="tk-fare-row"><span>${opPill(p.op)} <b>${esc(p.label)}</b> · ${esc(p.detail)}${p.notes.map(n => `<em>${esc(n)}</em>`).join('')}</span><span>${p.amount === 0 ? 'Included' : money(p.amount)}</span></div>`).join('')}
      ${q.reservation ? `<div class="tk-fare-row"><span><b>Seat reservations</b></span><span>${money(q.reservation)}</span></div>` : ''}</div>
    <div class="tk-foot"><div class="tk-total"><div><div class="tk-lbl">Total</div><div class="tk-price" id="tkPrice">${money(q.total)}</div></div>
      <div class="tk-summary">${TYPES[q.type]}${q.noFirst ? '' : ` · ${o.cls === 1 ? '1st' : '2nd'} class`}<br>${fmtDate(o.date)}</div></div>
    ${holdHTML(q.total)}
    <div class="tk-demo">${demoText()}</div></div>`);
}

function renderChoosePass() {
  const o = BUY.o, F = FARES, ops = F.opsWithLines();
  const periods = F.passPeriods(BUY.product, o.op);
  if (!periods.includes(o.period)) o.period = periods.includes('month') ? 'month' : periods[0];
  const total = passTotal(), perMonth = o.period === 'year' ? total / 12 : total;
  const mtnSeason = F.season(o.start);
  const label = { day: 'Day', month: 'Monthly', year: 'Annual', season: `${F.SEASON_NAME[mtnSeason]} season` };
  const weekendDay = o.period === 'day' && BUY.product === 'local' && F.isWeekend(o.start);
  const perks = BUY.product === 'mountain' ? `<div class="tk-row"><div class="tk-lbl">${F.SEASON_NAME[mtnSeason]} includes</div><ul class="tk-perks">
      ${F.MOUNTAIN.regions.flatMap(r => r[mtnSeason].map(([n, , what]) => `<li><b>${esc(n)}</b> ${esc(what)}</li>`)).join('')}
      <li><b>Trains</b> Every Utah line and the S8 to Big Bear, as often as you like.</li></ul></div>` : '';
  const summary = o.period === 'day' ? `All day ${fmtShort(o.start)}${weekendDay ? ' · weekend price' : ''}`
    : `${o.period === 'year' ? `Works out to ${money(perMonth)} a month` : 'No auto-renewal. You decide when to come back.'}<br>Valid ${fmtShort(o.start)} – ${fmtShort(passEnd(o.start, o.period))}`;
  setBody(`
    <div class="tk-row"><div class="tk-lbl">Duration</div>${seg('period', periods.map(p => {
      const pr = F.passPrice(BUY.product, p, o.op, o.start);
      const dollars = pr % 1 ? `$${pr.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : `$${pr.toLocaleString('en-US')}`;
      return [p, `<span>${label[p]}</span><b>${dollars}</b>`];
    })).replace('class="seg tk-seg"', `class="seg tk-seg tk-periods" style="--n:${periods.length}"`)}</div>
    ${perks}
    ${BUY.product === 'local' && periods.includes('day') ? `<div class="tk-quip">Local Day is ${Math.round((1 - F.WEEKEND) * 100)}% off on Saturdays and Sundays.</div>` : ''}
    ${BUY.product === 'local' ? `<div class="tk-row"><div class="tk-lbl">Your city</div><div class="tk-ops">${ops.map(([id, x]) =>
      `<button class="tk-op ${o.op === id ? 'on' : ''}" data-opt="op" data-val="${id}"><b>${id}</b><small>${esc(x.name.replace('Transit ', ''))}</small></button>`).join('')}</div></div>` : ''}
    <div class="tk-row tk-two">
      <div><label class="tk-lbl" for="tkStart">${o.period === 'day' ? 'Day' : 'Starts'}</label><input type="date" id="tkStart" value="${o.start}" min="${todayISO()}"></div>
      <div><label class="tk-lbl" for="tkName">Name on pass</label><input type="text" id="tkName" value="${esc(o.name)}" placeholder="Optional" maxlength="40" autocomplete="off"></div>
    </div>
    ${payHTML()}
    <div class="tk-foot"><div class="tk-total"><div><div class="tk-lbl">Total</div><div class="tk-price" id="tkPrice">${money(total)}</div></div>
      <div class="tk-summary">${summary}</div></div>
    ${holdHTML(total)}
    <div class="tk-demo">${demoText()}</div></div>`);
}

// number roll for the price when options change
function rollPrice(from, to) {
  const el = $('#tkPrice'); if (!el) return;
  el.textContent = money(from);
  const t0 = performance.now();
  el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump');
  (function f(now) {
    const k = Math.min(1, (now - t0) / 260), v = from + (to - from) * (1 - (1 - k) ** 3);
    el.textContent = money(v);
    if (k < 1) requestAnimationFrame(f);
  })(t0);
}
function setOpt(key, val) {
  const before = price();
  BUY.o[key] = val;
  renderChoose();
  rollPrice(before, price());
  SFX.tick();
}

// hold-to-pay
let HOLD = null;
function holdStart() {
  if (HOLD || !BUY || BUY.step !== 'choose') return;
  const btn = $('#tkHold'); if (!btn) return;
  btn.classList.add('holding');
  const stop = SFX.hold(HOLD_MS), t0 = performance.now();
  HOLD = { stop, raf: 0 };
  const tick = now => {
    const p = Math.min(1, (now - t0) / HOLD_MS);
    btn.style.setProperty('--p', p);
    if (p >= 1) { stop(); HOLD = null; pay(); return; }
    HOLD.raf = requestAnimationFrame(tick);
  };
  HOLD.raf = requestAnimationFrame(tick);
}
function holdCancel() {
  if (!HOLD) return;
  cancelAnimationFrame(HOLD.raf); HOLD.stop(); HOLD = null;
  const btn = $('#tkHold');
  if (btn) { btn.classList.remove('holding'); btn.style.setProperty('--p', 0); }
}

function pay() {
  BUY.step = 'processing';
  SFX.coin();
  if (navigator.vibrate) navigator.vibrate(25);
  const o = BUY.o;
  let item;
  if (BUY.kind === 'pass') {
    item = { id: newId(), kind: 'pass', created: Date.now(), product: BUY.product, op: BUY.product === 'local' ? o.op : null,
      period: o.period, start: o.start, end: passEnd(o.start, o.period), name: o.name.trim(), price: price(), pay: o.pay };
  } else {
    const q = FARES.quote(BUY.j, o);
    item = { id: newId(), kind: 'ticket', created: Date.now(), ...BUY.snap, type: q.type, cls: q.noFirst ? 2 : o.cls,
      adults: o.adults, kids: o.kids, date: o.date, pay: o.pay, price: q.total, reservation: q.reservation > 0,
      parts: q.parts.map(p => ({ label: p.label, detail: p.detail, amount: p.amount })), local: q.local, capped: q.capped };
  }
  TICKETS.unshift(item); saveTickets(); updateTicketNav();
  const pm = PAY.find(p => p.id === o.pay);
  $('#tkBody').innerHTML = `<div class="tk-proc">
      <div class="tk-track"><div class="tk-train"><svg width="46" height="22" viewBox="0 0 46 22"><rect x="1" y="1" width="40" height="15" rx="6" fill="#1A5E8A"/><rect x="31" y="4" width="8" height="6" rx="2" fill="#f7b733"/><rect x="6" y="4" width="6" height="5" rx="1.5" fill="#fff"/><rect x="15" y="4" width="6" height="5" rx="1.5" fill="#fff"/><rect x="24" y="4" width="4" height="5" rx="1.5" fill="#fff"/><circle cx="10" cy="19" r="2.5" fill="#1A5E8A"/><circle cx="32" cy="19" r="2.5" fill="#1A5E8A"/></svg></div></div>
      <div class="tk-proc-text">${item.price === 0 ? 'Printing your ticket' : `Paying with ${pm.name}`}<span class="tk-dots"><i>.</i><i>.</i><i>.</i></span></div></div>`;
  setTimeout(() => success(item), 1150);
}

function success(t) {
  if (!BUY) return;
  BUY.step = 'done';
  const pass = t.kind === 'pass';
  $('#tkBody').innerHTML = `<div class="tk-done">
      <div class="tk-sunny">${Sunny.duo({ mood: 'cheer', size: 104 })}</div>
      <h3>${pass ? 'Welcome aboard. For a whole ' + ({ day: 'day', year: 'year', season: 'season' }[t.period] || 'month') + '.' : 'Have a good trip.'}</h3>
      <p>${pass ? 'It\'s in your Wave wallet. See you on the train.' : 'It\'s in your Wave wallet.'}</p>
      <div class="tk-printer"><div class="tk-slot"></div><div class="tk-paper">${pass ? passHTML(t, { stamp: true }) : ticketHTML(t, { stamp: true })}</div></div>
      <div class="tk-actions"><a class="tk-btn ghost" href="#wallet" data-tk="wallet">View wallet</a><button class="tk-btn" data-tk="close">Done</button></div>
    </div>`;
  SFX.chime();
  confetti();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  setTimeout(() => { const p = document.querySelector('.tk-paper'); if (p) { p.classList.add('out'); SFX.whirr(1.0); } }, reduced ? 0 : 450);
  setTimeout(() => {
    const s = document.querySelector('.tk-done .tk-stamp');
    if (s) { s.classList.add('on'); SFX.stamp(); document.querySelector('.tk-paper > article').classList.add('thud'); }
  }, reduced ? 100 : 1600);
  if (typeof renderMain === 'function' && state.view !== 'plan') renderMain(); // refresh wallet / fares page behind the modal
}

// ---------- wallet (#wallet) ----------
function updateTicketNav() {
  const a = document.getElementById('nav-wallet');
  const n = TICKETS.filter(t => t.kind === 'pass' ? t.end >= todayISO() : t.date >= todayISO()).length;
  if (a) a.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7a2 2 0 0 1 2-2h12v4"/><rect x="3" y="7" width="18" height="13" rx="2"/><circle cx="16" cy="13.5" r="1.3"/></svg>Wave wallet${n ? ` <span class="tk-count">${n}</span>` : ''}`;
}
function walletHTML() {
  const today = todayISO();
  const passes = TICKETS.filter(t => t.kind === 'pass');
  const tickets = TICKETS.filter(t => t.kind !== 'pass');
  const valid = tickets.filter(t => t.date >= today), old = tickets.filter(t => t.date < today);
  const wrap = (html, id) => `<div class="tk-wrap">${html}<button class="tk-remove" data-tk-del="${id}">Remove</button></div>`;
  if (!TICKETS.length) return `<div class="page-head"><h1>Wave wallet</h1><p>Your tickets and passes live here, in this browser.</p></div>
    <div class="card"><div class="phint">Nothing here yet. Find a connection in the journey planner and tap <b>Buy ticket</b>,
      or grab a <a href="#fares">FreePass</a> and never think about fares again.<br><a class="cta" href="#plan" style="margin-top:14px">Plan a journey</a></div></div>`;
  return `<div class="page-head"><h1>Wave wallet</h1><p>${passes.length ? `${passes.length} pass${passes.length > 1 ? 'es' : ''} · ` : ''}${valid.length} valid ticket${valid.length === 1 ? '' : 's'} · ${old.length} used</p></div>
    ${passes.length ? `<h2 class="tk-h2">Passes</h2><div class="tk-wallet">${passes.map(p => wrap(passHTML(p), p.id)).join('')}</div>` : ''}
    ${valid.length ? `<h2 class="tk-h2">Tickets</h2><div class="tk-wallet">${valid.map(t => wrap(ticketHTML(t), t.id)).join('')}</div>` : ''}
    ${old.length ? `<h2 class="tk-h2">Used</h2><div class="tk-wallet">${old.map(t => wrap(ticketHTML(t), t.id)).join('')}</div>` : ''}`;
}

// ---------- events ----------
document.addEventListener('click', e => {
  const t = e.target;
  if (t.closest('[data-buy]')) { if (RESULTS[state.pSel]) openBuy(RESULTS[state.pSel]); e.stopPropagation(); return; }
  const bp = t.closest('[data-buy-pass]');
  if (bp) { const sel = document.getElementById('passOp'); openPass(bp.dataset.buyPass, bp.dataset.op || (sel ? sel.value : null), bp.dataset.period || 'month'); e.stopPropagation(); return; }
  const del = t.closest('[data-tk-del]');
  if (del) {
    const n = TICKETS.findIndex(x => x.id === del.dataset.tkDel);
    if (n >= 0 && confirm('Remove this from your wallet?')) { TICKETS.splice(n, 1); saveTickets(); updateTicketNav(); renderMain(); }
    return;
  }
  const a = t.closest('[data-tk]');
  if (a) {
    const k = a.dataset.tk;
    if (k === 'close' || k === 'wallet') closeBuy(); // the wallet link navigates by itself
    if (k === 'sound') { SFX.toggle(); a.innerHTML = soundIcon(); SFX.pop(); }
    return;
  }
  if (!BUY) return;
  if (t.id === 'tk') { closeBuy(); return; } // backdrop
  const opt = t.closest('[data-opt]');
  if (opt) { const v = opt.dataset.val; setOpt(opt.dataset.opt, /^\d+$/.test(v) ? +v : v); return; }
  const st = t.closest('[data-step]');
  if (st && !st.disabled) { const k = st.dataset.step, d = +st.dataset.d; setOpt(k, BUY.o[k] + d); SFX.pop(d > 0); }
}, true);
document.addEventListener('change', e => {
  if (!BUY) return;
  const c = e.target.closest('[data-opt-check]');
  if (c) setOpt(c.dataset.optCheck, c.checked);
});
document.addEventListener('input', e => {
  if (!BUY) return;
  if (e.target.id === 'tkDate' && e.target.value) setOpt('date', e.target.value);
  if (e.target.id === 'tkStart' && e.target.value) setOpt('start', e.target.value);
  if (e.target.id === 'tkName') BUY.o.name = e.target.value; // no re-render while typing
});
document.addEventListener('pointerdown', e => { if (e.target.closest('#tkHold') && e.button === 0) { e.preventDefault(); holdStart(); } });
document.addEventListener('contextmenu', e => { if (e.target.closest && e.target.closest('#tkHold')) e.preventDefault(); }); // a long press here is paying, not a menu
['pointerup', 'pointercancel'].forEach(n => document.addEventListener(n, holdCancel));
document.addEventListener('pointerout', e => { if (e.target.closest && e.target.closest('#tkHold') && !e.relatedTarget?.closest?.('#tkHold')) holdCancel(); });
document.addEventListener('keydown', e => {
  if (!BUY) return;
  if (e.key === 'Escape') { holdCancel(); closeBuy(); return; }
  if ((e.key === ' ' || e.key === 'Enter') && document.activeElement && document.activeElement.id === 'tkHold') { e.preventDefault(); if (!e.repeat) holdStart(); }
});
document.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') holdCancel(); });
