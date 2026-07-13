# Cúspides — Proyecto unificado (TP WEB UNIFICADO - CUSPIDES)

> Este proyecto unifica dos carpetas que antes vivían por separado:
> **`tpweb prueba2`** (home, `index.html`) y **`pagina detalle cuspides`**
> (página de detalle, ahora `detalle.html`). Debajo se conserva el
> `CLAUDE.md` original de cada proyecto tal cual, como historial —
> los nombres de archivo que mencionan (`styles.css`, `script.js`) ya
> no existen: ver la sección siguiente para la estructura real actual.

## Estructura actual del proyecto unificado

```
index.html      — Home (ex tpweb prueba2/index.html)
detalle.html    — Página de detalle (ex pagina detalle cuspides/index.html)
common.css      — Variables de color/tipografía, reset, Header/Nav y Footer (compartido)
style.css       — Estilos específicos del Home
detalle.css     — Estilos específicos de la página de detalle
common.js       — Toggle del menú hamburguesa mobile (compartido)
preloader.css   — Estilos del preloader (compartido, ver sección "Preloader" más abajo)
preloader.js    — Lógica del preloader (compartido, ver sección "Preloader" más abajo)
script.js       — JS específico del Home
detalle.js      — JS específico de la página de detalle (ex script.js de esa carpeta)
assets/         — Todos los assets de ambas páginas, unificados (sin duplicados)
reference/       — Mockups viejos sin uso en el sitio (instancia1cards.png, instancia2cards.png, referencia.png)
```

**Nota importante — variables que NO se unificaron a propósito:**
- `--u` (unidad de escala): el Home usa piso `0.5px`, detalle usa `0.4px`. Es una divergencia intencional ya documentada abajo (ver 'Arquitectura' en el historial de detalle) — unificarla cambiaría el punto de quiebre responsive de una de las dos páginas.
- `--color-muted`: Home usa `#A19484` (texto de transición de 'Nosotros'), detalle usa `#ABABAB` (texto de respuestas del acordeón 'Cronograma'). Mismo nombre, mismo propósito genérico, pero valores y contexto de uso distintos — cada página define el suyo en su propio archivo CSS.

**Esquema de breakpoints del Home (`index.html`/`style.css`/`common.css`) — reconciliado, reemplaza las notas de breakpoints del historial de abajo:**
Antes había breakpoints sueltos e inconsistentes entre `style.css` (`max-width:720px`, `max-width:1024px`, `min-width:769px and max-width:1024px`) y `common.css` (`max-width:1024px`, `max-width:768px`), que dejaban el rango 721–768px sin ninguna regla mobile/tablet (el sitio "caía" a estilos de escritorio ahí). Se unificó todo el proyecto a **3 niveles únicos**: MOBILE `max-width:768px`, TABLET `min-width:769px and max-width:1024px`, DESKTOP `min-width:1025px` (sin media query, es la base fluida de ambos archivos) — más los `@media(prefers-reduced-motion:reduce)` de siempre, sin tocar.
- **Hero**: ya no usa `fondoheromobile.png`/`frenteheromobile.png` ni las clases `.hero__img--back-mobile`/`--front-mobile` (eliminadas de HTML y CSS) — mobile y tablet reusan las MISMAS imágenes que desktop (`fondohero.png`/`frentehero.png`, ya con `object-fit:cover` de fábrica), dentro del mismo canvas fijo 414×896 escalado con `--hu` que ya existía. Los 2 assets `*mobile.png` siguen en `assets/` sin uso — no se borraron del disco, confirmar si conviene eliminarlos.
- **`:root{--u:1px}` de mobile eliminado**: era la causa raíz del desborde reportado por debajo de 1440px — con `--u` fijado a `1px` (el doble de su piso fluido natural de `0.5px`), cualquier elemento sin override mobile propio que usara `calc(N*var(--u))` (los `.grid-marker`, que no tenían ninguna regla mobile hasta ahora) renderizaba a escala de escritorio dentro de un viewport angosto. `--u` vuelve a su fórmula fluida de `:root` en mobile/tablet (clampeada a su piso `0.5px` en todo ese rango).
- **7 `.grid-marker` no-Hero reposicionados** (Nosotros ×2, Preparación, Frase ×2, Preguntas, Escuela): pasan de sus coordenadas desktop (multiplos grandes de `90*var(--u)`, pensados para 1920px) a **1 celda** (`calc(90*var(--u))`) desde el borde más cercano de su sección, usando `right`/`bottom` en vez de `left`/`top` cuando corresponde (inmune a overflow sin importar el ancho exacto del viewport). Los 2 marcadores del Hero (`--left`/`--right`) quedaron **fuera de este pase a propósito** (el pedido los excluyó explícitamente) — siguen con el pendiente histórico de la nota de abajo.
- **`.grid-texture`/`.frase__grid`**: celda explícita `45px` en mobile / `48px` en tablet (antes dependían de `calc(90*var(--u))` sin override, que con el fix de arriba ya da ~45-48px solo, pero se dejó explícito para no depender de un efecto colateral).
- **Preparación**: el scroll-jacking con JS (`initPrep()`) ahora se desactiva también en TABLET (antes solo en mobile) — chequeo propio `matchMedia('(max-width:1024px)')` en `script.js`, igual patrón que ya usaba `initParallax()`. Tablet pasa a scroll horizontal manual (mismo mecanismo CSS que mobile, cards más anchas).
- **Cursos/Escuela en tablet**: se mantienen las 3 columnas (no se apilan), solo se ajustan paddings/gaps puntuales que quedaban muy apretados con `--u` casi en su piso en ese rango — valores elegidos a criterio razonable, sin mockup de tablet para confirmar contra él (ver pendiente de Hero-tablet más abajo, aplica también acá).
- **`isMobile` en `script.js`**: umbral movido de `720px` a `768px`, alineado al nuevo esquema.

## Preloader — componente compartido (`preloader.css`/`preloader.js`)

Pantalla de carga inicial: fondo `var(--color-dark)`, logo (`assets/logocuspides.svg`, `<img>` externo) + contador `0→100%` (Fustat SemiBold), que al terminar se desliza 100% hacia arriba (`transform`, GSAP) revelando el sitio. Markup mínimo **duplicado a propósito** (pedido explícito) como primer hijo de `<body>` en `index.html`/`detalle.html`, para existir desde el primer render sin flash — la lógica/estilos son 100% compartidos, sin ifs por página: el selector de imágenes críticas del hero de cada página se pasa vía `data-hero-images` en el propio markup (`.hero__img--back, .hero__img--front` en Home; `.hero__bg, .hero__climber` en Detalle), así `preloader.js` no necesita saber en qué página está.

**Carga**: `preloader.css` justo después de `common.css` (antes del CSS propio de cada página); `preloader.js` justo después de los `<script>` de GSAP/ScrollTrigger y antes de `script.js`/`detalle.js` — así puede reusar GSAP para la animación de salida y llamar `ScrollTrigger.refresh()` al terminar, sin depender de si `script.js`/`detalle.js` ya corrieron o no.

**Bloqueo de interacción**: `<body class="is-loading">` **ya viene en el HTML** (no lo agrega JS) — `body.is-loading{overflow:hidden}` en `preloader.css`, así el scroll queda bloqueado desde el primer frame sin ninguna ventana de tiempo sin cubrir. `preloader.js` agrega `inert` a los hijos reales de `<body>` (`header`/`main`/`footer`, calculados dinámicamente excluyendo al propio `#preloader`) apenas se ejecuta.

**Criterio de "página lista"** (`Promise.all`, sin `window.load`): `DOMContentLoaded` + `document.fonts.ready` (cubre Fustat/Bricolage, cargadas por el mismo link de Google Fonts) + `load`/`error` de las imágenes de `data-hero-images` (un listener por imagen, `error` también resuelve para no colgar el preloader por un asset roto). Mínimo `1000ms` visible, máximo `5000ms` (red de seguridad vía `setTimeout` independiente, dispara aunque la promesa nunca resuelva). Al llegar: pausa `150–250ms` (random dentro del rango) y recién ahí la salida.

**Contador**: `gsap.to({pct:0}, {pct:90, duration:3, ease:'power2.out', onUpdate...})` — avance simulado que se frena acercándose a 90%, nunca llega solo a 100. Cuando la carga real converge (y ya pasó el mínimo), se mata ese tween y uno nuevo remata `pct actual → 100` en `.35s`. Sin GSAP (CDN caída), fallback 100% equivalente con `requestAnimationFrame` + el mismo easing cuadrático a mano (mismo patrón `hasGsap` que ya usa `initCronograma()` en `detalle.js`).

**Salida**: `gsap.to(preloader, {yPercent:-100, duration:.9, ease:'power3.inOut'})` — solo `transform`, nunca `top`/`height` (no dispara layout). Con `prefers-reduced-motion`, se reemplaza por un fade (`opacity`, `.4s`). Al `onComplete`: `display:none` en el preloader, se saca `inert` y `.is-loading`, y si `ScrollTrigger` existe se llama `ScrollTrigger.refresh()` (recalcula el panel-transition y cualquier otro trigger existente, que pudo haber quedado con medidas desactualizadas mientras el preloader tapaba la carga).

**Fallback sin JS**: `<noscript>` en el `<head>` de cada página fuerza `.preloader{display:none!important}` y `body.is-loading{overflow:auto!important}` — el sitio queda 100% navegable sin depender de que el JS corra.

**Verificación**: confirmado en el navegador que `inert`/`is-loading`/`aria-hidden` se aplican de inmediato, que `gsap.set(preloader,{yPercent:-100})` resuelve a `translateY` puro (sin tocar layout), y que tras simular el ciclo completo (hide + unlock + `ScrollTrigger.refresh()`) el `ScrollTrigger` del panel-transition sigue existiendo y el documento sigue siendo scrolleable — el entorno de preview de esta sesión tiene el tab sin foco (mismo límite ya documentado en este archivo para `requestAnimationFrame`/transiciones CSS/`IntersectionObserver`), así que el conteo/slide en tiempo real no se pudo observar reproducido de punta a punta; se verificó forzando `gsap.ticker.tick()` a mano y probando cada pieza (tween del contador, tween de salida, `refresh()`) por separado.

## Panel Transition — componente compartido (Preparación→Cursos / Datos→Cronograma)

Efecto scroll-linked (GSAP ScrollTrigger, `scrub:true`) que sube un panel plano del color de la sección siguiente (`--color-dark`, `#27221C`) tapando la sección actual a medida que se scrollea, hasta cubrir el 100% del viewport — sin curvas, sin `clip-path`/mask/SVG, sin fase de reversión (se tomó SOLO la primera mitad del componente de referencia de Framer citado en el pedido — nunca la segunda mitad, la que vuelve a curvarse). Lógica 100% compartida entre Home y Detalle: una sola función `initPanelTransition(sectionSelector, panelSelector, callbacks)` en `common.js` (expuesta en `window` porque `common.js` y `script.js`/`detalle.js` son IIFEs separadas sin scope compartido), llamada desde `initPrepPanelTransition()` (`script.js`, Preparación→Cursos) e `initDatosPanelTransition()` (`detalle.js`, Datos→Cronograma). CSS compartido: `.panel-transition__panel` en `common.css`.

**Mecanismo (SIN pin)**: un solo `ScrollTrigger` con `scrub:true` (SIN `pin`) sobre la sección ACTUAL, `start:'bottom bottom'` (su borde inferior toca el borde inferior del viewport — la sección llena el 100% de la pantalla; para Preparación esto ya es DESPUÉS de que termine su propio scroll-jacking horizontal interno, `initPrep()`, sin conflicto real, verificado) y `end:'bottom top'` (su borde inferior toca el borde SUPERIOR del viewport — el punto en que, en un scroll normal sin ningún efecto, la sección siguiente terminaría de ocupar el 100% del viewport). Entre esos dos anchors hay EXACTAMENTE 1 altura de viewport de scroll REAL, ya existente en el documento (nada insertado) — la sección actual sale y la siguiente entra con el scroll normal de siempre, sin freeze. El panel (`<div>` hermano, `position:fixed;inset:0`) sube en sincronía exacta con ese mismo `self.progress` (yPercent 100→0) — geométricamente su borde superior coincide en todo momento con la costura real entre ambas secciones (verificado: a progress 0.9, `cursosTop` y `panelTop` difieren <1px), así que la sección siguiente queda oculta detrás suyo hasta el instante justo en que ya terminó de ocupar el viewport, sin salto ni desfase posible. Nunca se toca `top`/`height`/`clip-path`, el borde superior es siempre una línea recta.

**Bug real #1 (resuelto en una sesión anterior) — doble transform**: el panel arrancaba en `translateY(200%)` en vez de `100%`. Causa: la regla CSS ocultaba el panel con `transform: translateY(100%)`, y GSAP no puede fusionar un `transform` de stylesheet con su propio control por `yPercent` (los compone como dos `translate()` encadenados en vez de reemplazar uno con otro). Fix: estado oculto por defecto vía `visibility:hidden` (no `transform`) en `common.css`, y `initPanelTransition()` recién pone `visibility:visible` DESPUÉS de `gsap.set(panel,{yPercent:100})`.

**Bug real #2 (resuelto en una sesión anterior) — el panel quedaba tapando el resto de la página para siempre**: al ser `position:fixed`, no se "despega" solo al salir del tramo activo. Fix: `onLeave` (se pasó de largo el tramo scrolleando hacia abajo) pone `visibility:hidden`; `onEnterBack` (scrolleando hacia arriba) la restaura a `visible`.

**Bug real #3 (esta sesión) — "el panel desaparece y reaparece la sección ANTERIOR" en vez de mostrar la siguiente**: la versión anterior usaba `pin:true` con `end:'+=100vh'` (scroll INSERTADO/artificial) sobre `start:'bottom bottom'`. Con `pin:true`, GSAP inserta un spacer de exactamente `end−start` px EXTRA en el documento, sin importar la duración elegida — pero como `'bottom bottom'` ya está en sí mismo a 1 altura de viewport de distancia del punto en que la sección siguiente realmente llega a `top:0`, ese desfase queda matemáticamente FIJO (demostrado algebraicamente: `gap = viewportHeight`, constante, independiente de la duración del pin — no es un problema de "duración mal calibrada", ningún valor de `end` lo arregla mientras haya `pin:true`). Verificado en el navegador ANTES del fix: en `scrollY=end` (panel ya en cobertura 100%, recién oculto por `onLeave`), `cursosTop` y `prepBottom` daban ambos ≈`innerHeight` (720px) — es decir, Preparación seguía ocupando casi toda la pantalla y Cursos recién asomaba por el borde inferior, exactamente el bug reportado. **Fix**: se sacó el `pin` por completo y se ancló `end` a `'bottom top'` (anchor semántico, no un `+=` artificial) — con eso, la sección siguiente sale del scroll NATURAL ya existente (no insertado), así que "el panel termina de cubrir" y "la sección siguiente ocupa el 100% del viewport" son matemáticamente el MISMO scrollY, sin necesidad de scroll adicional ni trucos de z-index. Re-verificado tras el fix: en `scrollY=end`, `cursosTop`/`prepBottom` (o `cronoTop`/`datosBottom`) dan ≈0px (sub-píxel) en ambas páginas, en desktop/tablet/mobile, y con saltos de scroll bruscos (3000px de golpe) sin quedar pegado.

**Efecto colateral bueno del fix**: al no insertar scroll artificial, el pin PROPIO de Cronograma (`initCronograma`, `start:'top top'` sobre `.crono`) ahora arranca EXACTAMENTE donde termina nuestra transición (`ScrollTrigger.getAll()` muestra `datos: [770,1490]` seguido de `cronograma: [1490,3650]`, sin gap) — antes del fix quedaba un hueco de scroll "muerto" entre ambos.

**`onReveal`/`onReset` (tercer parámetro, nuevo)**: callbacks que corren en el MISMO instante que `onLeave`/`onEnterBack` — exactamente cuando el panel termina de cubrir y la sección siguiente ya ocupa el 100% del viewport, ni antes ni con delay — para sincronizar animaciones de entrada del contenido de esa sección con el fin de la transición (ver siguiente bloque). Con `prefers-reduced-motion`/sin GSAP, `onReveal()` se llama una sola vez de inmediato (nunca queda contenido permanentemente oculto). Caso borde cubierto: si la página carga con el scroll YA más allá del tramo (ej. entrada directa con `#cursos`/`#cronograma` en la URL, sin pasar por la transición), `onLeave` nunca dispararía (solo reacciona a CAMBIOS de estado) — se resuelve chequeando `st.progress >= 1` justo después de crear el `ScrollTrigger` y llamando `onReveal()` a mano si hace falta.

**z-index**: `40` (por debajo del header, `100`; por encima de cualquier sección normal, ninguna de las cuales lleva z-index >2 en este proyecto). La sección siguiente no lleva ningún z-index ni tratamiento especial propio.

**GSAP/ScrollTrigger en `index.html`**: se sumaron los mismos `<script>` de CDN que ya usaba `detalle.html` (versión fijada `3.12.5`), entre `common.js` y `script.js`.

