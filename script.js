/* =====================================================================
   CÚSPIDES — Interacciones (vanilla JS)
   ---------------------------------------------------------------------
   1) Parallax del hero (dos capas) throttleado con requestAnimationFrame.
   2) Nosotros: reveal de color palabra por palabra mientras la sección
      queda fija (pinned/sticky).
   3) Preparación: scroll-jacking horizontal (las cards se desplazan en
      X según el avance del scroll vertical; la card 5 termina centrada).
   Todos los listeners de scroll van throttleados con rAF.
   ===================================================================== */

(function () {
  'use strict';

  // ¿Mobile? -> desactivamos los efectos pesados (los maneja el CSS)
  const isMobile = window.matchMedia('(max-width: 720px)').matches;
  // El hero tiene su propio breakpoint mobile (≤768px, ver styles.css)
  const isHeroMobile = window.matchMedia('(max-width: 768px)').matches;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Helper de clamp numérico
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));


  /* ===================================================================
     1) PARALLAX DEL HERO
     =================================================================== */
  function initParallax() {
    if (isHeroMobile) return; // en mobile el hero va fijo, sin parallax (ver hero__img--*-mobile)

    const layers = Array.from(document.querySelectorAll('.hero [data-parallax]'));
    const hero = document.querySelector('.hero');
    if (!hero || layers.length === 0) return;

    let ticking = false;

    function update() {
      const scrollY = window.scrollY;
      const heroBottom = hero.offsetTop + hero.offsetHeight;

      // Solo animamos mientras el hero está (parcialmente) en pantalla
      if (scrollY < heroBottom) {
        layers.forEach((layer) => {
          const speed = parseFloat(layer.dataset.parallax) || 0;
          const y = scrollY * speed;
          // El botón comparte la MISMA fijación que frentehero (misma
          // velocidad), pero mantiene su centrado horizontal (-50%, -50%).
          if (layer.dataset.center === '1') {
            layer.style.transform = 'translate3d(-50%, calc(-50% + ' + y + 'px), 0)';
          } else {
            // La capa de fondo se mueve más lento; la frontal, más.
            layer.style.transform = 'translate3d(0,' + y + 'px,0)';
          }
        });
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
     2) NOSOTROS — reveal de color palabra por palabra (pinned)
     =================================================================== */
  function initNosotros() {
    const section = document.querySelector('.nosotros');
    const track = document.querySelector('.nosotros__track');
    const words = Array.from(document.querySelectorAll('#nosotrosText .word'));
    if (!section || !track || words.length === 0) return;

    // En mobile el CSS ya deja el texto en su color final
    if (isMobile) return;

    let ticking = false;

    function update() {
      // Progreso (0..1) del scroll dentro del tramo "pinneado"
      const rect = track.getBoundingClientRect();
      const total = track.offsetHeight - window.innerHeight;
      // distancia recorrida desde que el track toca el top
      const scrolled = clamp(-rect.top, 0, total);
      const progress = total > 0 ? scrolled / total : 0;

      // Cantidad de palabras "reveladas" según el avance.
      // Usamos un poco menos del recorrido total para que termine antes
      // de despinear (el texto queda completo con algo de margen).
      const revealCount = Math.round(progress * words.length * 1.15);

      words.forEach((word, i) => {
        if (i < revealCount) {
          // La línea de acento termina en naranja; el resto en oscuro.
          word.style.color = word.classList.contains('word--accent')
            ? getComputedStyle(document.documentElement).getPropertyValue('--color-accent')
            : getComputedStyle(document.documentElement).getPropertyValue('--color-dark');
        } else {
          word.style.color = ''; // vuelve al gris de transición (CSS)
        }
      });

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
     DATOS — animación "scramble" de cada cifra (una sola vez, al entrar
     en viewport). Usa rAF con timestamps (no setInterval): cada dígito
     parpadea con valores aleatorios y se va "fijando" de izquierda a
     derecha a medida que avanza el progreso (easeOutCubic), hasta
     mostrar el valor final exacto.
     =================================================================== */
  function initDatosCountUp() {
    const section = document.querySelector('.datos');
    const nums = Array.from(document.querySelectorAll('.dato__num'));
    if (!section || nums.length === 0) return;

    const DURATION = 1500; // ms
    const SCRAMBLE_INTERVAL = 45; // ms entre refrescos de dígitos aleatorios
    let played = false;

    function randomDigit() {
      return String(Math.floor(Math.random() * 10));
    }

    function animate() {
      if (played) return;
      played = true;

      nums.forEach(function (el) {
        const target = parseInt(el.dataset.target, 10) || 0;
        const suffix = el.dataset.suffix || '';
        const finalDigits = String(target);
        const len = finalDigits.length;

        if (reduceMotion) {
          el.textContent = finalDigits + suffix;
          return;
        }

        const chars = Array.from({ length: len }, randomDigit);
        const start = performance.now();
        let lastScramble = 0;

        function step(now) {
          const progress = clamp((now - start) / DURATION, 0, 1);
          const eased = 1 - Math.pow(1 - progress, 3); // easeOutCubic
          const revealCount = Math.floor(eased * len);

          if (now - lastScramble >= SCRAMBLE_INTERVAL) {
            lastScramble = now;
            for (let i = revealCount; i < len; i++) chars[i] = randomDigit();
          }
          for (let i = 0; i < revealCount; i++) chars[i] = finalDigits[i];

          el.textContent = chars.join('') + suffix;

          if (progress < 1) {
            window.requestAnimationFrame(step);
          } else {
            el.textContent = finalDigits + suffix; // valor final exacto
          }
        }

        window.requestAnimationFrame(step);
      });
    }

    // Reveal por scroll (sin IntersectionObserver, ver .cta-final para el
    // motivo): se chequea directamente en el evento, con red de seguridad.
    function check() {
      const rect = section.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.75 && rect.bottom > 0) {
        animate();
        window.removeEventListener('scroll', check);
      }
    }

    window.addEventListener('scroll', check, { passive: true });
    check();
    setTimeout(animate, 4000);
  }


  /* ===================================================================
     3) PREPARACIÓN — scroll-jacking horizontal
     =================================================================== */
  function initPrep() {
    const track = document.getElementById('prepTrack');
    const cardsEl = document.getElementById('prepCards');
    const cards = Array.from(document.querySelectorAll('#prepCards .card'));
    if (!track || !cardsEl || cards.length === 0) return;

    // En mobile pasa a scroll horizontal manual (CSS); no calculamos nada.
    if (isMobile) return;

    // Conectores animados entre cards (uno por cada transición)
    const CYAN = '#8DAFC3';
    const GRAY = '#D9D9D9';
    const connectors = Array.from(document.querySelectorAll('#prepCards .connector')).map(function (el) {
      return {
        l: el.querySelector('.connector__sq--l'),
        r: el.querySelector('.connector__sq--r'),
        fill: el.querySelector('.connector__fill')
      };
    });
    const segs = cards.length - 1; // tramos = nº de conectores

    let ticking = false;
    let step = 0;          // ancho de bloque + conector
    let totalDistance = 0; // distancia horizontal a recorrer

    // Calcula medidas y la altura artificial del track
    function measure() {
      const first = cards[0];
      const second = cards[1];
      const cardWidth = first.getBoundingClientRect().width;

      // step = distancia entre el inicio de una card y la siguiente
      if (second) {
        step = second.offsetLeft - first.offsetLeft;
      } else {
        step = cardWidth;
      }

      // Distancia total = (ancho_bloque + gap) × (cantidad − 1)
      totalDistance = step * (cards.length - 1);

      // Centramos la PRIMERA card al inicio: padding-left tal que su
      // centro quede en el centro del viewport.
      const padLeft = (window.innerWidth - cardWidth) / 2;
      cardsEl.style.paddingLeft = padLeft + 'px';

      // Altura artificial: 1 viewport (para el pin) + la distancia que
      // necesitamos "consumir" para recorrer todas las cards.
      const trackHeight = window.innerHeight + totalDistance;
      track.style.setProperty('--track-h', trackHeight + 'px');
    }

    function update() {
      const rect = track.getBoundingClientRect();
      const total = track.offsetHeight - window.innerHeight;
      const scrolled = clamp(-rect.top, 0, total);
      const progress = total > 0 ? scrolled / total : 0;

      // Movimiento 1:1: al avanzar, cada card sucesiva queda centrada.
      // En progress=1, la card 5 queda centrada (no pegada al borde).
      const x = -(progress * totalDistance);
      cardsEl.style.transform = 'translate3d(' + x + 'px,0,0)';

      // Conectores: cada uno se llena mientras se pasa de una card a la
      // siguiente (mismo progreso del scroll-jacking).
      for (let c = 0; c < connectors.length; c++) {
        const cn = connectors[c];
        if (!cn.fill) continue;
        const frac = clamp(progress * segs - c, 0, 1);
        cn.fill.style.width = (frac * 100) + '%';
        // Cuadrado de origen: celeste apenas empieza este tramo
        if (cn.l) cn.l.style.backgroundColor = (progress * segs >= c) ? CYAN : GRAY;
        // Cuadrado de destino: celeste al completar el llenado
        if (cn.r) cn.r.style.backgroundColor = (frac >= 1) ? CYAN : GRAY;
      }

      ticking = false;
    }

    function onScroll() {
      if (!ticking) {
        window.requestAnimationFrame(update);
        ticking = true;
      }
    }

    function onResize() {
      measure();
      update();
    }

    // Recalcula cuando las fuentes terminan de cargar (cambian anchos)
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(onResize);
    }

    measure();
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
  }


  /* ===================================================================
     HEADER — transparente sobre el hero, crema sobre el resto
     =================================================================== */
  function initHeader() {
    const header = document.querySelector('.header');
    const hero = document.querySelector('.hero');
    if (!header || !hero) return;

    let ticking = false;

    function update() {
      // Sólida cuando el hero ya casi salió de pantalla bajo la barra
      const threshold = hero.offsetHeight - header.offsetHeight - 10;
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


  /* Nota: el toggle del menú hamburguesa mobile (initMobileMenu) vive en
     common.js — es idéntico en ambas páginas. */


  /* ===================================================================
     EXPERIENCIAS — carrusel manual con flechas (foto central se agranda)
     =================================================================== */
  function initExperiencias() {
    const track = document.getElementById('expTrack');
    const stage = track && track.querySelector('.exp__stage');
    const items = Array.from(document.querySelectorAll('#expStrip .exp__item'));
    if (!track || !stage || items.length === 0) return;

    const N = items.length;                 // 5 fotos en anillo (loop)
    // Posición (px de diseño @1920) del centro de cada slot según |rel|
    const SLOT = [0, 500.6, 804.6];          // centro, ±1, ±2
    // Cuántos vecinos a cada lado quedan visibles: 1 en desktop (3 fotos
    // en total), 0 en mobile (solo la foto activa, según la referencia).
    const VISIBLE_REL = isMobile ? 0 : 1;
    let center = -999;

    // Mide el valor real de --u (no se puede leer el clamp() resuelto):
    // un elemento de prueba con width: calc(1000 * var(--u)).
    const probe = document.createElement('div');
    probe.style.cssText = 'position:absolute;left:-9999px;top:0;height:0;width:calc(1000 * var(--u));';
    let u = 1;
    function measureU() {
      document.body.appendChild(probe);
      u = (probe.getBoundingClientRect().width / 1000) || 1;
      probe.remove();
    }
    measureU();
    // rel ∈ {-2,-1,0,1,2}: distancia circular al centro
    function relOf(i, c) {
      const d = ((i - c) % N + N) % N;
      return d <= 2 ? d : d - N;
    }
    function place(it, rel, u) {
      const x = SLOT[Math.abs(rel)] * (rel < 0 ? -1 : 1) * u;
      it.style.transform = 'translate(-50%, -50%) translateX(' + x + 'px)';
      it.classList.toggle('is-active', rel === 0);
      it.style.zIndex = (rel === 0) ? 5 : (2 - Math.abs(rel));
      // Solo se muestran la activa y (en desktop) sus vecinas inmediatas;
      // el resto del anillo sigue existiendo para el loop, pero invisible.
      const visible = Math.abs(rel) <= VISIBLE_REL;
      it.style.opacity = visible ? '' : '0';
      it.style.pointerEvents = visible ? '' : 'none';
    }
    function setCenter(c) {
      if (c === center) return;
      const old = center;
      center = c;
      items.forEach(function (it, i) {
        const relNew = relOf(i, c);
        const relOld = (old <= -999) ? relNew : relOf(i, old);
        // La foto que "da la vuelta" (de un extremo al otro) salta sin
        // transición, para que no cruce la pantalla. La visibilidad final
        // la decide place() (oculta si sigue fuera del rango visible).
        if (Math.abs(relNew - relOld) > 1) {
          it.style.transition = 'none';
          it.style.opacity = '0';
          place(it, relNew, u);
          void it.offsetWidth;             // reflow
          it.style.transition = '';
        } else {
          it.style.transition = '';
          place(it, relNew, u);
        }
      });
    }
    // Reposiciona sin animación (en resize cambia --u)
    function relayout() {
      measureU();
      items.forEach(function (it, i) { it.style.transition = 'none'; place(it, relOf(i, center), u); });
      void stage.offsetWidth;
      items.forEach(function (it) { it.style.transition = ''; });
    }

    // Avance manual por las flechas: el centro recorre el anillo (loop)
    function go(dir) {
      setCenter(((center + dir) % N + N) % N);
    }
    const prevBtn = document.getElementById('expPrev');
    const nextBtn = document.getElementById('expNext');
    if (prevBtn) prevBtn.addEventListener('click', function () { go(-1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { go(1); });

    setCenter(0);                            // estado inicial = Aconcagua centrado
    window.addEventListener('resize', relayout);
  }


  /* ===================================================================
     EQUIPO — pop-up de credenciales (desliza desde abajo de la card)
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
     PREGUNTAS — acordeón (varias preguntas pueden estar abiertas a la vez)
     =================================================================== */
  function initPreguntas() {
    const items = Array.from(document.querySelectorAll('.pregunta'));
    if (items.length === 0) return;

    items.forEach(function (item) {
      const header = item.querySelector('.pregunta__header');
      const wrap = item.querySelector('.pregunta__answer-wrap');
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
        const wrap = item.querySelector('.pregunta__answer-wrap');
        if (wrap) wrap.style.maxHeight = wrap.scrollHeight + 'px';
      });
    });
  }


  /* ===================================================================
     FRASE — aparición sutil de la cita al entrar en viewport
     =================================================================== */
  function initFrase() {
    const section = document.querySelector('.frase');
    if (!section) return;

    // Sin movimiento o sin IntersectionObserver: mostrar directo.
    if (reduceMotion || !('IntersectionObserver' in window)) {
      section.classList.add('is-in');
      return;
    }

    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          section.classList.add('is-in');
          io.unobserve(entry.target);       // una sola vez
        }
      });
    }, { threshold: 0.35 });

    io.observe(section);
  }


  /* ===================================================================
     CTA — fallback de scroll suave hacia "Nosotros"
     =================================================================== */
  function initCta() {
    const cta = document.querySelector('.cta');
    const target = document.getElementById('nosotros');
    if (!cta || !target) return;
    cta.addEventListener('click', function () {
      target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  }


  /* ===================================================================
     CTA FINAL — reveal sutil al entrar en viewport + scroll a "Cursos"
     =================================================================== */
  function initCtaFinal() {
    const section = document.querySelector('.cta-final');
    const btn = document.getElementById('ctaFinalBtn');
    const target = document.getElementById('cursos');
    if (!section) return;

    if (btn && target) {
      btn.addEventListener('click', function () {
        target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
      });
    }

    if (reduceMotion) {
      section.classList.add('is-in');
      return;
    }

    // Reveal por scroll: se chequea directamente en el evento (sin rAF), para
    // no depender de que el navegador programe el frame — el botón es un CTA
    // importante y no debe quedar invisible si el rAF no llega a dispararse.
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

    // Red de seguridad: si por algún motivo nunca se detecta el scroll hasta
    // la sección, igual se revela a los pocos segundos (nunca queda oculta).
    setTimeout(reveal, 4000);
  }


  /* ===================================================================
     INIT
     =================================================================== */
  function init() {
    initParallax();
    initNosotros();
    initDatosCountUp();
    initPrep();
    initExperiencias();
    initEquipo();
    initPreguntas();
    initFrase();
    initHeader();
    initCta();
    initCtaFinal();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
