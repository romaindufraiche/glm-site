import { expect, test, type Page } from '@playwright/test';
import { configurateur, contact, media } from '../../src/data/site';

/** Amène la visite à une progression précise d’une section épinglée. */
async function aller(page: Page, section: string, progression: number) {
  await page.waitForFunction(() => '__visite' in window);
  await page.evaluate(
    ([s, p]) =>
      (window as unknown as { __visite: { aller(s: string, p: number): void } }).__visite.aller(s, p),
    [section, progression] as const,
  );
}

test.describe('Page d’accueil', () => {
  test('affiche le message principal et toutes les sections, sans erreur', async ({ page }) => {
    const erreurs: string[] = [];
    page.on('pageerror', (erreur) => erreurs.push(erreur.message));
    await page.goto('/');

    await expect(page).toHaveTitle('GLM · Architectes de la tech');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'On conçoit et on construit les systèmes numériques des entreprises.',
    );
    await expect(page.locator('h1')).toHaveCount(1);
    for (const id of ['ouverture', 'methode', 'projets', 'equipe', 'tascru', 'vision', 'contact']) {
      await expect(page.locator(`section#${id}`)).toHaveCount(1);
    }
    // Le chargeur s’efface et rend la main au défilement.
    await expect(page.locator('html')).not.toHaveClass(/chargement/, { timeout: 10_000 });
    expect(erreurs).toEqual([]);
  });

  test('présente les vrais projets avec leur description, sans exemple', async ({ page }) => {
    await page.goto('/');
    const cartes = page.locator('#anneau .projet');
    expect(await cartes.count()).toBeGreaterThan(0);
    await expect(page.locator('.projets__compte')).toHaveText(
      `01 / ${String(await cartes.count()).padStart(2, '0')}`,
    );
    for (const carte of await cartes.all()) {
      await expect(carte.locator('h3')).toHaveCount(1);
      await expect(carte.locator('.projet__description')).not.toBeEmpty();
      expect(await carte.locator('.projet__points li').count()).toBeGreaterThan(0);
      // Chaque carte montre une capture ou une illustration animée.
      expect(await carte.locator('img, svg[role="img"]').count()).toBeGreaterThan(0);
    }
    await expect(page.getByText('Exemple', { exact: true })).toHaveCount(0);
    await expect(page.locator('#anneau')).not.toContainText('[client]');
  });

  test('le survol d’une carte projet lance son animation', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Survol testé sur desktop');
    await page.goto('/');
    await expect(page.locator('html')).not.toHaveClass(/chargement/, { timeout: 10_000 });
    await aller(page, '#projets', 0.1);
    const carte = page.locator('#anneau .projet').first();
    await expect(carte).not.toHaveClass(/est-active/);
    await page.mouse.move(0, 0);
    const boite = await carte.boundingBox();
    if (!boite) throw new Error('Carte introuvable');
    await page.mouse.move(boite.x + boite.width / 2, boite.y + boite.height / 2);
    await expect(carte).toHaveClass(/est-active/);
  });

  test('l’anneau des projets tourne avec le défilement', async ({ page }) => {
    await page.goto('/');
    await aller(page, '#projets', 0.05);
    await expect(page.locator('#compte')).toHaveText('01');
    await aller(page, '#projets', 0.95);
    const total = await page.locator('#anneau .projet').count();
    await expect(page.locator('#compte')).toHaveText(String(total).padStart(2, '0'));
  });

  test('« T’as cru ? » : une galerie par thème, et chaque cadre ouvre le lecteur', async ({ page }) => {
    await page.goto('/');
    const section = page.locator('#tascru');
    await expect(section.getByRole('heading', { level: 2 })).toContainText('T’as cru');
    await expect(section.locator('.cadre')).toHaveCount(media.episodes.length);
    await expect(section.getByRole('link', { name: 'Tous les épisodes' })).toHaveAttribute(
      'href',
      '/tascru/',
    );
    await expect(section.getByRole('link', { name: 'Suivre sur LinkedIn' })).toHaveAttribute(
      'href',
      'https://www.linkedin.com/company/glmprime/',
    );

    // Un bouton par thème ; le thème affiché au centre suit l’avancée dans la galerie.
    const semaines = [...new Set(media.episodes.map((e) => e.semaine))].sort((a, b) => b - a);
    const themes = section.getByRole('navigation', { name: 'Aller à un thème' }).getByRole('button');
    await expect(themes).toHaveCount(semaines.length);
    await expect(page.locator('html')).not.toHaveClass(/chargement/, { timeout: 10_000 });
    const nom = page.locator('#galerie-nom');
    await expect(nom).toHaveText(media.themes[semaines[0] ?? 0] ?? '');
    await aller(page, '#tascru', 0.98);
    await expect(nom).toHaveText(media.themes[semaines.at(-1) ?? 0] ?? '');

    // Le bouton d’un thème amène à sa salle.
    await themes.nth(2).click();
    await expect(nom).toHaveText(media.themes[semaines[2] ?? 0] ?? '');
    await expect(themes.nth(2)).toHaveAttribute('aria-current', 'true');

    // Le lecteur s’ouvre sur l’épisode, et se ferme avec Échap.
    const cadre = section.locator('.cadre__bouton').first();
    await cadre.dispatchEvent('click');
    const lecteur = page.locator('#lecteur');
    await expect(lecteur).toBeVisible();
    await expect(lecteur.getByRole('heading')).toHaveText((await cadre.getAttribute('data-titre')) ?? '');
    await page.keyboard.press('Escape');
    await expect(lecteur).toBeHidden();
  });

  test('le configurateur : sa carte mène à sa page produit, en marque blanche, qui propose une démo', async ({
    page,
  }) => {
    const chemin = '/configurateur-parcs-aquatiques/';
    await page.goto('/');
    await expect(
      page.locator('#projets').getByRole('link', { name: /Découvrir le produit/ }),
    ).toHaveAttribute('href', chemin);
    await page.goto(chemin);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(configurateur.titre);
    // Vendu en marque blanche : le nom de l’outil n’apparaît nulle part.
    await expect(page.locator('body')).not.toContainText(/parkcraft/i);
    await expect(page.locator('body')).toContainText('MyPark');
    await expect(page.locator('video[data-animation]')).toHaveCount(
      configurateur.enAction.animations.length + 1,
    );
    const demo = page.getByRole('link', { name: /Demander une démo/ }).first();
    await expect(demo).toHaveAttribute(
      'href',
      `/contact/?sujet=${encodeURIComponent(configurateur.demo.sujet)}`,
    );
    await demo.click();
    await expect(page.locator('#contact-sujet')).toHaveValue(configurateur.demo.sujet);
  });

  test('la bibliothèque « T’as cru ? » range tous les épisodes par semaine', async ({ page }) => {
    await page.goto('/tascru/');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('T’as cru');
    await expect(page.locator('.episode')).toHaveCount(media.episodes.length);
    const semaines = new Set(media.episodes.map((e) => e.semaine));
    await expect(page.getByRole('heading', { level: 2, name: /^Semaine \d+/ })).toHaveCount(semaines.size);
    // Tant que l’hébergement des vidéos n’est pas renseigné, aucune vidéo n’est proposée.
    const avecVideo = media.videos ? media.episodes.filter((e) => e.video).length : 0;
    await expect(page.locator('.episode [data-video]')).toHaveCount(avecVideo);
    await page.locator('.episode__media').first().click();
    await expect(page.locator('#lecteur')).toBeVisible();
    await expect(page.locator('#lecteur').getByRole('link', { name: /LinkedIn/ })).toBeVisible();
  });

  test('les photos de l’équipe sont nettes, et passent en couleur au survol', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Survol testé sur desktop');
    await page.goto('/');
    await expect(page.locator('html')).not.toHaveClass(/chargement/, { timeout: 10_000 });
    await aller(page, '#equipe', 0.6);
    const fiche = page.locator('.associe').last();
    const photo = fiche.locator('img');
    await expect(fiche).toBeVisible();
    expect(await photo.evaluate((img) => getComputedStyle(img).filter)).not.toContain('blur');
    await fiche.locator('.associe__fiche').hover();
    await expect.poll(() => photo.evaluate((img) => getComputedStyle(img).filter)).toBe('none');
  });

  test('propose un lien d’évitement au premier appui sur Tab', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Navigation clavier testée sur desktop');
    await page.goto('/');
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Aller au contenu' })).toBeFocused();
  });

  test('ne charge aucune ressource d’un autre site', async ({ page }) => {
    const tiers: string[] = [];
    page.on('request', (requete) => {
      if (!requete.url().startsWith('http://127.0.0.1:4322')) tiers.push(requete.url());
    });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    expect(tiers).toEqual([]);
    await expect(page.locator('iframe')).toHaveCount(0);
  });

  test('le contact propose l’e-mail et WhatsApp en boutons', async ({ page }) => {
    await page.goto('/');
    const section = page.locator('#contact');
    await expect(section.getByRole('link', { name: 'Nous écrire un e-mail' })).toHaveAttribute(
      'href',
      `mailto:${contact.email}`,
    );
    await expect(section.getByRole('link', { name: 'Discuter sur WhatsApp' })).toHaveAttribute(
      'href',
      new RegExp(`^https://wa\\.me/${contact.whatsapp}`),
    );
  });

  test('mouvement réduit : tout le contenu s’affiche à plat, sans 3D', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await expect(page.locator('html')).toHaveClass(/statique/);
    await expect(page.locator('#chargeur')).toBeHidden();
    await expect(page.getByRole('heading', { name: 'Trois associés, une seule équipe.' })).toBeVisible();
  });

  test('les pages légales sont accessibles depuis le pied de page', async ({ page }) => {
    await page.goto('/');
    await page.locator('.pied').getByRole('link', { name: 'Mentions légales' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Mentions légales');
    await page.goto('/confidentialite/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Politique de confidentialité');
  });
});

test.describe('Navigation mobile des pages de texte', () => {
  test('le menu s’ouvre, se ferme avec Échap et rend le focus au bouton', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'Menu replié uniquement sur mobile');
    await page.goto('/mentions-legales/');
    const bouton = page.getByRole('button', { name: 'Menu' });
    await expect(bouton).toHaveAttribute('aria-expanded', 'false');
    await expect(page.getByRole('navigation', { name: 'Navigation principale' })).toBeHidden();

    await bouton.click();
    await expect(page.getByRole('button', { name: 'Fermer' })).toHaveAttribute('aria-expanded', 'true');
    await expect(page.getByRole('navigation', { name: 'Navigation principale' })).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(bouton).toHaveAttribute('aria-expanded', 'false');
    await expect(bouton).toBeFocused();
  });
});
