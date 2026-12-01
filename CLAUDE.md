# Actu Crue (dépôt GitHub `jarvis-content-ia`, paquet `jarvis-site`)

Chaîne YouTube Shorts d'actualité, produite de bout en bout par un pipeline automatique, avec une file de validation humaine. Interface : React 19 + Vite, un seul gros composant. Backend : fonctions Netlify (`netlify/functions/`), données dans Netlify Blobs. Déploiement : Netlify, build `npm run build` → `dist`. Tout `/api/*` est redirigé vers `/.netlify/functions/*`.

## Règles de travail (économie de limite d'usage)

- **Ne jamais lire en entier** `src/JarvisApp.jsx` (75 Ko), `netlify/functions/edit_template.js` (51 Ko) ni `netlify/functions/_auto-core.js` (42 Ko). Chercher avec Grep, puis lire avec `offset`/`limit`.
- **Ne jamais ouvrir `edit_template.js`** : c'est une constante JSON générée (modèle de montage Shotstack), pas du code à relire.
- Pas de `package-lock.json` ni de `node_modules` dans les lectures.
- Ne pas commiter `.DS_Store`.
- **Avant toute suppression de fichiers** (commit compris), dire exactement lesquels et attendre mon accord. Le 19/11, 45 fonctions supprimées par erreur puis restaurées ont coûté près de la moitié d'une limite hebdomadaire.
- Messages de commit en français, sans accents (convention du dépôt).
- Ne pas déployer ni appeler d'API payante (Shotstack, ElevenLabs, HCTI, Anthropic, Upload-Post) pour « tester » sans me prévenir : les clés sont celles de la production.

## Le pipeline

Trois temps. Les fonctions `*-background` ont jusqu'à 15 min ; les crons Netlify sont limités à ~30 s et ne font que déclencher.

1. **Temps A : production** (`auto-pipeline.js`, cron `0,15,30,45 3-7 * * *`). Il déclenche une background function par vidéo (`auto-produce-one-background.js`) et attend le 202. Logique dans `_auto-core.js` : choix du créneau, du sujet (`findFreshTopic`), angle et registre éditorial (`pickAngleAndRegister`), script, voix, visuels, images de marque, lancement du montage. Plan du jour : `DAILY_PLAN` (4 vidéos : 2 géopolitique + société + éco).
2. **Temps B : collecte** (`auto-collect.js`, cron toutes les 5 min). Récupère les montages Shotstack terminés et les range dans la file « À valider ».
3. **Notification** (`auto-notify.js`, cron 5 h–9 h) : un seul mail récapitulatif par jour (Resend).
4. **Validation et publication** : dans l'onglet « À valider », j'approuve ; `youtube-upload-background.js` publie sur YouTube (privé + planifié) et `crosspost-background.js` envoie vers Instagram, Facebook et TikTok (brouillon) via Upload-Post.

Mode manuel accéléré : `manual-pipeline-background.js` (mêmes étapes depuis un sujet choisi).

## Formats longs (dossier `studio/`, branche `main` distante)

Production de vidéos de ~9 min, en plus des shorts. Elle ne passe pas par les fonctions Netlify : trois routines cloud (mardi géopolitique, jeudi économie/énergie, dimanche tech/IA) démarrent à 05:41 (Paris), clonent le dépôt, lisent `studio/RUNBOOK-FORMAT-LONG.md` (modèle validé le 23/11/2026) et déposent la vidéo dans « À valider » avant 9 h. Publication prévue à 18:00 (mardi, jeudi) et 11:00 (dimanche).

