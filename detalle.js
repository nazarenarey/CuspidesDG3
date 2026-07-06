/* =====================================================================
   CÚSPIDES — Página de detalle · Interacciones (vanilla JS)
   ---------------------------------------------------------------------
   El toggle del menú hamburguesa mobile vive en common.js (idéntico en
   ambas páginas). initHeader es similar al de la Home pero con un umbral
   fijo propio de esta página (ver comentario más abajo).
   ===================================================================== */

(function () {
  'use strict';

  /* Flags globales calculados una sola vez (no en cada handler), mismo
     criterio que la Home: respeta prefers-reduced-motion para atenuar
     animaciones de reveal (Cronograma no las usa, Equipo/CTA final sí),
     y desactiva el parallax pesado en mobile (≤768px, mismo breakpoint
     que usa el hero para pasar a layout apilado). */
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isMobile = window.matchMedia('(max-width: 768px)').matches;

  /* ===================================================================
     HEADER — pasa a "sólida" apenas arranca el scroll.
     (En la Home el umbral es "al salir del hero" porque el título tiene
     parallax a 0.5x y tarda en llegar a la altura del header. En esta
     página el CONTENIDO del hero no tiene parallax -viaja 1:1 con el
     scroll-, solo la capa del escalador; con ese mismo umbral el botón
     "Reservar mi lugar" pasa por debajo del header ANTES de que se
     vuelva sólido y queda pisando el menú. Un umbral bajo y fijo evita
     el solape sin depender de dónde esté posicionado el contenido.)
     =================================================================== */
  function initHeader() {
    const header = document.querySelector('.header');
    const hero = document.querySelector('.hero');
    if (!header || !hero) return;

    const threshold = 10;
    let ticking = false;

    function update() {
      header.classList.toggle('header--solid', window.scrollY > threshold);
      ticking = false;
    }

    function onScroll() {
      if (!ticking) {
        window.requestAnimationFrame(update);
        ticking = true;
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', update);
    update();
  }


  /* ===================================================================
     CRONOGRAMA — acordeón (mismo comportamiento que .pregunta de la
     Home: varios ítems pueden quedar abiertos a la vez, sin exclusión
     mutua; la flecha rota 180° vía CSS con la clase .is-open).
     =================================================================== */
  function initCronograma() {
    const items = Array.from(document.querySelectorAll('.crono-item'));
    if (items.length === 0) return;

    items.forEach(function (item) {
      const header = item.querySelector('.crono-item__header');
      const wrap = item.querySelector('.crono-item__answer-wrap');
      if (!header || !wrap) return;

      header.addEventListener('click', function () {
        const isOpen = item.classList.contains('is-open');
        if (isOpen) {
          wrap.style.maxHeight = '0px';
        } else {
          wrap.style.maxHeight = wrap.scrollHeight + 'px';
        }
        item.classList.toggle('is-open', !isOpen);
        header.setAttribute('aria-expanded', String(!isOpen));
      });
    });

    // Recalcula el alto de las respuestas abiertas si cambia el ancho
    // (el texto puede reacomodarse en más/menos líneas).
    window.addEventListener('resize', function () {
      items.forEach(function (item) {
        if (!item.classList.contains('is-open')) return;
        const wrap = item.querySelector('.crono-item__answer-wrap');
        if (wrap) wrap.style.maxHeight = wrap.scrollHeight + 'px';
      });
    });
  }


  /* ===================================================================
     EQUIPAMIENTO — punto interactivo por ítem (independiente entre sí:
     cada click togglea únicamente su propia etiqueta, sin cerrar las
     demás; pueden quedar una, varias o todas abiertas a la vez).
     =================================================================== */
  function initEquipamiento() {
    const items = Array.from(document.querySelectorAll('.equip-item'));
    if (items.length === 0) return;

    items.forEach(function (item) {
      const dot = item.querySelector('.equip-item__dot');
      if (!dot) return;

      dot.addEventListener('click', function () {
        const isOpen = item.classList.toggle('is-open');
        dot.setAttribute('aria-expanded', String(isOpen));
      });
    });
  }


  /* ===================================================================
     EQUIPO — botón +/− por card (mismo comportamiento que .miembro de
     la Home: independiente entre cards, NO es acordeón — pueden quedar
     una, varias o todas abiertas a la vez).
     =================================================================== */
  function initEquipo() {
    const cards = Array.from(document.querySelectorAll('.miembro'));
    if (cards.length === 0) return;

    cards.forEach(function (card) {
      const btn = card.querySelector('.miembro__btn');
      if (!btn) return;

      btn.addEventListener('click', function () {
        const isOpen = card.classList.toggle('is-open');
        btn.setAttribute('aria-expanded', String(isOpen));
      });
    });
  }


  /* ===================================================================
     CTA FINAL — reveal sutil (opacidad + translateY) al entrar en
     viewport, mismo patrón que .cta-final de la Home.
     =================================================================== */
  function initCtaFinal() {
    const section = document.querySelector('.cta-final');
    if (!section) return;

    if (reduceMotion) {
      section.classList.add('is-in');
      return;
    }

    function reveal() {
      if (section.classList.contains('is-in')) return;
      section.classList.add('is-in');
      window.removeEventListener('scroll', check);
    }

    function check() {
      const rect = section.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.75 && rect.bottom > 0) reveal();
    }

    window.addEventListener('scroll', check, { passive: true });
    check(); // por si ya está visible al cargar

    // Red de seguridad: nunca queda oculto si el scroll no llega a dispararse.
    setTimeout(reveal, 4000);
  }


  /* Nota: el toggle del menú hamburguesa mobile (initMobileMenu) vive en
     common.js — es idéntico en ambas páginas. */


  /* ===================================================================
     HERO — PARALLAX de la capa del escalador (capa 3).
     Mismo patrón que initParallax de la Home: transform vía
     requestAnimationFrame, throttleado con un flag "ticking" para no
     encolar más de un frame pendiente. Acá hay una sola capa (no dos),
     con una velocidad más lenta que el scroll (data-parallax="0.15"),
     así se mueve mucho más sutil que en el home (ahí la capa frontal va
     a 0.5x) porque el escalador es un elemento de detalle, no el
     protagonista central de la composición.
     =================================================================== */
  function initParallax() {
    if (isMobile) return; // en mobile la capa queda fija, sin parallax

    const hero = document.querySelector('.hero');
    const layer = document.querySelector('.hero__climber');
    if (!hero || !layer) return;

    const speed = parseFloat(layer.dataset.parallax) || 0;
    let ticking = false;

    function update() {
      const scrollY = window.scrollY;
      const heroBottom = hero.offsetTop + hero.offsetHeight;

      // Solo animamos mientras el hero está (parcialmente) en pantalla,
      // igual que initParallax de la Home.
      if (scrollY < heroBottom) {
        layer.style.transform = 'translate3d(0,' + (scrollY * speed) + 'px,0)';
      }
      ticking = false;
    }

    function onScroll() {
      if (!ticking) {
        window.requestAnimationFrame(update);
        ticking = true;
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    update();
  }


  /* ===================================================================
     HERO — SCRAMBLE TEXT de la etiqueta "[ ALT. 6981M ]".
     Al entrar en viewport (IntersectionObserver, mismo patrón que
     initFrase/initCtaFinal de la Home), el texto final se revela
     caracter por caracter de izquierda a derecha, mientras el resto
     todavía no revelado cicla por caracteres al azar (efecto typewriter
     "glitcheado"). Los espacios nunca se sortean (si no, el texto
     "tiembla" de ancho innecesariamente).
     =================================================================== */
  function initScrambleTags() {
    const CHARS = '01[]{}#%&*-=/\\?<>';
    const DURATION = 600; // ms

    const tags = Array.from(document.querySelectorAll('[data-scramble]'));
    if (tags.length === 0) return;

    function scramble(el) {
      const final = el.textContent;
      let start = null;

      function step(ts) {
        if (start === null) start = ts;
        const progress = Math.min((ts - start) / DURATION, 1);
        const revealCount = Math.floor(progress * final.length);

        let out = '';
        for (let i = 0; i < final.length; i++) {
          if (i < revealCount || final[i] === ' ') {
            out += final[i];
          } else {
            out += CHARS[Math.floor(Math.random() * CHARS.length)];
          }
        }
        el.textContent = out;

        if (progress < 1) {
          window.requestAnimationFrame(step);
        } else {
          el.textContent = final; // valor final exacto, sin residuo de scramble
        }
      }

      window.requestAnimationFrame(step);
    }

    // Sin movimiento o sin IntersectionObserver: mostrar el texto final directo.
    if (reduceMotion || !('IntersectionObserver' in window)) return;

    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          scramble(entry.target);
          io.unobserve(entry.target); // una sola vez
        }
      });
    }, { threshold: 0.6 });

    tags.forEach(function (el) { io.observe(el); });
  }


  /* ===================================================================
     INIT
     =================================================================== */
  function init() {
    initHeader();
    initParallax();
    initScrambleTags();
    initCronograma();
    initEquipamiento();
    initEquipo();
    initCtaFinal();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