### Animaciones de entrada al terminar la transición (reusadas, no inventadas)

Al terminar cada transición (`onReveal`), se agrega la clase `.is-in` a la sección revelada (`.cursos`/`.crono`) y, en Cursos, también directamente a `.cursos__grid` — disparando CSS ya existente en el sitio, con los MISMOS valores, sin inventar timings nuevos:

- **Kicker+título+bajada de Cursos** (`style.css`, nuevo) y **de Cronograma** (`detalle.css`, nuevo): reusan EXACTOS los valores de `.cta-final.is-in` (`opacity 0→1`, `translateY(calc(22*var(--u)))→0`, `transition: opacity .8s ease, transform .8s ease`) — kicker+título comparten el delay "primario" (`.05s`, como `.cta-final__title`), la bajada usa el "secundario" (`.22s`, como `.cta-final .cta`) — mismo mapeo de 2 niveles, solo que acá el primer nivel son 2 elementos en vez de 1. NO existía ningún reveal previo para estos elementos (siempre se mostraban instantáneos).
- **Cards de Cursos**: reusa el mecanismo YA EXISTENTE `.cursos__grid.is-in .curso` (`initCursosReveal()`, sin tocar); `onReveal` simplemente le agrega la clase en el instante exacto, además de lo que ya haga su propio `IntersectionObserver`.
- **Card 01 de Cronograma** (`detalle.css`, nuevo): NO existía ningún fade-in para esta card (confirmado leyendo `initCronograma()` completo — la card 01 solo recibe `gsap.set(card,{y:0})`, sin opacidad). Ante esta ambigüedad se preguntó al usuario; eligió reusar el mecanismo de las cards de Cursos — mismos valores (`opacity 0→1`, `translate 24px→0` -propiedad standalone, no `transform`, para no pisar el `gsap.set` de `initCronograma`-, `1.3s ease`, delay `.15s`, igual que la card destacada de Cursos).

**Decisión de trigger — dedicado, no el `IntersectionObserver` geométrico existente**: medido en el navegador (`getBoundingClientRect` en varios puntos del progreso), el kicker/título de Cursos ya intersecta el viewport al ~30% del recorrido del panel, y `.cursos__grid` cruza el 30% de intersección (el threshold que usa `initCursosReveal()`) alrededor del 65% — bastante antes de que el panel termine de cubrir. Un `IntersectionObserver` geométrico (que no sabe nada de occlusión visual) dispararía la animación mientras todavía es invisible detrás del panel, violando el requisito "no antes, mientras el panel todavía la está cubriendo". Por eso: (1) los 2 reveals NUEVOS (headers de Cursos/Cronograma, card 01 de Cronograma) se disparan EXCLUSIVAMENTE vía `onReveal`/`onReset`, sin `IntersectionObserver` propio; (2) el reveal YA EXISTENTE de las cards de Cursos (`initCursosReveal()`) se deja intacto (sigue funcionando para quien llega por scroll normal desde otro punto del sitio) y `onReveal` simplemente le agrega `.is-in` de nuevo en el instante correcto (no-op si el observer geométrico ya la había agregado antes; autoritativo si no). `onReset` (scrolleando hacia arriba, re-entrando al tramo) saca `.is-in` de todo lo anterior, para que la animación se pueda repetir si se vuelve a bajar.
**Nota de verificación**: el `IntersectionObserver` de `initCursosReveal()` NO disparó ni una sola vez en el entorno de preview de esta sesión (tab sin foco, `document.hidden=true`) — mismo límite ya documentado en este archivo para `requestAnimationFrame`/transiciones CSS, así que el riesgo de disparo prematuro se razonó analíticamente (medición geométrica) en vez de observarse en vivo. Igual, el diseño es robusto a ambos casos (dispare antes o no) porque `onReveal` es explícito y idempotente.
**`getComputedStyle` con `transition` activa devolvía el valor INICIAL (opacity:0) incluso con `.is-in` ya aplicada** — mismo motivo (transiciones pausadas en tab sin foco). Se verificó el valor final REAL forzando `el.style.setProperty('transition','none','important')` antes de leer `getComputedStyle` — con eso, opacity:1/translate:0 en los 8 elementos revisados (Cursos: kicker/título/bajada/card; Cronograma: kicker/título/bajada/card 01).

**`prefers-reduced-motion`**: además del corte directo del panel (ya documentado arriba), se agregaron las MISMAS reglas de "apagado" que ya usa el resto del sitio (`opacity:1; transform:none; transition:none`, o `translate:none` para las cards) para los 8 elementos nuevos, en los `@media (prefers-reduced-motion:reduce)` de `style.css`/`detalle.css`. Verificado con un mock de `matchMedia` contra la función real: `panel.style.display:'none'`, `onReveal()` llamado sincrónicamente, `.is-in` presente de inmediato, CERO `ScrollTrigger` nuevos creados.

**Pendiente/a confirmar**: la duración del scrub (1 altura de viewport) sigue siendo la lectura literal del pedido original, sin mockup/video exacto de referencia. El texto de "Cursos"/"Cronograma" NO tiene su propio `IntersectionObserver` de respaldo para entradas que NO pasen por la transición (ej. un hash-link directo a `#cursos` cargado antes de que el usuario interactúe) — se cubrió el caso "ya scrolleado al cargar" con el chequeo de `progress>=1`, pero un click en el nav mientras ya se está en otra parte de la página SÍ dispara el flujo normal (scroll suave nativo atraviesa el tramo del trigger, dispara `onLeave` como cualquier scroll real) — verificar si aparece algún otro punto de entrada directo no cubierto.

---

## Historial — Home (antes `tpweb prueba2/CLAUDE.md`)

# Cúspides — Landing page (escuela de montañismo, Patagonia)

Sitio estático **vanilla** (sin frameworks ni librerías): `index.html`, `styles.css`, `script.js` + carpeta `assets/`.
Idioma del contenido y de la comunicación: **español (Argentina)**.

## Diseño base y escalado (IMPORTANTE)
- El artboard de referencia es de **1920px de ancho**. A 1920px todo debe coincidir exactamente con las imágenes de referencia (tamaños, cantidad de líneas, distancias).
- Escalado fluido con la unidad CSS **`--u`**: `--u: clamp(0.5px, 0.0520833vw, 1px)` → vale **1px a 1920px** y se reduce proporcional hacia abajo (piso 0.5px).
- **Toda medida en px del diseño se escribe `calc(N * var(--u))`** (ej: `calc(443 * var(--u))`). Para fuentes se usa `clamp(min, Xvw, Npx)` donde `X = N / 19.2` (ej: 80px → `clamp(38px, 4.1667vw, 80px)`).
- En JS, **no se puede leer el valor resuelto de `--u`** (devuelve el string `clamp(...)`). Si se necesita en JS, medirlo con un elemento de prueba `width: calc(1000 * var(--u))` (ver `initExperiencias`).
- Mobile: breakpoint `@media (max-width: 720px)`, ahí `--u: 1px` y se simplifican/desactivan los efectos pesados (parallax, pin, scroll-jacking → scroll manual).

## Paleta (variables en `:root`)
- `--color-bg: #F9F7F5` (crema) · `--color-dark: #27221C` · `--color-accent: #E74F26`
- `--color-muted: #A19484` · `--color-cyan: #8DAFC3` · `--color-gray: #D9D9D9`
- Otros hex usados inline: `#B0CEDF` (kicker Cursos / corchetes Experiencias), `#7B7B7B` (texto/meta/sufijo "ARS" de las cards de Cursos), `#F16843` (hover botón cards). (La línea negra `#000` entre precio y botón de las cards de Cursos se eliminó en el rediseño — ver sección "Cursos" más abajo.)

## Tipografías (Google Fonts, cargan en el `<head>`)
- **Bricolage Grotesque** (400, 500) → `--font-display`. Títulos grandes.
- **Fustat** (400, 500, 600, 700) → `--font-text`. Texto general.
- Si agregás un peso nuevo, sumalo al `<link>` de Google Fonts.

## Assets
- Siempre en minúscula: `assets/nombre.png`.
- Hero: `fondohero.png` (1920×1080, fondo/cielo), `frentehero.png` (1920×1080, montaña + montañista; cabeza del personaje en y≈549). `marca.png` (logo), `flechacta.png` (flecha CTA hover).
- Preparación: `lineacards.png`.
- Cursos: `curso1.png`, `curso2.png`, `curso3.png` (527×790 nativas; en el rediseño de card ya no se muestran a pantalla completa — se recortan a `aspect-ratio:16/9` dentro de `.curso__media`, solo el bloque de imagen de arriba de la card).
- Experiencias: `fotoaconcagua.png`, `fotofitzroy.png`, `fototupungato.png`, `fototorre.png`, `fototronador.png` (267×172).
- `referencia.png` = mockup viejo del hero (1440, desactualizado). Las refs nuevas las pasa el usuario por chat.

## Secciones ya construidas (orden en el DOM)
1. **Hero** (`#inicio`): nav fija (transparente sobre el hero, crema sobre el resto vía clase `.header--solid` por JS). Parallax de **1 sola capa**: solo el fondo (`fondohero.png`, `data-parallax="0.2"`) recede más lento al scrollear. La capa frontal (`frentehero.png`, pico + montañista fusionados en una sola imagen) y el CTA **ya NO llevan `data-parallax`** (antes ambos compartían `0.3` con el fondo) — sin el atributo, `initParallax()` (que solo selecciona `.hero [data-parallax]`) directamente no los toca, así que se mueven 1:1 con el resto del contenido (título/bajada) en vez de tener su propia velocidad; el montañista queda anclado visualmente al texto. Se sacó también `data-center="1"` del botón (quedaba inerte sin `data-parallax`, ya que solo se lee dentro del mismo bloque `forEach` de `layers`). Título 125px / bajada 25px. `.hero__content` `padding-top` bajado de `198px` a `175px` y `.hero__layer--front` con `top:calc(-20*var(--u))` (antes `0`) para acercar la cabeza del montañista al final de la bajada — el hueco que deja ese offset negativo en el borde inferior lo tapa `.hero__layer--back` (que sigue en `inset:0` por debajo). `.hero__fade` subido de `330px` a `420px` de alto, con los stops intermedios adelantados de `42%/74%` a `35%/65%` (neblina más gradual/prolongada). La imagen frontal usa `object-fit:cover height:100%` para llenar el hero sin dejar línea de borde. La sección Nosotros solapa -2px para tapar la costura del recorte.
   - **Marcadores de coordenadas (`.hero__marker--left`/`--right`)**: punto naranja (`--color-accent`, `.hero__marker-dot`) + etiqueta entre corchetes (`.hero__marker-label`, `--font-text` — dato explícito de los prompts, aunque `.prep__label`/`.cursos__kicker` -las referencias visuales pedidas- en realidad usan `--font-display`; discrepancia documentada, no resuelta por cuenta propia). Izquierda = `"[ 32°39′12″S ]"` (texto, luego punto), derecha = `"[ ALT. 6961 M ]"` (punto, luego texto).
     **Arquitectura final: HERMANOS de `.hero__grid`, no hijos** (el patrón dio vueltas: hermanos → hijos → hermanos de nuevo, con motivos distintos cada vez). Nido hijos de `.hero__grid` fue descartado dos veces por dos bugs reales distintos: (1) al mask-radial de `.hero__grid` en su versión más grande, las coordenadas caían 100% transparentes (invisibles); (2) resuelto eso con un mask más chico, apareció un SEGUNDO bug: `.hero__grid` tiene `z-index:2`, así que anidados ahí los marcadores heredaban ESE nivel de apilamiento y quedaban tapados por `.hero__fade` (`z-index:6`) en la franja donde la niebla se vuelve opaca — aun siendo visibles contra el mask, quedaban tapados por la niebla. Solución definitiva: viven como hijos DIRECTOS de `<section class="hero">`, con su propio `z-index:7` (mismo nivel que `.cta`), totalmente exentos del `mask-image` y del `z-index:2` de `.hero__grid`. Sin `data-parallax` en ningún momento del proceso -eso es lo que da el comportamiento "fijo", no el anidamiento-.
     **Grilla de 90px, no 60px**: `.hero__grid` usaba `background-size: calc(60*var(--u))`, distinto de `.grid-texture` (90px, usada en `.nosotros`/`.datos`/`.prep`/`.frase`/`.equipo`) — se unificó a `calc(90*var(--u))` para que la celda sea consistente en todo el sitio. El `mask-image` (definido en % del box, no en función del tamaño de celda) no necesitó reajustarse por este cambio. Posiciones de los marcadores recalculadas para múltiplos de 90 (antes múltiplos de 60): `left:360px` (360/90=4 ✓) / `left:1530px` (1530/90=17 ✓), ambos `top:630px` (630/90=7 ✓), @1920 — mismo nivel de grilla para los dos.
     **Orden dot/texto del marcador derecho**: llevaba `flex-direction:row-reverse`, que invertía visualmente el orden aun con el DOM ya correcto (`dot`, luego `label`) — mostraba el texto primero cuando debía mostrar el punto primero. Se sacó el `row-reverse`; el orden visual ahora sigue al DOM tal cual (izquierda: `row` por defecto con DOM `label,dot` → texto-punto; derecha: `row` con DOM `dot,label` → punto-texto).
     **Scramble (`initScrambleTags()`, script.js, adaptada de la de `detalle.js`)**: llamada desde `init()`, mismo `IntersectionObserver` (threshold `0.6`) y mismo alfabeto `01[]{}#%&*-=/\?<>` con espacios nunca sorteados. Dos ajustes sobre la versión de `detalle.js` (esos textos son más largos y hay que poder leerlos): `DURATION` `600ms→1800ms`; se agregó `SCRAMBLE_INTERVAL` (`70ms`, mismo patrón que `initDatosCountUp()` usa para `.dato__num`) para throttlear el refresco de caracteres random -sin esto recalculaba nuevos random en cada frame de rAF (~16ms), se sentía demasiado veloz/ilegible-. También se agregó el mismo fix de ancho que `.dato__num`: `el.style.minWidth` anclado al ancho del texto FINAL (medido con `getBoundingClientRect()`) ANTES de arrancar el loop, para que la fuente no-monoespaciada no empuje al punto de al lado en cada frame. El punto (`.hero__marker-dot`) no lleva `data-scramble`, queda siempre fijo.
     **Pila de z-index del hero (de atrás para adelante)**: `.hero__layer--back`/`--front` (sin z-index propio, en flujo) → `.hero__grid` (`2`) → `.hero__content` (`5`) → `.hero__fade` (`6`) → `.hero__marker`/`.cta` (`7`, mismo nivel).
     **Pendiente**: no hubo archivo de Figma cargado en ninguna de estas conversaciones (solo texto), así que los números de posición se dejaron tal cual se propusieron como "punto de partida" en cada prompt — no se pudieron calibrar contra la referencia visual real.
   - **Marcadores sin estilos de mobile/tablet todavía**: a diferencia de `.hero__grid` (que en `≤1024px` tiene su propia media query con `--hu` en vez de `--u`), `.hero__marker--left/--right` no tienen override ahí — quedan con las coordenadas desktop (`--u` pasa a `1px` fijo en `≤720px`), muy por fuera del canvas mobile angosto (`414px` de referencia), así que quedan recortados/invisibles por el `overflow:hidden` de `.hero` (no rompen el layout, pero tampoco se ven). Quedó fuera de alcance a propósito (pedido explícito de no tocar mobile/tablet en varios prompts seguidos) — falta un pase con `--hu` cuando se pida ese ajuste.
   - **`.grid-marker` — componentizado y llevado a 5 secciones más (Nosotros, Preparación, Frase, Preguntas, Escuela)**: lo que era `.hero__marker*` se generalizó a un componente reutilizable en `style.css` — `.grid-marker` (layout/posición base), `.grid-marker__dot` (punto naranja), `.grid-marker__label` (texto entre corchetes, `data-scramble`). Orden visual dot/texto **solo por orden real del DOM** (`.grid-marker--dot-first` = dot antes que label, `.grid-marker--text-first` = label antes que dot), con `flex-direction:row` siempre igual en los dos — los modificadores son puramente semánticos, sin CSS propio (se evitó a propósito volver a usar `flex-direction:row-reverse`, la causa del bug de orden invertido del marcador de altitud del hero en una vuelta anterior). Cada sección define su propia posición vía una clase de contexto (`.hero__marker--left/--right`, `.nosotros__marker--top-right/--bottom-left`, `.prep__marker`, `.frase__marker--left/--right`, `.preguntas__marker`, `.escuela__marker`), todas en múltiplos exactos de `calc(90*var(--u))` (la celda de `.grid-texture`/`.hero__grid`/`.frase__grid`, unificada a 90px en toda la página — antes `.frase__grid` estaba en 60px, inconsistente, corregido). `initScrambleTags()` (script.js) ya era 100% genérica (`querySelectorAll('[data-scramble]')`, sin límite al hero) — no necesitó ningún cambio para cubrir los marcadores nuevos.
     **Nueva `.grid-texture` en Preguntas**: la sección no tenía ninguna; se agregó como primer hijo (mismo patrón que Nosotros/Datos/Equipo/Escuela). Como `.preguntas` no tenía `z-index` propio (solo `position:relative`, sin contexto de apilamiento), se le agregó `z-index:0` explícito -mismo patrón que `.nosotros`/`.prep`- y `.preguntas > .grid-texture` se sumó a la lista compartida de selectores con `z-index:-1`, así el fondo queda garantizado detrás de `.preguntas__kicker`/`__title`/`__list` (que no tienen z-index propio) sin depender del orden accidental de pintado.
     **Color en Frase**: `.frase__marker-label` pisa el color default (crema) a `#FFFFFF`, el mismo que usa `.frase__author` — la foto de fondo de esa sección es oscura y necesita el contraste. El punto queda en su naranja default.
     **`.prep__marker` puede superponerse visualmente con una card**: `.prep__cards` no está posicionado (flujo normal), así que por las reglas de pintado de CSS el marcador -`position:absolute`- SIEMPRE renderiza por encima de las cards que se deslizan por debajo en el scroll-jacking, sin importar el z-index puntual. Es un detalle menor (marcador chico, fijo en un costado) pero puede haber un instante en que tape parcialmente el borde de una card.
   - **Ronda de correcciones sobre capturas reales (color, posición, capas)**:
     - **Color por defecto de `.grid-marker__label` invertido**: era `var(--color-bg)` (crema/blanco, pensado para el cielo del hero), invisible en las secciones de fondo claro (Nosotros/Preparación/Preguntas/Escuela). Pasó a `var(--color-dark)` por defecto; el Hero y Frase (fondos oscuros/foto) necesitan la excepción, así que llevan su propio override: `.hero__marker .grid-marker__label { color: var(--color-bg); }` (nuevo) y `.frase__marker-label { color: #FFFFFF; }` (ya existía, sin tocar).
     - **`.prep__marker` reposicionado**: de `left:360/top:630` (4,7 celdas) a `left:180/top:810` (2,9 celdas) — chocaba visualmente con "01. EVALUACIÓN INICIAL" en la posición original.
     - **`.frase__marker--right` reposicionado**: de `left:1980` (22 celdas, se cortaba fuera del viewport a 1920px de referencia) a `left:1620` (18 celdas). El izquierdo (LAT.) no se tocó. `.escuela__marker` sigue en `left:1980` -mismo problema potencial, no confirmado con captura, fuera de alcance de este pedido puntual-.
     - **Causa real del "marcador tenue" en Preguntas/Escuela: NO era z-index, era el `mask-image` de `.grid-texture` heredado** — el pedido original diagnosticaba "problema de capas" y pedía subir el z-index, pero `.preguntas__marker`/`.escuela__marker` estaban anidados DENTRO de `.grid-texture`, heredando su `mask-image` radial (opaco en el centro de la sección, se desvanece hacia los bordes) — en la posición de esquina de cada marcador, la elipse calculaba ~25-31% de opacidad remanente, exactamente el efecto "lavado" reportado (un z-index alto no arregla una máscara: la opacidad seguiría aplicando sin importar qué tan arriba quede en la pila). Mismo patrón de bug ya visto en el Hero (ahí con la máscara de `.hero__grid`, que hace lo inverso: opaca en los bordes, transparente al centro) y ya resuelto ahí de la misma manera. Fix: se sacaron ambos marcadores de adentro de `.grid-texture` -pasan a ser HERMANOS, mismo patrón que el Hero-, con `z-index:10` explícito (ya sin mask de por medio, ahora sí es un ajuste de capas puro y necesario porque `.preguntas`/`.escuela__header`/`.escuela__items` tienen z-index propio ≥0).
     - **Opacidad de `.grid-texture` realmente aplicada esta vez**: `rgba(39,34,28,0.06)` → `0.15` en los dos `linear-gradient` (un pedido de una ronda anterior que nunca había llegado a aplicarse al archivo).
   - **`--u` propio de `.hero` (sin techo)**: `.hero` redefine `--u: max(0.5px, 0.0520833vw)` (sin el tope de 1px que tiene el `--u` de `:root`). Motivo: con el `--u` global, el hero quedaba congelado en 1080px de alto a partir de 1920px de ancho mientras el ancho seguía creciendo (monitores 2560/3440/3840, cada vez más comunes) — `object-fit:cover` en `frentehero.png` "zoomeaba" la imagen para cubrir ese ancho extra, recortando cada vez más cielo por arriba y empujando al montañista muy por debajo del título (bug reportado: "en pantallas anchas la imagen de la persona queda muy abajo"). Con el `--u` local sin techo, TODO dentro de `.hero` (alto del hero, tamaño de las dos imágenes, tamaño de fuente de título/bajada -ver `hero__title`/`hero__subtitle`, migradas de `clamp(...vw...)` a `calc(N * var(--u))`-, paddings, tamaño/posición del CTA) escala en la misma proporción sin importar cuánto más ancha sea la pantalla: el montañista queda siempre a la misma distancia proporcional del título. Verificado a 1920/2560/3440px con `getBoundingClientRect` (la razón `subtitle.bottom / hero.height` se mantiene ~48.2% en los tres anchos). Fuera de `.hero` el resto del sitio sigue con el `--u` con techo de `:root`, sin cambios.
   - **Grilla de fondo (`.hero__grid`, nueva)**: líneas blancas de 60×60px (`background-size: calc(60 * var(--u)) calc(60 * var(--u))`), generada por CSS (no es imagen). Vive como `<div>` hermano de `.hero__layer--back/--front`, SIN `data-parallax`: `initParallax()` (script.js) solo transforma elementos `.hero [data-parallax]`, así que la grilla queda perfectamente fija durante el scroll (no participa del parallax del montañista). Se desvanece en el centro (título/bajada/CTA/montañista) y queda visible en los costados vía `mask-image: radial-gradient(ellipse 45% 90% at 50% 52%, transparent 73%, #000 100%)` — el 73%/45% se midió con un `Range` sobre el texto real del título (la línea 1, la más ancha, llega al 28.3% del ancho del hero desde el centro a 1920px) para que la zona transparente cubra el texto con margen. `z-index:2` (por encima de las capas del hero, que no tienen z-index propio; por debajo de `.hero__content` (5) y `.cta` (4)).
   - **Tablet/laptop chico (769–1024px)**: el breakpoint "HERO MOBILE" (antes `max-width:768px`) se extendió a `max-width:1024px` — tablet reutiliza la MISMA composición mobile (canvas fijo, sin parallax), no la de escritorio ni un mobile estirado 1:1. Dentro de ese rango, `@media (min-width:769px) and (max-width:1024px)` sube el techo de `--hu` (propio de `.hero`, no toca el `--hu` de la nav en `common.css`) de 1px a un máximo de 1.15px con una interpolación LINEAL `calc(0.55px + 0.0586vw)` (no se puede reusar la fórmula base `0.241546vw`: a 769px ya da >1.15, quedaría saturada/plana todo el rango — la interpolación lineal empalma sin salto con el `--hu=1` congelado de ≤768px). `script.js`: `initParallax()` usa un `MediaQueryList` propio (`matchMedia('(max-width:1024px)')`, ver nota de JS más abajo) para no animar en el rango tablet (sus capas de parallax están en `display:none` ahí). **No hay mockup de tablet provisto por el usuario** — esta composición (canvas mobile creciendo de forma fluida y moderada, 414×896 a 415px hasta ~476×1030 a 1024px) es una interpretación razonable de "versión intermedia comprimida, no desktop escalado ni mobile estirado"; confirmar contra un diseño real si aparece uno.
   - **Grilla en mobile/tablet**: mismo elemento `.hero__grid`, pero la máscara se invierte de orientación (el contenido en este canvas angosto y alto es una franja HORIZONTAL ancha, no una columna): `radial-gradient(ellipse 92% 45% at 50% 59%, transparent 85%, #000 100%)`, centro corrido al 59% porque el CTA (que termina a 86.8% del alto) está más lejos del centro geométrico que el título (que arranca a 31.7%). El tamaño de celda usa `--hu` en vez de `--u` en este rango (`background-size: calc(60 * var(--hu))...`) para escalar en la misma unidad que el resto del canvas mobile/tablet. Igual que el resto de esta sección, no hay wireframe pixel-perfect de la grilla mobile — se siguió el criterio "visible en los bordes (arriba/abajo), atenuada en el centro" del wireframe de Figma pasado por el usuario.
