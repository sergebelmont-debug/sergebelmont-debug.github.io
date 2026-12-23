'use strict';
{
  const CHANSON = { cle: 'jetaime', id: '82vPWRMMdOY', titre: "Je t'aime", affiche: '/cartes/images/jetaime.jpg' };
  const LANGUES = ['ar', 'az', 'bg', 'cs', 'da', 'de', 'el', 'en', 'es', 'et', 'fa', 'fi', 'he', 'hi', 'hr', 'hu', 'hy', 'id', 'it', 'ja', 'ka', 'kk', 'km', 'ko', 'lt', 'lv', 'nb', 'nl', 'pl', 'pt-BR', 'pt-PT', 'ro', 'ru', 'sk', 'sl', 'sq', 'sr-Latn', 'sv', 'th', 'fil', 'tr', 'uk', 'uz', 'vi', 'zh-Hant'];
  const DROITE = ['ar', 'fa', 'he'];
  const $ = id => document.getElementById(id);
  const calme = matchMedia('(prefers-reduced-motion:reduce)');
  const garde = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch { return null; } };

  let temps = [], boutons = [], ligne = -1, lecteur = null, pret = false, voulu = null, libre = 0, avance = 0;

  $('titre').textContent = CHANSON.titre;
  $('affiche').src = CHANSON.affiche;

  /* ---- langues ---- */
  const nomDe = c => {
    let n = c;
    try { n = new Intl.DisplayNames([c], { type: 'language' }).of(c) || c; } catch { }
    return n.charAt(0).toLocaleUpperCase(c) + n.slice(1);
  };
  $('langue').append(new Option('Aucune', ''), ...LANGUES.map(c => [nomDe(c), c]).sort((a, b) => a[0].localeCompare(b[0], 'fr')).map(([n, c]) => new Option(n, c)));
  const devine = () => {
    const s = garde('chantez-langue');
    if (s !== null && (s === '' || LANGUES.includes(s))) return s;
    for (const l of navigator.languages || []) {
      const b = l.toLowerCase().split('-')[0];
      if (b === 'fr') return '';
      const t = LANGUES.find(c => c.toLowerCase() === l.toLowerCase()) || LANGUES.find(c => c.toLowerCase().split('-')[0] === (b === 'no' ? 'nb' : b === 'tl' ? 'fil' : b));
      if (t) return t;
    }
    return '';
  };
  const charger = async f => { const r = await fetch(`paroles/${CHANSON.cle}/${f}.json?v=1`); if (!r.ok) throw Error(r.status); return r.json(); };
  let demande = 0;
  const traduire = async c => {
    const n = ++demande; let t = null;
    try { if (c) t = (await charger(c)).textes; } catch { $('langue').value = ''; c = ''; }
    if (n !== demande) return;
    boutons.forEach((b, i) => {
      b.querySelector('small')?.remove();
      if (!t?.[i]) return;
      const s = document.createElement('small'); s.lang = c; s.dir = DROITE.includes(c) ? 'rtl' : 'ltr'; s.textContent = t[i]; b.append(s);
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
    const intro = pret && n < 0 && temps[0][0] > 3;
    $('depart').hidden = !intro; if (intro) $('barre').style.transform = `scaleX(${Math.min(1, t / temps[0][0])})`;
    const finie = n === temps.length - 1 && t > temps[n][1];
    if (n === ligne && !finie) return;
    ligne = n;
    boutons.forEach((b, i) => { b.classList.toggle('passee', i < n || finie); if (i === n && !finie) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    centrer();
  };
  const boucle = () => { if (pret) allumer(lecteur.getCurrentTime() || 0); requestAnimationFrame(boucle); };

  /* ---- vidéo : YouTube n'est chargé qu'après un toucher ---- */
  const souci = () => {
    const a = document.createElement('a'); a.href = 'https://www.youtube.com/watch?v=' + CHANSON.id; a.textContent = 'Écouter la chanson sur YouTube';
    const s = document.createElement('span'); s.append('La vidéo ne se charge pas ici. ', a); $('souci').replaceChildren(s); $('souci').hidden = false;
  };
  // Les paroles sont déjà sur la page : on coupe les sous-titres de YouTube.
  const sansDoublon = () => { try { lecteur.setOption('captions', 'track', {}); lecteur.unloadModule('captions'); } catch { } };
  const demarrer = (a = null) => {
    if (pret) { if (a !== null) { lecteur.seekTo(a, true); lecteur.playVideo(); } return; }
    if (a !== null) voulu = a;
    if (avance) return;
    $('lancer').classList.add('attend'); avance = setTimeout(souci, 12000);
    window.onYouTubeIframeAPIReady = () => {
      const h = document.createElement('div'); $('video').replaceChildren(h);
      lecteur = new YT.Player(h, {
        host: 'https://www.youtube-nocookie.com', videoId: CHANSON.id,
        playerVars: { autoplay: 1, playsinline: 1, rel: 0, hl: 'fr', start: Math.floor(voulu || 0) },
        events: {
          onReady: () => { clearTimeout(avance); $('souci').hidden = true; pret = true; $('lancer').hidden = true; if (voulu !== null) lecteur.seekTo(voulu, true); lecteur.playVideo(); suivre(); },
          onApiChange: sansDoublon, onStateChange: e => { if (e.data === 1) sansDoublon(); },
          onError: () => { clearTimeout(avance); souci(); }
        }
      });
    };
    const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = () => { clearTimeout(avance); souci(); }; document.head.append(s);
  };
  $('lancer').onclick = () => demarrer();

  charger('fr').then(d => {
    temps = d.temps;
    d.textes.forEach((x, i) => {
      const li = document.createElement('li'), b = document.createElement('button'); b.textContent = x;
      b.onclick = () => { ligne = i; suivre(); demarrer(Math.max(0, temps[i][0] - .2)); };
      li.append(b); $('lignes').append(li); boutons.push(b);
    });
    const l = devine(); $('langue').value = l; tailler(0); traduire(l); boucle();
  }).catch(() => { $('lignes').textContent = 'Les paroles ne se chargent pas. Rechargez la page.'; });
}
