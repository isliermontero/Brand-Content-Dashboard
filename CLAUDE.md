# Content OS · wije

Dashboard personal para gestionar la estrategia de contenido de la marca **wije** (cabezal de ducha con filtro, Montevideo · «Primero el agua»): brújula de marca, pipeline de producción, estudio de guiones y calendario editorial.

Es una app **HTML + CSS + JavaScript puro** que se abre con doble clic en `index.html`. No hay instalación, servidor, build ni dependencias. Los datos viven en el `localStorage` del navegador: 100 % privados y locales.

## Forma de trabajo

- Se construye **por fases, paso a paso**. Terminá solo la fase pedida, mostrá un resumen y esperá validación antes de seguir.
- Interfaz y textos de producto en **español** (voseo, ver «Voz de la marca»). Código, nombres de variables y claves de datos en inglés.

## Restricciones técnicas (no negociables)

- **Tiene que funcionar abriendo el archivo directo (`file://`).** Por eso:
  - Nada de `type="module"`, `import`/`export` ni `fetch` de archivos locales: el navegador los bloquea en `file://`.
  - Scripts clásicos que se cargan en orden desde `index.html` y comparten el espacio de nombres global `window.ContentOS` (cada archivo es un IIFE que recibe `app`).
- **Sin dependencias externas ni CDN.** Nada de npm, frameworks, Tailwind ni librerías. La app tiene que andar sin internet.
  - Íconos: SVG en línea (trazos al estilo Lucide), no la librería.
  - Drag & drop (Fase 3): API nativa de HTML5 (`draggable`, `dragstart`, `drop`) en lugar de `@dnd-kit`.
  - Tipografía: Figtree si se incluye el archivo de la fuente en el repo; si no, la fuente del sistema (`-apple-system`, `system-ui`).
- Navegadores objetivo: Safari, Chrome y Firefox actuales. Se puede usar JavaScript moderno (const, arrow functions, `Array.prototype.find`…), sin transpilar.
- **Seguridad:** el contenido de los datos se pinta siempre con `textContent` (helper `el()`), nunca con `innerHTML`, porque un respaldo importado podría traer HTML.

## Cómo correrla

Doble clic en `index.html`. Para probar en un navegador sin interfaz: abrir `file:///…/index.html` con Playwright.

Los datos se guardan en `localStorage` con la clave `contentos:wije`. Desde la app: **Exportar respaldo** (descarga un `.json`), **Importar respaldo** y **Restablecer datos de ejemplo**. `localStorage` es de cada navegador: si cambiás de navegador o borrás los datos del sitio, se pierde lo que no hayas exportado.

## Estructura de archivos

```
index.html          # punto de entrada; carga css y js en este orden:
css/
  styles.css        # tokens de diseño (claro/oscuro) y estilos
js/
  constants.js      # estados, formatos, plataformas y sus etiquetas en español
  rules.js          # reglas de negocio puras (quality gates, contador de palabras)
  seed.js           # datos de ejemplo de wije: createSeedData()
  store.js          # única puerta a los datos: lectura, escritura, validación, respaldo
  app.js            # vistas y eventos (DOM)
```

A medida que crezca (Fase 2 en adelante), cada vista va en su propio archivo `js/views/<módulo>.js` y las primitivas de interfaz en `js/ui.js`, todos cargados desde `index.html` antes de `app.js`.

Reglas:
- Las vistas leen y escriben **solo** a través de `ContentOS.store`. Nunca tocan `localStorage` ni mutan los objetos que reciben (el store devuelve copias).
- Las escrituras devuelven `{ ok: true, value }` o `{ ok: false, message }`. La vista muestra `message` cuando falla.
- Etiquetas visibles en español siempre desde `constants.js`, nunca escritas a mano en las vistas.
- Colores de pilar: siempre desde `pillar.color` (dato), nunca fijos en CSS.
- Si cambia la forma de los datos, subí `SCHEMA_VERSION` en `constants.js` y agregá la migración en `store.init()`.

## Módulos (vistas)

Navegación por hash (`#/strategy`, `#/pipeline`, `#/scripts/<id>`, `#/calendar`), que funciona en `file://`.

| Ruta | Módulo | Contenido |
| --- | --- | --- |
| `#/strategy` | Brújula de marca | Pilares (color + % objetivo), buyer personas, tono de voz, objetivos trimestrales |
| `#/pipeline` | Kanban de producción | Columnas por estado: Idea → Guionizando → Listo para grabar → Edición → Programado → Publicado. Filtros por pilar y formato |
| `#/scripts/<id>` | Estudio de guiones | 2 columnas. Izquierda: hook de 3 s, desarrollo, CTA, notas de B-roll + contador de palabras y duración estimada (130 palabras = 1 min) + modo teleprompter. Derecha: contexto del pilar, checklist de producción, enlaces de referencia |
| `#/calendar` | Calendario editorial | Vista mensual y semanal con las piezas programadas en el color de su pilar |