2. **Nosotros**: pinned (sticky) + reveal de color palabra por palabra al scrollear (gris `--color-muted` → oscuro/acento). Texto 55px, 4 líneas forzadas.
   - **Fix — `.grid-texture` scrolleaba durante el pin**: originalmente `.grid-texture` era hermano directo de `.nosotros__track` (hijo de `.nosotros`), con `position:absolute; inset:0` resuelto contra TODA la sección (250vh, la altura artificial del track), así que el fondo se desplazaba junto con la página normal mientras el texto quedaba fijo por `sticky` — se veía como si el fondo "se moviera" durante el tramo pinneado. Se movió `.grid-texture` adentro de `.nosotros__sticky` (primer hijo, antes de `.nosotros__text`): ahora su `inset:0` resuelve contra el propio `.nosotros__sticky` (100vh, el mismo box que queda fijo), así el fondo permanece estático todo el tramo. En mobile no hace falta tocar nada: `.nosotros__sticky` pasa a `position:static` y el `inset:0` de la grilla sube su containing block a `.nosotros` (que sigue `position:relative`), igual que antes del fix.
3. **Datos**: 3 cifras (18+ / 850+ / 100%) Fustat Bold 150px `#8DAFC3` + bajadas 34px. `.dato__bracket` (corchetes) y `.datos__divider` (barritas verticales) son 100% estáticos a propósito — la única animación de esta sección es el scramble/conteo de `initDatosCountUp()`, que solo toca `.dato__num`.
4. **Preparación** (`#preparacion`): header (título + bajada al lado) + **scroll-jacking horizontal** de 5 cards. Conectores animados entre cards (cuadrado–línea–cuadrado) que se rellenan de celeste con el progreso del scroll.
   - **Mismo fix de `.grid-texture` que en Nosotros**: estaba como hermano directo de `.prep__header`/`.prep__track` (hijo de `.prep`), estirándose sobre toda la altura artificial del track (`var(--track-h, 320vh)`) y scrolleando junto con la página mientras las cards quedaban fijas por `sticky`. Se movió adentro de `.prep__sticky` (primer hijo, antes de `.prep__cards`), donde su `inset:0` resuelve contra el box de 100vh que sí queda fijo. Como `.prep__header` (el label+título+bajada, fuera del tramo pinneado) se quedaba sin fondo detrás al sacar la grilla de `.prep`, se agregó una **segunda instancia** de `.grid-texture` como primer hijo de `.prep__header` (que ya es `position:relative`) — dos grillas independientes en vez de una sola continua, cada una con su propio fade radial centrado en su propio box.
   - **Cuidado con el orden de pintado (z-index) al anidar `.grid-texture`**: `.grid-texture` es `position:absolute` con `z-index:0`, y ninguno de `.prep__cards`/`.prep__label`/`.prep__heading-row` tenía `position` propio — con `z-index:0` la grilla cae en el mismo "nivel" de apilamiento que un elemento posicionado, que en el algoritmo de pintado de CSS se resuelve DESPUÉS que el contenido no-posicionado en flujo normal (podía terminar tapando el texto/las cards). Fix de dos partes: (1) las dos `.grid-texture` anidadas (`.nosotros__sticky > .grid-texture`, `.prep__sticky > .grid-texture`, `.prep__header > .grid-texture`) llevan `z-index:-1` explícito (regla nueva junto a la definición compartida de `.grid-texture`), así quedan garantizadas detrás de cualquier hermano no-posicionado sin depender del orden accidental del DOM; (2) `.prep` (que antes era `position:relative` sin `z-index`, o sea sin contexto de apilamiento propio) pasó a `z-index:0` explícito -mismo patrón que `.nosotros`, que ya tenía `z-index:1`- para que forme su propio contexto y su fondo (`var(--color-bg)`) se pinte siempre primero, sin que el `z-index:-1` de la grilla anidada se filtre a comparaciones con otras secciones de la página.
