// California heritage: the moments. A button with data-hx-play="<id>" opens a full-screen moment for that tribute:
// a short animation, a quiet sound or two (off when the shop's sound is off), and the marker's story underneath.
// Each moment is { stage: markup, run(el, later, sound) }; later(fn, ms) is a timer that is cleared on close.
// More moments are added in heritage-moments2.js.
const HX_MOMENTS = {};
(function () {
  'use strict';
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const es = () => window.SOLTRANS_LANG === 'es-US';
  const L = pair => (es() ? pair[1] : pair[0]);
  const T = (en, sp) => (es() ? sp : en);
  const rnd = (a, b) => a + Math.random() * (b - a);

  // ---------- sound ----------
  let ctx = null;
  const sound = {
    on() { try { if (localStorage.getItem('soltrans.sound') === 'off') return false; } catch (e) {} try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return false; } if (ctx.state === 'suspended') ctx.resume(); return true; },
    tone(f, at = 0, dur = 0.2, type = 'sine', gain = 0.05) {
      if (!ctx) return;
      const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur + 0.05);
    },
    tick(at = 0, gain = 0.04) {
      if (!ctx) return;
      const t = ctx.currentTime + at, b = ctx.createBuffer(1, 400, ctx.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
      const s = ctx.createBufferSource(), g = ctx.createGain(); g.gain.value = gain;
      s.buffer = b; s.connect(g).connect(ctx.destination); s.start(t);
    },
  };

  // ---------- the overlay ----------
  let timers = [], frames = [];
  function open(id) {
    const h = Heritage.byId(id), m = HX_MOMENTS[id];
    if (!h || !m) return;
    close();
    const k = Heritage.keyOf(id);
    const el = document.createElement('div');
    el.id = 'hx'; el.className = `hx-ov hx-m-${id}`;
    el.style.setProperty('--c', h.color);
    el.innerHTML = `<div class="hx-box" role="dialog" aria-modal="true" aria-label="${esc(L(h.title))}">
      <button class="hx-x" data-hx-close aria-label="${T('Close', 'Cerrar')}">×</button>
      <div class="hx-stage">${m.stage(h)}</div>
      <div class="hx-cap"><div class="hx-era">${esc(L(h.era))}</div><h2>${esc(L(h.title))}</h2><p>${esc(L(h.text))}</p>
        ${Heritage.songHTML(id, 'cap')}
        ${k !== undefined && !(state.view === 'station' && placeKeys(state.stationPage || k).includes(k)) ? `<a class="hx-go" href="#station=${k}" data-hx-close>${T('Go to', 'Ir a')} ${esc(h.station)} →</a>` : ''}</div></div>`;
    (document.getElementById('modalRoot') || document.body).appendChild(el);
    requestAnimationFrame(() => el.classList.add('open'));
    const later = (fn, ms) => timers.push(setTimeout(fn, reduced() ? 0 : ms));
    const loop = fn => { if (reduced()) { fn(0); return; } const t0 = performance.now(); const f = now => { if (fn(now - t0) !== false) frames.push(requestAnimationFrame(f)); }; frames.push(requestAnimationFrame(f)); };
    m.run(el.querySelector('.hx-stage'), later, sound.on() ? sound : null, loop, reduced());
    el.querySelector('[data-hx-close]').focus();
  }
  function close() {
    timers.forEach(clearTimeout); timers = [];
    frames.forEach(cancelAnimationFrame); frames = [];
    const el = document.getElementById('hx');
    if (el) el.remove();
  }
  document.addEventListener('click', e => {
    const t = e.target;
    if (!t.closest) return;
    const c = t.closest('[data-hx-close]');
    if (c || t.id === 'hx') { if (c && c.tagName === 'A') { close(); return; } e.preventDefault(); return close(); }
    const p = t.closest('[data-hx-play]');
    if (p) { e.preventDefault(); e.stopPropagation(); open(p.dataset.hxPlay); }
  }, true);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.getElementById('hx')) close(); });
  // a link can open a moment straight away: #heritage&play=castro
  const fromHash = () => { const id = new URLSearchParams(location.hash.slice(1)).get('play'); close(); if (id) setTimeout(() => open(id), 300); };
  window.addEventListener('hashchange', fromHash);
  window.addEventListener('load', fromHash);

  // ---------- the moments ----------
  // Hollywood: a film leader counts down 3, 2, 1, then the title card, with searchlights behind it
  HX_MOMENTS.hollywood = {
    stage: () => `<div class="hw-lights"><i></i><i></i><i></i></div>
      <div class="hw-leader"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" class="ring"/><circle cx="50" cy="50" r="36" class="ring"/><path d="M50 2v96M2 50h96" class="cross"/>
        <circle cx="50" cy="50" r="25" class="wedge" pathLength="100"/><text x="50" y="62" class="num">3</text></svg></div>
      <div class="hw-card"><small>${T('SolTrans Pictures presents', 'SolTrans Pictures presenta')}</small><b>Hollywood&nbsp;&amp;&nbsp;Vine</b><span>${T('in glorious black &amp; white', 'en glorioso blanco y negro')}</span></div>
      <div class="hw-grain"></div>`,
    run(st, later, s) {
      const num = st.querySelector('.num');
      [3, 2, 1].forEach((n, i) => later(() => { num.textContent = n; st.querySelector('.wedge').classList.remove('go'); void st.offsetWidth; st.querySelector('.wedge').classList.add('go'); if (s) for (let j = 0; j < 12; j++) s.tick(j / 12, 0.02); s && s.tone(880, 0, 0.12, 'square', 0.02); }, i * 1000));
      later(() => { st.classList.add('titled'); s && [523, 659, 784, 1046].forEach((f, i) => s.tone(f, i * 0.14, 0.9, 'triangle', 0.035)); }, 3000);
    },
  };

  // Summer of Love: a liquid light show, flowers blooming, the words melting
  HX_MOMENTS.summer = {
    stage: () => `<div class="sl-blobs"><i></i><i></i><i></i><i></i></div><div class="sl-flowers"></div>
      <svg class="sl-word" viewBox="0 0 600 160"><defs><filter id="slMelt"><feTurbulence type="fractalNoise" baseFrequency="0.012 0.03" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="18"/></filter></defs>
        <text x="300" y="100" text-anchor="middle" filter="url(#slMelt)">${T('SUMMER OF LOVE', 'VERANO DEL AMOR')}</text></svg>`,
    run(st, later, s, loop, still) {
      const box = st.querySelector('.sl-flowers'), cols = ['#ff5fa2', '#ffd23f', '#ff7a3d', '#7a4fd6', '#2fb5a0', '#fff'];
      for (let i = 0; i < 26; i++) later(() => {
        const c = cols[i % cols.length], f = document.createElement('div');
        f.className = 'sl-f'; f.style.left = rnd(2, 94) + '%'; f.style.top = rnd(4, 86) + '%'; f.style.setProperty('--s', rnd(0.6, 1.5).toFixed(2));
        f.innerHTML = `<svg viewBox="-20 -20 40 40">${[0, 1, 2, 3, 4, 5].map(a => `<ellipse cx="0" cy="-10" rx="6" ry="10" fill="${c}" transform="rotate(${a * 60})"/>`).join('')}<circle r="6" fill="${c === '#ffd23f' ? '#ff7a3d' : '#ffd23f'}"/></svg>`;
        box.appendChild(f);
        s && i % 3 === 0 && s.tone([392, 440, 494, 587, 659][i % 5], 0, 0.6, 'sine', 0.025);
      }, 200 + i * 160);
      const tu = st.querySelector('feTurbulence');
      if (!still) loop(t => { tu.setAttribute('baseFrequency', `${(0.012 + Math.sin(t / 900) * 0.004).toFixed(4)} ${(0.03 + Math.cos(t / 700) * 0.01).toFixed(4)}`); });
    },
  };

  // The rainbow flag: Gilbert Baker's eight stripes come in one by one, each with its meaning, and the flag waves
  HX_MOMENTS.castro = {
    stage: () => {
      const S = [['#ff69b4', 'Sex', 'Sexualidad'], ['#e40303', 'Life', 'Vida'], ['#ff8c00', 'Healing', 'Sanación'], ['#ffed00', 'Sunlight', 'Luz del sol'],
        ['#008026', 'Nature', 'Naturaleza'], ['#00a6a6', 'Magic & art', 'Magia y arte'], ['#3b3fbf', 'Serenity', 'Serenidad'], ['#8b2fa8', 'Spirit', 'Espíritu']];
      return `<svg class="cf-flag" viewBox="0 0 640 380"><path d="M38 12V376" stroke="#ddd" stroke-width="7" stroke-linecap="round"/><circle cx="38" cy="10" r="8" fill="#f7c04a"/>
        ${S.map(([c, en, sp], i) => `<g class="cf-s" style="--i:${i}"><path fill="${c}"/><text class="cf-t" fill="${i === 3 ? '#5a4a00' : '#fff'}">${es() ? sp : en}</text></g>`).join('')}</svg>
        <div class="cf-q">${T('“You gotta give ’em hope.” · Harvey Milk', '“Hay que darles esperanza.” · Harvey Milk')}</div>`;
    },
    run(st, later, s, loop) {
      const gs = [...st.querySelectorAll('.cf-s')], W = 560, H = 40, X = 42, Y = 22;
      gs.forEach((g, i) => later(() => { g.classList.add('in'); s && s.tone([262, 294, 330, 349, 392, 440, 494, 523][i], 0, 0.5, 'triangle', 0.03); }, 300 + i * 320));
      const wave = (x, t) => Math.sin(x / 70 - t / 380) * 12 * (x / W) + Math.sin(x / 31 - t / 260) * 3 * (x / W);
      loop(t => {
        gs.forEach((g, i) => {
          let top = '', bot = '';
          for (let x = 0; x <= W; x += 16) { top += `${x ? 'L' : 'M'}${X + x} ${(Y + i * H + wave(x, t)).toFixed(1)}`; bot = `L${X + x} ${(Y + (i + 1) * H + wave(x, t) + 0.6).toFixed(1)}` + bot; }
          g.firstChild.setAttribute('d', top + bot + 'Z');
          const tx = g.lastChild; tx.setAttribute('x', X + 330); tx.setAttribute('y', (Y + i * H + 27 + wave(330, t)).toFixed(1));
        });
      });
    },
  };

  // The Black Cat: the neon sign buzzes on, flickers, and stays lit
  HX_MOMENTS.blackcat = {
    stage: () => `<svg class="bc-sign" viewBox="0 0 520 300">
        <path class="bc-line cat" pathLength="1" d="M150 230c-38 0-58-28-58-58s20-48 40-56l-10-40 30 24c10-4 24-4 34 0l30-24-10 40c20 8 40 26 40 56s-24 58-58 58Zm76-18c40 10 70-10 70-40"/>
        <circle class="bc-eye" cx="136" cy="160" r="6"/><circle class="bc-eye" cx="172" cy="160" r="6"/>
        <text class="bc-word" x="330" y="150" text-anchor="middle">THE</text><text class="bc-word big" x="330" y="210" text-anchor="middle">BLACK CAT</text>
        <path class="bc-line bar" pathLength="1" d="M240 240h190"/></svg>
      <div class="bc-date">${T('February 11, 1967 · Sunset Boulevard', '11 de febrero de 1967 · Sunset Boulevard')}</div>`,
    run(st, later, s) {
      const buzz = () => { if (!s) return; s.tone(120, 0, 0.18, 'sawtooth', 0.012); s.tone(240, 0, 0.12, 'square', 0.006); };
      later(() => { st.classList.add('draw'); buzz(); }, 200);
      [1400, 1550, 1700, 2100].forEach((ms, i) => later(() => { st.classList.toggle('lit', i % 2 === 0 || i === 3); buzz(); }, ms));
      later(() => st.classList.add('lit', 'steady'), 2300);
    },
  };

  // The Iron Road: tap the golden spike three times, then the telegraph says DONE
  HX_MOMENTS.rail = {
    stage: () => `<div class="gs-prompt">${T('Tap the spike to drive it in', 'Toca el clavo para clavarlo')}</div>
      <svg class="gs" viewBox="0 0 400 300"><path d="M20 250h360" stroke="#5a4532" stroke-width="10"/><path d="M60 238h280" stroke="#9aa3ab" stroke-width="8"/><path d="M60 262h280" stroke="#9aa3ab" stroke-width="8" opacity=".5"/>
        <rect x="150" y="236" width="100" height="30" rx="3" fill="#7a5a3c"/>
        <g class="gs-spike" data-gs><path d="M188 120h24l-3 120-9 18-9-18Z" fill="#e2b13c" stroke="#9a6d14" stroke-width="3"/><path d="M182 112h36v14h-36Z" fill="#f0c95a" stroke="#9a6d14" stroke-width="3"/><path d="M194 132v80" stroke="#fff1b8" stroke-width="3" opacity=".7"/></g>
        <g class="gs-hammer"><path d="M300 40 220 104" stroke="#6b4a2c" stroke-width="9" stroke-linecap="round"/><rect x="200" y="86" width="44" height="26" rx="4" fill="#4a4f55" transform="rotate(-38 222 99)"/></g>
        <g class="gs-sparks"></g></svg>
      <div class="gs-wire"><span class="gs-key"></span><b class="gs-word"></b></div>`,
    run(st, later, s, loop, still) {
      let hits = 0;
      const spike = st.querySelector('.gs-spike'), sparks = st.querySelector('.gs-sparks');
      const done = () => {
        st.classList.add('done');
        const code = [['D', '-..'], ['O', '---'], ['N', '-.'], ['E', '.']];
        let t = 400;
        code.forEach(([ch, m]) => {
          [...m].forEach(sym => { const d = sym === '-' ? 300 : 110; later(() => { st.querySelector('.gs-key').classList.add('on'); s && s.tone(700, 0, d / 1000, 'square', 0.025); }, t); later(() => st.querySelector('.gs-key').classList.remove('on'), t + d); t += d + 110; });
          later(() => { st.querySelector('.gs-word').textContent += ch; }, t); t += 260;
        });
      };
      const hit = () => {
        if (hits >= 3) return;
        hits++;
        st.classList.remove('swing'); void st.offsetWidth; st.classList.add('swing');
        spike.style.transform = `translateY(${hits * 34}px)`;
        if (s) { s.tone(1800, 0, 0.25, 'triangle', 0.05); s.tone(2700, 0, 0.18, 'sine', 0.03); s.tick(0, 0.06); }
        sparks.innerHTML = Array.from({ length: 14 }, () => `<circle cx="200" cy="${112 + hits * 34}" r="${rnd(1.5, 3.5).toFixed(1)}" fill="#ffd23f" style="--dx:${rnd(-90, 90).toFixed(0)}px;--dy:${rnd(-80, -10).toFixed(0)}px"/>`).join('');
        if (hits === 3) later(done, 500);
      };
      st.querySelector('[data-gs]').addEventListener('click', hit);
      st.querySelector('.gs').addEventListener('click', e => { if (!e.target.closest('[data-gs]')) hit(); });
      if (still) { hits = 2; hit(); }
    },
  };
})();
