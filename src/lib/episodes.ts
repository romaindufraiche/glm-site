import { media, type Episode } from '../data/site';
import { imageDe } from './images';

/** Nom commun de la miniature et de la vidéo d’un épisode : semaine<N>-ep<M>. */
export const nomEpisode = (e: Episode) => `semaine${e.semaine}-ep${e.numero}`;

/** Les épisodes, prêts à afficher : miniature, texte alternatif et adresse de la vidéo s’il y en a une. */
export const episodes = media.episodes.map((episode) => ({
  ...episode,
  nom: nomEpisode(episode),
  image: imageDe('tascru', `${nomEpisode(episode)}.png`),
  alt: `${episode.titre} Hugo\u00a0: « ${episode.replique} »`,
  // La vidéo ne se lit que si l’adresse de l’hébergement des vidéos est renseignée dans site.ts.
  video: episode.video && media.videos ? `${media.videos}${nomEpisode(episode)}.mp4` : undefined,
}));

export type EpisodeAffiche = (typeof episodes)[number];
