# Site vitrine GLM

Site vitrine d’une page de GLM, conforme à la charte graphique v0.5 (voir [`docs/charte-v05.md`](docs/charte-v05.md)).

- **Astro** (génération statique) : du HTML pur, environ 8 Ko de JavaScript au total, sans librairie.
- **Hébergement actuel** : GitHub Pages (https://romaindufraiche.github.io/glm-site/), publié automatiquement
  à chaque mise à jour de `main`. Pas de PHP sur GitHub Pages : le contact passe par e-mail, WhatsApp et LinkedIn.
- **Hébergement prévu** : mutualisé OVH, avec le formulaire de contact en PHP (`contact.php`, aucun service tiers).
  Le même code sert les deux : la variable `PUBLIC_HEBERGEMENT` adapte le site au moment du build.

## Modifier le contenu

Tout le contenu éditable est dans **un seul fichier** : [`src/data/site.ts`](src/data/site.ts).

| Pour changer…                     | Modifier dans `site.ts`             |
| --------------------------------- | ----------------------------------- |
| Projets (défilement épinglé)      | `projets`                           |
| Associés, bios, photos, LinkedIn  | `equipe`                            |
| Posts LinkedIn                    | `postsLinkedIn` (URL d’intégration) |
| E-mail, page LinkedIn             | `contact`                           |
| SIREN, adresse, mentions légales  | `entreprise`                        |
| Domaine, titre et description SEO | `siteMeta`                          |
| Étapes de la méthode              | `methode`                           |

Une faute de saisie (Calibre inconnu, URL LinkedIn invalide…) fait échouer `npm run build` avec un message
explicite, au lieu de casser le site en ligne.

**Ajouter un post LinkedIn** : sur LinkedIn, menu « … » du post → « Intégrer ce post » → copier uniquement
la valeur `src="…"` de l’iframe (elle commence par `https://www.linkedin.com/embed/feed/update/`).

**Ajouter une photo d’associé** : déposer le fichier (carré, 400 × 400 px minimum, JPEG, PNG ou WebP)
dans `src/assets/equipe/`, puis renseigner `photo: 'nom.jpg'` et `linkedin: 'https://www.linkedin.com/in/…'`.
Le build génère lui-même les versions optimisées (WebP). Les photos s’affichent dans un petit rond :
privilégier une photo carrée, visage centré.

## Développement

Prérequis : Node.js 20 ou plus (22 recommandé) et PHP 8.1 ou plus (tests du formulaire).

```bash
npm install
npm run dev          # site en local sur http://localhost:4321 (le formulaire PHP n’y tourne pas)
npm run lint         # ESLint + Prettier
npm test             # tests unitaires TypeScript (Vitest) et PHP
npm run build        # typecheck (astro check) + génération de dist/
npm run test:e2e     # tests de bout en bout et audit d’accessibilité (Playwright, après build)
npm run images       # régénère favicon, icônes et image Open Graph depuis le logo
```

Pour tester le formulaire réel en local : `npm run build`, copier `config/glm-contact-config.example.php`
dans le dossier parent de `dist/` sous le nom `glm-contact-config.php`, puis `php -S 127.0.0.1:8080 -t dist`.

## Architecture

```
src/
  data/site.ts        contenu éditable (seul fichier à modifier au quotidien)
  styles/tokens.css   design tokens de la charte (couleurs, typographie, espacements)
  components/         primitives de marque : Symbole, Logotype, Filet, Surtitre, Bouton, cartes
  sections/           navigation et pied de page des pages de texte
  layouts/            gabarits (base SEO + pages de texte)
  pages/              accueil (visite V6), contact, mentions légales, confidentialité, confirmations, 404
  styles/accueil.css  mise en page et animations de l’accueil
  lib/                logique isolée et testée (validation du formulaire, hébergement, images)
  scripts/            comportements côté navigateur (menu, formulaire)
  scripts/accueil/    scène 3D three.js de l’ouverture et chorégraphie au défilement
public/
  contact.php         point d’entrée du formulaire
  _serveur/           logique PHP (non accessible depuis le web)
  .htaccess           HTTPS, en-têtes de sécurité (CSP stricte), cache, 404
  sw.js               désinstalle le service worker de l’ancien site (à supprimer d’ici quelques mois)
config/               modèle de configuration du formulaire (le vrai fichier n’est jamais commité)
tests/                unit/ (Vitest), php/, e2e/ (Playwright + axe-core)
```

Choix techniques :

- **Aucun contenu tiers** : polices et three.js (version figée 0.158.0) servis avec le site, aucun cookie.
- **Accueil en visite au défilement** : avec « mouvement réduit » ou sans WebGL, tout s’affiche à plat
  (classes `statique` et `sans-3d`, posées par `public/accueil-mouvement.js`).
- **CSP stricte** (`script-src 'self'`, `style-src 'self'`) : aucun script ni style en ligne.
- **Formulaire** : fonctionne aussi sans JavaScript (redirection vers une page de confirmation).
  Validation côté navigateur pour le confort ; la validation PHP est la seule qui fait foi.
  Protections : champ piège anti-robots, vérification de l’origine, 5 envois par heure et par IP
  (IP stockée sous forme hachée, supprimée après une heure), aucune injection d’en-tête possible.
- Les règles de validation existent en deux exemplaires (`src/lib/validation-contact.ts` et
  `public/_serveur/contact-lib.php`) : toute modification doit être reportée dans les deux.

## Mise en ligne sur GitHub Pages (actuel)

Le workflow [`.github/workflows/pages.yml`](.github/workflows/pages.yml) relance toutes les vérifications puis
publie le site à chaque mise à jour de `main`, ou à la demande (onglet **Actions → Publication GitHub Pages**).

**Une seule fois** : Settings → Pages → Build and deployment → Source : **GitHub Actions**. Sans ce réglage,
GitHub Pages servirait les fichiers bruts de `main` (le README) au lieu du site construit.

Cette version est construite avec :

| Variable                  | Valeur                                            | Effet                                                                          |
| ------------------------- | ------------------------------------------------- | ------------------------------------------------------------------------------ |
| `SITE_URL`, `BASE_PATH`   | `https://romaindufraiche.github.io`, `/glm-site/` | Liens et balises SEO sous `/glm-site/`                                         |
| `PUBLIC_HEBERGEMENT`      | `github-pages`                                    | Pas de formulaire ; GitHub nommé hébergeur dans les pages légales              |
| `PUBLIC_MASQUER_EXEMPLES` | `oui`                                             | Projets d’exemple retirés ; la section Projets disparaît s’il n’en reste aucun |

Tout lien interne passe par `lien()` (`src/lib/hebergement.ts`) pour rester valable sous `/glm-site/`.

## Sécurité

Protections du site, audit de l’hébergement et marche à suivre si un filtre de sécurité refuse
d’ouvrir le site : voir [docs/securite.md](docs/securite.md).

Démos de projets sur sous-domaine (demo1.glmprime.com…) : voir [docs/demos.md](docs/demos.md).

Vidéos de « T’as cru ? » (page /tascru/, hébergement des fichiers) : voir [docs/videos.md](docs/videos.md).

## Mise en ligne sur OVH

### Première installation

1. **PHP** : dans l’espace client OVH (Hébergement → Informations générales → Version PHP), choisir PHP 8.2 ou plus.
2. **Configuration du formulaire** : copier `config/glm-contact-config.example.php` sur le FTP **à côté**
   du dossier `www/` (et non dedans), sous le nom `glm-contact-config.php`, puis le compléter :
   - `destinataire` : l’adresse qui reçoit les messages ;
   - `expediteur` : une adresse **du domaine hébergé** (ex. `contact@glmprime.com`), sinon OVH rejette l’envoi ;
   - `origines` : l’URL du site, avec et sans `www` ;
   - `sel` : une chaîne aléatoire (`php -r "echo bin2hex(random_bytes(32));"`).
3. **Domaine et HTTPS** : associer le domaine à l’hébergement (Multisite) et activer le certificat SSL gratuit.
   Une fois HTTPS vérifié, décommenter la ligne `Strict-Transport-Security` de `public/.htaccess`.
4. **E-mail** : recommandé, créer l’adresse d’expédition et configurer SPF/DKIM dans la zone DNS
   (OVH propose l’enregistrement SPF par défaut) pour éviter les spams.

### Déploiement automatique (recommandé)

Tant que le site est publié sur GitHub Pages, ce workflow ne se déclenche qu’à la demande. Pour qu’il
tourne à chaque mise à jour de `main`, créer la variable de dépôt `DEPLOIEMENT_OVH` = `oui`
(Settings → Secrets and variables → Actions → Variables).

Le workflow [`.github/workflows/deploiement.yml`](.github/workflows/deploiement.yml) met le site en ligne
à chaque mise à jour de `main` (fusion d’une PR), ou à la demande (onglet **Actions → Déploiement OVH →
Run workflow**). Il relance toutes les vérifications (lint, tests, build, accessibilité), refuse tout
contenu provisoire, puis synchronise `dist/` avec `www/` par SSH (rsync) : seuls les fichiers modifiés
partent, et les fichiers supprimés du site le sont aussi en ligne. `glm-contact-config.php` et
`glm-contact-limites/`, à côté de `www/`, ne sont jamais touchés.

Mise en place, une seule fois, depuis votre ordinateur :

1. Créer une clé SSH réservée au déploiement (sans phrase de passe, elle ne sert qu’à GitHub) :
   ```bash
   ssh-keygen -t ed25519 -N "" -C "deploiement-github-glm" -f glm-deploiement
   ```
2. Autoriser cette clé sur l’hébergement (le mot de passe SSH est demandé une dernière fois) :
   ```bash
   ssh-copy-id -i glm-deploiement.pub glmpria@ssh.cluster131.hosting.ovh.net
   ```
   Sans `ssh-copy-id` (Windows) : ajouter le contenu de `glm-deploiement.pub` à la fin du fichier
   `~/.ssh/authorized_keys` de l’hébergement (droits `700` sur `.ssh`, `600` sur le fichier).
3. Relever l’empreinte du serveur :
   ```bash
   ssh-keyscan -t ed25519,rsa ssh.cluster131.hosting.ovh.net
   ```
4. Dans GitHub, **Settings → Secrets and variables → Actions → New repository secret** :
   | Secret                | Valeur                                                           |
   | --------------------- | ---------------------------------------------------------------- |
   | `OVH_SSH_HOST`        | `ssh.cluster131.hosting.ovh.net`                                 |
   | `OVH_SSH_USER`        | l’identifiant SSH (`glmpria`)                                    |
   | `OVH_SSH_KEY`         | le contenu **complet** du fichier `glm-deploiement` (clé privée) |
   | `OVH_SSH_KNOWN_HOSTS` | la sortie de l’étape 3                                           |
5. Supprimer `glm-deploiement` de l’ordinateur une fois le secret enregistré. Pour révoquer l’accès,
   retirer la ligne correspondante de `~/.ssh/authorized_keys` sur l’hébergement.
6. Déposer une fois `glm-contact-config.php` à côté de `www/` (voir « Première installation ») : le
   déploiement ne le transmet jamais, il ne doit pas être dans le dépôt.

**Sans clé SSH**, le workflow utilise les secrets `SFTP_HOST`, `SFTP_USER`, `SFTP_PASSWORD` et
`SFTP_PORT` (22 : SFTP ; 21 : FTP chiffré), les mêmes que pour les démos, et transfère le site avec
lftp, avec la même règle (copie exacte de `dist/` dans `www/`). Lancé à la main, il fait par défaut un
**essai à blanc** : le journal montre ce qui serait envoyé ou supprimé ; relancer avec « essai » décoché
pour mettre en ligne.

La clé privée n’est jamais écrite dans le dépôt ni affichée dans les journaux ; elle est effacée de la
machine GitHub à la fin de chaque déploiement. Pour exiger une validation manuelle avant chaque mise en
ligne : **Settings → Environments → production → Required reviewers**.

**Retour arrière** : annuler le commit fautif sur `main` (`git revert`), ou relancer le workflow depuis
un commit antérieur.

### Mise à jour manuelle (sans GitHub)

```bash
npm ci
npm run build
npm run verifier:production   # refuse la mise en ligne s’il reste un « TODO » ou un projet d’exemple
```

Puis transférer **le contenu** de `dist/` (y compris les fichiers cachés `.htaccess`) dans `www/` via FTP
(FileZilla : activer « Afficher les fichiers cachés »). Supprimer au préalable les anciens fichiers de
l’ancien site (`index.html`, `assets/`, `manifest.json`) ; les fichiers de `_astro/` peuvent s’accumuler
sans risque et être nettoyés de temps en temps.

**Retour arrière** : garder une copie de la précédente version de `dist/` (ou reconstruire un ancien
commit avec `git checkout <commit> && npm ci && npm run build`) et la redéposer.

**Surveillance** : les erreurs du formulaire (configuration absente, échec d’envoi) sont écrites dans les
journaux PHP de l’hébergement (espace client OVH → Statistiques et logs), sans aucune donnée personnelle.

## Contenus à compléter avant la mise en ligne

Tous sont marqués `TODO:` dans le code ; `npm run verifier:production` les détecte dans le site construit.

**Identité et coordonnées** (`src/data/site.ts`)

- [ ] Domaine : `https://www.glmprime.com` retenu (déduit de contact@glmprime.com), à ajuster si le site est servi sans `www`
- [ ] URL de la page LinkedIn à vérifier (`linkedin.com/company/glmprime`, reprise de l’ancien site)
- [ ] Vérifier que chaque photo correspond au bon associé
- [ ] Attribution des couleurs de bande à confirmer (corail, jade, bleu)

**Contenu**

- [ ] Un 3e post LinkedIn (idéalement de la page entreprise GLM)
- [ ] Phrases des 4 étapes de la méthode à relire (rédigées à partir de la charte)

**Mentions légales et confidentialité** (complétées à partir de l’extrait Kbis)

- [ ] Numéro de TVA intracommunautaire `FR09 108 105 529` (calculé à partir du SIREN) à vérifier sur impots.gouv.fr
- [ ] Téléphone affiché dans les mentions légales : le numéro WhatsApp (+33 6 51 28 01 91), à confirmer
- [ ] Durée de conservation : 3 ans après le dernier échange (recommandation CNIL), à ajuster si besoin
- [ ] Médiateur de la consommation (`entreprise.mediateur`) : uniquement si GLM vend un jour à des particuliers
- [ ] Mettre à jour `entreprise.miseAJourLegale` à chaque modification des pages légales

**Hébergement**

- [ ] Téléphone de GitHub dans les mentions légales (`hebergeurs.githubPages.telephone`, relevé dans l’annuaire ARIN) à confirmer
- [ ] Redirection du domaine sans `www` vers `www` (ou l’inverse) dans `public/.htaccess`
- [ ] Activation de `Strict-Transport-Security` une fois HTTPS vérifié
