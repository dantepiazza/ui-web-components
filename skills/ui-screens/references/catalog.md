# Catálogo de componentes (generado — no editar a mano)

Fuente: `ui-web-components@0.0.9` · 120 componentes · regenerar con `node scripts/build-manifest.mjs`.

Convenciones: `attr` = atributo HTML · `attr: a|b|c` valores permitidos · `(=x)` default · booleanos se escriben solos (`<ui-x disabled>`) · todos los self-styling aceptan `remove-class` (marcados ✂) · ⏺captura = lee su contenido UNA vez al conectarse (cambios posteriores del HTML interno no se reflejan) · ⧉<template> = el contenido va dentro de ese <template>.

## General

### `<ui-avatar>`
<ui-avatar src="..." name="Dante H" size="md" shape="circle"> Falls back to initials from name when src is missing or fails to load.
- `name`
- `shape`: circle|square (=circle)
- `size`: sm|md|lg (=md)
- `src`

### `<ui-avatar-group>` ✂
<ui-avatar-group><ui-avatar name="Ana"></ui-avatar>...</ui-avatar-group> — overlapping avatar stack. No wrapper, no capture: children stay exactly as authored (so a framework can render/re-render them freely); the group only styles itself and ring-outlines eac
- `remove-class` (=—)
- `size`: sm|md|lg (=md)

### `<ui-callout>` ⏺captura
<ui-callout variant="warning" title="Atención" dismissible> — inline message box. Emits ui-callout-dismiss when the close button is clicked.
- `dismissible` (bool) (=false)
- `title`
- `variant`: info|success|warning|danger (=info)
- eventos: `ui-callout-dismiss` —

### `<ui-divider>` ⏺captura
<ui-divider> — horizontal or vertical separator, with an optional label.
- `orientation`: horizontal|vertical (=horizontal)

