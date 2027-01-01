# TTP Creators — Site vitrine

Site officiel de l'agence de talent management **TTP Creators** (Sport & Lifestyle, Lyon · Genève).
**En production sur https://ttpcreators.pro** — toute modification poussée sur la branche de
déploiement met à jour le site public en ~1 minute. Agir en conséquence.

## Images : jamais réduites par Supabase

Ne jamais utiliser `/storage/v1/render/image/` : 100 images différentes par mois sont comprises, et les aperçus
Instagram des media kits en montraient 204 en trois semaines (alerte du 1er janvier 2027). Le déploiement les
réduit lui même (`scripts/images_reduites.py` → `/images/560/…webp` et `/images/200/…webp`), et la page remet
l'originale si une image réduite manque.

## Accueil « Bureau » (en ligne depuis le 2026-11-27, choisi par Marc)

- **`index.html` = tout l'accueil** : une page autonome (CSS et JavaScript dans le fichier, sans
  React ni police web), façon Mac sur ordinateur (barre de menus, Dock, fenêtres, Finder, Spotlight
  ⌘K, Coup d'œil, Centre de contrôle) et façon iPhone sous 720 px (écran verrouillé, widgets,
  pages d'apps, retour par glissement). Vite la construit telle quelle (`npm run build` : seul le
  CSS est compacté).
- **Données** : bloc `<script id="ttp-data" type="application/json">` (créateurs, abonnés par réseau,
  media kit, marques). À chaque déploiement ET avec le cron (prévu toutes les heures, lancé par
  GitHub quelques fois par jour en pratique), `scripts/bureau_donnees.py` le remplace dans
  `dist/index.html` par les vues publiques Supabase `public_roster` + `public_mediakit` : un créateur
  ajouté dans l'app apparaît en général dans la journée (tout de suite : Actions › Run workflow). Les comptes par réseau
  (absents des vues) sont repris du bloc du dépôt. Rafraîchir le repli du dépôt :
  `python3 scripts/bureau_donnees.py index.html`.
- **Version texte** (`<main id="texte" hidden>`, même principe que l'ancien `prerender_text.py`) :
  lue par les robots sans JavaScript, retirée par la page au démarrage. Chiffres, créateurs et
  marques réécrits par le même script.
- **Marques** : les 11 logos de `public/assets/clients/` (masques blancs), puis toutes les marques
  des media kits publics (« Ces marques lui ont fait confiance »), avec les créateurs concernés
  (« Avec Léna »). **Logos officiels** (2026-11-27) : `public/assets/marques/` + `logos.json`
  (clé = nom en minuscules sans accents ni ponctuation, comme `cle_marque()` du script ; `fond` =
  couleur de la tuile pour un logo blanc). Règle : un logo SEULEMENT si la marque est certaine
  (site officiel, Wikimedia ou Simple Icons, vérifié à l'œil, SVG sans script ni lien externe) ;
  une marque ambiguë (Emma, Saint Louis, Robur, Les Lunes, Wild, Colombus, Eno…) garde son nom
  écrit tant que Marc n'a pas confirmé. Nouvelle marque : fichier dans le dossier + ligne dans
  `logos.json`. Fautes de frappe : `CORRECTIONS` dans le script (même clé).
- **Formulaire « Rejoindre l'agence »** (fenêtre `rejoindre` : Dock, bureau, menus, ⌘K, fiche
  Contact, app iPhone) : envoie `{ type: "createur", nom, email, compte, niche, message }` à la
  fonction `site-lead` de TTP Suite (profil au scouting créateurs, tâche, push). Si elle ne répond
  pas (ancienne version, réseau, plafond), un bouton ouvre un e-mail pré-rempli (jamais de mailto
  automatique : Safari iPhone le bloque après un envoi). Mention dans `/confidentialite/#candidatures`.
- **Anciens liens** : `/#contact`, `/#services`, `/#talents`, `/#rejoindre`… ouvrent la bonne
  fenêtre (`ANCRES` en fin de script) ; `/?nolock` saute l'écran verrouillé.
- **Image de partage** : `og-bureau.jpg` (capture du Bureau, fenêtre Talents). `og-ttp.jpg` reste
  pour les media kits.
- **Toujours en clair** (choix de Marc, 2026-11-27) : `applyTheme()` force `data-theme="light"`, même
  si l'appareil est en sombre ; plus de réglage « Apparence » (Centre de contrôle, menu, ⌘K). Ne pas
  remettre de mode sombre. Les règles CSS `[data-theme="dark"]` restent mais ne servent plus.
- **Première page iPhone** : icône Calendrier en premier (choix de Marc), widget « Agence » (abonnés cumulés, créateurs, +50 campagnes, marques ;
  ouvre Résultats) à la place de l'horloge, du calendrier et des raccourcis Talents (retirés à la
  demande de Marc le 2026-11-27, ne pas les remettre). Le Calendrier reste en page 2 et dans ⌘K.
