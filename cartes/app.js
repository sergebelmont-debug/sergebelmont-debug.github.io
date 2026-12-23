'use strict';
{
  // T('texte français') : la version de la langue de la page, sinon le français lui-même.
  // Les chansons, décors et idées ci-dessous sont traduits au moment de l'affichage.
  const T = (s, v = {}) => (window.TEXTES?.[s] ?? s).replace(/\{(\w+)\}/g, (m, k) => v[k] ?? m), LANGUE = document.documentElement.lang;
  const CHANSONS = [
    { id: '82vPWRMMdOY', titre: "Je t'aime", sous: "Pour dire l'essentiel", img: 'jetaime' },
    { id: 'TvesQ3Zd0TY', titre: "L'amour n'a pas d'âge", sous: 'Pour ceux qui s’aiment', img: 'amour' },
    { id: '1YtnD-ct8Yw', titre: 'Il est encore temps', sous: "Pour donner de l'espoir", img: 'espoir' },
    { id: '5j65FbMuA0s', titre: 'Douce nuit', sous: 'Le grand chant de Noël', img: 'doucenuit', noel: true },
    { id: 'ekFLNmsNDX4', titre: 'Que revienne la lumière', sous: "Pour les soirs d'hiver", img: 'lumiere', noel: true },
    { id: 'BulTOZ4DcLI', titre: "L'espoir renaît", sous: 'Pour se retrouver et pardonner', img: 'renait', noel: true },
    { id: 'Av4lTKTCVMw', titre: 'Dors mon enfant', sous: 'Une berceuse de Noël', img: 'dors', noel: true }
  ];
  // L'ordre des chansons et des décors est inscrit dans les liens déjà envoyés : ajouter à la fin, ne jamais réordonner.
  const DECORS = [['roses', 'Les roses'], ['etoiles', 'La nuit étoilée'], ['fete', "Paris en fête"],
    ['village', 'Le village sous la neige', 'noel'], ['sapin', 'Le sapin illuminé', 'noel'], ['cheminee', 'Au coin du feu', 'noel'],
    ['nouvelan', 'La nuit du Nouvel An', 'an']];
  // Noël passe en premier du 15 novembre au 25 décembre, le Nouvel An du 26 décembre au 31 janvier ; le reste de l'année, en dernier.
  const jour = new Date(), saison = (jour.getMonth() === 10 && jour.getDate() >= 15) || (jour.getMonth() === 11 && jour.getDate() <= 25);
  const nouvelAn = jour.getMonth() === 0 || (jour.getMonth() === 11 && jour.getDate() > 25);
  const rang = fete => fete === 'noel' ? (saison ? 0 : 4) : fete === 'an' ? (nouvelAn ? 0 : saison ? 1 : 3) : 2;
  const ordre = (liste, fete) => liste.map((x, i) => [x, i]).sort((a, b) => rang(fete(a[0])) - rang(fete(b[0])) || a[1] - b[1]);
  const IDEES = [
    ['Joyeux Noël', "Que cette nuit de Noël t'apporte la paix, la chaleur et beaucoup d'amour.\nJoyeux Noël !", 3, 3],
    ['Je t’aime', "Je ne te le dis pas assez souvent, alors cette chanson le fait pour moi.\nJe t'aime.", 0, 0],
    ['Bonne année', "Que cette nouvelle année t'apporte la santé, la joie et de beaux moments ensemble.\nBonne année !", 2, 6],
    ['Tu me manques', "La distance n'y change rien : je pense à toi tous les jours.\nTu me manques.", 0, 1],
    ['Courage', "Même après les jours difficiles, il reste de belles choses à vivre.\nJe suis là, avec toi.", 2, 1],
    ['Merci', "Merci pour ta présence, tes sourires et tout ce que tu fais sans même t'en rendre compte.", 1, 0]
  ];
  const MAX = { pour: 40, de: 40, mot: 400 };
  const $ = id => document.getElementById(id);
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };

  /* ---- lien : tout tient après le #, rien n'est envoyé au serveur ---- */
  const coder = c => {
    const o = new TextEncoder().encode(JSON.stringify([1, c.s, c.d, c.pour, c.mot, c.de]));
    return btoa(String.fromCharCode(...o)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  };
  const decoder = t => {
    try {
      const b = atob(t.replace(/-/g, '+').replace(/_/g, '/'));
      const a = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(b, x => x.charCodeAt(0))));
      if (!Array.isArray(a) || a[0] !== 1 || !Object.hasOwn(CHANSONS, a[1]) || !Object.hasOwn(DECORS, a[2])) return null;
      if (![a[3], a[4], a[5]].every(x => typeof x === 'string') || !a[4].trim()) return null;
      return { s: a[1], d: a[2], pour: a[3].slice(0, MAX.pour), mot: a[4].slice(0, MAX.mot), de: a[5].slice(0, MAX.de) };
    } catch { return null; }
  };

  const papier = (hote, c) => {
    hote.replaceChildren();
    const t = el('span', 'timbre'), i = el('img'); i.src = '/cartes/images/timbre.jpg'; i.alt = ''; t.append(i);
    const s = CHANSONS[c.s], ch = el('p', 'p-chanson'), v = el('img'); v.src = `/cartes/images/${s.img}.jpg`; v.alt = ''; ch.append(v, el('span', '', s.titre));
    const pour = el('p', 'p-pour'), [avant, apres] = T('Pour {nom}').split('{nom}');
    if (c.pour) pour.append(avant, el('span', '', c.pour), apres); else pour.append(T('Pour toi'));
    hote.append(t, pour, el('p', 'p-mot' + (c.mot.length > 170 ? ' long' : ''), c.mot));
    if (c.de) hote.append(el('p', 'p-de', c.de));
    hote.append(ch);
  };

  /* ---- création ---- */
  const etat = { s: saison ? 3 : nouvelAn ? 2 : 0, d: saison ? 3 : nouvelAn ? 6 : 0, pour: '', de: '', mot: '' };
  let perso = '', arretApercu = null, arretFond = null, feuille;
  try { const g = decoder(localStorage.getItem('brouillon') || ''); if (g) Object.assign(etat, g); } catch { }

  const radio = (nom, i, contenu) => {
    const l = el('label', 'choix'), r = el('input'); r.type = 'radio'; r.name = nom; r.value = i; r.id = nom + i; l.append(r, contenu); return l;
  };
  ordre(CHANSONS, s => s.noel && 'noel').forEach(([s, i]) => {
    const b = el('span'), im = el('img'), t = el('span'); im.src = `/cartes/images/${s.img}.jpg`; im.alt = '';
    t.append(el('b', '', s.titre)); if (window.TITRES?.[s.img]) t.append(el('small', 'traduit', TITRES[s.img]), el('br')); t.append(el('small', '', T(s.sous))); b.append(im, t); $('chansons').append(radio('s', i, b));
  });
  ordre(DECORS, d => d[2]).forEach(([[cle, nom], i]) => {
    const b = el('span'), v = el('span', 'vignette'); v.innerHTML = Decors.vignette(cle); b.append(v, el('span', '', T(nom))); $('decors').append(radio('d', i, b));
  });

  const peindre = () => {
    papier(feuille, { ...etat, mot: etat.mot || T('Votre message apparaîtra ici.') });
    $('compte').textContent = `${etat.mot.length} / ${MAX.mot}`;
    try { localStorage.setItem('brouillon', coder(etat)); } catch { }
  };
  const decorer = () => { arretApercu?.(); arretApercu = Decors.monter($('apercu').querySelector('.scene'), DECORS[etat.d][0]); };
  const cocher = () => { $('s' + etat.s).checked = true; $('d' + etat.d).checked = true; };

  ordre(IDEES, x => DECORS[x[3]][2]).forEach(([[nom, francais, s, d]]) => {
    const b = el('button', '', T(nom)), texte = T(francais); b.type = 'button';
    b.onclick = () => {
      if (etat.mot.trim() && !IDEES.some(x => T(x[1]) === etat.mot)) perso = etat.mot;
      const change = etat.d !== d;
      Object.assign(etat, { mot: texte, s, d }); $('mot').value = texte; $('remettre').hidden = !perso; $('erreur').textContent = '';
      cocher(); peindre(); if (change) decorer();
    };
    $('idees').append(b);
  });
  $('remettre').onclick = () => { etat.mot = $('mot').value = perso; perso = ''; $('remettre').hidden = true; peindre(); $('mot').focus(); };
  ['pour', 'de', 'mot'].forEach(k => { $(k).value = etat[k]; $(k).oninput = e => { etat[k] = e.target.value; if (k === 'mot') $('erreur').textContent = ''; peindre(); }; });
  $('form').addEventListener('change', e => {
    if (e.target.name === 's') { etat.s = +e.target.value; peindre(); }
    if (e.target.name === 'd') { etat.d = +e.target.value; decorer(); peindre(); }
  });

  let lien = '', invite = '';
  $('form').onsubmit = e => {
    e.preventDefault();
    if (!etat.mot.trim()) { $('erreur').textContent = T('Écrivez quelques mots avant de préparer la carte.'); $('mot').focus(); return; }
    const net = { ...etat, pour: etat.pour.trim(), de: etat.de.trim(), mot: etat.mot.trim() };
    const avant = lien;
    lien = location.origin + location.pathname + '#c=' + coder(net);
    invite = net.pour ? T('{nom}, une carte en musique 💌', { nom: net.pour }) : T('Une carte en musique 💌');
    $('wa').href = 'https://wa.me/?text=' + encodeURIComponent(invite + '\n' + lien);
    $('mail').href = 'mailto:?subject=' + encodeURIComponent(T('Une carte en musique')) + '&body=' + encodeURIComponent(invite + '\n\n' + lien);
    $('voir').href = lien.replace('#', '?apercu#');
    if (lien !== avant) compter('preparee', net.s, net.d);
    $('copier').textContent = T('Copier le lien');
    $('partager').hidden = !navigator.share;
    $('essai').hidden = !['localhost', '127.0.0.1'].includes(location.hostname);
    $('envoi').showModal();
  };
  const envoi = canal => compter('envoi', etat.s, etat.d, canal);
  $('wa').onclick = () => envoi('whatsapp');
  $('mail').onclick = () => envoi('mail');
  $('partager').onclick = () => navigator.share({ title: T('Une carte en musique'), text: invite, url: lien }).then(() => envoi('partage')).catch(() => { });
  $('copier').onclick = async () => {
    try { await navigator.clipboard.writeText(lien); $('copier').textContent = T('Lien copié'); envoi('copie'); }
    catch { prompt(T('Copiez ce lien :'), lien); }
  };
  $('fermer').onclick = () => $('envoi').close();

  /* ---- réception ---- */
  let recue = null, vue = false;
  const apercu = new URLSearchParams(location.search).has('apercu'); // l'expéditeur qui relit sa carte ne compte pas
  $('enveloppe').onclick = () => {
    if ($('enveloppe').classList.contains('part')) return;
    $('enveloppe').classList.add('part');
    if (!apercu) compter('ouverte', recue.s, recue.d);
    // La vidéo démarre dans le geste du toucher, sinon les téléphones bloquent le son.
    const f = el('iframe'), s = CHANSONS[recue.s];
    f.title = T('{titre}, chanson de Serge Belmont', s); f.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture'; f.allowFullscreen = true;
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    f.src = `https://www.youtube-nocookie.com/embed/${s.id}?autoplay=1&rel=0&playsinline=1&hl=${LANGUE}`;
    const attente = matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 1000, carte = recue;
    setTimeout(() => { if (recue !== carte) return; $('enveloppe').hidden = true; $('ouverte').hidden = false; $('video').replaceChildren(f); $('ouverte').focus({ preventScroll: true }); scrollTo(0, 0); }, attente);
  };
  const versCreation = () => { history.pushState(null, '', location.pathname); aiguiller(); scrollTo(0, 0); };
  $('repondre').onclick = () => { if (!apercu) compter('reponse', recue.s, recue.d); versCreation(); }; $('recommencer').onclick = versCreation;

  function aiguiller() {
    const m = location.hash.match(/^#c=(.+)$/), c = m && decoder(m[1]);
    recue = c || null; $('video').replaceChildren(); arretFond?.(); arretFond = null; if ($('envoi').open) $('envoi').close();
    $('creer').hidden = !!m; $('recevoir').hidden = !c; $('casse').hidden = !(m && !c);
    if (c) {
      arretApercu?.(); arretApercu = null;
      const s = CHANSONS[c.s]; papier($('papier'), c);
      $('env-nom').textContent = c.pour ? T('Pour {nom}', { nom: c.pour }) : T('Pour toi');
      $('surYT').textContent = T('« {titre} », à écouter aussi sur YouTube', s); $('surYT').href = 'https://www.youtube.com/watch?v=' + s.id;
      $('enveloppe').hidden = false; $('enveloppe').classList.remove('part'); $('ouverte').hidden = true;
      if (!apercu) compter('recue', c.s, c.d);
      arretFond = Decors.monter($('fond'), DECORS[c.d][0]);
    } else if (!m) {
      if (!feuille) { feuille = el('div', 'papier'); $('apercu').append(el('div', 'scene'), feuille); }
      cocher(); decorer(); peindre();
      if (!vue && !apercu) { vue = true; compter('visite', -1, -1, provenance()); }
    }
  }
  $('fond').classList.add('scene');
  addEventListener('popstate', aiguiller); // couvre aussi les changements de #
  aiguiller();
}