5. **Cursos** (`#cursos`): fondo `#27221C`. Header (título izq + bajada a 198px). 3 cards en `display:flex` (`.cursos__grid`, `align-items:center` — ver nota abajo). Cada `.curso` tiene **padding parejo de 18px en los 4 lados** que envuelve todo -imagen incluida-: la imagen (`.curso__media`, `aspect-ratio:16/9`) NO va pegada a ningún borde de la card, "flota" adentro del padding con el mismo margen en sus 4 lados y tiene su propio `border-radius:16px` en las 4 esquinas (`.curso__img{border-radius:inherit}` a juego) — así nunca pisa el borde redondeado de la card (28px). `.curso__body` no tiene padding propio (lo hereda del padding compartido de `.curso`). Ya no existe la foto a pantalla completa con degradado de la versión original — `.curso__fade`/`.curso__chip`/`.curso__desc-wrap`/`.curso__line`/`.curso__foot` se eliminaron. Debajo de la imagen, en flujo normal, con aire generoso entre bloques (media→título 26px, título→desc 14px, desc→precio 26px, precio→meta 14px, meta→botón 28px): título (font ~24px; **la card destacada, solo ella, lleva el nombre entre corchetes literales en el HTML**: `[ EXPEDICIONES DE ALTA COMPLEJIDAD ]`, mismo patrón que el kicker `[ FORMACIÓN ]`), bajada (~15px, **siempre visible**), precio (`.curso__price-amount` ~36px, **oscuro en reposo, naranja `--color-accent` solo con `.curso:hover`** — no fijo) + sufijo "ARS" gris, meta "DURACIÓN: X | DIFICULTAD: Y" (`.curso__meta`, gris ~13px, `white-space:nowrap` + `text-overflow:ellipsis` de resguardo para el tramo intermedio donde las cards se achican) y botón "Explorar curso" ancho completo (`margin-top:auto`, siempre pegado abajo). **Ancho de card = `flex:1 1 0` + `max-width:calc(320*var(--u))` + `min-width:0`** (NO width fija): con width fija y `--u` con piso 0.5px, en el tramo ~720–1150px las cards dejaban de achicarse pero el viewport seguía bajando y 3 cards desbordaban; con flex se reparten el ancho del grid (topeadas a 320px en pantallas anchas) y se achican parejas sin desbordar (verificado a 768px: 160px c/u, sin overflow). Grid `max-width:calc(1000*var(--u))`, `gap:calc(20*var(--u))` — corregido de un intento anterior (476px/44px de gap) que había quedado demasiado ancho; ahora el grupo deja aire visible a los costados en vez de ocupar casi todo el contenido. **Card destacada = la 2 ("Expediciones de alta complejidad")**: fondo **blanco `#F9F7F5`** (las 2 laterales quedan celeste **`#D8E5EC`**); MISMO ancho que las otras dos, pero su `.curso__media` usa `aspect-ratio:16/10.5` en vez de `16/9` -> card ~5% más alta (medido con `getBoundingClientRect`: 558 vs 531px @1920 — el % bajó de un ~12% de un intento anterior porque la proporción exacta de la referencia costó de leer solo con el screenshot, ver nota de abajo). Por eso el grid usa `align-items:center` (no `flex-end`/`stretch`): así la card del medio sobresale por igual arriba y abajo respecto de las laterales, como en la referencia. Título de la destacada: `&nbsp;` entre la última palabra y el `]` de cierre (`...COMPLEJIDAD&nbsp;]`) para que el corchete no quede huérfano solo en su propia línea al wrapear (verificado: 2 líneas, no 3). Badge "EL MÁS ELEGIDO" arriba-izquierda de la imagen; único botón con `href="detalle.html"` (las otras dos → `href="#"`). Hover de card `scale(1.02)`; hover de botón invertido: se aclara y se achica (`scale(0.96)`, antes agrandaba).
   - **Rediseño sobre referencia de Figma (cards más grandes, radios menos curvos, hover pulido, reveal escalonado)**: `.cursos__grid` pasó de `max-width:calc(1000*var(--u))`/`gap:calc(20*var(--u))` a `calc(1480*var(--u))`/`calc(52*var(--u))`, y `.curso` de `max-width:calc(320*var(--u))` a `calc(460*var(--u))` (proporciones medidas a escala sobre el Figma adjunto, no exactas). Radios bajados (esquina notoriamente menos curva en la referencia): `.curso` `24px→14px`, `.curso__media` `16px→10px`, `.curso__badge` `12.92px→8px`. Hover de card: mismo `scale(1.02)` pero con `translateY(-4px)` (sensación de "elevación") y easing `cubic-bezier(.22,1,.36,1)` en vez de `ease` simple; hover de botón: mismo `scale(0.96)` con un `translateY(1px)` sutil de "presión" y el mismo easing. **Reveal escalonado al hacer scroll**: `initCursosReveal()` (script.js, llamada desde `init()`) agrega `.is-in` a `.cursos__grid`, y el CSS (`.cursos__grid.is-in .curso--featured` vs `.cursos__grid.is-in .curso:not(.curso--featured)`) hace que la card destacada aparezca primero y las laterales un instante después (ver bullet de ajustes finos más abajo para timing y el fix de especificidad definitivo).
   - **Ajuste fino post-rediseño (sobre el mismo Figma)**: `.curso` padding bajó de `28px` a `11px` — la imagen queda pegada al borde de la card en los 4 lados, como en la referencia (el `28px` de la vuelta anterior había quedado con demasiado aire). `.curso__name` subió de `clamp(18px,1.25vw,24px)` a `clamp(24px,1.7vw,32px)` — a 1920px con el ancho de card actual (460px) el título de 2 líneas de la destacada ("[ EXPEDICIONES DE" / "ALTA COMPLEJIDAD ]") sigue entrando sin problema; en la franja angosta ~721–900px (donde `.curso` se achica por `flex-shrink` pero el `clamp()` del título ya tocó su piso de 24px) el título podría wrapear a una 3ª línea — no rompe nada (`overflow-wrap:break-word` + `.curso` sin altura fija), la card solo queda un poco más alta ahí; confirmar visualmente si aparece un mockup de ese rango intermedio. `.curso__price` margin-top subió de `26px` a `42px` (más aire bajada→precio, la card crece de alto naturalmente, sin tocar ningún `height` fijo).
   - **`initCursosReveal()` — sin timeout ciego**: la primera versión copiaba el `setTimeout(reveal, 4000)` de `initCtaFinal()` como red de seguridad, pero eso hacía que el reveal disparara solo/siempre a los 4s de cargar la página aunque el usuario no hubiera scrolleado hasta Cursos todavía (bug real, no cosmético). Se sacó: ahora sigue el patrón de `initFrase()` al pie de la letra — `IntersectionObserver` puro (`threshold:0.3`) que agrega `.is-in` y hace `unobserve()` solo cuando la sección realmente entra en viewport por scroll real, sin timers de por medio. El único fallback aceptable es falta de soporte de `IntersectionObserver` o `reduceMotion` (mostrar directo). **Nota pendiente**: `initCtaFinal()` y la sección `.datos` (`initDatosCountUp()`, ver "check()" con `setTimeout` similar) todavía tienen ese mismo patrón de timeout ciego de 4s — quedó fuera de este pedido puntual, evaluar limpiarlo ahí también si se pide.
   - **`.curso__body` con padding propio (bloque de texto más angosto que la imagen)**: `.curso__media` y `.curso__body` son hijos directos de `.curso` y compartían el mismo padding de `.curso` (11px) sin diferenciarse. Se le agregó `padding: 0 calc(32*var(--u))` a `.curso__body` (`.curso__price`/`.curso__meta`/`.curso__btn`, todos `width:100%`, lo heredan automáticamente ya que el % de un hijo siempre se calcula contra el content-box del padre, con `box-sizing:border-box` global esto no cambia) — margen total resultante ~43px (11px de `.curso` + 32px de acá) contra el borde de la card, notablemente mayor que el ~11px de la imagen, como en la referencia de Figma. La imagen (`.curso__media`) NO lleva este padding, sigue pegada casi al borde.
   - **Reveal vs. hover: conflicto de especificidad resuelto de raíz con `translate`**: la primera versión del reveal usaba `transform:translateY(...)` en `.cursos__grid .curso`/`.is-in`, la MISMA propiedad que anima `.curso:hover` (`transform: ... scale(1.02)`). Dos problemas reales por compartir la propiedad: (1) el reveal, con selectores de 3-4 clases, le ganaba en especificidad al hover de 2 clases una vez revelada la card, apagando el efecto de elevación — parcheado en su momento con reglas `.cursos__grid.is-in .curso--featured:hover`/`...:not(...):hover` de especificidad igual o mayor; (2) más grave: como ambos animaban la MISMA propiedad `transform`, la duración de transición de quien "ganara" en cascada se aplicaba también al otro — al subir el reveal a `1.3s` (ver abajo), el zoom del hover se sintió lentísimo (heredó los 1.3s en vez de sus `.45s` propios). Fix definitivo: el reveal ahora anima la propiedad standalone `translate` (`translate:0 24px` → `translate:0 0`, ver [MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/translate)) en vez de `transform`, dejando `transform` 100% exclusivo de `.curso:hover` — con propiedades CSS distintas, ninguna transición puede volver a pisar a la otra sin importar la especificidad de los selectores. Esto dejó obsoletas (se eliminaron) las reglas `.cursos__grid.is-in ...:hover` del parche (1): ya no compiten por `transform`, así que `.curso:hover` aplica siempre y en todo momento, revelada la card o no. **No tocado**: el bloque `@media (prefers-reduced-motion:reduce)` sigue teniendo ese mismo parche (`.curso:hover, .cursos__grid.is-in ...:hover {transform:none}`) — ahí es inofensivo/redundante (el `.curso:hover{transform:none}` de esa misma media query ya alcanza por empate de especificidad + orden de fuente) pero quedó sin limpiar por estar fuera del alcance del pedido puntual que originó este fix.
   - **Timing final del reveal**: `.cursos__grid .curso` → `transition: opacity 1.3s ease, translate 1.3s ease` (subido de `.5s`); `.curso--featured` → `transition-delay:.15s` (antes `.05s`); laterales → `transition-delay:.55s` (antes `.24s`).
   - **Assets de las 3 fotos**: `cardcursoalpinismo.png`, `cardexpedicioncurso.png`, `cursoguiamontana.png` (~419×234 cada uno, casi 16:9). El tercero se **renombró** de `cursoguiamontaña.png` (con "ñ") a `cursoguiamontana.png`: el servidor estático Perl de este proyecto (`.claude/server.pl`) devolvía 404 para el nombre con "ñ" aunque la URL llegaba correctamente URL-encodeada en UTF-8 (`%C3%B1`, bytes que coinciden con el nombre real en disco) — problema de manejo de encoding del propio server.pl, no del navegador ni del archivo. Se optó por evitar caracteres no-ASCII en nombres de archivo de aquí en más (más portable igual, no depende de este server en particular).
   - **Valores de la card (ancho/gap/paddings/aspect-ratios/spacings/fuentes) medidos PROPORCIONALMENTE sobre la referencia de Figma pegada por chat, NO con el inspector de Figma** (la referencia es solo un screenshot inline; los exports en disco -`image (6)/(9).png` en Downloads- resultaron ser de otro proyecto, "RAIZ", no de Cúspides). Si hay acceso al archivo Figma real, confirmar/afinar estos números — en particular el ancho de card (320px) y el % de alto extra de la destacada (~5%) son los que más rebotaron entre rondas de corrección.
6. **Algunos resultados** (`#experiencias`, clase `.exp` + `.resultados__*`; antes era el carrusel "Experiencias" en anillo). Fondo `#27221C`. **Rediseñado por completo**: ya no es un anillo de 3 fotos con scroll-jacking — ahora es un layout de 2 columnas fijas (texto izq / imagen der), con **1 sola foto visible** a la vez. Medidas exactas @1920 dadas por el usuario y verificadas con `getBoundingClientRect`: título 60px (`.resultados__title`, 1 sola línea), bajada 24px en una caja de 686×99px exactos (`.resultados__lead`, `line-height:1.375` da justo 3 líneas), separación corchete izquierdo↔bajada 151px (`.resultados` usa `gap` de flexbox, no margin/padding sueltos — con los corchetes como hermanos flex de la imagen, no superpuestos con offset negativo, el `gap` mide la distancia real sin tener que descontar solapamiento), texto dinámico de ubicación 30px (`.resultados__cap`, formato `| Ubicación, Provincia; alturam SNM` en una sola línea — antes tenía `<br>` entre ubicación y altura) **alineado exactamente con el borde inferior de la imagen** (verificado: delta 0px) mediante un truco flex: `.resultados__text` tiene el mismo alto que `.resultados__frame` (399px) y `.resultados__cap` lleva `margin-top:auto` dentro de ese contenedor `flex-direction:column`, empujándose al fondo — **en mobile este truco se desactiva** (`.resultados__text` pasa a `height:auto; display:block` y el margin vuelve a un valor fijo de 32px, porque con alto automático no hay "espacio sobrante" que el margin:auto pueda repartir). Corchetes decorativos 30×238px exactos (`.resultados__bracket--l/--r`, mismo patrón visual que los corchetes viejos del carrusel: caja con un borde ausente, color celeste `#B0CEDF` ya usado en el resto del sitio para este mismo elemento — no vino un hex nuevo, se reusó el existente) — el nuevo corchete es más CHICO que la imagen (a diferencia del intento anterior, donde lo hice más grande y sobresaliente): queda centrado sobre ella vía `align-items:center` en `.resultados__stage`, igual que en el carrusel original pre-rediseño. Debajo, las flechas de navegación **reutilizan 1:1 el componente `.exp__nav`/`.exp__arrow` ya existente** (mismo círculo con borde celeste, mismo hover invertido), solo reposicionadas en flujo normal. JS: `initExperiencias()` en `script.js` se simplificó de la lógica de anillo circular (con medición de `--u`, slots, loop infinito) a un simple array `RESULTADOS` de 5 objetos `{src, alt, cap}` con un índice que las flechas incrementan/decrementan mod 5 — ya no hay animación de traslado entre fotos, solo swap directo de `src`/`alt`/`textContent`. Orden mantenido igual al carrusel viejo: Aconcagua, FitzRoy, Tupungato, Torre, Tronador (empieza en Aconcagua). Los 5 textos de ubicación/altura ya existían en el HTML viejo (con `<br>` en vez de `;`) y se reusaron tal cual, sin inventar datos.
   - **Ancho×alto de la imagen del carrusel (`.resultados__frame`) SIN confirmar**: es el único dato que el usuario no dio (ni la primera vez ni cuando se le preguntó explícitamente por `AskUserQuestion` — no contestó). Se mantuvo **620×399px** (el valor de la vuelta anterior) porque es consistente con el corchete nuevo: la proporción corchete/imagen del carrusel ANTERIOR al rediseño (181px/306px ≈ 0.59, corchete más chico que la foto activa, centrado sobre ella) aplicada al corchete nuevo (238px) predice una imagen de ≈402px de alto (238/0.59), casi idéntico a 399px. Igual es una inferencia, no una medida — confirmar contra el archivo de diseño si aparece uno.

## Patrones de JS (`script.js`, todo dentro de un IIFE)
- Funciones `init*` llamadas en `init()`: `initParallax`, `initNosotros`, `initPrep`, `initExperiencias`, `initHeader`, `initCta`.
- Scroll-jacking: track con altura artificial + hijo `sticky` 100vh; `progress = clamp(-rect.top,0,total)/total`. Throttle con `requestAnimationFrame`. Mobile: `if (isMobile) return;`.
- `isMobile` / `reduceMotion` se calculan una vez arriba con `matchMedia` (son estables: no hay ningún breakpoint que dependa de ellos y que el usuario pueda cruzar en vivo sin recargar, salvo el caso de abajo).
- Helper `clamp(v,min,max)`.
- **`initParallax` es la única excepción al patrón "flag calculado una vez"**: antes tenía un `isHeroMobile` calculado al cargar, y devolvía early si `isHeroMobile` (mismo patrón que `isMobile`). Bug: al redimensionar en vivo (ej. arrastrando el panel de dispositivo de las devtools entre tablet y laptop, sin recargar), ese flag quedaba desactualizado — si la página cargó en desktop, el listener de scroll seguía escribiéndole `transform` inline a `.hero__layer--*`/`.cta` aunque el viewport ya hubiera cruzado a mobile/tablet (donde el CSS los posiciona con `left`/`top` fijos), rompiendo visualmente el fondo/CTA. Fix: `initParallax` ahora arma su propio `MediaQueryList` (`matchMedia('(max-width:1024px)')`) y lo re-evalúa en cada `scroll` (dentro de `update()`) y en cada `resize`/`change` del MediaQueryList (`reconcileMode()`, que limpia los `transform` inline al entrar a mobile/tablet y recalcula al volver a desktop). Se engancha tanto a `resize` como al `change` del MediaQueryList porque no todos los navegadores disparan los dos de forma confiable ante cualquier tipo de resize.

## Preview (cómo correrlo)
- No hay Node ni Python reales en este entorno. Se usa un **servidor estático en Perl**: `.claude/server.pl`, configurado en `.claude/launch.json`.
- Levantar con la tool `preview_start` (config `static`). **Puerto actual: 5530** (ver `.claude/launch.json`; quedó desactualizado acá, antes decía 5510).
- Verificación: como los screenshots del preview son intermitentes en este entorno, **verificar midiendo el DOM** con `preview_eval` (getBoundingClientRect, getComputedStyle) además de screenshots. Para detectar bordes/posiciones de imágenes, samplear alpha/color dibujando la imagen en un `<canvas>`.

## Pendientes / a confirmar
- **Frase — grilla (`.frase__grid`)**: se agregó una grilla de líneas blancas 60×60px sobre la imagen de la sección "Frase" (separador con la cita de John Muir), reutilizando el mismo patrón de líneas que `.hero__grid` pero con una máscara `linear-gradient` (fade solo en eje X) en vez de la radial del hero, porque acá la cita ocupa una franja horizontal centrada sobre una imagen baja y ancha. En mobile (`≤720px`) la máscara usa `calc()` en px en vez de porcentajes, porque el título ahí tiene tamaño fijo (34px, no fluido) mientras el ancho de la sección varía 375–720px — un mismo porcentaje no cubriría el texto en todo ese rango. Las zonas transparentes se dimensionaron midiendo el ancho real del título con `getBoundingClientRect` (17.9% del ancho @1920px, 37.68% @375px) más margen; no viene de un archivo de diseño con la grilla ya dibujada, así que si aparece un mockup exacto, confirmar contra él.
- **Algunos resultados — ancho×alto de la imagen del carrusel sin confirmar**: ver nota en la sección 6 de "Secciones ya construidas" más arriba — se infirió 620×399px a partir de la proporción del corchete viejo, el usuario no respondió la pregunta directa.
- **Cursos – Card 2 precio**: el texto del usuario dice `$910.000`, pero las imágenes de referencia muestran `$900.000`. Está puesto **$910.000**; falta confirmación.
- Secciones del menú **todavía sin construir**: **Equipo**, **Preguntas**, **Escuela**, **Contacto** (los links existen en la nav pero no hay sección). "Inicio"=hero, "Nosotros", "Preparación", "Cursos" ya existen. (Datos no está en el menú.)
  **Nota histórica — desactualizado**: este bullet es de una sesión anterior a que
  se construyeran esas 4 secciones; las 4 ya existen en `index.html` desde hace
  tiempo (`#equipo`, `#preguntas`, `#escuela`, `#contacto`), solo que nadie
  actualizó este párrafo puntual.
- **Equipo — el rediseño "nombre siempre visible + panel sin certificaciones" NO
  vive acá, se revirtió**: hubo una sesión que aplicó ese rediseño (3 cards,
  `.miembro__label`/`.miembro__scrim`, carrusel mobile con dots, variables
  `--section-padding-*` nuevas en `style.css`) directamente en `index.html`
  (Home) por error de destino — el pedido original venía con imágenes de
  referencia que en realidad correspondían a la sección "Equipo" de
  **detalle.html** (que ya tenía el mismo componente `.miembro` con el toggle
  independiente ya funcionando). Esa sesión se revirtió por completo: `index.html`
  /`style.css`/`script.js` volvieron a su estado original de 4 cards con
  certificaciones. El rediseño real quedó aplicado en **detalle.html** — ver
  ese historial más abajo ("Historial — Página de detalle", sección "Equipo").
- **Hero — tablet sin mockup real**: la composición 769–1024px (ver sección "Hero" arriba) es una interpretación razonable ("canvas mobile creciendo de forma fluida y moderada") sin un diseño de referencia específico para ese rango — el usuario solo pasó referencia desktop (1920px) y wireframe mobile. Confirmar/ajustar si aparece un mockup de tablet.
- **Hero — grilla mobile sin wireframe pixel-perfect**: se aplicó el criterio "visible en los bordes, atenuada en el centro" descripto por el usuario y visto en el wireframe de Figma pasado por chat, pero las medidas exactas del óvalo de máscara (`45%/59%/85%` en el bloque ≤1024px) son estimadas a partir de las posiciones reales de título/CTA, no tomadas de un archivo de diseño con la grilla ya dibujada. Ajustar si aparece un mockup con la grilla mobile exacta.
- **Hero — `--u` sin techo más allá de 1920px**: a partir de cierto ancho extremo (cerca de 3840px+, pantallas 4K a 100% de zoom) el título/bajada seguirán creciendo en tamaño de fuente sin límite superior (antes tenían un tope duro en `clamp(...,125px)`/`clamp(...,25px)`). Es una decisión deliberada (ver nota en la sección "Hero") para que el montañista nunca se aleje del título en ningún ancho; si en el futuro se detecta texto excesivamente grande en un monitor real muy ancho, considerar agregarle un techo alto (ej. 1000px de referencia) en vez de dejarlo completamente libre.

