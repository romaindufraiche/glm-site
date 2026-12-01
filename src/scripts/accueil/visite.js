/* Chorégraphie au défilement : chargeur, sections épinglées, anneau des projets, galerie T’as cru. */
(function () {
  'use strict';
  var racine = document.documentElement;
  if (racine.classList.contains('statique')) return;

  var clamp = function (x, a, b) {
    return Math.min(b, Math.max(a, x));
  };
  var lin = function (x, a, b) {
    return clamp((x - a) / (b - a), 0, 1);
  };
  var lisse = function (a, b, x) {
    var t = lin(x, a, b);
    return t * t * (3 - 2 * t);
  };
  var eio = function (t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  };
  var mix = function (a, b, t) {
    return a + (b - a) * t;
  };
  var $ = function (s, el) {
    return (el || document).querySelector(s);
  };
  var $$ = function (s, el) {
    return Array.prototype.slice.call((el || document).querySelectorAll(s));
  };

  /* ============================================================ */
  /* Chargeur : le carré se trace, les bandes montent, puis le    */
  /* logo glisse jusqu’à sa place exacte dans la scène 3D.        */
  /* ============================================================ */
  (function () {
    var chargeur = $('#chargeur');
    var logo = $('#chargeur-logo');
    var fini = false;
    function terminer() {
      if (fini) return;
      fini = true;
      racine.classList.remove('chargement');
      relancer();
      setTimeout(function () {
        chargeur.remove();
      }, 400);
    }
    function poser() {
      if (chargeur.classList.contains('se-pose')) return;
      chargeur.classList.add('se-pose');
      var cible =
        window.__glm && window.__glm.logo && !racine.classList.contains('sans-3d')
          ? window.__glm.logo()
          : null;
      if (cible && window.scrollY < 20) {
        var l = logo.offsetWidth;
        var s = cible.cote / l;
        var tx = cible.x - cible.cote / 2 - window.innerWidth * 0.5;
        var ty = cible.y - cible.cote / 2 - window.innerHeight * 0.46;
        logo.style.transform = 'translate(' + tx + 'px, ' + ty + 'px) scale(' + s + ')';
        setTimeout(terminer, 950);
      } else {
        logo.style.opacity = '0';
        logo.style.transition = 'opacity 400ms';
        setTimeout(terminer, 450);
      }
    }
    // Une visite reprise en milieu de page n’a pas besoin du chargeur.
    if (window.scrollY > 20) {
      poser();
      terminer();
    } else {
      setTimeout(poser, 2150);
    }
    ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(function (ev) {
      window.addEventListener(
        ev,
        function () {
          if (racine.classList.contains('chargement')) poser();
        },
        { passive: true, once: true },
      );
    });
  })();

  /* ============================================================ */
  /* Moteur : chaque piste a une progression 0 → 1 lissée          */
  /* ============================================================ */
  var scenes = [];
  var raf = 0;
  function enregistrer(el, rendre, mesurer, extra) {
    var s = { el: el, rendre: rendre, mesurer: mesurer || null, p: -1, dernier: -2 };
    if (extra) for (var k in extra) s[k] = extra[k];
    scenes.push(s);
    return s;
  }
  function progression(el) {
    var r = el.getBoundingClientRect();
    var course = el.offsetHeight - window.innerHeight;
    return course > 0 ? clamp(-r.top / course, 0, 1) : 0;
  }
  function boucle() {
    var encore = false;
    var vh = window.innerHeight;
    scenes.forEach(function (s) {
      var r = s.el.getBoundingClientRect();
      var c = progression(s.el);
      var proche = r.bottom > -vh * 0.3 && r.top < vh * 1.3;
      if (!proche || s.p < 0) s.p = c;
      else {
        s.p += (c - s.p) * 0.14;
        if (Math.abs(c - s.p) < 0.0002) s.p = c;
        else encore = true;
      }
      if (proche && s.p !== s.dernier) {
        s.dernier = s.p;
        s.rendre(s.p);
      }
    });
    ton();
    var total = document.documentElement.scrollHeight - vh;
    $('#progression').style.transform = 'scaleX(' + (total > 0 ? window.scrollY / total : 0).toFixed(4) + ')';
    raf = encore ? requestAnimationFrame(boucle) : 0;
  }
  function relancer() {
    if (!raf) raf = requestAnimationFrame(boucle);
  }
  function toutMesurer() {
    scenes.forEach(function (s) {
      if (s.mesurer) s.mesurer();
      s.dernier = -2;
    });
    relancer();
  }

  /* La navigation passe en Encre sur les fonds Ivoire. */
  var nav = $('#nav');
  function ton() {
    var y = nav.offsetHeight / 2;
    var fond = 'nuit';
    scenes.forEach(function (s) {
      var r = s.el.getBoundingClientRect();
      if (r.top <= y && r.bottom > y) {
        fond = s.de ? (s.p > 0.5 ? s.vers : s.de) : s.el.getAttribute('data-fond') || fond;
      }
    });
    nav.classList.toggle('ton-ivoire', fond === 'ivoire');
  }

  /* ============================================================ */
  /* Passages : trois bandes montent, la couleur suivante arrive  */
  /* ============================================================ */
  $$('.passage').forEach(function (el) {
    var bandes = $$('.passage__bandes i', el);
    var suivant = $('.passage__suivant', el);
    var mot = $('.passage__mot span', el);
    enregistrer(
      el,
      function (p) {
        bandes.forEach(function (b, i) {
          var d = i * 0.07;
          var y = (1 - eio(lin(p, 0.04 + d, 0.4 + d))) * 100 - eio(lin(p, 0.52 + d, 0.88 + d)) * 100;
          b.style.transform = 'translateY(' + y.toFixed(2) + '%)';
        });
        suivant.style.transform = 'translateY(' + ((1 - eio(lin(p, 0.38, 0.6))) * 100).toFixed(2) + '%)';
        var o = lisse(0.6, 0.8, p) * (1 - lisse(0.93, 1, p));
        mot.style.opacity = o.toFixed(3);
        mot.style.transform = 'translateY(' + ((1 - lisse(0.55, 0.85, p)) * 2).toFixed(2) + 'rem)';
      },
      null,
      { de: el.getAttribute('data-de'), vers: el.getAttribute('data-vers') },
    );
  });

  /* ============================================================ */
  /* Méthode : le rail défile, chaque étape dessine son plan      */
  /* ============================================================ */
  (function () {
    var el = $('#methode');
    var rail = $('.methode__rail', el);
    var mots = $('.mots', el);
    var ligne = $('.methode__ligne span', el);
    var etapes = $$('.etape', el);
    var m = { rail: 0, mots: 0, vw: 1, centres: [] };
    enregistrer(
      el,
      function (p) {
        var pp = lin(p, 0.08, 0.94);
        var x = -pp * m.rail;
        rail.style.transform = 'translateX(' + x.toFixed(1) + 'px)';
        mots.style.transform = 'translate(' + (-pp * m.mots).toFixed(1) + 'px, -50%)';
        ligne.style.transform = 'scaleX(' + pp.toFixed(4) + ')';
        etapes.forEach(function (e, i) {
          var cx = m.centres[i] + x;
          // Chaque étape finit son dessin au centre de l’écran, ou à sa position finale si elle
          // ne l’atteint pas (la dernière s’arrête à droite) : « Accompagner » se termine aussi.
          var q = lin(cx, m.vw * 0.98, Math.min(m.vw * 0.9, Math.max(m.vw * 0.5, m.centres[i] - m.rail + 1)));
          e.style.setProperty('--q', q.toFixed(3));
          e.style.setProperty('--r', lin(q, 0.55, 1).toFixed(3));
        });
      },
      function () {
        m.vw = window.innerWidth;
        m.rail = Math.max(0, rail.scrollWidth - m.vw);
        m.mots = Math.max(0, mots.scrollWidth - m.vw);
        m.centres = etapes.map(function (e) {
          return e.offsetLeft + e.offsetWidth / 2;
        });
      },
    );
  })();

  /* ============================================================ */
  /* Projets : un mur courbe, vu de l’intérieur                   */
  /* ============================================================ */
  (function () {
    var el = $('#projets');
    var anneau = $('#anneau');
    var cartes = $$('.projet', el);
    var ombres = cartes.map(function (c) {
      return $('.projet__ombre', c);
    });
    var compte = $('#compte');
    var m = { R: 1000, A: 30 };

    // Animation des cartes : au survol ou au focus avec une souris, sinon sur la carte de face.
    var survol = window.matchMedia('(hover: hover) and (pointer: fine)');
    var etats = cartes.map(function () {
      return { survol: false, focus: false, face: false, actif: false };
    });
    function majActivite(i) {
      var e = etats[i];
      var actif = survol.matches ? e.survol || e.focus : e.face || e.focus;
      if (actif === e.actif) return;
      e.actif = actif;
      cartes[i].classList.toggle('est-active', actif);
      var video = $('video', cartes[i]);
      if (!video) return;
      if (actif) {
        var lecture = video.play();
        if (lecture) lecture.catch(function () {});
      } else video.pause();
    }
    cartes.forEach(function (c, i) {
      c.addEventListener('pointerenter', function () {
        etats[i].survol = true;
        majActivite(i);
      });
      c.addEventListener('pointerleave', function () {
        etats[i].survol = false;
        majActivite(i);
      });
      c.addEventListener('focusin', function () {
        etats[i].focus = true;
        majActivite(i);
      });
      c.addEventListener('focusout', function () {
        etats[i].focus = false;
        majActivite(i);
      });
    });
    enregistrer(
      el,
      function (p) {
        var phi = mix(-m.A * 0.35, (cartes.length - 1) * m.A + m.A * 0.35, lin(p, 0.05, 0.95));
        anneau.style.transform = 'translateZ(' + m.R + 'px) rotateY(' + phi.toFixed(3) + 'deg)';
        var proche = 0,
          ecart = 999;
        cartes.forEach(function (c, i) {
          var theta = phi - i * m.A;
          c.style.transform = 'rotateY(' + (-i * m.A).toFixed(3) + 'deg) translateZ(' + -m.R + 'px)';
          ombres[i].style.opacity = Math.min(0.7, (Math.abs(theta) / 70) * 0.7).toFixed(3);
          c.inert = Math.abs(theta) > m.A * 0.5;
          if (Math.abs(theta) < ecart) {
            ecart = Math.abs(theta);
            proche = i;
          }
        });
        compte.textContent = ('0' + (proche + 1)).slice(-2);
        var visible = p > 0 && p < 1;
        etats.forEach(function (e, i) {
          e.face = visible && i === proche;
          majActivite(i);
        });
      },
      function () {
        var l = cartes[0].offsetWidth;
        m.R = Math.max(l * 1.9, Math.min(window.innerWidth * 0.75, 1150));
        m.A = (2 * Math.asin(Math.min(0.95, (l / 2 + 28) / m.R)) * 180) / Math.PI;
      },
    );
  })();

  /* ============================================================ */
  /* Équipe : les trois bandes du logo s’étirent ensemble et      */
  /* deviennent trois colonnes, une par associé.                  */
  /* ============================================================ */
  (function () {
    var el = $('#equipe');
    var etage = $('.etage', el);
    var bandes = $$('#trio i');
    var fiches = $$('.associe', el);
    var mobile = window.matchMedia('(max-width: 47.99rem)');
    var depart = [],
      arrivee = [];
    enregistrer(
      el,
      function (p) {
        var W = etage.clientWidth,
          H = etage.clientHeight;
        fiches.forEach(function (f, i) {
          var a = depart[i],
            b = arrivee[i];
          if (!a || !b) return;
          // ouverture légèrement décalée de gauche à droite, fermeture dans l’ordre inverse
          var k =
            eio(lin(p, 0.1 + i * 0.04, 0.34 + i * 0.04)) *
            (1 - eio(lin(p, 0.82 + (2 - i) * 0.03, 0.93 + (2 - i) * 0.03)));
          f.style.visibility = k > 0.001 ? 'visible' : 'hidden';
          var haut = mix(a.top, b.top, k),
            gauche = mix(a.left, b.left, k),
            droite = mix(a.right, b.right, k),
            bas = mix(a.bottom, b.bottom, k);
          f.style.clipPath =
            'inset(' +
            haut.toFixed(1) +
            'px ' +
            (W - droite).toFixed(1) +
            'px ' +
            (H - bas).toFixed(1) +
            'px ' +
            gauche.toFixed(1) +
            'px)';
          var o = lisse(0.34 + i * 0.03, 0.46 + i * 0.03, p) * (1 - lisse(0.76, 0.84, p));
          f.style.setProperty('--o', o.toFixed(3));
          f.inert = o < 0.5;
        });
      },
      function () {
        var base = etage.getBoundingClientRect();
        var W = base.width,
          H = base.height;
        var nav = $('#nav').offsetHeight;
        depart = bandes.map(function (b) {
          var r = b.getBoundingClientRect();
          return {
            top: r.top - base.top,
            left: r.left - base.left,
            right: r.right - base.left,
            bottom: r.bottom - base.top,
          };
        });
        arrivee = bandes.map(function (b, i) {
          if (mobile.matches) {
            var h = (H - nav) / 3;
            return { top: nav + i * h, left: 0, right: W, bottom: nav + (i + 1) * h };
          }
          return { top: 0, left: (i * W) / 3, right: ((i + 1) * W) / 3, bottom: H };
        });
      },
    );
  })();

  /* ============================================================ */
  /* T’as cru ? : la galerie. Le défilement fait avancer le       */
  /* visiteur sur un parcours : entre deux thèmes, une figure     */
  /* (virage, épingle, spirale, looping) ; sur chaque ligne       */
  /* droite, les épisodes du thème, accrochés de part et d’autre. */
  /* Le nom du thème s’affiche au centre ; un clic sur un cadre   */
  /* ouvre le lecteur (LecteurEpisode.astro).                     */
  /* ============================================================ */
  (function () {
    var el = $('#tascru');
    var galerie = $('.galerie', el);
    var monde = $('#galerie');
    var piste = $('#galerie-piste');
    var cadres = $$('.cadre', el);
    var onglets = $$('.galerie__onglet', el);
    var semaine = $('#galerie-semaine');
    var nom = $('#galerie-nom');
    var themes = onglets.map(function (o) {
      return { nom: o.textContent.trim(), debut: 0 };
    });
    var DEG = Math.PI / 180;
    var PAS = 20;
    var g = { P: 1000, W: 1300, F: 300, S: 520, D: 120, tourne: 26, fin: 1 };
    // Une figure par thème, avant ses épisodes : lacet (virage, + à gauche), tangage (looping,
    // − vers le haut), bosse (montée puis retour à plat) ; longueur en nombre de « G ».
    // Un looping se décale sur le côté pendant la figure (decale, en largeurs de piste) : la
    // piste en sortie longe la piste d’entrée au lieu de se superposer à elle.
    // Les virages restent à plat et les bosses en ligne droite : une piste qui tourne en montant
    // se vrille, et ses dalles, qui ne peuvent être que planes, laisseraient des jours.
    var figures = [
      { lacet: 0, tangage: 0, bosse: -12, l: 2 },
      { lacet: 90, tangage: 0, bosse: 0, l: 2.2 },
      { lacet: 0, tangage: -360, bosse: 0, l: 3.4, decale: 1.3 },
      { lacet: -180, tangage: 0, bosse: 0, l: 3 },
      { lacet: 150, tangage: 0, bosse: 0, l: 3.6 },
      { lacet: 0, tangage: 0, bosse: 10, l: 2 },
      { lacet: 0, tangage: -360, bosse: 0, l: 3.4, decale: -1.3 },
      { lacet: -120, tangage: 0, bosse: 0, l: 2.6 },
    ];
    var chemin = [];
    var actif = -1;

    function adoucir(u) {
      return u * u * (3 - 2 * u);
    }

    // Direction d’avancée pour un lacet et un tangage donnés (repère CSS : y vers le bas, −z devant).
    function avant(lacet, tangage) {
      var l = lacet * DEG;
      var t = tangage * DEG;
      return [-Math.cos(t) * Math.sin(l), Math.sin(t), -Math.cos(t) * Math.cos(l)];
    }

    // Point du parcours à la distance s : position, lacet, tangage.
    function point(s) {
      var i = clamp(s / PAS, 0, chemin.length - 1);
      var a = chemin[Math.floor(i)];
      var b = chemin[Math.ceil(i)];
      var f = i - Math.floor(i);
      return {
        x: mix(a.x, b.x, f),
        y: mix(a.y, b.y, f),
        z: mix(a.z, b.z, f),
        lacet: mix(a.lacet, b.lacet, f),
        tangage: mix(a.tangage, b.tangage, f),
      };
    }

    function repere(p) {
      return (
        'translate3d(' +
        p.x.toFixed(1) +
        'px, ' +
        p.y.toFixed(1) +
        'px, ' +
        p.z.toFixed(1) +
        'px) rotateY(' +
        p.lacet.toFixed(2) +
        'deg) rotateX(' +
        p.tangage.toFixed(2) +
        'deg)'
      );
    }

    // Bord du sol à la distance s : côté −1 (gauche) ou 1 (droite), sous le parcours.
    function bord(s, cote) {
      var p = point(s);
      var l = p.lacet * DEG;
      var t = p.tangage * DEG;
      var lx = (cote * g.W) / 2;
      var ly = g.F * 1.1;
      // rotateY(lacet) rotateX(tangage) appliqués au vecteur (lx, ly, 0).
      var b = ly * Math.cos(t);
      var c = ly * Math.sin(t);
      return [p.x + lx * Math.cos(l) + c * Math.sin(l), p.y + b, p.z - lx * Math.sin(l) + c * Math.cos(l)];
    }

    function moins(a, b) {
      return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
    }
    function scal(a, b) {
      return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    }
    function vect(a, b) {
      return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    }
    function unite(a) {
      var n = Math.sqrt(scal(a, a)) || 1;
      return [a[0] / n, a[1] / n, a[2] / n];
    }

    // Matrice CSS qui pose un élément w × h exactement sur le quadrilatère a (début gauche),
    // b (début droite), c (fin gauche), d (fin droite) : les dalles épousent la courbe, sans
    // jour ni chevauchement, dans les virages comme dans les loopings.
    function dalle(a, b, c, d, w, h) {
      var u = unite(moins(b, a));
      var n = unite(vect(u, moins(c, a)));
      var v = vect(n, u);
      function plan(q) {
        var r = moins(q, a);
        return [scal(r, u), scal(r, v)];
      }
      var p1 = plan(b);
      var p2 = plan(c);
      var p3 = plan(d);
      // Homographie du carré unité vers (0,0), p1, p2, p3.
      var sx = p3[0] - p1[0] - p2[0];
      var sy = p3[1] - p1[1] - p2[1];
      var dx1 = p1[0] - p3[0];
      var dx2 = p2[0] - p3[0];
      var dy1 = p1[1] - p3[1];
      var dy2 = p2[1] - p3[1];
      var det = dx1 * dy2 - dx2 * dy1 || 1e-9;
      var G = (sx * dy2 - dx2 * sy) / det;
      var H = (dx1 * sy - sx * dy1) / det;
      var A = p1[0] + G * p1[0];
      var B = p2[0] + H * p2[0];
      var D = p1[1] + G * p1[1];
      var E = p2[1] + H * p2[1];
      var m = [];
      for (var k = 0; k < 3; k++) m.push((u[k] * A + v[k] * D + a[k] * G) / w);
      m.push(G / w);
      for (k = 0; k < 3; k++) m.push((u[k] * B + v[k] * E + a[k] * H) / h);
      m.push(H / h);
      m.push(n[0], n[1], n[2], 0, a[0], a[1], a[2], 1);
      return (
        'matrix3d(' +
        m
          .map(function (x, k) {
            // Une dalle en parallélogramme n’a pas de perspective propre : des résidus de calcul
            // (1e-19) feraient passer Chrome par un chemin de rendu qui rogne les calques.
            if ((k === 3 || k === 7) && Math.abs(x) < 1e-9) return 0;
            return +x.toPrecision(9);
          })
          .join(',') +
        ')'
      );
    }

    function placer() {
      var petit = window.innerWidth < 768;
      g.P = petit ? 640 : 1000;
      g.F = petit ? 210 : 300;
      g.W = petit ? Math.max(560, window.innerWidth * 1.6) : Math.min(1400, window.innerWidth);
      g.S = petit ? 380 : 520;
      g.G = petit ? 900 : 1300;
      g.tourne = petit ? 36 : 26;
      galerie.style.perspective = g.P + 'px';

      // 1. Le tracé : une suite de figures et de lignes droites, échantillonnée tous les PAS px.
      var segments = [];
      var position = [];
      var t = -1;
      cadres.forEach(function (c) {
        var ti = +c.dataset.t;
        if (ti !== t) {
          t = ti;
          var fig = figures[t % figures.length];
          segments.push({ fig: fig, l: fig.l * g.G, theme: t });
          segments.push({ l: g.S * 0.7 });
        } else segments.push({ l: g.S });
        position.push(segments.length);
      });
      segments.push({ l: g.G * 1.5 });
      chemin = [];
      var x = 0;
      var y = 0;
      var z = 0;
      var lacet = 0;
      var tangage = 0;
      var s = 0;
      var bornes = [];
      segments.forEach(function (seg) {
        var l0 = lacet;
        var t0 = tangage;
        var n = Math.round(seg.l / PAS);
        // Côté droit au début de la figure : sens du décalage latéral.
        var droite = [Math.cos(l0 * DEG), 0, -Math.sin(l0 * DEG)];
        var decale = seg.fig && seg.fig.decale ? seg.fig.decale * g.W : 0;
        if (seg.theme !== undefined) themes[seg.theme].debut = s;
        for (var k = 0; k < n; k++) {
          var pas = 0;
          if (seg.fig) {
            var u = (k + 1) / n;
            pas = adoucir(u) - adoucir(k / n);
            lacet = l0 + seg.fig.lacet * adoucir(u);
            tangage = t0 + seg.fig.tangage * adoucir(u) + seg.fig.bosse * Math.sin(Math.PI * u);
          }
          chemin.push({ x: x, y: y, z: z, lacet: lacet, tangage: tangage });
          var d = avant(lacet, tangage);
          x += d[0] * PAS + droite[0] * decale * pas;
          y += d[1] * PAS;
          z += d[2] * PAS + droite[2] * decale * pas;
          s += PAS;
        }
        bornes.push(s);
      });
      chemin.push({ x: x, y: y, z: z, lacet: lacet, tangage: tangage });
      g.fin = s - g.G * 1.2;

      // 2. Les cadres, au bout de chaque segment d’épisode, en alternance à gauche et à droite.
      cadres.forEach(function (c, i) {
        var cote = +c.dataset.k % 2 === 0 ? -1 : 1;
        c.style.width = g.F + 'px';
        var h = c.offsetHeight || g.F * 1.5;
        c.style.margin = -h / 2 + 'px 0 0 ' + -g.F / 2 + 'px';
        c.dataset.s = bornes[position[i] - 1];
        c.style.transform =
          repere(point(+c.dataset.s)) +
          ' translate3d(' +
          cote * (g.W / 2) +
          'px, ' +
          -g.F * 0.1 +
          'px, 0) rotateY(' +
          -cote * (90 - g.tourne) +
          'deg)';
      });

      // 3. Le sol : des dalles le long du tracé, chacune posée sur les bords réels de la piste
      // entre deux distances ; une dalle partage ses arêtes avec ses voisines.
      var nb = Math.floor(s / g.D);
      while (piste.children.length < nb) piste.appendChild(document.createElement('i'));
      while (piste.children.length > nb) piste.lastChild.remove();
      var gauche = bord(0, -1);
      var droit = bord(0, 1);
      Array.prototype.forEach.call(piste.children, function (el, i) {
        // Un pixel de recouvrement évite les fils de jour entre deux dalles.
        var fin = (i + 1) * g.D + 1;
        var g2 = bord(fin, -1);
        var d2 = bord(fin, 1);
        el.dataset.s = i * g.D;
        el.style.width = g.W + 'px';
        el.style.height = g.D + 'px';
        el.style.margin = '0';
        el.style.transformOrigin = '0 0';
        // Deux poses identiques à l’écran, ancrées l’une au coin gauche, l’autre au coin droit.
        // Chrome rogne un calque 3D dont le coin d’ancrage sort de l’écran : on ancre donc
        // chaque dalle au coin le plus proche de l’axe de la vue (voir plus bas).
        el.poses = [dalle(gauche, droit, g2, d2, g.W, g.D), dalle(droit, gauche, d2, g2, g.W, g.D)];
        el.face = -1;
        el.coins = [gauche, droit, g2, d2];
        gauche = bord((i + 1) * g.D, -1);
        droit = bord((i + 1) * g.D, 1);
      });
    }

    // Profondeur d’un point du parcours vu depuis la caméra (négatif : devant elle).
    function profondeur(cam, s) {
      var p = point(s);
      var dx = p.x - cam.x;
      var dy = p.y - cam.y;
      var dz = p.z - cam.z;
      var l = -cam.lacet * DEG;
      var t = -cam.tangage * DEG;
      var z1 = -dx * Math.sin(l) + dz * Math.cos(l);
      return dy * Math.sin(t) + z1 * Math.cos(t);
    }

    function choisir(t) {
      if (t === actif) return;
      actif = t;
      semaine.textContent = onglets[t].dataset.semaine;
      nom.textContent = themes[t].nom;
      var panneau = nom.parentNode;
      panneau.classList.remove('arrive');
      void panneau.offsetWidth;
      panneau.classList.add('arrive');
      onglets.forEach(function (b, i) {
        if (i === t) b.setAttribute('aria-current', 'true');
        else b.removeAttribute('aria-current');
      });
    }

    enregistrer(
      el,
      function (p) {
        if (!chemin.length) return;
        var c = lin(p, 0.02, 0.98) * g.fin;
        var cam = point(c);
        // La caméra regarde un peu devant elle et s’incline dans les virages.
        var vise = point(c + g.G * 0.25);
        var roulis = clamp((vise.lacet - cam.lacet) * 0.35, -18, 18);
        var oeil = { x: cam.x, y: cam.y, z: cam.z, lacet: vise.lacet, tangage: vise.tangage };
        var regard = avant(vise.lacet, vise.tangage);
        // L’œil CSS se tient à la distance de perspective derrière la caméra.
        var yeux = [cam.x - regard[0] * g.P, cam.y - regard[1] * g.P, cam.z - regard[2] * g.P];
        // Écart angulaire d’un point à l’axe de la vue (tangente).
        function ecartAxe(q) {
          var r = moins(q, yeux);
          var prof = scal(r, regard);
          var lat = Math.sqrt(Math.max(0, scal(r, r) - prof * prof));
          return lat / Math.max(prof, 1);
        }
        monde.style.transform =
          'rotateZ(' +
          roulis.toFixed(2) +
          'deg) rotateX(' +
          (-vise.tangage).toFixed(2) +
          'deg) rotateY(' +
          (-vise.lacet).toFixed(2) +
          'deg) translate3d(' +
          (-cam.x).toFixed(1) +
          'px, ' +
          (-cam.y).toFixed(1) +
          'px, ' +
          (-cam.z).toFixed(1) +
          'px)';
        // Ce qui est derrière la caméra disparaît ; ce qui est loin s’estompe.
        var visibles = cadres.concat(Array.prototype.slice.call(piste.children));
        visibles.forEach(function (e) {
          var s = +e.dataset.s;
          var ecart = s - c;
          if (ecart < -g.S || ecart > g.G * 4) {
            e.style.visibility = 'hidden';
            return;
          }
          var cache;
          if (e.coins) {
            // Une dalle qui passe derrière l’œil serait mal projetée : elle s’efface dès qu’un de
            // ses coins n’est plus franchement devant (le sol si proche est hors champ de toute façon).
            cache = e.coins.some(function (q) {
              return scal(moins(q, [cam.x, cam.y, cam.z]), regard) < g.P * 0.5;
            });
          } else cache = profondeur(oeil, s) > g.P * 0.6;
          e.style.visibility = cache ? 'hidden' : 'visible';
          if (e.poses && !cache) {
            var face = ecartAxe(e.coins[0]) <= ecartAxe(e.coins[1]) ? 0 : 1;
            if (face !== e.face) {
              e.face = face;
              e.style.transform = e.poses[face];
            }
          }
          var proche = lin(ecart, g.G * 3.6, g.G * 2).toFixed(3);
          // Les cadres s’estompent ; le sol, lui, reste opaque et prend la couleur de la brume :
          // des dalles translucides laisseraient voir leurs jointures.
          if (e.parentNode === piste) e.style.setProperty('--brume', (1 - proche).toFixed(3));
          else e.style.opacity = proche;
        });
        var t = 0;
        themes.forEach(function (th, i) {
          if (c >= th.debut - g.G * 0.3) t = i;
        });
        choisir(t);
      },
      placer,
    );

    // Les boutons de thème amènent directement au début de la figure du thème.
    onglets.forEach(function (o, t) {
      o.addEventListener('click', function () {
        var p = 0.02 + clamp(themes[t].debut / g.fin, 0, 1) * 0.96;
        var y = el.getBoundingClientRect().top + window.scrollY + p * (el.offsetHeight - window.innerHeight);
        window.scrollTo({ top: y, behavior: 'smooth' });
      });
    });
  })();

  /* ============================================================ */
  /* Vision : le cap s’écrit mot à mot, puis les trois principes  */
  /* ============================================================ */
  (function () {
    var el = $('#vision');
    var mots = $$('.vision__cap span', el);
    var principes = $$('.principe', el);
    enregistrer(el, function (p) {
      var pp = lin(p, 0.04, 0.55) * mots.length;
      mots.forEach(function (w, i) {
        w.style.opacity = (0.16 + 0.84 * lin(pp - i, 0, 1)).toFixed(3);
      });
      principes.forEach(function (pr, i) {
        pr.style.setProperty('--o', eio(lin(p, 0.6 + i * 0.08, 0.76 + i * 0.08)).toFixed(3));
      });
    });
  })();

  /* ============================================================ */
  /* Contact, puis le logo se referme                              */
  /* ============================================================ */
  (function () {
    var el = $('#contact');
    var lettres = $$('.contact__titre span', el);
    var corps = $('#contact-corps');
    var autres = $$('.contact__corps > :not(.contact__titre)', el);
    var bandes = $$('.fin .bande', el);
    var nom = $('.fin p', el);
    enregistrer(el, function (p) {
      lettres.forEach(function (l, i) {
        l.style.setProperty('--o', eio(lin(p, 0.02 + i * 0.025, 0.2 + i * 0.025)).toFixed(3));
      });
      var o = lisse(0.16, 0.3, p);
      autres.forEach(function (a) {
        a.style.opacity = o.toFixed(3);
      });
      var sortie = eio(lin(p, 0.5, 0.66));
      corps.style.opacity = (1 - sortie).toFixed(3);
      corps.style.transform = 'translateY(' + (-sortie * 8).toFixed(2) + 'vh)';
      corps.inert = sortie > 0.5;
      bandes.forEach(function (b, i) {
        b.style.transform = 'scaleY(' + eio(lin(p, 0.64 + i * 0.05, 0.82 + i * 0.05)).toFixed(3) + ')';
      });
      nom.style.opacity = lisse(0.84, 0.94, p).toFixed(3);
    });
  })();

  window.addEventListener('scroll', relancer, { passive: true });
  window.addEventListener('resize', toutMesurer);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(toutMesurer);
  toutMesurer();

  // Accès pour les captures : aller à une progression précise d’une section.
  window.__visite = {
    aller: function (sel, p) {
      var el = $(sel);
      var y = el.getBoundingClientRect().top + window.scrollY + p * (el.offsetHeight - window.innerHeight);
      window.scrollTo(0, y);
      scenes.forEach(function (s) {
        s.p = progression(s.el);
        s.dernier = -2;
      });
      boucle();
    },
  };
})();
