// A hidden page in Wave: tap the version in Settings five times. Three railways SolTrans learned from, and the city it's for.
// The drawings are our own, not anyone's logo.
const Thanks = (() => {
  'use strict';
  let taps = 0, last = 0;
  // one more tap: true once it's five in a row
  function tap(now = Date.now()) { taps = now - last < 1500 ? taps + 1 : 1; last = now; if (taps < 5) return false; taps = 0; return true; }

  // a station clock whose second hand waits at the top for the minute, as they do in Switzerland: once around in 58.5 seconds
  const hand = (now = new Date()) => { const s = now.getSeconds() + now.getMilliseconds() / 1000; return Math.min(360, s / 58.5 * 360); };
  const minutes = (now = new Date()) => [now.getHours() % 12 * 30 + now.getMinutes() / 2, now.getMinutes() * 6];
  const clockArt = () => { const [h, m] = minutes(); return `<svg class="th-clock" viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="38" fill="#0f3550"/><circle cx="40" cy="40" r="33.5" fill="#fffcf6"/>
    ${Array.from({ length: 60 }, (_, i) => `<path d="M40 ${i % 5 ? 9.5 : 9.5}v${i % 5 ? 2.5 : 7}" stroke="#23262b" stroke-width="${i % 5 ? .8 : 2.4}" transform="rotate(${i * 6} 40 40)"/>`).join('')}
    <path data-h="h" d="M40 46V22" stroke="#23262b" stroke-width="4.4" transform="rotate(${h} 40 40)"/><path data-h="m" d="M40 47V13" stroke="#23262b" stroke-width="3.2" transform="rotate(${m} 40 40)"/>
    <g data-h="s" transform="rotate(${hand()} 40 40)"><path d="M40 49V22" stroke="#e0562f" stroke-width="1.4"/><circle cx="40" cy="20" r="3.6" fill="#e0562f"/></g></svg>`; };
  const tunnelArt = `<svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="38" fill="#e8dcc6"/><circle cx="40" cy="40" r="31" fill="#1b2430"/><path d="M40 9a31 31 0 0 1 0 62M40 14a26 26 0 0 0 0 52" stroke="#3a4757" stroke-width="1.5" fill="none"/>
    <path d="M20 62V36q0-19 20-19t20 19v26z" fill="#f8f3e8"/><path d="M20 62V48h40v14z" fill="#b04c31"/><path d="M24 44V36q0-13 11-15v23zM56 44V36q0-13-11-15v23z" fill="#23323f"/><path d="M36.5 21h7v41h-7z" fill="#1A5E8A"/><path d="M38 25h4v16h-4z" fill="#23323f"/><circle cx="26" cy="54" r="3" fill="#ffe9a8"/><circle cx="54" cy="54" r="3" fill="#ffe9a8"/><path d="M12 64h56l-5 5H17z" fill="#0d141b"/></svg>`;
  const tilesArt = (() => { const C = ['#c0392b', '#cf4a37', '#b63427', '#d65a45']; let t = ''; for (let y = 0; y < 10; y++) for (let x = 0; x < 10; x++) t += `<rect x="${x * 8 + .5}" y="${y * 8 + .5}" width="7" height="7" rx=".8" fill="${C[(x * 7 + y * 5 + x * y) % 4]}"/>`;
    return `<svg viewBox="0 0 80 80" aria-hidden="true"><defs><clipPath id="thc"><circle cx="40" cy="40" r="38"/></clipPath></defs><g clip-path="url(#thc)"><path d="M0 0h80v80H0z" fill="#8f2419"/>${t}<path d="M0 30h80v20H0z" fill="#fffcf6"/><path d="M0 62h80v18H0z" fill="#cfc6b6"/><path d="M0 62h80v3H0z" fill="#f7a531"/></g><text x="40" y="45.5" text-anchor="middle" font-size="15" font-weight="800" fill="#23262b">陽光</text></svg>`; })();
  const CITIES = [
    ['Zurich', 'Swiss Federal Railways', 'For the clock that waits for the minute, and connections that wait for you. Four minutes to change is enough when everything runs on time.', clockArt],
    ['London', 'Transport for London', 'For a map that made a whole city make sense, and for proving a railway can have a style of its own.', () => tunnelArt],
    ['Hong Kong', 'MTR', 'For a train that\'s always just about to come, and stations you know by the color of their walls.', () => tilesArt],
  ];
  function html(closeIcon) {
    return `<div class="veil" data-x="thanks-close"></div><section class="pop thanks" role="dialog" aria-modal="true" aria-labelledby="thT"><button class="pop-x" data-x="thanks-close" aria-label="Close">${closeIcon}</button>
      <div class="pop-body"><h2 id="thT">Thank you</h2><p class="sub">SolTrans learned from the best.</p>
        ${CITIES.map(([c, who, why, art]) => `<div class="th">${art()}<div><h3>${c}</h3><small translate="no">${who}</small><p>${why}</p></div></div>`).join('')}
        <p class="th-la"><b>And Los Angeles.</b> <span>Every corridor here once had a train. We're putting them back.</span></p>
        <div class="th-duo">${Sunny.duo({ size: 96 })}<p><b>Sunny &amp; Monarch</b> <span>say hi. One holds hands so nobody drifts off. The other is named after the bear on the California flag.</span></p></div>
        <p class="th-by">SolTrans isn't connected to any of them. Just a fan.</p></div></section>`;
  }
  // the clock runs as long as the page is open. Without motion only the hands for hours and minutes move
  function run(root) {
    const el = root.querySelector('.th-clock'); if (!el) return;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, set = (k, a) => el.querySelector(`[data-h="${k}"]`).setAttribute('transform', `rotate(${a} 40 40)`);
    if (calm) el.querySelector('[data-h="s"]').remove();
    const tick = () => { if (!el.isConnected) return; const [h, m] = minutes(); set('h', h); set('m', m); if (calm) setTimeout(tick, 1000); else { set('s', hand()); requestAnimationFrame(tick); } };
    tick();
  }
  return { tap, html, run, hand };
})();
