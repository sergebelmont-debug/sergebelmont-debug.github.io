// Fabrique les pages traduites à partir des trois pages françaises.
// À relancer après chaque changement d'une page ou d'un texte :  node langues/generer.mjs
import { readFileSync as lire, writeFileSync, mkdirSync } from 'node:fs';
const RACINE = new URL('../', import.meta.url), SITE = 'https://sergebelmont.com';
const NOMS = { fr: 'Français', en: 'English', ru: 'Русский', es: 'Español', pt: 'Português', pl: 'Polski', tr: 'Türkçe', ro: 'Română', de: 'Deutsch', it: 'Italiano', nl: 'Nederlands' };
const REGIONS = { fr: 'fr_FR', en: 'en_US', ru: 'ru_RU', es: 'es_ES', pt: 'pt_PT', pl: 'pl_PL', tr: 'tr_TR', ro: 'ro_RO', de: 'de_DE', it: 'it_IT', nl: 'nl_NL' };
const PAGES = ['', 'cartes/', 'chantez/'];
const fichier = f => lire(new URL(f, RACINE), 'utf8').replace(/\r\n/g, '\n');
const textes = l => { const o = {}; let s; for (const x of fichier(`langues/textes/${l}.txt`).trimEnd().split('\n')) x.startsWith('## ') ? o[s = x.slice(3)] = [] : o[s].push(x.replaceAll('¶', '\n')); return o; };
const FR = textes('fr'), TITRES = JSON.parse(fichier('langues/textes/titres.json'));
const chemin = (l, p) => (l === 'fr' ? '/' : `/${l}/`) + p;
const html = s => s.replace(/&(?!\w+;)/g, '&amp;').replaceAll('"', '&quot;');
const menu = (l, p, mot) => `<!--langues--><details class="langues"><summary aria-label="${mot} : ${NOMS[l]}"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18"/></svg><span>${NOMS[l]}</span></summary><nav aria-label="${mot}">${Object.keys(NOMS).map(x => `<a href="${chemin(x, p)}" hreflang="${x}" lang="${x}"${x === l ? ' aria-current="page"' : ''}>${NOMS[x]}</a>`).join('')}</nav></details><!--/langues-->`;
const liens = (l, p) => `<!--liens--><link rel="canonical" href="${SITE + chemin(l, p)}">${Object.keys(NOMS).map(x => `<link rel="alternate" hreflang="${x}" href="${SITE + chemin(x, p)}">`).join('')}<!--/liens-->`;
const garnir = (h, l, p, mot) => h.replace(/<!--langues-->.*?<!--\/langues-->/s, () => menu(l, p, mot)).replace(/<!--liens-->.*?<!--\/liens-->/s, () => liens(l, p));
let manque = 0;
for (const p of PAGES) {
  const nom = p.slice(0, -1) || 'accueil', brut = lire(new URL(p + 'index.html', RACINE), 'utf8'), source = garnir(fichier(p + 'index.html'), 'fr', p, 'Langue');
  writeFileSync(new URL(p + 'index.html', RACINE), brut.includes('\r\n') ? source.replaceAll('\n', '\r\n') : source);
  for (const l of Object.keys(NOMS).slice(1)) {
    const TR = textes(l), dico = {};
    for (const s in FR) {
      if (TR[s]?.length !== FR[s].length) throw Error(`${l}.txt, partie ${s} : ${TR[s]?.length} lignes au lieu de ${FR[s].length}`);
      FR[s].forEach((x, i) => { if (!TR[s][i].trim()) throw Error(`${l} : ligne vide pour « ${x} »`); if ((x.match(/\{\w+\}|\n|<br \/>/g) || []).filter(m => m[0] === '{').some(m => !TR[s][i].includes(m))) throw Error(`${l} : repère oublié dans « ${x} »`); dico[x] = TR[s][i]; });
    }
    let h = source.replaceAll(FR.accueil[4], () => dico[FR.accueil[4]]);
    h = h.replace(/>([^<>]+)</g, (m, x) => { const t = x.trim(); return dico[t] ? '>' + x.replace(t, () => html(dico[t])) + '<' : m; })
      .replace(/ (content|alt|aria-label|placeholder)="([^"]+)"/g, (m, a, x) => dico[x] ? ` ${a}="${html(dico[x])}"` : m)
      .replace('<html lang="fr">', `<html lang="${l}">`).replace('content="fr_FR"', `content="${REGIONS[l]}"`)
      .replace(/(property="og:url" content=")[^"]+/, `$1${SITE + chemin(l, p)}`)
      .replace(/href="\/((?:cartes|chantez)\/)?"/g, (m, x = '') => `href="${chemin(l, x)}"`).replaceAll('href="/confidentialite/"', 'href="/confidentialite/#english"');
    // L'image de partage française contient du texte : les autres langues ont une photo seule.
    h = h.replace(/(property="og:image" content=")[^"]+/, `$1${SITE}/images/partage-${p === 'cartes/' ? 'cartes' : 'musique'}.jpg`);
    h = garnir(h, l, p, TR.accueil.at(-1));
    const js = FR[nom + '.js'];
    if (js) h = h.replace(/<script src="\/(cartes|chantez)\//, m => `<script>window.TEXTES=${JSON.stringify(Object.fromEntries(js.map((x, i) => [x, TR[nom + '.js'][i]]))).replaceAll('<', '\\u003c')}${';window.TITRES=' + JSON.stringify(TITRES[l])}</script>\n${m}`);
    // Contrôle : aucun texte français oublié (paroles, noms propres et essai local mis à part).
    if (l === 'en') for (const [, x] of h.replace(/<script.*?<\/script>|<!--.*?-->|<details.*?<\/details>|<span class="couplet">.*?<\/span>/gs, '').matchAll(/>([^<>]*[A-Za-zÀ-ÿ]{2}[^<>]*)</g)) if (source.includes(x) && !Object.values(dico).includes(x.trim())) { console.log('non traduit :', nom, '|', x.trim()); manque++; }
    mkdirSync(new URL(`${l}/${p}`, RACINE), { recursive: true }); writeFileSync(new URL(`${l}/${p}index.html`, RACINE), h);
  }
}
writeFileSync(new URL('sitemap.xml', RACINE), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${Object.keys(NOMS).flatMap(l => PAGES.map(p => `<url><loc>${SITE + chemin(l, p)}</loc></url>`)).join('\n')}\n</urlset>\n`);
writeFileSync(new URL('robots.txt', RACINE), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
// Chaque T('…') du code doit exister dans fr.txt.
for (const n of ['cartes', 'chantez']) for (const [, x] of fichier(n + '/app.js').matchAll(/\bT\('((?:[^'\\]|\\.)*)'/g)) if (x !== 'texte français' && !FR[n + '.js'].includes(x)) { console.log('absent de fr.txt :', x); manque++; }
console.log(`${(Object.keys(NOMS).length - 1) * PAGES.length} pages fabriquées, ${manque} texte(s) à voir`);
