---
name: ui-screens
description: "Crea y revisa pantallas/vistas (Blade, HTML, Livewire) usando los componentes de ui-web-components y Tailwind, sin inventar UI custom. Usala SIEMPRE que haya que crear o modificar una vista, listado, formulario, modal, dashboard, layout o cualquier markup en un proyecto que use la librería (tags `<ui-button>`, `<ui-card>`, `<ui-select>`, `clousis::internal`…), y también cuando pidan revisar o auditar vistas por cosas mal escritas, HTML que la librería ya resuelve, colores o estilos fuera de los tokens, o clases del CSS viejo (panel-assets). Si el pedido toca una vista, esta skill aplica aunque no mencionen la librería."
---

# ui-screens — pantallas con la librería, sin UI custom

La librería (`ui-web-components`, 117 componentes, Light DOM, Tailwind + tokens `--ui-*`) ya resuelve casi todo lo que una
pantalla necesita. El error típico de un agente no es usarla mal: es **no buscar** y escribir `<button class="…">`,
`<select>`, una caja con borde que "parece una card" o `text-gray-500`. Esta skill existe para evitarlo y para
detectarlo en lo que ya está escrito.

**Principio:** componente primero. Lo custom solo existe si no hay componente, y entonces se registra el hueco
(`references/gaps.md`), no se esconde.

## 0. Antes de tocar nada
1. **Reglas del proyecto**: leé `.agents/UI-SPEC.md` si existe (reglas locales; en Clousis suma a las de esta skill).
2. **Versión**: el catálogo de esta skill es de la versión que dice `references/manifest.json › generatedFrom.version`.
   Compará con la que carga el layout (`grep -rn "ui-web-components@v" <paquete o layouts>`). Si difieren, regenerá
   (`node scripts/build-manifest.mjs <ruta a la librería>`) o avisá que pueden faltar/sobrar atributos.
3. **Layout**: en Clousis las vistas **extienden** `clousis::internal` (staff) o `clousis::panel` (cliente); nunca se copia
   el layout. Secciones: `title`, `main-title`, `main-subtitle`, `main-actions`, `content`, `scripts`.

## 1. Flujo A — crear o modificar una pantalla
1. **Descomponé** la pantalla en piezas: encabezado/acciones, filtros, datos (tabla/lista/tarjetas), formularios,
   estados (vacío, cargando, error), overlays (modal/confirmación/menú).
2. **Para cada pieza, buscá el componente ANTES de escribir markup**:
   `references/decision-guide.md` (necesito X → uso Y) → API exacta en `references/catalog.md`
   (`grep -n "### \`<ui-select>\`" -A14 references/catalog.md`) → ejemplo copiable en `references/examples.md`.
3. **Esqueleto**: partí de `references/screen-recipes.md` (listado, formulario, detalle, modal, dashboard, kanban…).
   Esas recetas ya cumplen todas las reglas.
4. **Escribí** respetando las reglas duras (abajo; detalle y porqué en `references/rules.md`). Tailwind solo para
   layout/espaciado y **tokens** para color (`references/tokens-and-tailwind.md`).
5. **Auditá lo que escribiste** (obligatorio, ver Flujo B): `node scripts/audit.mjs <tus archivos>`.
   Corregí todo `error` y `warn`; los `hint` se evalúan.
6. **Verificá en pantalla** si hay navegador: se ve bien claro y oscuro (`<button ui-theme-toggle>`), en mobile y sin
   errores en consola. Que el audit pase no prueba que la UI funcione.
7. **Cerrá**: resumí qué componentes usaste y, si hubo un hueco, anotalo en `.agents/REPORTS.md` y **preguntá** si
   una regla nueva se guarda en `.agents/UI-SPEC.md` (así lo pide el CLAUDE.md de Clousis; no la agregues sin preguntar).

Si hay algo que "no se puede" con la librería: no lo simules con HTML crudo (`references/gaps.md`, sección E).

## 2. Flujo B — auditar vistas existentes
```bash
node scripts/audit.mjs resources/views            # error + warn
node scripts/audit.mjs resources/views --hints    # + "¿esto es un ui-card / ui-badge?"
node scripts/audit.mjs archivo.blade.php --json   # para procesar
node scripts/audit.mjs --rules                    # lista de reglas
```
Valida contra `references/manifest.json` (generado del código fuente): tags, atributos, valores permitidos, hijos válidos,
overlays con `<template>`, composición de card/table/modal, colores fuera de tokens, `style=""`, clases legacy, HTML
nativo que ya tiene componente, accesibilidad mínima. Entiende la sintaxis de Blade (`{{ }}`, `@if`, `@foreach`, directivas custom).

**Cómo trabajar un informe grande**
- Ordená por impacto: primero `error` (rompe o viola regla dura), después `warn`, y los `hint` solo si se pide.
- Agrupá por regla y corregí **por patrón**, no archivo por archivo. Las cuatro más rentables suelen ser
  `card-padding`, `table-in-card`/`table-body-padding`, `select-native-option` y `raw-control`.
- **No es auto-fix ciego**: `raw-control`, `custom-*` y `modal-form-structure` implican decidir diseño. Proponé el cambio y
  mostrá el antes/después; ante duda, preguntá.
