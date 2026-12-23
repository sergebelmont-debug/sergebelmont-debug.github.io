'use strict';
// Affiche le site dans la langue de la personne, et retient son choix sur son appareil.
{
  const LANGUES = ['fr', 'en', 'ru', 'es', 'pt', 'pl', 'tr', 'ro', 'de', 'it', 'nl'];
  const u = new URL(location.href), choisie = u.searchParams.get('langue');
  const lire = () => { try { return localStorage.getItem('langue') || JSON.parse(localStorage.getItem('sbbr-save-v1') || '{}').lang; } catch { } }; // sinon, la langue choisie dans Bubble Nostalgia
  if (LANGUES.includes(choisie)) {
    try { localStorage.setItem('langue', choisie); } catch { }
    u.searchParams.delete('langue'); history.replaceState(null, '', u);
  } else if (document.documentElement.lang === 'fr' && !location.hash.startsWith('#c=') && !/bot|crawl|spider|facebookexternalhit|whatsapp|preview/i.test(navigator.userAgent)) {
    // Une carte reçue reste dans la langue de celui qui l'envoie ; les moteurs de recherche voient chaque page telle quelle.
    const garde = lire(), l = LANGUES.includes(garde) ? garde : (navigator.languages || [navigator.language]).map(x => String(x).slice(0, 2).toLowerCase()).find(x => LANGUES.includes(x)) || 'fr';
    if (l !== 'fr') {
      try { if (location.pathname.startsWith('/cartes/') && document.referrer) sessionStorage.setItem('arrivee', document.referrer); } catch { }
      location.replace('/' + l + location.pathname + location.search + location.hash);
    }
  }
  addEventListener('click', e => {
    const a = e.target.closest?.('.langues a'); if (a) { const v = new URL(a.href); v.searchParams.set('langue', a.hreflang); v.hash = location.hash; a.href = v; }
    document.querySelectorAll('.langues[open]').forEach(d => { if (!d.contains(e.target)) d.open = false; });
  });
  addEventListener('keydown', e => { if (e.key === 'Escape') document.querySelectorAll('.langues[open]').forEach(d => { d.open = false; d.querySelector('summary').focus(); }); });
}
