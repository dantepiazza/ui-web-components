# Reglas duras

Leer antes de escribir markup. Cada regla trae su **id** (el mismo que usa `scripts/audit.mjs`), el porqué y la
forma correcta. Las reglas 1-5 son las del `UI-SPEC.md` de Clousis; el resto salen de leer el código de la librería
y de medir 258 vistas reales (ver `gaps.md`).

> Atajo: si dudás de un atributo o de un valor, **no lo adivines**: buscalo en `catalog.md`
> (`grep -n "ui-select" -A14 references/catalog.md`). Si no está ahí, no existe.

---

## A. Composición (UI-SPEC)

### 1. `select-native-option` — `ui-select` usa `ui-option`, nunca `<option>`
Con `<option>` el componente no funciona. El valor inicial va en `value` del `ui-select` (no `selected` en la opción).
Las `ui-option` se leen **una sola vez** al conectarse: si la lista cambia dinámicamente hay que re-crear el select
(en Livewire: `wire:key` que cambie con los datos). Vale igual para `ui-multiselect` y `ui-autocomplete`.

```blade
<ui-select name="status" label="Estado" value="{{ request('status') }}">
  <ui-option value="">Todos</ui-option>
  @foreach ($statuses as $s)
    <ui-option value="{{ $s }}">{{ ucfirst($s) }}</ui-option>
  @endforeach
</ui-select>
```
Reglas relacionadas: `option-selected-ignored` (`selected` se ignora) y `select-value-mismatch` (el `value` no coincide con ninguna opción).

### 2. `card-padding` — `ui-card` con `ui-card-*` adentro: `remove-class="p-5"`
`ui-card` aplica `p-5` a sí mismo y `ui-card-header/body/footer` aplican el suyo: sin quitarlo hay doble padding.
Equivalente más robusto: `padding="none"` (valores: `none|sm|md|lg`). Ojo: `remove-class="p-5"` solo actúa si el
padding efectivo es `md` (el default); con `padding="lg"` hay que quitar `p-7` (regla `remove-class-noop`).

```blade
<ui-card remove-class="p-5">
  <ui-card-header>…</ui-card-header>
  <ui-card-body>…</ui-card-body>
  <ui-card-footer>…</ui-card-footer>
</ui-card>
```
Una card **sin** header/body/footer (contenido directo) conserva su padding: ahí no se quita nada.

### 3. `table-in-card` — `ui-table` dentro de `ui-card`: `remove-class="border"` en el `ui-table`
La card ya tiene borde; el wrapper de la tabla agrega otro. Y `ui-table` envuelve un `<table>` **real** que escribís vos
(`thead/tbody`), no genera filas.

### 4. `table-body-padding` — `ui-card-body` que contiene un `ui-table`: `remove-class="p-5"` en el body
Para que la tabla llegue de borde a borde. Resultado típico completo:

```blade
<ui-card remove-class="p-5">
  <ui-card-header>Cobros</ui-card-header>
  <ui-card-body remove-class="p-5">
    <ui-table striped remove-class="border">
      <table>…</table>
    </ui-table>
  </ui-card-body>
</ui-card>
```

### 5. `dialog-form` / `modal-form-structure` — formularios en `ui-modal`, nunca en `ui-dialog`
`ui-dialog` es una caja de mensaje fija (confirmaciones). `ui-modal` es el panel libre: se abre con `.show(data)`,
se cierra con `.close(result)`, emite `ui-modal-close` con `detail.result`, y en mobile va a pantalla completa
(`position="center|left|right"`). Estructura estándar del formulario:

