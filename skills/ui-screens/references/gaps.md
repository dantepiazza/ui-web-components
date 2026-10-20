# Huecos conocidos de la librería

**Qué es esto:** cosas que las vistas piden y la librería hoy no ofrece. Sirve para dos cosas:
1. Un agente que se topa con una de estas **no la simula con HTML crudo ni con un hack**: usa el workaround de la tabla,
   lo registra en `.agents/REPORTS.md` del proyecto y avisa.
2. Es un backlog priorizado para quien mantiene la librería.

Evidencia: auditoría de **242 vistas** de wyspot, jobed, filesdrive, payments, accounting, taxes, gateway y hostbi
(octubre 2026, librería 0.0.3, excluyendo emails/PDF). "×N" = cantidad de usos reales que chocaron con el hueco.
Re-medir con `node scripts/audit.mjs <carpeta de vistas> --json` y agrupar por regla.

## A. Atributos que las vistas usan y el componente ignora
| Componente | Falta | Uso real | Qué pasa hoy | Workaround |
|---|---|---|---|---|
| `ui-switch` | `value` | ×22 | el `<input>` interno manda `on`, no `1` | leer con `$request->boolean('x')` (no la regla `boolean` estricta) o hidden input fallback |
| `ui-select` | `required` | ×10 | no valida en el navegador | validar en servidor; mostrar `error="…"` |
| `ui-input-password` | `minlength` ×3 · `autocomplete` ×2 | | ignorado (afecta gestores de contraseñas) | — registrar (ya existen en `ui-input`) |
| `ui-input` | `size` ×1 (variante compacta para celdas de tabla) | | ignorado | para inputs en celdas: hoy se copian las clases a mano; **registrar el hueco** |

*Resueltos en la librería (ya existen, usarlos):* `ui-input` `readonly`, `maxlength`, `minlength`, `pattern`, `autocomplete`;
`ui-multiselect` `name` (hidden `name[]`) + precarga con `<ui-option selected>` o `el.values = [...]`;
`ui-rich-text-editor` `name`; `ui-autocomplete` `remote` + evento `ui-search` (`detail.resolve(items)`);
`ui-stat-card` `href`/`target`; `ui-knob` `suffix`/`readonly`; `ui-cropper` `src`.
| `ui-select` | `error` | ×2 | no muestra mensaje | mostrar el error con `ui-text color="danger" size="sm"` debajo |
| `ui-checkbox` | `help-text` | ×1 | ignorado | `ui-text size="xs" color="muted"` debajo |
| `ui-date-picker` | `type` (fecha+hora) | ×1 | solo fecha | `ui-date-picker` + `ui-time-picker` |
| `ui-modal` / `ui-tabs` | `remove-class` | ×38 / ×4 | no implementado: resto del `ui-dialog` viejo | sacar el atributo |

## B. Vocabulario que las vistas esperan y no existe
| Escriben | Cae a | Correcto |
|---|---|---|
| `ui-text size="base"` ×18 | `md` (visualmente igual) | `size="md"` |
| `ui-text weight="light"` ×17 | `normal` | `normal` (no hay `light`) |
| `ui-text tone="…"` ×5 | se ignora | `color="…"` |
| `ui-button variant="danger"` ×17 | funciona como alias | `color="danger"` |
| `ui-button size="small"` ×2 | `md` | `size="sm"` |
| `ui-button icon-position="right"` ×1 | `start` | `end` |
| `ui-button variant="link"` ×1 | `primary` | no existe estilo "link": `variant="ghost"` |
| `ui-badge variant="secondary"` ×1 | `neutral` | `neutral` |
| `ui-icon name="flag"` ×1 | busca clases CSS "flag" y no muestra nada | falta en el set de 60; usar `pi pi-flag` |

## C. Limitaciones por diseño (no son bugs; hay que saberlas)
- **Componentes que capturan contenido** (⏺ en `catalog.md`): no reflejan cambios posteriores de su HTML interno. En Livewire,
  `wire:key` que cambie con el dato, o pasar el texto por atributo.
- **`ui-select`/`ui-autocomplete`**: las opciones se leen una vez; lista dinámica ⇒ re-crear el componente.
- **`ui-chart`**: solo barras y líneas, sin leyenda ni tooltip. No hay torta/donut/semi-donut. Para esos casos: registrar el hueco.
- **`ui-pagination`**: solo emite `ui-page-change`; no genera links ni navega.
- **`ui-table`**: capa de estilo sobre un `<table>` real; sin orden, selección ni paginación (eso es `ui-data-grid`, que solo ordena en cliente).
- **`ui-toast`**: siempre oscuro (a propósito, en ambos temas).
- **`ui-dialog`**: caja fija; para contenido libre es `ui-modal`.
- **Sin componente**: segmented control / toggle group, select con grupos (`optgroup`), fila de formulario (label + campo en línea),
  tabs verticales, breadcrumbs con menú.

## D. Documentación de la librería que quedó vieja
- El README menciona `badge color="blue"`; `ui-badge` usa `variant` (`neutral|primary|success|warning|danger|info|purple|pink|indigo|cyan`).
- La tabla de convenciones de Blade de `clousis/microservices` (`conventions.md` §7) nombra las secciones `subtitle`/`actions`,
  pero los layouts reales usan `main-title` / `main-subtitle` / `main-actions`. **Mandan los layouts**.
- El comentario del shell dice que `window.__uiwc.confirm` queda deprecado; las vistas usan `UiDialog.confirm`/`UiToast.show`
  (globales que define el shell).

## E. Cómo registrar un hueco nuevo
En `.agents/REPORTS.md` del proyecto (si CLAUDE.md lo define): componente, qué se necesitaba, cómo se resolvió de forma
provisoria y en qué vista. Si es una regla de uso (no un hueco), preguntar al usuario si se guarda en `.agents/UI-SPEC.md`.