- Un `unknown-attribute`/`remove-class-unsupported` puede ser un **hueco de la librería** y no un error de la vista:
  contrastalo con `references/gaps.md` antes de "arreglar" borrando el atributo.
- Excepciones legítimas: comentario `{{-- ui-audit-ignore regla1,regla2 --}}` en la línea de arriba o la misma.
  Carpetas enteras (landing pública con su propio CSS, emails): `.ui-audit.json` en la raíz
  `{ "exclude": ["resources/views/portal/**"], "ignore": ["inline-style"] }`. Emails, PDFs y `welcome.blade.php` se omiten solos.
- Después de corregir, volvé a correr el audit y mostrá el antes/después de los conteos.

## 3. Reglas duras (resumen — id = regla del audit)
1. **`select-native-option`** `ui-select`/`multiselect`/`autocomplete` usan `<ui-option>`, nunca `<option>`; valor inicial en `value` del select.
2. **`card-padding`** `ui-card` con `ui-card-header/body/footer` ⇒ `remove-class="p-5"` (o `padding="none"`).
3. **`table-in-card`** `ui-table` dentro de `ui-card` ⇒ `remove-class="border"` en la tabla.
4. **`table-body-padding`** `ui-card-body` con un `ui-table` ⇒ `remove-class="p-5"` en el body.
5. **`dialog-form`/`modal-form-structure`** formularios en `ui-modal` (`.show()`/`.close()`), nunca `ui-dialog`; el `<form>` envuelve un
   `ui-card remove-class="p-5"` con header / body / footer (Cancelar + Enviar).
6. **`overlay-template`** el contenido de modal/dialog/popover/context-menu va dentro de su `<template>` (`data-popover-content`, `data-menu-items`).
7. **Programático**: `UiDialog.confirm/prompt` y `UiToast.show` (no `window.uiConfirm`, no `__uiwc.confirm`). Tu JS corre antes que la librería (`defer`).
8. **`unknown-component`/`unknown-attribute`/`invalid-value`** no inventes tags, atributos ni valores: están en `catalog.md`. `ui-tooltip`, `ui-theme-toggle`, `ui-sidebar-toggle` son atributos globales.
9. **`form-native-submit`** `ui-slider`, `ui-file-upload`, `ui-pillbox`, `ui-otp-input`, `ui-knob`, `ui-rating`… no viajan en un `<form>` nativo.
10. **`a11y-icon-button`/`a11y-field-label`** campo con `label`; botón solo-ícono con `label` (el `ui-tooltip` no alcanza).
11. **`off-token-color`/`hex-color`** solo tokens (`base-*`, `brand-*`, `surface`, `success|warning|danger|info`). Nada de `text-gray-500`, `bg-white`, `[#hex]`, `style="color:…"`.
12. **`inline-style`/`legacy-class`** nada de `style=""` estático ni clases del CSS viejo; ajustar un componente = `remove-class`, no CSS.
13. **`raw-control`/`raw-icon`/`custom-*`** nada de `<button>`/`<input>`/`<select>`/`<table>`/`<i class="pi">` sueltos ni cajas que imitan card/badge/avatar/spinner: hay componente.
14. **`js-only-prop`** `ui-filter-bar.fields` solo por JS; `rows`/`data`/`segments` preferentemente por JS.
15. **Componentes que capturan su contenido** (⏺ en el catálogo) no reflejan cambios posteriores del texto interno: atributo o `wire:key`.

## 4. Tailwind en una línea
Libre para **layout, espaciado, tamaño y responsive**; **colores solo con tokens**; tipografía con `ui-text`; para tocar un
componente, `remove-class`. Nunca `dark:` (los tokens ya cambian solos). Detalle y mapa de reemplazos en `references/tokens-and-tailwind.md`.

## 5. Mapa de archivos
| Archivo | Cuándo leerlo |
|---|---|
| `references/decision-guide.md` | siempre, antes de escribir markup: "necesito X → uso Y" |
| `references/catalog.md` | API exacta (atributos, valores, defaults, eventos) — **generado**, no editar |
| `references/examples.md` | snippet de uso + versión Blade/Livewire de cada componente — **generado** |
| `references/rules.md` | el porqué y la forma correcta de cada regla, con código |
| `references/screen-recipes.md` | esqueletos de pantallas completas (todos pasan el audit) |
| `references/tokens-and-tailwind.md` | colores, qué Tailwind sí/no, mapa de reemplazo |
| `references/gaps.md` | lo que la librería no tiene (medido en vistas reales) y cómo se registra |
| `references/manifest.json` | datos de máquina que usa el audit — **generado** |
| `scripts/audit.mjs` · `selftest.mjs` · `build-manifest.mjs` | verificador, su autotest y el generador del manifiesto |

## 6. Mantener la skill al día
Cuando cambie la librería: `node scripts/build-manifest.mjs` (regenera `manifest.json`, `catalog.md`, `examples.md`;
informa desajustes código↔doc) y `node scripts/selftest.mjs` (casos buenos/malos + las recetas). Si aparece un error
nuevo recurrente en las vistas, agregá una regla en `scripts/audit.mjs` (+ un caso en `selftest.mjs`) y una fila en `rules.md`.
