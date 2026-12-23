'use strict';
// Trois décors : un paysage SVG fixe + des particules sur canvas.
const Decors = (() => {
  let uid = 0;
  const svg = (defs, corps) => `<svg viewBox="0 0 800 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>${defs}</defs>${corps}</svg>`;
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
    fete(l, h) {
      const C = ['#ffd27a', '#ff8fa3', '#fff3d6', '#9fd4ff']; let feux = [], prochain = 0;
      const tire = () => { const x = al(.1, .9) * l, y = al(.07, .34) * h, c = C[Math.random() * 4 | 0], R = al(.13, .24) * Math.min(l, h); feux.push({ t: 0, c, p: Array.from({ length: 54 }, (_, i) => { const a = i * Math.PI * 2 / 27, k = i < 27 ? 1 : .55; return { x, y, vx: Math.cos(a) * R * k * al(.9, 1.1), vy: Math.sin(a) * R * k * al(.9, 1.1) }; }) }); };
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
  };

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
