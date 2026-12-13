@AGENTS.md

# Content OS · wije

Dashboard personal para gestionar la estrategia de contenido de la marca **wije** (cabezal de ducha con filtro, Montevideo · «Primero el agua»): brújula de marca, pipeline de producción, estudio de guiones y calendario editorial. Uso local y privado: todo vive en una base SQLite en la máquina.

## Forma de trabajo

- Se construye **por fases, paso a paso**. Terminá solo la fase pedida, mostrá un resumen y esperá validación antes de seguir.
- Interfaz y textos de producto en **español** (voseo, ver «Voz de la marca»). Código, nombres de variables y enums en inglés.

## Stack

| Capa | Herramienta | Notas |
| --- | --- | --- |
| Framework | Next.js 16 (App Router) + TypeScript + React 19 | `cacheComponents: true` en `next.config.ts` |
| Estilos | Tailwind CSS 4 + `lucide-react` | Estética minimalista tipo Linear/Raycast, con Dark Mode |
| Datos | SQLite + Prisma 7 | Driver adapter `@prisma/adapter-better-sqlite3`; base en `prisma/dev.db` |
| Drag & drop | `@dnd-kit/core` | Instalado; se usa en la Fase 3 (Kanban) |

### Particularidades de estas versiones (leer antes de escribir código)

- **Next 16 ≠ el Next que conocés.** Antes de usar una API, revisá la guía en `node_modules/next/dist/docs/`.
- **Cache Components está activo:** no uses `export const dynamic = "force-dynamic"` ni `revalidate` (rompen el build). Para leer la base en cada request, poné el componente dentro de `<Suspense>` y llamá `await connection()` (de `next/server`) antes de consultar. Ver `src/app/page.tsx`.
- **Prisma 7:** el cliente se genera en `src/generated/prisma` (ignorado en git; lo crea `npm install` vía `postinstall`). Importá desde `@/generated/prisma/client` y los enums desde `@/generated/prisma/enums`. La URL de la base vive en `prisma.config.ts`, no en el schema.
- **Json en SQLite:** Prisma no acepta `@default` en campos `Json` sobre SQLite (genera SQL inválido). Asigná siempre `[]` / `{}` desde la app al crear.
- Los tipos de los campos Json se declaran con `type` (no `interface`) para que sean asignables a `InputJsonValue`.

## Comandos

```bash
npm install          # instala y genera el cliente Prisma
npm run db:migrate   # crea/aplica migraciones (prisma migrate dev)
npm run db:seed      # carga los datos de ejemplo de wije (idempotente)
npm run db:reset     # borra la base, reaplica migraciones y corre el seed
npm run db:studio    # explorador visual de la base
npm run dev          # servidor de desarrollo
npm run typecheck && npm run lint && npm run build   # verificación antes de cada commit
```

Primer arranque: copiá `.env.example` a `.env`.

## Módulos (vistas)

| Ruta | Módulo | Contenido |
| --- | --- | --- |
| `/strategy` | Brújula de marca | Pilares (color + % objetivo), buyer personas, tono de voz, objetivos trimestrales |
| `/pipeline` | Kanban de producción | Columnas por estado: Idea → Guionizando → Listo para grabar → Edición → Programado → Publicado. Filtros por pilar y formato |
| `/scripts/[id]` | Estudio de guiones | 2 columnas. Izquierda: hook de 3 s, desarrollo, CTA, notas de B-roll + contador de palabras y duración estimada (130 palabras = 1 min) + modo teleprompter. Derecha: contexto del pilar, checklist de producción, enlaces de referencia |
| `/calendar` | Calendario editorial | Vista mensual y semanal con las piezas programadas en el color de su pilar |

Las cuatro vistas leen y escriben la misma base.

## Modelo de datos (`prisma/schema.prisma`)

- **BrandConfig** — singleton (`id = "brand"`). Nombre, slogan, idea central, propósito, visión, misión, promesa, arquetipo. Json: `buyerPersonas`, `toneOfVoice`, `quarterlyObjectives`, `cadence`.
- **Pillar** — nombre, slug, color (hex), `targetPercentage`, `funnelStage` (TOFU/MOFU/BOFU), objetivo, CTA por defecto, métrica principal, orden.
- **ContentItem** — título, `status`, `format`, `platform` + `crossPostTo` (Json), `pillarId` **obligatorio**, `series` (encapsulado), `publishDate`, guion (`hook`, `body`, `cta`, `bRollNotes`, `notes`), `checklist` (Json), `referenceLinks` (Json), `position` (orden en el Kanban).

La forma de cada Json está en `src/lib/types/brand.ts`: si cambiás uno, actualizá ambos lados.

## Reglas de negocio (quality gates)

