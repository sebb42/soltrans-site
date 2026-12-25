// Split-flap departure boards, shared by the website (index.html) and the Wave app (wave.html).
//
// Every digit of a time, a delay, the minutes to go and a board's clock sits on its own flap tile. When one changes,
// the drum turns: the top half of the old character falls and the bottom half of the next swings down, one
// character at a time and always forward (so 3 -> 2 runs 4, 5 … 9, 0, 1, 2, as on a real board). Destinations,
// platforms and "now" flip through the alphabet as they come in.
//
// Pages opt in with attributes, nothing else:
//   data-flap="<row selector>"   on a board's container: each row's .tm, .late, .in, .dest, .plat and .now cells flip
//   data-flap-clock              on a clock: its digits sit on tiles and turn over when the time changes
// When a board is redrawn, only what changed since the last drawing turns over (when a train leaves, the rows below
// move up and flip). A board drawn for the first time cascades in from the top.
//
// The tiles are there without GSAP or with reduced motion too; they just don't move.
(function () {
  'use strict';
  const STEP = 0.07; // seconds per flap
  const DIG = '0123456789', ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const motion = () => !!window.gsap && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const textNodes = el => [...el.childNodes].filter(n => n.nodeType === 3);
  const digitsOf = el => el ? textNodes(el).map(n => n.textContent).join('').replace(/\D/g, '') : '';
  const textOf = el => el ? el.textContent.trim() : '';

  // the characters a drum shows on its way from `from` to `to`, ending on `to` ([] if nothing changes)
  function drum(from, to, fresh, max) {
    const up = to.toUpperCase(), set = DIG.includes(up) ? DIG : ABC, ti = set.indexOf(up);
    if (ti < 0) return from === to ? [] : [to];
    const fi = from == null ? -1 : set.indexOf(from.toUpperCase());
    if (fi === ti) return [];
    const n = Math.min(fi >= 0 ? (ti - fi + set.length) % set.length : rand(...fresh), max);
    const seq = [];
    for (let k = n - 1; k >= 0; k--) seq.push(set[(ti - k + set.length * 2) % set.length]);
    return to === up ? seq : seq.map(c => c.toLowerCase());
  }
  const failsafe = (tl, secs) => setTimeout(() => tl.progress(1), secs * 1000 + 400); // never leave a board half-flipped

  // one tile turns through seq, starting from the character `cur`
  function turn(tile, cur, seq, delay) {
    const to = seq[seq.length - 1];
    tile.innerHTML = '<i class="sf-z"></i><i class="sf-t"></i><i class="sf-b"></i><i class="sf-ft"></i><i class="sf-fb"></i>';
    const [z, t, b, ft, fb] = tile.children;
    z.textContent = to; t.textContent = b.textContent = ft.textContent = cur;
    gsap.set([ft, fb], { transformPerspective: 220, transformOrigin: '50% 50%' });
    gsap.set(fb, { rotationX: 90 });
    const tl = gsap.timeline({ delay, onComplete: () => { tile.textContent = to; } });
    let prev = cur;
    seq.forEach((next, k) => {
      const was = prev, last = k === seq.length - 1;
      tl.call(() => { t.textContent = next; ft.textContent = was; b.textContent = was; fb.textContent = next; })
        .fromTo(ft, { rotationX: 0 }, { rotationX: -90, duration: STEP / 2, ease: 'power1.in', immediateRender: false })
        .fromTo(fb, { rotationX: 90 }, { rotationX: 0, duration: last ? STEP * 1.4 : STEP / 2, ease: last ? 'bounce.out' : 'power1.out', immediateRender: false });
      prev = next;
    });
    failsafe(tl, delay + seq.length * STEP + STEP);
  }

  // put each digit of el's own text on a tile; with a delay, the tiles that changed since oldDigits turn over
  function tiles(el, oldDigits, delay) {
    if (!el) return;
    const made = [];
    textNodes(el).forEach(node => {
      if (!/\d/.test(node.textContent)) return;
      const frag = document.createDocumentFragment();
      for (const ch of node.textContent) {
        if (/\d/.test(ch)) {
          const s = document.createElement('span');
          s.className = 'sf'; s.textContent = ch; frag.appendChild(s); made.push(s);
        } else frag.appendChild(document.createTextNode(ch));
      }
      node.replaceWith(frag);
    });
    if (delay == null) return;
    made.forEach((tile, k) => {
      const from = oldDigits == null ? null : (oldDigits[oldDigits.length - (made.length - k)] ?? null);
      const seq = drum(from, tile.textContent, [3, 7], 10);
      if (seq.length) turn(tile, from ?? ' ', seq, delay + k * 0.05);
    });
  }

  // names, platforms, "now": every character flips through the drum until it lands
  function letters(el, oldText, delay) {
    if (!el || delay == null) return;
    const text = el.textContent;
    el.textContent = '';
    const chars = [];
    text.split(/(\s+)/).forEach(part => {
      if (!part) return;
      if (/^\s+$/.test(part)) return el.appendChild(document.createTextNode(part));
      const w = document.createElement('span');
      w.className = 'sc-w';
      for (const ch of part) {
        const s = document.createElement('span');
        s.className = 'sc'; s.textContent = ch; w.appendChild(s); chars.push(s);
      }
      el.appendChild(w);
    });
    const widths = chars.map(s => s.getBoundingClientRect().width); // hold each letter's width so nothing jiggles
    chars.forEach((s, k) => { s.style.width = widths[k] + 'px'; });
    const tl = gsap.timeline({ delay, onComplete: () => { el.textContent = text; } });
    let end = 0;
    chars.forEach((s, k) => {
      const to = s.textContent, from = oldText?.[k] ?? null;
      const seq = drum(from, to, [2, 6], 6);
      if (!seq.length) return;
      s.textContent = from ?? ' ';
      let at = k * 0.03;
      seq.forEach(next => {
        tl.to(s, { scaleY: 0, duration: STEP / 2, ease: 'power1.in' }, at)
          .call(() => { s.textContent = next; }, null, at + STEP / 2)
          .to(s, { scaleY: 1, duration: STEP / 2, ease: 'power1.out' }, at + STEP / 2);
        at += STEP;
      });
      end = Math.max(end, at);
    });
    failsafe(tl, delay + end);
  }

  // ---------- boards ----------
  const seen = new WeakMap(); // board container -> { first row element, what each row showed }
  const read = row => ({
    tm: digitsOf(row.querySelector('.tm')), late: digitsOf(row.querySelector('.late')), inn: digitsOf(row.querySelector('.in')),
    dest: textOf(row.querySelector('.dest')), plat: textOf(row.querySelector('.plat')), now: textOf(row.querySelector('.now')),
  });
  function board(box) {
    const rows = [...box.querySelectorAll(box.dataset.flap)];
    const before = seen.get(box);
    if (before && before.first === rows[0]) return; // our own tiles, not a new drawing
    const now = rows.map(read);
    seen.set(box, { first: rows[0], rows: now });
    const move = motion();
    rows.forEach((row, i) => {
      const old = before?.rows[i], cur = now[i];
      const d = move ? (old ? i * 0.04 : Math.min(i, 12) * 0.06) : null;
      tiles(row.querySelector('.tm'), old ? old.tm : null, d);
      tiles(row.querySelector('.late'), old ? old.late : null, d == null ? null : d + 0.1);
      tiles(row.querySelector('.in'), old ? old.inn : null, d == null ? null : d + 0.12);
      if (!old || cur.dest !== old.dest) letters(row.querySelector('.dest'), old ? old.dest : null, d == null ? null : d + 0.08);
      if (!old || cur.plat !== old.plat) letters(row.querySelector('.plat'), old ? old.plat : null, d == null ? null : d + 0.1);
      if (cur.now && (!old || cur.now !== old.now)) letters(row.querySelector('.now'), old ? old.now : null, d == null ? null : d + 0.12);
    });
  }

  // ---------- clocks ----------
  const lastClock = new WeakMap(); // clock element -> its digits last time
  function clockEl(el) {
    if (!textNodes(el).some(n => /\d/.test(n.textContent))) return; // already on tiles
    const old = lastClock.has(el) ? lastClock.get(el) : null;
    lastClock.set(el, digitsOf(el));
    tiles(el, old, motion() ? 0 : null);
  }

  let queued = false;
  function scan() {
    queued = false;
    document.querySelectorAll('[data-flap]').forEach(board);
    document.querySelectorAll('[data-flap-clock]').forEach(clockEl);
  }
  const start = () => {
    new MutationObserver(() => { if (!queued) { queued = true; requestAnimationFrame(scan); } })
      .observe(document.body, { childList: true, subtree: true, characterData: true });
    scan();
  };
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
