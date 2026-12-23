'use strict';
// Compteur anonyme : +1 par jour et par action. Aucun identifiant, message ni prénom n'est envoyé.
const provenance = () => {
  const p = new URLSearchParams(location.search).get('src');
  if (p) return p.toLowerCase().slice(0, 30);
  let h = '';
  // langue.js garde l'origine de la visite quand il passe à la langue de la personne.
  let ref = document.referrer; try { ref = sessionStorage.getItem('arrivee') || ref; sessionStorage.removeItem('arrivee'); } catch { }
  try { h = new URL(ref).hostname; } catch { return 'direct'; }
  const connus = [[/(^|\.)(facebook|messenger|fb)\.com$/, 'facebook'], [/(^|\.)instagram\.com$/, 'instagram'], [/(^|\.)tiktok\.com$/, 'tiktok'],
    [/(^|\.)(youtube\.com|youtu\.be)$/, 'youtube'], [/(^|\.)google\.[a-z.]+$/, 'google'], [/(^|\.)whatsapp\.com$/, 'whatsapp'],
    [/(^|\.)submithub\.com$/, 'submithub'], [/(^|\.)spotify\.com$/, 'spotify'], [/(^|\.)((twitter|x)\.com|t\.co)$/, 'x'], [/(^|\.)sergebelmont\.com$/, 'site']];
  return (connus.find(([r]) => r.test(h)) || [0, 'autre'])[1];
};
const compter = (quoi, chanson = -1, decor = -1, detail = '') => {
  // Uniquement sur le vrai site : les essais en local ne faussent pas les chiffres.
  if (!/(^|\.)sergebelmont\.com$/.test(location.hostname)) { (window.essaisCompteur ||= []).push([quoi, chanson, decor, detail]); return; }
  try {
    fetch('https://xfvyujzzrubpqzrimots.supabase.co/rest/v1/rpc/compter_carte', {
      method: 'POST', keepalive: true, referrerPolicy: 'no-referrer',
      headers: { apikey: 'sb_publishable_0__DCATjWu45u9UGz6VG4g_ZvEUW_uF', 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_quoi: quoi, p_chanson: chanson, p_decor: decor, p_detail: detail })
    }).catch(() => { });
  } catch { }
};