## Convenciones de trabajo
- Mantener el estilo y la estructura existentes; comentarios en español.
- Seguir lo más fiel posible las imágenes de referencia que pasa el usuario (medir, no estimar a ojo).
- Antes de dar algo por hecho, **verificar a 1920px** (sizes, líneas, distancias) y chequear que no se rompan los efectos existentes ni el responsive.

---

## Historial — Página de detalle (antes `pagina detalle cuspides/CLAUDE.md`)

# Guía de referencia — Estándares de diseño e implementación

> Este documento **no describe una página en particular**. Es una guía metodológica
> destilada del desarrollo previo de la home del sitio (landing "Cúspides"), que
> registra **cómo trabajamos**, no **qué construimos**. Se aplica a este proyecto y a
> cualquier proyecto futuro que use este mismo flujo (Claude Code / Cursor + imágenes
> de referencia). Actualizala si en el camino aparecen nuevos aprendizajes.

---

## 1. Criterios de diseño

### Jerarquía visual
- Un solo elemento domina cada sección (título, cifra, imagen). El resto (bajadas,
  labels, chips) se subordina en tamaño y peso tipográfico, nunca compite.
- Los bloques de "label" cortos (ej. `[ SECCIÓN ]`) van en el color de acento y en
  un tamaño claramente menor al título — funcionan como kicker, no como titular.
- El orden de lectura vertical (label → título → bajada → contenido/CTA) se respeta
  siempre; no se invierte por conveniencia de layout.

### Uso del espacio
- El diseño se piensa como **una sábana vertical continua**: las secciones toman el
  alto que necesite su contenido (alto automático), no alturas fijas arbitrarias.
  Evitar `height` fijo salvo en elementos que lo requieran técnicamente (ej. el
  contenedor `sticky` de un efecto pinned, que sí necesita `100vh`).
- Los márgenes laterales de una sección son consistentes entre sí (mismo valor a lo
  largo de todo el sitio, salvo que el diseño de referencia indique lo contrario).
- Ningún texto debe superponerse nunca a una imagen o elemento visual clave sin que
  el diseño de referencia lo pida explícitamente. Si el contenido no entra sin
  solaparse, se ajusta el layout (se achica la zona de la imagen, se reordena el
  bloque) — nunca se agranda el texto por encima del elemento visual para "que
  entre".

### Espaciados
- Todas las distancias (entre título y bajada, entre ítems de nav, márgenes
  laterales, gaps de grillas) se toman **medidas del diseño de referencia**, nunca
  estimadas a ojo. Si la referencia es una imagen, se mide con precisión (regla /
  guides / muestreo de píxeles), no se aproxima.
- Las distancias a elementos irregulares (ej. la cabeza de un personaje en una
  ilustración) se calculan respecto al punto real del elemento, no al borde de su
  bounding box — cuando haga falta, se detecta ese punto por muestreo de color/alpha
  sobre la imagen en un `<canvas>`, no a ojo.

### Tipografías
- Máximo dos familias por proyecto: una "display" (títulos grandes, expresiva) y una
  "text" (cuerpo, UI, labels). Se definen como variables CSS (`--font-display`,
  `--font-text`) y se usan siempre a través de esas variables, nunca hardcodeadas
  sección por sección.
- Cargar **solo los pesos que efectivamente se usan** (declarados explícitamente en
  el link de Google Fonts / `@font-face`). Si se agrega un peso nuevo en el diseño,
  se sincroniza también el import.
- La cantidad de líneas de cada bloque de texto (título, bajada, descripciones) es
  un requisito de diseño tan importante como el tamaño de fuente: si la referencia
  muestra un título en 2 líneas, el resultado debe tener exactamente 2 líneas a la
  medida de referencia (con saltos forzados o `max-width` ajustado), no 1 ni 3.
- Interlineado y tracking se ajustan para que el bloque de texto "abrace" el mismo
  volumen que en la referencia (títulos grandes suelen llevar `line-height` bajo y
  tracking levemente negativo).

### Uso del color
- Paleta acotada y con **rol semántico fijo** por variable: fondo, texto principal,
  acento, color "muted"/transición, colores secundarios de soporte. Se declaran una
  sola vez en `:root` y se referencian siempre por variable, nunca por hex suelto
  repetido en reglas distintas.
- El color de acento se reserva para lo que realmente necesita destacar (kickers,
  CTAs, un fragmento de texto puntual). Si todo es acento, nada lo es.
- Los estados (hover, color inicial vs. final de una animación de reveal, progreso
  de una barra/conector) se definen como transición explícita entre dos variables
  de color conocidas, no como colores improvisados a mitad de camino.

### Consistencia entre secciones
- Un mismo componente (chip, botón, card, separador) usa el mismo patrón de estilos
  en todas las secciones donde aparece, salvo diferencia de diseño explícita.
- Fondos oscuros y claros alternan según lo defina el diseño de referencia, pero la
  paleta de texto/acento se mantiene coherente sobre ambos (mismo acento, contraste
  adaptado).
- Los patrones de animación (reveal por scroll, hover con desplazamiento + fade,
  scroll-jacking) se reutilizan con la misma "personalidad" (misma curva de easing,
  mismo throttling) en toda la página, no se reinventan por sección.

---

## 2. Criterios de implementación (prompts para Claude Code / Cursor)

