#!/usr/bin/env node
// audit.mjs — revisa vistas (Blade / HTML) contra lo que ui-web-components permite.
//
//   node audit.mjs [rutas…] [--prefix ui] [--json] [--hints] [--strict]
//                  [--only regla,regla] [--ignore regla,regla] [--rules]
//
// Detecta dos familias de problemas:
//   A) cosas MAL ESCRITAS según la librería: tags/atributos/valores que no existen, hijos que no
//      corresponden, contenido fuera del <template>, combinaciones que rompen el layout…
//   B) cosas CUSTOM que la librería ya resuelve: <button>/<input>/<select> crudos, clases legacy de
//      panel-assets, colores fuera de la paleta, estilos inline, íconos con <i>, cards/badges
//      reimplementados a mano…
//
// Severidades: error (rompe o viola una regla dura) · warn (casi seguro un error) · hint (¿podría ser
// un componente?; solo con --hints). Código de salida 1 si hay errores (o warns con --strict).
// Silenciar una excepción puntual:  {{-- ui-audit-ignore regla1,regla2 --}}  en la línea de arriba o en la misma.
// Los datos de componentes salen de references/manifest.json (regenerar con build-manifest.mjs).

import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, dirname, resolve, extname, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const manifest = JSON.parse(readFileSync(join(here, '..', 'references', 'manifest.json'), 'utf8'));

// ======================================================================= reglas (metadatos)
export const RULES = {
  'unknown-component': ['error', 'El tag ui-* no existe en la librería (¿renombrado o eliminado?).'],
  'global-attr-as-tag': ['error', 'ui-tooltip / ui-theme-toggle / ui-sidebar-toggle son ATRIBUTOS globales, no tags.'],
  'unknown-attribute': ['warn', 'Atributo que el componente no declara ni lee: no se reenvía a ningún lado.'],
  'invalid-value': ['error', 'Valor fuera de los permitidos para ese atributo.'],
  'boolean-false': ['warn', 'Un atributo booleano con value="false" sigue siendo true; se quita para apagarlo.'],
  'deprecated-api': ['warn', 'API vieja que sigue funcionando como alias pero tiene reemplazo.'],
  'remove-class-unsupported': ['warn', 'remove-class en un componente que no lo implementa (no hace nada).'],
  'remove-class-noop': ['warn', 'remove-class no tiene efecto con el padding/estado actual.'],
  'js-only-prop': ['warn', 'Esa prop solo existe por JavaScript, no como atributo HTML.'],
  'json-attr-data': ['hint', 'Datos estructurados en atributo: funciona pero es frágil (comillas); mejor setear la propiedad por JS.'],
  'icon-unknown': ['warn', 'Ícono que no está en el set incluido (y no son clases de una fuente de íconos).'],
  'select-native-option': ['error', 'ui-select/multiselect/autocomplete usan <ui-option>, nunca <option>.'],
  'option-selected-ignored': ['warn', '`selected` en <ui-option> se ignora: el valor inicial va en `value` del select.'],
  'select-value-mismatch': ['warn', 'El `value` del select no coincide con ninguna <ui-option> estática.'],
  'card-padding': ['error', 'ui-card con ui-card-header/body/footer duplica padding: remove-class="p-5" (o padding="none").'],
  'table-in-card': ['error', 'ui-table dentro de ui-card duplica el borde: remove-class="border" en el ui-table.'],
  'table-body-padding': ['error', 'ui-card-body con un ui-table duplica el padding: remove-class="p-5" en el body.'],
  'dialog-form': ['error', 'No se usa ui-dialog para formularios: va ui-modal (dialog queda para confirm/prompt).'],
  'modal-form-structure': ['warn', 'Form en ui-modal: <form> > ui-card remove-class="p-5" > header / body / footer.'],
  'overlay-template': ['error', 'El contenido de modal/dialog/popover/context-menu va dentro de su <template>.'],
  'bad-child': ['warn', 'Hijo directo que el contenedor no espera.'],
  'missing-parent': ['warn', 'Componente fuera del contenedor para el que existe.'],
  'split-panes': ['error', 'ui-split-panel lleva exactamente dos ui-split-pane.'],
  'raw-control': ['warn', 'Control HTML nativo donde la librería tiene componente.'],
  'raw-link-button': ['warn', '<a> con pinta de botón: ui-button con href.'],
  'raw-icon': ['warn', 'Ícono con <i>/<span> de fuente: <ui-icon name="…"> acepta esas mismas clases.'],
  'legacy-class': ['warn', 'Clase del CSS viejo (panel-assets) que ya tiene componente.'],
  'off-token-color': ['error', 'Color de paleta Tailwind fuera de los tokens de la librería (base/brand/surface/success/…).'],
  'hex-color': ['error', 'Color hardcodeado (hex/rgb) en clase o style: usar tokens.'],
  'inline-style': ['warn', 'style="…" estático: usar clases de Tailwind (se permite si el valor es dinámico).'],
  'a11y-icon-button': ['error', 'ui-button solo con ícono necesita label="…" (nombre accesible).'],
  'a11y-field-label': ['warn', 'Campo sin label, aria-label ni placeholder.'],
  'a11y-placeholder-only': ['hint', 'Campo con placeholder pero sin label: el placeholder desaparece al escribir.'],
  'form-native-submit': ['warn', 'Este componente no tiene `name`: no viaja en un submit nativo del <form>.'],
  'custom-card': ['hint', '¿Es un ui-card reimplementado a mano?'],
  'custom-badge': ['hint', '¿Es un ui-badge / ui-tag?'],
  'custom-avatar': ['hint', '¿Es un ui-thumb / ui-avatar?'],
  'custom-spinner': ['hint', '¿Es un ui-spinner?'],
  'custom-skeleton': ['hint', '¿Es un ui-skeleton?'],
  'custom-overlay': ['hint', '¿Es un ui-modal / ui-popover?'],
  'custom-callout': ['hint', '¿Es un ui-callout?'],
  'custom-text': ['hint', 'Texto estilado a mano: revisar ui-text (as/size/weight/color).'],
  'custom-divider': ['hint', '<hr> suelto: ui-divider.'],
  'custom-details': ['hint', '<details> nativo: ui-details.'],
};

