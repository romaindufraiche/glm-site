/**
 * Contenu éditable du site GLM.
 *
 * C’est le SEUL fichier à modifier pour changer les textes, les projets, l’équipe,
 * les posts LinkedIn ou les coordonnées. Les composants ne contiennent aucun contenu métier.
 * Les types garantissent qu’une donnée mal saisie fait échouer le build (npm run build)
 * au lieu de casser le site en production.
 *
 * Chaque contenu provisoire est marqué « TODO: » : la liste complète est dans le README.
 */

/* ------------------------------------------------------------------ */
/* Types                                                              */
/* ------------------------------------------------------------------ */

/** Les trois couleurs d’accent de la charte. */
export type Accent = 'corail' | 'jade' | 'bleu';

export type CalibreId = 'web' | 'ia' | 'robotique';

export interface Calibre {
  numero: '01' | '02' | '03';
  nom: string;
  accent: Accent;
}

export interface Expertise {
  calibre: CalibreId;
  titre: string;
  texte: string;
  /** Mention affichée sous le texte, par exemple « En développement ». */
  statut?: string;
}

/** Animation jouée au survol de la carte projet (voir src/components/AnimationProjet.astro). */
export type AnimationProjet = 'amicale' | 'crocomix' | 'infohub' | 'synapse' | 'pepites';

export interface Projet {
  nom: string;
  /** Pour qui : le client, « Projet GLM » pour un outil interne, « Projet R&D »… */
  client: string;
  calibre: CalibreId;
  /** Présentation du projet en deux ou trois phrases. */
  description: string;
  /** Ce qu’on a construit, en quelques mots-clés courts. */
  points: string[];
  /**
   * Capture d’écran déposée dans src/assets/projets/, recadrée au format 16:10 (1440 × 900) :
   * les animations sont calées sur ce cadrage. Sans image, l’animation sert d’illustration.
   */
  image?: { fichier: string; alt: string };
  /** Vidéo courte (muette, en boucle) déposée dans public/videos/ : <nom>.webm et <nom>.mp4, lancée au survol. */
  video?: string;
  animation?: AnimationProjet;
  lien?: { url: string; libelle: string };
  /**
   * Produit que GLM vend : sa carte mène à sa page dédiée (chemin interne, ex. « /configurateur-parcs-aquatiques/ »),
   * avec un bouton pour demander une démo.
   */
  page?: { chemin: string; libelle: string };
  /** Projet d’exemple : la carte affiche la mention « Exemple ». À retirer une fois le vrai projet saisi. */
  exemple?: boolean;
}

export interface EtapeMethode {
  titre: string;
  texte: string;
}

export interface Associe {
  prenom: string;
  nom: string;
  role: string;
  /** Parcours, affiché sous le rôle en une ligne courte (ex. « Télécom Paris · ESSEC »). */
  formation?: string;
  /** Deux phrases maximum : ce que l’associé apporte concrètement aux clients. */
  bio: string;
  /** Domaines d’expertise affichés en repères (3 à 4 mots-clés courts). */
  expertises: string[];
  /** Couleur de la bande du fondateur (ordre du logo : corail, jade, bleu). */
  accent: Accent;
  /**
   * Nom du fichier photo déposé dans src/assets/equipe/ (ex. « romain-dufraiche.jpg »).
   * Photo carrée, visage centré, 400 × 400 px minimum : elle est affichée dans un petit rond
   * et le site génère lui-même les versions optimisées. Sans photo, les initiales s’affichent.
   */
  photo?: string;
  /** URL du profil LinkedIn personnel. */
  linkedin?: string;
}

/* ------------------------------------------------------------------ */
/* Identité et coordonnées                                            */
/* ------------------------------------------------------------------ */

export const siteMeta = {
  nom: 'GLM',
  // Domaine déduit de l’adresse contact@glmprime.com. À ajuster si le site est servi sans « www ».
  url: 'https://www.glmprime.com',
  titre: 'GLM · Architectes de la tech',
  description:
    'GLM conçoit et construit les systèmes numériques des entreprises : sites web, automatisation et intelligence artificielle, et demain robots autonomes. Une seule équipe, du premier échange à la mise en service.',
  locale: 'fr_FR',
} as const;

export const entreprise = {
  raisonSociale: 'GLM',
  forme: 'SAS',
  // Informations reprises de l’extrait Kbis du 28 juillet 2026.
  siren: '108 105 529',
  rcs: 'RCS Pontoise 108 105 529',
  capital: '300 €',
  adresse: '51 rue Pierre-Émile Lesacq, 95110 Sannois',
  // Numéro calculé à partir du SIREN (clé 09) : à vérifier dans l’espace professionnel impots.gouv.fr.
  tva: 'FR09 108 105 529',
  // Numéro obligatoire dans les mentions légales (LCEN art. 6) : numéro WhatsApp de GLM, à confirmer.
  telephone: '+33 6 51 28 01 91',
  ville: 'Sannois',
  departement: 'Val-d’Oise',
  /** Directeur de la publication : en SAS, le représentant légal (le Président). */
  directeurPublication: 'Romain Dufraiche, Président',
  /** Date de dernière mise à jour des pages légales : à changer à chaque modification de leur contenu. */
  miseAJourLegale: '1er octobre 2026',
  /**
   * Médiateur de la consommation : obligatoire uniquement si GLM vend à des particuliers
   * (Code de la consommation, art. L612-1). Laisser vide tant que les prestations sont réservées aux professionnels.
   */
  mediateur: undefined as { nom: string; url: string } | undefined,
  /** Données du formulaire de contact. */
  donnees: {
    messagerie: 'OVHcloud, France',
    // Durée recommandée par la CNIL pour les échanges avec des prospects : à ajuster si besoin.
    conservation: '3 ans à compter du dernier échange',
  },
} as const;