```blade
<ui-modal id="dialog-client">
  <template>
    <form method="POST" action="{{ route('clients.store') }}">
      @csrf
      <ui-card remove-class="p-5">
        <ui-card-header><ui-text as="h2" weight="semibold">Nuevo cliente</ui-text></ui-card-header>
        <ui-card-body class="grid gap-4">
          <ui-input label="Nombre" name="name" required></ui-input>
        </ui-card-body>
        <ui-card-footer class="flex justify-end gap-2">
          <ui-button type="button" variant="secondary" onclick="this.closest('ui-modal').close()">Cancelar</ui-button>
          <ui-button type="submit">Guardar</ui-button>
        </ui-card-footer>
      </ui-card>
    </form>
  </template>
</ui-modal>
<ui-button onclick="document.getElementById('dialog-client').show()">Nuevo</ui-button>
```
`ui-modal` **no implementa `remove-class`** (`remove-class-unsupported`): el `remove-class="p-6"` que arrastran muchas
vistas es un resto del `ui-dialog` viejo y no hace nada. Ver `ui-dialog` solo para `UiDialog.confirm/prompt`.

---

## B. Overlays y programático

### 6. `overlay-template` — el contenido va dentro de `<template>`
`ui-modal` y `ui-dialog` clonan **una vez** su `<template>`; `ui-popover` usa `<template data-popover-content>`;
`ui-context-menu` usa `<template data-menu-items>`. Contenido suelto fuera del template queda visible al lado del
`<dialog>`. Consecuencia útil: el estado de un formulario dentro del modal sobrevive entre aperturas (mientras no se
re-renderice el host).

### 7. Confirmaciones, prompts y toasts — API programática
- Confirmar: `UiDialog.confirm(msg, { title, confirmLabel, cancelLabel, variant: 'danger' }).then(ok => …)`;
  pedir un texto: `UiDialog.prompt(msg, { title, placeholder, value })` → `string | null`.
- Toast: `UiToast.show(msg, { variant: 'info|success|warning|danger', duration, heading })`.
- **En el shell de Clousis** (`clousis::private`) esos globales están definidos (`UiDialog`, `UiToast`). No usar
  `window.uiConfirm`/`window.uiToast` (no existen) ni depender de `window.__uiwc.confirm` (pendiente de deprecación).
- Mensajes de sesión (`session('success'|'error')`, `$errors`) ya los muestra el shell con `ui-callout`: no los repitas.

### 8. Orden de carga: tu JS corre ANTES que la librería
El shell carga la librería con `defer` y renderiza `@yield('scripts')` antes. En el top-level de tu script los
componentes todavía no existen: no llames `modal.show()` ni leas `.values` ahí. Hacelo dentro de handlers
(`onclick`, `addEventListener`) o con `customElements.whenDefined('ui-modal').then(...)`.

---

## C. Formularios

### 9. `form-native-submit` — no todo componente viaja en un `<form>` nativo
Participan del submit (tienen `name`): `ui-input`, `ui-input-password`, `ui-input-search`, `ui-input-file`, `ui-textarea`,
`ui-select`, `ui-autocomplete`, `ui-checkbox`, `ui-radio`/`ui-radio-group`, `ui-switch`, `ui-number-input`,
`ui-date-picker`, `ui-time-picker`, `ui-color-picker`.
**No** participan: `ui-slider`, `ui-file-upload`, `ui-pillbox`, `ui-otp-input`, `ui-knob`, `ui-rating`,
`ui-composer`, `ui-cropper`. Para esos: escuchá su evento y volcá a
`<input type="hidden" name="…">`, o usá Livewire/fetch. (`ui-multiselect` y `ui-rich-text-editor` sí: usan `name`.)

### 10. Eventos y Livewire
Los campos emiten `ui-input` `{value}` (y los `ui-input*`/`ui-textarea` también los nativos `input`/`change`, que
burbujean → `wire:model` funciona). `ui-select`/`ui-multiselect`/`ui-autocomplete` emiten `ui-change`
(`{value,label}` / `{values}`): con Livewire, `x-on:ui-change="$wire.country = $event.detail.value"`.
`ui-checkbox`/`ui-switch` aceptan `wire:model` directo (ver `examples.md`).

