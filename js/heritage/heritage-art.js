// California heritage: one little picture per tribute, drawn in a 240 x 160 box like the trip scenes in trips.js.
// heritageArt(id, u) returns the inside of the <svg>; u makes the gradient ids unique when a page shows it twice.
function heritageArt(id, u) {
  const sky = (a, b, c) => `<defs><linearGradient id="hx${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/>${c ? `<stop offset=".65" stop-color="${b}"/><stop offset="1" stop-color="${c}"/>` : `<stop offset="1" stop-color="${b}"/>`}</linearGradient></defs><rect width="240" height="160" fill="url(#hx${u})"/>`;
  const star = (x, y, r, fill) => {
    const p = [];
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; p.push(`${(x + rr * Math.cos(a)).toFixed(1)},${(y + rr * Math.sin(a)).toFixed(1)}`); }
    return `<polygon points="${p.join(' ')}" fill="${fill}"/>`;
  };
  const palm = (x, h, c = '#2a1d3d') => `<path d="M${x} 152c0-${h * 0.6} 2-${h * 0.9} 6-${h}" stroke="${c}" stroke-width="3" fill="none"/><path d="M${x + 6} ${152 - h}c-10-4-18 0-22 6m22-6c-4-8-12-10-18-6m18 6c2-8 8-12 14-12m-14 12c8-2 14 2 16 8" stroke="${c}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  switch (id) {
    case 'hollywood': return sky('#141a33', '#5b3466', '#e9875a') +
      `<g class="hx-beams"><path class="hx-beam" d="M78 150 40 0h26Z" fill="#fff5d0" opacity=".28"/><path class="hx-beam two" d="M178 150 196 0h26Z" fill="#fff5d0" opacity=".24"/></g>
      <g fill="#fff3c4" opacity=".8"><circle cx="30" cy="22" r="1.2"/><circle cx="120" cy="14" r="1"/><circle cx="210" cy="30" r="1.3"/><circle cx="150" cy="40" r="1"/></g>
      <path d="M52 150V96h18V84h8V72h10v12h8v12h18v54Z" fill="#241d45"/><rect x="83" y="40" width="12" height="40" rx="2" fill="#3a2f6b"/>
      <g fill="#f7b733" font-family="DM Sans,sans-serif" font-weight="800" font-size="7" text-anchor="middle"><text x="89" y="50">S</text><text x="89" y="58">T</text><text x="89" y="66">A</text><text x="89" y="74">R</text></g>
      <rect x="48" y="108" width="82" height="13" rx="2" fill="#f7b733"/><g fill="#fff8de">${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => `<circle class="hx-bulb" style="animation-delay:${i * 0.12}s" cx="${53 + i * 8}" cy="114.5" r="1.6"/>`).join('')}</g>
      <rect x="150" y="66" width="32" height="84" rx="16" fill="#2f2860"/><g stroke="#4a3f86" stroke-width="2">${[80, 90, 100, 110, 120, 130, 140].map(y => `<path d="M150 ${y}h32"/>`).join('')}</g>
      <path d="M166 66V42" stroke="#2f2860" stroke-width="2"/><circle class="hx-blink" cx="166" cy="41" r="2.4" fill="#ff4b4b"/>
      ${palm(208, 70)}<rect y="150" width="240" height="10" fill="#2a1d3d"/>${[24, 64, 104, 144, 184, 224].map(x => star(x, 155, 4, '#e88fb0')).join('')}`;
    case 'summer': return sky('#4cc3c9', '#f6a3c0', '#ffd39a') +
      `<g class="hx-spin" style="transform-origin:170px 52px">${Array.from({ length: 12 }, (_, i) => `<path d="M170 52 ${170 + 60 * Math.cos(i * 0.5236)} ${52 + 60 * Math.sin(i * 0.5236)} ${170 + 60 * Math.cos(i * 0.5236 + 0.22)} ${52 + 60 * Math.sin(i * 0.5236 + 0.22)}Z" fill="${['#ff7a3d', '#ffd23f', '#ff5fa2'][i % 3]}" opacity=".55"/>`).join('')}</g>
      <circle cx="170" cy="52" r="20" fill="#ffd23f"/><circle cx="170" cy="52" r="13" fill="#ff7a3d"/><circle cx="170" cy="52" r="6" fill="#ff5fa2"/>
      ${[[14, '#7a4fd6'], [56, '#2fb5a0'], [98, '#ff5fa2'], [140, '#f2a23a']].map(([x, c]) => `<path d="M${x} 150V96l20-18 20 18v54Z" fill="${c}"/><path d="M${x - 2} 97l22-20 22 20" stroke="#fff" stroke-width="3" fill="none"/><rect x="${x + 7}" y="104" width="8" height="12" fill="#fff" opacity=".85"/><rect x="${x + 25}" y="104" width="8" height="12" fill="#fff" opacity=".85"/><rect x="${x + 15}" y="128" width="10" height="22" fill="#5a3a7a"/>`).join('')}
      <rect y="148" width="240" height="12" fill="#5d9a4a"/>${[20, 48, 80, 112, 150, 186, 216].map((x, i) => `<g class="hx-bob" style="animation-delay:${i * 0.3}s">${[0, 1, 2, 3, 4].map(a => `<circle cx="${x + 4 * Math.cos(a * 1.2566)}" cy="${148 + 4 * Math.sin(a * 1.2566)}" r="3" fill="${['#fff', '#ffd23f', '#ff5fa2'][i % 3]}"/>`).join('')}<circle cx="${x}" cy="148" r="2.4" fill="#ff7a3d"/></g>`).join('')}`;
    case 'castro': return sky('#1f2c5c', '#6d4f9c', '#f29a7a') +
      `<path d="M0 118 50 84l40 18 50-34 60 30 40-14v76H0Z" fill="#3a3466" opacity=".8"/>
      <path d="M40 150V60h34v90Z" fill="#2a2148"/><rect x="47" y="56" width="20" height="78" rx="3" fill="#3b2d63" stroke="#ff5a5a" stroke-width="1.5"/>
      <g class="hx-neon" fill="#ffd8d8" font-family="DM Sans,sans-serif" font-weight="800" font-size="10" text-anchor="middle">${[...'CASTRO'].map((c, i) => `<text x="57" y="${70 + i * 11.5}">${c}</text>`).join('')}</g>
      <path d="M150 150V30" stroke="#e8e0f0" stroke-width="2.5"/>
      <g class="hx-wave">${['#e40303', '#ff8c00', '#ffed00', '#008026', '#24408e', '#732982'].map((c, i) => `<path d="M151 ${32 + i * 7}q18 -5 36 0t36 0v7q-18 -5 -36 0t-36 0Z" fill="${c}"/>`).join('')}</g>
      <rect y="150" width="240" height="10" fill="#241c3e"/>`;
    case 'blackcat': return sky('#0d0f24', '#22183f') +
      `<g fill="#fff" opacity=".7"><circle cx="20" cy="18" r="1"/><circle cx="200" cy="24" r="1.2"/><circle cx="130" cy="12" r="1"/></g>
      <path d="M20 150V62h150v88Z" fill="#1a1530"/><rect x="34" y="104" width="56" height="46" fill="#ffb54d" opacity=".25"/><rect x="104" y="104" width="52" height="46" fill="#ffb54d" opacity=".18"/>
      <g class="hx-neon" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <path d="M66 90c-8 0-12-6-12-12s4-10 8-12l-2-8 6 5c2-1 5-1 7 0l6-5-2 8c4 2 8 6 8 12s-5 12-12 12Zm16-4c8 2 14-2 14-8" stroke="#ff4fd8" stroke-width="2.5"/>
        <path d="M100 80h58" stroke="#4fd8ff" stroke-width="2.5"/></g>
      <g class="hx-neon two" fill="#bff3ff" font-family="DM Sans,sans-serif" font-weight="800" font-size="11" letter-spacing="1"><text x="104" y="76">BLACK CAT</text></g>
      ${palm(196, 84, '#0a0818')}<rect y="150" width="240" height="10" fill="#0a0818"/><path d="M0 155h240" stroke="#f7b733" stroke-width="1" stroke-dasharray="10 8" opacity=".6"/>`;
    case 'rail': return sky('#f6c46b', '#fbe7b8') +
      `<path d="M0 104 40 70l30 18 40-36 44 34 36-22 50 30v66H0Z" fill="#b98a5a" opacity=".7"/><path d="M0 120q60-16 120-4t120-8v52H0Z" fill="#c9a26b"/>
      <path d="M86 160 116 108M154 160 124 108" stroke="#5a4532" stroke-width="3"/>${[112, 120, 130, 142, 156].map((y, i) => `<path d="M${118 - (y - 108) * 0.62} ${y}h${4 + (y - 108) * 1.24}" stroke="#7a5a3c" stroke-width="${2 + i * 0.6}"/>`).join('')}
      <g transform="translate(20 70)"><path d="M10 40V18h30V8h10v10h14l6 10v12Z" fill="#3a2a1c"/><path d="M20 18V4h8v14Z" fill="#3a2a1c"/><path d="M18 4h12l-2-4h-8Z" fill="#3a2a1c"/><path d="M70 40l10 6H64Z" fill="#3a2a1c"/><circle cx="22" cy="42" r="7" fill="#5a3a22" stroke="#3a2a1c" stroke-width="2"/><circle cx="46" cy="42" r="7" fill="#5a3a22" stroke="#3a2a1c" stroke-width="2"/><circle cx="64" cy="44" r="4" fill="#3a2a1c"/><circle class="hx-blink" cx="70" cy="22" r="3" fill="#ffe28a"/></g>
      <g class="hx-puff" fill="#fff" opacity=".8"><circle cx="44" cy="62" r="6"/><circle cx="52" cy="52" r="8"/><circle cx="64" cy="44" r="7"/></g>
      <g transform="translate(176 76)"><path d="M0 0h16l-2 50-6 10-6-10Z" fill="#e2b13c" stroke="#9a6d14" stroke-width="1.5"/><path d="M3 6h10" stroke="#fff1b8" stroke-width="1.5"/></g>`;
    case 'chinatown': return sky('#21183a', '#7a2c4f', '#e07a4a') +
      `<path d="M30 150V96h70v54Z" fill="#3a1e2c"/><path d="M18 98q47-14 94 0l-6-8q-41-10-82 0Z" fill="#2f7a5a"/><path d="M42 90V72h46v18" fill="#a8322a"/><path d="M28 74q37-12 74 0l-6-8q-31-8-62 0Z" fill="#2f7a5a"/>
      <path d="M150 150V84h60v66Z" fill="#33192a"/><path d="M140 86q40-12 80 0l-6-8q-34-8-68 0Z" fill="#2f7a5a"/>
      <path d="M0 40q60 26 120 8t120 4" stroke="#1a1020" stroke-width="1.2" fill="none"/>
      ${[[20, 46], [58, 56], [96, 54], [134, 48], [172, 46], [210, 50]].map(([x, y], i) => `<g class="hx-sway" style="transform-origin:${x}px ${y - 6}px;animation-delay:${i * 0.4}s"><path d="M${x} ${y - 6}v4" stroke="#1a1020"/><ellipse cx="${x}" cy="${y + 6}" rx="8" ry="10" fill="#e8402c"/><ellipse cx="${x}" cy="${y + 6}" rx="4" ry="10" fill="#ff7a4a" opacity=".6"/><path d="M${x - 4} ${y - 3}h8M${x - 4} ${y + 15}h8" stroke="#f7c04a" stroke-width="2"/></g>`).join('')}
      <rect y="150" width="240" height="10" fill="#1a1020"/>`;
    case 'watts': return sky('#79b8e0', '#fde6c4') +
      `<g fill="none" stroke="#5b4636" stroke-width="2.2" stroke-linejoin="round">
        <path d="M120 150 128 14 136 150M122 110h12M124 76h8M126 44h4M118 150l10-40 10 40"/>
        <path d="M70 150 80 44 90 150M73 116h14M76 84h8M78 60h4"/><path d="M170 150 178 62 186 150M172 120h12M175 92h6"/>
        <path d="M30 150 36 96 42 150"/><path d="M206 150l6-40 6 40"/></g>
      <g class="hx-glint">${[[128, 30, '#e8402c'], [126, 64, '#2f7fa8'], [131, 96, '#f7b733'], [80, 60, '#2f9a5a'], [82, 96, '#e8402c'], [178, 80, '#7a4fd6'], [180, 110, '#2f7fa8'], [36, 110, '#f7b733'], [212, 124, '#e8402c'], [124, 130, '#2f9a5a']].map(([x, y, c], i) => `<circle cx="${x}" cy="${y}" r="2.6" fill="${c}" style="animation-delay:${i * 0.25}s"/>`).join('')}</g>
      <path d="M0 150h240v10H0Z" fill="#b98a5a"/><path d="M10 150v-14h60v14M150 150v-12h80v12" fill="#d9c3a0"/>`;
    case 'littletokyo': return sky('#f7c6cf', '#fdeedd') +
      `<circle cx="60" cy="56" r="22" fill="#e8546a" opacity=".85"/>
      <path d="M150 150V60h28v90Z" fill="#6b4a3a"/><path d="M140 62h48l-10-14h-28Z" fill="#3a2a22"/><path d="M146 48h36l-4-8h-28Z" fill="#3a2a22"/><path d="M154 70h20v18h-20Z" fill="#fdeedd" opacity=".5"/><path d="M150 100h28M150 124h28" stroke="#3a2a22" stroke-width="2"/>
      <path d="M0 30c40 6 70 22 92 46" stroke="#5a3a2c" stroke-width="3" fill="none"/>
      <g fill="#ffb3c6">${[[20, 34], [36, 38], [52, 46], [66, 54], [80, 64], [44, 30], [74, 48]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5"/>`).join('')}</g>
      <g class="hx-fly">${[[100, 100], [118, 86], [204, 96]].map(([x, y]) => `<path d="M${x} ${y}l10 -6 6 6 10 -10 -4 12 -12 2Z" fill="#fff" stroke="#c9a0a8" stroke-width=".8"/>`).join('')}</g>
      <rect y="150" width="240" height="10" fill="#c9a0a8"/>`;
    case 'chicano': return sky('#f6a65b', '#fde2b8') +
      `<path d="M0 110 60 80l50 16 60-30 70 26v68H0Z" fill="#b8694a" opacity=".6"/>
      <rect x="40" y="86" width="160" height="64" fill="#f3e2c8"/><circle cx="120" cy="122" r="18" fill="#f2a23a"/>${Array.from({ length: 10 }, (_, i) => `<path d="M120 122 ${120 + 34 * Math.cos(i * 0.6283)} ${122 + 34 * Math.sin(i * 0.6283)}" stroke="#e8402c" stroke-width="3"/>`).join('')}<circle cx="120" cy="122" r="12" fill="#e8402c"/><path d="M50 150c10-20 30-26 40-18M190 150c-10-20-30-26-40-18" fill="#2f7a5a"/>
      ${[['#e8407a', '#f7b733', '#2fb5a0', '#7a4fd6', '#e8402c', '#2f62d8'], ['#f7b733', '#2fb5a0', '#e8407a', '#2f62d8', '#7a4fd6', '#e8402c']].map((cs, r) =>
        `<path d="M0 ${18 + r * 30}q120 22 240 0" stroke="#5a3a2c" stroke-width=".8" fill="none"/>${cs.map((c, i) => { const x = 10 + i * 40, y = 20 + r * 30 + Math.sin((i + 0.5) / 6 * Math.PI) * 10; return `<g class="hx-flutter" style="transform-origin:${x + 12}px ${y}px;animation-delay:${(i + r) * 0.2}s"><path d="M${x} ${y}h24v18l-4 4-4-4-4 4-4-4-4 4-4-4Z" fill="${c}"/><circle cx="${x + 12}" cy="${y + 8}" r="3" fill="#fde2b8"/><path d="M${x + 5} ${y + 4}l3 3M${x + 19} ${y + 4}l-3 3" stroke="#fde2b8" stroke-width="2"/></g>`; }).join('')}`).join('')}
      <rect y="150" width="240" height="10" fill="#8a4a32"/>`;
    case 'route66': return sky('#f28c5b', '#fbd38a', '#2c7fa8') +
      `<circle cx="120" cy="104" r="34" fill="#ffd36e" opacity=".9"/><path d="M0 108h240v52H0Z" fill="#2c6f9a"/><path d="M0 118q30-4 60 0t60 0 60 0 60 0" stroke="#fff" stroke-width="1" fill="none" opacity=".4"/>
      <path d="M100 98h140v6H100Z" fill="#5b4636"/>${[110, 132, 154, 176, 198, 220].map(x => `<path d="M${x} 104v30" stroke="#5b4636" stroke-width="3"/>`).join('')}
      <g class="hx-spin slow" style="transform-origin:196px 66px"><circle cx="196" cy="66" r="28" fill="none" stroke="#fff" stroke-width="2"/>${Array.from({ length: 8 }, (_, i) => `<path d="M196 66 ${196 + 28 * Math.cos(i * 0.7854)} ${66 + 28 * Math.sin(i * 0.7854)}" stroke="#fff" stroke-width="1"/>`).join('')}</g><path d="M186 98l10-32 10 32" stroke="#fff" stroke-width="2" fill="none"/>
      <g transform="translate(28 46)"><path d="M18 50v40" stroke="#5b4636" stroke-width="3"/><path d="M0 4c6 2 12 0 18-4 6 4 12 6 18 4l-2 30c-2 10-10 16-16 20-6-4-14-10-16-20Z" fill="#fff" stroke="#23262b" stroke-width="2"/>
        <text x="18" y="18" text-anchor="middle" font-family="DM Sans,sans-serif" font-weight="800" font-size="6" fill="#23262b">US</text><text x="18" y="38" text-anchor="middle" font-family="DM Sans,sans-serif" font-weight="800" font-size="17" fill="#23262b">66</text></g>`;
    case 'berkeley': return sky('#7fb2e0', '#e9f1f6') +
      `<path d="M150 150V40h18v110Z" fill="#e8e0d0"/><path d="M148 40l11-22 11 22Z" fill="#6f8f9a"/><rect x="154" y="48" width="10" height="14" fill="#5a6a72"/><circle cx="159" cy="76" r="4" fill="#fff" stroke="#5a6a72"/>
      <path d="M20 150V96h110v54Z" fill="#efe6d4"/><path d="M14 98h122l-8-12H22Z" fill="#d9ccb2"/>${[30, 46, 62, 78, 94, 110].map(x => `<rect x="${x}" y="100" width="8" height="44" fill="#fffaf0"/>`).join('')}<path d="M16 144h118v6H16Z" fill="#d9ccb2"/>
      <g transform="translate(180 96)"><path d="M0 54V26" stroke="#23262b" stroke-width="2.5"/><rect x="-5" y="10" width="10" height="18" rx="5" fill="#23262b"/><path d="M-8 22a8 8 0 0 0 16 0" stroke="#23262b" stroke-width="2" fill="none"/><path d="M-10 54h20" stroke="#23262b" stroke-width="3"/></g>
      <g class="hx-pulse" fill="none" stroke="#2b4f8c" stroke-width="2" stroke-linecap="round"><path d="M194 100q6 6 0 12"/><path d="M200 94q12 12 0 24"/></g>
      <rect y="150" width="240" height="10" fill="#8aa86b"/>`;
  }
  return sky('#79b8e0', '#fde6c4');
}