### `<ui-empty-state>` ⏺captura
<ui-empty-state icon="inbox" title="Sin resultados" desc="No encontramos nada."> — centered placeholder for an empty list/table/search. An optional default slot (e.g.
- `desc`
- `icon` (=folder)
- `title`

### `<ui-flag>`
<ui-flag country="AR"> — country flag from an ISO 3166-1 alpha-2 code. Renders an inline SVG for countries in the built-in set (accurate, no font/OS dependency); falls back to the native emoji flag for everything else (works on most platforms, but shows as pla
- `country`
- `size`: sm|md|lg (=md)

### `<ui-icon>`
<ui-icon name="check"> — inline SVG icon from the built-in set.  If name doesn't match a built-in icon, it's treated as one or more CSS classes from a third-party icon font already loaded on the page — e.g.
- `name` (=info)
- `size`: sm|md|lg (=md)

### `<ui-list>` ✂ ⏺captura
<ui-list title="Servicios" color="brand" variant="right"> — a <ul> where each <li> can take its own icon (renders a <ui-icon> instead of the bullet dot) and title (renders a <strong> alongside the item's text) — both optional:    <ui-list title="Mi título">   
- `color`: base|brand|success|warning|danger|info (=base)
- `icon`
- `remove-class` (=—)
- `size`: sm|md|lg (=md)
- `title`
- `variant`: left|right (=left)

### `<ui-profile-card>` ⏺captura
<ui-profile-card avatar-src="" avatar-text="DP" title="Dante Piazza" subtitle="Frontend"> — avatar + title + subtitle row, generic on purpose: a person, a workspace, a product, a team — anything with a picture, a name and one line of context. A default slot re
- `avatar-src`
- `avatar-text`
- `subtitle`
- `title`

### `<ui-skeleton>`
<ui-skeleton variant="text" width="12rem" height="1rem"> — loading placeholder block.
- `height`
- `variant`: text|circle|rect (=text)
- `width`

### `<ui-spinner>`
<ui-spinner size="md" label="Cargando"> — indeterminate loading indicator.
- `label` (=Cargando)
- `size`: sm|md|lg (=md)

### `<ui-text>` ⏺captura
<ui-text as="h2" size="xl" weight="semibold" color="danger"> — renders the semantic tag given in as (h1-h4, p, span, label) with a size/weight scale independent of the tag chosen, so heading level (semantics) and visual size (design) can vary independently. co
- `as`: h1|h2|h3|h4|p|span|label (=p)
- `color`: base|muted|brand|success|warning|danger|info
- `muted` (bool) (=false)
- `size`: xs|sm|md|lg|xl|2xl|3xl (=md)
- `weight`: normal|medium|semibold|bold (=normal)

### `<ui-thumb>` ✂
<ui-thumb color="brand" size="md"><ui-icon name="users"></ui-icon></ui-thumb> — fixed-size tinted box. Unlike <ui-avatar> (owns src/initials-fallback logic for a *person*), Thumb doesn't know or care what's inside — an icon, initials typed by hand, an <img>, a
- `color`: base|brand|success|warning|danger|info (=base)
- `remove-class` (=—)
- `shape`: square|circle (=square)
- `size`: sm|md|lg (=md)

## Indicadores

### `<ui-badge>` ⏺captura
<ui-badge variant="success"> — small status/count indicator. Purely presentational.
- `variant`: neutral|primary|success|warning|danger|info|purple|pink|indigo|cyan (=neutral)

### `<ui-chip>` ⏺captura
<ui-chip icon="star" avatar="DP" removable variant="primary"> — pill with an optional leading icon or avatar (initials), and an optional dismiss control. Emits ui-chip-remove when dismissed.
- `avatar`
- `icon`
- `removable` (bool) (=false)
- `variant`: neutral|primary|success|warning|danger|info|purple|pink|indigo|cyan (=neutral)
- eventos: `ui-chip-remove` —

### `<ui-metergroup>`
<ui-metergroup> — set .segments = [{ label, value, variant }] (percentages, ideally summing to ~100) as a JS property. Renders a single stacked bar plus a legend below, one dot+label per segment.
- `segments` (=[])
- `variant`: neutral|primary|success|warning|danger|info|purple
- datos estructurados: `.segments` — mejor setear la propiedad por JS (un atributo con JSON funciona, pero se rompe con comillas simples en los datos)

### `<ui-progress-bar>`
<ui-progress-bar value="60" max="100" variant="primary"> — determinate progress bar. Add indeterminate for an unknown-duration loading state.
- `indeterminate` (bool) (=false)
- `max` (=100)
- `value` (=0)
- `variant`: primary|success|warning|danger (=primary)

### `<ui-rating>`
<ui-rating value="3" max="5"> — star rating. Click (or Enter/Space while focused, with arrow-key adjustment) to change.
- `max` (=5)
- `readonly` (bool) (=false)
- `value` (=0)
- eventos: `ui-change` { value }

### `<ui-stat-card>`
<ui-stat-card icon="users" label="Postulantes" value="1.284" trend="+12%" trend-dir="up" tone="accent"> — dashboard KPI tile: icon badge + trend pill on top, big value, label below. Migrated from panel-assets' .stat-card (candidate #1 from the comparison pass)
- `href`
- `icon`
- `label`
- `target`
- `tone`: neutral|accent|success|warning|danger|info (=neutral)
- `trend`
- `trend-dir`: up|down (=up)
- `value`

### `<ui-tag>` ⏺captura
<ui-tag variant="primary" removable> — like a badge, with an optional dismiss control. Emits ui-tag-remove (bubbles, composed) when the remove button is clicked.
- `removable` (bool) (=false)
- `variant`: neutral|primary|success|warning|danger|info|purple|pink|indigo|cyan (=neutral)
- eventos: `ui-tag-remove` —

## Botones

### `<ui-button>` ⏺captura
<ui-button variant="primary" size="md" icon="check"> — wraps a real <button> internally so keyboard activation, focus and form submission work natively without extra JS. Set icon to show an icon alongside the text (icon-position="start", the default, or "end")
- `color`: brand|base|success|warning|danger|info
- `disabled` (bool) (=false)
- `href`
- `icon`
- `icon-position`: start|end (=start)
- `inverted` (bool) (=false)
- `label`
- `loading` (bool) (=false)
- `size`: sm|md|lg (=md)
- `target`
- `type`: button|submit|reset (=button)
- `variant`: primary|secondary|ghost|outlined (=primary)

### `<ui-button-copy>`
<ui-button-copy value="npm install foo"> — copies value to the clipboard on click, shows a checkmark for 1.5s as feedback. Emits ui-copy with { value } on success.
- `label` (=Copiar)
- `value`
- eventos: `ui-copy` { value }

### `<ui-button-group>` ⏺captura
<ui-button-group> — groups <ui-button> elements in a single visual row. v1: spacing only, no shared border-merging between adjacent buttons.

### `<ui-speeddial>`
<ui-speeddial> wrapping <ui-speeddial-item icon="..." label="..."> children — a floating "+" button that reveals a column of action buttons above it. Fixed to the viewport's bottom-right corner by default; add the inline attribute to render as a static block i
- `inline` (bool) (=false)
- eventos: `ui-speeddial-select` { index }

### `<ui-splitbutton>` ⏺captura
<ui-splitbutton label="Guardar"> — a primary action button plus a caret that opens a menu of secondary actions. Menu items are authored as the default slot content (e.g.
- `disabled` (bool) (=false)
- `label`
- `variant`: primary|secondary (=primary)
- eventos: `ui-splitbutton-action` — · `ui-splitbutton-select` { value, label }

## Formularios

### `<ui-autocomplete>`
<ui-autocomplete placeholder="Buscar país..."> with <ui-option value="ar">Argentina</ui-option> children — text input that filters the option list as you type (client-side substring match). Options are parsed into a plain array at connect time, so filtering 
- `clear-on-select` (bool) (=false)
- `disabled` (bool) (=false)
- `name`
- `placeholder` (=Buscar...)
- `remote` (bool) (=false)
- `value`
- eventos: `ui-input` { value } · `ui-change` { value, label } · `ui-search`

### `<ui-checkbox>` ⏺captura
<ui-checkbox name="tos" checked>Acepto los términos</ui-checkbox> — wraps a real <input type="checkbox"> so keyboard and form semantics work natively. Emits native change/input events from the inner control (bubbles).
- `checked` (bool) (=false)
- `disabled` (bool) (=false)
- `name`
- `value` (=on)

### `<ui-color-picker>`
<ui-color-picker label="Color de marca" value="#18181b"> — native color swatch paired with a synced hex text input. Emits ui-input with { value }.
- `disabled` (bool) (=false)
- `label`
- `name`
- `value` (=#18181b)
- eventos: `ui-input` { value }

### `<ui-composer>`
<ui-composer placeholder="Escribí un mensaje..."> — chat-style input: auto-growing textarea, Enter sends (Shift+Enter for a newline), optional attach button. Emits ui-composer-submit with { value } and clears itself.
- `allow-attach` (bool) (=false)
- `disabled` (bool) (=false)
- `placeholder` (=Escribí un mensaje...)
- `value`
- eventos: `ui-composer-submit` { value }

### `<ui-cropper>`
<ui-cropper aspect-ratio="1" name="image_data" remove-name="remove_image" src="...">  Funcionamiento estándar:  1. Vacío: el botón de subir (abajo a la derecha del marco) abre el selector de archivos.
- `aspect-ratio` (=1)
- `name`
- `output-size` (=400)
- `remove-name`
- `src`
- eventos: `ui-cropper-change` Evento con { zoom, offsetX, offsetY } en cada pan/zoom. · `ui-cropper-clear` Se vació la imagen con la cruz. · `ui-cropper-apply` Evento con { dataURL } al hacer click en "Recortar".

### `<ui-date-picker>`
<ui-date-picker label="Fecha de entrega" value="2026-09-04"> — text field that opens a <ui-calendar> popup on focus/click. Emits ui-input with { value }.
- `disabled` (bool) (=false)
- `label`
- `max`
- `min`
- `name`
- `placeholder` (=Elegir fecha)
- `value`
- eventos: `ui-input` { value }

### `<ui-fieldset>` ⏺captura
<ui-fieldset legend="Datos de facturación">...</ui-fieldset> — groups related form controls under a titled panel, using a real <fieldset>/<legend> pair.
- `legend`

### `<ui-file-upload>`
<ui-file-upload accept="image/*" multiple> — drag-and-drop dropzone over a hidden native file input, with a list of selected files and per-file remove. Emits ui-input with { files } (a File[]).
- `accept`
- `disabled` (bool) (=false)
- `label` (=Arrastrá archivos acá, o hacé click para elegir)
- `multiple` (bool) (=false)
- `name`
- `required` (bool) (=false)
- eventos: `ui-input` { files }

### `<ui-filter-bar>`
<ui-filter-bar> — a row of filter fields built entirely out of existing library components (ui-input-search, ui-switch, ui-select/ui-multiselect in display="count" mode, ui-button) — no styling API of its own, no runtime classes override; it's Tailwind-fixe
- `apply-label`
- `submit`: auto|button
- **solo por JS** (NO hay atributo HTML): `.fields`
- eventos: `ui-filter-change` { values, changed, applied } · `ui-filter-apply` { values, changed } · `ui-filter-clear` { values }

### `<ui-input>`
<ui-input label="Email" type="email" placeholder="vos@ejemplo.com" error="Requerido" icon="mail"> — text input with label, helper text and error state. Set icon for a decorative leading icon (or icon-position="end" for trailing) — a plain hint like a unit or a
- `autocomplete`
- `disabled` (bool) (=false)
- `error`
- `help-text`
- `icon`
- `icon-position`: start|end (=start)
- `inputmode`
- `label`
- `max`
- `maxlength`
- `min`
- `minlength`
- `name`
- `pattern`
- `placeholder`
- `readonly` (bool) (=false)
- `required` (bool) (=false)
- `step`
- `type` (=text)
- `value`
- eventos: `ui-input` { value }

### `<ui-input-file>`
<ui-input-file label="Currículum" accept=".pdf"> — compact single-line file field: a button plus the chosen filename, for a form row. For a drag-and-drop area with a file list, use <ui-file-upload> instead.
- `accept`
- `disabled` (bool) (=false)
- `label`
- `name`
- eventos: `ui-input` { file }

### `<ui-input-password>`
<ui-input-password label="Contraseña"> — password field with a show/hide toggle. Emits ui-input with { value }.
- `disabled` (bool) (=false)
- `error`
- `help-text`
- `label`
- `name`
- `placeholder`
- `required` (bool) (=false)
- `value`
- eventos: `ui-input` { value }

### `<ui-input-search>`
<ui-input-search placeholder="Buscar..."> — text input with a leading search icon and a clear button that appears once there's a value. Emits ui-input with { value } on every keystroke and on clear.
- `disabled` (bool) (=false)
- `label`
- `name`
- `placeholder` (=Buscar...)
- `value`
- eventos: `ui-input` { value }

### `<ui-knob>`
<ui-knob value="40" min="0" max="100" size="80"> — circular drag-to-set control. Drag, or focus it and use arrow keys / Home / End.
- `disabled` (bool) (=false)
- `label`
- `max` (=100)
- `min` (=0)
- `readonly` (bool) (=false)
- `size` (=80)
- `suffix`
- `value` (=0)
- eventos: `ui-input` { value }

### `<ui-multiselect>` ⏺captura
<ui-multiselect placeholder="Elegí tags"> with <ui-option value="js">JavaScript</ui-option> children — like <ui-select> but keeps multiple selections (shown as chips in the trigger) and stays open after each pick. Emits ui-change with { values }.
- `disabled` (bool) (=false)
- `display`: value|count (=value)
- `empty-label` (=Sin resultados)
- `label`
- `name`
- `placeholder` (=Seleccionar...)
- `search-placeholder` (=Buscar...)
- `searchable` (bool) (=false)
- `values` (=[])
- eventos: `ui-change` { values }

### `<ui-number-input>`
<ui-number-input label="Cantidad" value="1" min="0" max="10"> — number field with +/- stepper buttons, on top of a real <input type="number">. Emits ui-input with { value }.
- `disabled` (bool) (=false)
- `label`
- `max` (=Infinity)
- `min` (=-Infinity)
- `name`
- `step` (=1)
- `value` (=0)
- eventos: `ui-input` { value }

### `<ui-otp-input>`
<ui-otp-input length="6"> — one input box per digit, auto-advances focus and supports pasting the full code. Emits ui-input on every change and ui-otp-complete with { value } once all boxes are filled.
- `disabled` (bool) (=false)
- `length` (=6)
- eventos: `ui-input` { value } · `ui-otp-complete` { value }

### `<ui-pillbox>`
<ui-pillbox placeholder="Agregar tag..."> — free-text multi-value input. Enter or , adds a pill from the typed text; Backspace on an empty field removes the last pill.
- `disabled` (bool) (=false)
- `placeholder` (=Agregar...)
- `value`
- eventos: `ui-pillbox-change` { values }

### `<ui-radio>` ⏺captura
<ui-radio name="plan" value="pro">Plan Pro</ui-radio> — wraps a real <input type="radio">. Group several under <ui-radio-group name="plan"> to have the group manage name and emit a single change event for the selected value.
- `checked` (bool) (=false)
- `disabled` (bool) (=false)
- `name`
- `value`
- eventos: `ui-radio-group-change` { value }

### `<ui-rich-text-editor>` ⏺captura
<ui-rich-text-editor>initial &lt;b&gt;HTML&lt;/b&gt;</ui-rich-text-editor> — minimal WYSIWYG editor: a contenteditable region with a formatting toolbar built on document.execCommand. It's deprecated-but-still-broadly-supported and the simplest thing that wo
- `name`
- `placeholder` (=Escribí acá...)
- `variables`
- `variables-label` (=Variable)
- eventos: `ui-input` Evento con { value } (el HTML actual) en cada tecleo.

### `<ui-select>` ⏺captura
<ui-select placeholder="Elegí un país"> with <ui-option value="ar">Argentina</ui-option> children — custom dropdown select. Emits ui-change with { value, label }.
- `disabled` (bool) (=false)
- `display`: value|count (=value)
- `empty-label` (=Sin resultados)
- `label`
- `name`
- `placeholder` (=Seleccionar...)
- `search-placeholder` (=Buscar...)
- `searchable` (bool) (=false)
- `value`
- eventos: `ui-change` { value, label }

### `<ui-slider>`
<ui-slider label="Volumen" value="50" min="0" max="100"> — wraps a native <input type="range"> for free keyboard support (arrows, Home/End, PageUp/Down). Emits ui-input with { value }.
- `disabled` (bool) (=false)
- `label`
- `max` (=100)
- `min` (=0)
- `show-value` (bool) (=false)
- `step` (=1)
- `value` (=0)
- eventos: `ui-input` { value }

### `<ui-switch>` ⏺captura
<ui-switch checked>Notificaciones por email</ui-switch> — boolean toggle, built on a real (visually-hidden) <input type="checkbox"> for native keyboard support. Add loading while waiting for an async confirmation (e.g.
- `checked` (bool) (=false)
- `disabled` (bool) (=false)
- `loading` (bool) (=false)
- `name`
- `value` (=1)
- eventos: `ui-change` { checked }

### `<ui-textarea>`
<ui-textarea label="Comentario" rows="4" error="Requerido"> — multiline text field with label, helper text and error state. Emits native input/change (bubbles), plus ui-input with { value }.
- `disabled` (bool) (=false)
- `error`
- `help-text`
- `label`
- `name`
- `placeholder`
- `required` (bool) (=false)
- `rows` (=3)
- `value`
- eventos: `ui-input` { value }

### `<ui-time-picker>`
<ui-time-picker label="Hora de inicio" value="09:00"> — wraps a native <input type="time">, so the browser's own time UI and keyboard support apply. Emits ui-input with { value }.
- `disabled` (bool) (=false)
- `label`
- `name`
- `required` (bool) (=false)
- `value`
- eventos: `ui-input` { value }

## Layout

### `<ui-accordion>`
<ui-accordion> — wraps <ui-accordion-item> children as-is (no content capture/reparsing, so nested interactive content keeps working) and, unless multiple is set, closes every other item when one opens.
- `multiple` (bool) (=false)
- eventos: `ui-accordion-toggle` { open }

### `<ui-banner-card>` ✂
<ui-banner-card icon="zap" heading="Probá el modo oscuro" text="Se activa con un atributo, cero configuración" button-label="Activar" href="/settings/theme"> — promo banner: icon badge, heading/text, and a button. Uses the --ui-brand-* scale (not a literal 
- `button-label`
- `heading`
- `href`
- `icon`
- `remove-class` (=—)
- `text`
- eventos: `ui-banner-action` Al hacer click en el botón, solo si no hay href.

### `<ui-card>` ✂
<ui-card padding="md" no-border> — content container. Structure it with <ui-card-header>, <ui-card-body> and <ui-card-footer> for a divided header/body/footer layout (header/footer add their own divider automatically) — or skip all three and just put plain con
- `no-border` (bool) (=false)
- `padding`: none|sm|md|lg (=md)
- `remove-class` (=—)

### `<ui-details>` ⏺captura
<ui-details summary="Ver más">contenido</ui-details> — styled wrapper around a native <details>/<summary>, so expand/collapse is handled by the browser with zero JS. Emits native toggle (bubbles) from the inner <details>.
- `open` (bool) (=false)
- `summary`

### `<ui-drawer-form>` ✂
<ui-drawer-form heading="Nuevo cliente" action="/clients" method="post"> — panel lateral (drawer) con formulario: header (título + X), body con scroll y footer fijo. Es el armado que cada MS repetía a mano con <ui-modal position="right"> + card + header/body
- `action` (=post)
- `heading`
- `method` (=post)
- `position` (=right)
- `width` (=—)
- eventos: `ui-drawer-submit` · `ui-drawer-close`

### `<ui-hero-card>` ✂
<ui-hero-card tone="indigo" icon="pi pi-code" heading="Desplegá una app" text="..." button-label="Instalar aplicación" href="/apps"> — big promo/CTA card: gradient background, blurred glow, icon badge, heading, text, button. tone picks the color family (indigo
- `button-label`
- `heading`
- `href`
- `icon`
- `remove-class` (=—)
- `text`
- `tone`: indigo|emerald|amber|rose (=indigo)

### `<ui-main>` ✂
<ui-main> — the content column of the app shell: put a <ui-topbar> as its first child (sticky, scrolls with the rest) followed by your page content. Pairs with <ui-sidebar> — wrap both in a plain <div class="flex h-screen"> and flexbox handles the side-by-side

### `<ui-nav-card>` ✂
<ui-nav-card icon="users" heading="Gestionar equipo" text="Invitá personas y asigná roles" href="/team" layout="center" tone="info"> — clickable icon+title+text card for CTA/nav grids: shortcut tiles, a settings menu, a feature list. Wraps a real <a> (if href)
- `cta` (=Ver más)
- `heading`
- `href`
- `icon`
- `layout`: row|center|inline|tile|accent (=row)
- `remove-class` (=—)
- `text`
- `tone`: base|success|warning|danger|info|violet|rose (=base)
- eventos: `ui-nav-card-action` Al hacer click, solo si no hay href (si lo hay, navega normal).

### `<ui-nav-tabs>`
<ui-nav-tabs><a href="/a">Uno</a><a href="/b">Dos</a></ui-nav-tabs> — pestañas que son LINKS (navegan entre rutas), con el mismo aspecto que <ui-tabs>. La pestaña activa es la que tenga el atributo active (o aria-current); si ninguna lo tiene, la que coincida 
- `active`

### `<ui-rail>` ✂
<ui-rail> — the narrow icon strip next to <ui-sidebar> (workspace switcher, theme toggle, logout — one icon-sized control per action). Wraps two children, <ui-rail-first> and <ui-rail-last>, which split the rail into a group pinned to the start and one pinned 

### `<ui-rail-first>` ✂
<ui-rail-first> — the group pinned to the start of <ui-rail> (top on desktop, left on mobile). Put icon-only <ui-button>s inside.

### `<ui-rail-last>` ✂
<ui-rail-last> — the group pinned to the end of <ui-rail> (bottom on desktop, right on mobile). Put icon-only <ui-button>s inside.

### `<ui-repeatable>` ⧉<template>
<ui-repeatable add-label="Agregar ítem" min="1"> — filas repetibles con agregar / quitar (ítems de una factura, experiencia/educación/idiomas, etapas de un pipeline…).  Estructura: html <ui-repeatable add-label="Agregar ítem" min="1">   <template>     <input n
- `add-label` (=Agregar)
- `max` (=sin tope)
- `min` (=0)
- eventos: `ui-repeatable-remove` · `ui-repeatable-change` · `ui-repeatable-add`

### `<ui-split-panel>`
<ui-split-panel split="40" orientation="horizontal"> wrapping exactly two <ui-split-pane> children — resizable two-pane layout with a draggable divider. Plain custom element: panes keep their live content, only sizes are managed.
- `orientation`: horizontal|vertical (=horizontal)
- `split` (=50)
- eventos: `ui-split-resize` { split }

### `<ui-stepper>`
<ui-stepper><ui-step label="Datos" active>...</ui-step><ui-step label="Pago">...</ui-step></ui-stepper> — numbered step indicator + content panels, same "don't capture live children" reasoning as <ui-tabs>. Steps before the active one show a checkmark.
- eventos: `ui-stepper-change` Evento con { index } al cambiar de paso.

### `<ui-tabs>`
<ui-tabs><ui-tab-panel label="General">...</ui-tab-panel><ui-tab-panel label="Avanzado">...</ui-tab-panel></ui-tabs> — builds a tab list from each <ui-tab-panel>'s label and shows one at a time. Plain custom element (no Lit template): it never captures/reparse
- eventos: `ui-tabs-change` { label }

### `<ui-toolbar>` ⏺captura
<ui-toolbar justify="between"> — flex row for grouping actions/controls.
- `justify`: start|between|end (=start)

### `<ui-topbar>` ✂
<ui-topbar heading="Postulantes" subheading="36 vacantes activas"> — the app's fixed page header: a mobile hamburger (toggles <ui-sidebar> via window.__uiwc.sidebarToggle()), a title/subtitle, and a slot for actions on the right. This is the difference from <u
- `heading`
- `sidebar-toggle-display`
- `subheading`

## Overlay

### `<ui-command-palette>`
<ui-command-palette> with <ui-command value="new-file">Nuevo archivo</ui-command> children — global Cmd+K/Ctrl+K overlay with a search box that filters commands. Commands are parsed into a plain array at connect time (same reasoning as <ui-autocomplete>), so t
- eventos: `ui-command-select` { value, label }

### `<ui-context-menu>` ⧉<template[data-menu-items]>
<ui-context-menu> wrapping a target area plus a <template data-menu-items> with <button data-value="...">/<a data-value="..."> items — right-click the target to open the menu at the cursor. Emits ui-context-menu-select with { value, label }.
- eventos: `ui-context-menu-select` { value, label }

### `<ui-dialog>` ⧉<template>
<ui-dialog> wrapping a <template> with the dialog's markup — built on a native <dialog> shown via showModal(), which gives focus trap, top-layer stacking and Escape-to-close for free. Using <template> (cloned once, not reparsed HTML) keeps any nested form/inte
- `open`
- eventos: `ui-dialog-close` Al cerrarse (Escape, click en el backdrop, o .close()).

### `<ui-modal>` ⧉<template>
<ui-modal position="right"> wrapping a <template> with WHATEVER markup you want — a form, a video, another component, arbitrary HTML. Unlike <ui-dialog> (fixed "message box" shape, for confirmations and small forms), the modal defines no title/body/footer stru
- `open`
- `position`: center|left|right
- eventos: `ui-modal-close` Al cerrarse (Escape, click en el backdrop, o .close(result)). detail: { result }.

### `<ui-popover>` ⧉<template[data-popover-content]>
<ui-popover placement="bottom"> wrapping a trigger element plus a <template data-popover-content> with the panel's markup — click the trigger to toggle it. Using <template> (inert until cloned) instead of capturing/reparsing an HTML string keeps any nested 
- `placement`: bottom|top|bottom-end|top-end (=bottom)
- eventos: `ui-popover-open` Al abrirse. · `ui-popover-close` Al cerrarse (click afuera, Escape, o click en el trigger de nuevo).

### `<ui-toast>` ⏺captura
<ui-toast variant="success" duration="4000">Guardado</ui-toast> — self-dismissing notification. Append it to the page (e.g.
- `duration` (=4000)
- `heading`
- `variant`: info|success|warning|danger (=info)
- eventos: `ui-toast-dismiss` —

## Navegación

### `<ui-breadcrumb>` ⏺captura
<ui-breadcrumb><a href="/">Inicio</a><a href="/docs">Docs</a><span>Actual</span></ui-breadcrumb> — trail of links with an automatic separator between items (CSS-only, works on any number of children).

### `<ui-menu>` ⏺captura
<ui-menu> — generic vertical menu list: plain <a> links, a <hr> as a divider, and a direct child with class menu-section as a section heading — same child-class convention as <ui-card>'s card-header/card-footer. Distinct from <ui-navbar> (horizontal top bar

### `<ui-navbar>` ⏺captura
<ui-navbar> — horizontal top bar. Put a brand/logo and <ui-menu-item> links inside; layout is justify-between so the first child and the rest naturally end up on opposite sides if you wrap the links in their own container.

### `<ui-pagination>`
<ui-pagination page="1" total-pages="12"> — page number navigation with a windowed range around the current page. Emits ui-page-change with { page }.
- `page` (=1)
- `total-pages` (=1)
- eventos: `ui-page-change` { page }

### `<ui-sidebar>` ✂
<ui-sidebar> — vertical app-navigation sidebar: an optional <ui-sidebar-header> (logo, workspace switcher, whatever) and <ui-sidebar-footer> — either or both omittable — around a navigation tree.   Children follow the same convention as <ui-menu> — <a> links
- `open` (bool)

### `<ui-sidebar-group>` ⏺captura
<ui-sidebar-group label="Configuración" icon="settings"> — expandable node inside <ui-sidebar> (or standalone): a toggle button + a collapsible list of <a> links (same convention as <ui-sidebar> itself — class="active", <hr>, nested <ui-sidebar-group> for anot
- `icon`
- `label`
- `open` (bool) (=false)

### `<ui-tree>`
<ui-tree> — wraps <ui-tree-item> children, applying tree styling and keeping selection single (deselects the previous item when a new one is selected).
- eventos: `ui-tree-select` { label }

## Datos y medios

### `<ui-calendar>`
<ui-calendar value="2026-09-04"> — month grid, click a day to select. Also used internally by <ui-date-picker>.
- `max`
- `min`
- `value`
- eventos: `ui-change` { value }

### `<ui-carousel>`
<ui-carousel> wrapping <ui-carousel-slide> children — horizontal scroll-snap carousel with prev/next buttons and dot indicators. Uses native CSS scroll-snap instead of reimplementing drag/swipe physics, so touch scrolling works for free.
- eventos: `ui-carousel-change` { index }

### `<ui-chart>`
<ui-chart type="bar"> with .data = [{ label, value }, ...] set as a JS property — minimal inline-SVG chart with no external charting library. v1: bar and line, no legends/tooltips/animation yet.
- `color`
- `data` (=[])
- `height` (=200)
- `type`: bar|line (=bar)
- datos estructurados: `.data` — mejor setear la propiedad por JS (un atributo con JSON funciona, pero se rompe con comillas simples en los datos)

### `<ui-data-grid>`
<ui-data-grid> with <ui-data-grid-column field="name" label="Nombre" sortable> children — columns are declared in HTML, but rows are set as a JS property (grid.rows = [...]) since tabular data normally comes from an API/backend, not markup. v1: client-side col
- `rows` (=[])
- datos estructurados: `.rows` — mejor setear la propiedad por JS (un atributo con JSON funciona, pero se rompe con comillas simples en los datos)

### `<ui-file-manager>` ✂
<ui-file-manager path="Proyectos/2026" view="list"> + <ui-file-manager-item> children — a file browser UI with NO backend knowledge. The backend decides what's in the folder; you render those items as children and listen to events.
- `empty-label` (=Esta carpeta está vacía)
- `loading` (bool) (=—)
- `no-preview` (bool) (=—)
- `path`
- `remove-class` (=—)
- `root-label` (=Inicio)
- `single` (bool) (=—)
- `view`: list|grid (=list)
- eventos: `ui-fm-select` { ids, items } · `ui-fm-open` { itemId, type, name, item } · `ui-fm-navigate` { path } · `ui-fm-view` { view } · `ui-fm-contextmenu` { itemId, ids, x, y } · `ui-fm-action` { value, ids, itemId } · `ui-fm-download` { ids, items } · `ui-fm-preview` { itemId, name, kind } · `ui-fm-expand` { path } · `ui-fm-delete-request` { ids } · `ui-fm-rename-request` { itemId }

### `<ui-kanban>` ✂
Convierte un clon en HTML estático: cada custom element (tag con "-") pasa a <div>/<span> con las mismas clases, estilos y atributos, conservando su contenido ya renderizado. Sin esto, al insertar el clon los componentes Lit (light DOM) se vuelven a renderi
- `controlled`
- `readonly`
- eventos: `ui-kanban-move` { cardId, card, fromColumnId, toColumnId, fromOrderedIds, toOrderedIds, index } · `ui-kanban-sort` { cardId, card, columnId, orderedIds, index } · `ui-kanban-card-click` { cardId, card }

### `<ui-kanban-label>` ✂
<ui-kanban-label color="#7c3aed">Diseño</ui-kanban-label> — chip whose color comes from data (any CSS color: a label colour a user picked, stored in a DB). Background is that colour at ~13% over transparent, text is the colour itself — works on light and dark 
- `color` (=neutro)
- `remove-class` (=—)

### `<ui-table>` ✂ ⏺captura
<ui-table striped> — wraps a real <table> you author inside (thead/tbody/etc), applying consistent styling. Doesn't reinvent table semantics — v1 is a styling layer, not a data grid.
- `compact` (bool) (=false)
- `remove-class` (=—)
- `striped` (bool) (=false)

### `<ui-timeline>`
<ui-timeline> — wraps <ui-timeline-item> children as-is (no content capture).

### `<ui-video>`
<ui-video src="movie.mp4" poster="thumb.jpg"> — styled wrapper around a native <video controls>. v1 keeps the browser's own control bar (captions, fullscreen, volume, scrubbing all work out of the box) rather than rebuilding custom chrome.
- `autoplay` (bool) (=false)
- `loop` (bool) (=false)
- `poster`
- `src`

## Utilidades

### `<ui-pull-refresh>`
<ui-pull-refresh> — wrap scrollable content; on touch devices, dragging down from the very top reveals a spinner and, past a threshold, fires a ui-refresh event (bubbles). The spinner stays until you call .complete() on the element — same flow as Ionic's ion-r
- eventos: `ui-refresh` Se dispara al soltar tras pasar el umbral de arrastre. Burbujea. En el handler recargá los datos y llamá event.target.complete() al terminar.

## Otros

### `<ui-accordion-item>` ⏺captura
<ui-accordion-item label="Sección 1">contenido</ui-accordion-item> — collapsible panel. Use standalone or grouped inside <ui-accordion> (which coordinates single-open mode across siblings).
- `label`
- `open` (bool) (=false)
- eventos: `ui-accordion-toggle`

### `<ui-card-body>` ✂
<ui-card-body padding="md"> — the main section of a <ui-card>. Supports reactive padding attribute (none, sm, md, lg).
- `padding`

### `<ui-card-footer>` ✂
<ui-card-footer> — the bottom section of a <ui-card>, separated from what came before by a thin divider. Typically action buttons.

### `<ui-card-header>` ✂
<ui-card-header> — the top section of a <ui-card>, separated from what follows by a thin divider. Purely presentational (title/subtitle/actions, whatever you put inside) — the divider and spacing are automatic.

### `<ui-carousel-slide>`
<ui-carousel-slide> — one slide inside <ui-carousel>. Plain custom element, no template — content stays exactly as authored.

### `<ui-data-grid-column>`
<ui-data-grid-column field="name" label="Nombre" sortable> — declares one column of a <ui-data-grid>. Never rendered directly; <ui-data-grid> reads its attributes once at connect time.
- `field`
- `label`
- `sortable` (bool)

### `<ui-file-manager-action>`
<ui-file-manager-action value="rename" label="Renombrar" icon="edit" for="file folder"> — DATA, not UI: one extra entry for <ui-file-manager>'s context menu (the manager already provides Abrir / Vista previa and Descargar). Hidden; the manager reads it and emi

### `<ui-file-manager-folder>`
<ui-file-manager-folder path="Proyectos/2026" name="2026"> — DATA, not UI: one entry of the folder tree shown in <ui-file-manager>'s left bar. It renders nothing itself (it's hidden); the manager reads these and draws the tree.

### `<ui-file-manager-item>` ✂
<ui-file-manager-item item-id="12" name="Factura.pdf" type="file" size="1,2 MB" modified="01/10/2026"> — one file or folder row/tile inside <ui-file-manager>. Everything is data in attributes (the backend sends it; nothing is formatted here): name, type (file 
- `disabled` (bool)
- `ext`
- `href`
- `icon`
- `item-id`
- `modified`
- `name`
- `selected` (bool)
- `size`
- `thumb`
- `type`: file|folder

### `<ui-kanban-card>` ✂
<ui-kanban-card card-id="42" priority="high" due="2026-10-12" clickable> — a card in a <ui-kanban-column>. PRESENTATION ONLY: it never captures, wraps or moves its children, so whatever the server/framework renders inside stays exactly as rendered and survives
- `card-id`
- `clickable`
- `done`
- `draggable`
- `due`
- `priority`: high|medium|low
- eventos: `ui-kanban-card-click`

### `<ui-kanban-column>` ✂
<ui-kanban-column column-id="3" label="En curso" color="brand" wip-limit="5" progress> — a column of <ui-kanban-card>. Cards are plain direct children, in the order you render them; the column never moves, wraps or captures them, so server/framework re-renders
- `color`: base|brand|success|warning|danger|info
- `column-id`
- `label`
- `progress`
- `wip-limit`

### `<ui-menu-item>`
<ui-menu-item href="/docs" label="Docs"> — a link in a <ui-navbar> or standalone menu. Nest more <ui-menu-item> inside for a dropdown submenu (opens on click, closes on outside click / Escape) — nesting further builds a mega-menu.
- `href`
- `label`

### `<ui-option>` ⏺captura
<ui-option value="ar">Argentina</ui-option> — a single row inside <ui-select>/<ui-multiselect>. Purely presentational; the parent reads value and text content via event delegation, since Light DOM can't preserve listeners attached to reparsed markup.
- `selected` (bool) (=false)
- `value`

### `<ui-radio-group>` ⏺captura
<ui-radio-group name="plan" value="pro"> — wraps <ui-radio> children, assigning them all the same name and syncing which one is checked from value. Emits ui-radio-group-change with { value } when the selection changes.
- `name`
- `value`
- eventos: `ui-radio-group-change`

### `<ui-sidebar-footer>` ✂ ⏺captura
<ui-sidebar-footer> — the bottom area of a <ui-sidebar> (a "back to plan" link, a version number, whatever — any content). Optional: omit it and the sidebar has no footer at all.

### `<ui-sidebar-header>` ✂ ⏺captura
<ui-sidebar-header> — the top area of a <ui-sidebar> (logo, workspace switcher, whatever — any content). Optional: omit it and the sidebar has no header at all.

### `<ui-sidebar-section>` ✂
<ui-sidebar-section>Infraestructura</ui-sidebar-section> — a small uppercase group label between <a> links inside <ui-sidebar> (or <ui-sidebar-group>). Plain text content, no capture needed — it just styles itself.

### `<ui-speeddial-item>`
<ui-speeddial-item icon="user-plus" label="Nuevo postulante"> — one action inside a <ui-speeddial>. Plain data holder: <ui-speeddial> reads its icon/label attributes and builds the visible button itself, then hides the original element.

### `<ui-split-pane>`
<ui-split-pane> — one side of a <ui-split-panel>. Plain custom element with no template of its own; its content stays live, and <ui-split-panel> controls its size.

### `<ui-step>`
<ui-step label="Datos">contenido</ui-step> — one step inside <ui-stepper>. Plain custom element (no Lit template) so its content stays live between steps.
- `active` (bool)
- `label`

### `<ui-tab-panel>`
<ui-tab-panel label="General">contenido</ui-tab-panel> — a single tab's content. Used inside <ui-tabs>, which builds the tab list from each panel's label and toggles panels via the active attribute.
- `active` (=false)
- `label`

### `<ui-timeline-item>` ⏺captura
<ui-timeline-item date="Hoy" title="Pedido enviado">contenido</ui-timeline-item> — one entry in a <ui-timeline>, with a dot connected to the next item by a line.
- `date`
- `title`
- `variant`: default|success|danger (=default)

### `<ui-tree-item>`
<ui-tree-item label="Carpeta"><ui-tree-item label="Archivo"></ui-tree-item></ui-tree-item> — recursive tree node. Plain custom element (no Lit template): it builds its header row imperatively and leaves any nested <ui-tree-item> children exactly where they are
- `label`
- eventos: `ui-tree-select`

### `<ui-video-playlist>`
<ui-video-playlist> with <ui-video-playlist-item> children — a <ui-video> player plus a thumbnail list below it; clicking a thumbnail switches the source.

### `<ui-video-playlist-item>`
<ui-video-playlist-item src="clip.mp4" poster="thumb.jpg" title="Intro"> — one entry in a <ui-video-playlist>. Not rendered by itself; the playlist reads its attributes to build its thumbnail list.
- `poster`
- `src`
- `title`

## Atributos globales (NO son componentes — no existe `<ui-tooltip>` ni `<ui-theme-toggle>`)

- `ui-tooltip` — Tooltip sobre cualquier elemento: ui-tooltip="Texto" (+ ui-tooltip-placement="top|bottom|left|right")
- `ui-tooltip-placement` — Lado del tooltip: top (default), bottom, left, right
- `ui-theme-toggle` — Convierte cualquier elemento en el botón claro/oscuro (alterna class="dark" en <html>)
- `ui-sidebar-toggle` — Convierte cualquier elemento en el botón que abre/cierra <ui-sidebar> en mobile
- `remove-class` — Saca clases propias del componente: remove-class="p-5 border" (solo en los self-styling, marcados con ✂ en el catálogo)

## Íconos incluidos en `<ui-icon name="…">` (60)

check, x, chevron-down, chevron-up, chevron-left, chevron-right, info, star, heart, spinner, copy, search, eye, eye-off, upload, download, home, user, users, settings, trash, edit, plus, minus, menu, bell, calendar, clock, mail, phone, lock, unlock, filter, arrow-up, arrow-down, arrow-left, arrow-right, external-link, refresh, warning, folder, file, image, link, more-horizontal, more-vertical, map-pin, briefcase, tag, bookmark, globe, grid, list, credit-card, log-out, log-in, share, bold, italic, underline

Cualquier otro `name` se interpreta como clases CSS de una fuente de íconos ya cargada en la página (ej. PrimeIcons: `name="pi pi-server"`).