- `studio/RUNBOOK-FORMAT-LONG.md` : la recette en 7 étapes (sujet, script, voix calée au mot, découpage `beats.json`, photos, vidéos, montage). À suivre, pas à réécrire.
- `studio/planning-long.md` : sujet prévu par créneau. Une ligne « PAS DE PRODUCTION » arrête la routine.
- `studio/build_long.cjs`, `studio/tts_to_subs.cjs`, `studio/templates/` : générateurs et habillages.
- `studio/productions/<slug>/` : une production par vidéo (`beats.json`, `pexels.json`, `production.json`, images). Ne pas lire ces JSON en entier.
- Règle de script : un chapitre de retour en arrière (histoire de la personne ou de l'entreprise, ou contexte géopolitique du pays) ; pas de #Shorts sur les formats longs.

Avant de travailler ici, faire `git pull --ff-only` : le dépôt local peut être en retard sur `origin/main`.

## Fonctions (47 fichiers)

| Rôle | Fichiers |
| --- | --- |
| Cœur partagé (non appelables) | `_auto-core.js` (production autonome), `_script-core.js` (prompt et parsing du script), `_mask-html.js` (masque HTML pour HCTI), `_youtube-oauth.js` |
| Production | `auto-pipeline`, `auto-produce-background`, `auto-produce-one-background`, `manual-pipeline-background`, `generate-script-background`, `fetch-news-background`, `fetch-visuals` (Pexels), `generate-audio` (ElevenLabs), `store-audio`, `serve-audio`, `generate-brand-images`, `generate-thumbnail` (HCTI), `assemble-video` et `render-status` (Shotstack), `render-pilote` |
| Collecte et file | `auto-collect`, `validation-queue`, `auto-notify`, `send-email` |
| Publication | `youtube-connect`, `youtube-callback`, `youtube-status`, `youtube-token`, `youtube-upload-background`, `youtube-upload-status`, `crosspost-background`, `crosspost-status` |
| Analyse | `youtube-analytics`, `export-analysis-background`, `export-status`, `export-download`, `scripts-history`, `scripts-archive` |
| Lecture de résultats (polling) | `script-result`, `news-result`, `auto-pipeline-status`, `auto-collect-status`, `manual-pipeline-status` |
| Diagnostic et tests | `auto-diag` (lecture seule, une URL), `auto-collect-test-background`, `auto-pipeline-test-background`, `auto-slot-test-background` |

Les fonctions « scheduled » renvoient 403 si on les appelle à la main : pour tester, utiliser les variantes `*-test-background`. Chaque fonction déclare sa route dans `export const config = { path: "/api/..." }`.

## Interface (`src/JarvisApp.jsx`)

Un seul composant `JarvisApp` (à partir de la ligne ~75). Quatre vues, définies par `setView` autour de la ligne 846 : `dashboard`, `pipeline` (Pipeline Shorts), `validation` (À valider), `settings` (Paramètres). Thème dans l'objet `T` (ligne 6). Le journal des décisions passe par `addToLog`. Pour modifier une vue, chercher `view === "..."` plutôt que de lire le fichier.

## Stockage et variables

- Stores Netlify Blobs, tous préfixés `jarvis-` : `jarvis-auto-jobs` (jobs et scripts de production), `jarvis-scripts`, `jarvis-scriptjobs`, `jarvis-news`, `jarvis-audio`, `jarvis-brand-cache`, `jarvis-visual-memory`, `jarvis-youtube-tokens`, `jarvis-crosspost-status`, `jarvis-export`.
- Mémoire anti-répétition : fenêtre glissante de 7 jours (sujets refusés et produits) et 14 jours (angles et registres). Voir `getAvoidTopics`, `MEMORY_DAYS`.
- Variables d'environnement (jamais dans le code ni dans le dépôt) : `ANTHROPIC_API_KEY`, `SHOTSTACK_API_KEY`/`SHOTSTACK_ENV`, `ELEVENLABS_API_KEY`/`ELEVENLABS_VOICE_ID`, `PEXELS_API_KEY`, `HCTI_USER_ID`/`HCTI_API_KEY`, `RESEND_API_KEY`/`NOTIFY_EMAIL`, `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET`, `UPLOAD_POST_USER`/`UPLOAD_POST_API_KEY`, `FACEBOOK_PAGE_ID`, `CROSSPOST_ENABLED`, `NETLIFY_API_TOKEN`, `NETLIFY_BLOBS_TOKEN`, `SITE_ID`.
- Les appels au modèle utilisent `claude-sonnet-4-6` (`_auto-core.js`, `generate-script-background.js`, `fetch-news-background.js`, `crosspost-background.js`), facturés à part sur la clé API, pas sur l'abonnement.

## Pièges connus

- Une fonction « scheduled » ne reçoit pas d'origine publique fiable : le cœur reconstruit l'URL de base (`base`) lui-même.
- `render-pilote.js` enregistre un job dans `jarvis-auto-jobs` que `auto-collect` ramasse ; il ne publie rien directement.
- Les fichiers de montage Shotstack et les overlays vivent dans `public/actu-assets/`.
