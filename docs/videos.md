# Vidéos de « T’as cru ? »

Les épisodes apparaissent à deux endroits :

- sur l’accueil, dans la **roue des épisodes** : les miniatures tournent au défilement, celle qui passe
  devant sort de la roue et la fiche à gauche donne son titre ;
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

Pas sur l’hébergement OVH, trop petit, ni dans Git. Deux possibilités :

1. **Un bucket Google Cloud Storage (recommandé)**, région `europe-west9` (Paris).
   - Coût : environ 0,02 € par mois pour stocker 1 Go, et environ 0,12 € par Go regardé.
   - Rien ne tourne chez vous.
   - Le bucket doit être lisible publiquement : rôle « Lecteur des objets Storage » pour `allUsers`.
   - Adresse du dossier : `https://storage.googleapis.com/<nom-du-bucket>/`.
2. **Un NAS**, exposé en `https://videos.glmprime.com/` (dossier partagé en lecture seule, proxy
   inversé et certificat Let’s Encrypt, seul le port 443 ouvert).
   - Gratuit, mais il dépend de la box et du courant.
   - Il exige de la rigueur : mises à jour, interface d’administration jamais exposée.

Le lecteur reste celui du site dans les deux cas : ni cookie, ni cadre tiers, ni bandeau de consentement.

## Mettre les vidéos en ligne

1. Télécharger les MP4 depuis le Drive dans un dossier, par exemple `~/TasCru`.
2. Les renommer (et les compresser si ffmpeg est installé) :

   ```sh
   node scripts/preparer-videos.mjs ~/TasCru
   ```

   Les fichiers prêts arrivent dans `videos-a-envoyer/` (ignoré par Git) :
   `semaine7-ep5.mp4`, `semaine7-ep4.mp4`…

3. Les envoyer dans le bucket (glisser-déposer dans la console Google Cloud) ou sur le NAS.
4. Dans `src/data/site.ts`, renseigner l’adresse du dossier :

   ```ts
   videos: 'https://storage.googleapis.com/glm-tascru/',
   ```

5. Dans `public/.htaccess`, autoriser cette adresse pour les vidéos. Ajouter à la politique de
   sécurité : `media-src 'self' https://storage.googleapis.com;` (ou `https://videos.glmprime.com`).
6. Ouvrir une PR. Une fois fusionnée, chaque miniature marquée `video: true` lance sa vidéo.

## Ajouter un nouvel épisode

1. Déposer sa miniature dans `src/assets/tascru/semaine<N>-ep<M>.png`.
2. Ajouter sa ligne **en tête** de `media.episodes`, et le thème de la semaine dans `media.themes`
   s’il est nouveau.
3. Quand la vidéo est envoyée sur l’hébergement, ajouter `video: true`.