/**
 * Hébergeurs possibles du site (LCEN art. 6 : nom, adresse et téléphone de l’hébergeur).
 * Le build choisit le bon avec la variable PUBLIC_HEBERGEMENT (voir src/lib/hebergement.ts).
 */
export const hebergeurs = {
  ovh: {
    nom: 'OVH SAS',
    adresse: '2 rue Kellermann, 59100 Roubaix, France',
    telephone: '1007',
    url: 'https://www.ovhcloud.com',
  },
  githubPages: {
    nom: 'GitHub, Inc. (service GitHub Pages)',
    adresse: '88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, États-Unis',
    // TODO: numéro relevé dans l’annuaire ARIN (contact « Office » de GitHub), à confirmer auprès de GitHub.
    telephone: '+1 415 857 5430',
    url: 'https://github.com',
  },
} as const;

export const contact = {
  email: 'contact@glmprime.com',
  // TODO: vérifier l’URL de la page LinkedIn (reprise de l’ancien site).
  linkedin: 'https://www.linkedin.com/company/glmprime/',
  /** Numéro WhatsApp au format international, sans « + » ni espaces. */
  whatsapp: '33651280191',
  whatsappMessage: 'Bonjour GLM, je souhaite échanger sur un projet.',
  /** Script PHP de traitement du formulaire, déposé avec le site sur OVH (voir public/contact.php). */
  endpoint: '/contact.php',
  sujets: ['Web & communication', 'Automatisation & IA', 'Robotique', 'Démo MyPark', 'Autre'],
} as const;

/* ------------------------------------------------------------------ */
/* Page d’accueil : textes de la visite                               */
/* ------------------------------------------------------------------ */

export const accueil = {
  surtitre: 'Architectes de la tech',
  titre: 'On conçoit et on construit les systèmes numériques des entreprises.',
  accroche: 'Site web, automatisation, data, IA… et demain, les\u00a0robots.',
  indice: 'Faites défiler',
  /** Mots affichés en grand entre deux sections. */
  passages: { methode: 'Méthode', projets: 'Projets', media: 'Notre média', vision: 'Vision' },
  projets: { titre: 'Une histoire vraie vaut dix promesses.' },
  contact: {
    titre: 'Parlons-en.',
    texte: 'Un site, un process à automatiser, une idée encore floue : racontez-nous votre métier.',
  },
} as const;

/* ------------------------------------------------------------------ */
/* Offres                                                             */
/* ------------------------------------------------------------------ */

export const calibres: Record<CalibreId, Calibre> = {
  web: { numero: '01', nom: 'Web & communication', accent: 'bleu' },
  ia: { numero: '02', nom: 'Automatisation & IA', accent: 'corail' },
  robotique: { numero: '03', nom: 'Robotique', accent: 'jade' },
};

export const expertises: Expertise[] = [
  {
    calibre: 'web',
    titre: 'La façade',
    texte:
      'Sites web, e-commerce, applications, personal branding, campagnes de prospection et de communication. Ce qui vous rend visible et construit votre image.',
  },
  {
    calibre: 'ia',
    titre: 'La structure',
    texte:
      'Process automatisés, ERP, CRM, data, IA intégrée à vos outils, assistants personnels. Ce qui fait tourner l’entreprise et vous fait gagner du temps et de l’argent.',
  },
  {
    calibre: 'robotique',
    titre: 'L’extension',
    texte: 'Robots autonomes pilotés par IA. Ce qui prend en charge le travail physique.',
    statut: 'En développement',
  },
];

/* ------------------------------------------------------------------ */
/* Projets                                                            */
/* ------------------------------------------------------------------ */

