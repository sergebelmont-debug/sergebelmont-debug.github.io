'use strict';
// Les décors : un paysage SVG fixe + des particules sur canvas.
const Decors = (() => {
  let uid = 0;
  const svg = (defs, corps, cadrage = 'xMidYMid') => `<svg viewBox="0 0 800 1000" preserveAspectRatio="${cadrage} slice" aria-hidden="true"><defs>${defs}</defs>${corps}</svg>`;
  const ciel = (id, ...c) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${c.map(([o, k]) => `<stop offset="${o}" stop-color="${k}"/>`).join('')}</linearGradient>`;

  function rose(cx, cy, r, g) {
    let s = '';
    const rangs = [[9, 1, 0], [8, .8, 20], [7, .61, 5], [5, .43, 30], [4, .27, 10]];
    rangs.forEach(([n, k, dec], i) => {
      for (let j = 0; j < n; j++) {
        const R = r * k, a = dec + j * 360 / n;
        s += `<path transform="translate(${cx} ${cy}) rotate(${a})" fill="url(#${g}${i % 2})" stroke="#6b0820" stroke-opacity=".28" stroke-width="2" d="M0 ${R * .1}C${-R * .62} ${-R * .1} ${-R * .6} ${-R * .95} ${-R * .08} ${-R * .97}C${R * .1} ${-R * 1.05} ${R * .66} ${-R * .86} ${R * .5} ${-R * .3}C${R * .4} ${-R * .02} ${R * .2} ${R * .1} 0 ${R * .1}Z"/>`;
      }
    });
    return s + `<path transform="translate(${cx} ${cy})" d="M${-r * .1} ${r * .02}C${-r * .1} ${-r * .13} ${r * .12} ${-r * .13} ${r * .1} 0C${r * .08} ${r * .1} ${-r * .04} ${r * .09} ${-r * .03} 0" fill="none" stroke="#6b0820" stroke-width="${r * .025}" stroke-linecap="round"/>`;
  }
  const feuille = (x, y, a, k) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})"><path d="M0 0C40-90 40-190 0-270C-60-190-60-80 0 0Z" fill="#1f5a3c"/><path d="M0 0C40-90 40-190 0-270Z" fill="#35784f"/></g>`;

  const dessins = {
    roses(i) {
      return svg(ciel('r' + i, [0, '#8f1238'], [1, '#e0607a']) + ciel('p' + i + '0', [0, '#ff6f86'], [1, '#b3123c']) + ciel('p' + i + '1', [0, '#f2446a'], [1, '#8f0c30']),
        `<rect width="800" height="1000" fill="url(#r${i})"/><circle cx="250" cy="170" r="300" fill="#fff" opacity=".07"/><circle cx="250" cy="170" r="180" fill="#fff" opacity=".07"/>` +
        feuille(330, 330, -62, 1.05) + feuille(560, 360, 60, 1) + feuille(640, 200, 25, .8) +
        rose(450, 215, 215, 'p' + i) + feuille(130, 900, -30, .9) + rose(70, 880, 170, 'p' + i) + rose(760, 840, 150, 'p' + i));
    },
    etoiles(i) {
      let fen = '';
      [[118, 770], [160, 790], [206, 772], [250, 800], [610, 800], [660, 782]].forEach(([x, y]) => fen += `<path d="M${x - 18} ${y + 32}v-26l18-16 18 16v26Z" fill="#0c1534"/><rect x="${x - 5}" y="${y + 10}" width="10" height="13" fill="#ffd27a"/>`);
      return svg(ciel('n' + i, [0, '#0a1440'], [.55, '#28418d'], [.8, '#9a6aa6'], [1, '#f0a07e']),
        `<rect width="800" height="1000" fill="url(#n${i})"/><circle cx="590" cy="190" r="150" fill="#fff" opacity=".06"/><path d="M640 118a88 88 0 1 0 24 128a72 72 0 0 1-24-128Z" fill="#ffe9b8"/>` +
        `<path d="M0 790C150 700 270 760 400 735C560 700 660 740 800 690V1000H0Z" fill="#35407f"/>${fen}<path d="M0 850C170 780 330 850 470 820C620 790 700 820 800 790V1000H0Z" fill="#17214f"/><path d="M0 930C200 880 460 940 800 880V1000H0Z" fill="#0a1130"/>`);
    },
    fete(i) {
      let toits = '';
      [[0, 800, 120, 70], [105, 770, 130, 60], [225, 815, 120, 50], [690, 790, 130, 60]].forEach(([x, y, l, h]) => {
        toits += `<path d="M${x} 1000V${y + h}l14-${h}h${l - 28}l14 ${h}V1000Z" fill="#241043"/><rect x="${x + l * .6}" y="${y - 28}" width="16" height="34" fill="#241043"/>`;
        for (let k = 0; k < 3; k++) toits += `<rect x="${x + 22 + k * (l - 44) / 3}" y="${y + h + 22}" width="13" height="22" fill="#ffcf78" opacity="${k === 1 ? .35 : .95}"/>`;
      });
      return svg(ciel('f' + i, [0, '#171048'], [.5, '#5b2477'], [.82, '#d9527a'], [1, '#ffab73']) + ciel('t' + i, [0, '#ffdf9a'], [1, '#c9683f']),
        `<rect width="800" height="1000" fill="url(#f${i})"/><path d="M0 850C140 800 300 830 430 810C590 790 700 830 800 800V1000H0Z" fill="#6d2a70"/>` +
        `<path fill="url(#t${i})" d="M452 930Q537 740 551 500L557 262h6L569 500Q583 740 668 930H618Q604 842 560 842Q516 842 502 930Z"/><path d="M560 262v-46" stroke="#ffdf9a" stroke-width="4"/>` +
        `<path d="M500 762h120v16H500ZM526 612h68v13h-68ZM546 420h28v8h-28Z" fill="#fff0c4"/><path d="M523 750L584 640M597 750L536 640M538 604L573 510M582 604L547 510" stroke="#7a2f55" stroke-width="5" opacity=".6"/>` + toits +
        `<path d="M0 950C240 910 520 960 800 915V1000H0Z" fill="#160a2e"/>`);
    },
    village(i) {
      const maison = (x, y, l, h, t) => `<path d="M${x} ${y}V${y - h}H${x + l}V${y}Z" fill="${t}"/><path d="M${x + l * .68} ${y - h - 8}v-58h20v46Z" fill="#33283f"/><path d="M${x - 14} ${y - h + 6}L${x + l / 2} ${y - h - l * .5}L${x + l + 14} ${y - h + 6}Z" fill="#f4f8ff"/><path d="M${x - 14} ${y - h + 6}H${x + l + 14}v9H${x - 14}Z" fill="#b9cbec"/>` +
        [.16, .6].map(k => `<rect class="clin" style="animation-duration:${5 + x % 5}s" x="${x + l * k}" y="${y - h + 30}" width="${l * .24}" height="${l * .28}" rx="3" fill="#ffd27a"/><path d="M${x + l * (k + .12)} ${y - h + 30}v${l * .28}M${x + l * k} ${y - h + 30 + l * .14}h${l * .24}" stroke="#7a4a32" stroke-width="3"/>`).join('');
      const pin = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-9 0h18v-34h-18Z" fill="#2a2036"/>` +
        [[0, 74, 90], [-52, 60, 84], [-100, 44, 76]].map(([b, l, h]) => `<path d="M${-l} ${b - 24}Q0 ${b - 6} ${l} ${b - 24}L0 ${b - 24 - h}Z" fill="#1c4a54"/><path d="M${-l * .62} ${b - 24 - h * .38}Q${-l * .3} ${b - h * .52} 0 ${b - 24 - h * .4}Q${l * .3} ${b - h * .52} ${l * .62} ${b - 24 - h * .38}L0 ${b - 24 - h}Z" fill="#eef5ff"/>`).join('') + '</g>';
      return svg(ciel('v' + i, [0, '#071034'], [.4, '#1f3a82'], [.62, '#6f86c8']) + ciel('w' + i, [0, '#f5f9ff'], [1, '#a9bfe8']) + `<radialGradient id="h${i}"><stop offset="0" stop-color="#ffe9b0" stop-opacity=".75"/><stop offset="1" stop-color="#ffe9b0" stop-opacity="0"/></radialGradient>`,
        `<rect width="800" height="1000" fill="url(#v${i})"/><circle cx="545" cy="150" r="150" fill="url(#h${i})"/><path class="clin" style="animation-duration:4s" d="M545 40L554 138L625 150L554 162L545 290L536 162L465 150L536 138Z" fill="#fff3cf"/>` +
        `<path d="M0 470C120 390 220 440 330 400C470 350 600 430 800 370V700H0Z" fill="#8ea5dc"/><path d="M0 560C200 490 420 540 800 480V800H0Z" fill="#c9d8f5"/>` +
        maison(70, 590, 112, 78, '#8a4f4a') + maison(560, 575, 118, 84, '#75506b') + maison(690, 610, 100, 70, '#8a4f4a') +
        `<path d="M300 600V450H470V600Z" fill="#a9785f"/><path d="M286 456L385 366L484 456Z" fill="#f4f8ff"/><path d="M342 460V300H428V460Z" fill="#b98a6c"/><path d="M330 304L385 176L440 304Z" fill="#f4f8ff"/><path d="M385 182v-42M371 154h28" stroke="#ffe2a0" stroke-width="6"/><path d="M366 372v-28a19 19 0 0 1 38 0v28Z" fill="#ffd27a"/><path d="M360 600v-62a25 25 0 0 1 50 0v62Z" fill="#ffc261"/><circle cx="385" cy="428" r="17" fill="#ffd27a"/>` +
        `<path d="M0 620C180 570 330 610 470 592C620 575 700 610 800 590V1000H0Z" fill="url(#w${i})"/><path d="M360 598C350 700 470 760 380 1000H520C560 800 430 720 410 598Z" fill="#ffe6b8" opacity=".5"/>` +
        pin(255, 640, .7) + pin(528, 636, .62) + pin(60, 760, 1.25) + pin(740, 780, 1.35) + `<path d="M0 860C200 800 520 880 800 820V1000H0Z" fill="#dfe9fc"/>`);
    },
    sapin(i) {
      const C = ['#ffd766', '#ff6f7f', '#fff4d8', '#7fd0ff']; let arbre = '', deco = '';
      [[830, 330, 250], [690, 280, 230], [550, 226, 215], [415, 168, 200], [295, 108, 165]].forEach(([y, l, h], n) => {
        let bord = `M400 ${y - h}C${400 + l * .25} ${y - h * .5} ${400 + l * .7} ${y - h * .2} ${400 + l} ${y}`;
        for (let k = 0; k < 6; k++) { const x = 400 + l - (k + 1) * l / 3; bord += `Q${x + l / 6} ${y + 46} ${x} ${y + (k === 5 ? 0 : 14)}`; }
        arbre += `<path d="${bord}C${400 - l * .7} ${y - h * .2} ${400 - l * .25} ${y - h * .5} 400 ${y - h}Z" fill="${n % 2 ? '#1d6b48' : '#175a3d'}" stroke="#0b3a28" stroke-opacity=".5" stroke-width="3"/>`;
        const L = l * .78, yy = y - h * .24, q = 4 + (4 - n) * 2;
        deco += `<path d="M${400 - L} ${yy}Q400 ${yy + 78} ${400 + L} ${yy}" fill="none" stroke="#e9b949" stroke-width="4" opacity=".75"/>`;
        for (let k = 0; k <= q; k++) { const u = k / q, x = 400 - L + 2 * L * u, z = yy + 156 * u * (1 - u); deco += `<g class="clin" style="animation-delay:${-(k * .7 + n * .4) % 2.4}s"><circle cx="${x}" cy="${z}" r="17" fill="${C[(k + n) % 4]}" opacity=".25"/><circle cx="${x}" cy="${z}" r="7.5" fill="${C[(k + n) % 4]}"/></g>`; }
        [-.5, .08, .56].forEach((u, k) => { if (n === 4 && k !== 1) return; const x = 400 + l * u, z = y - 6 + (k === 1 ? 8 : 0); deco += `<circle cx="${x}" cy="${z}" r="${21 - n * 1.5}" fill="${['#d8263f', '#e9b949', '#c9d9ee'][(k + n) % 3]}"/><circle cx="${x - 6}" cy="${z - 7}" r="5" fill="#fff" opacity=".7"/>`; });
      });
      const cadeau = (x, y, l, h, a, b) => `<path d="M${x} ${y}h${l}v${-h}h${-l}Z" fill="${a}"/><path d="M${x + l * .42} ${y}h${l * .16}v${-h}h${-l * .16}Z" fill="${b}"/><path d="M${x + l / 2} ${y - h}c-50-44-66 6 0 0c66 6 50-44 0 0Z" fill="none" stroke="${b}" stroke-width="9"/>`;
      return svg(ciel('m' + i, [0, '#4c0d22'], [.75, '#8f2636'], [1, '#6b1a2b']) + `<radialGradient id="g${i}"><stop offset="0" stop-color="#ffcf7a" stop-opacity=".6"/><stop offset="1" stop-color="#ffcf7a" stop-opacity="0"/></radialGradient>`,
        `<rect width="800" height="1000" fill="url(#m${i})"/><path d="M0 890H800V1000H0Z" fill="#4a2018"/><circle cx="400" cy="330" r="460" fill="url(#g${i})"/><path d="M365 930V820h70v110Z" fill="#5a3322"/>${arbre}${deco}` +
        `<circle cx="400" cy="118" r="110" fill="url(#g${i})"/><path d="M400 48L418 99L472 100L429 133L444 185L400 154L356 185L371 133L328 100L382 99Z" fill="#ffdc73" stroke="#fff3c9" stroke-width="4" stroke-linejoin="round"/>` +
        cadeau(110, 950, 130, 100, '#f0dfc0', '#c22a42') + cadeau(255, 965, 100, 74, '#c22a42', '#ffd766') + cadeau(520, 960, 160, 116, '#24617a', '#ffe7ad'));
    },
    cheminee(i) {
      let briques = '', houx = '';
      for (let y = 0, r = 0; y < 1000; y += 44, r++) for (let x = r % 2 ? -50 : 0; x < 800; x += 100) briques += `<rect x="${x + 3}" y="${y + 3}" width="94" height="38" rx="4" fill="${['#7d3a2c', '#8a4433', '#733327'][(x / 50 + r * 2) % 3 | 0]}"/>`;
      for (let k = 0; k <= 26; k++) { const u = k / 26, x = 70 + 660 * u, y = 262 + 34 * Math.abs(Math.sin(u * Math.PI * 3)); houx += `<path d="M${x - 30} ${y + 10}Q${x} ${y - 34} ${x + 30} ${y + 12}Q${x} ${y + 30} ${x - 30} ${y + 10}Z" fill="${k % 2 ? '#1d6b48' : '#2b8257'}"/>`; if (k % 2) houx += `<circle class="clin" style="animation-delay:${-k * .3}s" cx="${x}" cy="${y + 8}" r="9" fill="#ffe08a"/>`; else houx += `<circle cx="${x + 8}" cy="${y + 2}" r="8" fill="#d8263f"/>`; }
      const bas = (x, a) => `<path d="M${x} 292h58v96c0 14 44 18 44 46c0 26-34 30-58 22c-30-10-44-24-44-52Z" fill="${a}"/><path d="M${x - 6} 284h70v30h-70Z" fill="#fff6e8"/>`;
      const bougie = (x, h) => `<circle cx="${x}" cy="${212 - h}" r="60" fill="url(#k${i})"/><path d="M${x - 16} 226v${-h}h32v${h}Z" fill="#fff1d6"/><path class="flamme" d="M${x} ${168 - h}c16 26 14 48 0 50c-14-2-16-24 0-50Z" fill="#ffc64f"/>`;
      const fl = (x, y, l, h, c) => `<path class="flamme" style="animation-delay:${-(x % 7) / 6}s" d="M${x} ${y - h}C${x + l * .2} ${y - h * .62} ${x + l * .62} ${y - h * .5} ${x + l * .5} ${y - h * .16}Q${x + l * .4} ${y} ${x} ${y}Q${x - l * .4} ${y} ${x - l * .5} ${y - h * .18}C${x - l * .6} ${y - h * .46} ${x - l * .1} ${y - h * .6} ${x} ${y - h}Z" fill="${c}"/>`;
      return svg(`<radialGradient id="k${i}"><stop offset="0" stop-color="#ffd27a" stop-opacity=".75"/><stop offset="1" stop-color="#ffb04a" stop-opacity="0"/></radialGradient>` + ciel('o' + i, [0, '#1c0a0a'], [1, '#5a1c0c']) + ciel('b' + i, [0, '#8a5531'], [1, '#5a321c']),
        `<rect width="800" height="1000" fill="#4f2119"/>${briques}<rect width="800" height="1000" fill="#1a0508" opacity=".3"/>` +
        `<path d="M170 850V470Q170 350 400 350Q630 350 630 470V850Z" fill="url(#o${i})" stroke="#c9a184" stroke-width="22"/><circle cx="400" cy="680" r="330" fill="url(#k${i})"/>` +
        fl(320, 815, 170, 300, '#f2622a') + fl(480, 815, 180, 330, '#f2622a') + fl(400, 815, 210, 400, '#ff8a2e') + fl(350, 815, 110, 210, '#ffbe45') + fl(450, 815, 120, 230, '#ffbe45') + fl(400, 815, 90, 170, '#fff0b0') +
        `<path d="M240 800L550 836M560 800L250 836" stroke="#4a2715" stroke-width="38" stroke-linecap="round"/><path d="M0 860H800V1000H0Z" fill="#6d5a52"/><path d="M0 860H800v14H0Z" fill="#927c71"/>` +
        `<path d="M30 226H770v44H30Z" fill="url(#b${i})"/><path d="M30 226H770v9H30Z" fill="#b57a4b"/>` + bas(92, '#c22a42') + bas(610, '#24704e') + houx + bougie(290, 74) + bougie(345, 48) + bougie(545, 62));
    },
    nouvelan(i) {
      const X = 400, Y = 300, rad = a => (a - 90) * Math.PI / 180, pt = (r, a) => `${(X + r * Math.cos(rad(a))).toFixed(1)} ${(Y + r * Math.sin(rad(a))).toFixed(1)}`;
      let tours = '', reperes = '', gerbes = '';
      // Les toits de la ville, fenêtres allumées
      [[0, 660, 96], [88, 610, 74], [156, 690, 90], [240, 640, 70], [500, 650, 82], [574, 700, 80], [646, 615, 76], [716, 670, 90]].forEach(([x, y, l], n) => {
        tours += `<path d="M${x} 1000V${y}L${x + l / 2} ${y - (n % 2 ? 58 : 34)}L${x + l} ${y}V1000Z" fill="${n % 2 ? '#0c1b45' : '#10235a'}"/>`;
        for (let r = 0; r < 4; r++) for (let k = 0; k < 2; k++) if ((n + r * 2 + k) % 3) tours += `<rect ${(n + r) % 4 ? '' : 'class="clin" style="animation-duration:5s"'} x="${x + l * (.24 + k * .32)}" y="${y + 26 + r * 50}" width="13" height="20" rx="2" fill="#ffd27a" opacity=".9"/>`;
      });
      ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((n, k) => { const a = k * 30; reperes += `<text transform="translate(${pt(109, a)}) rotate(${a > 90 && a < 270 ? a + 180 : a})" text-anchor="middle" dominant-baseline="central" font-family="'Cormorant Garamond',Georgia,serif" font-weight="700" font-size="${k ? 31 : 40}" fill="${k ? '#3a2418' : '#a51237'}">${n}</text>`; });
      for (let k = 0; k < 60; k++) reperes += `<path d="M${pt(136, k * 6)}L${pt(k % 5 ? 131 : 126, k * 6)}" stroke="#8a5a1e" stroke-width="${k % 5 ? 1.6 : 4}"/>`;
      // Quelques gerbes fixes : elles restent visibles dans la vignette et sans animation
      [[150, 190, 105, '#ffd27a'], [655, 150, 118, '#ff9fb6'], [700, 420, 78, '#bfe3ff'], [95, 430, 74, '#fff0c4']].forEach(([x, y, R, c]) => { for (let k = 0; k < 28; k++) { const a = k * Math.PI / 14, r = R * (k % 2 ? 1 : .68), u = Math.cos(a), v = Math.sin(a); gerbes += `<path d="M${(x + u * r * .3).toFixed(1)} ${(y + v * r * .3).toFixed(1)}L${(x + u * r).toFixed(1)} ${(y + v * r + 5).toFixed(1)}" stroke="${c}" stroke-width="3"/><circle cx="${(x + u * r * 1.09).toFixed(1)}" cy="${(y + v * r * 1.09 + 6).toFixed(1)}" r="3.2" fill="${c}"/>`; } });
      const coupe = (x, a, s) => `<g transform="translate(${x} 700) rotate(${a}) scale(${s} 1)"><path d="M-34 -96C-36 0 -24 58 0 62C24 58 36 0 34 -96Z" fill="#eaf3ff" opacity=".28"/><path d="M-33 -52C-32 14 -20 52 0 56C20 52 32 14 33 -52Z" fill="url(#c${i})"/><ellipse cy="-52" rx="33" ry="7" fill="#fff3cf"/><path d="M-34 -96C-36 0 -24 58 0 62C24 58 36 0 34 -96" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="3"/><ellipse cy="-96" rx="34" ry="7" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="3"/><path d="M0 62V196" stroke="#e6f0ff" stroke-width="6"/><ellipse cy="200" rx="44" ry="9" fill="#e6f0ff" opacity=".85"/><path d="M-22 -40C-22 0 -16 26 -8 38" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="5" stroke-linecap="round"/>${[[8, 20, 4], [-4, -8, 3], [14, -26, 3.5], [2, 40, 3], [-12, 10, 2.6]].map(([u, v, r], k) => `<circle class="clin" style="animation-delay:${-k * .5}s" cx="${u}" cy="${v}" r="${r}" fill="#fff8dd"/>`).join('')}</g>`;
      return svg(ciel('a' + i, [0, '#050b2c'], [.45, '#14307a'], [.72, '#4a4a9c'], [1, '#c98a86']) + ciel('d' + i, [0, '#fff0b8'], [.5, '#e0a93f'], [1, '#93601c']) + ciel('c' + i, [0, '#ffe08a'], [1, '#e9a02f']) + `<radialGradient id="e${i}"><stop offset="0" stop-color="#fffdf4"/><stop offset="1" stop-color="#f6e3b6"/></radialGradient><radialGradient id="l${i}"><stop offset=".45" stop-color="#ffd98a" stop-opacity=".6"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient>`,
        `<rect width="800" height="1000" fill="url(#a${i})"/><g opacity=".75" stroke-linecap="round">${gerbes}</g><circle cx="${X}" cy="${Y}" r="330" fill="url(#l${i})"/>${tours}` +
        `<path d="M282 1000V500L252 470V446H548V470L518 500V1000Z" fill="#1a2c66"/><path d="M252 446H548V470H252Z" fill="#2b4390"/><path d="M322 1000V640a78 78 0 0 1 156 0V1000Z" fill="#0c1b45"/>` +
        `<path d="M400 62L424 128H376Z" fill="url(#d${i})"/><circle cx="400" cy="58" r="11" fill="#ffe9a8"/><circle cx="${X}" cy="${Y}" r="176" fill="#0c1b45"/><circle cx="${X}" cy="${Y}" r="168" fill="url(#d${i})"/><circle cx="${X}" cy="${Y}" r="146" fill="#7a4b14"/><circle cx="${X}" cy="${Y}" r="141" fill="url(#e${i})"/>${reperes}` +
        `<path class="aig-h" d="M391 312L394 232L382 226L400 192L418 226L406 232L409 312Z" fill="#2a1710"/><path class="aig-m" d="M394 326L396 190L400 168L404 190L406 326Z" fill="#a51237"/><circle cx="${X}" cy="${Y}" r="13" fill="url(#d${i})" stroke="#7a4b14" stroke-width="3"/>` +
        coupe(352, 13, 1) + coupe(448, -13, -1) + `<g class="clin" fill="#fff6d4"><path d="M400 566L406 592L432 598L406 604L400 630L394 604L368 598L394 592Z"/></g>` +
        `<path d="M0 925C220 885 560 945 800 900V1000H0Z" fill="#070f30"/>`, 'xMidYMin');
    }
  };

  const calme = matchMedia('(prefers-reduced-motion:reduce)');
  const al = (a, b) => a + Math.random() * (b - a);

  const particules = {
    roses(l, h) {
      const n = Math.round(Math.min(34, 12 + l / 40)), u = Math.max(9, Math.min(l, h) / 34);
      const p = Array.from({ length: n }, () => ({ x: al(0, l), y: al(-h, h), t: al(.6, 1.4) * u, v: al(28, 62), a: al(0, 6), w: al(-1, 1), c: ['#ff9aab', '#ffc3cb', '#e63a62'][Math.random() * 3 | 0] }));
      return (c, dt, T) => p.forEach(q => {
        q.y += q.v * dt; q.a += q.w * dt; if (q.y > h + 30) { q.y = -30; q.x = al(0, l); }
        c.save(); c.translate(q.x + Math.sin(T + q.w * 5) * 24, q.y); c.rotate(q.a); c.scale(1, .55 + .4 * Math.sin(T * 1.4 + q.v));
        c.fillStyle = q.c; c.beginPath(); c.moveTo(0, q.t); c.bezierCurveTo(-q.t * 1.3, 0, -q.t * .8, -q.t, 0, -q.t * .7); c.bezierCurveTo(q.t * .8, -q.t, q.t * 1.3, 0, 0, q.t); c.fill(); c.restore();
      });
    },
    etoiles(l, h) {
      const p = Array.from({ length: Math.round(Math.min(170, 60 + l * h / 6000)) }, () => ({ x: al(0, l), y: Math.pow(Math.random(), 1.3) * h * .7, r: al(.6, 2.1), f: al(0, 6), v: al(.6, 2.2) }));
      let fil = null, prochain = 1.2;
      return (c, dt, T) => {
        c.fillStyle = '#fff';
        p.forEach(q => { c.globalAlpha = .35 + .6 * Math.abs(Math.sin(T * q.v + q.f)); c.beginPath(); c.arc(q.x, q.y, q.r, 0, 7); c.fill(); });
        c.globalAlpha = 1;
        if (!fil && T > prochain) fil = { x: al(.05, .5) * l, y: al(.04, .25) * h, t: 0 };
        if (fil) {
          fil.t += dt; const k = fil.t / 1.1, x = fil.x + k * l * .45, y = fil.y + k * h * .16, q = l * .16;
          const g = c.createLinearGradient(x, y, x - q, y - q * .4); g.addColorStop(0, `rgba(255,240,200,${Math.max(0, 1 - k)})`); g.addColorStop(1, 'rgba(255,240,200,0)');
          c.strokeStyle = g; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x - q, y - q * .4); c.stroke();
          if (k >= 1) { fil = null; prochain = T + al(3, 6); }
        }
      };
    },
    fete(l, h) { return artifice(l, h, ['#ffd27a', '#ff8fa3', '#fff3d6', '#9fd4ff'], () => al(.1, .9), [.07, .34]); },
    village(l, h) {
      const p = Array.from({ length: Math.round(Math.min(190, 70 + l * h / 7000)) }, () => ({ x: al(0, l), y: al(-20, h), r: al(1, 3.6), a: al(0, 6) }));
      return (c, dt, T) => {
        c.fillStyle = '#fff';
        p.forEach(q => { q.y += (14 + q.r * 15) * dt; if (q.y > h + 6) { q.y = -6; q.x = al(0, l); } c.globalAlpha = .4 + q.r * .15; c.beginPath(); c.arc(q.x + Math.sin(T * .7 + q.a) * q.r * 6, q.y, q.r, 0, 7); c.fill(); });
        c.globalAlpha = 1;
      };
    },
    sapin(l, h) { return poussiere(l, h, 46, 10, ['#ffe6a3', '#fff6dc', '#ffcf6b']); },
    cheminee(l, h) { return poussiere(l, h, 40, 34, ['#ffb347', '#ff8a2e', '#ffe08a']); },
    nouvelan(l, h) {
      // Les feux partent sur les côtés pour laisser voir l'horloge ; les confettis tombent partout.
      const feux = artifice(l, h, ['#ffd27a', '#ff8fb0', '#fff3d6', '#9fd4ff', '#c9f2c0'], () => Math.random() < .5 ? al(.03, .27) : al(.73, .97), [.06, .42]);
      const C = ['#ffd766', '#fff1c2', '#e9b949', '#ff9fb6', '#cfe0ff'], u = Math.max(4, Math.min(9, l / 70));
      const p = Array.from({ length: Math.round(Math.min(80, 26 + l / 18)) }, (_, k) => ({ x: al(0, l), y: al(-h * .3, h), t: al(.6, 1.2) * u, v: al(26, 64), a: al(0, 6), w: al(-2.4, 2.4), c: C[k % 5] }));
      return (c, dt, T) => {
        feux(c, dt, T);
        p.forEach(q => { q.y += q.v * dt; q.a += q.w * dt; if (q.y > h + 12) { q.y = -12; q.x = al(0, l); } c.save(); c.translate(q.x + Math.sin(T + q.w * 4) * 14, q.y); c.rotate(q.a); c.scale(1, Math.cos(T * 2.4 + q.v)); c.fillStyle = q.c; c.fillRect(-q.t, -q.t * .45, q.t * 2, q.t * .9); c.restore(); });
      };
    }
  };
  // Feux d'artifice : couleurs, abscisse au choix, hauteurs entre deux bornes
  function artifice(l, h, C, ou, [haut, bas]) {
    let feux = [], prochain = 0;
    const tire = () => { const x = ou() * l, y = al(haut, bas) * h, c = C[Math.random() * C.length | 0], R = al(.13, .24) * Math.min(l, h); feux.push({ t: 0, c, p: Array.from({ length: 54 }, (_, i) => { const a = i * Math.PI * 2 / 27, k = i < 27 ? 1 : .55; return { x, y, vx: Math.cos(a) * R * k * al(.9, 1.1), vy: Math.sin(a) * R * k * al(.9, 1.1) }; }) }); };
    return (c, dt, T) => {
      if (T >= prochain) { tire(); prochain = T + al(.6, 1.3); }
      feux = feux.filter(f => (f.t += dt) < 2);
      c.lineCap = 'round';
      feux.forEach(f => {
        const e = 1 - Math.pow(1 - f.t / 2, 3), e0 = 1 - Math.pow(1 - Math.max(0, f.t - .13) / 2, 3), g = f.t * f.t * h * .018;
        c.globalAlpha = Math.max(0, 1 - f.t / 2); c.strokeStyle = f.c; c.lineWidth = Math.max(1.6, l / 260); c.beginPath();
        f.p.forEach(q => { c.moveTo(q.x + q.vx * e0, q.y + q.vy * e0 + g * .8); c.lineTo(q.x + q.vx * e, q.y + q.vy * e + g); }); c.stroke();
      });
      c.globalAlpha = 1;
    };
  }
  // Poussière d'or ou braises qui montent
  function poussiere(l, h, n, v, coul) {
    const p = Array.from({ length: n }, () => ({ x: al(0, l), y: al(0, h), r: al(1, 2.8), a: al(0, 6), v: al(.5, 1.4) * v, c: coul[Math.random() * 3 | 0] }));
    return (c, dt, T) => {
      p.forEach(q => { q.y -= q.v * dt; if (q.y < -6) { q.y = h + 6; q.x = al(0, l); } c.globalAlpha = .25 + .65 * Math.abs(Math.sin(T * 1.2 + q.a)); c.fillStyle = q.c; c.beginPath(); c.arc(q.x + Math.sin(T * .8 + q.a) * 14, q.y, q.r, 0, 7); c.fill(); });
      c.globalAlpha = 1;
    };
  }

  function monter(hote, nom) {
    hote.replaceChildren();
    hote.innerHTML = dessins[nom](++uid);
    const cv = document.createElement('canvas'); hote.append(cv);
    const c = cv.getContext('2d'); let trace, l = 0, h = 0, T = 0, avant = 0, id = 0, fini = false;
    const taille = () => {
      const nl = hote.clientWidth, nh = hote.clientHeight;
      if (!nl || (nl === l && nh === h)) return;
      const d = Math.min(2, devicePixelRatio || 1), neuf = nl !== l; l = nl; h = nh;
      cv.width = l * d; cv.height = h * d; c.setTransform(d, 0, 0, d, 0, 0);
      if (neuf || !trace) trace = particules[nom](l, h);
      if (calme.matches) { c.clearRect(0, 0, l, h); trace(c, .5, .5); }
    };
    const obs = new ResizeObserver(taille); obs.observe(hote); taille();
    const pas = t => {
      if (fini) return;
      const dt = Math.min(.05, (t - avant) / 1000 || 0); avant = t; T += dt;
      if (trace) { c.clearRect(0, 0, l, h); trace(c, dt, T); }
      id = requestAnimationFrame(pas);
    };
    if (!calme.matches) id = requestAnimationFrame(pas);
    return () => { fini = true; cancelAnimationFrame(id); obs.disconnect(); };
  }
  return { monter, vignette: nom => dessins[nom](++uid) };
})();
