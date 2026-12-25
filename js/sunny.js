// The SolTrans mascots: Sunny the sea otter and Monarch the California grizzly. Otters hold hands so they don't drift
// apart, which is a connection; the grizzly is on the state flag and was gone, like the trains we're putting back.
// Sunny.svg({ mood, hold, float, size, spot, kind }) draws one of them, Sunny.duo({ mood, size }) both: mood 'happy' | 'cheer' | 'sorry' | 'think' | 'sleep'; hold 'ticket' | 'map' | '';
// float: on the water, on its back. One drawing, our own, used by the website and Wave.
const Sunny = (() => {
  'use strict';
  const NOSE = '#3b2620', INK = '#2a1c16', CREAM = '#f6e3c5';
  const LOOK = { otter: ['#8b5a3a', '#6b4129'], bear: ['#b5793f', '#8a5628'] }; // fur, and the darker paws and ears
  let FUR = LOOK.otter[0], DARK = LOOK.otter[1];
  const eye = (x, y, mood) => mood === 'cheer' ? `<path d="M${x - 4} ${y + 1}q4-6 8 0" stroke="${INK}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`
    : mood === 'sleep' ? `<path d="M${x - 4} ${y}q4 4 8 0" stroke="${INK}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`
    : `<ellipse cx="${x}" cy="${y}" rx="3.6" ry="4.6" fill="${INK}"/><circle cx="${x + (mood === 'think' ? 1.8 : 1.2)}" cy="${y - (mood === 'sorry' ? -1 : 1.8)}" r="1.4" fill="#fff"/>`;
  const MOUTH = {
    happy: `<path d="M60 55v3q-4 5-8 1.5M60 58q4 5 8 1.5" stroke="${INK}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`,
    cheer: `<path d="M53 57q7 11 14 0z" fill="${INK}"/><path d="M56.5 61.5q3.5 3 7 0-3.5-2-7 0z" fill="#e8798a"/>`,
    sorry: `<path d="M55 61q5-5 10 0" stroke="${INK}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`,
    think: `<ellipse cx="62" cy="59.5" rx="2.4" ry="2.8" fill="${INK}"/>`,
    sleep: `<path d="M56 58q4 3 8 0" stroke="${INK}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`,
  };
  const paw = (x, y, r = 6.5) => /* drawn when called, so it takes the fur of the animal being drawn */ `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .85}" fill="${DARK}"/>`;
  const arm = (d) => `<path d="${d}" stroke="${FUR}" stroke-width="9" fill="none" stroke-linecap="round"/>`;
  const TICKET = `<g transform="rotate(-6 60 86)"><rect x="42" y="77" width="36" height="20" rx="3" fill="#f7a531"/><rect x="42" y="77" width="36" height="5" rx="2.5" fill="#f0663a"/><path d="M66 82v15" stroke="#fff" stroke-width="1.2" stroke-dasharray="2 2"/><path d="M47 87h14M47 91h10" stroke="#7a4a08" stroke-width="2" stroke-linecap="round"/><circle cx="72" cy="90" r="2.6" fill="#1A5E8A"/></g>`;
  const MAP = `<g transform="rotate(4 60 88)"><path d="M40 78l13 3 14-3 13 3v19l-13-3-14 3-13-3z" fill="#fffaf0" stroke="#c9b48f" stroke-width="1"/><path d="M53 81v19M67 78v19" stroke="#e2d3b5" stroke-width="1"/><path d="M44 92q8-10 16-4t15-6" stroke="#f0663a" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="44" cy="92" r="2" fill="#1A5E8A"/><circle cx="75" cy="82" r="2" fill="#1A5E8A"/></g>`;
  // Two mascots: Sunny the sea otter and Monarch the California grizzly. Each spot shows one of them, the same one for as
  // long as the page is open (so nothing flickers when it draws again), and another mix the next visit.
  const SEED = Math.floor(Math.random() * 1e6);
  const pick = spot => { let h = SEED; for (const c of String(spot)) h = (h * 31 + c.charCodeAt(0)) >>> 0; h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12; return h & 1 ? 'bear' : 'otter'; };
  function svg(o = {}) {
    const mood = o.mood || 'happy', hold = o.hold || '', size = o.size || 96, float = !!o.float, bear = (o.kind || pick(o.spot || mood + hold)) === 'bear';
    [FUR, DARK] = LOOK[bear ? 'bear' : 'otter'];
    // each arm on its own: side by side (duo) the two inner arms are left out and drawn as one, holding hands
    const [armL, armR] = hold ? [arm('M35 78q4 10 13 10'), arm('M85 78q-4 10-13 10')]
      : mood === 'cheer' ? [arm('M36 76q-12-8-14-22') + paw(22, 52), arm('M84 76q12-8 14-22') + paw(98, 52)]
      : mood === 'sorry' ? [arm('M36 80q0-12 8-20') + paw(43, 57, 6), arm('M84 80q0-12-8-20') + paw(77, 57, 6)]
      : mood === 'think' ? [arm('M36 80q-4 8 2 14'), arm('M84 80q2-10-10-16') + paw(73, 63, 6)]
      : [arm('M36 78q-6 8-2 16'), arm('M84 78q6 8 2 16')];
    const arms = (o.no === 'L' ? '' : armL) + (o.no === 'R' ? '' : armR);
    const held = hold === 'ticket' ? TICKET + paw(44, 90, 5.5) + paw(77, 86, 5.5) : hold === 'map' ? MAP + paw(41, 90, 5.5) + paw(80, 91, 5.5) : '';
    const brow = mood === 'sorry' ? `<path d="M43 36l9-3.5M77 36l-9-3.5" stroke="${DARK}" stroke-width="2.2" stroke-linecap="round"/>` : mood === 'think' ? `<path d="M67 31l9-2" stroke="${DARK}" stroke-width="2.2" stroke-linecap="round"/>` : '';
    const extra = mood === 'think' ? `<text x="97" y="30" font-size="22" font-weight="800" fill="#f0663a" font-family="system-ui,sans-serif">?</text>`
      : mood === 'sleep' ? `<text x="92" y="30" font-size="13" font-weight="800" fill="#1A5E8A" font-family="system-ui,sans-serif">z</text><text x="101" y="20" font-size="17" font-weight="800" fill="#1A5E8A" font-family="system-ui,sans-serif">z</text>`
      : mood === 'sorry' ? `<path d="M86 30q3 5 0 8-3-3 0-8z" fill="#7cc4e8"/>` : '';
    const water = float ? `<ellipse cx="60" cy="108" rx="52" ry="9" fill="#7cc4e8" opacity=".55"/><path d="M14 106q8-5 16 0t16 0M74 108q8-5 16 0t16 0" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".9"/>` : `<ellipse cx="60" cy="112" rx="30" ry="4.5" fill="#000" opacity=".12"/>`;
    const open = o.inner ? '<g>' : `<svg class="sunny ${mood}" width="${size}" height="${size}" viewBox="0 0 120 120" aria-hidden="true" focusable="false">`;
    return `${open}${float ? '' : water}
      ${bear ? `<circle cx="86" cy="100" r="6" fill="${DARK}"/><path d="M38 70q22-14 44 0z" fill="${DARK}"/>` : `<path d="M84 96q20 4 22-12 1-6-4-7-3 12-18 9z" fill="${DARK}"/>`}
      <ellipse cx="60" cy="84" rx="27" ry="26" fill="${FUR}"/><ellipse cx="60" cy="88" rx="18" ry="19" fill="${CREAM}"/>
      <ellipse cx="47" cy="109" rx="9" ry="5.5" fill="${DARK}"/><ellipse cx="73" cy="109" rx="9" ry="5.5" fill="${DARK}"/>${float ? water : ''}
      ${bear ? `<circle cx="36" cy="22" r="10" fill="${FUR}"/><circle cx="84" cy="22" r="10" fill="${FUR}"/><circle cx="36" cy="22" r="5" fill="${DARK}"/><circle cx="84" cy="22" r="5" fill="${DARK}"/>`
        : `<circle cx="33" cy="27" r="6" fill="${FUR}"/><circle cx="87" cy="27" r="6" fill="${FUR}"/><circle cx="33" cy="27" r="2.8" fill="${DARK}"/><circle cx="87" cy="27" r="2.8" fill="${DARK}"/>`}
      <ellipse cx="60" cy="44" rx="31" ry="27" fill="${FUR}"/>${bear ? `<ellipse cx="60" cy="55" rx="15" ry="12" fill="${CREAM}"/>` : `<path d="M60 30q22 0 25 18 0 20-25 20T35 48q3-18 25-18z" fill="${CREAM}"/>`}
      ${brow}${eye(48, 42, mood)}${eye(72, 42, mood)}
      <path d="M54.5 49.5q5.5-3 11 0-1 6.5-5.5 6.500t-5.5-6.500z" fill="${NOSE}"/><ellipse cx="58.5" cy="51" rx="1.6" ry="1" fill="#fff" opacity=".5"/>
      ${MOUTH[mood] || MOUTH.happy}
      ${bear ? '' : `<g fill="${DARK}"><circle cx="45" cy="55" r="1"/><circle cx="41.5" cy="58" r="1"/><circle cx="46" cy="59.5" r="1"/><circle cx="75" cy="55" r="1"/><circle cx="78.5" cy="58" r="1"/><circle cx="74" cy="59.5" r="1"/></g>`}
      <ellipse cx="40" cy="52" rx="4" ry="2.6" fill="#f2a58c" opacity=".55"/><ellipse cx="80" cy="52" rx="4" ry="2.6" fill="#f2a58c" opacity=".55"/>
      <g fill="none" stroke-width="5.5" stroke-linecap="butt"><path d="M39 67.5q5 4 10.5 5" stroke="#f7a531"/><path d="M49.5 72.5q5 1.200 10.5 1.200" stroke="#f0663a"/><path d="M60 73.700q5.500 0 10.5-1.200" stroke="#b04c31"/><path d="M70.5 72.5q5.500-1 10.5-5" stroke="#1A5E8A"/></g>
      <path d="M72 73l1.5 11 5-2.5 3.5 3-4-13z" fill="#1A5E8A"/>
      ${arms}${held}${o.quiet ? '' : extra}${o.inner ? '</g>' : '</svg>'}`;
  }
  // both of them, hand in hand: Monarch on the left, Sunny on the right. mood 'cheer' | 'happy' | 'think' (Sunny has the map)
  function duo(o = {}) {
    const mood = o.mood || 'happy', size = o.size || 110, map = mood === 'think';
    const sol = svg({ kind: 'bear', mood, no: 'R', inner: true, quiet: true }), sunny = svg({ kind: 'otter', mood, hold: map ? 'map' : '', no: map ? '' : 'L', inner: true });
    [FUR, DARK] = LOOK.bear; const a = map ? arm('M84 78q10 6 22 2') : arm('M84 78q10 12 20 6');
    [FUR, DARK] = LOOK.otter; const b = map ? '' : `<path d="M118 78q-8 12-16 6" stroke="${FUR}" stroke-width="9" fill="none" stroke-linecap="round"/>`;
    return `<svg class="sunny duo ${mood}" width="${size * 1.6}" height="${size}" viewBox="0 0 192 120" aria-hidden="true" focusable="false"><g transform="translate(-4 -8) scale(1.07)">${sol}</g><g transform="translate(76 0)">${sunny}</g>
      ${map ? `<g transform="translate(-4 -8) scale(1.07)">${a}</g>` : `<g transform="translate(-4 -8) scale(1.07)">${a}</g>${b}<ellipse cx="104" cy="86" rx="7" ry="6" fill="#7a4c2c"/>`}</svg>`;
  }
  return { svg, duo, pick };
})();
