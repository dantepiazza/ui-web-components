# Tokens y Tailwind

## Qué se carga
Las vistas reciben (vía el shell) `cdn.tailwindcss.com` (Play CDN) **y** `ui-web-components.css` precompilado, que ya
contiene toda la paleta de la librería: `base-50…950`, `brand-50…950`, `brand-fg`, `surface`, `sidebar`, `rail`,
`sidebar-fg`, `success|warning|danger|info` (+ `-fg`), con modificadores de opacidad (`/5…/95`) y los estados
`hover|focus|focus-visible|active|disabled`. El resto de utilidades de Tailwind (flex, grid, p-4, md:…) las genera el CDN.

## Paleta semántica
| Token | Para qué | Ejemplos |
|---|---|---|
| `base-*` | texto, bordes, fondos neutros. En dark la escala se **invierte** sola | `text-base-900` principal · `text-base-500` secundario · `text-base-400` tenue · `border-base-200` · `bg-base-50` / `bg-base-100` |
| `surface` | fondo de superficies elevadas (cards, inputs, modales) | `bg-surface` |
| `brand-*` + `brand-fg` | acento / acción | `bg-brand-900 text-brand-fg` · `text-brand-900` · `bg-brand-50` · `focus:ring-brand-500` |
| `success` `warning` `danger` `info` | estados (un solo tono + `-fg`) | `text-danger` · `bg-danger/10` · `border-warning/20` · `bg-success text-success-fg` |
| `sidebar` `rail` `sidebar-fg` | solo para el shell (color propio, independiente de brand) | no usar en pantallas |

Sin tono intermedio para los estados: variá con opacidad (`bg-danger/10` fondo suave, `/20` borde, sin sufijo sólido).

## Qué sí y qué no
**Sí** (Tailwind libre): layout (`flex grid gap-* items-* justify-* col-span-*`), espaciado (`p-* m-* space-*`),
tamaño (`w-* h-* min-* max-*`), responsive (`sm: md: lg:`), posición, overflow, `truncate`, `whitespace-*`,
estados (`hover:` `focus:`), y los tokens de color de arriba.
**No**: paleta cruda (`gray|slate|zinc|red|green|blue…-N`), `bg-white|bg-black|text-black` (no siguen el tema),
colores arbitrarios (`bg-[#5144fd]`, `text-[rgb(…)]`), `style=""` estático, hojas CSS propias, `dark:` (los tokens ya
cambian solos), tipografía a mano donde sirve `ui-text`.

## Mapa de reemplazo (lo que sugiere `audit.mjs`)
| Ves | Poné |
|---|---|
| `text-gray-500` / `text-zinc-500` / `text-slate-500` | `text-base-500` |
| `bg-gray-100` / `bg-zinc-100` | `bg-base-100` |
| `border-gray-200` | `border-base-200` |
| `bg-white` | `bg-surface` |
| `text-black` / `text-gray-900` | `text-base-900` |
| `text-red-600` / `text-rose-600` | `text-danger` |
| `bg-red-100` / `bg-rose-50` | `bg-danger/10` |
| `text-green-600` / `text-emerald-600` | `text-success` |
| `text-amber-600` / `text-yellow-600` / `text-orange-600` | `text-warning` |
| `text-blue-600` / `text-sky-600` | `text-info` |
| `text-indigo-600` / `bg-violet-600` | `text-brand-900` / `bg-brand-900` |

## Convenciones de espaciado de la casa
- Página: `<div class="p-4">` (o `p-6`) alrededor del contenido de `@section('content')`.
- Grillas de filtros/forms: `grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3|gap-4 items-end`.
- Acciones de pie: `flex justify-end gap-2`. Pila vertical: `flex flex-col gap-4`.
- Columnas de tabla con acciones: `class="text-right whitespace-nowrap"`.
- Separación entre cards: `grid gap-4` o `space-y-4`.

## Tipografía
Títulos y textos con `ui-text` (`as` = semántica, `size`/`weight`/`color` = diseño). Texto corriente dentro de
`ui-card-body` puede ir sin estilo. No hay escala propia: usar `xs…3xl`.

## Dark mode
Automático con los tokens. Se activa con `class="dark"` en `<html>` (`<button ui-theme-toggle>` lo alterna y lo guarda).
Si algo "no cambia" en oscuro, casi siempre es un color fijo (`bg-white`, hex, paleta cruda): cambiarlo por token.
Los componentes de color literal (`ui-badge variant="purple"`, `ui-hero-card tone`, `ui-nav-card tone="violet"`) ya traen su par claro/oscuro.

## Personalizar la marca (no es tarea de una pantalla)
Se redefinen las variables `--ui-*` (canales RGB separados por espacio: `--ui-brand-900: 81 68 253`) en `:root` y
`.dark` del tema del proyecto (`theme.blade.php`). Nunca tocar colores desde una vista.