### Estructura de un buen prompt
1. **Objetivo y alcance**: qué se entrega (archivos concretos), en qué tecnología
   (ej. "vanilla, sin frameworks"), y el criterio rector ("fiel a la imagen de
   referencia adjunta").
2. **Imagen(es) de referencia siempre adjuntas.** Un prompt de diseño sin imagen de
   referencia es un prompt incompleto — el texto solo no alcanza para pixel-perfect.
3. **Artboard/ancho base explícito**: a qué ancho de referencia (ej. 1920px) deben
   coincidir exactamente las medidas, y cómo debe escalar por debajo de ese ancho.
4. **Paleta** con hex exactos y su rol (no "un naranja", sino `--color-accent:
   #E74F26`).
5. **Tipografías** con nombre exacto de familia, pesos exactos, y el snippet de
   import literal (Google Fonts u otro) para pegar tal cual — evita que el modelo
   "adivine" un nombre de familia parecido.
6. **Contenido textual exacto**, con los cortes de línea deseados explicitados
   cuando la cantidad de líneas importa ("forzá el salto en estos puntos: ...").
7. **Medidas exactas** (tamaños de fuente, distancias, dimensiones de imagen) tomadas
   del diseño de referencia — no rangos, no aproximaciones.
8. **Comportamiento/interacción** descrito paso a paso cuando es una animación o
   mecánica no trivial (parallax, scroll-jacking, reveal por scroll): qué dispara el
   efecto, qué fórmula de progreso usa, dónde empieza y dónde termina exactamente.
9. **Restricciones explícitas**: qué no debe romperse, pisarse o cambiar ("los
   textos no deben pisar nunca la imagen X", "no introduzcas librerías nuevas").
10. **Checklist de verificación final** al pie del prompt, para que el propio modelo
    pueda autoevaluar el resultado contra la referencia antes de darlo por terminado.

### Qué información es imprescindible para pixel-perfect
- Ancho (y si aplica, alto) del artboard de referencia.
- Hex exacto de cada color usado y su rol.
- Nombre exacto de familia tipográfica + pesos + snippet de carga.
- Tamaño en px de cada bloque de texto relevante, a la medida de referencia.
- Cantidad de líneas esperada en cada bloque de texto largo.
- Distancias entre elementos (no solo tamaños absolutos).
- Nombre y dimensiones de cada asset, y su ruta/convención de nomenclatura.
- Comportamiento exacto de cualquier animación (qué la dispara, fórmula de
  progreso, estado inicial y final).
- Qué SÍ existe en la referencia y qué queda deliberadamente fuera de alcance del
  prompt (para no generar secciones o elementos inventados).

### Cómo detectar información faltante
- Antes de implementar, listar mentalmente (o en un archivo de notas) cada dato de
  la sección 2.2 anterior. Si alguno falta (color sin hex, tipografía sin peso,
  texto sin cantidad de líneas objetivo), es una laguna a resolver antes de escribir
  código — no a rellenar por intuición.
- Si el contenido textual/numérico del prompt **contradice** lo que muestra la
  imagen de referencia (ej. un precio distinto), no se resuelve la contradicción por
  cuenta propia: se implementa con el dato más explícito disponible y se dejan
  registradas ambas versiones como pendiente de confirmación (ver sección
  "Pendientes" del CLAUDE.md del proyecto).
- Si una sección del menú/nav no tiene contenido ni referencia visual todavía, se
  deja el link/anchor preparado pero no se inventa el contenido de esa sección.

### Cómo corregir prompts ambiguos o contradictorios
- Un prompt de ajuste **no reescribe todo**: acota explícitamente el alcance
  ("no rehagas todo, corregí solo lo indicado") y lista los cambios como una lista
  numerada de puntos independientes, cada uno verificable por separado.
- Cuando se corrige un bug visual puntual (fuente que no carga, texto que pisa una
  imagen, efecto roto), el prompt separa: (a) diagnóstico del problema tal como se
  ve, (b) causa probable, (c) pasos concretos de corrección, (d) qué NO tocar
  ("no toques el efecto de X, ya funciona").
- Si el prompt original tenía una medida que después se corrige (ej. cambia el
  ancho de artboard de 1440 a 1920), el prompt de corrección declara el valor viejo
  y el nuevo explícitamente, para que quede claro que es un cambio de base y no un
  agregado.
- Los prompts de corrección terminan con un párrafo de "Verificación final" que
  describe cómo comprobar que la corrección quedó bien (a qué ancho de ventana
  comparar, qué cosas puntuales mirar).

---

## 3. Criterios de desarrollo

### Organización del código
- Proyecto vanilla simple: `index.html` / `styles.css` / `script.js` separados,
  cada uno con un bloque de comentario superior que resume su propósito y
  convenciones (unidad de escalado, patrón de animaciones, etc.).
- El CSS se organiza en bloques por sección, delimitados con un comentario banner
  (`/* ===== NOMBRE DE SECCIÓN ===== */`), en el mismo orden en que las secciones
  aparecen en el DOM. Dentro de cada bloque: variables/reset global primero, luego
  layout, luego estados (hover, mobile).
- El JS vive en un único IIFE con `'use strict'`. Cada efecto/sección tiene su
  propia función `initNombreSeccion()`, y una función `init()` final las llama a
  todas. Nada de lógica de una sección mezclada dentro de la función de otra.
- Flags globales que dependen del viewport o preferencias del usuario
  (`isMobile`, `reduceMotion`) se calculan **una sola vez** al cargar el script con
  `matchMedia`, no en cada handler de scroll/resize.
- Un archivo `CLAUDE.md` (o equivalente) en la raíz del proyecto documenta: el
  criterio de escalado, la paleta, las tipografías, el inventario de assets, el
  estado de cada sección (construida / pendiente) y las convenciones de trabajo. Se
  mantiene actualizado a medida que el proyecto avanza — es la fuente de verdad para
  retomar el trabajo en una sesión nueva.

### Reutilización de componentes
- Cualquier patrón visual que se repite (card, chip, botón pill, separador
  animado) se implementa como una clase reutilizable con modificadores (BEM-like:
  `bloque__elemento--modificador`), no copiada y pegada con estilos inline distintos
  cada vez.
- Los helpers de JS genéricos (`clamp(v, min, max)`, throttle por `requestAnimationFrame`,
  cálculo de progreso de scroll) se escriben una vez y se reutilizan desde cada
  `init*`, no se reimplementan por sección.
- Las animaciones basadas en "progreso de scroll" (reveal de texto, scroll-jacking,
  conectores que se rellenan) comparten la misma fórmula base de progreso
  (`clamp(-rect.top, 0, total) / total`) — un solo patrón mental para todas.

### Código limpio, modular y fácil de mantener
- Comentarios explican **el porqué**, no el qué (ej. por qué se usa `overflow-x:
  clip` en vez de `hidden` para no romper `position: sticky` — no "esto oculta el
  overflow").
- Nada de magia: cada número "raro" en el CSS (una distancia, un multiplicador de
  velocidad de parallax) tiene, si no es evidente, un comentario breve de a qué
  corresponde en el diseño de referencia.
- Guardar, dentro del propio `CLAUDE.md` del proyecto, una sección de "pendientes /
  a confirmar" con cualquier dato ambiguo o sección sin construir — evita que se
  pierda ese contexto entre sesiones.

### Uso de animaciones
- Todo listener de `scroll` (o `resize` costoso) va throttleado con
  `requestAnimationFrame`, usando un flag `ticking` para no encolar más de un frame
  pendiente.
- Los efectos "pesados" (parallax multi-capa, scroll-jacking, pinned sections) se
  activan solo cuando el viewport lo soporta bien; en breakpoints chicos se
  simplifican o desactivan explícitamente (ver sección 4), nunca se dejan corriendo
  "a ver si andan".
- Se respeta `prefers-reduced-motion`: si el usuario lo pide, las animaciones se
  atenúan o se saltean.
- Cada animación tiene un inicio y un final matemáticamente definidos (no
  "aproximadamente cuando se ve bien"): a qué progreso arranca, a qué progreso
  termina, qué pasa exactamente en cada extremo.

### Optimización del rendimiento
- Imágenes en el tamaño real que se muestran (no imágenes gigantes escaladas por
  CSS) y con nombre/formato consistente.
- Transformaciones animadas usan `transform`/`opacity` (GPU-friendly), no
  propiedades que disparan reflow (`top`, `width`, `margin`) en cada frame.
- Los cálculos costosos de layout (`getBoundingClientRect`, `offsetHeight`) se
  hacen lo mínimo posible por frame, no repetidos innecesariamente dentro del mismo
  handler.

### Accesibilidad y buenas prácticas
- HTML semántico siempre: `header`, `nav`, `main`, `section`, `footer` en vez de
  `div` genérico donde corresponda.
- `alt` descriptivo en toda imagen con contenido informativo; `alt=""` en imágenes
  puramente decorativas.
- Contraste de texto verificado sobre cada fondo (claro y oscuro) de la paleta.
- Los links del menú a secciones internas usan anchors reales (`href="#seccion"`)
  con `scroll-behavior: smooth`, no solo JS.

---

## 4. Responsive — prioridad alta (mobile-first)

> Aprendizaje del proyecto anterior: se partió de un artboard desktop fijo (ancho
> de referencia grande) con una unidad de escalado fluida hacia abajo y un
> breakpoint único donde se "apagaban" los efectos pesados. Funcionó, pero el
> enfoque correcto hacia adelante es **invertir el orden de trabajo: diseñar y
> construir primero la experiencia mobile, y expandir hacia tablet/desktop**, no al
> revés. Esta sección es la política a seguir de ahora en más.

- **Mobile-first real**: los estilos base (sin media query) son los de mobile;
  tablet y desktop se agregan con `min-width` hacia arriba, no al revés.
- Cada sección se piensa primero en el ancho más chico soportado: qué se apila, qué
  se oculta, qué cambia de tamaño de fuente, antes de pensar cómo se ve en 1920px.
- La calidad visual y la experiencia de usuario deben ser equivalentes en todos los
  breakpoints — mobile no es "la versión pobre", es una composición adaptada con la
  misma jerarquía e intención.
- Layout con **Flexbox/Grid** y unidades relativas (`%`, `vw`, `rem`, `clamp()`)
  como default; medidas fijas en `px` solo para detalles que realmente deben ser
  fijos (ej. grosor de un borde de 1px), nunca para anchos de bloques de contenido.
- Tipografía y espaciados fluidos con `clamp(min, preferido, max)` en vez de saltos
  bruscos entre breakpoints, salvo que el propio diseño de referencia pida un salto
  discreto.
- Prohibido: overflow horizontal no intencional, texto cortado o solapado,
  imágenes que se deforman, elementos que se superponen al achicar la ventana.
  Verificar explícitamente en al menos 3 anchos (mobile ~375px, tablet ~768px,
  desktop ~1440px+) antes de dar una sección por terminada.
- Efectos "pesados" (parallax multi-capa, scroll-jacking, pinned sections) se
  **degradan con criterio** en pantallas táctiles/chicas: se simplifican a scroll
  manual o se desactivan, nunca se dejan rotos ni generan scroll-jacking sobre
  gestos táctiles nativos (eso rompe la usabilidad en mobile).
- La jerarquía visual del diseño original (qué es lo más importante, qué se lee
  primero) se preserva en todos los breakpoints, aunque el layout cambie de
  horizontal a vertical o de multi-columna a una sola columna.
- Componentes flexibles y reutilizables: un mismo componente (card, chip, nav) debe
  poder adaptarse por CSS a su contenedor sin necesitar una versión de markup
  distinta por breakpoint, salvo casos justificados (ej. menú hamburguesa vs. menú
  horizontal).
- **Saltos de línea forzados (`<br>`) que se ocultan en mobile con `display:
  none`**: si el `<br>` no tiene un espacio adyacente en el HTML (ej.
  `...grupos y<br>tomar...`), al ocultarlo las palabras quedan pegadas
  (`ytomar`). Dejar siempre un espacio junto al `<br>` (`...grupos y<br>
  tomar...`) para que el reflow en mobile no rompa el texto.

---

## 5. Checklist antes de dar una sección por terminada

**Fidelidad al diseño**
- [ ] Coincide con la imagen de referencia a su ancho base (colores, tipografías,
      tamaños, distancias medidas — no a ojo).
- [ ] La cantidad de líneas de cada bloque de texto coincide con la referencia.
- [ ] Ningún texto se superpone a una imagen/elemento donde no debería.
- [ ] Los assets usados son los correctos, con la ruta/nomenclatura acordada.

**Responsive**
- [ ] Revisado en mobile, tablet y desktop (al menos 3 anchos reales, no solo
      redimensionando un poco la ventana desktop).
- [ ] Sin overflow horizontal, solapamientos, cortes de texto ni imágenes
      deformadas en ningún ancho.
- [ ] Los efectos pesados están simplificados/desactivados donde corresponde en
      mobile, y la sección sigue siendo usable por gesto táctil.
- [ ] La jerarquía visual se mantiene reconocible en todos los breakpoints.

**Accesibilidad**
- [ ] HTML semántico (`header`, `nav`, `main`, `section`).
- [ ] `alt` correcto en todas las imágenes.
- [ ] Contraste de texto verificado sobre cada fondo usado.
- [ ] Navegación por teclado no rota (focus visible, orden lógico).

**Rendimiento**
- [ ] Animaciones vía `transform`/`opacity`, listeners de scroll throttleados con
      `requestAnimationFrame`.
- [ ] Imágenes en tamaño/formato adecuado, no sobredimensionadas.
- [ ] Sin cálculos de layout redundantes dentro de un mismo frame de animación.

**Limpieza del código**
- [ ] Sin estilos/JS muertos ni comentados "por las dudas".
- [ ] Nombres de clases consistentes con el patrón usado en el resto del proyecto.
- [ ] Comentarios explican decisiones no obvias, no repiten lo que el código ya
      dice.

**Reutilización de componentes**
- [ ] Ningún patrón visual repetido está duplicado con estilos inline distintos;
      usa una clase/componente común.
- [ ] Los helpers de JS existentes se reutilizaron en vez de reescribirse.

**Consistencia con el resto del proyecto**
- [ ] Misma paleta, tipografías y unidad de escalado que las demás secciones.
- [ ] Mismo criterio de espaciados y jerarquía que el resto del sitio.
- [ ] El `CLAUDE.md` del proyecto quedó actualizado (sección construida, pendientes
      si los hay).

---

## 6. Buenas prácticas — resumen para aplicar automáticamente

1. Sin imagen de referencia, no hay pixel-perfect: pedila siempre antes de
   implementar detalle visual fino.
2. Medir, no estimar. Toda distancia y tamaño sale de la referencia, no de la
   intuición.
3. Definir explícitamente color, tipografía (familia + peso) y cantidad de líneas
   de cada bloque de texto relevante — son tan parte del diseño como el layout.
4. Trabajar mobile-first: base = mobile, se expande hacia arriba con `min-width`.
5. Componentizar y nombrar con un patrón consistente (BEM-like) desde el primer
   commit, no refactorizar "después".
6. Un helper (`clamp`, throttle rAF, cálculo de progreso de scroll) se escribe una
   vez y se reutiliza siempre.
7. Toda animación por scroll se throttlea con `requestAnimationFrame` y respeta
   `prefers-reduced-motion`.
8. Los efectos pesados se degradan con criterio en mobile — nunca se dejan rotos ni
   interfieren con el scroll táctil nativo.
9. Los prompts de corrección acotan el alcance explícitamente ("no rehagas todo") y
   listan cambios verificables uno por uno.
10. Ante datos contradictorios o faltantes, no se inventa: se implementa con el dato
    más confiable disponible y se deja registrado como pendiente de confirmación.
11. El `CLAUDE.md` del proyecto se mantiene vivo: paleta, tipografías, unidad de
    escalado, inventario de assets, estado de secciones y pendientes — es la memoria
    del proyecto entre sesiones.
12. Antes de cerrar una sección, pasar la checklist completa (sección 5) — fidelidad,
    responsive, accesibilidad, rendimiento, limpieza y consistencia — no solo "se ve
    bien en mi pantalla".

---

## 7. Estado del proyecto — Página de detalle Cúspides

> Esta sección es específica de este proyecto (no metodológica): se actualiza a
> medida que se agregan secciones.

### Arquitectura
- Artboard de referencia: **1920×1080px**. Escalado fluido con `--u`:
  `clamp(0.4px, 0.0520833vw, 1px)`. El piso se corrigió de `0.5px` (valor de la
  Home) a `0.4px` porque `0.5px` dejaba de escalar recién por debajo de 960px
  (0.0520833vw = 0.5px a 960px), generando una "zona muerta" entre el breakpoint
  mobile (768px) y 960px donde elementos de ancho fijo grande (ej. `.info__bar`,
  1597px de referencia) podían desbordar el viewport porque `--u` ya no se
  achicaba más. `0.4px` = 768/1920 exacto, así la escala fluida llega intacta
  hasta el propio breakpoint, sin zona muerta. **Este cambio es propio de esta
  página**, no se replicó en la Home (`tpweb prueba2`) — confirmar si conviene
  aplicarlo ahí también si aparece el mismo síntoma.
- Breakpoint mobile: `@media (max-width: 768px)`, con frame centrado de 414px de
  ancho (`--hu`) — **mismo patrón que la Home**, para que Nav y Hero compartan el
  mismo "marco" en todo el rango 415–768px.
- Header/Nav y botón CTA (`.cta`) son el mismo componente de la Home, copiado sin
  modificar (estilos, comportamiento del scroll y animaciones de hover intactos).
  `.grid-texture` y `.hero__fade` también son componentes reutilizados de la Home.
- **Grupos de ítems repetidos = flex centrado, no posición absoluta con offsets
  fijos.** Corregido después de que la barra de Información, "Lo que vas a
  aprender", "Equipamiento" y las cards de "Equipo" quedaran pegadas al borde
  izquierdo en vez de centradas (y sin re-centrarse en ventanas >1920px, donde
  `--u` se clampea a 1px y todo lo que estaba en `left: Npx` se queda fijo cerca
  del borde izquierdo). Patrón: el contenedor que agrupa los ítems repetidos usa
  `display:flex; justify-content:center; flex-wrap:wrap; gap:...` y ocupa el
  ancho completo de su sección (`left:0; right:0`, no un `width` fijo con `left`
  fijo) — así los ítems se centran como grupo a cualquier ancho, y wrapean en vez
  de desbordar en pantallas angostas. Los headers de cada sección (kicker+título+
  bajada) **no** se tocaron, siguen con su posicionamiento absoluto original.
- **Segunda vuelta de este mismo fix (bloques de ancho fijo, no solo flex-row):**
  quedaron dos casos que el fix anterior no cubría bien:
  - `.info__bar`: la barra en sí (no solo los items adentro) tenía `left: 161px`
    fijo en vez de estar centrada como bloque. Se cambió a
    `left:50%; transform:translateX(-50%)` (161 y 162 -el margen derecho a
    1920px- eran casi iguales, o sea el diseño ya la pensaba centrada).
  - **Equipamiento volvió a la composición dispersa (flat-lay)**: el fix
    anterior lo había simplificado a una fila única centrada
    (`display:flex; justify-content:center`), pero eso rompía la composición
    2D de la referencia (ítems a distinta altura, no en fila). Se revirtió a
    `left`/`top` absolutos por ítem (igual que la versión original), pero
    ahora relativos a un `.equip__field` de **ancho/alto fijo** (`1565×468px`,
    el bounding box exacto del flat-lay) centrado con
    `left:50%; transform:translateX(-50%)`, en vez de relativos al borde
    izquierdo de toda la sección (`inset:0`, que era el bug original: dejaba
    la composición pegada a la izquierda en vez de centrada). Este patrón
    -contenedor de tamaño fijo centrado por transform, con los hijos
    absolutos relativos a ÉL- es el que corresponde para cualquier
    composición 2D no uniforme que necesite además recentrarse; el patrón
    `flex + justify-content:center` del punto anterior solo sirve para filas
    de ítems con la misma alineación vertical.

### Paleta y tipografías usadas en esta página
- `--color-bg: #F9F7F5` · `--color-dark: #27221C` · `--color-accent: #E74F26`
- Bricolage Grotesque Regular (400) → título. Fustat Medium (500) → bajada. Fustat
  SemiBold (600) → nav y botón. Mismas variables `--font-display` / `--font-text`
  que la Home.

### Assets
- `assets/imagenhero.png` (1920×1080, imagen de fondo del hero de esta página).
- `assets/marca.png`, `assets/flechacta.png` — **copiados tal cual** desde
  `tpweb prueba2/assets/` (recursos del componente Nav/Button de la Home).
- `assets/piolet 1.png` (177×321), `assets/mosqueton 1.png` (157×232),
  `assets/gafas 1.png` (271×112), `assets/cuerda 1.png` (205×225),
  `assets/arnes 1.png` (256×211), `assets/crampones 1.png` (243×169),
  `assets/casco 1.png` (256×294) — PNGs independientes de la sección
  "Equipamiento", provistos por el usuario.
- `assets/santiagodetalle.png`, `assets/juana.png`, `assets/marcos.png`
  (361×526/528) — fotos de las 3 cards de "Equipo", provistas por el
  usuario ya recortadas al tamaño exacto del componente `.miembro`.
- `assets/instagram.png`, `assets/tiktok.png`, `assets/facebook.png`
  (29×29) — **copiados tal cual** desde `tpweb prueba2/assets/` (íconos
  de redes del footer).

### Secciones ya construidas
1. **Hero** (`#inicio`): imagen de fondo `imagenhero.png` + grilla + degradado
   (componentes reutilizados), título en 2 líneas forzadas, bajada en 3 líneas
   forzadas, botón CTA reutilizado. Todas las medidas verificadas a 1920px contra
   los valores exactos dados (posiciones L/T/R/B de título, bajada y botón).
2. **Información** (`#informacion`): barra oscura con 4 datos (Duración,
   Modalidad, Vacantes, Nivel requerido) + botón "Quiero postularme". El botón
   reutiliza el componente `.curso__btn` ("Ver curso") de la Home vía el
   modificador `.curso__btn--postular`. Verificado a 1920px (bar 1597×118 en
   161/136, botón 226.18×55.18 en top 307, centrado) y en mobile 375/768px
   (bar 307.68×365.07 centrada, botón mismo tamaño fijo sin escalar, gap 44px).
3. **Datos** (`#datos`, antes llamada "Cronograma" — renombrada al construirse
   la sección 4 para no chocar de nombre con ella): título "LO QUE VAS A
   APRENDER" + fila de 4 íconos (tamaños individuales, gaps irregulares
   318/310/324px entre ellos) con título y descripción (3 líneas forzadas)
   debajo de cada uno. Reutiliza el mismo fondo/grilla de "Información" y la
   animación de hover de `.escuela__icon` de la Home (`scale(1.08)` sobre el
   ícono, vía `.datos__item:hover`). Verificado a 1920px: título 80px/400 en
   (472,126); íconos en top:310 con los left exactos (562 / 964 / 1348 /
   1756); gaps ícono→título 34px y título→bajada 27px exactos; hover
   confirmado (84px → 90.71px = ×1.08). Todas las clases pasaron de
   `.crono*` a `.datos*` (mismos estilos, solo cambió el nombre).
4. **Cronograma** (`#cronograma`): encabezado kicker+título+bajada — mismo
   layout que `.cursos__header` de la Home (`.crono__header`/`.crono__intro`/
   `.crono__lead`, flex-end, gap 28/200px), **sin cambios respecto a la
   versión anterior**. El cuerpo **ya NO es el acordeón de 4 ítems** (ver
   historial más abajo) — se reemplazó por completo por **4 cards apilables
   con scroll** (`.crono__stack` > `.crono-card--01..04`), animadas con
   **GSAP + ScrollTrigger** (única sección del sitio que usa una librería
   externa — excepción puntual y explícita al criterio general "vanilla, sin
   frameworks" del proyecto; cargada vía CDN en `detalle.html`, versión fijada
   `3.12.5`).
   **Mecanismo** (`initCronograma`, `detalle.js`): un solo `ScrollTrigger`
   (`pin:true, scrub:true`) sobre `.crono` — la sección completa (header +
   stack) queda fija en pantalla mientras dura el scroll. Las cards 02/03/04
   arrancan trasladadas (`y`) fuera de vista por debajo del contenedor
   (clippeadas por el `overflow:hidden` de `.crono__stack`) y se deslizan
   hacia arriba una por vez —nunca dos a la vez, GSAP encadena los `.to()`
   secuencialmente por default, con labels `card2`/`card3`/`card4`— hasta
   tapar el cuerpo de la card anterior, dejando visible solo su franja
   superior (el número). Ninguna card cambia de tamaño ni de posición
   propia una vez terminada su animación, solo se superponen (z-index
   creciente). El offset de reposo de cada card (dónde queda su franja
   visible) se **mide en el DOM real** (distancia entre el borde superior de
   la card y el borde inferior de su número) en vez de hardcodear una
   proporción — se adapta solo a cualquier breakpoint sin duplicar lógica
   entre desktop/mobile. Se recalcula todo (`build()`) en cada `resize`
   (debounced 200ms) + `ScrollTrigger.refresh()`.
   **Fallback estático** (sin GSAP/ScrollTrigger cargado —ej. sin conexión a
   la CDN— o con `prefers-reduced-motion`): `initCronograma` agrega
   `.crono__stack--static` y quita todos los `aria-hidden` — las 4 cards se
   muestran apiladas en flujo normal, completamente legibles, sin animación
   ni dependencia del scroll-jacking.
   **Contenido/color de cada card** (medidas de referencia: 510px de ancho
   máximo, 341px de alto mínimo, radio 15px, padding 42px, número 70px
   Fustat Medium, título 35px Fustat SemiBold, meses 22px Fustat Medium,
   descripción 16px Fustat Medium — **en px literales, sin `var(--u)`**: a
   pedido explícito, la card mantiene esta misma jerarquía tipográfica
   idéntica en desktop, tablet y mobile, sin ninguna media query propia; ver
   nota "tipografía de la card ya NO escala por breakpoint" en
   "Pendientes"). 01 "Diseño de expediciones" (Meses 1-2, fondo `--color-bg`), 02
   "Logísitica y operación" (Meses 3-4, fondo `#D8E5EC` — mismo celeste ya
   usado en las cards laterales de "Cursos" de la Home, no un hex nuevo), 03
   "Gestión en terreno" (Meses 5-6, fondo `--color-accent`), 04 "Expedición
   final" (Meses 7-8, fondo `--color-bg`). Texto en `--color-dark` en las 4
   -incluida la naranja, sin dato de contraste específico pedido, ver
   "Pendientes"-. El typo "Logísitica" (por "Logística") viene tal cual del
   pedido y de la referencia visual, se mantuvo sin corregir.
   **Padding de sección reusable**: se introdujeron `--section-padding-desktop:
   100px` / `--section-padding-mobile: 16px` en el `:root` de `detalle.css`
   (pensadas para reusarse en secciones futuras de esta página, no solo
   Cronograma) y se aplicaron al padding lateral de `.crono`; el resto de
   las secciones existentes no se tocó.
5. **Registros del proceso** (`#registros`): galería marquee infinita de 8
   fotos de proceso/detrás de escena. Header (`.registros__header`)
   **centrado** -única sección de la página con este alineamiento, el
   resto usa headers a la izquierda-, mismo padding lateral que el resto
   del sitio (`--section-padding-desktop`/`--section-padding-mobile`,
   introducidas en la sección anterior). Título en Bricolage **SemiBold
   (600)** -único título de la página con este peso; el resto usa
   Medium/500-, por lo que se sumó el peso 600 de Bricolage Grotesque al
   `<link>` de Google Fonts (antes solo cargaba 400).
   La fila de imágenes (`.registros__marquee` > `.registros__track` > 16
   `<img>`) es **full-bleed**: `.registros` no tiene padding horizontal
   propio, así que ya ocupa el 100% del viewport sin ningún truco de
   "breakout" con márgenes negativos -no hace falta, no hay ningún
   wrapper con `max-width` por encima que la esté conteniendo-.
   **Loop infinito 100% CSS, sin JS**: el set de 8 imágenes
   (`imag1carrousel.png`...`imag8carrousel.png`, impares 609×500,
   pares 609×449, alternadas, `align-items:flex-start` para el efecto
   "escalón") se duplica una vez en el HTML (16 `<img>` en total) y el
   track se anima con `@keyframes` a `translateX(-50%)` sobre un
   `width:max-content` (el ancho real de las 16 imágenes) — así `-50%`
   equivale matemáticamente al ancho de UN set exacto, dando un loop
   perfecto sin medir nada en runtime. Un solo set (~5200px @1920) ya
   cubre con margen cualquier viewport real -incluso 4K/5K-, así que no
   hizo falta un tercer set (la duplicación simple ya alcanza). Pausa en
   hover vía `animation-play-state:paused` puro CSS (retoma del mismo
   punto exacto, comportamiento nativo del navegador) y se detiene por
   completo con `prefers-reduced-motion` (otro `@media` puro CSS). Las 8
   imágenes duplicadas llevan `alt=""` + `aria-hidden="true"` para no
   duplicar contenido de cara a un lector de pantalla; las 8 originales
   llevan `alt` descriptivo (no hay copy specífico dado por el prompt
   para cada foto — se escribieron descripciones genéricas coherentes
   con la temática "detrás de escena", ver "Pendientes").
   Todas las medidas (ancho/alto de imagen, gap, radio) usan
   `calc(N*var(--u))` -a diferencia de las cards de "Cronograma", acá SÍ
   se pidió escalado fluido proporcional-, así que no hizo falta ninguna
   media query para la fila de imágenes; el único ajuste mobile es el
   padding lateral del header (pasa a `--section-padding-mobile`) y el
   tamaño de kicker/título (14px/11vw, mismo criterio que el resto de
   los títulos de la página en mobile).
6. **Equipo** (`#equipo`): **reposicionada** — ahora va inmediatamente
   después de "Registros del proceso" (antes iba después de
   "Equipamiento", justo antes del CTA final); pedido explícito para
   que coincida con el orden de una referencia visual. El bloque de CSS
   en `detalle.css` no se movió (el orden del CSS no importa, solo el
   del HTML). Encabezado — mismo componente que `.equipo__header` de la
   Home, **sin renombrar** (esta sí es la sección "Equipo" real, a
   diferencia de "Equipamiento" que tuvo que renombrar el suyo a
   `.equip__*`); título forzado a 2 líneas ("APRENDÉ DE" / "PROFESIONALES",
   antes 1 sola línea) y fondo pasado de `#CADDE8` (azulado,
   inconsistente) a `var(--color-bg)` + `.grid-texture` -mismo fondo
   claro con grilla que el resto de las secciones de esta página, como
   "Registros del proceso"-.
   3 cards de profesores, componente `.miembro` reutilizado (foto de
   fondo + botón +/− que despliega un panel oscuro semitransparente
   deslizándose desde el borde inferior de la card), toggle
   (`initEquipo()`, detalle.js) **sin tocar**, cada card independiente
   (no es acordeón: pueden quedar varias abiertas a la vez). **Rediseño
   de card** (sesión posterior, sobre 2 imágenes de referencia que en
   realidad eran para esta sección, no para la Home — ver "Pendientes"
   para el historial completo de esa confusión):
   - Nombre (`.miembro__label`, formato `[ NOMBRE ]`) pasó a estar
     **siempre visible** en la esquina superior izquierda con un scrim
     (`.miembro__scrim`) detrás — antes vivía dentro del panel, oculto
     hasta expandir.
   - Panel (`.miembro__popup`) ya **sin certificaciones** (se
     eliminaron `.miembro__cert-label`/`.miembro__cert-list` del HTML y
     CSS) — solo cargo + descripción (con un `|` inicial literal). Alto
     reducido de `447px` fijo a `45%` de la card (antes ~85%), border-radius
     ahora **solo en las esquinas inferiores** (`0 0 15px 15px`) en vez
     de las 4 -las de arriba flotan en la mitad de la foto y deben
     quedar cuadradas, "tipo telón"-.
   - Radio unificado card/foto/panel: `37px` → **15px** en toda la
     card (antes `.miembro`/`.miembro__popup` usaban 37px).
   - Botón +/− movido de la esquina **superior** derecha (25px de
     margen) a la **inferior** derecha (15px de margen), sigue por
     encima del panel en z-index (usable con la card expandida).
   - Contenido actualizado: Card 1 sigue "SANTIAGO FERRER" / Director
     Técnico (sin cambios de copy). Card 2 pasó de "JUANA PEREZ" /
     Instructora de Alpinismo a **"MARCOS AGUIRRE" / Preparador
     Físico**. Card 3 pasó de "MARCOS ÁVILA" / Preparador Físico a
     **"LUCÍA BENITEZ" / Instructora de Seguridad**. Las 3 fotos
     (`santiagodetalle.png`/`juana.png`/`marcos.png`) se reemplazaron
     por `cardequipo1.png`/`cardequipo2.png`/`cardequipo3.png` —
     **estos 3 archivos NO existen en `/assets`** (mismo problema ya
     detectado en la sesión revertida de la Home, el pedido decía "ya
     existen" pero no se encontraron en disco); las fotos van a verse
     rotas hasta que se agreguen. Las viejas quedaron sin usar, no se
     borraron del disco.
   - **Mobile: se agregó un carrusel con scroll-snap + dots**
     (`.equipo__grid`/`.equipo__dots`, `initEquipoDots()` en
     detalle.js) donde antes había una columna apilada simple — pedido
     explícito de "mantener el comportamiento responsive ya definido"
     de la sesión anterior. Esta página no tiene ningún componente de
     carrusel propio del que copiar (a diferencia de la Home, que tiene
     `.cursos__grid`/`initCursosDots()`) así que el mecanismo se
     replicó desde cero acá, con el mismo patrón genérico (scroll-snap
     nativo, sin JS de swipe, cards a `88vw`, dots que siguen la card
     más centrada). Breakpoint usado: `768px` (el real de esta página,
     confirmado en el resto de `detalle.js`/`detalle.css`).
   - Header (`.equipo__header`) pasó de `align-items:flex-end` a
     `flex-start` + `margin-top` en `.equipo__lead` (mismo valor y
     mismo criterio de medición que el usado para este mismo ajuste en
     la Home, delta verificado ~2px a 1920px) para que la bajada quede
     alineada con el borde superior del título, no el del kicker.
   - Verificado con `getBoundingClientRect`/`getComputedStyle`: orden de
     secciones correcto (`registros`→`equipo`→`equipamiento`), fondo
     `rgb(249,247,245)`, radio de card exactamente `15px` a 1920px,
     botón a ~15px de los bordes inferior/derecho de la foto, apertura
     independiente confirmada (cards 1 y 3 abiertas sin afectar la 2),
     carrusel mobile activo (`overflow-x:auto`+`scroll-snap-type:x
     mandatory`) con 3 dots generados a 390px, sin overflow horizontal
     de página.
7. **Testimonios** (`#testimonios`): carrusel de 2 columnas — va
   inmediatamente después de "Equipo", antes de "Equipamiento". Imagen
   fija (906×885 @1920, dato explícito) a la izquierda con radio SOLO
   en las esquinas derechas (`.testimonios__img`, `border-radius:0 15px
   15px 0`) — las izquierdas quedan rectas contra el borde del
   viewport. Panel oscuro (`var(--color-dark)`, `#27221C`) a la
   derecha, **fluido** (sin ancho fijo, `flex:1`); `.testimonios__inner`
   acota el contenido a `900px` de ancho @1920 (dato ESTIMADO, ver
   "Pendientes" — un primer intento de `750px` daba líneas visiblemente
   más angostas que la referencia, ~25 caracteres en vez de ~38-40) y
   aplica el margen izquierdo de `87px` pedido a TODOS los elementos
   del panel (label/comillas/testimonio/línea/nombre/flechas), todos
   hijos de ese mismo wrapper.
   **Flechas**: `.exp__arrow`/`.exp__nav` de "Algunos resultados" del
   Home, **copiadas 1:1 en detalle.css** (esta página no importa
   `style.css`, así que reusar la clase por nombre no alcanza — hay que
   copiar también el CSS, mismo patrón que `.miembro` en su momento).
   Sin cambios de color: el fondo de este panel ya es el mismo
   `var(--color-dark)` contra el que el componente funciona en el Home.
   **Contenido dinámico** (imagen/testimonio/nombre) manejado por
   `initTestimonios()` (detalle.js), con el mismo patrón de "ignorar
   clicks durante la transición" que ya usa `initExperiencias()` del
   Home (flag `animating` + botones `disabled`), pero el lock dura lo
   que tarda la línea más lenta en terminar (calculado, no un valor
   fijo). Mecanismo de reveal por línea (`buildLines()`): como el salto
   de línea real depende del ancho renderizado (responsive), no se
   puede hardcodear "línea 1/línea 2..." — se envuelve cada palabra en
   un `<span>`, se dejan caer en flujo normal dentro del contenedor
   final (misma fuente/ancho), se agrupan por `offsetTop` (mismo top =
   misma línea) y se reconstruye el contenido como una lista de
   `.testimonios__line` (clip, `overflow:hidden`) >
   `.testimonios__line-inner` (el que trasladada, `translateY(110%)
   → 0`). Cada línea anima con un `transition-delay` escalonado
   (`80ms` por línea); el nombre usa el mismo mecanismo con un delay
   base extra (`150ms`) para entrar "justo después" del testimonio, no
   simultáneo. La imagen cambia con corte seco (`img.src` reasignado
   sin ninguna `transition` en `.testimonios__img`).
   **Cierre de comillas en Cabinet Grotesk**: fuente NO disponible en
   Google Fonts (es exclusiva de Fontshare) — se cargó vía
   `<link>` a `api.fontshare.com` en el `<head>` de `detalle.html`,
   peso 700 (el más parecido visualmente al Fustat SemiBold del resto
   del texto). Verificado con `document.fonts`: carga como
   `"Cabinet Grotesk" 700 loaded` y `document.fonts.check('700 45px
   "Cabinet Grotesk"')` devuelve `true`. Se aplica ÚNICAMENTE al
   carácter `”` final de cada testimonio (`.testimonios__quote-close`,
   con fallback a `var(--font-text)` si la fuente externa no llega a
   cargar), extraído del texto antes de armar las líneas.
   **Fuente Fustat 400 (Regular)** sumada al `<link>` de Google Fonts
   de esta página (antes solo 500/600) — la necesita el nombre/edad de
   esta sección.
   Verificado en el navegador: orden de secciones correcto
   (`equipo`→`testimonios`→`equipamiento`), imagen 906×885px con radio
   `0 15px 15px 0`, margen de 87px confirmado (`kickerLeft - mediaWidth
   = 87`), línea divisoria 125×3px, loop 4→1 y 1→4 confirmados,
   click rápido y repetido durante una transición NO rompe nada (5
   clicks seguidos en "siguiente" durante el lock solo avanzan una vez),
   testimonios 1 y 2 wrappean a 4 líneas cada uno tras el ajuste de
   ancho (coincide con las capturas de referencia), `alt`/`aria-live`/
   `aria-label` presentes, layout apilado en mobile sin overflow
   horizontal (390px), "Algunos resultados" del Home verificado intacto
   (`.exp__arrow` sigue ahí, 2 botones).
8. **Equipamiento** (`#equipamiento`): encabezado kicker+título+bajada —
   mismo componente que `.equipo__header` de la Home (`.equip__header`/
   `.equip__intro`/`.equip__lead`, posición absoluta top:125/left:90/
   right:82, flex space-between bottom-aligned; en mobile pasa a bloque
   estático apilado, mismo criterio que `.equipo` de la Home en mobile),
   renombrado a `.equip__*` para no chocar con la sección "Equipo" de
   esta misma página (que ahora va ANTES en el DOM, ver ítem anterior).
   7 elementos (`piolet`, `mosqueton`, `arnes`, `gafas`,
   `cuerda`, `crampones`, `casco`) como PNGs independientes posicionados
   de forma absoluta en `.equip__field`, cada uno con un punto interactivo
   (círculo 38×38 `#F9F7F5`) que despliega/oculta —de forma
   independiente entre sí, sin exclusión mutua— una etiqueta pill
   (Bricolage Regular 22px, `#E74F26`, fondo `#F9F7F5`, `border-radius:
   999px`) a 11px del círculo, hacia la izquierda o la derecha según el
   ítem. Verificado a 1920px: distancia título→mosquetón ≈220px (225px
   dato explícito, la diferencia es redondeo de `--u` con scrollbar, igual
   que en el resto de las secciones); apertura múltiple simultánea
   probada (mosquetón + arnés + gafas abiertos a la vez sin afectar a los
   demás); ninguna etiqueta se recorta contra los bordes de la sección.
   Sin overflow horizontal en 375/768/1920px (requirió anular
   explícitamente `left`/`top` del layout absoluto desktop al pasar cada
   ítem a `position: relative` en mobile — si no, la propiedad `left`
   heredada del desktop desplazaba el ítem fuera del viewport).
9. **Preguntas** (`#preguntas`): "Sobre el programa" — va debajo de
   "Equipamiento", antes del CTA final (que sigue siendo la última
   sección real de contenido antes del footer). Layout de **2
   columnas** -a diferencia de "Preguntas" de la Home, que es 1 sola
   columna centrada-: izquierda (`.preguntas__intro`: kicker+título+
   bajada) y derecha (`.preguntas__list`: el acordeón, alineado al
   borde derecho de la sección). Fondo celeste + grilla, mismo patrón
   que "Equipamiento" (`#CADDE8` + `.grid-texture`).
   El **componente del acordeón en sí** (`.pregunta`/`.pregunta__header`/
   `.pregunta__question`/`.pregunta__arrow`/`.pregunta__answer-wrap`/
   `.pregunta__line`, + `initPreguntas()` en detalle.js) es **1:1 el
   mismo que "Preguntas" de la Home** -misma lógica de apertura
   independiente (ninguna pregunta cierra a las demás, las 4 arrancan
   colapsadas), mismo ícono de flecha SVG inline, misma animación de
   `max-height`-, reutilizado sin reescribir. Dos colores puntuales SÍ
   se adaptaron a la paleta de esta página en vez de copiar los hex
   sueltos de la Home: el hover usa `var(--color-accent)` (la Home usa
   `#DE472A`, un naranja ligeramente distinto) y la respuesta usa
   `var(--color-muted)`/`#ABABAB` -ya usado en esta página- en vez del
   `#6C6C6C` de la Home.
   **Medidas**: ancho de columna derecha `794px` y radio/grosor de la
   línea divisoria son datos explícitos del pedido. El ancho de la
   columna izquierda y el gap entre columnas NO vinieron especificados
   -se derivaron despejando la ecuación con el ancho total (1920px), el
   padding lateral (`--section-padding-desktop`) y el ancho ya conocido
   de la columna derecha, asumiendo un gap de `90px` (la celda de
   grilla que ya usa el resto del sitio): da un ancho de columna
   izquierda de **~876px**-. La primera pregunta se alinea con el borde
   superior del TÍTULO (no del kicker) vía un `margin-top` en
   `.preguntas__list` -mismo criterio y mismo valor ya usado para este
   ajuste en "Equipo"-, confirmado con `getBoundingClientRect` (delta
   final -2px, igual que en "Equipo").
   **`--section-padding-desktop` — mismo desfasaje ya visto en
   "Registros del proceso"**: el pedido decía "100px", pero la
   variable en `detalle.css` vale **80px** (no se tocó, se reusa tal
   cual está — cambiar su valor afectaría también a "Registros" y
   "Equipo", que ya la usan). El ancho de columna izquierda derivado
   arriba (~876px) ya está calculado contra el valor REAL (80px), no
   contra el 100px del pedido.
   En mobile, el layout de 2 columnas pasa a apilado (`flex-direction:
   column`), el acordeón usa los MISMOS overrides que "Preguntas" de la
   Home en mobile (`.pregunta__question` 17px, `.pregunta__arrow`
   24×15px, `.pregunta__answer` 16px, línea 100% de ancho) — pixel-
   idénticos, y el `margin-top` de alineación con el título se resetea
   a 0 (ese ajuste solo tiene sentido en el layout lado a lado).
   Verificado con `getBoundingClientRect`/`getComputedStyle`: orden de
   secciones correcto (`equipamiento`→`preguntas`→`cta-final`), fondo
   `rgb(202,221,232)`, ancho de columna derecha `~794px` a 1920px, las
   4 preguntas arrancan cerradas, apertura independiente confirmada
   (preguntas 1 y 3 abiertas sin afectar las otras), layout apilado y
   sin overflow horizontal en mobile (390px), Preguntas de la Home
   verificada intacta (5 preguntas, título original, sin tocar).
10. **CTA final + Footer**: CTA (`#cta-final`) con reveal sutil al
   entrar en viewport (mismo patrón que `.cta-final` de la Home:
   opacity + translateY vía scroll/IntersectionObserver, respeta
   `prefers-reduced-motion`); el color de acento del título
   ("SIGUIENTE NIVEL.") usa `--color-accent` de este proyecto en vez
   del rojo-naranja `#E85A3D` propio de la Home. Botón "Conocé más"
   reutiliza el componente `.cta` ya existente, como `<a href="#">`
   simple (sin scroll-to-target, tal como lo pidió el prompt). Footer
   reutilizado 1:1 de la Home (mismas clases, colores y disposición de
   columnas), con los íconos de redes (`instagram.png`, `tiktok.png`,
   `facebook.png`) copiados tal cual. Los links de "Secciones" apuntan
   a los anchors reales **de esta misma página** (`index.html#inicio`,
   `#informacion`, `#cronograma`, `#equipamiento`, `#equipo` — los 5
   existen y se verificaron con `document.getElementById`), con el
   prefijo `index.html` para que el footer siga funcionando igual si
   se reutiliza en otra página del sitio (ver "Pendientes" sobre esta
   interpretación).

### Pendientes / a confirmar
- **Testimonios — ancho de columna de texto sin especificar (estimado y
  corregido una vez)**: el pedido solo dio el margen izquierdo (87px),
  no el ancho de lectura del testimonio. Primer intento: `750px` de
  `max-width` en `.testimonios__inner` → daba ~25 caracteres por línea,
  visiblemente más angosto que las 4 capturas de referencia (~38-40
  caracteres/línea). Corregido a `900px` (deja ~813px reales de ancho
  de texto tras el padding-left) — con ese valor, los testimonios 1 y 2
  wrappean a **4 líneas** cada uno, coincidiendo con la referencia.
  Confirmar contra el archivo de diseño real si aparece uno; al ser
  `max-width` fluido (no un ancho fijo), un ajuste posterior no rompe
  el layout.
- **Testimonios — animación de reveal por línea no verificada
  end-to-end en preview**: mismo límite ya documentado para "Equipo" —
  el entorno de preview de esta sesión mantiene el tab en
  `document.hidden = true` (sin foco), lo que pausa tanto
  `requestAnimationFrame` como las transiciones CSS. Se verificó la
  lógica por otras vías: el algoritmo de agrupado por líneas
  (`buildLines()`) da el número de líneas correcto (4 y 4 para
  testimonios 1 y 2, coincide con la referencia), los
  `transition-delay` quedan escalonados correctamente por línea (`0ms`,
  `80ms`, `160ms`...), y forzando la clase `is-revealed` a mano se
  confirmó que la transición está bien declarada (`transform 0.6s
  cubic-bezier(.22,1,.36,1)`). Falta confirmar visualmente en un
  navegador real con el tab en foco que el reveal se vea fluido y bien
  escalonado.
- **Testimonios — comillas grandes (`.testimonios__mark`) y tamaño del
  glifo de Cabinet Grotesk**: tamaño (`64px` @1920) y peso (Fustat
  Bold para el glifo decorativo, 700 para Cabinet Grotesk) estimados de
  las 4 capturas de referencia, sin una medida exacta dada. Confirmar
  si aparece un archivo de diseño con el tamaño real.
- **Preguntas ("Sobre el programa") — ancho de columna izquierda y gap
  sin especificar**: el pedido dio el ancho de la columna derecha
  (794px) y mencionó el padding lateral, pero no el ancho de la
  columna izquierda ni el gap entre columnas. Se derivó despejando la
  ecuación (ancho total 1920px, padding real 80px por lado -ver nota
  de `--section-padding-desktop` más abajo-, columna derecha 794px) con
  un gap asumido de 90px, dando ~876px para la columna izquierda.
  Confirmar contra el archivo de diseño real si aparece uno; mientras
  tanto la columna izquierda es fluida (`flex:1`, no un valor fijo),
  así que un ajuste al gap real no rompe el layout, solo cambia cuánto
  aire queda entre las dos columnas.
- **Cronograma (cards apilables) — datos sin especificar, inferidos con criterio razonable**:
  - Franja de header colapsado y alto del contenedor: NO están dados por el
    prompt como valores explícitos; se derivan midiendo el DOM real (ver
    `initCronograma`), así que se ajustan solos a cualquier tamaño de card,
    pero el resultado visual final (cuánto asoma cada card tapada) no se
    confirmó contra un mockup pixel-perfect, solo contra las 4 capturas de
    referencia de la secuencia.
  - Duración total del scroll del pin (`end: '+=' + innerHeight*3`): el
    prompt sugería "proporcional a 3 tramos iguales" sin un valor concreto en
    px; se eligió 3 alturas de viewport como punto de partida razonable.
    Ajustar si se siente muy rápido/lento en un dispositivo real.
  - **Actualizado — tipografía de la card ya NO escala por breakpoint**: a
    pedido explícito posterior, `.crono-card`/`.crono-card__number`/`__title`/
    `__months`/`__desc` pasaron de `calc(N*var(--u))`/`var(--hu)` a **px
    literales** (70/35/22/16, padding 42px, radio 15px, márgenes
    30/10/15px) — la jerarquía tipográfica es idéntica en desktop, tablet y
    mobile, sin ninguna media query propia. Lo único que responde al
    viewport es el ancho de `.crono__stack` (`width:100%; max-width:510px`,
    sin `--u`) y la altura de cada card, que pasó de `height` fija a
    `min-height:341px` (sin `bottom` en el positioning para que no se
    estire) — así, si el texto wrappea a más líneas en una pantalla angosta,
    la card crece de alto en vez de recortar contenido o achicar la
    tipografía. Esto reemplaza el bullet anterior de "geometría de card en
    mobile" (ya no aplica: no hay valores mobile-específicos que
    confirmar).
  - Color de texto sobre la card 03 (fondo `--color-accent`, naranja): se usó
    `--color-dark` (mismo color que las otras 3 cards, sobre fondos claros)
    sin verificar contraste específico contra el naranja — las capturas de
    referencia no muestran el contenido de esa card en su estado final
    (siempre aparece colapsada, solo la franja "[03]"). Confirmar legibilidad
    si se ve un mockup con esa card abierta.
  - GSAP/ScrollTrigger se cargan fijados a la versión `3.12.5` vía CDN
    (`cdnjs`) — es la única dependencia externa de todo el sitio (excepción
    puntual pedida explícitamente para esta sección). Si en el futuro se
    quiere vendorizar (copiar el archivo en vez de depender de la CDN) o
    actualizar la versión, hacerlo con cuidado de no romper la sintaxis de
    `ScrollTrigger` usada acá (`pin`/`scrub`/`onUpdate`/labels de timeline).
- **Mobile del Hero sin mockup de referencia**: no se proveyó una imagen de
  referencia para el ancho mobile de esta sección. Se implementó una adaptación
  fluida razonable (contenido apilado dentro del mismo frame de 414px que usa la
  Nav), pero **no es pixel-perfect** — falta confirmar contra un diseño mobile real.
- **Altura del degradado inferior (`.hero__fade`)**: no vino especificada en el
  prompt para esta página; se usó `200 * var(--u)` (un valor prudente que no tapa
  el botón). Ajustar si hay una medida exacta de referencia.
- **Destino del menú sin construir todavía**: el ítem "Formación" apunta a
  un anchor (`#formacion`) que **todavía no existe** como sección — el
  link queda preparado, sin contenido inventado. ("Datos", "Cronograma",
  "Equipamiento" y "Equipo" ya están construidas.)
  Nota histórica: el prompt de "Equipamiento" pidió reutilizar el
  "encabezado de la sección anterior ('Equipo')" cuando esa sección
  todavía no existía en esta página — el patrón se tomó en su momento de
  `.equipo__header` de la Home (`tpweb prueba2`). Ahora que "Equipo" ya
  está construida acá mismo, ambos encabezados (`.equip__header` de
  Equipamiento y `.equipo__header` de Equipo) son gemelos, como era de
  esperar.
- **Footer "Secciones" — interpretación de "apuntar al home"**: el prompt
  pidió que estos links apunten "al home" con ejemplos como
  `index.html#inicio` e `index.html#informacion`, pero la Home real
  (`tpweb prueba2/index.html`) **no tiene** esos ids — sus secciones son
  `inicio`, `nosotros`, `datos`, `preparacion`, `cursos`, `experiencias`,
  `frase`, `equipo`, `preguntas`, `escuela`, `cta-final` (ninguna se llama
  `informacion`, `cronograma` ni `equipamiento`). En cambio, esos 5 ids
  exactos (`inicio`, `informacion`, `cronograma`, `equipamiento`,
  `equipo`) sí existen tal cual en **esta misma página** de detalle. Se
  interpretó que "el home" se refería al propio archivo `index.html` de
  esta página (que también se llama así) y que el prefijo `index.html#`
  es solo defensivo (para que el footer, si se copia a otra página del
  sitio, siga apuntando a estos anchors). Confirmar esta lectura — si en
  realidad se buscaba enlazar a la Home real (`tpweb prueba2`), los hrefs
  deberían cambiar a algo como `../tpweb prueba2/index.html#inicio` y los
  otros 4 labels tendrían que mapearse a ids distintos (o secciones que
  no existen todavía en la Home).
- **Equipo — datos faltantes**: no se proveyó apellido para "Santiago" ni
  para "Marcos" (se dejaron solo con el nombre, tal como indicó el
  prompt). El nombre "VALENTINA RÍOS" no coincide con el archivo de
  imagen provisto (`juana.png`) — se mantuvo el nombre pedido en el
  prompt tal cual, sin alterarlo por la discrepancia con el nombre del
  archivo.
- **Equipo — animación no verificada end-to-end en preview**: el entorno
  de preview de esta sesión mantuvo el tab en `document.hidden = true`
  (sin foco), lo que impide que las transiciones CSS avancen más allá del
  frame inicial. Se verificó la corrección de la interacción por otra vía
  (CSSOM: selector, especificidad y keyframes de la animación
  `translateY(100%)→translateY(0)` confirmados correctos, más el toggle
  de clases `is-open`/`aria-expanded`), pero no se vio la transición
  completa renderizada. Confirmar visualmente en un navegador real con el
  tab en foco.
- **Equipamiento — historial de idas y vueltas sobre la composición**: (1)
  versión original: `left`/`top` absolutos estimados de la foto de
  referencia, flat-lay disperso en 2D, pero relativos al borde de la
  sección completa (quedaba pegado a la izquierda, no centrado). (2) un
  prompt pidió centrar los grupos de ítems repetidos y se simplificó a
  `display:flex; justify-content:center` -una fila única-, lo que centraba
  bien pero perdía la composición 2D dispersa. (3) el prompt siguiente pidió
  volver a la dispersión de la referencia/Figma, así que se restauró el
  flat-lay 2D original (mismos `left`/`top` relativos entre ítems) pero
  ahora dentro de un `.equip__field` de tamaño fijo (`1565×468px`, el
  bounding box exacto del flat-lay) centrado con `transform:translateX(-50%)`
  — la versión final combina lo mejor de (1) y (2): composición dispersa +
  centrado real a cualquier ancho. El único dato numérico exacto que se
  conserva de la referencia es la distancia título→mosquetón (≈225px, con
  el margen de redondeo ya documentado). Los tamaños por ítem y las
  posiciones del círculo/etiqueta dentro de cada ítem (en %) no cambiaron
  en ninguna de las 3 vueltas.
- **Equipamiento en mobile sin mockup de referencia**: no se proveyó una
  imagen de referencia mobile para esta sección (solo el criterio "misma
  lógica responsive que Equipo" para el encabezado, que tampoco existe
  todavía en esta página). Se implementó una columna apilada centrada
  reutilizando el mismo criterio del resto de la página, con tamaños de
  ítem/círculo/etiqueta prudentes vía `--hu` — no es pixel-perfect.
- **Botón "Conocé más"**: por ahora no tiene handler de scroll (no hay una
  siguiente sección a la cual apuntar). Cuando se construya la sección que sigue al
  Hero, agregar el `initCta()` equivalente para el scroll suave.
- **Barra de Información — margen lateral mobile (contradicción de datos)**: el
  prompt dio a la vez un tamaño explícito (307.68×365.07px) y una "distancia a
  los bordes laterales: 24px", pero ambos no son matemáticamente compatibles con
  el frame mobile de 414px (24px de margen a cada lado daría un ancho de 366px,
  no 307.68px). Se priorizó el **tamaño explícito** (307.68×365.07, centrado con
  `margin: 0 auto`) por ser el dato más preciso/inequívoco; falta confirmar cuál
  de los dos valores es el correcto.
- **Tamaños de fuente e íconos sin especificar en mobile**: el prompt no dio el
  tamaño de fuente de etiquetas/valores ni el border-radius de la barra para el
  breakpoint mobile (solo dio esos datos para desktop: 30px y 44px). Se usaron
  valores prudentes (`20 * var(--hu)` para el texto, `24 * var(--hu)` de radio)
  para que el contenido entre y se vea proporcionado — confirmar contra un
  mockup si hay una medida exacta.
- **Cronograma — gaps entre íconos e ícono 4 pasado del borde (resuelto)**:
  el prompt describe "Item 2: 318px a la derecha del icono 1" (y análogos
  para 3 y 4). Se implementó como el hueco vacío directo entre el borde
  derecho de un ícono y el izquierdo del siguiente (318/310/324px), que es
  la lectura que da el ritmo parejo entre íconos que muestra la referencia
  (se probó la lectura alternativa "distancia entre bordes izquierdos" y
  comprimía demasiado el espacio entre ítems 3 y 4, quedando casi pegados —
  no es la correcta). Con el gap directo y el margen izquierdo dado
  literalmente (562px), el bloque de texto del ítem 4 (más ancho que su
  ícono, centrado sobre él) se pasaba ~20px del borde derecho (1920px). Se
  corrigió corriendo **toda la fila 30px hacia la izquierda** (margen
  izquierdo real: 532px en vez de 562px) — un ajuste mínimo y parejo para
  las 4 columnas, en vez de un tratamiento especial solo para el ítem 4.
  Mantiene además `max-width: 340 * var(--u)` en el bloque de texto (mismo
  valor que `.escuela__item-text` de la Home) como resguardo adicional.
  Confirmar contra el archivo de diseño si el margen izquierdo real debería
  ser 562px exactos (con lo cual habría que revisar cómo evitar el overflow
  del ítem 4 de otra forma, ej. achicando su texto o su tipografía).
  **Superado**: un prompt posterior pidió centrar todos los grupos de ítems
  repetidos con flexbox responsive. `.datos__items` pasó de
  `padding-left` + `margin-left` individuales por ítem (318/310/324px, para
  replicar el ritmo desparejo de la referencia) a un `gap` uniforme
  (`48 * var(--u)` / `80 * var(--u))` dentro de un `display:flex;
  justify-content:center; flex-wrap:wrap`. Ya no se reproduce el ritmo
  desparejo original; confirmar si eso es aceptable o si el gap uniforme
  debería ajustarse para acercarse más a esos valores. Además, el texto de
  cada ítem (título+descripción) dejó de estar `position:absolute` debajo
  del ícono y pasó a estar en flujo normal (columna), necesario para que el
  `flex-wrap` no pise una fila con la siguiente.
- **Cronograma en mobile sin mockup de referencia**: al igual que el Hero, no
  se proveyó una imagen de referencia mobile para esta sección. Se implementó
  una pila vertical de 1 columna (mismo patrón que el resto de la página),
  con tamaños de ícono/fuente prudentes vía `--hu` — no es pixel-perfect,
  confirmar contra un mockup real si existe.
- **Gap interno bullet→etiqueta→valor**: no vino especificado (solo la
  separación *entre* bloques, 64px desktop / 31px mobile). Se usó un gap interno
  de `8 * var(--u)` entre viñeta, etiqueta y valor.
- **Cronograma — altura de sección no fija (757→auto)**: el prompt dio
  "Dimensiones: 1920×1150px" para el artboard, pero la sección se implementó
  con `padding` (150px arriba/abajo + 60px laterales, reutilizados de
  `.cursos` de la Home) en vez de una altura fija, porque el accordion debe
  poder crecer al abrirse un ítem — una altura fija rompería ese
  comportamiento (ver criterio "Evitar `height` fijo" del punto 1 de esta
  guía). Con todos los ítems cerrados el alto resultante a 1920px es
  ≈1093px, no los 1150px exactos — la diferencia son paddings/gaps internos
  que el prompt no especificó (line-height del header, alto de fila
  número+título, padding inferior de la sección). Confirmar contra el
  archivo de diseño si hace falta ajustar el padding para cerrar esa
  diferencia de ~57px.
- **Cronograma — colores del encabezado (kicker/título/bajada) sin hex
  dado**: el prompt pidió reutilizar "exactamente el mismo layout" del
  encabezado de `.cursos__header` de la Home (alineación, tipografías,
  tamaños, espaciados), pero no dio color para kicker/título/bajada. La Home
  usa un azul `#B0CEDF` propio de esa sección (fuera de la paleta de este
  proyecto) para el kicker. Se usó `--color-accent` (naranja `#E74F26`) para
  el kicker —consistente con el criterio general de este proyecto de que los
  kickers usan el acento— y `--color-bg` (`#F9F7F5`) para título y bajada,
  igual que la Home. Confirmar si el diseño real pide otro color.
- **Cronograma — gap número→título del ítem (30px) sin especificar**: el
  prompt dio todas las medidas del ítem (número, título, línea, flecha,
  separación entre líneas) salvo el espacio horizontal entre el número
  ("01.") y el nombre del módulo. Se usó un valor prudente de `30 * var(--u)`.
  Confirmar contra el archivo de diseño si hay una medida exacta.
- **Cronograma en mobile sin mockup de referencia**: al igual que el Hero y
  "Datos", no se proveyó una imagen de referencia mobile para esta sección.
  Se implementó apilando el encabezado (mismo criterio que `.preguntas` de
  la Home en mobile) y reduciendo los tamaños del ítem del accordion vía
  `--hu` — no es pixel-perfect, confirmar contra un mockup real si existe.
