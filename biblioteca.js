/* =====================================================================
   BIBLIOTECA UI — Cúspides — comportamiento
   ---------------------------------------------------------------------
   Esta página NO carga script.js ni detalle.js: esos archivos están
   escritos para operar sobre secciones completas de cada página real
   (scroll-jacking con altura de track calculada en runtime, parallax
   atado al scroll del documento completo, GSAP/ScrollTrigger) y no
   tienen sentido sueltos dentro de tarjetas de catálogo — incluirlos acá
   generaría efectos rotos (tracks de 320vh vacíos, parallax sin la
   sección que lo contiene, etc.), no una demostración útil.

   En cambio, este archivo reimplementa la interacción MÍNIMA de cada
   componente ya documentado, tomando el mismo mecanismo (misma clase
   `is-open`/`is-active`, mismo criterio de max-height, mismo alfabeto de
   scramble) que usan script.js/detalle.js, para que cada demo funcione
   de forma aislada. No define componentes ni estilos nuevos: solo
   togglea clases que ya existen en common.css/style.css/detalle.css.
   ===================================================================== */

(function () {
  'use strict';

  /* ===================================================================
     SHELL — sidebar de navegación interna (mobile) + resaltado de
     sección activa mientras se scrollea.
     =================================================================== */
  function initShell() {
    var sidebar = document.getElementById('bibSidebar');
    var toggle = document.getElementById('bibMenuToggle');
    var overlay = document.getElementById('bibOverlay');
    if (sidebar && toggle && overlay) {
      function closeSidebar() {
        sidebar.classList.remove('is-open');
        overlay.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      }
      function openSidebar() {
        sidebar.classList.add('is-open');
        overlay.classList.add('is-open');
        toggle.setAttribute('aria-expanded', 'true');
      }
      toggle.addEventListener('click', function () {
        if (sidebar.classList.contains('is-open')) closeSidebar();
        else openSidebar();
      });
      overlay.addEventListener('click', closeSidebar);
      sidebar.addEventListener('click', function (e) {
        if (e.target.tagName === 'A') closeSidebar();
      });
      window.addEventListener('resize', function () {
        if (window.innerWidth > 900) closeSidebar();
      });
    }

    var links = Array.from(document.querySelectorAll('.bib-sidebar__list a'));
    var sections = links
      .map(function (a) { return document.querySelector(a.getAttribute('href')); })
      .filter(Boolean);
    if (links.length === 0 || sections.length === 0) return;

    if (!('IntersectionObserver' in window)) return;

    var current = null;
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          if (entry.target.id === current) return;
          current = entry.target.id;
          links.forEach(function (a) {
            a.classList.toggle('is-active', a.getAttribute('href') === '#' + current);
          });
        });
      },
      { rootMargin: '-15% 0px -70% 0px', threshold: 0 }
    );
    sections.forEach(function (section) { observer.observe(section); });
  }


  /* ===================================================================
     COLORES — click en una muestra copia su hex al portapapeles.
     =================================================================== */
  function initColorCopy() {
    var swatches = Array.from(document.querySelectorAll('.bib-swatch[data-hex]'));
    if (swatches.length === 0) return;

    swatches.forEach(function (swatch) {
      swatch.addEventListener('click', function () {
        var hex = swatch.getAttribute('data-hex');
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(hex).catch(function () {});
        }
        swatch.classList.add('is-copied');
        window.clearTimeout(swatch._bibCopyTimer);
        swatch._bibCopyTimer = window.setTimeout(function () {
          swatch.classList.remove('is-copied');
        }, 1400);
      });
    });
  }


  /* ===================================================================
     NAVEGACIÓN — demo del header embebido: botón para alternar
     `.header--solid` (mismo modificador que usa initHeader() en
     script.js/detalle.js al scrollear la página real).
     =================================================================== */
  function initNavDemo() {
    var demoHeader = document.getElementById('bibNavHeader');
    var solidToggle = document.getElementById('bibNavSolidToggle');
    if (demoHeader && solidToggle) {
      solidToggle.addEventListener('click', function () {
        var isSolid = demoHeader.classList.toggle('header--solid');
        solidToggle.textContent = isSolid
          ? 'Ver variante transparente (.header)'
          : 'Ver variante sólida (.header--solid)';
      });
    }

    // El toggle del propio menú hamburguesa de la demo reutiliza el mismo
    // mecanismo genérico de common.js (misma estructura: .header +
    // #navBurger/#navMenu), instanciado una vez por cada nav embebido en
    // la página (puede haber más de uno).
    Array.from(document.querySelectorAll('[data-bib-nav]')).forEach(function (wrap) {
      var header = wrap.querySelector('.header');
      var burger = wrap.querySelector('.nav__burger');
      var menu = wrap.querySelector('.nav__menu');
      if (!header || !burger || !menu) return;
      burger.addEventListener('click', function () {
        var isOpen = header.classList.toggle('nav--open');
        burger.setAttribute('aria-expanded', String(isOpen));
      });
    });
  }


  /* ===================================================================
     COMPONENTES DE SECCIÓN / CARDS — acordeón "Preguntas" (idéntico al
     de initPreguntas() en script.js/detalle.js: togglea `is-open` y
     anima max-height según el alto real del contenido).
     =================================================================== */
  function initAccordionDemo() {
    var items = Array.from(document.querySelectorAll('.bib-demo .pregunta'));
    if (items.length === 0) return;

    items.forEach(function (item) {
      var header = item.querySelector('.pregunta__header');
      var wrap = item.querySelector('.pregunta__answer-wrap');
      if (!header || !wrap) return;

      header.addEventListener('click', function () {
        var isOpen = item.classList.contains('is-open');
        wrap.style.maxHeight = isOpen ? '0px' : wrap.scrollHeight + 'px';
        item.classList.toggle('is-open', !isOpen);
        header.setAttribute('aria-expanded', String(!isOpen));
      });
    });
  }


  /* ===================================================================
     CARDS — tarjeta "Equipo" (.miembro): mismo toggle que initEquipo()
     en detalle.js, independiente entre cards (no es acordeón).
     =================================================================== */
  function initMiembroDemo() {
    var cards = Array.from(document.querySelectorAll('.bib-demo .miembro'));
    if (cards.length === 0) return;

    cards.forEach(function (card) {
      var btn = card.querySelector('.miembro__btn');
      if (!btn) return;
      btn.addEventListener('click', function () {
        var isOpen = card.classList.toggle('is-open');
        btn.setAttribute('aria-expanded', String(isOpen));
      });
    });
  }


  /* ===================================================================
     ELEMENTOS ANIMADOS — círculos blancos tocables de "Equipamiento":
     mismo toggle que initEquipItems() en detalle.js.
     =================================================================== */
  function initEquipItemsDemo() {
    var items = Array.from(document.querySelectorAll('.bib-demo .equip-item'));
    if (items.length === 0) return;

    items.forEach(function (item) {
      var dot = item.querySelector('.equip-item__dot');
      if (!dot) return;
      dot.addEventListener('click', function () {
        var isOpen = item.classList.toggle('is-open');
        dot.setAttribute('aria-expanded', String(isOpen));
      });
    });
  }


  /* ===================================================================
     ELEMENTOS ANIMADOS — indicadores naranjas del carrusel (Cursos /
     Equipo): en el sitio real solo se ven ≤768px y siguen el scroll;
     acá se fuerzan visibles (ver biblioteca.css) y se ciclan al click
     para mostrar el estado activo (mismo color/escala que
     .cursos__dot.is-active / .equipo__dot.is-active).
     =================================================================== */
  function initDotsDemo() {
    Array.from(document.querySelectorAll('[data-bib-dots]')).forEach(function (wrap) {
      var dots = Array.from(wrap.querySelectorAll('span'));
      if (dots.length === 0) return;
      dots[0].classList.add('is-active');
      dots.forEach(function (dot, i) {
        dot.addEventListener('click', function () {
          dots.forEach(function (d) { d.classList.remove('is-active'); });
          dot.classList.add('is-active');
        });
      });
    });
  }


  /* ===================================================================
     MISCELÁNEA SOBRE IMÁGENES — scramble text de los `[data-scramble]`
     (grid-marker "ALT."/"LAT."): copia 1:1 el algoritmo de
     initScrambleTags() en script.js (mismo alfabeto, misma duración),
     disparado al entrar en viewport.
     =================================================================== */
  function initScrambleDemo() {
    var CHARS = '01[]{}#%&*-=/\\?<>';
    var DURATION = 1800;
    var SCRAMBLE_INTERVAL = 70;

    var tags = Array.from(document.querySelectorAll('.bib-demo [data-scramble]'));
    if (tags.length === 0) return;

    function randomChar() { return CHARS[Math.floor(Math.random() * CHARS.length)]; }

    var finals = new WeakMap();
    var tokens = new WeakMap();

    tags.forEach(function (el) {
      finals.set(el, el.textContent);
      el.style.minWidth = el.getBoundingClientRect().width + 'px';
    });

    function setScrambled(el) {
      var final = finals.get(el);
      el.textContent = Array.from({ length: final.length }, function (_, i) {
        return final[i] === ' ' ? ' ' : randomChar();
      }).join('');
    }

    function scramble(el) {
      var final = finals.get(el);
      var len = final.length;
      var myToken = (tokens.get(el) || 0) + 1;
      tokens.set(el, myToken);

      var start = null;
      var lastScramble = 0;

      function step(ts) {
        if (tokens.get(el) !== myToken) return;
        if (start === null) start = ts;
        var elapsed = ts - start;
        var progress = Math.min(elapsed / DURATION, 1);

        if (elapsed - lastScramble >= SCRAMBLE_INTERVAL) {
          lastScramble = elapsed;
          var revealCount = Math.floor(progress * len);
          el.textContent = Array.from({ length: len }, function (_, i) {
            if (i < revealCount) return final[i];
            return final[i] === ' ' ? ' ' : randomChar();
          }).join('');
        }

        if (progress < 1) window.requestAnimationFrame(step);
        else el.textContent = final;
      }

      setScrambled(el);
      window.requestAnimationFrame(step);
    }

    if (!('IntersectionObserver' in window) ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      tags.forEach(function (el) { el.textContent = finals.get(el); });
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) scramble(entry.target);
        });
      },
      { threshold: 0.6 }
    );
    tags.forEach(function (el) { observer.observe(el); });
  }


  function init() {
    initShell();
    initColorCopy();
    initNavDemo();
    initAccordionDemo();
    initMiembroDemo();
    initEquipItemsDemo();
    initDotsDemo();
    initScrambleDemo();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
