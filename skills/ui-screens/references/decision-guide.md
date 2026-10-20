# Guía de decisión: "necesito X → uso Y"

Usala **antes** de escribir una sola etiqueta. Para la API exacta de cada componente: `catalog.md`.
Para un ejemplo copiable: `examples.md`. Para las trampas: `rules.md`.

## Texto, íconos y jerarquía
| Necesito | Uso | Notas |
|---|---|---|
| Título / párrafo / texto secundario / etiqueta | `ui-text as="h1..h4\|p\|span\|label" size weight color` | `as` es la semántica, `size` el tamaño: son independientes. `color="muted"` para secundario. Nunca `<p class="text-sm text-base-500">`. |
| Ícono | `ui-icon name="check"` / `name="pi pi-wallet"` | 60 incluidos; el resto se trata como clases de fuente de íconos. |
| Ícono en caja de color | `ui-thumb color size shape` | Contenido libre (ícono, iniciales, imagen). |
| Foto/iniciales de persona | `ui-avatar name src size shape` · varios apilados: `ui-avatar-group` | |
| Bandera de país | `ui-flag country="AR"` | |
| Separador | `ui-divider` (con texto opcional) | Dentro de `ui-menu`/`ui-sidebar` el separador es `<hr>`. |
| Lista con ícono/título por ítem | `ui-list` (`<li icon title>`), `variant="right"` = "etiqueta … valor" | Para menús de enlaces: `ui-menu`. |
| Bloque plegable simple | `ui-details summary` | Varios exclusivos: `ui-accordion` + `ui-accordion-item`. |

## Estado, feedback y carga
| Necesito | Uso | Notas |
|---|---|---|
| Estado/contador de una fila o ítem | `ui-badge variant` | Solo presentación. |
| Etiqueta que se puede quitar | `ui-tag removable` (`ui-tag-remove`) | |
| Píldora con ícono/avatar | `ui-chip` | |
| Etiqueta con color que viene de datos | `ui-kanban-label color="#7c3aed"` | Cualquier color CSS; sirve fuera del Kanban. |
| Mensaje en la página (aviso, error de formulario) | `ui-callout variant dismissible` | Los `session()`/`$errors` ya los pinta el shell. |
| Notificación efímera tras una acción | `UiToast.show(msg, {variant})` | Sin colocar nada a mano. |
| Confirmar / pedir un dato | `UiDialog.confirm(...)` / `UiDialog.prompt(...)` | `variant: 'danger'` para borrar. |
| Cargando algo | `ui-spinner` · botón: `ui-button loading` · bloque: `ui-skeleton variant="text\|circle\|rect"` | Nunca `animate-spin`/`animate-pulse` a mano. |
| Progreso | `ui-progress-bar value max variant` · varios tramos: `ui-metergroup` (`.segments`) · circular: `ui-knob` | |
| Lista/tabla vacía o sin resultados | `ui-empty-state icon title desc` (+ botón como hijo) | |
| Tooltip | atributo `ui-tooltip="…"` (+ `ui-tooltip-placement`) | **Atributo**, no tag. No reemplaza el `label` de un botón solo-ícono. |
| Calificación | `ui-rating` | No viaja en un form nativo. |

## Acciones
| Necesito | Uso | Notas |
|---|---|---|
| Botón | `ui-button variant="primary\|secondary\|ghost\|outlined" color="brand\|base\|success\|warning\|danger\|info" size icon icon-position type loading` | Forma y color son ejes separados. Solo-ícono ⇒ `label`. |
| Botón que navega | `ui-button href target` | Renderiza un `<a>`; nunca `<a class="btn">`. |
| Grupo de botones | `ui-button-group` | |
| Acción principal + variantes | `ui-splitbutton` (`ui-splitbutton-select`) | |
| Copiar al portapapeles | `ui-button-copy value` | |
| Acciones flotantes | `ui-speeddial` + `ui-speeddial-item` | |
| Barra de acciones sobre una tabla | `ui-toolbar justify` | `ui-topbar` es solo el header de página. |
| Cambiar tema | `<button ui-theme-toggle>` | Atributo global. |

## Formularios (un campo = un componente)
| Dato | Uso | `name`/submit |
|---|---|---|
| Texto, email, tel, url | `ui-input label type name error help-text icon` | ✔ |
| Contraseña | `ui-input-password` | ✔ |
| Búsqueda | `ui-input-search` | ✔ |
| Número con +/- | `ui-number-input min max step` | ✔ |
| Texto largo | `ui-textarea rows` | ✔ |
| Una opción de lista (corta/media) | `ui-select` + `ui-option` (+ `searchable` si es larga) | ✔ |
| Lista muy larga con autocompletado | `ui-autocomplete` + `ui-option` | ✔ |
| Varias opciones | `ui-multiselect` (+ `searchable`) | ✔ con `name` (hidden `name[]`) |
| Sí/No | `ui-checkbox` (con texto) o `ui-switch` (encendido/apagado inmediato) | ✔ |
| Una entre pocas (visibles) | `ui-radio-group` + `ui-radio` | ✔ |
| Fecha / hora | `ui-date-picker` / `ui-time-picker` (calendario suelto: `ui-calendar`) | ✔ |
| Color | `ui-color-picker` | ✔ |
| Archivo simple / con arrastre | `ui-input-file` / `ui-file-upload` | ✔ / ✘ |
| Imagen recortable | `ui-cropper` | ✘ (emite `dataURL`) |
| Rango | `ui-slider` | ✘ |
| Código OTP | `ui-otp-input length` | ✘ |
| Etiquetas libres | `ui-pillbox` | ✘ |
| HTML enriquecido | `ui-rich-text-editor` | ✘ |
| Mensaje de chat | `ui-composer` | ✘ |
| Agrupar campos con título | `ui-fieldset legend` | |
| Barra de filtros de listado | `ui-filter-bar` (`.fields` por JS) | emite `ui-filter-apply` |
| Layout del form | Tailwind: `grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4` | no hay componente de "fila de form" |

