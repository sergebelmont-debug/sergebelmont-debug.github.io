'use strict';
{
  // T('texte français') : la version de la langue de la page, sinon le français lui-même.
  const T = (s, v = {}) => (window.TEXTES?.[s] ?? s).replace(/\{(\w+)\}/g, (m, k) => v[k] ?? m), LANGUE = document.documentElement.lang;
  const NOMS = { ar: 'العربية', az: 'Azərbaycanca', bg: 'Български', cs: 'Čeština', da: 'Dansk', de: 'Deutsch', el: 'Ελληνικά', en: 'English', es: 'Español', et: 'Eesti', fa: 'فارسی', fi: 'Suomi', fil: 'Filipino', fr: 'Français', he: 'עברית', hi: 'हिन्दी', hr: 'Hrvatski', hu: 'Magyar', hy: 'Հայերեն', id: 'Bahasa Indonesia', it: 'Italiano', ja: '日本語', ka: 'ქართული', kk: 'Қазақша', km: 'ខ្មែរ', ko: '한국어', lt: 'Lietuvių', lv: 'Latviešu', nb: 'Norsk', nl: 'Nederlands', pl: 'Polski', 'pt-BR': 'Português (Brasil)', 'pt-PT': 'Português (Portugal)', ro: 'Română', ru: 'Русский', sk: 'Slovenčina', sl: 'Slovenščina', sq: 'Shqip', 'sr-Latn': 'Srpski', sv: 'Svenska', th: 'ไทย', tr: 'Türkçe', uk: 'Українська', uz: 'Oʻzbekcha', vi: 'Tiếng Việt', 'zh-Hant': '繁體中文' };
  const DROITE = ['ar', 'fa', 'he'];
  const VERSION = 2; // à augmenter quand les paroles changent
  const $ = id => document.getElementById(id);
  const el = (tag, txt) => { const e = document.createElement(tag); if (txt != null) e.textContent = txt; return e; };
  const calme = matchMedia('(prefers-reduced-motion:reduce)');
  const garde = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch { return null; } };
  const lireJson = async f => { const r = await fetch(`/chantez/paroles/${f}.json?v=${VERSION}`); if (!r.ok) throw Error(r.status); return r.json(); };

  let chansons = [], chanson = null, temps = [], boutons = [], ligne = -1, fini = false;
  let lecteur = null, pret = false, voulu = null, libre = 0, attente = 0, api = null, visite = 0;

  /* ---- langues ---- */
  const devine = () => {
    const dispo = chanson.langues, s = garde('chantez-langue');
    if (s === '' || dispo.includes(s)) return s;
    // La page elle-même est dans une langue : c'est elle qui passe d'abord.
    const voulues = LANGUE === 'fr' ? navigator.languages || [] : [...(navigator.languages || []).filter(l => l.toLowerCase().startsWith(LANGUE)), LANGUE === 'pt' ? 'pt-PT' : LANGUE];
    for (const l of voulues) {
      const b = { no: 'nb', tl: 'fil', iw: 'he' }[l.toLowerCase().split('-')[0]] || l.toLowerCase().split('-')[0];
      if (b === (chanson.base || 'fr')) return '';
      const t = dispo.find(c => c.toLowerCase() === l.toLowerCase()) || dispo.find(c => c.toLowerCase().split('-')[0] === b);
      if (t) return t;
    }
    return '';
  };
  let demande = 0;
  const traduire = async c => {
    const n = ++demande; let t = null;
    try { if (c) t = (await lireJson(`${chanson.cle}/${c}`)).textes; } catch { if (n === demande) $('langue').value = ''; }
    if (n !== demande) return;
    boutons.forEach((b, i) => {
      b.querySelector('small')?.remove();
      if (!t?.[i]) return;
      const s = el('small', t[i]); s.lang = c; s.dir = DROITE.includes(c) ? 'rtl' : 'ltr'; b.append(s);
    });
    centrer(true);
  };
  $('langue').onchange = e => { garde('chantez-langue', e.target.value); traduire(e.target.value); };

  /* ---- taille ---- */
  const TAILLES = [.8, 1, 1.25, 1.5]; let taille = TAILLES.includes(+garde('chantez-taille')) ? +garde('chantez-taille') : 1;
  const tailler = d => {
    const i = Math.max(0, Math.min(TAILLES.length - 1, TAILLES.indexOf(taille) + d)); taille = TAILLES[i]; if (d) garde('chantez-taille', taille);
    $('lignes').style.setProperty('--t', `calc(${matchMedia('(min-width:900px)').matches ? 42 : 30}px * ${taille})`);
    $('moins').disabled = i === 0; $('plus').disabled = i === TAILLES.length - 1; centrer(true);
  };
  $('moins').onclick = () => tailler(-1); $('plus').onclick = () => tailler(1);
  addEventListener('resize', () => tailler(0));

  /* ---- défilement ---- */
  const zone = $('paroles');
  function centrer(sec) {
    const b = boutons[Math.max(0, ligne)]; if (!b || libre) return;
    zone.scrollTo({ top: b.offsetTop + b.offsetHeight / 2 - zone.clientHeight * .36, behavior: sec || calme.matches ? 'auto' : 'smooth' });
  }
  // La personne fait défiler elle-même : on la laisse lire, puis on revient au chant.
  const lire = () => { if (!pret) return; clearTimeout(libre); libre = setTimeout(suivre, 6000); $('revenir').hidden = false; };
  const suivre = () => { clearTimeout(libre); libre = 0; $('revenir').hidden = true; centrer(); };
  zone.addEventListener('wheel', lire, { passive: true }); zone.addEventListener('touchmove', lire, { passive: true });
  zone.addEventListener('keydown', e => { if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End'].includes(e.key)) lire(); });
  $('revenir').onclick = suivre;

  const allumer = t => {
    let n = -1; for (let i = 0; i < temps.length && temps[i][0] <= t + .1; i++) n = i;
    const intro = n < 0 && temps[0][0] > 3;
    $('depart').hidden = !intro; if (intro) $('barre').style.transform = `scaleX(${Math.min(1, t / temps[0][0])})`;
    const f = n === temps.length - 1 && t > temps[n][1];
    if (n === ligne && f === fini) return;
    ligne = n; fini = f;
    boutons.forEach((b, i) => { b.classList.toggle('passee', i < n || f); if (i === n && !f) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    centrer();
  };
  const horloge = () => { if (pret && temps.length) allumer(lecteur.getCurrentTime() || 0); };

  /* ---- vidéo : YouTube n'est chargé qu'après un toucher ---- */
  const souci = () => {
    clearTimeout(attente); $('lancer').classList.remove('attend'); if (!chanson) return;
    const a = el('a', T('Écouter la chanson sur YouTube')); a.href = 'https://www.youtube.com/watch?v=' + chanson.id;
    const s = el('span', T('La vidéo ne se charge pas ici.') + ' '); s.append(a); $('souci').replaceChildren(s); $('souci').hidden = false;
  };
  const chargerApi = () => api ||= new Promise((ok, non) => {
    window.onYouTubeIframeAPIReady = ok;
    const s = el('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = () => { api = null; s.remove(); non(); }; document.head.append(s);
  });
  // Les paroles sont déjà sur la page : on coupe les sous-titres de YouTube.
  const sansDoublon = () => { try { lecteur.setOption('captions', 'track', {}); lecteur.unloadModule('captions'); } catch { } };
  const demarrer = async (a = null) => {
    if (pret) { if (a !== null) { $('fin').hidden = true; lecteur.seekTo(a, true); lecteur.playVideo(); } return; }
    if (a !== null) voulu = a;
    if (attente) return;
    const v = visite; $('lancer').classList.add('attend'); attente = setTimeout(souci, 12000);
    try { await chargerApi(); } catch { if (v === visite) souci(); return; }
    if (v !== visite) return;
    const h = el('div'); $('video').replaceChildren(h);
    const moi = new YT.Player(h, {
      host: 'https://www.youtube-nocookie.com', videoId: chanson.id,
      playerVars: { autoplay: 1, playsinline: 1, rel: 0, hl: LANGUE, start: Math.floor(voulu || 0) },
      events: {
        onReady: () => { if (v !== visite) return; clearTimeout(attente); $('souci').hidden = true; pret = true; $('lancer').hidden = true; if (voulu !== null) moi.seekTo(voulu, true); moi.playVideo(); suivre(); },
        onApiChange: () => { if (v === visite) sansDoublon(); },
        onStateChange: e => { if (v !== visite) return; if (e.data === 1) { sansDoublon(); $('fin').hidden = true; } if (e.data === 0) $('fin').hidden = false; },
        onError: () => { if (v === visite) souci(); }
      }
    });
    lecteur = moi;
  };
  const arreter = () => {
    visite++; clearTimeout(attente); attente = 0; pret = false; voulu = null; try { lecteur?.destroy(); } catch { } lecteur = null; $('video').replaceChildren();
    clearTimeout(libre); libre = 0; ['fin', 'souci', 'revenir', 'depart'].forEach(x => $(x).hidden = true); $('lancer').hidden = false; $('lancer').classList.remove('attend');
  };
  $('lancer').onclick = () => demarrer();
  $('rejouer').onclick = () => demarrer(0);

  /* ---- le choix des chansons ---- */
  // Du 15 novembre au 6 janvier, les chansons de Noël passent en premier ; le reste de l'année, en dernier.
  const j = new Date(), md = (j.getMonth() + 1) * 100 + j.getDate(), saison = md >= 1115 || md <= 106;
  let ordre = [], enchaine = false;
  const image = c => `/chantez/images/${c.cle}.webp`;
  const lister = () => {
    const noel = [T('Chansons de Noël'), chansons.filter(c => c.noel)], autres = [T(saison ? 'Toutes les autres' : 'Ses chansons'), chansons.filter(c => !c.noel)];
    const g = saison ? [noel, autres] : [autres, noel]; ordre = g.flatMap(x => x[1]);
    $('groupes').replaceChildren(...g.flatMap(([titre, l]) => {
      const d = el('div'); d.className = 'grille';
      d.append(...l.map(c => { const a = el('a'), i = el('img'); a.href = '#' + c.cle;  i.src = image(c); i.alt = ''; i.loading = 'lazy'; i.width = i.height = 480; const n = el('span', c.titre); n.lang = c.base || 'fr'; a.append(i, n); const tr = window.TITRES?.[c.cle]; if (tr) a.append(el('small', tr)); return a; }));
      return [el('h2', titre), d];
    }));
  };
  $('suivante').onclick = () => { enchaine = true; location.hash = ordre[(ordre.indexOf(chanson) + 1) % ordre.length].cle; };

  const aiguiller = async () => {
    const c = chansons.find(x => x.cle === location.hash.slice(1)) || null, direct = enchaine; enchaine = false;
    arreter(); chanson = c; temps = []; boutons = []; ligne = -1; fini = false; $('lignes').replaceChildren();
    $('liste').hidden = !!c; $('scene').hidden = !c; document.title = (c ? c.titre + ' – ' : '') + T('Chantez avec Serge Belmont'); scrollTo(0, 0);
    if (!c) return;
    const v = visite; $('titre').textContent = c.titre; $('titre').lang = c.base || 'fr'; $('affiche').src = image(c);
    $('suivante').textContent = T('Chanson suivante : {titre}', ordre[(ordre.indexOf(c) + 1) % ordre.length]);
    $('langue').replaceChildren(new Option(T('Aucune'), ''), ...c.langues.map(l => [NOMS[l] || l, l]).sort((a, b) => a[0].localeCompare(b[0], LANGUE)).map(([n, l]) => new Option(n, l)));
    if (direct) demarrer();
    let d; try { d = await lireJson(`${c.cle}/${c.base || 'fr'}`); } catch { if (v === visite) $('lignes').append(el('li', T('Les paroles ne se chargent pas. Rechargez la page.'))); return; }
    if (v !== visite) return;
    $('lignes').lang = c.base || 'fr';
    boutons = d.textes.map((x, i) => {
      const li = el('li'), b = el('button', x); b.onclick = () => { ligne = i; fini = null; suivre(); demarrer(Math.max(0, temps[i][0] - .2)); };
      li.append(b); $('lignes').append(li); return b;
    });
    temps = d.temps; const l = devine(); $('langue').value = l; tailler(0); traduire(l);
  };
  addEventListener('hashchange', aiguiller);
  lireJson('chansons').then(l => { chansons = l; lister(); aiguiller(); setInterval(horloge, 100); }).catch(() => { $('liste').hidden = false; $('groupes').textContent = T('Les chansons ne se chargent pas. Rechargez la page.'); });
}
