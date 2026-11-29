/**
 * Onglets accessibles (motif « tabs » de l’ARIA) : un clic ou les flèches choisissent l’onglet,
 * Début et Fin vont au premier et au dernier. S’applique à chaque [role="tablist"][data-onglets].
 */
for (const liste of document.querySelectorAll<HTMLElement>('[role="tablist"][data-onglets]')) {
  const onglets = Array.from(liste.querySelectorAll<HTMLElement>('[role="tab"]'));

  const choisir = (onglet: HTMLElement) => {
    for (const autre of onglets) {
      const actif = autre === onglet;
      autre.setAttribute('aria-selected', String(actif));
      autre.tabIndex = actif ? 0 : -1;
      const panneau = document.getElementById(autre.getAttribute('aria-controls') ?? '');
      if (panneau) panneau.hidden = !actif;
    }
    // Sur petit écran, la rangée d’onglets défile pour garder l’onglet choisi visible (sans faire
    // défiler la page).
    liste.scrollTo({
      left: onglet.offsetLeft - (liste.clientWidth - onglet.offsetWidth) / 2,
      behavior: 'smooth',
    });
  };

  liste.addEventListener('click', (evenement) => {
    const onglet = (evenement.target as Element).closest<HTMLElement>('[role="tab"]');
    if (onglet) choisir(onglet);
  });

  liste.addEventListener('keydown', (evenement) => {
    const i = onglets.indexOf(document.activeElement as HTMLElement);
    if (i < 0) return;
    const cibles: Record<string, number> = {
      ArrowRight: (i + 1) % onglets.length,
      ArrowLeft: (i - 1 + onglets.length) % onglets.length,
      Home: 0,
      End: onglets.length - 1,
    };
    const cible = onglets[cibles[evenement.key] ?? -1];
    if (!cible) return;
    evenement.preventDefault();
    cible.focus();
    choisir(cible);
  });
}