// ======================================================================= datos curados
const components = Object.fromEntries(Object.entries(manifest.components).filter(([, c]) => c.kind === 'component').map(([n, c]) => [n, c]));
const byTag = Object.fromEntries(Object.values(components).map((c) => [c.tag, c]));
const GLOBAL_ATTRS = new Set(Object.keys(manifest.globalAttributes));
const ICONS = new Set(manifest.icons);

// <ui-command> es un tag de datos que lee <ui-command-palette> (no es un custom element definido)
const DATA_TAGS = { 'ui-command': { parent: 'command-palette', attrs: ['value'] } };

const REMOVED_TAGS = {
  'ui-copy-button': 'ui-button-copy (renombrado)',
  'ui-button-icon': '<ui-button icon="…" label="…"> (sin texto = solo ícono)',
  'ui-input-icon': '<ui-input icon="…">',
  'ui-drawer': '<ui-modal position="left|right">',
  'ui-alert': '<ui-callout variant="…">',
  'ui-dropdown': '<ui-popover> + <ui-menu>',
  'ui-sidebar-item': '<a> (class="active") dentro de <ui-sidebar>',
  'ui-card-title': '<ui-card-header>',
  'ui-avatar-stack': '<ui-avatar-group>',
};

const GLOBAL_TAGS = {
  'ui-tooltip': 'ui-tooltip="Texto" sobre el elemento (y ui-tooltip-placement)',
  'ui-theme-toggle': '<button ui-theme-toggle>…</button>',
  'ui-sidebar-toggle': '<button ui-sidebar-toggle>…</button>',
};

const ALLOWED_CHILDREN = {
  tabs: ['tab-panel'], stepper: ['step'], accordion: ['accordion-item'], kanban: ['kanban-column'],
  'kanban-column': ['kanban-card'], 'radio-group': ['radio'], 'split-panel': ['split-pane'], carousel: ['carousel-slide'],
  timeline: ['timeline-item'], rail: ['rail-first', 'rail-last'], 'data-grid': ['data-grid-column'],
  speeddial: ['speeddial-item'], tree: ['tree-item'], select: ['option'], multiselect: ['option'], autocomplete: ['option'],
  'command-palette': ['command'], 'file-manager': ['file-manager-item', 'file-manager-folder', 'file-manager-action'],
};
const REQUIRED_PARENT = {
  'tab-panel': ['tabs'], step: ['stepper'], 'card-header': ['card'], 'card-body': ['card'], 'card-footer': ['card'],
  option: ['select', 'multiselect', 'autocomplete'], 'rail-first': ['rail'], 'rail-last': ['rail'],
  'sidebar-header': ['sidebar'], 'sidebar-footer': ['sidebar'], 'kanban-card': ['kanban-column'], 'kanban-column': ['kanban'],
  'timeline-item': ['timeline'], 'carousel-slide': ['carousel'], 'data-grid-column': ['data-grid'], 'speeddial-item': ['speeddial'],
  'split-pane': ['split-panel'], 'tree-item': ['tree', 'tree-item'], command: ['command-palette'],
  'file-manager-item': ['file-manager'], 'file-manager-folder': ['file-manager'], 'file-manager-action': ['file-manager'],
};

// componentes de formulario que NO envían valor en un submit nativo (sin `name`)
const NO_NAME = new Set(['slider', 'file-upload', 'pillbox', 'otp-input', 'knob', 'rating']);
const LABELED = new Set(['input', 'textarea', 'select', 'multiselect', 'autocomplete', 'input-password', 'input-file', 'date-picker', 'time-picker', 'number-input', 'color-picker', 'slider']);
const OVERLAY_HOSTS = new Set(['modal', 'dialog']);

const RAW_PARENT_OK = new Set(['menu', 'sidebar', 'sidebar-group', 'sidebar-header', 'sidebar-footer', 'splitbutton', 'context-menu', 'navbar', 'menu-item', 'breadcrumb', 'file-manager']);
const INPUT_MAP = {
  '': 'ui-input', text: 'ui-input', email: 'ui-input', tel: 'ui-input', url: 'ui-input', password: 'ui-input-password',
  search: 'ui-input-search', number: 'ui-number-input', file: 'ui-input-file (o ui-file-upload)', checkbox: 'ui-checkbox (o ui-switch)',
  radio: 'ui-radio / ui-radio-group', range: 'ui-slider', date: 'ui-date-picker', 'datetime-local': 'ui-date-picker + ui-time-picker',
  month: 'ui-date-picker', time: 'ui-time-picker', color: 'ui-color-picker', submit: 'ui-button type="submit"', button: 'ui-button',
  reset: 'ui-button type="reset"', image: 'ui-button',
};

const LEGACY = [
  [/^btn(-[a-z]+)?$/, 'ui-button (variant / color / size)'], [/^tag(-[a-z]+)?$/, 'ui-tag / ui-badge'],
  [/^panel(-header|-body)?$/, 'ui-card + ui-card-header / ui-card-body'], [/^stat-(tile|card)$|^st-(icon|value|label|body)$/, 'ui-stat-card'],
  [/^field(-grid)?$/, 'ui-input / ui-select … (el layout del form va con Tailwind: grid gap-4)'],
  [/^(checkbox|radio|switch)(-box|-track|-thumb)?$/, 'ui-checkbox / ui-radio / ui-switch'],
  [/^dropdown-select(-trigger|-panel|-option)?$/, 'ui-select + ui-option'], [/^empty-state(-icon|-title|-desc)?$/, 'ui-empty-state'],
  [/^tabs$|^tab$/, 'ui-tabs + ui-tab-panel'], [/^steps?$|^step-(dot|label)$/, 'ui-stepper + ui-step'],
  [/^accordion(-item|-header|-content)?$/, 'ui-accordion + ui-accordion-item'], [/^dialog(-overlay|-header|-body|-footer)?$/, 'ui-modal (o ui-dialog para confirm/prompt)'],
  [/^popover(-wrap|-row|-link)?$/, 'ui-popover'], [/^context-menu$/, 'ui-context-menu'],
  [/^menubar(-item|-link|-dropdown)?$|^megamenu-(panel|col)$/, 'ui-navbar + ui-menu-item'], [/^panelmenu-(item|header|content)$/, 'ui-sidebar-group / ui-accordion'],
  [/^avatar$/, 'ui-avatar'], [/^carousel(-track|-slide|-nav)?$/, 'ui-carousel + ui-carousel-slide'], [/^page-btn$|^pagination$/, 'ui-pagination'],
  [/^skeleton$/, 'ui-skeleton'], [/^progress-(track|fill)$/, 'ui-progress-bar'], [/^breadcrumb$/, 'ui-breadcrumb'],
  [/^kanban-(board|column|card)$/, 'ui-kanban + ui-kanban-column + ui-kanban-card'], [/^(side-panel|nav-item|menu-divider|rail-ic|rail-avatar)$/, 'ui-sidebar / ui-rail'],
  [/^topbar(-actions)?$/, 'ui-topbar'], [/^toast$/, 'ui-toast / window.__uiwc.toast()'], [/^spinner$/, 'ui-spinner'],
];

