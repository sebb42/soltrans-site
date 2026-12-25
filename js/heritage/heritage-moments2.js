// California heritage: the rest of the moments (the overlay that plays them is in heritage-moments.js).
(function () {
  'use strict';
  const es = () => window.SOLTRANS_LANG === 'es-US';
  const T = (en, sp) => (es() ? sp : en);
  const rnd = (a, b) => a + Math.random() * (b - a);

  // Chinatown: strings of lanterns light up one by one and sway
  HX_MOMENTS.chinatown = {
    stage: () => `<svg class="ct" viewBox="0 0 600 340">${[0, 1, 2].map(r => `<path d="M0 ${40 + r * 90}q300 ${50 + r * 10} 600 0" stroke="#3a2030" stroke-width="2" fill="none"/>${Array.from({ length: 7 }, (_, i) => {
      const x = 45 + i * 85 + (r % 2) * 40, y = 40 + r * 90 + Math.sin((x / 600) * Math.PI) * (37 + r * 8);
      return `<g class="ct-l" style="transform-origin:${x}px ${y}px;--d:${(i * 0.3 + r * 0.5).toFixed(1)}s"><path d="M${x} ${y}v8" stroke="#3a2030" stroke-width="2"/><ellipse class="ct-b" cx="${x}" cy="${y + 30}" rx="22" ry="25"/><path d="M${x - 12} ${y + 8}h24M${x - 12} ${y + 52}h24" stroke="#f7c04a" stroke-width="4"/><path d="M${x} ${y + 54}v14" stroke="#f7c04a" stroke-width="2"/></g>`;
    }).join('')}`).join('')}</svg>`,
    run(st, later, s) {
      [...st.querySelectorAll('.ct-l')].forEach((l, i) => later(() => { l.classList.add('lit'); s && s.tone([523, 587, 659, 784, 880][i % 5], 0, 0.5, 'sine', 0.02); }, 300 + i * 150));
    },
  };

  // Watts Towers: the towers draw themselves, and the glass and tile catch the light
  HX_MOMENTS.watts = {
    stage: () => {
      const tower = (x, h, w) => `<path pathLength="1" d="M${x - w} 320 ${x} ${320 - h} ${x + w} 320M${x - w * 0.8} ${320 - h * 0.25}h${w * 1.6}M${x - w * 0.55} ${320 - h * 0.5}h${w * 1.1}M${x - w * 0.3} ${320 - h * 0.75}h${w * 0.6}M${x - w} 320l${w} ${-h * 0.5} ${w} ${h * 0.5}"/>`;
      const glints = Array.from({ length: 60 }, () => { const t = [[300, 290, 26], [180, 210, 22], [430, 190, 20], [90, 120, 14], [520, 110, 14]][Math.floor(Math.random() * 5)], f = Math.random(); const y = 320 - t[1] * f;
        return `<circle cx="${(t[0] + rnd(-1, 1) * t[2] * (1 - f)).toFixed(1)}" cy="${y.toFixed(1)}" r="${rnd(2, 4.5).toFixed(1)}" fill="${['#e8402c', '#2f7fa8', '#f7b733', '#2f9a5a', '#7a4fd6', '#fff'][Math.floor(Math.random() * 6)]}" style="--d:${rnd(0, 3).toFixed(2)}s"/>`; }).join('');
      return `<svg class="wt" viewBox="0 0 600 340"><g class="wt-t">${tower(300, 290, 26)}${tower(180, 210, 22)}${tower(430, 190, 20)}${tower(90, 120, 14)}${tower(520, 110, 14)}</g><g class="wt-g">${glints}</g><path d="M0 320h600" stroke="#5b4636" stroke-width="6"/></svg>`;
    },
    run(st, later, s) {
      later(() => st.classList.add('draw'), 100);
      later(() => { st.classList.add('glint'); s && [659, 784, 988, 1318].forEach((f, i) => s.tone(f, i * 0.18, 0.7, 'sine', 0.02)); }, 2600);
    },
  };

  // Little Tokyo: one paper crane, then a thousand (well, sixty) fly up
  HX_MOMENTS.littletokyo = {
    stage: () => {
      const crane = '<path d="M0 0l22-14 10 10 22-22-8 26-24 6-8 10Z" fill="#fff" stroke="#c9a0a8" stroke-width="1.2"/><path d="M22-14l10 10-10 4Z" fill="#f4dfe3"/>';
      return `<div class="lt-sun"></div><svg class="lt-one" viewBox="-10 -30 70 50">${crane}</svg>
        <div class="lt-flock">${Array.from({ length: 60 }, () => `<svg viewBox="-10 -30 70 50" style="left:${rnd(0, 96).toFixed(1)}%;--d:${rnd(0, 4).toFixed(2)}s;--t:${rnd(5, 9).toFixed(1)}s;--x:${rnd(-120, 120).toFixed(0)}px;--s:${rnd(0.5, 1.2).toFixed(2)}">${crane}</svg>`).join('')}</div>
        <div class="lt-words">${T('February 19 · remembering, together', '19 de febrero · recordar, juntos')}</div>`;
    },
    run(st, later, s) {
      later(() => st.classList.add('fold'), 100);
      later(() => { st.classList.add('fly'); s && [440, 523, 659].forEach((f, i) => s.tone(f, i * 0.5, 1.6, 'sine', 0.018)); }, 1600);
    },
  };

  // El Movimiento: papel picado drops in on strings and flutters
  HX_MOMENTS.chicano = {
    stage: () => {
      const cut = (x, y, c, i) => `<g class="pp" style="transform-origin:${x + 30}px ${y}px;--d:${(i * 0.08).toFixed(2)}s"><path d="M${x} ${y}h60v58l-6 6-6-6-6 6-6-6-6 6-6-6-6 6-6-6-6 6-6-6Z" fill="${c}"/>
        <g fill="#2b1d1a" opacity=".22"><circle cx="${x + 30}" cy="${y + 26}" r="9"/>${[0, 1, 2, 3, 4, 5].map(a => `<ellipse cx="${x + 30 + 15 * Math.cos(a * 1.047)}" cy="${y + 26 + 15 * Math.sin(a * 1.047)}" rx="4" ry="2.5" transform="rotate(${a * 60} ${x + 30 + 15 * Math.cos(a * 1.047)} ${y + 26 + 15 * Math.sin(a * 1.047)})"/>`).join('')}
        <path d="M${x + 6} ${y + 6}l6 6-6 6Zm48 0-6 6 6 6Z"/></g></g>`;
      const cols = ['#e8407a', '#f7b733', '#2fb5a0', '#7a4fd6', '#e8402c', '#2f62d8', '#ff8c00'];
      return `<svg class="pp-s" viewBox="0 0 600 320">${[0, 1, 2].map(r => `<g class="pp-row" style="--r:${r}"><path d="M0 ${20 + r * 100}q300 30 600 0" stroke="#5a3a2c" stroke-width="1.5" fill="none"/>${Array.from({ length: 9 }, (_, i) => cut(i * 66 + 3, 20 + r * 100 + Math.sin(((i * 66 + 33) / 600) * Math.PI) * 15 - 2, cols[(i + r * 2) % cols.length], i + r * 9)).join('')}</g>`).join('')}</svg>
        <div class="pp-words">¡Sí se puede!</div>`;
    },
    run(st, later, s) {
      later(() => st.classList.add('in'), 100);
      if (s) [392, 494, 587, 784].forEach((f, i) => s.tone(f, 0.4 + i * 0.12, 0.35, 'triangle', 0.03));
    },
  };

  // End of the Trail: a car drives Route 66 from Chicago to the pier while the odometer rolls
  HX_MOMENTS.route66 = {
    stage: () => `<svg class="r66" viewBox="0 0 600 260"><path id="r66p" d="M560 70C500 60 470 110 420 100S330 60 290 110 200 150 160 130 80 160 40 200" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="2 12" stroke-linecap="round" opacity=".7"/>
        <path class="r66-done" d="M560 70C500 60 470 110 420 100S330 60 290 110 200 150 160 130 80 160 40 200" fill="none" stroke="#ffd36e" stroke-width="5" stroke-linecap="round" pathLength="1"/>
        <g font-family="DM Sans,sans-serif" font-weight="800" font-size="14" fill="#fff"><text x="560" y="52" text-anchor="middle">CHICAGO</text><text x="60" y="232">SANTA MONICA</text></g>
        <g class="r66-car"><rect x="-14" y="-8" width="28" height="12" rx="4" fill="#e8402c"/><path d="M-8-8l4-6h10l4 6Z" fill="#e8402c"/><circle cx="-8" cy="5" r="3.5" fill="#23262b"/><circle cx="8" cy="5" r="3.5" fill="#23262b"/></g></svg>
      <div class="r66-odo"><b>0</b> ${T('miles', 'millas')}</div><div class="r66-end">${T('END OF THE TRAIL', 'FIN DEL CAMINO')}</div>`,
    run(st, later, s, loop, still) {
      const p = st.querySelector('#r66p'), len = p.getTotalLength(), car = st.querySelector('.r66-car'), odo = st.querySelector('.r66-odo b'), dn = st.querySelector('.r66-done');
      const D = 4200;
      const put = f => { const a = p.getPointAtLength(len * f); car.setAttribute('transform', `translate(${a.x.toFixed(1)} ${(a.y - 6).toFixed(1)})`); odo.textContent = Math.round(2448 * f).toLocaleString('en-US'); dn.style.strokeDashoffset = 1 - f; };
      let ticked = 0;
      loop(t => {
        const f = still ? 1 : Math.min(1, t / D), e = f < 0.5 ? 2 * f * f : 1 - (-2 * f + 2) ** 2 / 2;
        put(e);
        if (s && Math.floor(e * 24) > ticked) { ticked = Math.floor(e * 24); s.tick(0, 0.015); }
        if (f >= 1) { st.classList.add('arrived'); s && [392, 523, 659, 784].forEach((q, i) => s.tone(q, i * 0.16, 0.8, 'triangle', 0.03)); return false; }
      });
    },
  };

  // Free Speech: the spotlight comes up, the mic crackles, and the words go up like placards
  HX_MOMENTS.berkeley = {
    stage: () => {
      const words = es() ? ['LIBERTAD', 'DE', 'EXPRESIÓN'] : ['FREE', 'SPEECH', 'NOW'];
      return `<div class="fs-spot"></div><svg class="fs-mic" viewBox="0 0 100 200"><rect x="38" y="10" width="24" height="44" rx="12" fill="#23262b"/><path d="M30 40a20 20 0 0 0 40 0" stroke="#23262b" stroke-width="5" fill="none"/><path d="M50 60v120M30 186h40" stroke="#23262b" stroke-width="6" stroke-linecap="round"/></svg>
        <div class="fs-signs">${words.map((w, i) => `<span style="--i:${i}">${w}</span>`).join('')}</div>`;
    },
    run(st, later, s) {
      later(() => { st.classList.add('lit'); if (s) { s.tone(80, 0, 0.3, 'sawtooth', 0.01); for (let i = 0; i < 6; i++) s.tick(i * 0.03, 0.03); } }, 200);
      later(() => { st.classList.add('up'); if (s) [0, 0.35, 0.7].forEach(t => s.tick(t, 0.05)); }, 1100);
    },
  };
})();