## Modelo de datos

```
data = { version: 1, brand, pillars[], contents[] }
```

- **brand** (una sola): `name`, `tagline`, `idea`, `purpose`, `vision`, `mission`, `promise`, `archetype`, `buyerPersonas[]`, `toneOfVoice{summary, traits[], writingRules[], vocabulary{say, avoid}, examples{yes, no}}`, `quarterlyObjectives[]`, `cadence{piecesPerMonth, feedDays[], shootingDaysPerMonth, notes}`.
- **pillar**: `id`, `slug`, `name`, `description`, `color` (hex), `targetPercentage`, `funnelStage` (`TOFU`/`MOFU`/`BOFU`), `goal`, `audienceThought`, `callToAction`, `primaryMetric`, `order`.
- **content**: `id`, `title`, `status`, `format`, `platform`, `crossPostTo[]`, `pillarId` (**obligatorio**), `series` (encapsulado), `publishDate` (ISO o `null`), guion (`hook`, `body`, `cta`, `bRollNotes`, `notes`), `checklist[{id, label, done}]`, `referenceLinks[{id, label, url}]`, `position` (orden en el Kanban), `createdAt`, `updatedAt`.

Valores válidos de `status`, `format` y `platform`: las claves de `constants.js`.

## Reglas de negocio (quality gates)

1. **Guion completo para grabar.** Una pieza no puede pasar a «Listo para grabar» —ni a ningún estado posterior (Edición, Programado, Publicado)— si `hook` o `cta` están vacíos (solo espacios cuenta como vacío). Tampoco se puede vaciar el hook o el CTA de una pieza que ya está en esos estados.
2. **Pilar obligatorio.** Todo contenido pertenece a un pilar que existe. Un pilar con contenidos no se puede borrar.

Las reglas puras están en `js/rules.js` (`canMoveToStatus`, `countScriptWords`, `estimateDurationSeconds`). `store.js` las hace cumplir en cada escritura: es la autoridad. La interfaz también las usa para avisar y deshabilitar acciones antes de intentar.

## Marca: fuentes de verdad

- Manifiesto de la marca: https://claude.ai/artifact/LZPGMmPs7At9msyszMjmPN
- Estrategia de contenido (Notion): https://app.notion.com/p/Estrategia-de-Contenido-wije-435cd2a41a7881c78435d9fd04c9ce6d

Resumen que usa el seed:
- **Pilares (fase 1 del plan, semanas 1–4):** Reconocimiento · TOFU · 50 % — Posicionamiento · MOFU · 35 % — Ventas · BOFU · 15 %.
- **Subtemas / encapsulados (campo `series`):** Primero el agua · Simple de verdad · Probado en casa · Lo que nos preguntan · El ritual · Desde la poza (≤ 10 %).
- **Persona principal:** Sofía (25–40, Pocitos/Punta Carretas/Cordón, alquila) · 55 %. Secundarias, aún hipótesis: regalo útil 20 %, peluquería o estudio 15 %, familia con niños 10 %.
- **Cadencia:** 8 piezas al mes, feed lunes (Reconocimiento) y jueves (Posicionamiento o Ventas), 1 jornada de grabación al mes. Plan desde el lunes 21-12-2026.

### Voz de la marca (aplica también a los textos de la interfaz y del seed)
Voseo en lo escrito · títulos en minúscula de oración · `wije` siempre en minúscula · sin signos de exclamación ni emojis · una idea por pieza · verbos de cuidado, no de guerra · «cabello», no «pelo» · nunca prometer más que lo comprobado (reduce el cloro).

## Diseño (desde la Fase 2)

- Sistema de diseño de wije: identidad **Poza v2** (paleta crema, índigo, agua clara y agua; tipografía **Figtree**). Los tokens de `css/styles.css` y los colores de pilar del seed son provisorios hasta tomar los valores reales.
- Lineamientos de Apple (Human Interface Guidelines): jerarquía clara, mucho espacio, tipografía legible, controles nativos, Dark Mode y accesibilidad (foco visible, contraste, navegación con teclado).
- Referencia de interacción: Linear / Raycast (atajos de teclado, densidad cuidada, transiciones sutiles).

## Roadmap

| Fase | Alcance | Estado |
| --- | --- | --- |
| 1 · Cimientos | Estructura HTML/CSS/JS, modelo de datos, store con localStorage y respaldo, reglas, seed, este archivo | Hecha |
| 2 · Layout + `#/strategy` | Shell con navegación, tema claro/oscuro, sistema de diseño wije, vista de estrategia | Próxima |
| 3 · `#/pipeline` | Kanban con drag & drop nativo, filtros, quality gate al mover | — |
| 4 · `#/scripts/<id>` | Estudio de guiones, contador, teleprompter | — |
| 5 · `#/calendar` | Vista mensual y semanal | — |