const PALETTE_FAMILY = {
  gray: 'base', slate: 'base', zinc: 'base', neutral: 'base', stone: 'base',
  red: 'danger', rose: 'danger', green: 'success', emerald: 'success', teal: 'success', lime: 'success',
  yellow: 'warning', amber: 'warning', orange: 'warning', blue: 'info', sky: 'info', cyan: 'info',
  indigo: 'brand', violet: 'brand', purple: 'brand', fuchsia: 'brand', pink: 'brand',
};
const COLOR_UTIL = '(?:bg|text|border|border-[trblxy]|ring|ring-offset|outline|divide|fill|stroke|from|via|to|placeholder|accent|caret|decoration|shadow)';
const OFF_TOKEN = new RegExp(`^(?:[a-z-]+:)*(${COLOR_UTIL})-(${Object.keys(PALETTE_FAMILY).join('|')})-(\\d{2,3})(?:/(\\d+))?$`);

const PASSTHROUGH_ATTR = /^(class|id|style|slot|hidden|title|lang|dir|role|tabindex|draggable|contenteditable|translate|accesskey|inert|autofocus|form|for|is|part|itemprop|itemscope|itemtype|data-.+|aria-.+|wire:.+|x-.+|@.+|:.+|v-.+|\[.+\]|\(.+\)|\*.+|ng-.+|#.+|hx-.+|up-.+|on[a-z]+|ui-audit-ignore)$/;

// ======================================================================= preproceso de fuente
const DIRECTIVES = 'if|elseif|else|endif|unless|endunless|isset|endisset|empty|endempty|foreach|endforeach|forelse|endforelse|for|endfor|while|endwhile|switch|case|break|endswitch|default|continue|include|includeIf|includeWhen|includeUnless|includeFirst|each|extends|section|endsection|show|yield|parent|stack|push|pushOnce|endpush|endPushOnce|prepend|endprepend|once|endonce|auth|endauth|guest|endguest|can|cannot|canany|endcan|endcannot|endcanany|env|endenv|production|endproduction|csrf|method|error|enderror|class|style|checked|selected|disabled|readonly|required|json|js|lang|choice|livewire|livewireStyles|livewireScripts|vite|props|aware|component|endcomponent|slot|endslot|useVite|session|endsession|hasSection|sectionMissing|dd|dump|inject|use';
const DIRECTIVE_RE = new RegExp(`@(?:${DIRECTIVES})\\b`, 'g');
const FILLER = '￼';

const blank = (m) => m.replace(/[^\n]/g, ' ');

function blankBalanced(src, start) {
  // src[start] === '(' → index just after the matching ')'
  let depth = 0;
  let q = null;
  for (let i = start; i < src.length; i++) {
    const c = src[i];
    if (q) {
      if (c === '\\') i++;
      else if (c === q) q = null;
      continue;
    }
    if (c === "'" || c === '"') q = c;
    else if (c === '(') depth++;
    else if (c === ')' && --depth === 0) return i + 1;
  }
  return src.length;
}

export function mask(src) {
  let out = src;
  out = out.replace(/\{\{--[\s\S]*?--\}\}/g, blank);
  out = out.replace(/<!--[\s\S]*?-->/g, blank);
  out = out.replace(/@php\b(?:\s*\([\s\S]*?\))?[\s\S]*?@endphp/g, blank);
  out = out.replace(/@verbatim[\s\S]*?@endverbatim/g, blank);
  out = out.replace(/<script\b[\s\S]*?<\/script>/gi, blank);
  out = out.replace(/<style\b[\s\S]*?<\/style>/gi, blank);
  out = out.replace(/<\?php[\s\S]*?\?>/g, blank);
  out = out.replace(/\{!!([\s\S]*?)!!\}|\{\{\{?([\s\S]*?)\}?\}\}/g, (m) => m.replace(/[^\n]/g, FILLER));
  // Blade directives (with their balanced argument list) → spaces, so `@if($a > 1)` can't break tag parsing
  let res = '';
  let last = 0;
  // known directives + ANY `@word(…)` (custom ones like @role/@permission) + @end…/@else…; Alpine's `@click="…"` has `=`, not `(`
  const GENERIC = new RegExp(`(?<![\\w@])@(?:${DIRECTIVES}|end[a-zA-Z]+|else[a-zA-Z]*|[a-zA-Z_]\\w*(?=\\s*\\())\\b`, 'g');
  for (const m of out.matchAll(GENERIC)) {
    if (m.index < last) continue;
    let end = m.index + m[0].length;
    let j = end;
    while (out[j] === ' ') j++;
    if (out[j] === '(') end = blankBalanced(out, j);
    res += out.slice(last, m.index) + blank(out.slice(m.index, end));
    last = end;
  }
  return res + out.slice(last);
}

// ======================================================================= parser
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr']);
const TAG_RE = /<(\/?)([A-Za-z][\w:.-]*)((?:"[^"]*"|'[^']*'|[^'">])*?)(\/?)>/g;
const ATTR_RE = /([^\s=/>"']+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g;

export function parse(masked, prefix = 'ui') {
  const nl = [];
  for (let i = 0; i < masked.length; i++) if (masked[i] === '\n') nl.push(i);
  const pos = (idx) => {
    let lo = 0;
    let hi = nl.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (nl[mid] < idx) lo = mid + 1;
      else hi = mid;
    }
    return { line: lo + 1, col: idx - (lo ? nl[lo - 1] : -1) };
  };
  const root = { tag: '#root', children: [], attrs: new Map(), parent: null, start: 0 };
  const stack = [root];
  for (const m of masked.matchAll(TAG_RE)) {
    const closing = m[1] === '/';
    let tag = m[2].toLowerCase();
    if (tag.startsWith(prefix + '-')) tag = 'ui-' + tag.slice(prefix.length + 1);
    if (closing) {
      for (let i = stack.length - 1; i > 0; i--) {
        if (stack[i].tag === tag) {
          stack[i].closeStart = m.index;
          stack[i].end = m.index + m[0].length;
          stack.length = i;
          break;
        }
      }
      continue;
    }
    const attrs = new Map();
    for (const a of m[3].matchAll(ATTR_RE)) {
      const name = a[1].toLowerCase();
      if (name === '/') continue;
      attrs.set(name, a[2] ?? a[3] ?? a[4] ?? '');
    }
    const node = {
      tag, raw: m[2], attrs, children: [], parent: stack[stack.length - 1], start: m.index,
      openEnd: m.index + m[0].length, ...pos(m.index),
    };
    node.parent.children.push(node);
    if (!(m[4] === '/' || VOID.has(tag))) stack.push(node);
    else node.end = node.openEnd;
  }
  return { root, masked };
}

// ======================================================================= helpers de reglas
const bare = (tag) => (tag.startsWith('ui-') ? tag.slice(3) : null);
const dynamic = (v) => typeof v === 'string' && v.includes(FILLER);
const tokens = (v) => (v || '').split(/\s+/).filter(Boolean);
const walk = (node, fn) => {
  for (const c of node.children) {
    fn(c);
    walk(c, fn);
  }
};
const ancestors = (node) => {
  const out = [];
  for (let p = node.parent; p && p.tag !== '#root'; p = p.parent) out.push(p);
  return out;
};
const hasAncestor = (node, test) => ancestors(node).some(test);
const descendants = (node, test) => {
  const out = [];
  walk(node, (n) => test(n) && out.push(n));
  return out;
};

function innerText(ctx, node) {
  if (node.closeStart == null) return null;
  return ctx.masked
    .slice(node.openEnd, node.closeStart)
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, '')
    .trim();
}