- **Icônes** (2026-11-27, après plusieurs essais refusés : illustrations, pictos au trait sur fond blanc,
  pictos sur dégradé « verre ») : dessinées en code comme les apps d'origine de l'iPhone (`APPS` dans
  `index.html`) : Roster = Fichiers, Services = Notes, Méthode = Rappels, Résultats = Numbers (barres blanches sur vert ; Bourse refusée), Marques =
  Cartes (Wallet), Rejoindre = Messages, Talents = Contacts, Contact = Mail, Histoire = Livres,
  Visionneuse = Photos. **Jamais les images Apple elles-mêmes** (droits d'Apple) : on redessine.
  Forme = coins continus façon Apple (`--squircle`, rayon 22 %, lissage 60 %). Grille téléphone aux
  mesures iOS : `--ic` 16,2 vw (64 px sur 393), marges 7 vw, widget moyen 338 × 155, Dock aligné.
- **Dossiers « vivants »** (2026-11-27, validés par Marc) : Talents (verre fumé, photos des 3 créateurs
  les plus suivis), Marques (blanc cassé, 3 vrais logos), Documents (bordeaux, fiches PDF/TXT/tableur) :
  le contenu dépasse du dossier + pastilles devant (`folderHTML()`). Sur le bureau de l'ordinateur à la
  place des dossiers bleus, et en widget « Dossiers » sur la page 1 de l'iPhone.
- **Pas d'écran verrouillé à l'arrivée** (Marc, 2026-12-02) : on arrive directement sur le bureau / l'écran
  d'accueil (`#lock` a la classe `out` dès le HTML ; il reste dans le menu « Verrouiller l'écran »).