### 11. `a11y-field-label` / `a11y-icon-button` — nombres accesibles
- Todo campo lleva `label="…"` (o `aria-label`). `placeholder` no es un label (`a11y-placeholder-only`).
- Un `ui-button` con `icon` y sin texto **exige** `label="…"` (se usa como `aria-label`).
  `ui-tooltip="…"` **no** alcanza: solo agrega `aria-describedby`. Poné ambos con el mismo texto.
- `error="…"` en los campos muestra el mensaje en rojo: `error="{{ $errors->first('email') }}"`.

---

## D. Vocabulario de la librería

### 12. `unknown-component` / `unknown-attribute` / `invalid-value` — no inventar tags, atributos ni valores
La lista completa está en `catalog.md` (generado del código). Errores reales frecuentes:

| Escribían | Correcto |
|---|---|
| `<ui-text size="base">` | `size="md"` (`xs|sm|md|lg|xl|2xl|3xl`) |
| `<ui-text weight="light">` | `normal|medium|semibold|bold` |
| `<ui-text tone="…">` | `color="base|muted|brand|success|warning|danger|info"` |
| `<ui-button variant="danger">` | `color="danger"` (forma y color son ejes separados) |
| `<ui-button variant="link">` | `variant="ghost"` |
| `<ui-button size="small">` | `size="sm"` |
| `<ui-button icon-position="right">` | `icon-position="end"` |
| `<ui-badge variant="secondary">` | `neutral|primary|success|warning|danger|info|purple|pink|indigo|cyan` |
| `<ui-copy-button>`, `<ui-button-icon>`, `<ui-input-icon>`, `<ui-drawer>` | `ui-button-copy`, `ui-button icon label`, `ui-input icon`, `ui-modal position="left\|right"` |
| `<ui-tooltip>`, `<ui-theme-toggle>` | atributos globales: `ui-tooltip="…"`, `ui-theme-toggle`, `ui-sidebar-toggle` |

Atributos de HTML nativo (`readonly`, `maxlength`, `autocomplete`, `required` en select…) **no se reenvían** al control
interno salvo que el componente los declare. Si hace falta uno que falta: ver `gaps.md`, no hackear.

### 13. Los booleanos se escriben solos
`<ui-button disabled>`; `disabled="false"` sigue siendo `true` (`boolean-false`). Para condicionales:
`@if($x) disabled @endif` o `@disabled($x)`.

### 14. `js-only-prop` / `json-attr-data` — datos estructurados
`ui-filter-bar.fields` solo existe por JS. `ui-data-grid.rows`, `ui-chart.data`, `ui-metergroup.segments` aceptan JSON en el
atributo pero se rompen con comillas simples en los datos: preferí asignar la propiedad por JS (`el.rows = @json($rows)`).

### 15. Hijos válidos (`bad-child`, `missing-parent`, `split-panes`)
`ui-tabs` > `ui-tab-panel[label]`; `ui-stepper` > `ui-step[label]`; `ui-accordion` > `ui-accordion-item[label]`;
`ui-kanban` > `ui-kanban-column` > `ui-kanban-card`; `ui-rail` > `ui-rail-first` + `ui-rail-last`;
`ui-sidebar` > (`ui-sidebar-header`, `a`, `hr`, `ui-sidebar-section`, `ui-sidebar-group`, `ui-sidebar-footer`);
`ui-split-panel` > exactamente 2 `ui-split-pane`; `ui-radio-group` > `ui-radio`; `ui-timeline` > `ui-timeline-item`;
`ui-carousel` > `ui-carousel-slide`; `ui-data-grid` > `ui-data-grid-column`; `ui-command-palette` > `ui-command`.
Esos contenedores **no capturan** a sus hijos: no los envuelvas en `<div>` extra.

