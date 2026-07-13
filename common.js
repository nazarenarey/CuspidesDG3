/* =====================================================================
   CÚSPIDES — Comportamiento compartido (Home + Detalle + Biblioteca)
   ---------------------------------------------------------------------
   1) Toggle del menú hamburguesa mobile (≤768px). Idéntico en ambas
      páginas (mismo markup: .header / #navBurger / #navMenu), así que
      vive en un solo lugar para no desincronizarse a futuro.
   2) Smooth scroll global (Lenis) — ver initLenis() más abajo.
   ===================================================================== */

(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function initMobileMenu() {
    const header = document.querySelector('.header');
    const burger = document.getElementById('navBurger');
    const menu = document.getElementById('navMenu');
    if (!header || !burger || !menu) return;

    function close() {
      header.classList.remove('nav--open');
      burger.setAttribute('aria-expanded', 'false');
    }
    function toggle() {
      const isOpen = header.classList.toggle('nav--open');
      burger.setAttribute('aria-expanded', String(isOpen));
    }

    burger.addEventListener('click', toggle);
    menu.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') close();
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 768) close();
    });
  }

  /* ===================================================================
     SMOOTH SCROLL (Lenis) — compartido por index.html/detalle.html/
     biblioteca.html, para que el scroll de la página (rueda del mouse)
     "flote" con inercia en vez del salto seco nativo del navegador. Vive
     acá (no en script.js/detalle.js/biblioteca.js) para no duplicar la
     configuración 3 veces y para poder engancharse a ScrollTrigger antes
     de que exista cualquier instancia real: `initCronograma()` (en
     detalle.js) crea SU ScrollTrigger recién en su propio DOMContentLoaded,
     posterior al de este archivo (common.js es el primer <script> de la
     página, así que su listener de DOMContentLoaded se registra —y por lo
     tanto corre— antes que el de detalle.js) — pero eso no importa acá:
     `ScrollTrigger.update` es un método estático que no necesita que
     exista ninguna instancia todavía, así que engancharlo antes es seguro.
     Respeta prefers-reduced-motion (scroll nativo instantáneo, sin
     inercia) — mismo criterio que el resto del sitio.
     Lenis en sí ya viene con `syncTouch:false` por default (el scroll
     táctil en mobile queda 100% nativo, sin pasar por el smoothing) —
     se lo deja explícito acá para que quede documentada la decisión: el
     scroll táctil nativo ya se siente bien en iOS/Android, "suavizarlo"
     además con Lenis lo vuelve más lento/gomoso en vez de mejorarlo (es
     el comportamiento default de la librería para touch, no una
     desactivación nuestra). El wheel de desktop sí lleva el smoothing
     completo (`smoothWheel:true`), que es lo que pidió este cambio. */
  function initLenis() {
    if (typeof window.Lenis === 'undefined') return;
    if (reduceMotion) return;

    var lenis = new window.Lenis({
      duration: 1.2,
      // easeOutExpo — misma curva que trae documentada la librería como
      // punto de partida recomendado para "inercia" sin sentirse pesado.
      easing: function (t) { return t === 1 ? 1 : 1 - Math.pow(2, -10 * t); },
      smoothWheel: true,
      syncTouch: false
    });

    window.__lenis = lenis;

    var hasGsap = typeof window.gsap !== 'undefined';
    var hasScrollTrigger = hasGsap && typeof window.ScrollTrigger !== 'undefined';

    if (hasGsap) {
      /* Patrón oficial de integración GSAP + Lenis: el propio ticker de
         GSAP (el mismo rAF loop que ya usa ScrollTrigger internamente)
         maneja el paso de Lenis, en vez de un rAF propio -tener los dos
         corriendo en paralelo "doblaría" el avance de Lenis por frame-.
         lagSmoothing(0): el suavizado de lag propio de GSAP (pensado
         para tweens sueltos que se atrasan) no debe aplicar acá, compite
         con la inercia que ya aporta Lenis. */
      window.gsap.ticker.add(function (time) {
        lenis.raf(time * 1000);
      });
      window.gsap.ticker.lagSmoothing(0);
    } else {
      // Sin GSAP en esta página (index.html/biblioteca.html): rAF propio.
      requestAnimationFrame(function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
      });
    }

    if (hasScrollTrigger) {
      // Reenvía cada tick de Lenis a ScrollTrigger: sin esto, los pins/
      // scrub existentes (Cronograma en detalle.html) quedarían leyendo
      // una posición de scroll desfasada de la que Lenis está animando.
      lenis.on('scroll', window.ScrollTrigger.update);
    }
  }

  /* ===================================================================
     ZONAS CON SCROLL PROPIO — algunos contenedores (carruseles mobile de
     Cursos/Preparación/Equipo, el fallback de overflow de Testimonios)
     solo pasan a `overflow-x/y:auto` DENTRO de un rango de ancho puntual
     (ver style.css/detalle.css) — el resto del tiempo son de flujo
     normal (Preparación, además, tiene su PROPIO scroll-jacking vertical
     con JS en ese rango, que si se le apaga el smooth scroll de Lenis
     quedaría andando "seco" el resto de la página). Por eso no llevan
     `data-lenis-prevent` fijo en el HTML (eso apagaría a Lenis ahí
     SIEMPRE, incluido en los anchos donde ese contenedor no scrollea por
     sí solo) — llevan `data-lenis-prevent-auto`, y acá se decide en vivo,
     midiendo el `overflow` real ya calculado por el navegador (mismo
     criterio que el resto del proyecto: medir el DOM real en vez de
     duplicar los breakpoints de cada CSS acá también).
     Elementos con scroll propio SIEMPRE activo (`.bib-sidebar`,
     `.bib-equip-demo` en biblioteca.html) no necesitan nada de esto:
     llevan `data-lenis-prevent` fijo directo en el HTML. */
  function initLenisPreventZones() {
    const els = Array.from(document.querySelectorAll('[data-lenis-prevent-auto]'));
    if (els.length === 0) return;

    function sync() {
      els.forEach(function (el) {
        const cs = window.getComputedStyle(el);
        const scrollable = cs.overflowX === 'auto' || cs.overflowX === 'scroll' ||
          cs.overflowY === 'auto' || cs.overflowY === 'scroll';
        if (scrollable) {
          el.setAttribute('data-lenis-prevent', '');
        } else {
          el.removeAttribute('data-lenis-prevent');
        }
      });
    }

    sync();
    window.addEventListener('resize', sync);
  }

  function init() {
    initMobileMenu();
    initLenis();
    initLenisPreventZones();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
