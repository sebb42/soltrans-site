// Easter eggs: Los Angeles, 2016. The Expo Line reached the ocean, everybody was out catching something, and the sunsets were pink.
//
//  - Type 2016 in Wave's search: the 2016 look, on or off. Once found it's also a switch in Settings.
//  - Griffith Observatory as an end of a trip after dark: the stars come out, and two people dance on the hill.
//  - A trip to the Lakers' arena that leaves or arrives at 8:24 PM is purple and gold.
//  - Now and then something wild sits on the network map (more often with the 2016 look on). Tap it to catch it. Three to find.
//  - Around sunset the sky on the home screen glows.
//
// wave.js asks LA16 at each of these places; nothing here is needed for a trip. Everything drawn here is our own.
const LA16 = (() => {
  'use strict';
  const LOOK = 'soltrans.la2016', FOUND = 'soltrans.critters';
  const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, put = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- the look ----------
  const on = () => get(LOOK) === 'on', known = () => get(LOOK) !== null; // known: found once, so Settings may show it
  const apply = () => { if (on()) document.documentElement.dataset.year = '2016'; else delete document.documentElement.dataset.year; };
  function toggle() { put(LOOK, on() ? 'off' : 'on'); apply(); return on(); }
  const search = q => q.trim() !== '2016' ? '' : `<div class="list"><button class="hit la16" data-x="la2016"><b>Los Angeles, 2016</b><small>${on() ? 'Back to today' : 'The train just reached the beach. Tap to go there.'}</small></button></div>`;

  // ---------- the sun over Los Angeles ----------
  // when it sets that day, in seconds of LA's clock (good to a few minutes)
  function sunset(now = new Date()) {
    const day = Math.round((Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - Date.UTC(now.getFullYear(), 0, 0)) / 864e5), rad = Math.PI / 180, B = 2 * Math.PI * (day - 81) / 365;
    const dec = 23.45 * rad * Math.sin(B), eot = 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B), lat = 34.05 * rad;
    const half = Math.acos((Math.sin(-.833 * rad) - Math.sin(lat) * Math.sin(dec)) / (Math.cos(lat) * Math.cos(dec))) / rad; // degrees from noon to sunset
    // summer time: from the second Sunday of March to the first Sunday of November
    const sun = (m, n) => { const d = new Date(now.getFullYear(), m, 1); return new Date(now.getFullYear(), m, 1 + (7 - d.getDay()) % 7 + 7 * (n - 1), 2); };
    const dst = now >= sun(2, 2) && now < sun(10, 1) ? 3600 : 0;
    return Math.round(12 * 3600 - (-118.25 + 120) * 240 - eot * 60 + half * 240 + dst);
  }
  const secs = d => d.getHours() * 3600 + d.getMinutes() * 60 + d.getSeconds();
  const golden = (now = new Date()) => { const d = secs(now) - sunset(now); return d > -3000 && d < 1200; }; // from 50 minutes before to 20 after
  const dark = (T, now = new Date()) => { const t = ((T % 86400) + 86400) % 86400; return t > sunset(now) + 1500 || t < 5 * 3600; };

  // ---------- 8:24 PM ----------
  const mamba = (j, to) => typeof to === 'string' && isPlace(to) && endName(to) === 'Crypto.com Arena' && [doorDep(j), doorArr(j)].some(t => clock(t) === clock(20 * 3600 + 24 * 60));

  // ---------- the hill at night ----------
  let sky = null, shown = '';
  function hill(a, b, T) {
    const at = [a, b].some(x => typeof x === 'string' && isPlace(x) && endName(x) === 'Griffith Observatory');
    if (!at || !dark(T)) { shown = ''; if (sky) { sky.remove(); sky = null; } return; }
    if (shown === `${a}|${b}`) return; // once per search, not at every change of the time
    shown = `${a}|${b}`;
    if (sky) sky.remove();
    const star = n => { const r = Math.sin(n * 91.7) * 1e4, s = Math.sin(n * 47.3) * 1e4, x = (r - Math.floor(r)) * 390, y = (s - Math.floor(s)) * 430; return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(.7 + n % 4 * .45).toFixed(2)}" style="animation-delay:${(n % 9 * .23).toFixed(2)}s"/>`; };
    const el = sky = document.createElement('div');
    el.className = 'la-night'; el.setAttribute('aria-hidden', 'true');
    el.innerHTML = `<svg class="stars" viewBox="0 0 390 430" preserveAspectRatio="xMidYMin slice">${Array.from({ length: 70 }, (_, n) => star(n + 1)).join('')}</svg>
      <svg class="hill" viewBox="0 0 390 190" preserveAspectRatio="xMidYMax slice">
        <defs><linearGradient id="hg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b2163"/><stop offset="1" stop-color="#120d33"/></linearGradient><radialGradient id="hl"><stop offset="0" stop-color="#ffe3a1" stop-opacity=".75"/><stop offset="1" stop-color="#ffe3a1" stop-opacity="0"/></radialGradient></defs>
        <g fill="#ffd98a" opacity=".8">${Array.from({ length: 46 }, (_, n) => `<rect x="${n * 8.6}" y="${150 + n * 37 % 17}" width="1.8" height="1.8"/>`).join('')}</g>
        <path d="M0 112Q60 78 128 84T262 118T390 96V190H0Z" fill="url(#hg)"/>
        <g fill="#0f0a2b"><path d="M44 88V71h74v18zM70 71V62a11 11 0 0 1 22 0v9zM47 71v-5a7 7 0 0 1 14 0v5zM101 71v-5a7 7 0 0 1 14 0v5z"/></g><g fill="#ffd98a">${[50, 58, 77, 84, 104, 111].map(x => `<rect x="${x}" y="76" width="2.6" height="7" rx="1.3"/>`).join('')}</g>
        <circle cx="286" cy="66" r="44" fill="url(#hl)"/><path d="M286 117V64M286 66q0-6 6-6" stroke="#0f0a2b" stroke-width="2.4" fill="none"/><circle cx="293" cy="62" r="4" fill="#ffe9b8"/>
        <g class="pair"><g class="her"><circle cx="239" cy="77.5" r="3.7" fill="#8a4a2c"/><path d="M236 82h6l1.5 11 7 14q-11 5-22 0l6-14z" fill="#ffd23f"/><path d="M241 84l9-7M237 84l-9-5M236 108l-3 11M243 108l5 10" stroke="#c98a63" stroke-width="2" stroke-linecap="round"/></g>
          <g class="him"><circle cx="258" cy="73" r="3.8" fill="#5a3a28"/><path d="M254.5 78h7l1 18h-9z" fill="#f4f0e8"/><path d="M257.5 78h1.600l.6 9-1.4 2-1.4-2z" fill="#1c2340"/><path d="M255 81l-5-4M261 81l9-6" stroke="#f4f0e8" stroke-width="2.2" stroke-linecap="round"/><path d="M256 96l-5 21M260 96l7 20" stroke="#2a3157" stroke-width="3.2" stroke-linecap="round"/></g></g>
      </svg>`;
    document.querySelector('.phone').appendChild(el);
    setTimeout(() => { el.classList.add('bye'); setTimeout(() => { el.remove(); if (sky === el) sky = null; }, 900); }, 5500);
  }
  if (typeof addEventListener === 'function') addEventListener('hashchange', () => { if (sky && !/^#?plan\/results/.test(location.hash.slice(1))) { sky.remove(); sky = null; } });

  // ---------- something wild ----------
  // a round body, a face and something of its own; all three live in LA
  const eyes = (x, y, d) => [x - d, x + d].map(cx => `<ellipse cx="${cx}" cy="${y}" rx="3" ry="4" fill="#23192e"/><circle cx="${cx + 1}" cy="${y - 1.5}" r="1.2" fill="#fff"/>`).join('');
  const CRITTERS = [
    { id: 'coyolo', name: 'Coyolo', svg: `<path d="M17 25L13 5l15 11zM47 25L51 5 36 16z" fill="#c9854e"/><path d="M18 19l-2-9 7 6zM46 19l2-9-7 6z" fill="#f6c9b0"/><ellipse cx="32" cy="36" rx="20" ry="19" fill="#d99a5f"/><path d="M32 30q11 8 9 16-4 8-9 8t-9-8q-2-8 9-16z" fill="#fbe9d2"/>${eyes(32, 34, 9)}<ellipse cx="32" cy="42" rx="3.4" ry="2.4" fill="#23192e"/><path d="M32 44v2q-3 3-5 1M32 46q3 3 5 1" stroke="#23192e" stroke-width="1.3" fill="none" stroke-linecap="round"/>` },
    { id: 'pelly', name: 'Pelly', svg: `<ellipse cx="29" cy="35" rx="19" ry="20" fill="#8fb7cf"/><path d="M12 34q-7 6-5 15 8-1 13-8z" fill="#6b97b3"/><ellipse cx="27" cy="43" rx="12" ry="10" fill="#f3f7f8"/><path d="M27 15q-3-8 3-10 0 5 5 9z" fill="#6b97b3"/>${eyes(31, 29, 7)}<path d="M36 34l24 1q-3 13-15 13-8-3-9-14z" fill="#f7a531"/><path d="M36 34l24 1-23 4z" fill="#e0783a"/><path d="M22 54v5m-3 0h6M34 54v5m-3 0h6" stroke="#e0783a" stroke-width="2.2" stroke-linecap="round"/>` },
    { id: 'pumita', name: 'Pumita', svg: `<path d="M50 48q13-2 9-16" stroke="#b98a5e" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="16" cy="19" r="7" fill="#b98a5e"/><circle cx="48" cy="19" r="7" fill="#b98a5e"/><circle cx="16" cy="19" r="3.5" fill="#f2c6b4"/><circle cx="48" cy="19" r="3.5" fill="#f2c6b4"/><ellipse cx="32" cy="35" rx="21" ry="20" fill="#d3a676"/><ellipse cx="32" cy="43" rx="10" ry="7.5" fill="#fbf0df"/>${eyes(32, 33, 9)}<path d="M29 40h6l-3 3.500z" fill="#8a4a4a"/><path d="M32 43.500q-3 4-5 1.500M32 43.500q3 4 5 1.5" stroke="#23192e" stroke-width="1.3" fill="none" stroke-linecap="round"/><path d="M20 52q12 7 24 0" stroke="#1A5E8A" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="32" cy="56" r="3" fill="#f7a531"/>` },
  ];
  const found = () => { try { const l = JSON.parse(get(FOUND) || '[]'); return CRITTERS.filter(c => l.includes(c.id)); } catch (e) { return []; } };
  const draw = c => `<svg viewBox="0 0 64 64" aria-hidden="true">${c.svg}</svg>`;
  // on the network map, where you're looking. lucky: a number from 0 to 1. caught(critter, how many, is it new)
  function wild(map, caught, lucky = Math.random()) {
    if (lucky >= (on() ? 1 / 3 : 1 / 12)) return null;
    const left = CRITTERS.filter(c => !found().includes(c)), pool = left.length ? left : CRITTERS, c = pool[Math.floor(Math.random() * pool.length)];
    const z = map.getSize(), at = map.containerPointToLatLng([z.x * (.2 + Math.random() * .6), z.y * (.28 + Math.random() * .35)]);
    const m = window.L.marker(at, { keyboard: true, title: 'Something wild', alt: 'Something wild', zIndexOffset: 1000, icon: window.L.divIcon({ className: 'critter', html: `<i class="ring"></i><span>${draw(c)}</span>`, iconSize: [58, 58], iconAnchor: [29, 50] }) });
    setTimeout(() => { if (map._container && map._container.isConnected) m.addTo(map); }, 1200);
    let done = false;
    m.on('click', e => {
      if (e.originalEvent) window.L.DomEvent.stop(e.originalEvent);
      if (done) return; done = true;
      const was = found(), fresh = !was.includes(c);
      if (fresh) put(FOUND, JSON.stringify([...was, c].map(x => x.id)));
      m.getElement().classList.add('caught');
      setTimeout(() => m.remove(), calm() ? 300 : 1100);
      caught(c, found().length, fresh);
    });
    return m;
  }
  const settings = () => { const f = found(); return `${known() ? `<button class="set sw-row" data-x="la2016" role="switch" aria-checked="${on()}"><span><b>Los Angeles, 2016</b><small>Pink sunsets, and more to find on the map</small></span><i class="sw ${on() ? 'on' : ''}"></i></button>` : ''}${
    f.length ? `<div class="set"><span><b>Seen in the wild</b><small>${f.length} / ${CRITTERS.length}</small></span><span class="critters">${CRITTERS.map(c => f.includes(c) ? `<i title="${c.name}">${draw(c)}</i>` : '<i class="none">?</i>').join('')}</span></div>` : ''}`; };

  if (typeof document !== 'undefined' && document.documentElement && document.documentElement.dataset) apply();
  return { on, toggle, search, sunset, golden, dark, mamba, hill, wild, settings, CRITTERS };
})();