### 16. Componentes que **capturan** su contenido (⏺ en `catalog.md`)
`ui-button`, `ui-badge`, `ui-tag`, `ui-chip`, `ui-text`, `ui-callout`, `ui-table`, `ui-select`, `ui-multiselect`,
`ui-checkbox`, `ui-radio`, `ui-switch`, `ui-menu`, `ui-toolbar`, `ui-list`, … leen su HTML interno **una sola vez**.
Si un texto cambia después (Livewire/HTMX), el componente no lo refleja. Soluciones: que el texto vaya en un atributo
(`label`, `heading`, `title`…) cuando exista, o forzar la re-creación con `wire:key="x-{{ $valor }}"`.

---

## E. Estilo

### 17. `off-token-color` / `hex-color` — solo los tokens de la librería
Colores: `base-*` (neutros, texto/bordes/fondos), `brand-*` + `brand-fg`, `surface`, `success|warning|danger|info`
(+ `-fg`), `sidebar|rail|sidebar-fg`. Nunca `text-gray-500`, `bg-red-100`, `bg-[#123456]`, `style="color:#fff"`,
`bg-white`/`text-black` (no cambian en modo oscuro). Mapa rápido: `gray|zinc|slate…-N` → `base-N`; rojo → `danger`
(`bg-danger/10`, `text-danger`); verde → `success`; ámbar/amarillo → `warning`; azul/celeste → `info`; acento → `brand-N`.
El modo oscuro es automático con los tokens: no escribas `dark:` salvo en componentes de color literal.

### 18. `inline-style` / `legacy-class` — nada de CSS propio
Layout, espaciado y tipografía se resuelven con clases de Tailwind (`flex gap-3 items-center`, `p-4`, `w-full`,
`grid grid-cols-1 sm:grid-cols-2 gap-3`). Un `style=""` solo se acepta con valor dinámico (`style="width: {{ $pct }}%"`) o
variables CSS (`--x`). Para ajustar un componente: **`remove-class`** (no props nuevas, no CSS). Las clases del CSS viejo
(`btn`, `tag`, `panel`, `field`, `stat-tile`, `empty-state`, `menu-divider`, `kanban-column`…) tienen componente: ver
`decision-guide.md`.

### 19. `raw-icon` / `icon-unknown` — íconos
`<ui-icon name="check">` (60 incluidos, lista en `catalog.md`) o `name="pi pi-wallet"` para PrimeIcons (cualquier `name`
que no sea del set se trata como clases CSS). Nunca `<i class="pi …">` suelto. Dentro de `ui-button`: `icon="…"`.

### 20. `raw-control` / `custom-*` — no reimplementar lo que ya existe
`<button>`, `<input>`, `<select>`, `<textarea>`, `<table>`, `<details>`, `<dialog>`, `<progress>` y `<hr>` sueltos, o
cajas armadas a mano que parecen card/badge/avatar/spinner/skeleton/callout/overlay, casi siempre tienen componente.
Excepciones legítimas: `<button>`/`<a>`/`<hr>` dentro de `ui-menu`, `ui-sidebar`, `ui-splitbutton`, `ui-context-menu`,
`ui-navbar`; `<input type="hidden">`; `<button ui-theme-toggle|ui-sidebar-toggle>`; el `<table>` dentro de `ui-table`.

---

## F. Layout de pantalla

### 21. Shell y secciones
Se extiende el layout del paquete (`@extends('clousis::internal')` para staff, `clousis::panel` para cliente), nunca se
copia. Secciones: `title`, `main-title`, `main-subtitle`, `main-actions` (botones del topbar), `content`, `scripts`,
`navigation`/`nav-extra` (nav propia). El contenido va con padding propio (`<div class="p-4">`); una pantalla = un
`ui-topbar` (lo arma el shell desde `main-title`). Shell a mano (solo fuera de Clousis): ver `screen-recipes.md`.

### 22. Si algo no se puede hacer con la librería
1. Buscá en `decision-guide.md` y `catalog.md` (hay más componentes de los que parece).
2. Combiná componentes + Tailwind de layout.
3. Si sigue faltando: no lo inventes en la vista. Anotalo en `.agents/REPORTS.md` y preguntá si la regla/hueco se guarda
   en `.agents/UI-SPEC.md`.