- **Parcours marque / créateur** (2026-11-27, pour que n'importe qui comprenne) : widget Agence (iPhone) et
  widget du bureau (ordinateur, `.dw`) avec **Je suis une marque** / **Je suis créateur**, qui ouvrent les
  fenêtres `marque` et `createur` (3 étapes + boutons : voir les créateurs, roster PDF, proposer une collab /
  candidater, services, méthode). « Rejoindre » s'appelle **Candidater**. Page 1 iPhone : Calendrier,
  Services, Méthode, Résultats, Roster, Candidater (plus d'icône Marques : le dossier Marques suffit).
- **Widgets en verre fumé** (2026-12-29, choix de Marc sur le fond blanc) : le widget Agence et les deux tuiles « marque » / « créateur » sont en verre gris sombre, texte blanc, ordinateur et iPhone (une seule règle `body .mw.mw-ag, …` après les styles `.mw-ag`). Les couleurs notées plus bas (bordeaux, blanc) sont l'ancien état, gardé dessous.
- **Fond d'écran** (2026-12-20) : couleurs **unies** (`WALLS`), plus de dégradés « maillés » (Marc : « ça fait
  IA »). Par défaut **Blanc** pur (`#ffffff`, Marc le 2026-12-29 : il n'aimait pas le papier crème, « blanc mais + blanc ») ; aussi Papier (`#f1ede6`), Bordeaux et Encre. Sur un fond clair, la classe
  `body.wall-light` passe les textes (icônes, bureau, barre d'état, écran verrouillé) en encre. Pas de
  photo floutée, pas de dégradé, pas de voile par-dessus.
- **Ce qui « fait IA », retiré le 2026-12-20, à ne pas remettre** : les pastilles vertes (« Ouvert aux
  collabs », « À jour »), les trois chiffres alignés et les deux boutons pilule dans le widget du bureau
  (`.dw`). Le widget est une phrase, une ligne de chiffres en gris et deux lignes à chevron
  (Je suis une marque / Je suis créateur). Le widget Agence de l'iPhone n'a pas été touché.
- **Bureau rangé, avec widgets** (2026-12-20, Marc : « pas avoir les yeux perdus », puis une photo de bureau
  Mac qu'il aime) : plus d'icônes éparpillées ni de fichiers isolés (doublon avec le dossier Documents et le
  Dock). À gauche, le widget **Agence** (`.mw-ag`, bordeaux plein `#3d0000` depuis le 2026-12-27 : Marc a refusé le noir, le kaki puis le blanc : abonnés cumulés en grand, Instagram, TikTok,
  créateurs, marques ; ouvre Résultats) et les 3 dossiers en ligne dessous (`gridPos()`). À droite, un fichier `.jpg`
  par créateur en grille de 3 colonnes (Marc a refusé 3 grands portraits tournants : « pourquoi que 3 »).
  Au centre, « trust the process. » dans le fond (`.wall::after`), tout en minuscules, en bordeaux très foncé
  `#2b0406`, typo système en graisse fine (300, lettres à -.055em) depuis le 2026-12-29 : Marc trouvait le gras « trop gras » (choix de Marc : pas de serif, pas de ton sur ton) puis la phrase « Talent managers & chefs de projet influence indépendants » (Marc, 2026-12-20 : ne plus dire « agence » ni « sport & lifestyle » dans l'accroche) et deux tuiles façon widget
  (`.dw-l` : blanc à texte bordeaux « Je suis une marque », bordeaux plein « Je suis créateur », trio « Blanc + bordeaux » choisi par Marc le 2026-12-27 ; couleurs du texte par `--wb` / `--wk`). Sous 1 180 px de large : pas de
  widget Agence, dossiers en colonne. Une icône déplacée à la main garde sa place (`f.free`). La notification
  de bienvenue est retirée. **Dock aux mesures du Mac** (retouché le 2026-12-29, Marc : « ça fait encore trop IA ») : case de 56 px, icône à 84 %, barre en verre gris sans grande ombre portée (juste un filet), ombre courte sous chaque icône, reflet des icônes presque retiré, loupe de 56 à 86 px.
- **Page 1 de l'iPhone réagencée** (2026-12-20, Marc : « logique, simple, réaliste d'un iPhone ») : widget moyen
  Agence bordeaux (le même contenu que sur l'ordinateur, `AG_INNER`), puis deux petits widgets « Je suis une
  marque » (blanc) et « Je suis créateur » (bordeaux) (`W_PORTES`), puis les 6 apps. Le widget Dossiers passe
  en page 2 à la place du widget Résultats à barres (`W_STATS`, plus affiché : doublon avec Agence).
- **Accueil sans doublons** (2026-12-29, Marc : « une vraie cohérence, pas des doublons inutiles ») : le bureau montre les personnes et les marques, le Dock montre les pages de TTP Creators. Sur le bureau, un seul dossier (Marques) ; les dossiers Talents et Documents sont retirés (leurs fenêtres Finder existent toujours, ouvertes par le Dock et les menus). Dock : TTP, Talents, Services, Méthode, Résultats, Calendrier, Histoire, Roster, Contact, Instagram, LinkedIn, Corbeille ; plus de Visionneuse ni de Candidater (la tuile « Je suis créateur » suffit). iPhone : plus d'app Candidater en page 1, plus de widget Dossiers en page 2 (une app Marques à la place). Ne pas remettre un élément qui ouvre la même chose qu'un autre.
- **Parcours et noms** (2026-12-29, validé par Marc en test) : iPhone en 2 pages. Page 1 dans l'ordre du parcours d'une marque : Talents, Résultats, Services, Étapes (ex-Méthode), Media kit (ex-Roster), Références (ex-Marques, les marques clientes), Histoire, Calendrier. Page 2 : les créateurs. Barre du bas : TTP, Contact, Instagram, LinkedIn. Sur l'ordinateur : Dock « Comment ça marche » et « Media kit », dossier « Références ». Un mot = une seule chose : « Marques » ne désigne plus que la tuile « Je suis une marque ».
- **Widgets blancs façon Apple** (2026-12-29, choix de Marc après essais ; remplace le verre fumé, jugé terne sur fond blanc) : widget des chiffres blanc (« Abonnés cumulés » en rouge, grand chiffre fin, Instagram et TikTok à droite avec pastille rose et bleue) ; tuile « Je suis une marque » blanche, titre bleu, logos de marques clientes ; tuile « Je suis créateur » blanche, titre rose, visages des créateurs. Refusés par Marc : widget noir avec barre de couleur, tuile avec photo plein cadre, visages dans la tuile des marques. « À la une » (iPhone, page 2) : texte à gauche, photo entière à droite, plus de bandeau.
- **Effet verre sur les icônes** (2026-12-29, Marc : « l'effet liquid glass d'Apple ») : liseré lumineux sur le bord (`.icw::before`, masque squircle évidé) et reflet en haut (`.icw::after`), Dock et iPhone, pas sur la corbeille.
- **Icônes refaites d'après les images de Marc** (2026-12-29 : « je veux les mêmes ») : Contacts (anneau et silhouette gris, onglets gris/bleu/orange/vert), Numbers (vert vif, 4 barres blanches), Calendrier (bandeau rouge plus haut, chiffre fin), Mail (bleu foncé vers cyan, enveloppe blanche à traits bleus), Photos (8 pétales vifs), Instagram (dégradé jaune/rose/violet), LinkedIn. Toujours dessinées en code, aucune image Apple. WhatsApp demandé mais pas posé : aucun bouton du Dock n'ouvre WhatsApp.
- **Icônes redessinées d'après macOS 26** (2026-12-20, Marc : « les mêmes qu'Apple ») : Contacts (disque gris,
  onglets bleu / orange / vert), Notes, Rappels (points à halo), Photos (8 pétales), Mail, Messages, et un
  Calendrier du Dock à bandeau rouge avec le mois (`calIconMac()` ; l'iPhone garde `calIcon()`). Toujours
  dessinées en code, jamais les fichiers d'Apple. Les dégradés et masques partagés vont dans le bloc `<defs>`
  global (à côté de `aNotes`) : définis dans une icône du Dock, ils ne s'affichent pas sur iPhone.
  dans le fond (`.wall::after`, Instrument Serif des media kits, masqué sur téléphone) et le widget juste
  dessous. Une icône déplacée à la main garde sa place (`f.free`). La notification de bienvenue est retirée
  (elle recouvrait les photos et renvoyait « en bas de l'écran »).
- **Résultats** : barres réseaux en couleurs pleines (bordeaux / encre), « Univers du roster » en liste
  à barres, « Temps forts » en cartes (chiffre en grand). Pas de dégradés de marque, pas de pastilles.
- **Calendrier** : uniquement des dates publiques, recalculées chaque année dans la page (temps
  forts marketing avec la date limite pour réserver des créateurs, journées du sport). **Jamais**
  d'anniversaires ni de rendez-vous des créateurs sur le site public (vie privée et sécurité) :
  à n'ajouter qu'avec l'accord écrit de chaque créateur.
- **Garde-fou du déploiement** : `dist/index.html` doit porter `data-ttp-site="bureau"` (sur
  `<html>`) et le bloc `ttp-data`, sinon le déploiement est bloqué.
- **Retour à l'ancien accueil** (studio 3D React) : tag `sauvegarde-2026-11-27-accueil-studio`.
  Le code React (`src/`) reste dans le dépôt mais n'est plus construit ; `src/data.js` sert
  toujours de référence au deck agence des media kits (`CLIENTS`, `PILLARS`).

## Stack (ancien accueil React, plus construit depuis le 2026-11-27)

React 19 + Vite, **CSS pur** (pas de Tailwind, pas de TypeScript — ne pas en introduire),
`motion` (= framer-motion, importer depuis `motion/react`), `lucide-react`, `d3-geo`/`d3-timer`
(globe uniquement). Police Inter via Google Fonts (`index.html`).
3D de l'accueil : `three` + `@react-three/fiber` + `@react-three/drei` (chunk `Scene` chargé à part,
téléchargement lancé dès `main.jsx`). Pas de `@react-three/postprocessing` (retiré pour la vitesse : grain
et vignettage en CSS sur `.studio-canvas::after`) ; ⚠️ `N8AO` plante avec three 0.187.
**Vitesse** : une image d'attente (`public/assets/studio-desktop.webp` / `studio-mobile.webp`, ~40 Ko)
s'affiche tout de suite, la 3D la remplace en fondu quand modèles + photos sont chargés. À refaire si
le roster ou la pièce changent : `npm run dev` puis `node scripts/capture-poster.mjs …` (usage en tête du
fichier). Sur téléphone (`LITE`) : pas de reflet du sol, pas d'ombres PCSS, pleine résolution rétina.
Modèles simplifiés (gltf-transform `--simplify`) : ~1 Mo au total. Après un `npm install` de lib 3D, vider `node_modules/.vite` si l'écran reste blanc.

## Commandes

```bash
npm install        # première fois
npm run dev        # http://localhost:5173
npm run build      # tsc absent : vite build seul, dist/
```

## Structure

- `src/App.jsx` — assemble les sections dans l'ordre : Studio (accueil 3D, `id="hero"`), Clients,
  Manifesto, About, Services, Method, Network (globe), Stats, Story, Contact + Intro (ouverture
  « Trust The Process. » → TTP, une fois par visite) + Navbar/MenuOverlay/Footer. La section Roster
  n'est plus affichée : le roster vit dans le studio (liens « Roster » → `#hero`).
- `src/components/studio/` — **accueil « studio » 3D** (en ligne depuis 2026-11-11, validé par Marc
  et Gianni, inspiré de verasfawaz.com) : `Studio.jsx` (habillage HTML, mode zoom, jour/nuit, repli
  sans WebGL) + `Scene.jsx` (pièce, étagère, objets, caméra). Créateurs encadrés tirés en direct de
  Supabase (`src/lib/useCreators.js`, photos d'origine, jamais `/render/image/` (voir plus bas),
  ~40 Ko au lieu de 2-3 Mo) ; l'étagère avance d'un créateur toutes les 3 s en boucle. Clic télé →
  Services, carnet → Méthode, boîte « Partenaires » → logos. Objets réels = modèles Poly Haven CC0
  dans `public/assets/3d/` (voir `CREDITS.txt`, compressés gltf-transform WebP 512 + meshopt) ;
  haltères, tapis de yoga, lampe, horloge (Lyon / New York), carnet = dessinés en code. Retours de
  Marc : pas de kettlebell ni de ballons, pas de grandes marges blanches autour des photos, pas de
  texte « TTP » en police sur la télé (logo brodé à la place).
- `src/data.js` — TOUTES les données éditoriales (textes, nav, roster de repli, clients, stats).
  `CONTACT_EMAIL = partnerships@ttpcreators.pro` (source unique).
- `src/App.css` — tout le style (classes par section). `src/index.css` — reset + tokens.
- `src/components/` — un fichier par section + composants portés (voir ci-dessous)
- `public/assets/` — images. `about/marc.jpg` = Marc, `about/gianni.jpg` = Gianni,
  `creators/*.jpg` = les 8 créatrices, `clients/*.png` = logos marques (blancs, colorés via
  mask CSS), `favicon.png` (unique, 512×512), `geo/ne_110m_land.json` (globe, servi en local)
- `supabase/public_roster.sql` — vue à créer côté Supabase (voir Roster)

## Règles direction artistique (décisions utilisateur, NE PAS revenir dessus)

- DA **strictement sobre** : blanc, encre `--ink #0b0b0d`, bordeaux profond `--accent #3d0000`
  en touches discrètes. Une passe couleur complète a été appliquée puis **rejetée par les
  fondateurs** (historique git : commits `e3f4784`→`4a7126c`). **Ne pas recolorer** sans
  instruction explicite, et **montrer une capture avant de déployer** tout changement visuel.
- « Trust The Process. » — le deuxième T MAJUSCULE (initiales = TTP), effet machine à écrire :
  vit désormais dans l'animation d'ouverture (`Intro.jsx`). Accroche de l'accueil : « Talent managers &
  chefs de projet influence indépendants » (plus « agence », décision Marc 2026-12-20).
  Le 2026-12-21, « agence » a aussi quitté les libellés et menus de l'accueil (« Nous rejoindre »,
  « Nous écrire », « Candidater », widget « TTP Creators ») ; il reste seulement dans la description
  pour Google (SEO) et dans l'histoire de TTP Agency (2022).
- Navbar : logo seul (pas de texte « TTP Creators »).
- Vocabulaire : dire **« créateurs »** (masculin générique), jamais « créatrices », dans tous
  les textes visibles du site (décision Marc 2026-09-29 — garder une image ouverte du roster).
- Loaders/effets décoratifs refusés dans la section Méthode ; le AiLoader ne sert QUE dans le
  formulaire de contact pendant l'envoi.

## Composants portés depuis shadcn/Tailwind (convention)

L'utilisateur colle régulièrement des composants shadcn/aceternity/ruixen (TSX + Tailwind).
**Toujours les porter vers JSX + CSS pur** (classes préfixées dans App.css), jamais convertir
le projet. `motion` == framer-motion (ne pas installer framer-motion). Pour récupérer un
composant aceternity : `curl https://ui.aceternity.com/registry/<nom>.json` (ne PAS lancer
`npx shadcn add` — refuser l'init components.json).
Déjà portés : AnimatedHighlightText (manifesto), TooltipCard (mots soulignés pointillés),
RosterCarousel (AnimatedTestimonials), BorderBeam (boutons), PlatformStage (cards-demo-3),
DottedGlobe (wireframe-dotted-globe), AiLoader.

## Déploiement (GitHub Pages + Actions)

- Repo : `ttpcreators/websitettpcreators`. **PRODUCTION = branche `main` UNIQUEMENT.**
  L'environnement `github-pages` n'autorise plus QUE `main` (les policies `claude/react-site`
  et `claude/agency-website-m3e282` ont été supprimées le 2026-07-13). Un seul point de vérité.
- Workflow `.github/workflows/deploy.yml` (sur main) : `npm ci && npm run build` (accueil → `dist/`)
  puis `scripts/bureau_donnees.py` (roster et marques en direct) PUIS génération du **media kit** (`python3 mediakit/_build_mediakits.py`, données live Supabase)
  → `cp -r mediakit dist/mediakit` → rendu **PDF paysage** (`SERVE_DIR=dist python3
  mediakit/_render_pdfs.py`, Chrome headless) → garde-fou (build React valide, pas de `<video>`)
  → upload `dist/`. Le site + les media kits partent ENSEMBLE. (Le garde-fou vérifie désormais le
  marqueur `data-ttp-site="bureau"`, plus `id="root"`.) Cron horaire `:17` → toute
  nouvelle créatrice ajoutée dans l'app obtient sa page `/mediakit/<slug>/` + son PDF toute seule.
  Échec « Deployment failed, try again later » = transitoire GitHub → `gh run rerun <id> --failed`.
- **SEO (2026-11-11, ancien accueil React ; remplacé le 2026-11-27 par la version texte du Bureau)** :
  juste après `npm run build`, `python3 scripts/prerender_text.py` glissait dans
  `<div id="root">` de `dist/index.html` un bloc `hidden` avec le texte de la page rendue (Chrome
  headless), pour les robots sans JavaScript (ChatGPT, Claude, Perplexity). React le remplace au
  chargement : rien ne change à l'écran. Les chiffres clés et les 4 services viennent de `src/data.js`.
  Même principe dans les media kits (`.kit-static`, généré par `_build_mediakits.py`), qui ont aussi
  une fiche ProfilePage. Le sitemap généré n'a plus de `lastmod` (le cron horaire le rendait faux).
- ⚠️ La branche `claude/agency-website-m3e282` = ARCHIVE de l'ancien site (vanilla JS + media kit
  vanilla). En juil. elle avait été ré-autorisée puis avait redéployé l'ancien site par-dessus le
  vrai site React (régression corrigée le 2026-07-13). Elle est désormais **retirée des branches
  autorisées ET son workflow est neutralisé** (`on: workflow_dispatch` seul). NE PAS la
  réautoriser, NE PAS la supprimer, NE PAS déployer depuis elle.
- ⚠️ NE PAS désactiver le workflow via l'API Actions : l'entité (par chemin de fichier) est
  partagée entre branches — ça tuerait aussi les déploiements de production.
- **Media kits CRÉATEURS** : direction **« Éditorial »** choisie par Marc le 2026-10-05 (parmi 3
  directions maquettées) : page blanche, encre noire, grand serif **Instrument Serif** + **Instrument
  Sans** (woff2 auto-hébergés dans `_assets/`), photo posée comme un tirage, chiffres composés comme
  dans un article, marques en « crédits », tarifs à points de conduite, aucune case vide ni « — »
  (donnée absente = ligne masquée). Moteur `_assets/kit-editorial.js` + `kit-editorial.css` :
  une section = une page 16:9 en unités `cqw` (même rendu web ordinateur et PDF), colonne sur
  téléphone (`@media screen` uniquement, sinon le PDF prendrait la mise en page téléphone).
  Pages : couverture, plateformes (2 par page), audience, « En capture » (captures de profils +
  stats), marques et tarifs, contact. Thèmes créateurs : sans attribut = blanc ; `bordeaux`/
  `sauge` = encre d'accent (nom en italique, grands chiffres) ; `ivoire` = papier ; `minuit` =
  page noire (`kit_theme_attr` dans `_build_mediakits.py`, sélecteur `kind="creator"` dans l'app).
  Textes visibles neutres (« Qui suit Prénom », « Ces marques lui ont fait confiance »).
- **Deck AGENCE** (`/mediakit/agence/`) : même direction « Éditorial » depuis 2026-10-05.
  Moteur `_assets/agence-editorial.js` + `agence-editorial.css`, chargé APRÈS `kit-editorial.css`
  (polices, thèmes, page 16:9, pages marques et contact réutilisées). Pages : couverture (mosaïque
  des portraits du roster), l'agence (titre, accroche, piliers, chiffres), partenaires (marques
  en « générique », liste `CLIENTS` du build), 1 page par créateur (lien « Voir son media kit
  complet » vers son slug, baké par le build), casting « Qui fait quoi », concepts, contact
  (photo d'agence). Contenu éditable dans l'app (blob `agency_mediakit`) ; les anciens textes
  par défaut « créatrices » enregistrés en base sont remplacés à l'affichage (table `LEGACY`,
  idem dans l'app) tant qu'ils n'ont pas été modifiés. Thèmes = ceux des kits créateurs.
- **Aperçus de partage des media kits** (2026-10-07) : chaque kit créateur et le deck agence ont
  leur carte 1200×630 (og:image) dans le style Éditorial : page en mode `?og=1` (`buildOg` dans
  `kit-editorial.js` / `agence-editorial.js`, styles `.og-card`), capturée en JPEG par
  `_render_pdfs.py` (`render_og`) → `mediakit/<slug>/apercu-<build>.jpg` (nom versionné comme le
  PDF, gitignoré). Balises og/twitter complètes via `og_tags()` de `_build_mediakits.py` ; le kit
  UGC reprend la carte de son kit principal. Capture ratée → copie de `og-ttp.jpg` (image de
  l'accueil). Les anciens shells (créateurs retirés de l'app) n'ont pas de carte.
- **Kits UGC** : gardent `mediakit.css` (DA **« Minuit »** alignée sur l'app TTP
  Suite depuis 2026-09-29 : fond #000, surface #0a0a0a, filets #222, texte #fafafa, Inter — les
  tokens historiques `--deep/--wine/--rose/--ink…` y sont REMAPPÉS vers cette palette, ne pas les
  réinterpréter comme du bordeaux). Tout vit dans `mediakit/` (`mediakit.js` et
  `mediakit-agence.js/.css` = anciens moteurs, plus utilisés ; `_build_mediakits.py`
  = 1 shell/créateur depuis la vue anon `public_mediakit`, `_render_pdfs.py` = PDF 16:9). Les PDF
  sont gitignorés (régénérés en CI). Détails : la doc media kit côté app + la vue `public_mediakit`.
- **Thèmes des kits UGC** : `minuit` (défaut) · `ivoire` · `blanc` · `bordeaux` · `sauge`
  (`mediakit.theme`, même valeur que le kit créateur). Palettes = blocs
  `:root[data-mk-theme="…"]` de `mediakit.css` (tokens uniquement, + `--canvas`,
  `--d1…--d6` pour l'anneau). L'attribut est baké sur `<html>` par `_build_mediakits.py` (PDF CI) puis
  ré-appliqué par les JS ; `?theme=<nom>` = aperçu. Toute couleur ajoutée doit passer par un token.
- **Ouvertures des media kits** : `mediakit/_assets/ouvertures.js`, sur les kits créateurs (français, anglais, UGC) et
  celui de l'agence. Deux comptes séparés. (1) Sans nom (Marc, 2026-12-16) : après 5 s de page regardée, +1 pour ce
  créateur et ce jour (`mediakit_ouverture`). (2) Par contact (Gianni et Marc, 2027-01-01) : un lien envoyé par mail
  porte un code (`?c=`), retiré de l'adresse à l'arrivée ; après 5 s et un vrai geste, le code, la page et la date sont
  notés (`lien_ouvert`). Jamais de cookie chez un visiteur, d'adresse IP ni d'appareil. Non comptés : visites depuis l'app (`?interne=1`)
  et navigateurs connectés à TTP Suite (cookie `ttp-maison`, posé par l'app), aperçus, robots, rendu des PDF, « ne pas me suivre ». Information
  : `/confidentialite/#ouvertures` ; refus par mail. Règles : `docs/suivi-liens.md` du dépôt de l'app.
- **Version anglaise des media kits** (depuis 2026-10-07) : chaque kit existe aussi en anglais à
  `/mediakit/<slug>/en/` (deck agence : `/mediakit/agence/en/`), généré par `_build_mediakits.py`
  (`<html lang="en">`, hreflang, sélecteur FR / EN en bas à gauche, PDF + carte d'aperçu propres).
  `_assets/mk-i18n.js` (chargé avant les moteurs) donne la langue et traduit les valeurs saisies en
  français (formats, pays, villes, étiquettes, tarifs, précisions du casting). Textes libres anglais
  saisis dans l'app : `bioEn`, `ratesNoteEn` (créateur) ; `introEn`, `pillarsEn` (même position que
  `pillars`), `kpis.*LabelEn`, `concepts[].titleEn/textEn/highlightsEn` (agence). Jamais de français
  sur une page anglaise : un texte libre sans traduction est omis (bio) ou remplacé par le défaut anglais.
- GitHub Pages est **sensible à la casse** des noms de fichiers (et macOS non) : renommage de
  casse ⇒ `git mv -f` obligatoire. Les uploads web des fondateurs arrivent avec des noms
  arbitraires (`IMG_1234.jpg`, majuscules) → renommer/compresser (`sips`) puis commit.
- Cache CDN : `cache-control: max-age=600`. Après déploiement, vérifier avec `?v=$RANDOM` et
  rappeler Cmd+Shift+R à l'utilisateur.

## Domaine (OVH) et emails

`ttpcreators.pro` chez OVH : 4 A `@` → 185.199.108-111.153, CNAME `www` → `ttpcreators.github.io.`,
Pages `cname=ttpcreators.pro`, `https_enforced=true`. ⚠️ Les **MX Google restent intacts**
(emails partnerships@…) — ne jamais toucher aux MX/SPF/DMARC. Le champ sous-domaine OVH exige
`@` pour la racine.

## Roster (Supabase)

La section Roster lit `public_roster` sur le projet Supabase `zizvggziggswhrbuyhuo`
(clé anon dans `src/lib/roster.js`, publique par design). **La vue EXISTE et est active**
(vérifié 2026-07-18) : la synchro live avec l'app TTP Suite fonctionne — une créatrice ajoutée
dans l'app apparaît sur le site. `ROSTER_FALLBACK` (data.js) reste le repli si la vue est
injoignable ; définition dans `supabase/public_roster.sql`. Contrainte : tout doit rester
**0 €** (free tiers, repo public).

## Formulaire de contact

Sans backend : `FORM_ENDPOINT = ''` dans `src/components/Contact.jsx` → repli mailto pré-rempli.
Pour un envoi direct : créer un form sur formspree.io et renseigner l'URL.

## Sauvegardes

- Tags git : `v1.0` (état stable validé 2026-07-05) et `handoff-2026-07-18` (passation) ;
  branche `backup/v1-2026-07-05`. L'historique git conserve tout le reste.
- Zip local (machine de Marc) : `~/Downloads/ttp-creators-site-backup-2026-07-05.zip`
- Ancien site : branche `claude/agency-website-m3e282` (sa branche `backup-fond-blanc-v1` est
  une variante de l'ANCIEN site, sans intérêt pour le site actuel) ; copie locale dans
  `~/Claude/TTP SOCIETY/_ARCHIVE-anciennes-versions/`

## TTP Agency et dossier iPhone (choix de Marc, 2026-12-29)

- App « TTP Agency » : logo TTP en trait noir sur fond blanc (`AG_ICO`, le logo existant passé en noir en CSS), 2e icône du Dock et 4e app de la page 1 de l'iPhone. Elle ouvre le site TTP Agency (`agency/`, même onglet, `AGENCY_URL`) ; la fenêtre provisoire `agency` est retirée, `/#agency` y renvoie.
- iPhone, page 1 : une seule rangée, Talents, Résultats, le dossier « Creators » (`PH_FOLD`, `phFold`, `#phFold`) et Agency. Le dossier range Services, Étapes, Media kit, Références, Histoire, Calendrier. Sous les icônes : « Creators » et « Agency » (les noms complets se chevauchent).
- **Site TTP Agency** (2026-12-29, `public/agency/index.html`, adresse `ttpcreators.pro/agency/`, choix de Marc) : page autonome (CSS et JavaScript dans le fichier, copiée telle quelle par Vite), l'offre pour les entreprises et les marques : stratégie, communication digitale, sites web, applications. Esprit d'un modèle choisi par Marc (page produit noire) refait avec notre code : fond noir `#050505`, grand titre serré dont la 2e ligne est grise, libellés à chasse fixe numérotés « / 001 », boutons en pilule clair et sombre, sections plein écran.
  - **Objet central : le logo TTP en volume sur un socle** (choisi par Marc contre un téléphone qui montrait un site ; ne pas remettre le téléphone). 27 couches du logo empilées en CSS 3D (`.md`, masque `assets/logo/ttp-logo-white-600.webp`), qui reste à droite pendant le défilement et fait un demi-tour à chaque chapitre (`.rig[data-step]`). Sous 860 px : l'objet reste collé en haut, le texte défile dessous.
  - Police Instrument Sans (`public/assets/fonts/`, copie de celle des media kits, graisse normale seulement : pas de gras). Instagram : `@ttp.agency`. Contact : `partnerships@ttpcreators.pro`. Retour vers TTP Creators : lien en haut et ligne en bas.
  - Vouvoiement, phrases courtes, **aucun chiffre, client ou promesse inventé** : tout nouveau texte se fait valider par Marc. Mouvement réduit respecté (`prefers-reduced-motion`).
  - En local, `npm run dev` ne sert pas `/agency/` (il renvoie l'accueil) : ouvrir `/agency/index.html`, ou `npm run build` puis `npx vite preview`. En ligne, `/agency/` marche.
  - **Section Clients** (« Ils nous ont fait confiance », 2026-12-29) : 15 logos de clients de TTP Agency donnés par Marc (captures de la story « Clients » de son Instagram), détourés en blanc sur transparent dans `public/agency/clients/*.webp` : Le Club by La Maison, Chenavard, LM Horlogerie, GT Cars Lyon, Nepsee, Parlyon, Stade Métropolitain, Ravy, Maison Heure Française, A2 Bar, Fazenda Architecture, Merci l'Ami, Oxyn, RNDS, et un dont le nom reste à demander à Marc (`client-k`, sans texte alternatif en attendant). Un logo n'entre ici que si Marc confirme que c'est un client. Des photos trouvées sur Pinterest (tournages d'autres personnes) ont été écartées : pas ses photos, pas ses clients.
  - **Section « Sites réalisés »** (2026-12-29, liste donnée par Marc : « sites web que j'ai créés ») : 8 lignes cliquables (adresse, nom) vers maisonheurefrancaise.fr, rnds.app, chenavard.fr, ravy.fr, nepsee.fr, oxynstrips.com, gtcars-lyon.fr, parlyonimmobilier.fr ; un bouton du chapitre Sites web y descend. Chapitre Applications : bouton « RNDS sur l'App Store » (app iOS créée par Marc). Aucune description ni chiffre sur ces réalisations tant que Marc ne les donne pas.
  - **Images et textes** (2026-12-29, demande de Marc : « plus parlant, avec des photos, et le fait qu'on fait ça depuis plus de 8 ans ») : la section « Sites réalisés » est une galerie de 8 cartes, chacune avec la capture de la page d'accueil du site (`public/agency/sites/*.webp`, 1200 × 750, prises avec Chrome sans fenêtre, bandeau de cookies refusé), le nom, le métier et l'adresse. « Plus de 8 ans » est dit par Marc : on l'écrit tel quel (accueil, clients, phrase « Une seule équipe », description), sans année de création ni autre chiffre. Refaire une capture quand un site change. Pas de photo d'ambiance tant que Marc n'envoie pas les siennes.
  - **Section « En coulisses »** (2026-12-29) : 7 photos de tournage et de travail à l'écran (`public/agency/coulisses/*.webp`, 900 px de large) dans une grille de 4 colonnes (2 sur téléphone), plus une case de texte. Marc les a envoyées depuis Pinterest et a déclaré le 29/12/2026 que ce sont des photos qu'il a publiées lui-même et, pour les autres, qu'il a les autorisations écrites : c'est sur cette base qu'elles sont en ligne. Si un auteur ou une personne photographiée demande un retrait, enlever la photo tout de suite. L'icône Pinterest d'une des images a été recadrée.
  - **Vidéo de fond du premier écran** (2026-12-29, fichier envoyé par Marc, même déclaration de droits que les photos) : `public/agency/coulisses/tournage.mp4` (15 s, vertical 720 × 1280, sans son, 1,7 Mo) et son image fixe `tournage.webp`, posées dans `.stage` derrière le logo en volume (`video.bgv#fond`). Visible seulement au premier chapitre (elle s'efface dès le chapitre 2 et se met en pause), assombrie et fondue vers le noir. En « mouvement réduit », seule l'image fixe s'affiche. Sur ordinateur elle n'occupe que la moitié droite, ce qui convient à une vidéo verticale.
  - **Le logo en volume et son socle sont supprimés** (2026-12-29, Marc : « plus beau, et que ça fasse moins IA »). Ne pas les remettre, ni aucun objet 3D fabriqué en CSS, halo ou socle. À la place, la colonne de droite (`.stage`) porte un cadre (`.frame#cadre`, 4/5, coins de 12 px) qui montre une image réelle par chapitre, en fondu : 1 la vidéo de tournage avec le logo blanc à plat par-dessus, 2 les maquettes d'identité, 3 la séance en studio, 4 le site Chenavard sur téléphone, 5 la page de l'app RNDS (`public/agency/cadre/*.webp`, captures en format téléphone). Sur téléphone le cadre devient le bandeau du haut. Les notes plus haut qui parlent du logo en volume décrivent l'ancienne version.
  - **Retour du logo en volume** (2026-12-29, le soir) : Marc a finalement voulu garder le logo en volume sur son socle, avec « une texture plus sympa », et le socle **en noir** (il a refusé le marbre veiné de blanc : « nan en noir »). État actuel : socle noir à grain fin (bruit SVG `--grain`, arête claire en haut des faces), logo en métal brossé (dégradé à plusieurs reflets + grain, tranche plus sombre au milieu via `--l`). Les images réelles par chapitre (`.frame#cadre`) restent, mais en fond sombre derrière l'objet, plus en cadre. La note précédente « logo en volume supprimé » est donc dépassée.
- Socle supprimé (30 déc. 2026, demande de Marc : « enlève le bloc en bas, laisse le logo ») : le logo en volume flotte seul devant les images, sans socle ; grille des logos clients sans lignes ; sur mobile le fond de la scène est plein pour que le texte ne se voie pas à travers.
