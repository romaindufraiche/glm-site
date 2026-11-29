/**
 * Prépare les vidéos de « T’as cru ? » pour leur hébergement (voir docs/videos.md).
 *
 * Usage : node scripts/preparer-videos.mjs <dossier des vidéos téléchargées du Drive> [dossier de sortie]
 *
 * Chaque fichier dont le nom contient « Semaine<N>-Ep<M> » (ex. TasCru-Semaine7-Ep5-Anonymisation-4x5.mp4)
 * est copié sous le nom attendu par le site, semaine<N>-ep<M>.mp4. Si ffmpeg est installé, la vidéo
 * est aussi compressée pour le web (H.264, lecture qui démarre avant la fin du téléchargement).
 */
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const [source, sortie = 'videos-a-envoyer'] = process.argv.slice(2);
if (!source) {
  process.stderr.write('Usage : node scripts/preparer-videos.mjs <dossier source> [dossier de sortie]\n');
  process.exit(1);
}

const ffmpeg = spawnSync('ffmpeg', ['-version'], { stdio: 'ignore' }).status === 0;
mkdirSync(sortie, { recursive: true });

const prets = [];
for (const fichier of readdirSync(source).sort()) {
  const nom = /semaine(\d+)-ep(\d+)/i.exec(fichier);
  if (!nom || !/\.(mp4|mov)$/i.test(fichier)) continue;
  const cible = join(sortie, `semaine${Number(nom[1])}-ep${Number(nom[2])}.mp4`);
  if (ffmpeg) {
    const r = spawnSync(
      'ffmpeg',
      ['-y', '-loglevel', 'error', '-i', join(source, fichier), '-c:v', 'libx264', '-crf', '24'].concat([
        '-preset',
        'slow',
        '-c:a',
        'aac',
        '-b:a',
        '128k',
        '-movflags',
        '+faststart',
        cible,
      ]),
      { stdio: 'inherit' },
    );
    if (r.status !== 0) {
      process.stderr.write(`Échec de la compression : ${fichier}\n`);
      continue;
    }
  } else {
    copyFileSync(join(source, fichier), cible);
  }
  const mo = (statSync(cible).size / 1e6).toFixed(1);
  prets.push(`semaine ${nom[1]}, épisode ${nom[2]}`);
  process.stdout.write(`${fichier} → ${cible} (${mo} Mo)\n`);
}

process.stdout.write(
  `\n${prets.length} vidéo(s) prête(s) dans ${sortie}/${ffmpeg ? '' : ' (copiées sans compression : ffmpeg absent)'}.\n` +
    'À envoyer sur l’hébergement des vidéos, puis indiquer video: true sur ces épisodes dans src/data/site.ts.\n',
);