// Projets décrits par les associés, captures du dossier Drive « Site / Projets ».
// L’ordre alterne les domaines (robotique, web, IA…) : c’est l’ordre de l’anneau.
export const projets: Projet[] = [
  {
    nom: 'MyPark, le configurateur 3D de parcs aquatiques',
    client: 'Produit GLM · Marque blanche',
    calibre: 'web',
    description:
      'MyPark est un logiciel que nous vendons en marque blanche : vos clients conçoivent leur parc aquatique gonflable en 3D, sur leur plan d’eau, avec son prix aussitôt. Générateur, assistant, tracé au stylo et visite animée, sur votre site Internet ou sur un portail à votre nom.',
    points: ['Marque blanche', 'Générateur de parcs', 'Assistant', 'Devis en temps réel'],
    image: {
      fichier: 'configurateur.webp',
      alt: 'Le configurateur : un parc aquatique gonflable généré sur un lac, avec son prix, sa capacité et ses dimensions.',
    },
    page: { chemin: '/configurateur-parcs-aquatiques/', libelle: 'Découvrir le produit' },
  },
  {
    nom: 'L’échiquier autonome',
    client: 'Projet R&D',
    calibre: 'robotique',
    description:
      'Une intelligence artificielle qui joue aux échecs, et l’échiquier qui va avec. Nous avons conçu et fabriqué toute son architecture : un chariot aimanté sur deux axes déplace les pièces, des LED indiquent les coups, et l’on joue à la voix contre notre moteur ou contre Stockfish.',
    points: ['Moteur d’échecs (Minimax)', 'Commande vocale', 'Mécanique sur deux axes', 'Éclairage LED'],
    image: {
      fichier: 'echiquier.webp',
      alt: 'L’échiquier autonome : une pièce avance seule sur le plateau en bois.',
    },
    video: 'echiquier',
  },
  {
    nom: 'Ombres & Reliques, un jeu vidéo dans le navigateur',
    client: 'Projet GLM',
    calibre: 'web',
    description:
      'Nous avons créé un jeu vidéo qui tourne directement dans le navigateur, de la conception graphique au gameplay, en passant par les mondes et les objets. Il est en ligne et 100 % fonctionnel.',
    points: ['Conception graphique', 'Gameplay', 'Mondes et objets', 'En production'],
    image: {
      fichier: 'ombres-reliques.webp',
      alt: 'Partie d’Ombres & Reliques : le héros affronte une horde de goules dans une salle du donjon.',
    },
    video: 'ombres-reliques',
    lien: { url: 'https://krokow.github.io/Ombres-Reliques', libelle: 'Jouer' },
  },
  {
    nom: 'Pépites, l’analyse de portefeuille',
    client: 'Projet GLM',
    calibre: 'ia',
    description:
      'Un algorithme qui analyse l’actualité et un portefeuille financier, puis propose des signaux d’achat ou de vente sur une sélection d’actions définie à l’avance. C’est un outil d’aide à la décision, pas un conseil en investissement.',
    points: [
      'Analyse de l’actualité',
      'Suivi de portefeuille',
      'Indicateurs techniques',
      'Signaux d’achat et de vente',
    ],
    image: {
      fichier: 'pepites.webp',
      alt: 'Écran de Pépites : graphique en chandeliers d’une action avec moyennes mobiles, volumes et RSI.',
    },
    animation: 'pepites',
  },
  {
    nom: 'Le site de l’Amicale des PME du Val-d’Oise',
    client: 'Amicale des PME du Val-d’Oise',
    calibre: 'web',
    description:
      'Un projet complet, de l’étude à la mise en ligne. Les adhérents achètent leurs billets et profitent des offres partenaires ; le bureau publie, suit les commandes et gère la billetterie depuis son espace.',
    points: [
      'Étude et conception',
      'Parcours d’achat de billets',
      'Paiement en ligne',
      'Espace administrateur',
      'Publication des offres',
      'Commandes et billetterie',
      'Génération des fichiers',
    ],
    image: {
      fichier: 'amicale.webp',
      alt: 'Page d’accueil du site de l’amicale : bandeau bleu, blanc, rouge, catégories d’offres et offres à la une.',
    },
    animation: 'amicale',
  },
  {
    nom: 'CrocoMix, le studio de remix',
    client: 'Projet GLM',
    calibre: 'ia',
    description:
      'Nous avons développé un algorithme qui sépare la voix, les instruments et chaque son d’un morceau pour isoler chaque piste audio. Nous avons aussi dessiné le logiciel et l’avons mis en production : on remixe, on crée du contenu, directement dans le navigateur.',
    points: [
      'Séparation des pistes par IA',
      'Une piste par instrument',
      'Design du logiciel',
      'Mise en production',
    ],
    image: {
      fichier: 'crocomix.webp',
      alt: 'Console de CrocoMix : forme d’onde du morceau, une tranche par instrument, effets et oscilloscope.',
    },
    animation: 'crocomix',
  },
  {
    nom: 'Synapse, le home cinéma personnalisé',
    client: 'Projet GLM',
    calibre: 'web',
    description:
      'Nous avons construit une grande base de films qui rassemble les films disponibles et les centralise dans un home cinéma : bandes-annonces, où les regarder, notes et recommandations personnalisées. Toute l’interface graphique est faite maison.',
    points: ['Base de films', 'Recommandations', 'Application installable', 'Design de l’interface'],
    image: {
      fichier: 'synapse.webp',
      alt: 'Accueil de Synapse au style cyberpunk : film à la une et rangée des tendances de la semaine.',
    },
    animation: 'synapse',
    lien: { url: 'https://krokow.github.io/synapse/', libelle: 'Voir l’application' },
  },
  {
    nom: 'InfoHub, le tableau de bord de la journée',
    client: 'Projet GLM',
    calibre: 'ia',
    description:
      'Un écran qui rassemble l’actualité financière et géopolitique, la météo, les tendances des réseaux sociaux, la playlist du moment et les résultats sportifs. Pensé pour l’écran de la maison ou l’ordinateur de bord d’une voiture : le récapitulatif de sa journée en un coup d’œil.',
    points: [
      'Finance et géopolitique',
      'Météo',
      'Tendances sociales',
      'Musique',
      'Sport',
      'Données en direct',
    ],
    image: {
      fichier: 'infohub.webp',
      alt: 'Tableau de bord InfoHub au style néon : météo, crypto, actualités, musique, sport et suivi de l’ISS.',
    },
    animation: 'infohub',
  },
];

