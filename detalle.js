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
     CRONOGRAMA — cards apilables con scroll (GSAP + ScrollTrigger).
     Reemplaza al acordeón anterior. Mecanismo: toda la sección (header
     + stack) queda pineada mientras dura el scroll; las cards 02/03/04
     arrancan ocultas debajo del contenedor (translateY, clippeadas por
     el overflow:hidden de .crono__stack) y se trasladan una por vez
     hasta tapar el cuerpo de la card anterior, dejando visible solo su
     franja superior (el número) — ninguna card cambia de tamaño ni de
     posición una vez terminada su propia animación, solo se superponen.
     Un solo ScrollTrigger (pin+scrub) sobre `.crono`; 3 tramos
     idénticos y secuenciales (uno por card) vía labels de timeline,
     nunca dos animando a la vez (GSAP encadena los `.to()` uno después
     del otro por default).
     Sin GSAP/ScrollTrigger cargado o con prefers-reduced-motion: cae al
     fallback estático (.crono__stack--static, ver CSS) — las 4 cards se
     muestran apiladas en flujo normal, sin animación.
     =================================================================== */
  function initCronograma() {
    const section = document.querySelector('.crono');
    const stack = document.querySelector('[data-crono-stack]');
    if (!section || !stack) return;

    const cards = Array.from(stack.querySelectorAll('[data-crono-card]'));
    if (cards.length === 0) return;

    const hasGsap = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';

    if (reduceMotion || !hasGsap) {
      stack.classList.add('crono__stack--static');
      cards.forEach(function (card) { card.removeAttribute('aria-hidden'); });
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    // Anima una sola card hacia su posición final de reposo dentro del
    // stack (helper reutilizado por card, en vez de repetir el mismo
    // .to() 3 veces).
    function animateCardIn(tl, card, restY, label) {
      tl.addLabel(label).to(card, { y: restY, duration: 1, ease: 'none' }, label);
    }

    let currentTl = null;

    function build() {
      // Limpia la timeline/ScrollTrigger anterior antes de reconstruir
      // -si no, un resize dejaría dos instancias escuchando el scroll
      // a la vez-.
      if (currentTl) {
        if (currentTl.scrollTrigger) currentTl.scrollTrigger.kill();
        currentTl.kill();
      }

      // Mide el DOM real en vez de hardcodear una proporción "número +
      // padding": así se adapta solo a cualquier breakpoint sin
      // duplicar lógica entre desktop y mobile.
      const firstCard = cards[0];
      const number = firstCard.querySelector('.crono-card__number');
      const cardRect = firstCard.getBoundingClientRect();
      const numberRect = number.getBoundingClientRect();
      const headerStrip = numberRect.bottom - cardRect.top;
      const cardHeight = Math.max(...cards.map(card => card.offsetHeight));
      const stackHeight = headerStrip * (cards.length - 1) + cardHeight;

      stack.style.height = stackHeight + 'px';

      cards.forEach(function (card, i) {
        if (i === 0) {
          gsap.set(card, { y: 0, zIndex: 1 });
        } else {
          // Arranca fuera de vista (por debajo del contenedor) y con
          // z-index mayor a la card anterior, para que al deslizarse
          // hacia arriba la tape.
          gsap.set(card, { y: stackHeight + 2, zIndex: i + 1 });
        }
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: '+=' + (window.innerHeight * 4),
          scrub: true,
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: function (self) {
            cards.forEach(function (card, i) {
              if (i === 0) return;
              const cardStart = (i - 1) / (cards.length - 1);
              if (self.progress >= cardStart) card.removeAttribute('aria-hidden');
              else card.setAttribute('aria-hidden', 'true');
            });
          }
        }
      });

      cards.forEach(function (card, i) {
        if (i === 0) return; // la card 01 ya arranca visible, sin animación propia
        animateCardIn(tl, card, headerStrip * i, 'card' + (i + 1));
      });

      currentTl = tl;
    }

    build();

    // Recalcula posiciones/medidas si cambia el ancho (ScrollTrigger no
    // sabe por sí solo que el tamaño fijo de las cards cambió).
    let resizeTimer = null;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        build();
        ScrollTrigger.refresh();
      }, 200);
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
     EQUIPO — puntitos indicadores del carrusel mobile (ver .equipo__dots
     en detalle.html/detalle.css). Esta página no tiene un componente de
     carrusel propio (no hay "Cursos" acá) — replica el mismo mecanismo
     genérico que usa initCursosDots() en la Home (script.js): un <span
     class="equipo__dot"> generado por cada .miembro real, togglea
     .is-active según la card más centrada del viewport visible del
     carrusel a medida que se scrollea, throttleado con
     requestAnimationFrame. Solo tiene efecto en mobile (el carrusel con
     scroll-snap solo existe ahí, ≤768px, mismo breakpoint que el resto
     de esta página); usa su propia MediaQueryList para no quedar
     "pegado" a un modo si el viewport cruza el breakpoint en vivo.
     =================================================================== */
  function initEquipoDots() {
    const grid = document.querySelector('.equipo__grid');
    const dotsWrap = document.getElementById('equipoDots');
    const cards = Array.from(document.querySelectorAll('.equipo__grid .miembro'));
    if (!grid || !dotsWrap || cards.length === 0) return;

    // Un punto por card real — el <div> arranca vacío en el HTML a propósito.
    dotsWrap.innerHTML = '';
    const dots = cards.map(function () {
      const dot = document.createElement('span');
      dot.className = 'equipo__dot';
      dotsWrap.appendChild(dot);
      return dot;
    });

    const mqMobile = window.matchMedia('(max-width: 768px)');
    let ticking = false;
    let activeIndex = -1;

    function setActive(index) {
      if (index === activeIndex) return;
      if (dots[activeIndex]) dots[activeIndex].classList.remove('is-active');
      if (dots[index]) dots[index].classList.add('is-active');
      activeIndex = index;
    }

    function update() {
      ticking = false;
      if (!mqMobile.matches) return;

      // Card más centrada respecto del centro del VIEWPORT VISIBLE del
      // carrusel (no del documento completo).
      const gridRect = grid.getBoundingClientRect();
      const gridCenter = gridRect.left + gridRect.width / 2;

      let closestIndex = 0;
      let closestDistance = Infinity;
      cards.forEach(function (card, i) {
        const rect = card.getBoundingClientRect();
        const cardCenter = rect.left + rect.width / 2;
        const distance = Math.abs(cardCenter - gridCenter);
        if (distance < closestDistance) {
          closestDistance = distance;
          closestIndex = i;
        }
      });
      setActive(closestIndex);
    }

    function onScroll() {
      if (!ticking) {
        window.requestAnimationFrame(update);
        ticking = true;
      }
    }

    grid.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', update);
    update(); // estado inicial: primera card activa al cargar (scrollLeft:0)
  }


  /* ===================================================================
     TESTIMONIOS — carrusel de 2 columnas con reveal de texto por línea.
     Imagen: corte seco (solo se reasigna `src`, sin transición CSS).
     Testimonio/nombre: se reconstruyen línea por línea -el salto de
     línea real depende del ancho renderizado (responsive), así que no
     se puede hardcodear "línea 1 / línea 2..." en el HTML; se mide en
     el DOM (agrupando palabras por su `offsetTop`) y se re-arma con un
     wrapper `overflow:hidden` (`.testimonios__line`) + un span que se
     traslada (`.testimonios__line-inner`), escalonado por línea vía
     `transition-delay`. El nombre arranca con un delay extra fijo
     respecto al testimonio (entra "justo después", no simultáneo).
     Flechas: mismo `.exp__arrow` del Home, con el mismo patrón de
     "ignorar clicks mientras anima" que ya usa `initExperiencias()`
     (script.js) — acá el lock dura lo que tarda en terminar la línea
     más lenta (última línea del testimonio o del nombre, lo que sea
     más largo), no un valor fijo arbitrario.
     =================================================================== */
  function initTestimonios() {
    const img = document.getElementById('testimoniosImg');
    const quoteEl = document.getElementById('testimoniosQuote');
    const authorEl = document.getElementById('testimoniosAuthor');
    const prevBtn = document.getElementById('testimoniosPrev');
    const nextBtn = document.getElementById('testimoniosNext');
    if (!img || !quoteEl || !authorEl || !prevBtn || !nextBtn) return;

    const CLOSING_QUOTE = '”'; // ” — único carácter en Cabinet Grotesk
    const STAGGER_MS = 80;
    const DURATION_MS = 600;         // debe coincidir con .testimonios__line-inner en detalle.css
    const AUTHOR_EXTRA_DELAY_MS = 150;

    const TESTIMONIOS = [
      {
        img: 'assets/testimonio1.png',
        alt: 'Testimonio de Federica Larrea',
        quote: 'Más que aprender a llegar a la cumbre, aprendí a evaluar cuándo avanzar, cuándo no y cómo tomar las mejores decisiones en la montaña.' + CLOSING_QUOTE,
        author: 'Federica Larrea, 42 años'
      },
      {
        img: 'assets/testimonio2.png',
        alt: 'Testimonio de Agustín Gomez',
        quote: 'La combinación entre teoría y práctica hizo que cada concepto tuviera una aplicación real. Sentí una evolución constante durante todo el programa.' + CLOSING_QUOTE,
        author: 'Agustín Gomez, 36 años'
      },
      {
        img: 'assets/testimonio3.png',
        alt: 'Testimonio de Carlos Maldonado',
        quote: 'No solo adquirí conocimientos técnicos; aprendí que saber trabajar y gestionar con el otro es de lo más importante estando en la montaña.' + CLOSING_QUOTE,
        author: 'Carlos Maldonado, 51 años'
      },
      {
        img: 'assets/testimonio4.png',
        alt: 'Testimonio de Cecilia Condori',
        quote: 'La calidad humana y profesional del equipo hizo que cada práctica se desarrollara con confianza y un nivel técnico muy alto.' + CLOSING_QUOTE,
        author: 'Cecilia Condori, 48 años'
      }
    ];
    const N = TESTIMONIOS.length;

    let index = 0;
    let animating = false;

    // Divide "text" en palabras, las deja caer en flujo normal dentro
    // de "container" (mismas fuente/ancho que el resultado final) para
    // que el navegador las reparta en líneas reales, agrupa esos spans
    // por su offsetTop (misma línea = mismo offsetTop) y reconstruye el
    // contenido como una lista de líneas clippeadas. Si
    // "withClosingQuote" es true, el último carácter (CLOSING_QUOTE) se
    // envuelve aparte con la fuente Cabinet Grotesk.
    function buildLines(container, text, withClosingQuote) {
      container.textContent = '';
      const words = text.split(' ');

      const wordEls = words.map(function (word, i) {
        const span = document.createElement('span');
        if (withClosingQuote && i === words.length - 1 && word.slice(-1) === CLOSING_QUOTE) {
          span.appendChild(document.createTextNode(word.slice(0, -1)));
          const q = document.createElement('span');
          q.className = 'testimonios__quote-close';
          q.textContent = CLOSING_QUOTE;
          span.appendChild(q);
        } else {
          span.textContent = word;
        }
        container.appendChild(span);
        if (i < words.length - 1) container.appendChild(document.createTextNode(' '));
        return span;
      });

      const lines = [];
      let currentTop = null;
      wordEls.forEach(function (span) {
        const top = span.offsetTop;
        if (currentTop === null || Math.abs(top - currentTop) > 1) {
          lines.push([]);
          currentTop = top;
        }
        lines[lines.length - 1].push(span);
      });

      container.textContent = '';
      return lines.map(function (lineWords) {
        const clip = document.createElement('span');
        clip.className = 'testimonios__line';
        const inner = document.createElement('span');
        inner.className = 'testimonios__line-inner';
        lineWords.forEach(function (span, i) {
          inner.appendChild(span);
          if (i < lineWords.length - 1) inner.appendChild(document.createTextNode(' '));
        });
        clip.appendChild(inner);
        container.appendChild(clip);
        return inner;
      });
    }

    function revealLines(lineInners, baseDelayMs) {
      lineInners.forEach(function (inner, i) {
        inner.style.transitionDelay = (baseDelayMs + i * STAGGER_MS) + 'ms';
      });
      // Fuerza reflow para que el navegador registre el estado inicial
      // (sin revelar) antes de agregar la clase que dispara la
      // transición -si no, no hay transición que animar, salta directo
      // al estado final-.
      if (lineInners[0]) void lineInners[0].offsetHeight;
      window.requestAnimationFrame(function () {
        lineInners.forEach(function (inner) { inner.classList.add('is-revealed'); });
      });
    }

    function setButtonsDisabled(disabled) {
      prevBtn.disabled = disabled;
      nextBtn.disabled = disabled;
    }

    function setStatic(item) {
      quoteEl.textContent = '';
      quoteEl.appendChild(document.createTextNode(item.quote.slice(0, -1)));
      const close = document.createElement('span');
      close.className = 'testimonios__quote-close';
      close.textContent = CLOSING_QUOTE;
      quoteEl.appendChild(close);
      authorEl.textContent = item.author;
    }

    function render(animated) {
      const item = TESTIMONIOS[index];

      // Imagen: corte seco -solo se reasigna src/alt, sin transición-.
      img.src = item.img;
      img.alt = item.alt;

      if (!animated || reduceMotion) {
        setStatic(item);
        return;
      }

      const quoteLines = buildLines(quoteEl, item.quote, true);
      const authorLines = buildLines(authorEl, item.author, false);

      revealLines(quoteLines, 0);
      revealLines(authorLines, AUTHOR_EXTRA_DELAY_MS);

      const quoteTotal = (quoteLines.length - 1) * STAGGER_MS + DURATION_MS;
      const authorTotal = AUTHOR_EXTRA_DELAY_MS + (authorLines.length - 1) * STAGGER_MS + DURATION_MS;
      const totalMs = Math.max(quoteTotal, authorTotal);

      animating = true;
      setButtonsDisabled(true);
      window.setTimeout(function () {
        animating = false;
        setButtonsDisabled(false);
      }, totalMs + 50); // +50ms de margen sobre la duración calculada
    }

    function go(dir) {
      if (animating) return; // ignora clicks repetidos durante la transición
      index = (index + dir + N) % N;
      render(true);
    }

    prevBtn.addEventListener('click', function () { go(-1); });
    nextBtn.addEventListener('click', function () { go(1); });

    render(false); // estado inicial (carga de página): sin animación
  }


  /* ===================================================================
     PREGUNTAS — acordeón (varias preguntas pueden estar abiertas a la
     vez, sin exclusión mutua). Réplica exacta de initPreguntas() de la
     Home (script.js) — mismo mecanismo de max-height animado, mismo
     recálculo en resize para respuestas abiertas cuyo texto reacomoda
     de línea. El layout de 2 columnas de la sección es nuevo de esta
     página, pero el COMPONENTE del acordeón (.pregunta/...) y su JS no
     se reinterpretaron.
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


  /* Espera a que el preloader termine, SIN tocar preloader.js: ese
     script no expone ningún evento propio, así que se observa el efecto
     colateral que ya produce -unlockPage() saca ".is-loading" de <body>
     recién en el onComplete de la animación de salida (ver
     preloader.js/CLAUDE.md)-, el mismo instante en que cualquier otra
     animación "post-preload" del hero debería arrancar. Si la clase ya
     no está (preloader ausente, ya terminó, o corrida sin preloader.js),
     ejecuta enseguida en vez de esperar un evento que nunca llegaría. */
  function whenPreloaderDone(callback) {
    if (!document.body.classList.contains('is-loading')) {
      callback();
      return;
    }
    const mo = new MutationObserver(function () {
      if (!document.body.classList.contains('is-loading')) {
        mo.disconnect();
        callback();
      }
    });
    mo.observe(document.body, { attributes: true, attributeFilter: ['class'] });
  }

  /* ===================================================================
     HERO — SCRAMBLE TEXT de la etiqueta "[ ALT. 6981M ]".
     Al entrar en viewport (IntersectionObserver, mismo patrón que
     initFrase/initCtaFinal de la Home), el texto final se revela
     caracter por caracter de izquierda a derecha, mientras el resto
     todavía no revelado cicla por caracteres al azar (efecto typewriter
     "glitcheado"). Los espacios nunca se sortean (si no, el texto
     "tiembla" de ancho innecesariamente).
     El hero (con la etiqueta) ya está 100% visible desde el primer frame
     -threshold:0.6 se cumple de inmediato-, así que sin esperar al
     preloader el scramble arrancaba y terminaba (dura 600ms) mientras
     todavía estaba tapado por él (mínimo 1000ms visible), y el usuario
     solo veía el texto ya resuelto al revelarse la página. Por eso el
     IntersectionObserver recién se arma dentro de whenPreloaderDone().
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

    whenPreloaderDone(function () {
      const io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            scramble(entry.target);
            io.unobserve(entry.target); // una sola vez
          }
        });
      }, { threshold: 0.6 });

      tags.forEach(function (el) { io.observe(el); });
    });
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
    initEquipoDots();
    initTestimonios();
    initPreguntas();
    initCtaFinal();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