## Contenedores y tarjetas
| Necesito | Uso |
|---|---|
| Panel genérico | `ui-card` + `ui-card-header/body/footer` (regla 2) |
| KPI de dashboard | `ui-stat-card icon label value trend trend-dir tone` |
| Persona/workspace con foto y 1 línea | `ui-profile-card` |
| Atajo/opción clickeable (menús de configuración, grillas) | `ui-nav-card layout="row\|center\|inline\|tile\|accent" tone` |
| Aviso grande con botón | `ui-banner-card` · promo vistosa: `ui-hero-card tone` |
| Dos paneles redimensionables | `ui-split-panel` + 2 `ui-split-pane` |

## Datos
| Necesito | Uso | Notas |
|---|---|---|
| Tabla simple (server-side) | `ui-table striped compact` + `<table>` real | Paginación: `ui-pagination page total-pages` (evento `ui-page-change`, **no navega solo**). |
| Tabla con orden en cliente | `ui-data-grid` + `ui-data-grid-column` (`.rows`) | Sin paginación/edición. |
| Gráfico de barras/líneas | `ui-chart type="bar\|line"` (`.data`) | No hay torta/donut. |
| Calendario | `ui-calendar` | |
| Línea de tiempo | `ui-timeline` + `ui-timeline-item` | |
| Tablero kanban | `ui-kanban` > `ui-kanban-column` > `ui-kanban-card` (+ `ui-kanban-label`, `ui-avatar-group`) | Eventos `ui-kanban-move/sort`, ver `catalog.md`. |
| Explorador de archivos | `ui-file-manager` + `ui-file-manager-item/folder/action` | Sin backend: vos pasás los datos y escuchás eventos. |
| Carrusel | `ui-carousel` + `ui-carousel-slide` | |
| Video | `ui-video src poster` · lista: `ui-video-playlist` | |
| Jerarquía expandible | `ui-tree` + `ui-tree-item` | |

## Navegación y estructura
| Necesito | Uso |
|---|---|
| Shell de app | `ui-rail` (+ `-first`/`-last`) · `ui-sidebar` (+ `-header/-section/-group/-footer`) · `ui-main` · `ui-topbar` — en Clousis lo da el layout del paquete |
| Menú vertical / dropdown | `ui-menu` (`<a>`, `<hr>`, `.menu-section`) dentro de `ui-popover` |
| Barra horizontal con submenús | `ui-navbar` + `ui-menu-item` |
| Migas | `ui-breadcrumb` (dentro de `content`, primer elemento) |
| Pestañas | `ui-tabs` + `ui-tab-panel label [active]` |
| Pasos | `ui-stepper` + `ui-step label` |
| Paginación | `ui-pagination` |
| Paleta de comandos | `ui-command-palette` + `ui-command` |

## Superpuestos
| Necesito | Uso |
|---|---|
| Formulario o contenido libre flotante | `ui-modal` (`position`) — regla 5 |
| Mensaje/confirmación | `UiDialog.confirm/prompt` (o `ui-dialog` con `<template>` para un mensaje fijo) |
| Panel anclado a un botón | `ui-popover placement` + `<template data-popover-content>` |
| Menú contextual (click derecho) | `ui-context-menu` + `<template data-menu-items>` |
| Pull-to-refresh móvil | `ui-pull-refresh` (`ui-refresh` → `.complete()`) |

## Clases del CSS viejo (panel-assets) → componente
`btn*`→`ui-button` · `tag*`→`ui-tag`/`ui-badge` · `panel*`→`ui-card` · `stat-tile`→`ui-stat-card` · `field*`→campo + grid ·
`checkbox/radio/switch`→`ui-checkbox/ui-radio/ui-switch` · `dropdown-select*`→`ui-select` · `empty-state*`→`ui-empty-state` ·
`tabs/tab`→`ui-tabs` · `steps/step`→`ui-stepper` · `accordion*`→`ui-accordion` · `dialog*`→`ui-modal` · `popover*`→`ui-popover` ·
`menubar*/megamenu*`→`ui-navbar`+`ui-menu-item` · `panelmenu*`→`ui-sidebar-group` · `avatar`→`ui-avatar` · `carousel*`→`ui-carousel` ·
`pagination/page-btn`→`ui-pagination` · `skeleton`→`ui-skeleton` · `progress-*`→`ui-progress-bar` · `breadcrumb`→`ui-breadcrumb` ·
`kanban-*`→`ui-kanban*` · `toast`→`UiToast.show` · `side-panel/nav-item/menu-divider/rail-*`→`ui-sidebar`/`ui-rail`.

## Lo que NO existe (ver `gaps.md`)
Torta/donut · botón tipo "link" · segmented control · select con grupos · tabla con selección/orden de servidor ·
`required` en `ui-select` · `value` en `ui-switch`. No los simules con HTML crudo: registrá el hueco.
