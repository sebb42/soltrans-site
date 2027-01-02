// Easter egg: the North Pole night train.
//
// From December 1 until Christmas Day, departure boards at Union Station (website and Wave) carry one more train at
// the bottom: NP 1224 to the North Pole, platform ★, leaving Christmas Eve at 11:55 PM. Its "Leaves" column counts
// down in days, then hours, then minutes, on the same split-flap tiles as every other train. Tap it and the conductor
// punches your ticket while the snow comes down and the sleigh bells ring.
//
// pages.js and wave.js ask NorthPole.row(stationKey, now) for the row; null means "not here, not now".
(function () {
  'use strict';
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const es = () => window.SOLTRANS_LANG === 'es-US';
  const T = (en, sp) => (es() ? sp : en);

  // ---------- when and where ----------
  function departure(now = new Date()) { return new Date(now.getFullYear(), 11, 24, 23, 55); }
  function inSeason(now = new Date()) { return now.getMonth() === 11 && now.getDate() <= 25; }
  let UNION = undefined;
  const union = () => (UNION !== undefined ? UNION : (UNION = Object.keys(AT).find(k => stName(k) === 'Union Station') ?? null));
  // the row for station k's board, or null
  function row(k) {
    const now = new Date();
    if (!inSeason(now) || union() === null || !placeKeys(k).includes(union())) return null;
    const ms = departure(now) - now, min = Math.ceil(ms / 60000);
    let left;
    if (ms <= 0) left = { now: T('departed', 'salió') };
    else if (min >= 24 * 60) { const d = Math.floor(min / (24 * 60)); left = { n: d, unit: d === 1 ? T('day', 'día') : T('days', 'días') }; }
    else if (min >= 120) left = { n: Math.floor(min / 60), unit: 'h' };
    else left = { n: min, unit: 'min' };
    return { time: clock(23 * 3600 + 55 * 60), date: T('Dec 24', '24 dic'), left };
  }
  // markup for the website's board table and for Wave's list
  const leftHTML = (l, tag) => l.now ? `<${tag} class="now">${l.now}</${tag}>` : `${l.n}<small>${l.unit}</small>`;
  const badge = '<span class="np-badge" title="North Pole night train">NP</span>';
  function tableRow(k) {
    const r = row(k);
    if (!r) return '';
    return `<tr class="np-row" data-np tabindex="0" title="${T('All aboard?', '¿Al tren?')}">
      <td class="tm">${r.time.replace(/ (AM|PM)$/, '<small class="ampm">$1</small>')}<small class="np-date">${r.date}</small></td>
      <td>${badge}</td>
      <td><div class="dest">North Pole</div><div class="via">${T('via Evergreen · Snowfall Junction · the long night', 'vía Evergreen · Snowfall Junction · la larga noche')}</div></td>
      <td class="pl"><span class="plat">★</span></td>
      <td class="in">${leftHTML(r.left, 'b')}</td></tr>`;
  }
  function waveRow(k) {
    const r = row(k);
    if (!r) return '';
    return `<div class="w-dep np-row" data-np role="button" tabindex="0"><div class="tm">${r.time.replace(/ (AM|PM)$/, '<small class="ampm">$1</small>')}</div>
      <div style="min-width:0"><div class="dest">North Pole</div><div class="sub">${badge}<span class="plat sm" style="margin:0">Pl. ★</span><span>${r.date}</span></div></div>
      <div class="in">${leftHTML(r.left, 'span')}</div></div>`;
  }

  // ---------- sleigh bells (Web Audio, quiet, and off when the shop's sound is off) ----------
  let ctx = null;
  function bells() {
    try { if (localStorage.getItem('soltrans.sound') === 'off') return; } catch (e) {}
    try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    if (ctx.state === 'suspended') ctx.resume();
    const ring = (at, f, gain) => {
      const t = ctx.currentTime + at;
      [1, 2.76, 5.4].forEach((h, i) => { // a small bell: a few inharmonic partials that die away fast
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sine'; o.frequency.value = f * h;
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain / (i + 1), t + 0.004);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35 / (i + 1));
        o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + 0.4);
      });
    };
    for (let s = 0; s < 6; s++) for (let j = 0; j < 4; j++) ring(s * 0.28 + j * 0.03 + Math.random() * 0.02, 2200 + Math.random() * 900, 0.035);
    ring(1.9, 1318.5, 0.07); ring(2.15, 1760, 0.06); // and one clear bell at the end
  }
  function punchSound() {
    if (!ctx) return;
    const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'triangle'; o.frequency.setValueAtTime(900, t); o.frequency.exponentialRampToValueAtTime(300, t + 0.05);
    g.gain.setValueAtTime(0.05, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + 0.08);
  }

  // ---------- the punched word: dot-matrix letters, 5 wide and 7 high ----------
  const FONT = {
    J: ['00111', '00010', '00010', '00010', '10010', '10010', '01100'],
    O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
    Y: ['10001', '10001', '01010', '00100', '00100', '00100', '00100'],
  };
  function holes(word) {
    const out = [];
    [...word].forEach((ch, li) => FONT[ch].forEach((line, y) => [...line].forEach((b, x) => { if (b === '1') out.push({ x: li * 7 + x, y }); })));
    // the conductor punches column by column, left to right
    return out.sort((a, b) => a.x - b.x || a.y - b.y);
  }

  // ---------- snow ----------
  function snow(canvas) {
    const c = canvas.getContext('2d');
    let w, h, flakes, raf;
    const size = () => { w = canvas.width = canvas.offsetWidth; h = canvas.height = canvas.offsetHeight; };
    size();
    flakes = Array.from({ length: Math.round(w * h / 9000) }, () => ({ x: Math.random() * w, y: Math.random() * h, r: 0.8 + Math.random() * 2.4, s: 0.3 + Math.random() * 0.9, d: Math.random() * 6.28 }));
    const tick = () => {
      c.clearRect(0, 0, w, h);
      c.fillStyle = 'rgba(255,255,255,.85)';
      for (const f of flakes) {
        f.y += f.s; f.d += 0.01; f.x += Math.sin(f.d) * 0.4;
        if (f.y > h + 4) { f.y = -4; f.x = Math.random() * w; }
        c.beginPath(); c.arc(f.x, f.y, f.r, 0, 6.29); c.fill();
      }
      raf = requestAnimationFrame(tick);
    };
    if (reduced()) { flakes.forEach(f => { c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.arc(f.x, f.y, f.r, 0, 6.29); c.fill(); }); return () => {}; }
    tick();
    window.addEventListener('resize', size);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', size); };
  }

  // ---------- the ticket ----------
  let stopSnow = null, timers = [];
  function open() {
    close();
    const el = document.createElement('div');
    el.id = 'np'; el.className = 'np-overlay';
    const dep = departure();
    const day = dep.toLocaleDateString(window.SOLTRANS_LANG || 'en-US', { weekday: 'long', month: 'long', day: 'numeric' });
    const pts = holes('JOY');
    el.innerHTML = `<canvas class="np-snow" aria-hidden="true"></canvas>
      <div class="np-card" role="dialog" aria-modal="true" aria-label="${T('Ticket to the North Pole', 'Boleto al Polo Norte')}">
        <button class="np-x" data-np-close aria-label="${T('Close', 'Cerrar')}">×</button>
        <div class="np-ticket">
          <div class="np-top"><span>SolTrans · ${T('Night service', 'Servicio nocturno')}</span><span>NP 1224</span></div>
          <div class="np-route"><div><small>${T('From', 'Desde')}</small><b>Union Station</b></div><div class="np-arrow">→</div><div><small>${T('To', 'Hasta')}</small><b>North Pole</b></div></div>
          <div class="np-grid">
            <div><small>${T('Departs', 'Sale')}</small>${esc(day)}, ${clock(23 * 3600 + 55 * 60)}</div>
            <div><small>${T('Platform', 'Andén')}</small>★</div>
            <div><small>${T('Car', 'Coche')}</small>${T('Dining car, cocoa included', 'Coche comedor, chocolate incluido')}</div>
            <div><small>${T('Fare', 'Tarifa')}</small>${T('Already paid', 'Ya pagado')}</div>
          </div>
          <div class="np-punch" aria-label="${T('Punched by the conductor: JOY', 'Perforado por el revisor: JOY')}">
            <svg viewBox="-1 -1 23 9" aria-hidden="true">${pts.map((p, i) => `<circle class="np-hole" data-i="${i}" cx="${p.x + 0.5}" cy="${p.y + 0.5}" r="0.36"/>`).join('')}</svg>
          </div>
          <div class="np-foot">${T('Admit one · valid every December', 'Válido para una persona · cada diciembre')}</div>
        </div>
        <p class="np-note">${T(
          'Some years the season takes longer to arrive. That\'s alright: this train waits at the platform until everyone who wants to ride is on board. There\'s no rush, and there\'s always a seat by the window.',
          'Algunos años la Navidad tarda más en llegar. No pasa nada: este tren espera en el andén hasta que suba todo el que quiera viajar. No hay prisa, y siempre queda un asiento junto a la ventana.')}</p>
      </div>`;
    (document.getElementById('modalRoot') || document.body).appendChild(el);
    stopSnow = snow(el.querySelector('.np-snow'));
    requestAnimationFrame(() => el.classList.add('open'));
    bells();
    const circles = [...el.querySelectorAll('.np-hole')];
    if (reduced()) circles.forEach(h => h.classList.add('on'));
    else circles.forEach((h, i) => timers.push(setTimeout(() => { h.classList.add('on'); if (i % 3 === 0) punchSound(); }, 900 + i * 45)));
    el.querySelector('[data-np-close]').focus();
  }
  function close() {
    timers.forEach(clearTimeout); timers = [];
    if (stopSnow) { stopSnow(); stopSnow = null; }
    const el = document.getElementById('np');
    if (el) el.remove();
  }
  document.addEventListener('click', e => {
    const t = e.target;
    if (!t.closest) return;
    if (t.closest('[data-np-close]') || (t.id === 'np')) return close();
    if (t.closest('[data-np]')) { e.stopPropagation(); open(); }
  }, true);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && document.getElementById('np')) close();
    if ((e.key === 'Enter' || e.key === ' ') && e.target.closest && e.target.closest('[data-np]')) { e.preventDefault(); open(); }
  });

  window.NorthPole = { row, tableRow, waveRow, open };
})();