function levenshtein(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
const nearest = (name, list) => {
  const best = list.map((n) => [n, levenshtein(name, n)]).sort((a, b) => a[1] - b[1])[0];
  return best && best[1] <= Math.max(2, Math.floor(name.length / 3)) ? best[0] : null;
};

const familyAttrs = {};
for (const [n, c] of Object.entries(components)) {
  const set = (familyAttrs[c.family] ||= new Set());
  Object.keys(c.attrs).forEach((a) => set.add(a));
  Object.keys(c.jsProps || {}).forEach((a) => set.add(a));
}

const paddingOk = (card, removeAttr = 'remove-class') => {
  const padding = card.attrs.get('padding');
  if (padding === 'none') return true;
  const removed = tokens(card.attrs.get(removeAttr));
  const effective = { sm: 'p-3', md: 'p-5', lg: 'p-7' }[padding] || 'p-5';
  return removed.includes(effective);
};

// ======================================================================= motor de reglas
export function auditSource(src, { prefix = 'ui', file = '' } = {}) {
  const masked = mask(src);
  const { root } = parse(masked, prefix);
  const ctx = { masked, src };
  const partial = isPartial(file);
  const findings = [];
  const report = (node, rule, message, fix) => findings.push({ file, line: node.line, col: node.col, rule, severity: RULES[rule][0], tag: node.raw || node.tag, message, fix });

  const all = [];
  walk(root, (n) => all.push(n));

  for (const node of all) {
    const tag = node.tag;
    const name = bare(tag);
    const attrs = node.attrs;
    const comp = byTag[tag];

    // ---------------------------------------------------------------- ui-* tags
    if (tag.startsWith('ui-')) {
      if (GLOBAL_TAGS[tag]) report(node, 'global-attr-as-tag', `<${node.raw}> no es un componente: es un atributo global.`, GLOBAL_TAGS[tag]);
      else if (REMOVED_TAGS[tag]) report(node, 'unknown-component', `<${node.raw}> ya no existe.`, `Usá ${REMOVED_TAGS[tag]}`);
      else if (!comp && !DATA_TAGS[tag]) {
        const near = nearest(name, Object.keys(components));
        report(node, 'unknown-component', `<${node.raw}> no existe en la librería.`, near ? `¿Querías <ui-${near}>?` : 'Revisá references/catalog.md antes de inventar un componente.');
      }
    }

    // ---------------------------------------------------------------- atributos
    if (comp) {
      const fam = familyAttrs[comp.family] || new Set();
      for (const [a, v] of attrs) {
        if (a.includes(FILLER)) continue;
        if (a === 'remove-class') {
          if (!comp.removeClass) report(node, 'remove-class-unsupported', `<${node.raw}> no implementa remove-class: el atributo no hace nada.`, tag === 'ui-modal' ? 'Sacalo (era un resto del ui-dialog viejo): el modal no trae padding propio; el padding lo da tu contenido / ui-card.' : 'Sacá el atributo o ajustá con otra prop del componente.');
          continue;
        }
        const own = comp.attrs[a];
        const js = comp.jsProps?.[a];
        if (GLOBAL_ATTRS.has(a) || PASSTHROUGH_ATTR.test(a)) continue;
        if (js) {
          if (!js.attributeWorks) report(node, 'js-only-prop', `\`${a}\` de <${node.raw}> solo se asigna por JavaScript (el.${a} = …); no existe como atributo.`, `document.querySelector('…').${a} = [...]`);
          else report(node, 'json-attr-data', `\`${a}\` en atributo: funciona (Lit parsea JSON) pero se rompe con comillas simples en los datos.`, `Asignar por JS: el.${a} = @json(...)`);
          continue;
        }
        if (!own && !fam.has(a)) {
          const near = nearest(a, [...Object.keys(comp.attrs), ...fam]);
          report(node, 'unknown-attribute', `\`${a}\` no es un atributo de <${node.raw}> (no se reenvía al control interno).`, near ? `¿Querías \`${near}\`?` : 'Ver references/catalog.md; si falta en la librería, anotarlo en .agents/REPORTS.md en vez de hackearlo.');
          continue;
        }
        if (own && v !== undefined && !dynamic(v)) {
          if (own.enum?.length && v !== '' && !own.enum.includes(v) && !(tag === 'ui-button' && a === 'variant' && v === 'danger')) report(node, 'invalid-value', `${a}="${v}" no es válido en <${node.raw}>.`, `Valores: ${own.enum.join(' | ')}`);
          if ((own.type === 'boolean' || own.docType === 'boolean') && /^(false|0)$/i.test(v)) report(node, 'boolean-false', `${a}="${v}" sigue siendo true en HTML.`, `Quitá el atributo \`${a}\` para apagarlo (o renderizalo condicional).`);
        }
      }
    }

    // ---------------------------------------------------------------- APIs viejas
    if (tag === 'ui-button' && attrs.get('variant') === 'danger') report(node, 'deprecated-api', 'variant="danger" es un alias legado.', 'Usá color="danger" (combinable con variant="primary|secondary|ghost|outlined")');
    if (tag === 'ui-card' && attrs.has('no-border')) report(node, 'deprecated-api', '`no-border` va contra la convención remove-class.', 'remove-class="border border-base-200"');
    if (tag === 'ui-card' && attrs.has('remove-class') && !dynamic(attrs.get('remove-class'))) {
      const padding = attrs.get('padding');
      const removed = tokens(attrs.get('remove-class'));
      const effective = { sm: 'p-3', md: 'p-5', lg: 'p-7' }[padding] || 'p-5';
      const wrong = removed.find((t) => /^p-\d$/.test(t) && t !== effective);
      if (wrong) report(node, 'remove-class-noop', `remove-class="${wrong}" no hace nada: el padding actual es ${effective}.`, `remove-class="${effective}" o padding="none"`);
    }

    // ---------------------------------------------------------------- íconos
    if (tag === 'ui-icon' && attrs.has('name') && !dynamic(attrs.get('name'))) {
      const n = attrs.get('name');
      if (n && !ICONS.has(n) && !/\s/.test(n) && !/^(pi|fa|bi|mdi|ti|ph|lucide|material)/i.test(n)) report(node, 'icon-unknown', `Ícono "${n}" no está en el set incluido (${ICONS.size}).`, 'Ver la lista en references/catalog.md, o pasar clases completas de la fuente (name="pi pi-xxx").');
    }

    // ---------------------------------------------------------------- select / options
    if (['ui-select', 'ui-multiselect', 'ui-autocomplete'].includes(tag)) {
      for (const o of descendants(node, (n) => n.tag === 'option')) report(o, 'select-native-option', `<option> dentro de <${node.raw}>: el componente no lo reconoce.`, '<ui-option value="…">Texto</ui-option>');
      for (const o of descendants(node, (n) => n.tag === 'ui-option' && n.attrs.has('selected'))) report(o, 'option-selected-ignored', '`selected` se ignora.', tag === 'ui-select' ? 'value="…" en el <ui-select>' : 'ui-multiselect no admite valor inicial por markup; ver references/gaps.md');
      if (tag === 'ui-select' && attrs.has('value') && !dynamic(attrs.get('value')) && attrs.get('value') !== '') {
        const opts = descendants(node, (n) => n.tag === 'ui-option');
        const staticVals = opts.filter((o) => o.attrs.has('value') && !dynamic(o.attrs.get('value'))).map((o) => o.attrs.get('value'));
        if (opts.length && staticVals.length === opts.length && !staticVals.includes(attrs.get('value'))) report(node, 'select-value-mismatch', `value="${attrs.get('value')}" no coincide con ninguna opción (${staticVals.join(', ')}).`, 'Corregir el value o la opción.');
      }
    }

    // ---------------------------------------------------------------- composición (UI-SPEC)
    if (tag === 'ui-card') {
      const structured = node.children.some((c) => ['ui-card-header', 'ui-card-body', 'ui-card-footer'].includes(c.tag));
      if (structured && !paddingOk(node)) report(node, 'card-padding', 'ui-card con ui-card-header/body/footer sin quitar su padding.', 'remove-class="p-5" en el <ui-card> (o padding="none")');
    }
    if (tag === 'ui-table') {
      const card = ancestors(node).find((a) => a.tag === 'ui-card');
      if (card && !tokens(attrs.get('remove-class')).includes('border')) report(node, 'table-in-card', 'ui-table dentro de ui-card sin quitar su borde.', 'remove-class="border"');
      if (node.closeStart != null && !descendants(node, (n) => n.tag === 'table').length) report(node, 'bad-child', '<ui-table> sin un <table> real adentro.', 'Escribí <table><thead>…</thead><tbody>…</tbody></table> dentro.');
    }
    if (tag === 'ui-card-body' && descendants(node, (n) => n.tag === 'ui-table').length && !paddingOk(node)) {
      report(node, 'table-body-padding', 'ui-card-body que contiene un ui-table sin quitar su padding.', 'remove-class="p-5" en el <ui-card-body>');
    }
    if (tag === 'ui-dialog' && descendants(node, (n) => n.tag === 'form').length) report(node, 'dialog-form', 'Formulario dentro de ui-dialog.', 'Usá <ui-modal> (abrir con .show(), cerrar con .close()); ui-dialog solo para UiDialog.confirm/prompt.');
    if (tag === 'ui-modal') {
      for (const f of descendants(node, (n) => n.tag === 'form')) {
        const cards = descendants(f, (n) => n.tag === 'ui-card');
        const okCard = cards.find((c) => paddingOk(c));
        const parts = okCard ? ['ui-card-header', 'ui-card-body', 'ui-card-footer'].every((t) => descendants(okCard, (n) => n.tag === t).length) : false;
        if (!okCard || !parts) report(f, 'modal-form-structure', 'Formulario de ui-modal sin la estructura estándar.', '<form><ui-card remove-class="p-5"><ui-card-header>título</ui-card-header><ui-card-body>campos</ui-card-body><ui-card-footer>Cancelar / Enviar</ui-card-footer></ui-card></form>');
      }
    }

    // ---------------------------------------------------------------- overlays con <template>
    if (OVERLAY_HOSTS.has(name)) {
      const stray = node.children.filter((c) => c.tag !== 'template');
      if (stray.length && node.closeStart != null) report(stray[0], 'overlay-template', `Contenido de <${node.raw}> fuera de <template>.`, `<${node.raw}><template>…contenido…</template></${node.raw}>`);
      else if (!node.children.some((c) => c.tag === 'template') && node.closeStart != null && !node.attrs.has('open')) report(node, 'overlay-template', `<${node.raw}> sin <template> adentro.`, `<${node.raw}><template>…</template></${node.raw}>`);
    }
    if (tag === 'ui-popover' && node.closeStart != null && !node.children.some((c) => c.tag === 'template' && c.attrs.has('data-popover-content'))) report(node, 'overlay-template', '<ui-popover> sin <template data-popover-content>.', '<ui-popover><ui-button>…</ui-button><template data-popover-content>…</template></ui-popover>');
    if (tag === 'ui-context-menu' && node.closeStart != null && !node.children.some((c) => c.tag === 'template' && c.attrs.has('data-menu-items'))) report(node, 'overlay-template', '<ui-context-menu> sin <template data-menu-items>.', '<template data-menu-items><button data-value="x">…</button></template>');

    // ---------------------------------------------------------------- hijos / padres
    if (name && ALLOWED_CHILDREN[name]) {
      const allowed = ALLOWED_CHILDREN[name].map((c) => 'ui-' + c);
      for (const c of node.children) {
        if (c.tag === 'template' || c.tag === 'script' || allowed.includes(c.tag)) continue;
        if (c.attrs.has('slot')) continue;
        if (c.tag === 'option' && ['select', 'multiselect', 'autocomplete'].includes(name)) continue;
        report(c, 'bad-child', `<${c.raw}> dentro de <${node.raw}>: se esperan solo ${allowed.map((a) => `<${a}>`).join(' / ')}.`, 'Mové el contenido dentro de un hijo válido.');
      }
      if (name === 'split-panel' && node.closeStart != null) {
        const panes = node.children.filter((c) => c.tag === 'ui-split-pane').length;
        if (panes !== 2) report(node, 'split-panes', `<ui-split-panel> tiene ${panes} ui-split-pane.`, 'Exactamente dos.');
      }
    }
    if (name && REQUIRED_PARENT[name]) {
      const need = REQUIRED_PARENT[name].map((p) => 'ui-' + p);
      const isRoot = !node.parent || node.parent.tag === '#root';
      if (!isRoot && !partial && !hasAncestor(node, (a) => need.includes(a.tag)) && !(name === 'option' && hasAncestor(node, (a) => a.tag === 'ui-command-palette'))) {
        report(node, 'missing-parent', `<${node.raw}> fuera de ${need.map((p) => `<${p}>`).join(' / ')}.`, 'Es un hijo de ese contenedor; solo funciona ahí adentro.');
      }
    }

    // ---------------------------------------------------------------- accesibilidad
    if (tag === 'ui-button' && attrs.has('icon') && !attrs.has('label') && !attrs.has('aria-label')) {
      const text = innerText(ctx, node);
      if (text === '' || (text == null && node.end === node.openEnd)) {
        const tip = attrs.get('ui-tooltip');
        report(node, 'a11y-icon-button', tip !== undefined ? 'Botón solo-ícono: ui-tooltip solo agrega aria-describedby, no un nombre accesible.' : 'Botón solo-ícono sin nombre accesible.', tip && !dynamic(tip) ? `Agregá label="${tip}" (el mismo texto del tooltip)` : 'Agregá label="Eliminar" (se usa como aria-label)');
      }
    }
    if (comp && LABELED.has(name) && !attrs.has('label') && !attrs.has('aria-label')) {
      if (!(name === 'select' || name === 'multiselect') || attrs.get('display') !== 'count') {
        if (attrs.has('placeholder')) report(node, 'a11y-placeholder-only', `<${node.raw}> tiene placeholder pero no label.`, 'label="…" o aria-label="…" (el placeholder no es un nombre confiable)');
        else report(node, 'a11y-field-label', `<${node.raw}> sin label.`, 'label="…" (o aria-label="…" si el diseño no muestra texto)');
      }
    }
    if (comp && NO_NAME.has(name) && hasAncestor(node, (a) => a.tag === 'form')) {
      report(node, 'form-native-submit', `<${node.raw}> dentro de un <form>: no envía su valor (no tiene \`name\`).`, 'Escuchá su evento y volcá el valor a un <input type="hidden" name="…"> (o usá Livewire/fetch).');
    }

    // ---------------------------------------------------------------- HTML crudo que la librería ya resuelve
    const exempt = hasAncestor(node, (a) => RAW_PARENT_OK.has(bare(a.tag)));
    if (tag === 'button' && !exempt && !attrs.has('ui-theme-toggle') && !attrs.has('ui-sidebar-toggle') && !node.attrs.has('data-keep')) {
      report(node, 'raw-control', '<button> nativo.', '<ui-button variant color size icon type="submit|button">');
    }
    if (tag === 'select') report(node, 'raw-control', '<select> nativo.', '<ui-select name="…"><ui-option value="…">…</ui-option></ui-select>');
    if (tag === 'textarea') report(node, 'raw-control', '<textarea> nativo.', '<ui-textarea label name rows>');
    if (tag === 'input') {
      const type = (attrs.get('type') || '').toLowerCase();
      if (type !== 'hidden') report(node, 'raw-control', `<input type="${type || 'text'}"> nativo.`, INPUT_MAP[type] ? `${INPUT_MAP[type]}` : 'ui-input');
    }
    if (tag === 'table' && !hasAncestor(node, (a) => ['ui-table', 'ui-data-grid'].includes(a.tag))) report(node, 'raw-control', '<table> fuera de <ui-table>.', '<ui-table striped><table>…</table></ui-table>');
    if (tag === 'progress') report(node, 'raw-control', '<progress> nativo.', '<ui-progress-bar value max variant>');
    if (tag === 'dialog') report(node, 'raw-control', '<dialog> nativo.', '<ui-modal> (contenido libre) o UiDialog.confirm/prompt');
    if (tag === 'details') report(node, 'custom-details', '<details> nativo.', '<ui-details summary="…">');
    if (tag === 'hr' && !exempt) report(node, 'custom-divider', '<hr> suelto.', '<ui-divider> (con label opcional)');

    // ---------------------------------------------------------------- clases
    const cls = attrs.get('class');
    if (cls !== undefined) {
      const toks = tokens(cls).filter((t) => !t.includes(FILLER));
      if (tag === 'a' && !exempt && (toks.includes('btn') || (toks.some((t) => t.startsWith('bg-')) && toks.some((t) => /^px-/.test(t)) && toks.some((t) => /^py-/.test(t)) && toks.includes('rounded')))) {
        report(node, 'raw-link-button', '<a> estilado como botón.', '<ui-button href="…" variant color>');
      }
      if ((tag === 'i' || tag === 'span') && toks.some((t) => /^(pi|fa[srlbd]?|bi|mdi|ti|ph|material-icons|ui-msi)$/.test(t) || /^(pi|fa|bi|mdi)-/.test(t))) {
        report(node, 'raw-icon', `<${tag} class="${toks.join(' ')}"> como ícono.`, `<ui-icon name="${toks.filter((t) => t !== 'ui-msi' && t !== 'msi').join(' ')}">`);
      }
      const seenLegacy = new Set();
      for (const t of toks) {
        for (const [re, repl] of LEGACY) {
          if (re.test(t) && !seenLegacy.has(repl)) {
            seenLegacy.add(repl);
            report(node, 'legacy-class', `Clase legacy "${t}".`, `Usá ${repl}`);
          }
        }
        const off = OFF_TOKEN.exec(t);
        if (off) {
          const [, util, fam, num, alpha] = off;
          const token = PALETTE_FAMILY[fam];
          const n = Number(num);
          let fix;
          if (token === 'base' || token === 'brand') fix = `${util}-${token}-${num}${alpha ? '/' + alpha : ''}`;
          else fix = n <= 200 ? `${util}-${token}/10` : n <= 400 ? `${util}-${token}/20` : `${util}-${token}`;
          report(node, 'off-token-color', `"${t}" usa la paleta cruda de Tailwind.`, `Usá "${fix}" (tokens: base, brand, surface, success, warning, danger, info)`);
        } else if (/^(bg-white|bg-black|text-black|border-black|border-white|ring-white)$/.test(t)) {
          report(node, 'off-token-color', `"${t}" es un color fijo (no cambia en modo oscuro).`, t.startsWith('bg-') ? 'bg-surface' : t.startsWith('text-') ? 'text-base-900' : 'border-base-200');
        }
        if (/\[#[0-9a-fA-F]{3,8}\]|\[(?:rgb|hsl)a?\(/.test(t) && !/var\(--ui-/.test(t)) report(node, 'hex-color', `"${t}" hardcodea un color.`, 'Token de la librería (bg-brand-900, text-base-500…) o rgb(var(--ui-brand-900))');
      }

      // heurísticas "¿es un componente reimplementado?"
      const has = (re) => toks.some((t) => re.test(t));
      const hasTok = (t) => toks.includes(t);
      const uiHost = tag.startsWith('ui-');
      if (!uiHost && (tag === 'div' || tag === 'section' || tag === 'article')) {
        if (hasTok('rounded') || has(/^rounded-(md|lg|xl)$/)) {
          if (has(/^border/) && has(/^bg-(surface|white|base-50)$/) && has(/^p-\d/)) report(node, 'custom-card', 'Caja con borde + fondo + padding + radio.', '<ui-card> (+ ui-card-header/body/footer)');
          if (has(/^border-l-4$/) && has(/^bg-/)) report(node, 'custom-callout', 'Caja con borde izquierdo de color.', '<ui-callout variant="info|success|warning|danger">');
        }
        if (hasTok('animate-spin')) report(node, 'custom-spinner', 'animate-spin.', '<ui-spinner>');
        if (hasTok('animate-pulse')) report(node, 'custom-skeleton', 'animate-pulse.', '<ui-skeleton>');
        if (hasTok('fixed') && hasTok('inset-0')) report(node, 'custom-overlay', 'Overlay fixed inset-0.', '<ui-modal> / <ui-popover>');
        if (hasTok('flex') && hasTok('items-center') && hasTok('justify-center') && has(/^(rounded|rounded-full)$/) && has(/^w-\d+$/) && has(/^h-\d+$/) && has(/^bg-/)) report(node, 'custom-avatar', 'Caja cuadrada/redonda con ícono o iniciales y fondo.', '<ui-thumb color size shape> (ícono) o <ui-avatar name>');
      }
      if (!uiHost && (tag === 'span' || tag === 'div') && hasTok('inline-flex') && has(/^px-\d/) && has(/^py-0?\.?\d/) && has(/^text-(xs|\[1\dpx\])$/) && has(/^bg-/) && (hasTok('rounded') || hasTok('rounded-full'))) report(node, 'custom-badge', 'Pastilla de estado con fondo.', '<ui-badge variant> (estado) o <ui-tag> / <ui-chip>');
      if (!uiHost && ['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'span', 'label'].includes(tag) && has(/^text-(xs|sm|base|lg|xl|2xl|3xl)$/) && (has(/^font-(medium|semibold|bold)$/) || has(/^text-(base|brand|success|warning|danger|info)-?/))) {
        report(node, 'custom-text', `<${tag}> con tipografía a mano.`, `<ui-text as="${tag === 'span' || tag === 'label' ? tag : tag.startsWith('h') ? tag : 'p'}" size weight color>`);
      }
    }

    // ---------------------------------------------------------------- style=""
    if (attrs.has('style')) {
      const style = attrs.get('style');
      if (style && !dynamic(style)) {
        const decls = style.split(';').map((d) => d.trim()).filter(Boolean);
        const props = decls.map((d) => d.split(':')[0].trim().toLowerCase()).filter((p) => p && !p.startsWith('--'));
        if (props.length) report(node, 'inline-style', `style="${style.trim().slice(0, 70)}${style.length > 70 ? '…' : ''}"`, 'Clases de Tailwind (layout/espaciado/tipografía) y tokens para color; --var inline sí se permite.');
        if (/#[0-9a-fA-F]{3,8}\b|\b(?:rgb|hsl)a?\((?!var)/i.test(style) && !/var\(--ui-/.test(style)) report(node, 'hex-color', 'Color hardcodeado en style.', 'Token de la librería (bg-brand-900, text-base-500, bg-surface…)');
      }
    }
  }
  return applyIgnores(findings, src);
}

function applyIgnores(findings, src) {
  const lines = src.split('\n');
  const ignore = new Map();
  lines.forEach((l, i) => {
    const m = /ui-audit-ignore(?:\s+([\w,-]+))?/.exec(l);
    if (!m) return;
    const rules = m[1] ? m[1].split(',') : ['*'];
    for (const target of [i + 1, i + 2]) {
      const set = ignore.get(target) || new Set();
      rules.forEach((r) => set.add(r));
      ignore.set(target, set);
    }
  });
  return findings.filter((f) => {
    const set = ignore.get(f.line);
    return !(set && (set.has('*') || set.has(f.rule)));
  });
}

// ======================================================================= CLI
function collect(target, out) {
  const st = statSync(target);
  if (st.isDirectory()) {
    for (const f of readdirSync(target)) {
      if (['node_modules', 'vendor', '.git', 'storage', 'public', 'dist', 'cache'].includes(f)) continue;
      collect(join(target, f), out);
    }
  } else if (/\.(blade\.php|html?|php)$/.test(target) && !/\.(test|spec)\./.test(target)) out.push(target);
}

const DEFAULT_EXCLUDE = [
  /(^|[\/._-])(e?mails?|pdfs?)([\/._-]|$)/i, // emails y PDFs no cargan la librería
  /(^|[\/])welcome\.blade\.php$/, // página de ejemplo de Laravel
];
const isPartial = (file) => /(^|\/)(partials?|components|includes?|fragments?)\/|\/_[^/]*$/i.test(String(file).split('\\').join('/'));
const globToRe = (g) => new RegExp('^' + g.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*\*/g, '\u0000').replace(/\*/g, '[^/]*').replace(/\u0000/g, '.*') + '$');

function loadConfig() {
  const f = resolve(process.cwd(), '.ui-audit.json');
  if (!existsSync(f)) return {};
  try {
    return JSON.parse(readFileSync(f, 'utf8'));
  } catch (e) {
    console.error(`.ui-audit.json inválido: ${e.message}`);
    process.exit(2);
  }
}

function main() {
  const args = process.argv.slice(2);
  const cfg = loadConfig();
  const opt = { prefix: cfg.prefix || 'ui', json: false, hints: Boolean(cfg.hints), strict: false, only: null, ignore: new Set(cfg.ignore || []) };
  const excludes = (cfg.exclude || []).map(globToRe);
  const paths = [];
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '--prefix') opt.prefix = args[++i];
    else if (a === '--json') opt.json = true;
    else if (a === '--hints') opt.hints = true;
    else if (a === '--strict') opt.strict = true;
    else if (a === '--only') opt.only = new Set(args[++i].split(','));
    else if (a === '--ignore') args[++i].split(',').forEach((r) => opt.ignore.add(r));
    else if (a === '--rules') {
      for (const [id, [sev, desc]] of Object.entries(RULES)) console.log(`${sev.padEnd(5)}  ${id.padEnd(26)} ${desc}`);
      return;
    } else paths.push(a);
  }
  if (!paths.length) paths.push(existsSync('resources/views') ? 'resources/views' : '.');

  const files = [];
  for (const p of paths) {
    if (!existsSync(p)) {
      console.error(`No existe: ${p}`);
      process.exit(2);
    }
    collect(resolve(p), files);
  }

  let findings = [];
  let skipped = 0;
  for (const f of files) {
    const rel = (relative(process.cwd(), f) || f).replace(/\\/g, '/');
    if (excludes.some((re) => re.test(rel)) || (cfg.defaultExcludes !== false && DEFAULT_EXCLUDE.some((re) => re.test(rel)))) {
      skipped++;
      continue;
    }
    const src = readFileSync(f, 'utf8');
    findings.push(...auditSource(src, { prefix: opt.prefix, file: relative(process.cwd(), f) || f }));
  }
  findings = findings.filter((f) => !opt.ignore.has(f.rule) && (!opt.only || opt.only.has(f.rule)) && (opt.hints || f.severity !== 'hint'));

  const count = (sev) => findings.filter((f) => f.severity === sev).length;
  if (opt.json) {
    console.log(JSON.stringify({ files: files.length - skipped, skipped, errors: count('error'), warnings: count('warn'), hints: count('hint'), findings }, null, 2));
  } else {
    const order = { error: 0, warn: 1, hint: 2 };
    findings.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line || order[a.severity] - order[b.severity]);
    let current = '';
    for (const f of findings) {
      if (f.file !== current) {
        current = f.file;
        console.log(`\n${f.file}`);
      }
      console.log(`  ${String(f.line).padStart(4)}:${String(f.col).padEnd(3)} ${f.severity.padEnd(5)} ${f.rule.padEnd(24)} ${f.message}`);
      if (f.fix) console.log(`  ${' '.repeat(4)}  ${' '.repeat(5)} ${' '.repeat(24)} → ${f.fix}`);
    }
    const byRule = {};
    for (const f of findings) byRule[f.rule] = (byRule[f.rule] || 0) + 1;
    console.log(`\n${files.length - skipped} archivos${skipped ? ` (${skipped} omitidos: email/pdf/exclude)` : ''} · ${count('error')} errores · ${count('warn')} avisos${opt.hints ? ` · ${count('hint')} sugerencias` : ' (usá --hints para ver sugerencias de componentes)'}`);
    const top = Object.entries(byRule).sort((a, b) => b[1] - a[1]).slice(0, 12);
    if (top.length) console.log('Por regla: ' + top.map(([r, n]) => `${r}×${n}`).join('  '));
  }
  process.exit(count('error') || (opt.strict && count('warn')) ? 1 : 0);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
