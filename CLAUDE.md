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
script.js       — JS específico del Home
detalle.js      — JS específico de la página de detalle (ex script.js de esa carpeta)
assets/         — Todos los assets de ambas páginas, unificados (sin duplicados)
reference/       — Mockups viejos sin uso en el sitio (instancia1cards.png, instancia2cards.png, referencia.png)
```

**Nota importante — variables que NO se unificaron a propósito:**
- `--u` (unidad de escala): el Home usa piso `0.5px`, detalle usa `0.4px`. Es una divergencia intencional ya documentada abajo (ver 'Arquitectura' en el historial de detalle) — unificarla cambiaría el punto de quiebre responsive de una de las dos páginas.
- `--color-muted`: Home usa `#A19484` (texto de transición de 'Nosotros'), detalle usa `#ABABAB` (texto de respuestas del acordeón 'Cronograma'). Mismo nombre, mismo propósito genérico, pero valores y contexto de uso distintos — cada página define el suyo en su propio archivo CSS.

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
- Otros hex usados inline: `#B0CEDF` (kicker Cursos / corchetes Experiencias), `#7B7B7B` (texto cards), `#F16843` (hover botón cards), `#000` (línea cards Cursos).

## Tipografías (Google Fonts, cargan en el `<head>`)
- **Bricolage Grotesque** (400, 500) → `--font-display`. Títulos grandes.
- **Fustat** (400, 500, 600, 700) → `--font-text`. Texto general.
- Si agregás un peso nuevo, sumalo al `<link>` de Google Fonts.

## Assets
- Siempre en minúscula: `assets/nombre.png`.
- Hero: `fondohero.png` (1920×1080, fondo/cielo), `frentehero.png` (1920×1080, montaña + montañista; cabeza del personaje en y≈549). `marca.png` (logo), `flechacta.png` (flecha CTA hover).
- Preparación: `lineacards.png`.
- Cursos: `curso1.png`, `curso2.png`, `curso3.png` (527×790, foto con esquinas redondeadas ~31px horneadas; el degradado a crema se hace por CSS).
- Experiencias: `fotoaconcagua.png`, `fotofitzroy.png`, `fototupungato.png`, `fototorre.png`, `fototronador.png` (267×172).
- `referencia.png` = mockup viejo del hero (1440, desactualizado). Las refs nuevas las pasa el usuario por chat.

## Secciones ya construidas (orden en el DOM)
1. **Hero** (`#inicio`): nav fija (transparente sobre el hero, crema sobre el resto vía clase `.header--solid` por JS). Parallax 2 capas. Título 125px / bajada 25px. CTA "Conocé más" anclado a la montaña con el **mismo parallax** que `frentehero` (y por debajo del degradado, `z-index` 4). La imagen frontal usa `object-fit:cover height:100%` para llenar el hero sin dejar línea de borde. La sección Nosotros solapa -2px para tapar la costura del recorte.
2. **Nosotros**: pinned (sticky) + reveal de color palabra por palabra al scrollear (gris `--color-muted` → oscuro/acento). Texto 55px, 4 líneas forzadas.
3. **Datos**: 3 cifras (18+ / 850+ / 100%) Fustat Bold 150px `#8DAFC3` + bajadas 34px.
4. **Preparación** (`#preparacion`): header (título + bajada al lado) + **scroll-jacking horizontal** de 5 cards. Conectores animados entre cards (cuadrado–línea–cuadrado) que se rellenan de celeste con el progreso del scroll.
5. **Cursos** (`#cursos`): fondo `#27221C`. Header (título izq + bajada a 198px). 3 cards de curso con foto (degradado a crema por CSS), chip de duración (ancho adaptativo), título, **bajada que aparece en hover** (la card crece sutil, precio→naranja, botón cambia de color y escala). Card 3 con badge "EL MÁS ELEGIDO".
6. **Experiencias** (`#experiencias`): fondo `#27221C`. Carrusel **anillo infinito (loop)** scroll-jacked: 5 fotos siempre visibles (2 izq · centro · 2 der), la del centro se agranda (267×172 → 443×286) y muestra su bajada. Corchetes `[ ]` fijos al centro. Orden circular: Aconcagua, FitzRoy, Tupungato, Torre, Tronador. Márgenes laterales 39px, título a 88px de la foto central. (Ojo: `.exp__item` es `<figure>` → lleva `margin:0` para anular el default de 40px; el centrado usa `50vw`.)

## Patrones de JS (`script.js`, todo dentro de un IIFE)
- Funciones `init*` llamadas en `init()`: `initParallax`, `initNosotros`, `initPrep`, `initExperiencias`, `initHeader`, `initCta`.
- Scroll-jacking: track con altura artificial + hijo `sticky` 100vh; `progress = clamp(-rect.top,0,total)/total`. Throttle con `requestAnimationFrame`. Mobile: `if (isMobile) return;`.
- `isMobile` / `reduceMotion` se calculan una vez arriba con `matchMedia`.
- Helper `clamp(v,min,max)`.

