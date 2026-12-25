// California heritage: stations that remember something (the list is in heritage-data.js, the pictures in heritage-art.js,
// the tap-to-play moments in heritage-moments.js).
//
//   On a heritage station's page: its own picture in the header, and a bronze heritage marker with the story and a
//   button that plays its moment. Opening the page stamps your heritage passport (kept in this browser).
//   #heritage is the Heritage Line: every tribute as a stop on one line, in the order history put them, with your stamps.
//   In June (Pride Month) the header carries a rainbow.
(function () {
  'use strict';
  const es = () => window.SOLTRANS_LANG === 'es-US';
  const L = pair => (es() ? pair[1] : pair[0]);
  const T = (en, sp) => (es() ? sp : en);
  let uid = 0;
  const svg = (id, cls = '') => `<svg ${cls ? `class="${cls}" ` : ''}viewBox="0 0 240 160" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${heritageArt(id, 'h' + (++uid))}</svg>`;

  // ---------- which station is which tribute ----------
  let KEYS = null;
  function keys() {
    if (KEYS) return KEYS;
    KEYS = new Map();
    for (const h of HERITAGE) { const k = Object.keys(AT).find(x => stName(x) === h.station); if (k !== undefined) KEYS.set(h.id, k); }
    return KEYS;
  }
  const list = () => HERITAGE.filter(h => keys().has(h.id));
  const at = k => { const p = placeKeys(k); return list().find(h => p.includes(keys().get(h.id))) || null; };
  const byId = id => HERITAGE.find(h => h.id === id);
  const number = h => String(list().indexOf(h) + 1).padStart(2, '0');

  // ---------- the passport ----------
  const KEY = 'soltrans.heritage';
  const stamps = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
  function visit(h) {
    const s = stamps();
    if (s[h.id]) return false;
    s[h.id] = new Date().toISOString().slice(0, 10);
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {}
    return true;
  }
  const today = () => { const d = new Date(); return `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

  // a round rubber stamp: the picture in the middle, the title around the top, the year and station around the bottom
  function stampSVG(h, on) {
    const u = 's' + (++uid);
    const top = L(h.title).replace(/^(The|La|El) /, '').replace(/^Golden Age of /, '').replace(/^Época de Oro de /, '').toUpperCase(), bottom = `${h.year} · ${h.station}`.toUpperCase();
    return `<svg class="hx-stamp ${on ? 'on' : ''}" viewBox="0 0 120 120" style="--c:${h.color}" aria-label="${esc(L(h.title))}${on ? '' : T(' (not collected yet)', ' (aún sin sello)')}">
      <defs><path id="${u}t" d="M18 60a42 42 0 0 1 84 0"/><path id="${u}b" d="M10 60a50 50 0 0 0 100 0"/><clipPath id="${u}c"><circle cx="60" cy="60" r="29"/></clipPath></defs>
      <circle cx="60" cy="60" r="57" class="r1"/><circle cx="60" cy="60" r="31" class="r2"/>
      <text class="t"><textPath href="#${u}t" startOffset="50%" text-anchor="middle" style="font-size:${Math.min(9, 150 / top.length).toFixed(1)}px">${esc(top)}</textPath></text>
      <text class="t b"><textPath href="#${u}b" startOffset="50%" text-anchor="middle">${esc(bottom)}</textPath></text>
      <g clip-path="url(#${u}c)"><svg x="17" y="31" width="86" height="58" viewBox="0 0 240 160" preserveAspectRatio="xMidYMid slice">${heritageArt(h.id, u)}</svg></g></svg>`;
  }

  // ---------- on the station page ----------
  const crest = `<svg class="hx-crest" viewBox="0 0 64 34" aria-hidden="true"><path d="M5 30c0-5 2-9 6-11 3-5 9-8 17-8 6 0 10 2 15 1 3-1 6-3 9-2 3 1 4 3 4 6-1 2-3 2-5 3 1 3 1 7 0 9h-4l-1-5c-3 1-7 1-10 0l-1 5h-4l-1-6c-4 0-8 0-12-1l-2 7h-4l-1-6c-2 1-4 3-4 5Z"/><path d="M10 6l1.6 3.4 3.7.4-2.8 2.5.8 3.7L10 14.2 6.7 16l.8-3.7-2.8-2.5 3.7-.4Z"/></svg>`;
  // ---------- songs ----------
  const q = s => encodeURIComponent(`${s.title} ${s.artist === 'Traditional' || /^from /.test(s.artist) ? '' : s.artist}`.trim());
  const songLinks = s => `<a class="hx-sp" href="https://open.spotify.com/search/${q(s)}" target="_blank" rel="noopener" title="Spotify"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11"/><path d="M6.5 9.2c3.8-1.1 8-.8 11 1M7.2 12.3c3.1-.9 6.5-.6 9 .9M7.8 15.2c2.5-.6 5-.4 7.2.8" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round"/></svg>Spotify</a>
    <a class="hx-yt" href="https://www.youtube.com/results?search_query=${q(s)}" target="_blank" rel="noopener" title="YouTube"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="1" y="4" width="22" height="16" rx="5"/><path d="M10 8.5v7l6-3.5Z" fill="#fff"/></svg>YouTube</a>`;
  const by = s => `${esc(s.artist === 'Traditional' ? T('Traditional', 'Tradicional') : s.artist.replace(/^from /, T('from ', 'de ')))}${s.year ? ` · ${s.year}` : ''}`;
  // a record on the turntable: the song, who sang it, why it belongs here, and where to hear it
  function songHTML(id, kind = '', head = null, s = HERITAGE_SONGS[id]) {
    if (!s) return '';
    const h = byId(id);
    return `<div class="hx-song ${kind}" style="--c:${h ? h.color : '#e0662f'}">
      <div class="hx-vinyl" aria-hidden="true"><i></i></div>
      <div class="hx-song-t"><small>${head || T('The soundtrack', 'La banda sonora')}</small><b>${esc(s.title)}</b><span>${by(s)}</span>${kind === 'plate' ? '' : `<p>${esc(L(s.why))}</p>`}</div>
      <div class="hx-song-b">${songLinks(s)}</div></div>`;
  }
  // the Heritage Line page's mixtape: every song on one cassette
  function mixtapeHTML(stops) {
    return `<div class="hx-tape card"><div class="hx-cass" aria-hidden="true"><div class="hx-cass-label"><b>${T('California, by heart', 'California, de memoria')}</b><span>${T('Side A · 1848 → 1978', 'Cara A · 1848 → 1978')}</span></div>
        <div class="hx-reels"><i></i><i></i></div></div>
      <ol class="hx-tracks">${stops.filter(h => HERITAGE_SONGS[h.id]).map(h => { const s = HERITAGE_SONGS[h.id]; return `<li style="--c:${h.color}">
        <div><b>${esc(s.title)}</b><span>${by(s)} · ${esc(L(h.title))}</span></div><div class="hx-song-b">${songLinks(s)}</div></li>`; }).join('')}</ol></div>`;
  }
  // on a journey's results: coming into San Francisco from outside, the city says hello (and where to put the flowers);
  // going to a heritage station, its song comes along
  const inSF = k => { const [, la, lo] = ST[k]; return la > 37.70 && la < 37.835 && lo > -122.52 && lo < -122.35; };
  function tripHTML(from, to) {
    if (from === null || to === null) return '';
    const h = at(to);
    if ((inSF(to) && !inSF(from)) || (h && h.id === 'summer')) {
      const flowers = Array.from({ length: 14 }, (_, i) => `<svg viewBox="-20 -20 40 40" style="--i:${i}">${[0, 1, 2, 3, 4, 5].map(a => `<ellipse cx="0" cy="-10" rx="6" ry="10" fill="${['#ff5fa2', '#ffd23f', '#ff7a3d', '#7a4fd6', '#2fb5a0', '#fff'][i % 6]}" transform="rotate(${a * 60})"/>`).join('')}<circle r="6" fill="${i % 6 === 1 ? '#ff7a3d' : '#ffd23f'}"/></svg>`).join('');
      return `<div class="hx-sf card"><div class="hx-garland" aria-hidden="true">${flowers}</div>
        <div class="hx-sf-in"><div class="hx-sf-h">${T('Coming to San Francisco?', '¿Vienes a San Francisco?')}</div>
          <p>${T('Be sure to wear some flowers in your hair. This one has been the city\'s welcome song since the Summer of Love.', 'No olvides ponerte flores en el pelo. Esta es la canción de bienvenida de la ciudad desde el Verano del Amor.')}</p>
          ${songHTML('summer', 'trip', T('Play it on the way', 'Ponla en el camino'))}</div></div>`;
    }
    return h ? `<div class="hx-trip card">${songHTML(h.id, 'trip', T(`Soundtrack for ${h.station}`, `Banda sonora para ${h.station}`))}</div>` : '';
  }

  function plaqueHTML(h) {
    const got = stamps(), n = list().filter(x => got[x.id]).length;
    const onDay = h.day === today();
    return `<section class="hx-plaque" style="--c:${h.color}">
      <div class="hx-plate">
        <div class="hx-plate-top">${crest}<span>${T('SolTrans heritage marker', 'Marcador de patrimonio SolTrans')} · No. ${number(h)}</span></div>
        <div class="hx-plate-pic">${svg(h.id)}</div>
        ${onDay ? `<div class="hx-today">${T('On this day', 'Un día como hoy')}</div>` : ''}
        <h2>${esc(L(h.title))}</h2>
        <div class="hx-era">${esc(L(h.era))}</div>
        <p>${esc(L(h.text))}</p>
        ${songHTML(h.id, 'plate')}
        <div class="hx-acts"><button class="hx-play" type="button" data-hx-play="${h.id}"><span aria-hidden="true">▶</span> ${esc(L(h.act))}</button>
          <a href="#heritage">${T('The Heritage Line', 'La Línea del Patrimonio')} · ${T(`${n} of ${list().length} stamps`, `${n} de ${list().length} sellos`)}</a></div>
      </div>
      <div class="hx-slot">${stampSVG(h, !!got[h.id])}</div>
    </section>`;
  }
  // called by renderStation after the page is drawn: stamp the passport, with a thump the first time
  function stationShown(k) {
    const h = at(k);
    if (!h || !visit(h)) return;
    const s = document.querySelector('.hx-slot .hx-stamp');
    if (!s) return;
    s.classList.add('on', 'fresh');
    const a = document.querySelector('.hx-plaque .hx-acts a');
    if (a) { const got = stamps(), n = list().filter(x => got[x.id]).length; a.textContent = `${T('The Heritage Line', 'La Línea del Patrimonio')} · ${T(`${n} of ${list().length} stamps`, `${n} de ${list().length} sellos`)}`; }
  }

  // ---------- the Heritage Line page ----------
  function page() {
    const got = stamps(), all = list(), n = all.filter(h => got[h.id]).length;
    const stops = [...all].sort((a, b) => a.year - b.year);
    setMain(`<div class="page-head hx-head"><div class="eyebrow">${T('Heritage trail', 'Ruta del patrimonio')}</div>
        <h1>${T('California, by heart', 'California, de memoria')}</h1>
        <p>${T('Some stations stand where history happened. Ride to them, read their markers, play their moments, and collect a stamp at every one.',
          'Algunas estaciones están donde pasó la historia. Viaja hasta ellas, lee sus marcadores, revive sus momentos y junta un sello en cada una.')}</p></div>
      <div class="hx-pass card"><div class="hx-pass-head"><div><b>${T('Your heritage passport', 'Tu pasaporte del patrimonio')}</b>
          <span>${n === all.length ? T('Every stamp. California thanks you.', 'Todos los sellos. California te lo agradece.') : T(`${n} of ${all.length} stamps · open a station page to collect its stamp`, `${n} de ${all.length} sellos · abre la página de una estación para conseguir su sello`)}</span></div>
          <div class="hx-bar"><i style="width:${(n / all.length * 100).toFixed(1)}%"></i></div></div>
        <div class="hx-stamps">${stops.map(h => `<a href="#station=${keys().get(h.id)}" title="${esc(L(h.title))} · ${esc(h.station)}">${stampSVG(h, !!got[h.id])}</a>`).join('')}</div></div>
      <div class="hx-line card"><h3><span class="hx-lb">H</span>${T('The Heritage Line', 'La Línea del Patrimonio')} <small>${stops[0].year} → ${stops[stops.length - 1].year} · ${T(`${stops.length} stops`, `${stops.length} paradas`)}</small></h3>
        <ol>${stops.map(h => `<li class="hx-stop ${got[h.id] ? 'got' : ''}" style="--c:${h.color}">
          <div class="hx-y">${h.year}</div><div class="hx-rail"><i></i></div>
          <a class="hx-pic" href="#station=${keys().get(h.id)}" tabindex="-1" aria-hidden="true">${svg(h.id)}</a>
          <div class="hx-info"><a href="#station=${keys().get(h.id)}"><b>${esc(L(h.title))}</b></a><span class="hx-st">${esc(h.station)} · ${esc(L(h.era))}</span>
            <p>${esc(L(h.text).split('. ')[0])}.</p>
            <button class="hx-play sm" type="button" data-hx-play="${h.id}"><span aria-hidden="true">▶</span> ${esc(L(h.act))}</button></div></li>`).join('')}</ol></div>
      <h2 class="sec-h">${T('The mixtape', 'El casete')} <small>${T('a song for every stop', 'una canción para cada parada')}</small></h2>
      ${mixtapeHTML(stops)}`);
  }

  // Pride Month: a rainbow along the bottom of the header, all June
  document.addEventListener('DOMContentLoaded', () => { if (new Date().getMonth() === 5) document.body.classList.add('pride'); });

  window.renderHeritage = page;
  window.Heritage = { at, plaqueHTML, stationShown, byId, songHTML, tripHTML, keyOf: id => keys().get(id), sceneHTML: h => `<div class="head-scene hx-scene" aria-hidden="true">${svg(h.id)}</div>` };
})();
