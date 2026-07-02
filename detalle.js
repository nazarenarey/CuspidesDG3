/* =====================================================================
   CÚSPIDES — Página de detalle · Interacciones (vanilla JS)
   ---------------------------------------------------------------------
   El toggle del menú hamburguesa mobile vive en common.js (idéntico en
   ambas páginas). initHeader es similar al de la Home pero con un umbral
   fijo propio de esta página (ver comentario más abajo).
   ===================================================================== */

(function () {
  'use strict';

  /* Flag global calculado una sola vez (no en cada handler), mismo
     criterio que la Home: respeta prefers-reduced-motion para atenuar
     animaciones de reveal (Cronograma no las usa, Equipo/CTA final sí). */
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ===================================================================
     HEADER — pasa a "sólida" apenas arranca el scroll.
     (En la Home el umbral es "al salir del hero" porque el título/CTA
     tienen parallax a 0.5x y tardan en llegar a la altura del header. En
     esta página el contenido del hero no tiene parallax -viaja 1:1 con el
     scroll-, así que con ese mismo umbral el botón "Conocé más" pasa por
     debajo del header ANTES de que se vuelva sólido y queda pisando el
     menú. Un umbral bajo y fijo evita el solape sin depender de dónde
     esté posicionado el contenido del hero.)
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
     INIT
     =================================================================== */
  function init() {
    initHeader();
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
