/* =====================================================================
   PRELOADER — lógica compartida entre Home y Detalle.
   ---------------------------------------------------------------------
   El markup (mínimo, ver .preloader en index.html/detalle.html) ya
   existe en el HTML inicial de cada página -nunca se inyecta acá-, así
   que cubre la pantalla desde el primer frame sin depender de JS. Este
   script solo: bloquea interacción, simula un avance de porcentaje,
   detecta cuándo la página está realmente lista, y anima la salida.
   Selector de las imágenes "críticas" del hero de CADA página vía
   `data-hero-images` en el propio markup del preloader -así este
   archivo queda 100% genérico, sin ifs por página-.
   Carga: después de GSAP/ScrollTrigger y antes de script.js/detalle.js
   (ver <script> al final de cada HTML), para poder usar GSAP en la
   animación de salida y llamar ScrollTrigger.refresh() al terminar.
   ===================================================================== */
(function () {
  'use strict';

  var preloader = document.getElementById('preloader');
  if (!preloader) return;

  var MIN_VISIBLE_MS = 1000;
  var MAX_WAIT_MS = 5000;
  var EXIT_DELAY_MIN = 150;
  var EXIT_DELAY_MAX = 250;
  var FAKE_DURATION_MS = 3000;   // avance simulado hasta FAKE_CAP mientras se espera
  var FAKE_CAP = 90;
  var FINISH_DURATION_MS = 350;  // remate final -> 100%
  var EXIT_DURATION_S = 0.9;     // slide vertical (GSAP, en segundos)
  var EXIT_FADE_S = 0.4;         // reduced motion

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasGsap = typeof window.gsap !== 'undefined';

  var countEl = preloader.querySelector('.preloader__count-num');
  var heroSelector = preloader.getAttribute('data-hero-images') || '';
  var lockedEls = [];
  var startTime = performance.now();
  var proxy = { pct: 0 };
  var fakeTween = null;
  var settled = false;

  function setPct(v) {
    proxy.pct = v;
    if (countEl) countEl.textContent = Math.round(v);
  }

  // Marca (.preloader__logo) — remate del fade-in de entrada (ver
  // preloader.css): en cuanto termina la @keyframes, se fija opacity:1
  // como estilo inline y se desmonta la animación por completo
  // (`animation:none`), en vez de dejarla "sostenida" por
  // animation-fill-mode. Motivo: con solo `forwards`, el 1 final sigue
  // siendo una capa de animación por encima de un valor base -sea 0 o 1-,
  // y un repintado/repromoción de capa de composición del padre
  // (`.preloader`, que se anima con `transform` al llegar al 100%, ver
  // exit() más abajo) puede forzar al navegador a resolver de nuevo esa
  // pila de capas de golpe, dando un titileo de un frame. Después de este
  // remate no queda ninguna animación de la que "volver": es un
  // opacity:1 inline liso, sin fill-mode de por medio. No dispara si
  // reduceMotion (ahí la animación nunca corre, ver @media en
  // preloader.css) ni afecta el timing del resto del preloader -es un
  // listener aparte, independiente de startFakeProgress/finishCounter-
  // ThenExit/exit().
  function initLogoFadeLock() {
    var logo = preloader.querySelector('.preloader__logo');
    if (!logo || reduceMotion) return;
    logo.addEventListener('animationend', function onEnd(e) {
      if (e.target !== logo) return;
      logo.removeEventListener('animationend', onEnd);
      logo.style.animation = 'none';
      logo.style.opacity = '1';
    });
  }

  // Bloqueo de interacción: overflow ya lo trae el <body> desde el HTML
  // (ver preloader.css); acá se agrega `inert` a los hijos reales de
  // <body> (header/main/footer) -no al propio preloader, que debe seguir
  // "clickeable" en el sentido de tapar todo, aunque sea aria-hidden-.
  function lockPage() {
    lockedEls = Array.prototype.slice.call(document.body.children).filter(function (el) {
      return el !== preloader;
    });
    lockedEls.forEach(function (el) { el.inert = true; });
  }

  function unlockPage() {
    lockedEls.forEach(function (el) { el.inert = false; });
    document.body.classList.remove('is-loading');
  }

  function whenDomReady() {
    return new Promise(function (resolve) {
      if (document.readyState !== 'loading') resolve();
      else document.addEventListener('DOMContentLoaded', function () { resolve(); }, { once: true });
    });
  }

  function whenFontsReady() {
    return (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve();
  }

  function whenHeroImagesReady() {
    if (!heroSelector) return Promise.resolve();
    var imgs = Array.prototype.slice.call(document.querySelectorAll(heroSelector));
    if (imgs.length === 0) return Promise.resolve();
    return Promise.all(imgs.map(function (img) {
      if (img.complete) return Promise.resolve();
      return new Promise(function (resolve) {
        img.addEventListener('load', resolve, { once: true });
        img.addEventListener('error', resolve, { once: true }); // no colgar el preloader por una imagen rota
      });
    }));
  }

  // Avance simulado (0 -> FAKE_CAP) mientras se espera la carga real:
  // easing que se frena a medida que se acerca, para que se sienta
  // "casi listo" sin prometer un tiempo exacto. finishCounterThenExit()
  // lo interrumpe y remata a 100 apenas la carga real converge.
  function startFakeProgress() {
    if (hasGsap) {
      fakeTween = gsap.to(proxy, {
        pct: FAKE_CAP,
        duration: FAKE_DURATION_MS / 1000,
        ease: 'power2.out',
        onUpdate: function () { setPct(proxy.pct); }
      });
      return;
    }
    var start = performance.now();
    function step(now) {
      if (settled) return;
      var t = Math.min((now - start) / FAKE_DURATION_MS, 1);
      setPct((1 - Math.pow(1 - t, 2)) * FAKE_CAP);
      if (t < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function finishCounterThenExit() {
    if (settled) return;
    settled = true;
    if (fakeTween) fakeTween.kill();

    function scheduleExit() {
      var delay = EXIT_DELAY_MIN + Math.random() * (EXIT_DELAY_MAX - EXIT_DELAY_MIN);
      window.setTimeout(exit, delay);
    }

    if (hasGsap) {
      gsap.to(proxy, {
        pct: 100,
        duration: FINISH_DURATION_MS / 1000,
        ease: 'power1.out',
        onUpdate: function () { setPct(proxy.pct); },
        onComplete: scheduleExit
      });
      return;
    }
    var start = performance.now();
    var from = proxy.pct;
    function step(now) {
      var t = Math.min((now - start) / FINISH_DURATION_MS, 1);
      setPct(from + (100 - from) * t);
      if (t < 1) requestAnimationFrame(step);
      else scheduleExit();
    }
    requestAnimationFrame(step);
  }

  // Salida: solo `transform` (yPercent / translateY), nunca top/height,
  // así no dispara layout y se mantiene a 60fps. Con reduced motion,
  // fade corto en vez de slide (ver checklist de accesibilidad).
  function exit() {
    function done() {
      preloader.style.display = 'none';
      unlockPage();
      // Lenis (ver initLenis() en common.js) mide el alto real del
      // documento al inicializarse -mientras el preloader todavía tapa
      // la página con overflow:hidden, pero el layout de abajo ya existe
      // igual, así que en la práctica no hace falta- pero se recalcula
      // acá de todos modos, junto con ScrollTrigger.refresh(), como red
      // de seguridad ante imágenes/fuentes que terminan de resolver su
      // tamaño justo en este instante.
      if (window.__lenis) {
        window.__lenis.resize();
      }
      if (typeof window.ScrollTrigger !== 'undefined') {
        window.ScrollTrigger.refresh();
      }
    }

    if (reduceMotion) {
      if (hasGsap) {
        gsap.to(preloader, { opacity: 0, duration: EXIT_FADE_S, ease: 'power1.out', onComplete: done });
      } else {
        preloader.classList.add('preloader--exit-fade');
        window.setTimeout(done, EXIT_FADE_S * 1000);
      }
      return;
    }

    if (hasGsap) {
      gsap.to(preloader, { yPercent: -100, duration: EXIT_DURATION_S, ease: 'power3.inOut', onComplete: done });
    } else {
      preloader.classList.add('preloader--exit-slide');
      window.setTimeout(done, EXIT_DURATION_S * 1000);
    }
  }

  lockPage();
  startFakeProgress();
  initLogoFadeLock();

  Promise.all([whenDomReady(), whenFontsReady(), whenHeroImagesReady()]).then(function () {
    var elapsed = performance.now() - startTime;
    window.setTimeout(finishCounterThenExit, Math.max(MIN_VISIBLE_MS - elapsed, 0));
  });

  // Red de seguridad: nunca más de MAX_WAIT_MS visible, pase lo que pase
  // (recurso caído, fuente que nunca resuelve, etc.).
  window.setTimeout(finishCounterThenExit, MAX_WAIT_MS);
})();
