/* =====================================================================
   CÚSPIDES — Comportamiento compartido (Home + Detalle)
   ---------------------------------------------------------------------
   Toggle del menú hamburguesa mobile (≤768px). Idéntico en ambas páginas
   (mismo markup: .header / #navBurger / #navMenu), así que vive en un
   solo lugar para no desincronizarse a futuro.
   ===================================================================== */

(function () {
  'use strict';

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

  function init() {
    initMobileMenu();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
