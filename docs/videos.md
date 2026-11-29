# Vidéos de « T’as cru ? »

Les épisodes apparaissent à deux endroits :

- sur l’accueil, dans la **galerie** : le défilement fait avancer dans un couloir ; chaque thème
  (une semaine) est une salle, son nom au centre, ses épisodes accrochés aux murs de gauche et de
  droite. Des boutons mènent directement à un thème ;
- sur la page **/tascru/**, rangés par semaine et par thème.

Un clic sur une miniature ouvre le **lecteur** (`src/components/LecteurEpisode.astro`) :

- si la vidéo est en ligne, elle se lance ;
- sinon, l’épisode s’affiche en grand, avec un lien vers la page LinkedIn de GLM.

## Où sont décrits les épisodes

Dans `src/data/site.ts`, `media.episodes` (du plus récent au plus ancien) :

```ts
{ semaine: 7, numero: 5, titre: 'Sans les noms, c’est anonyme ?', replique: 'J’ai supprimé la colonne des noms !', video: true },
```

- **Miniature** : `src/assets/tascru/semaine<N>-ep<M>.png` (1080 × 1350). Le build échoue si elle manque.
- **Vidéo** : `semaine<N>-ep<M>.mp4`, sur l’hébergement des vidéos. `video: true` indique qu’elle y
  est déposée.
- **Thème de la semaine** : `media.themes`, tel qu’il figure en haut des miniatures.

## Où héberger les vidéos

Pas sur l’hébergement OVH, trop petit, ni dans Git.

**Gratuitement : Cloudflare R2 (recommandé).**

- 10 Go de stockage gratuits, soit plus de 400 épisodes de 20 Mo (davantage une fois compressés).
- Lectures gratuites, sans limite de volume : pas de facture si une vidéo fait le buzz.
- Il faut un compte Cloudflare avec une carte bancaire enregistrée pour activer R2. Rien n’est
  facturé tant qu’on reste sous les seuils gratuits.

Mise en place :

1. Sur dash.cloudflare.com : **R2 → Créer un bucket**, nommé `glm-tascru`, emplacement Europe.
2. Onglet **Paramètres → Accès public → Sous-domaine r2.dev : Autoriser**. Cloudflare donne une
   adresse du type `https://pub-xxxxxxxx.r2.dev/`.
3. Glisser-déposer les vidéos dans le bucket.

L’adresse r2.dev convient au trafic d’un site vitrine ; Cloudflare la limite en cas de très forte
affluence. Pour aller plus loin, on la remplace par `videos.glmprime.com`, ce qui demande de gérer
le DNS de glmprime.com chez Cloudflare.

Autres possibilités :

- **Un bucket Google Cloud Storage**, région `europe-west9` (Paris). Environ 0,02 € par mois pour
  1 Go stocké et 0,12 € par Go regardé ; adresse `https://storage.googleapis.com/<bucket>/`.
- **Un NAS**, exposé en `https://videos.glmprime.com/`. Gratuit, mais il dépend de la box et du
  courant, et exige de la rigueur : mises à jour, interface d’administration jamais exposée.
- **YouTube** (gratuit, sans limite) : à éviter ici. Son lecteur dépose des cookies, ce qui
  imposerait un bandeau de consentement et d’ouvrir la politique de sécurité aux cadres tiers.

Avec R2, Google Cloud ou le NAS, le lecteur reste celui du site : ni cookie, ni cadre tiers, ni
bandeau de consentement.

## Mettre les vidéos en ligne

1. Télécharger les MP4 depuis le Drive dans un dossier, par exemple `~/TasCru`.
2. Les renommer (et les compresser si ffmpeg est installé) :

   ```sh
   node scripts/preparer-videos.mjs ~/TasCru
   ```

   Les fichiers prêts arrivent dans `videos-a-envoyer/` (ignoré par Git) :
   `semaine7-ep5.mp4`, `semaine7-ep4.mp4`…

3. Les envoyer dans le bucket (glisser-déposer) ou sur le NAS.
4. Dans `src/data/site.ts`, renseigner l’adresse du dossier, terminée par « / » :

   ```ts
   videos: 'https://pub-xxxxxxxx.r2.dev/',
   ```

5. Dans `public/.htaccess`, autoriser cette adresse pour les vidéos. Ajouter à la politique de
   sécurité : `media-src 'self' https://pub-xxxxxxxx.r2.dev;` (avec la vraie adresse).
6. Ouvrir une PR. Une fois fusionnée, chaque miniature marquée `video: true` lance sa vidéo.

## Ajouter un nouvel épisode

1. Déposer sa miniature dans `src/assets/tascru/semaine<N>-ep<M>.png`.
2. Ajouter sa ligne **en tête** de `media.episodes`, et le thème de la semaine dans `media.themes`
   s’il est nouveau.
3. Quand la vidéo est envoyée sur l’hébergement, ajouter `video: true`.