## Preview (cómo correrlo)
- No hay Node ni Python reales en este entorno. Se usa un **servidor estático en Perl**: `.claude/server.pl`, configurado en `.claude/launch.json`.
- Levantar con la tool `preview_start` (config `static`). **Puerto actual: 5510** (el 5500 quedó ocupado por un server viejo).
- Verificación: como los screenshots del preview son intermitentes en este entorno, **verificar midiendo el DOM** con `preview_eval` (getBoundingClientRect, getComputedStyle) además de screenshots. Para detectar bordes/posiciones de imágenes, samplear alpha/color dibujando la imagen en un `<canvas>`.

## Pendientes / a confirmar
- **Cursos – Card 2 precio**: el texto del usuario dice `$910.000`, pero las imágenes de referencia muestran `$900.000`. Está puesto **$910.000**; falta confirmación.
- Secciones del menú **todavía sin construir**: **Equipo**, **Preguntas**, **Escuela**, **Contacto** (los links existen en la nav pero no hay sección). "Inicio"=hero, "Nosotros", "Preparación", "Cursos" ya existen. (Datos no está en el menú.)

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
   `.crono__lead`, flex-end, gap 28/200px) con el color del kicker adaptado a
   `--color-accent` y el de título/bajada a `--color-bg` (la Home usaba un
   azul `#B0CEDF` propio de esa sección, fuera de la paleta de este
   proyecto). Acordeón de 4 ítems (número + nombre + flecha + línea
   divisoria), componente reutilizado 1:1 de `.pregunta` ("Preguntas" de la
   Home): mismo patrón de `max-height` animado, mismos data-attributes de
   interacción (`is-open`), misma rotación de flecha a 180°, mismo criterio
   de varios ítems abiertos a la vez (sin acordeón exclusivo). Verificado a
   1920px: línea 1320×3px centrada, flecha 40×24.71px con el borde derecho
   alineado al de la línea, número 80px Fustat Medium, nombre 40px Fustat
   SemiBold, texto desplegado 25px `#ABABAB`, los 4 colores en `#F9F7F5`
   (`--color-bg`); apertura múltiple simultánea probada (ítems 1 y 3 abiertos
   a la vez sin cerrar los otros). Sin overflow horizontal en 375/768/1920px.
5. **Equipamiento** (`#equipamiento`): encabezado kicker+título+bajada —
   mismo componente que `.equipo__header` de la Home (`.equip__header`/
   `.equip__intro`/`.equip__lead`, posición absoluta top:125/left:90/
   right:82, flex space-between bottom-aligned; en mobile pasa a bloque
   estático apilado, mismo criterio que `.equipo` de la Home en mobile),
   renombrado a `.equip__*` para no chocar con la futura sección "Equipo"
   de esta página. 7 elementos (`piolet`, `mosqueton`, `arnes`, `gafas`,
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
6. **Equipo** (`#equipo`): encabezado — mismo componente que
   `.equipo__header` de la Home, **sin renombrar** (esta sí es la
   sección "Equipo" real, a diferencia de "Equipamiento" que tuvo que
   renombrar el suyo a `.equip__*`). 3 cards de profesores, componente
   `.miembro` de la Home reutilizado 1:1 (foto de fondo + botón +/− que
   despliega un panel oscuro semitransparente deslizándose desde el
   borde inferior de la card, `transition: transform .5s
   cubic-bezier(.22,1,.36,1)`), cada card independiente (no es
   acordeón: pueden quedar varias abiertas a la vez). Contenido: Card 1
   "SANTIAGO" (foto `santiagodetalle.png`, sin apellido — no estaba
   disponible), Card 2 "VALENTINA RÍOS" (foto `juana.png` — el nombre
   pedido no coincide con el nombre del archivo de imagen, se mantuvo
   el nombre tal como lo pidió el prompt), Card 3 "MARCOS" (foto
   `marcos.png`, sin apellido). Verificado vía CSSOM/keyframes (ver
   "Pendientes" — el entorno de preview no pudo renderizar la
   transición completa por estar el tab en `document.hidden`, pero el
   selector, la especificidad y los keyframes de la animación
   `translateY(100%)→translateY(0)` se confirmaron correctos); apertura
   múltiple simultánea probada (cards 1 y 3 abiertas a la vez sin
   afectar la 2). Sin overflow horizontal en 375/768/1920px.
7. **CTA final + Footer**: CTA (`#cta-final`) con reveal sutil al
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
