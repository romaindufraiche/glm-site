# Vidéos de « T’as cru ? »

La page **/tascru/** du site rassemble tous les épisodes, rangés par semaine. Chaque épisode est
décrit dans `src/data/site.ts` (`media.episodes`) : sa miniature, sa phrase d’accroche et, quand
elle est en ligne, sa vidéo. Sans vidéo, la miniature renvoie vers la page LinkedIn de GLM.

## Où sont hébergées les vidéos

Sur l’hébergement OVH du site, dans `www/videos/tascru/`, et **pas dans Git** : des dizaines de
fichiers vidéo alourdiraient le dépôt à chaque clone, et GitHub refuse les fichiers de plus de 100 Mo.

Ce choix garde les avantages du site actuel :

- aucun service tiers, donc ni cookie, ni bandeau de consentement, ni publicité ou vidéo
  suggérée après l’épisode ;
- la politique de sécurité du site reste stricte (tout vient de www.glmprime.com) ;
- rien de plus à payer : l’espace disque de l’hébergement suffit largement (un épisode d’une
  minute bien compressé pèse 5 à 15 Mo).

Le déploiement du site ne touche jamais au dossier `videos/` : il est exclu de la copie.

Si un jour l’audience devient forte (des milliers de lectures par jour), passer à un service de
diffusion vidéo (Bunny Stream, par exemple, quelques euros par mois) : seule l’adresse du dossier
change dans `site.ts`, et la politique de sécurité doit autoriser ce domaine.

## Ajouter la vidéo d’un épisode

1. **Compresser la vidéo** au format web (H.264, lecture qui démarre tout de suite) :

   ```sh
   ffmpeg -i episode.mov -c:v libx264 -crf 23 -preset slow -vf "scale=-2:1350" \
     -c:a aac -b:a 128k -movflags +faststart semaine4-ep3.mp4
   ```

   Nommer le fichier comme sa miniature, avec `.mp4` (ex. `semaine4-ep3.mp4`).

2. **La déposer sur l’hébergement**, avec FileZilla ou un autre client SFTP, avec les identifiants
   FTP/SSH de l’hébergement (ceux des secrets `SFTP_*`, à ne jamais écrire ailleurs). Dossier :
   `www/videos/tascru/` (le créer la première fois).

3. **Déclarer la vidéo** dans `src/data/site.ts`, sur l’épisode concerné :

   ```ts
   {
     miniature: 'semaine4-ep3.png',
     question: '…',
     video: 'semaine4-ep3.mp4',
   },
   ```

   Pour un nouvel épisode, ajouter aussi sa miniature (1080 × 1350) dans `src/assets/tascru/`,
   nommée `semaine<N>-ep<M>.png` : la page range les épisodes d’après ce nom.

4. Ouvrir une PR ; une fois fusionnée, le site se met à jour et l’épisode a son lecteur vidéo.

Les vidéos sont servies par www.glmprime.com : elles se lisent aussi depuis la copie du site sur
GitHub Pages, une fois le site principal en ligne chez OVH.