1. **Guion completo para grabar.** Una pieza no puede pasar a «Listo para grabar» —ni a ningún estado posterior (Edición, Programado, Publicado)— si `hook` o `cta` están vacíos (solo espacios cuenta como vacío).
2. **Pilar obligatorio.** Todo `ContentItem` pertenece a un `Pillar` (`pillarId` no nulo). Un pilar con contenidos no se puede borrar (`onDelete: Restrict`).

Las reglas viven en `src/lib/domain/content-rules.ts` (funciones puras: `canMoveToStatus`, `countScriptWords`, `estimateDurationSeconds`). **Todo cambio de estado pasa por `canMoveToStatus`**, tanto en el servidor (Server Actions, que son la autoridad) como en la UI (para avisar y deshabilitar). Nunca actualices `status` directo con Prisma sin validarlo.

## Convención de carpetas

```
prisma/
  schema.prisma         # modelos y enums
  migrations/           # migraciones versionadas (se commitean)
  seed.ts               # datos de ejemplo de wije
src/
  app/                  # rutas (App Router). Una carpeta por módulo:
    strategy/  pipeline/  scripts/[id]/  calendar/
    <módulo>/actions.ts # Server Actions del módulo ("use server")
    <módulo>/_components/  # componentes privados del módulo
  components/
    ui/                 # primitivas reutilizables (Button, Badge, Card…)
    layout/             # shell: sidebar, header, theme toggle
  lib/
    db.ts               # cliente Prisma único (server-only)
    domain/             # reglas de negocio puras, sin React ni Prisma
    constants/          # etiquetas en español, órdenes, constantes
    types/              # tipos de los campos Json
    queries/            # lecturas reutilizables de la base (server-only)
  generated/prisma/     # cliente Prisma generado (no editar, no commitear)
```

Reglas:
- Server Components por defecto; `"use client"` solo donde hay interacción.
- Las escrituras van por Server Actions dentro del módulo; las lecturas compartidas, en `src/lib/queries/`.
- Etiquetas visibles en español siempre desde `src/lib/constants/`, nunca escritas a mano en componentes.
- Colores de pilar: siempre desde `pillar.color` (dato), nunca hardcodeados en la UI.

## Marca: fuentes de verdad

- Manifiesto de la marca: https://claude.ai/artifact/LZPGMmPs7At9msyszMjmPN
- Estrategia de contenido (Notion): https://app.notion.com/p/Estrategia-de-Contenido-wije-435cd2a41a7881c78435d9fd04c9ce6d

Resumen que usa el seed:
- **Pilares (fase 1, semanas 1–4):** Reconocimiento · TOFU · 50 % — Posicionamiento · MOFU · 35 % — Ventas · BOFU · 15 %.
- **Subtemas / encapsulados:** Primero el agua · Simple de verdad · Probado en casa · Lo que nos preguntan · El ritual · Desde la poza (≤ 10 %).
- **Persona principal:** Sofía (25–40, Pocitos/Punta Carretas/Cordón, alquila) · 55 %. Secundarias, aún hipótesis: regalo útil 20 %, peluquería o estudio 15 %, familia con niños 10 %.
- **Cadencia:** 8 piezas al mes, feed lunes (Reconocimiento) y jueves (Posicionamiento o Ventas), 1 jornada de grabación al mes. Plan desde el lunes 21-12-2026.

### Voz de la marca (aplica también a los textos de la UI y del seed)
Voseo en lo escrito · títulos en minúscula de oración · `wije` siempre en minúscula · sin signos de exclamación ni emojis · una idea por pieza · verbos de cuidado, no de guerra · «cabello», no «pelo» · nunca prometer más que lo comprobado (reduce el cloro).

## Diseño (desde la Fase 2)

- Sistema de diseño de wije: identidad **Poza v2** (paleta crema, índigo, agua clara y agua; tipografía **Figtree**). Los colores de pilar del seed son provisorios hasta tomar los tokens reales.
- Lineamientos de Apple (Human Interface Guidelines): jerarquía clara, mucho espacio, tipografía legible, controles nativos y respeto por Dark Mode y accesibilidad.
- Referencia de interacción: Linear / Raycast (atajos de teclado, densidad cuidada, transiciones sutiles).

## Roadmap

| Fase | Alcance | Estado |
| --- | --- | --- |
| 1 · Cimientos | Next + Tailwind + Prisma/SQLite, schema, seed, este archivo | Hecha |
| 2 · Layout + `/strategy` | Shell con navegación, tema claro/oscuro, sistema de diseño wije, vista de estrategia | Próxima |
| 3 · `/pipeline` | Kanban con @dnd-kit, filtros, quality gate al mover | — |
| 4 · `/scripts/[id]` | Estudio de guiones, contador, teleprompter | — |
| 5 · `/calendar` | Vista mensual y semanal | — |
