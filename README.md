# sergebelmont.com

Site officiel de Serge Belmont : page d'accueil qui présente les deux jeux.

- Site statique (HTML + CSS), sans étape de construction.
- Polices hébergées sur le site (aucun appel à un service extérieur).
- `/cartes/` : cartes en musique (HTML, CSS et JavaScript, sans serveur). Le message est dans le lien, après `#c=`.
  Compteur anonyme : `cartes/compteur.js`, à installer avec `supabase/cartes.sql`, visible dans `/stats/`.
  Ne jamais réordonner les listes `CHANSONS` et `DECORS` de `cartes/app.js` : les cartes déjà envoyées en dépendent.
- Les jeux vivent dans leurs propres dépôts et sont servis sous ce domaine :
  - `/bubble-nostalgia/` : dépôt `bubble-nostalgia`
  - `/mots-fleches/` : dépôt `mots-fleches`

## Mise en ligne

Hébergé sur GitHub Pages (dépôt `sergebelmont-debug.github.io`, branche `main`).
Le domaine sergebelmont.com est relié par le fichier `CNAME` et la zone DNS chez OVHcloud.

## Modifier la page

- Texte : `index.html`
- Couleurs et mise en page : `styles.css` (variables en haut du fichier)
- Image d'aperçu des partages : `images/og-image.jpg` (1200 × 630)