/* ------------------------------------------------------------------ */
/* Méthode                                                            */
/* ------------------------------------------------------------------ */

export const methode = {
  idee: 'La technologie s’adapte à votre métier, jamais l’inverse.',
  // TODO: relire les phrases des étapes (rédigées à partir de la charte v0.5).
  etapes: [
    {
      titre: 'Écouter',
      texte: 'On part de votre métier et de ce qui vous coûte du temps et de l’argent.',
    },
    {
      titre: 'Concevoir',
      texte: 'On dessine la solution sur mesure, avec un devis clair avant d’écrire une ligne.',
    },
    {
      titre: 'Construire',
      texte: 'On développe, on teste avec vous et on ajuste jusqu’à ce que tout tourne.',
    },
    {
      titre: 'Accompagner',
      texte: 'On met en service, on forme vos équipes et on reste après la livraison.',
    },
  ] satisfies EtapeMethode[],
} as const;

/* ------------------------------------------------------------------ */
/* Équipe                                                             */
/* ------------------------------------------------------------------ */

export const equipe: { titre: string; texte: string; associes: Associe[] } = {
  titre: 'Trois associés, une seule équipe.',
  texte:
    'On s’est rencontrés en cours de data science, en Californie. De retour en France, on a créé GLM pour construire quelque chose à nous. Chaque projet est suivi par toute l’équipe.',
  // TODO: vérifier que chaque photo correspond au bon associé.
  associes: [
    {
      prenom: 'Romain',
      nom: 'Dufraiche',
      role: 'Président',
      formation: 'Ingénieur en électronique et ingénieur en informatique · Télécom Paris · ESSEC',
      bio: 'Il porte la vision stratégique de GLM et traduit vos besoins métier en un projet clair.',
      expertises: ['Stratégie', 'Organisation', 'Relation client'],
      accent: 'corail',
      photo: 'romain-dufraiche.webp',
      linkedin: 'https://www.linkedin.com/in/romain-dufraiche/',
    },
    {
      prenom: 'Théo',
      nom: 'Delaforge',
      role: 'Expert technique',
      formation: 'Ingénieur data et IA, audit des systèmes informatiques · École des Mines',
      bio: 'Il conçoit l’architecture de chaque solution et veille à sa solidité, du code à la mise en production.',
      expertises: ['Architecture', 'Développement', 'IA & données'],
      accent: 'jade',
      photo: 'theo-delaforge.png',
      linkedin: 'https://www.linkedin.com/in/theo-delaforge/',
    },
    {
      prenom: 'Romain',
      nom: 'Yerolymos',
      role: 'Développement et partenariats',
      formation: 'Ingénieur en cybersécurité · Développement international · ESIEE Paris',
      bio: 'Il sécurise les systèmes que l’on construit et développe les partenariats de GLM.',
      expertises: ['Cybersécurité', 'Partenariats', 'Réseau'],
      accent: 'bleu',
      photo: 'romain-yerolymos.webp',
      linkedin: 'https://www.linkedin.com/in/romain-yerolymos/',
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Vision                                                             */
/* ------------------------------------------------------------------ */

export const vision: { cap: string; principes: { titre: string; texte: string; accent: Accent }[] } = {
  cap: 'Notre cap\u00a0: faciliter votre quotidien, vous faire gagner du temps et de l’argent, développer votre activité, pour que votre métier reste une passion. Le tout, par la tech.',
  // Principes reformulés à partir des réponses des associés (octobre 2026).
  principes: [
    {
      titre: 'Ambition',
      texte:
        'On voit grand, pour nous comme pour vous. On prend en charge le passé et le présent de votre entreprise pour la projeter vers l’avenir.',
      accent: 'corail',
    },
    {
      titre: 'Échange',
      texte:
        'On aime s’investir dans chaque projet, échanger, rencontrer de nouvelles personnes et découvrir de nouveaux métiers.',
      accent: 'jade',
    },
    {
      titre: 'Au quotidien',
      texte:
        'On expérimente les nouvelles technologies dès leur sortie et on se met à jour chaque jour. On vous aide à les comprendre et à vous les approprier pour donner de l’élan à votre activité.',
      accent: 'bleu',
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Média « T’as cru ? »                                               */
/* ------------------------------------------------------------------ */

/** Série vidéo quotidienne de vulgarisation publiée par GLM sur LinkedIn. */
/**
 * Un épisode de « T’as cru ? ». Sa miniature (1080 × 1350) est src/assets/tascru/semaine<N>-ep<M>.png ;
 * sa vidéo, quand elle est en ligne, s’appelle semaine<N>-ep<M>.mp4 sur l’hébergement des vidéos.
 */
export interface Episode {
  semaine: number;
  numero: number;
  /** L’idée reçue, en titre de la miniature. */
  titre: string;
  /** Ce que dit Hugo sur la miniature. */
  replique: string;
  /** La vidéo est déposée sur l’hébergement des vidéos (voir docs/videos.md). */
  video?: boolean;
}

export const media: {
  nom: string;
  surtitre: string;
  texte: string;
  lien: string;
  videos: string | undefined;
  themes: Record<number, string>;
  episodes: Episode[];
} = {
  nom: 'T’as cru\u00a0?',
  surtitre: 'Une vidéo par jour',
  texte:
    'Notre média de vulgarisation tech. Hugo, le curieux, part d’une idée reçue. Nora, l’experte, explique ce qui se passe vraiment.',
  /** Page où suivre la série : la page LinkedIn de GLM. */
  lien: 'https://www.linkedin.com/company/glmprime/',
  /**
   * Adresse du dossier des vidéos (bucket Google Cloud Storage ou NAS), terminée par « / ».
   * Tant qu’elle n’est pas renseignée, une miniature ouvre l’épisode en grand avec un lien vers
   * LinkedIn ; dès qu’elle l’est, elle lance la vidéo. Voir docs/videos.md.
   */
  videos: 'https://pub-1695d81aec2b4ce480b6a4a895c48c12.r2.dev/',
  /** Le thème de chaque semaine, tel qu’il figure en haut des miniatures. */
  themes: {
    2: 'Ouvrir le capot de l’IA',
    3: 'Comment une IA lit et écrit',
    4: 'La machine derrière l’IA',
    5: 'Où vivent les données',
    6: 'Les métiers de la data',
    7: 'Gouvernance et qualité des données',
    8: 'Gérer un projet',
    9: 'Créer son entreprise',
    10: 'Premiers pas en finance',
    11: 'Les coulisses de Noël',
    12: '2026, l’année en revue',
  },
  /** Du plus récent au plus ancien. */
  episodes: [
    {
      semaine: 12,
      numero: 5,
      titre: 'J’ai tout compris à la tech\u00a0?',
      replique: 'Plus rien à apprendre\u00a0!',
      video: true,
    },
    {
      semaine: 12,
      numero: 4,
      titre: 'L’IA reste dans l’ordinateur\u00a0?',
      replique: 'Elle ne touche à rien\u00a0!',
      video: true,
    },
    {
      semaine: 12,
      numero: 3,
      titre: 'L’IA, c’est une petite bulle\u00a0?',
      replique: 'La bulle va éclater\u00a0!',
      video: true,
    },
    {
      semaine: 12,
      numero: 2,
      titre: 'L’IA, une affaire d’entreprises\u00a0?',
      replique: 'Les gouvernements n’y sont pour rien\u00a0!',
      video: true,
    },
    {
      semaine: 12,
      numero: 1,
      titre: 'En 2026, l’IA n’a pas changé\u00a0?',
      replique: 'Un chatbot, rien de neuf\u00a0!',
      video: true,
    },
    {
      semaine: 11,
      numero: 5,
      titre: 'Les retours finissent à la poubelle\u00a0?',
      replique: 'Je n’ose pas renvoyer le pull\u00a0!',
      video: true,
    },
    {
      semaine: 11,
      numero: 4,
      titre: 'Cinq étoiles, c’est forcément bien\u00a0?',
      replique: 'Des centaines d’avis\u00a0!',
      video: true,
    },
    {
      semaine: 11,
      numero: 3,
      titre: 'Black Friday, tout est moins cher\u00a0?',
      replique: '−50\u00a0% partout\u00a0!',
      video: true,
    },
    {
      semaine: 11,
      numero: 2,
      titre: 'Un prix, c’est le même pour tout le monde\u00a0?',
      replique: 'Sinon, c’est de la triche\u00a0!',
      video: true,
    },
    {
      semaine: 11,
      numero: 1,
      titre: 'Livré en une nuit, c’est magique\u00a0?',
      replique: 'Mon colis a traversé la France\u00a0!',
      video: true,
    },
    {
      semaine: 10,
      numero: 5,
      titre: 'Le Bitcoin, c’est anonyme\u00a0?',
      replique: 'Personne ne sait qui paie quoi\u00a0!',
      video: true,
    },
    {
      semaine: 10,
      numero: 4,
      titre: 'La blockchain, c’est juste le Bitcoin\u00a0?',
      replique: 'Ça sert juste à spéculer\u00a0!',
      video: true,
    },
    {
      semaine: 10,
      numero: 3,
      titre: 'Elle perd de l’argent, elle vaut des milliards\u00a0?',
      replique: 'C’est mathématiquement impossible\u00a0!',
      video: true,
    },
    {
      semaine: 10,
      numero: 2,
      titre: 'Racheter sans argent, impossible\u00a0?',
      replique: 'Il faut tout avoir sur son compte\u00a0!',
      video: true,
    },
    {
      semaine: 10,
      numero: 1,
      titre: 'Un fonds, c’est une banque\u00a0?',
      replique: 'Ils prêtent et encaissent\u00a0!',
      video: true,
    },
    {
      semaine: 9,
      numero: 5,
      titre: 'Lever des fonds, c’est emprunter\u00a0?',
      replique: 'Maintenant, il faut rembourser\u00a0!',
      video: true,
    },
    {
      semaine: 9,
      numero: 4,
      titre: 'Une holding, un truc de riches\u00a0?',
      replique: 'Pour cacher son argent\u00a0!',
      video: true,
    },
    {
      semaine: 9,
      numero: 3,
      titre: 'Une asso ne gagne pas d’argent\u00a0?',
      replique: 'Le bénéfice, c’est illégal\u00a0!',
      video: true,
    },
    {
      semaine: 9,
      numero: 2,
      titre: 'Auto-entrepreneur, pas une vraie boîte\u00a0?',
      replique: 'Un petit boulot à côté\u00a0!',
      video: true,
    },
    {
      semaine: 9,
      numero: 1,
      titre: 'SAS ou SARL, c’est pareil\u00a0?',
      replique: 'Juste quatre lettres différentes\u00a0!',
      video: true,
    },
    {
      semaine: 8,
      numero: 5,
      titre: 'La mise en prod, c’est un bouton\u00a0?',
      replique: 'On appuie, et c’est fini\u00a0!',
      video: true,
    },
    {
      semaine: 8,
      numero: 4,
      titre: 'Un sprint, c’est l’épuisement\u00a0?',
      replique: 'On bosse jour et nuit\u00a0!',
      video: true,
    },
    {
      semaine: 8,
      numero: 3,
      titre: 'Agile, c’est sans plan\u00a0?',
      replique: 'On improvise\u00a0!',
      video: true,
    },
    {
      semaine: 8,
      numero: 2,
      titre: 'Le cycle en V, c’est dépassé\u00a0?',
      replique: 'Une méthode de dinosaure\u00a0!',
      video: true,
    },
    {
      semaine: 8,
      numero: 1,
      titre: 'On fonce, on verra en route\u00a0?',
      replique: 'Pas besoin de plan\u00a0!',
      video: true,
    },
    {
      semaine: 7,
      numero: 5,
      titre: 'Sans les noms, c’est anonyme\u00a0?',
      replique: 'J’ai supprimé la colonne des noms\u00a0!',
      video: true,
    },
    {
      semaine: 7,
      numero: 4,
      titre: 'Le RGPD, c’est des cookies\u00a0?',
      replique: 'Je clique “accepter” et basta\u00a0!',
      video: true,
    },
    {
      semaine: 7,
      numero: 3,
      titre: 'Chaque service a son chiffre\u00a0?',
      replique: 'Chacun son chiffre, c’est normal\u00a0!',
      video: true,
    },
    {
      semaine: 7,
      numero: 2,
      titre: 'Une petite erreur, ça ne change rien\u00a0?',
      replique: 'Personne ne verra la différence\u00a0!',
      video: true,
    },
    {
      semaine: 7,
      numero: 1,
      titre: 'La gouvernance, c’est de la paperasse\u00a0?',
      replique: 'Des règles pour ralentir tout le monde\u00a0!',
      video: true,
    },
    {
      semaine: 6,
      numero: 5,
      titre: 'Le CDO, c’est le chef du wifi\u00a0?',
      replique: 'Celui qui gère le wifi\u00a0!',
      video: true,
    },
    {
      semaine: 6,
      numero: 4,
      titre: 'Le data manager, c’est le chef\u00a0?',
      replique: 'Il donne les ordres\u00a0!',
      video: true,
    },
    {
      semaine: 6,
      numero: 3,
      titre: 'Le data scientist prédit l’avenir\u00a0?',
      replique: 'Comme une boule de cristal\u00a0!',
      video: true,
    },
    {
      semaine: 6,
      numero: 2,
      titre: 'Engineer, analyst\u00a0: c’est pareil\u00a0?',
      replique: 'Juste un titre plus classe\u00a0!',
      video: true,
    },
    {
      semaine: 6,
      numero: 1,
      titre: 'Data analyst\u00a0: des jolis graphiques\u00a0?',
      replique: 'Un camembert, et c’est plié\u00a0!',
      video: true,
    },
    {
      semaine: 5,
      numero: 5,
      titre: 'Un data lake, c’est un vrai lac\u00a0?',
      replique: 'Un lac sous le data center, pour refroidir\u00a0!',
      video: true,
    },
    {
      semaine: 5,
      numero: 4,
      titre: 'Mon tableau de bord est magique\u00a0?',
      replique: 'Il se met à jour tout seul\u00a0!',
      video: true,
    },
    {
      semaine: 5,
      numero: 3,
      titre: 'Le SQL, c’est illisible\u00a0?',
      replique: 'Un langage de développeurs, pas pour moi\u00a0!',
      video: true,
    },
    {
      semaine: 5,
      numero: 2,
      titre: 'Une base de données, c’est un Excel\u00a0?',
      replique: 'Je gère tout avec un tableur\u00a0!',
      video: true,
    },
    {
      semaine: 5,
      numero: 1,
      titre: 'Mes photos sont dans les nuages\u00a0?',
      replique: 'Personne ne sait où, c’est génial\u00a0!',
      video: true,
    },
    {
      semaine: 4,
      numero: 5,
      titre: 'Une question, une bouteille d’eau\u00a0?',
      replique: 'J’arrête l’IA\u00a0!',
      video: true,
    },
    {
      semaine: 4,
      numero: 4,
      titre: 'La RAM coûte une fortune\u00a0?',
      replique: 'C’est encore les vendeurs qui se gavent\u00a0!',
      video: true,
    },
    {
      semaine: 4,
      numero: 3,
      titre: 'Une usine de puces en quelques mois\u00a0?',
      replique: 'On construit en France, et c’est réglé\u00a0!',
      video: true,
    },
    {
      semaine: 4,
      numero: 2,
      titre: 'Une puce, c’est du plastique\u00a0?',
      replique: 'Un bout de plastique noir avec des pattes\u00a0!',
      video: true,
    },
    {
      semaine: 4,
      numero: 1,
      titre: 'L’IA, c’est un jeu vidéo\u00a0?',
      replique: 'Elle tourne sur des cartes graphiques, donc…',
      video: true,
    },
    {
      semaine: 3,
      numero: 5,
      titre: 'Réentraîner l’IA avec mes docs\u00a0?',
      replique: 'Je commande des cartes graphiques\u00a0!',
      video: true,
    },
    {
      semaine: 3,
      numero: 4,
      titre: 'L’IA m’a trouvé un livre… qui existe\u00a0?',
      replique: 'Titre, auteur, année\u00a0: tout y est\u00a0!',
      video: true,
    },
    {
      semaine: 3,
      numero: 3,
      titre: 'Un robot dans ChatGPT\u00a0?',
      replique: 'Il y a un robot géant caché dans l’IA\u00a0?',
      video: true,
    },
    {
      semaine: 3,
      numero: 2,
      titre: 'L’IA a un dictionnaire\u00a0?',
      replique: 'Elle connaît la définition de chaque mot\u00a0!',
      video: true,
    },
    {
      semaine: 3,
      numero: 1,
      titre: 'L’IA ne sait même pas lire\u00a0?',
      replique: 'Elle ne sait même pas compter les lettres\u00a0!',
      video: true,
    },
    {
      semaine: 2,
      numero: 5,
      titre: 'Supprimée, c’est effacé\u00a0?',
      replique: 'Je supprime, et pouf\u00a0! Disparue pour toujours\u00a0!',
      video: true,
    },
    {
      semaine: 2,
      numero: 4,
      titre: 'Je l’ai corrigée, elle a appris\u00a0?',
      replique: 'Demain, il le saura pour tout le monde\u00a0!',
      video: true,
    },
    {
      semaine: 2,
      numero: 3,
      titre: 'L’IA a un vrai cerveau\u00a0?',
      replique: 'Elle a des neurones, donc elle pense comme nous\u00a0!',
      video: true,
    },
    {
      semaine: 2,
      numero: 2,
      titre: 'ChatGPT recopie ses réponses\u00a0?',
      replique: 'C’est une énorme base de données de réponses\u00a0!',
      video: true,
    },
    {
      semaine: 2,
      numero: 1,
      titre: 'L’IA est en panne\u00a0?',
      replique: 'Elle m’a juste écrit un texte au lieu de réserver\u00a0!',
      video: true,
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Produit : le configurateur 3D de parcs aquatiques (marque blanche) */
/* ------------------------------------------------------------------ */

/**
 * Page produit du configurateur (/configurateur-parcs-aquatiques/). Vendu en marque blanche : le nom
 * de l’outil d’origine n’apparaît nulle part ; notre offre s’appelle MyPark. Captures dans src/assets/configurateur/ (1280 × 800) ; animations
 * d’utilisation dans public/videos/configurateur-<nom>.webm et .mp4, avec leur affiche
 * src/assets/configurateur/<nom>.webp.
 */
export const configurateur = {
  surtitre: 'MyPark · Produit GLM en marque blanche',
  titre: 'MyPark, le configurateur 3D de parcs aquatiques à votre marque.',
  texte:
    'Vos clients conçoivent leur parc aquatique gonflable en 3D, sur leur plan d’eau, et voient son prix aussitôt. Nous le livrons en marque blanche, à vos couleurs, avec votre catalogue et vos prix : intégré à votre site Internet, ou sur un portail à votre nom.',
  animation: {
    video: 'generation',
    alt: 'Animation : un clic sur « Générer un parc » propose à chaque fois un nouveau parc gonflable, avec son prix.',
  },
  integration: {
    titre: 'En marque blanche, comme vous le voulez',
    options: [
      {
        titre: 'Sur votre site Internet',
        texte:
          'Le configurateur s’intègre à vos pages : vos visiteurs conçoivent leur parc sans quitter votre site.',
      },
      {
        titre: 'Via un portail',
        texte:
          'Un portail à votre nom, avec les comptes de vos clients, leurs projets enregistrés et votre espace commercial.',
      },
    ],
    marque: [
      'Votre logo et vos couleurs',
      'Votre catalogue de modules',
      'Vos prix',
      'Vos règles de conception',
    ],
  },
  enAction: {
    titre: 'Voyez-le en action',
    animations: [
      {
        video: 'generation',
        titre: 'Un parc aléatoire, en un clic',
        texte:
          'Le générateur propose un parc cohérent selon le public, la capacité, l’intensité et le budget. Chaque clic donne une nouvelle proposition, toujours conforme aux règles de conception.',
        alt: 'Animation : à chaque clic sur « Générer un parc », un nouveau parc apparaît sur le lac, avec son prix.',
      },
      {
        video: 'assistant',
        titre: 'Notre assistant',
        texte:
          'Le client décrit son projet en français, avec ses mots : budget, nombre de personnes, toboggan… L’assistant rassemble le cahier des charges, pose les questions qui manquent, puis propose le parc.',
        alt: 'Animation : le client écrit sa demande à l’assistant, qui propose un parc correspondant.',
      },
      {
        video: 'stylo',
        titre: 'Le parc dessiné au stylo',
        texte:
          'Un tracé à main levée sur l’eau devient un parcours de modules alignés et réellement connectés, selon les règles du générateur.',
        alt: 'Animation : un trait dessiné à main levée sur le lac se transforme en parcours de modules gonflables.',
      },
      {
        video: 'visite',
        titre: 'La visite animée',
        texte:
          'Des baigneurs parcourent le parc et une caméra cinématique le met en scène : de quoi convaincre une direction ou des élus avant l’achat.',
        alt: 'Animation : des baigneurs animés parcourent les modules du parc sur le lac.',
      },
    ],
  },
  avantages: {
    titre: 'Les avantages',
    pourVous: {
      titre: 'Pour vous',
      points: [
        'Des demandes de devis qualifiées : le parc, son prix et les coordonnées du client arrivent ensemble.',
        'Un commercial disponible jour et nuit : vos clients conçoivent leur parc sans attendre un rendez-vous.',
        'Moins d’allers-retours avec le bureau d’études : chaque parc respecte vos règles de conception.',
        'Un espace commercial : tableau de bord, devis, clients à relancer avec un message prêt à envoyer.',
        'Le suivi du parc installé : usure des modules, remplacements à prévoir par saison, renouvellements à proposer.',
        'Un plan d’ancrage GPS exportable pour l’équipe de pose.',
      ],
    },
    pourVosClients: {
      titre: 'Pour vos clients',
      points: [
        'Leur parc sur leur vrai plan d’eau, retrouvé sur la carte, ou dans leur piscine.',
        'Un prix immédiat, mis à jour à chaque modification.',
        'Quatre façons de concevoir : le générateur, l’assistant, le stylo ou le glisser-déposer.',
        'Une visite animée pour présenter le projet.',
        'Leurs projets enregistrés, à reprendre plus tard.',
      ],
    },
  },
  pour: [
    {
      titre: 'Fabricants',
      texte:
        'Un configurateur à votre catalogue, qui transforme les visiteurs de votre site en demandes de devis.',
    },
    {
      titre: 'Distributeurs et loueurs',
      texte:
        'Des propositions d’agencement chiffrées en quelques minutes, et le suivi de vos modules saison après saison.',
    },
    {
      titre: 'Bases de loisirs et piscines',
      texte:
        'Voir le parc sur son plan d’eau avant de l’acheter, et le présenter à sa direction ou à ses élus.',
    },
  ],
  etapes: [
    {
      titre: 'Choisir le terrain',
      texte: 'Un lac imaginaire, un bassin de 25 ou 50 m, ou son vrai plan d’eau retrouvé sur la carte.',
    },
    {
      titre: 'Recevoir un parc',
      texte: 'Un parc cohérent est proposé aussitôt, à générer, demander à l’assistant ou dessiner au stylo.',
    },
    {
      titre: 'L’ajuster',
      texte: 'Glisser-déposer, aimantation des modules : les règles et le devis suivent en direct.',
    },
    {
      titre: 'Demander le devis',
      texte: 'Le parc est enregistré et transmis à votre équipe commerciale, avec le message du client.',
    },
  ],
  galerie: [
    {
      fichier: 'piscine.webp',
      alt: 'Un parc gonflable dans un bassin de 25 mètres, avec plage dallée et local technique.',
      legende: 'En piscine : bassins de 25 ou 50 m, modèles prêts à l’emploi.',
    },
    {
      fichier: 'demarrage.webp',
      alt: 'Écran de départ du configurateur : bac à sable, piscine ou vrai terrain.',
      legende: 'Au démarrage : trois façons de commencer, un parc proposé tout de suite.',
    },
  ],
  demo: {
    titre: 'Voyons ce que le configurateur peut faire pour vous.',
    texte:
      'Nous vous le présentons en visio, sur votre catalogue ou votre plan d’eau, puis nous l’installons à votre marque : sur votre site Internet ou sur votre portail.',
    bouton: 'Demander une démo',
    sujet: 'Démo MyPark',
  },
};
