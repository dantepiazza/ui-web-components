#!/usr/bin/env node
// Builds references/manifest.json (+ references/catalog.md) from the library SOURCE, so the
// skill never drifts from the code. Run it again after any component change:
//
//   node skills/ui-screens/scripts/build-manifest.mjs [path/to/ui-web-components]
//
// Source of truth, in order: (1) the component's .js (properties, observedAttributes,
// getAttribute/hasAttribute, constructor defaults, top-level option maps, CustomEvent names),
// (2) the "Props" tables of its docs page (types/enums/defaults the code can't tell).
// Disagreements between the two are reported in manifest.drift — they are real findings.

import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const skillRoot = resolve(here, '..');
const lib = resolve(process.argv[2] || join(skillRoot, '..', '..'));
const compDir = join(lib, 'components');
if (!existsSync(compDir)) {
  console.error('No encuentro components/ en', lib);
  process.exit(1);
}

const read = (p) => (existsSync(p) ? readFileSync(p, 'utf8') : '');

// ---------------------------------------------------------------- helpers
function balanced(src, open) {
  // src[open] is '{' or '[' → index just after the matching close
  const pairs = { '{': '}', '[': ']' };
  const close = pairs[src[open]];
  let depth = 0;
  let q = null;
  for (let i = open; i < src.length; i++) {
    const c = src[i];
    if (q) {
      if (c === '\\') i++;
      else if (c === q) q = null;
      continue;
    }
    if (c === "'" || c === '"' || c === '`') q = c;
    else if (c === '/' && src[i + 1] === '/') i = src.indexOf('\n', i);
    else if (c === src[open]) depth++;
    else if (c === close && --depth === 0) return i + 1;
    if (i < 0) break;
  }
  return src.length;
}

// top-level keys of an object literal body (depth 1), with the raw value text
function objectEntries(body) {
  const out = [];
  let i = 1; // skip '{'
  while (i < body.length - 1) {
    const m = /^\s*(?:\/\/[^\n]*\n\s*)*(?:([A-Za-z_$][\w$]*)|'([^']+)'|"([^"]+)")\s*:\s*/.exec(body.slice(i));
    if (!m) {
      i++;
      continue;
    }
    const key = m[1] || m[2] || m[3];
    let j = i + m[0].length;
    let end = j;
    if (body[j] === '{' || body[j] === '[') end = balanced(body, j);
    else {
      let q = null;
      while (end < body.length - 1) {
        const c = body[end];
        if (q) {
          if (c === '\\') end++;
          else if (c === q) q = null;
        } else if (c === "'" || c === '"' || c === '`') q = c;
        else if (c === ',' || c === '\n') break;
        end++;
      }
    }
    out.push({ key, value: body.slice(j, end).trim() });
    i = end + 1;
  }
  return out;
}

const decode = (s) =>
  s.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();

const GLOBAL_SKIP = /^(data-|aria-|class$|id$|style$|slot$|role$|tabindex$|hidden$|title$|remove-class$|ui-|uiwc)/;

// ---------------------------------------------------------------- categories (from the docs nav)
const nav = read(join(lib, 'docs', 'components.html'));
const category = {};
const label = {};
{
  let group = 'Otros';
  for (const line of nav.split('\n')) {
    const g = /group-label">([^<]+)</.exec(line);
    if (g) group = g[1];
    const a = /href="\.\.\/components\/([^/]+)\/[^"]+"[^>]*data-nav[^>]*>([^<]+)</.exec(line);
    if (a) {
      category[a[1]] = group;
      label[a[1]] = a[2].replace(/^★\s*/, '');
    }
  }
}

// ---------------------------------------------------------------- per-component extraction
const MAP_TO_ATTR = {
  VARIANTS: 'variant', VARIANT: 'variant', SIZES: 'size', COLORS: 'color', TONES: 'tone', WEIGHTS: 'weight',
  SHAPES: 'shape', POSITIONS: 'position', POSITION_CLASSES: 'position', LAYOUTS: 'layout', PRIORITY: 'priority',
  ICON_SIZES: null, DOTS: 'color', COLOR_VARIANTS: 'color', OVERLAP: 'size', ALIGNS: 'align', ORIENTATIONS: 'orientation',
};

const components = {};
const drift = [];
const docsByTarget = {};
const examples = {};
const dirs = readdirSync(compDir, { withFileTypes: true }).filter((d) => d.isDirectory() && d.name !== 'dist');

for (const d of dirs) {
  const name = d.name;
  const src = read(join(compDir, name, `${name}.js`));
  if (!src) continue;
  const html = read(join(compDir, name, `${name}.html`));
  const reg = /register\(\s*'([^']+)'/.exec(src);
  const tagName = reg ? reg[1] : name;
  const base = /extends\s+LitElement/.test(src) ? 'Lit' : 'HTMLElement';

  // class docblock
  let doc = '';
  const cls = /\/\*\*([\s\S]*?)\*\/\s*export class/.exec(src);
  if (cls) doc = cls[1].split('\n').map((l) => l.replace(/^\s*\*\s?/, '')).join('\n').trim();

  const attrs = {};
  const jsProps = {};
  const add = (a, patch) => {
    if (!a || GLOBAL_SKIP.test(a)) return;
    attrs[a] = { ...(attrs[a] || { sources: [] }), ...patch, sources: [...new Set([...(attrs[a]?.sources || []), patch.source])] };
    delete attrs[a].source;
  };

  // Lit properties
  const sp = /static\s+properties\s*=\s*\{/.exec(src);
  if (sp) {
    const open = sp.index + sp[0].length - 1;
    const body = src.slice(open, balanced(src, open));
    for (const { key, value } of objectEntries(body)) {
      if (key.startsWith('_') || /state:\s*true/.test(value)) continue;
      const attrName = /attribute:\s*'([^']+)'/.exec(value)?.[1] || (/attribute:\s*false/.test(value) ? null : key.toLowerCase());
      const type = /type:\s*(\w+)/.exec(value)?.[1] || 'String';
      if (!attrName || /^(array|object)$/i.test(type)) {
        jsProps[key] = { type: type.toLowerCase(), attributeWorks: Boolean(attrName) };
        continue;
      }
      add(attrName, { prop: key, type: type.toLowerCase(), source: 'properties' });
    }
  }
  // HTMLElement observedAttributes
  const oa = /static\s+get\s+observedAttributes\s*\(\)\s*\{\s*return\s*\[([^\]]*)\]/.exec(src);
  if (oa) for (const m of oa[1].matchAll(/'([^']+)'/g)) add(m[1], { source: 'observed' });
  // attributes read imperatively
  for (const m of src.matchAll(/(?:getAttribute|hasAttribute)\(\s*'([a-z][a-z0-9-]*)'\s*\)/g)) add(m[1], { source: 'read' });

  // constructor defaults
  const ctor = /constructor\s*\(\)\s*\{([\s\S]*?)\n  \}/.exec(src);
  if (ctor) {
    for (const m of ctor[1].matchAll(/this\.(\w+)\s*=\s*([^;\n]+);/g)) {
      const entry = Object.values(attrs).find((a) => a.prop === m[1]);
      if (entry) entry.default = m[2].trim().replace(/^'(.*)'$/, '$1');
    }
  }

  // option maps → enums
  const enums = {};
  for (const m of src.matchAll(/^const\s+([A-Z][A-Z0-9_]*)\s*=\s*\{/gm)) {
    const open = m.index + m[0].length - 1;
    const body = src.slice(open, balanced(src, open));
    const keys = objectEntries(body).map((e) => e.key);
    const target = Object.prototype.hasOwnProperty.call(MAP_TO_ATTR, m[1]) ? MAP_TO_ATTR[m[1]] : undefined;
    if (target && keys.length) {
      // a shape×color matrix (COLOR_VARIANTS) lists colors as keys; plain maps list the values
      enums[target] = keys;
    } else if (!target && keys.length && keys.length < 16 && !(m[1] in MAP_TO_ATTR)) {
      enums[`(${m[1]})`] = keys;
    }
  }
  if (name === 'button') {
    // VARIANTS holds shapes; color matrix keys are in COLOR_VARIANTS (handled above, last write wins) — fix explicitly
    const v = /const VARIANTS = \{/.exec(src);
    if (v) enums.variant = objectEntries(src.slice(v.index + v[0].length - 1, balanced(src, v.index + v[0].length - 1))).map((e) => e.key);
    const c = /const COLOR_VARIANTS = \{/.exec(src);
    if (c) enums.color = objectEntries(src.slice(c.index + c[0].length - 1, balanced(src, c.index + c[0].length - 1))).map((e) => e.key);
  }

  // docs tables → collected per TARGET component (a page may document several: the heading
  // "Props — ui-file-manager-item", or a "Componente" first column as in the Kanban page)
  const events = {};
  const sections = html.split(/<h2[^>]*>/i).slice(1);
  for (const sec of sections) {
    const title = decode(sec.slice(0, sec.indexOf('</h2>')));
    const isProps = /^(props|atributos)/i.test(title);
    const isEvents = /^eventos/i.test(title);
    if (!isProps && !isEvents) continue;
    const headingTarget = /ui-([a-z-]+)/.exec(title)?.[1];
    for (const t of sec.matchAll(/<table[\s\S]*?<\/table>/g)) {
      const ths = [...t[0].matchAll(/<th[^>]*>([\s\S]*?)<\/th>/g)].map((x) => decode(x[1]).toLowerCase());
      const compCol = ths[0] === 'componente';
      for (const tr of t[0].matchAll(/<tr>([\s\S]*?)<\/tr>/g)) {
        const tds = [...tr[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map((x) => x[1]);
        if (tds.length < 2) continue;
        let target = headingTarget || name;
        let cells = tds;
        if (compCol) {
          const c = /<code>ui-([a-z-]+)<\/code>/.exec(tds[0]);
          if (!c) continue;
          target = c[1];
          cells = tds.slice(1);
        }
        const names = [...cells[0].matchAll(/<code>([^<]+)<\/code>/g)].map((x) => x[1]);
        if (isEvents) {
          if (target === name) for (const n of names) if (n.startsWith('ui-')) events[n] = { detail: decode(cells[1]).slice(0, 160) };
          continue;
        }
        const type = decode(cells[1]);
        const enumVals = type.includes('|') ? [...type.matchAll(/"([^"]+)"/g)].map((x) => x[1]) : [];
        const dflt = cells.length >= 4 ? decode(cells[2]).replace(/^"|"$/g, '') : undefined;
        for (const n of names) {
          const key = n.replace(/\s.*$/, '').replace(/="?.*$/, '');
          if (!/^[a-z][a-z0-9-]*$/.test(key)) continue;
          (docsByTarget[target] ||= {})[key] = { type, enum: enumVals, default: dflt, desc: decode(cells[cells.length - 1]).slice(0, 220) };
        }
      }
    }
  }

  // canonical usage snippets from the docs page
  const pres = [...html.matchAll(/<pre class="doc-code"([^>]*)>([\s\S]*?)<\/pre>/g)];
  const firstPre = pres.find((m) => !/data-framework-panel/.test(m[1]));
  const blade = pres.find((m) => /data-framework-panel="livewire"/.test(m[1]));
  examples[name] = {
    usage: firstPre ? decode(firstPre[2].replace(/<span class="comment">/g, '').replace(/<\/span>/g, '')) : '',
    blade: blade ? decode(blade[2]) : '',
  };

  for (const [a, vals] of Object.entries(enums)) {
    if (a.startsWith('(')) continue;
    const cur = (attrs[a] ||= { sources: [] });
    if (!cur.sources.includes('code-map')) cur.sources.push('code-map');
    cur.enum = vals;
  }
  for (const a of Object.values(attrs)) if (!a.enum && a.docEnum) a.enum = a.docEnum;
  for (const a of Object.values(attrs)) delete a.docEnum;

  // events from code
  for (const m of src.matchAll(/CustomEvent\(\s*'([^']+)'/g)) events[m[1]] ||= { detail: '' };
  for (const m of src.matchAll(/CustomEvent\(\s*`\$\{[^}]+\}-([a-z-]+)`/g)) events[`ui-${m[1]}`] ||= { detail: '' };

  const summary = doc
    .split('\n')
    .join(' ')
    .replace(/`/g, '')
    .split(/(?<=[.!?])\s/)
    .slice(0, 2)
    .join(' ')
    .slice(0, 260);

  // `.fields = [...]`-style props documented in the class docblock ("set `.rows` as a JS property")
  for (const m of doc.matchAll(/`\.([a-zA-Z]+)`/g)) {
    const before = doc.slice(Math.max(0, m.index - 14), m.index);
    const after = doc.slice(m.index + m[0].length, m.index + m[0].length + 40);
    if ((/set\s*$/i.test(before) || /^\s*as a JS property/i.test(after)) && !jsProps[m[1]]) jsProps[m[1]] = { type: 'object', fromDocblock: true };
  }

  const kind = !reg ? (name === 'register' ? 'helper' : 'global-attribute') : 'component';
  const templateAttr = /querySelector\('template(\[[^\]]+\])?'\)/.exec(src);

  components[name] = {
    kind,
    capturesContent: /_content\s*=\s*this\.innerHTML/.test(src),
    requiresTemplate: templateAttr ? templateAttr[1] || '' : null,
    tag: `ui-${tagName}`,
    jsProps,
    base,
    category: category[name] || null,
    label: label[name] || name,
    docPage: `components/${name}/${name}.html`,
    summary,
    attrs: Object.fromEntries(Object.entries(attrs).sort(([a], [b]) => a.localeCompare(b))),
    events,
    otherEnums: Object.fromEntries(Object.entries(enums).filter(([k]) => k.startsWith('('))),
    removeClass: /remove-class/.test(src),
    selfStyling: /syncClasses/.test(src),
    usesTemplate: /<template/.test(src) || /querySelector\('template/.test(src),
  };
}

// ---------------------------------------------------------------- second pass: docs → attrs
for (const [target, docs] of Object.entries(docsByTarget)) {
  const c = components[target];
  if (!c) continue;
  const enumsOfCode = Object.fromEntries(Object.entries(c.attrs).filter(([, a]) => a.enum).map(([k, a]) => [k, a.enum]));
  for (const [a, info] of Object.entries(docs)) {
    const cur = (c.attrs[a] ||= { sources: [] });
    if (!cur.sources.includes('docs')) cur.sources.push('docs');
    cur.docType = info.type;
    cur.desc = info.desc;
    if (info.default !== undefined && cur.default === undefined) cur.default = info.default;
    if (info.enum.length) {
      if (enumsOfCode[a] && JSON.stringify([...enumsOfCode[a]].sort()) !== JSON.stringify([...info.enum].sort())) {
        drift.push({ component: target, attr: a, code: enumsOfCode[a], docs: info.enum });
      } else if (!cur.enum) cur.enum = info.enum;
    }
  }
  c.attrs = Object.fromEntries(Object.entries(c.attrs).sort(([x], [y]) => x.localeCompare(y)));
}
// attributes that were only "read" by the code but belong to a different element of the family
for (const c of Object.values(components)) {
  for (const [a, info] of Object.entries(c.attrs)) {
    if (info.sources.length === 1 && info.sources[0] === 'read') info.readOnlyHint = true;
  }
}

// ---------------------------------------------------------------- families (shared vocabulary for lint)
const FAMILY_OVERRIDES = {
  'tab-panel': 'tabs', step: 'stepper', option: 'select', 'menu-item': 'menu', 'accordion-item': 'accordion',
  'speeddial-item': 'speeddial', 'timeline-item': 'timeline', 'carousel-slide': 'carousel',
  'data-grid-column': 'data-grid', 'video-playlist-item': 'video-playlist', radio: 'radio-group',
  'tree-item': 'tree', 'split-pane': 'split-panel', 'rail-first': 'rail', 'rail-last': 'rail',
};
// family = shortest existing component that is a dash-boundary prefix of the name (card-body → card,
// file-manager-folder → file-manager, input-search → input); otherwise itself. Overrides for irregular names.
for (const [name, c] of Object.entries(components)) {
  if (FAMILY_OVERRIDES[name]) {
    c.family = FAMILY_OVERRIDES[name];
    continue;
  }
  const parts = name.split('-');
  let family = name;
  for (let i = 1; i < parts.length; i++) {
    const prefix = parts.slice(0, i).join('-');
    if (components[prefix]) {
      family = prefix;
      break;
    }
  }
  c.family = family;
}

// ---------------------------------------------------------------- global attributes
const globalAttributes = {
  'ui-tooltip': 'Tooltip sobre cualquier elemento: ui-tooltip="Texto" (+ ui-tooltip-placement="top|bottom|left|right")',
  'ui-tooltip-placement': 'Lado del tooltip: top (default), bottom, left, right',
  'ui-theme-toggle': 'Convierte cualquier elemento en el botón claro/oscuro (alterna class="dark" en <html>)',
  'ui-sidebar-toggle': 'Convierte cualquier elemento en el botón que abre/cierra <ui-sidebar> en mobile',
  'remove-class': 'Saca clases propias del componente: remove-class="p-5 border" (solo en los self-styling, marcados con ✂ en el catálogo)',
};

// built-in icon names (anything else passed to <ui-icon name> is treated as icon-font CSS classes)
const iconSrc = read(join(compDir, 'icon', 'icon.js'));
const icons = [...iconSrc.matchAll(/^  '?([a-z0-9-]+)'?:\s*svg`/gm)].map((m) => m[1]);

const pkg = JSON.parse(read(join(lib, 'package.json')) || '{}');
const manifest = {
  generatedFrom: { library: pkg.name, version: pkg.version },
  count: Object.keys(components).length,
  globalAttributes,
  icons,
  drift,
  components,
};
mkdirSync(join(skillRoot, 'references'), { recursive: true });
writeFileSync(join(skillRoot, 'references', 'manifest.json'), JSON.stringify(manifest, null, 1));

// ---------------------------------------------------------------- catalog.md
const order = ['General', 'Indicadores', 'Botones', 'Formularios', 'Layout', 'Overlay', 'Navegación', 'Datos y medios', 'Utilidades', 'Otros'];
const byCat = {};
for (const [name, c] of Object.entries(components)) if (c.kind === 'component') (byCat[c.category || 'Otros'] ||= []).push([name, c]);
let md = `# Catálogo de componentes (generado — no editar a mano)\n\n` +
  `Fuente: \`${manifest.generatedFrom.library}@${manifest.generatedFrom.version}\` · ${manifest.count} componentes · regenerar con \`node scripts/build-manifest.mjs\`.\n\n` +
  `Convenciones: \`attr\` = atributo HTML · \`attr: a|b|c\` valores permitidos · \`(=x)\` default · booleanos se escriben solos (\`<ui-x disabled>\`) · todos los self-styling aceptan \`remove-class\` (marcados ✂) · ⏺captura = lee su contenido UNA vez al conectarse (cambios posteriores del HTML interno no se reflejan) · ⧉<template> = el contenido va dentro de ese <template>.\n`;
for (const cat of order) {
  if (!byCat[cat]) continue;
  md += `\n## ${cat}\n`;
  for (const [name, c] of byCat[cat].sort((a, b) => a[0].localeCompare(b[0]))) {
    const marks = [c.removeClass ? '✂' : '', c.capturesContent ? '⏺captura' : '', c.requiresTemplate !== null ? `⧉<template${c.requiresTemplate}>` : ''].filter(Boolean).join(' ');
    md += `\n### \`<${c.tag}>\`${marks ? ' ' + marks : ''}\n`;
    if (c.summary) md += `${c.summary}\n`;
    const rows = Object.entries(c.attrs).filter(([, a]) => a.sources.some((s) => s !== 'read') || a.enum);
    const js = Object.keys(c.jsProps || {});
    if (rows.length) {
      md += rows
        .map(([n, a]) => {
          const e = a.enum?.length ? `: ${a.enum.join('|')}` : a.type === 'boolean' || a.docType === 'boolean' ? ' (bool)' : '';
          const d = a.default !== undefined && a.default !== '' ? ` (=${a.default})` : '';
          return `- \`${n}\`${e}${d}`;
        })
        .join('\n') + '\n';
    }
    if (js.length) {
      const only = js.filter((n) => !c.jsProps[n].attributeWorks);
      const json = js.filter((n) => c.jsProps[n].attributeWorks);
      const fmt = (list) => list.map((n) => `\`.${n}\``).join(', ');
      if (only.length) md += `- **solo por JS** (NO hay atributo HTML): ${fmt(only)}\n`;
      if (json.length) md += `- datos estructurados: ${fmt(json)} — mejor setear la propiedad por JS (un atributo con JSON funciona, pero se rompe con comillas simples en los datos)\n`;
    }
    const ev = Object.entries(c.events);
    if (ev.length) md += `- eventos: ${ev.map(([n, e]) => `\`${n}\`${e.detail ? ' ' + e.detail : ''}`).join(' · ')}\n`;
  }
}
md += `\n## Atributos globales (NO son componentes — no existe \`<ui-tooltip>\` ni \`<ui-theme-toggle>\`)\n\n` +
  Object.entries(globalAttributes).map(([k, v]) => `- \`${k}\` — ${v}`).join('\n') + '\n';
md += `\n## Íconos incluidos en \`<ui-icon name="…">\` (${icons.length})\n\n${icons.join(', ')}\n\n` +
  `Cualquier otro \`name\` se interpreta como clases CSS de una fuente de íconos ya cargada en la página (ej. PrimeIcons: \`name="pi pi-server"\`).\n`;
writeFileSync(join(skillRoot, 'references', 'catalog.md'), md);

let ex = `# Ejemplos canónicos (generado de las páginas de doc de cada componente — no editar a mano)\n\n` +
  `Cada bloque es el snippet "Uso básico" de la doc; si hay variante Livewire/Blade, va debajo.\n`;
for (const cat of order) {
  for (const [name, c] of (byCat[cat] || []).sort((a, b) => a[0].localeCompare(b[0]))) {
    const e = examples[name];
    if (!e || (!e.usage && !e.blade)) continue;
    ex += `\n## ${c.tag}\n\n\`\`\`html\n${e.usage.trim()}\n\`\`\`\n`;
    if (e.blade) ex += `\nBlade / Livewire:\n\n\`\`\`html\n${e.blade.trim()}\n\`\`\`\n`;
  }
}
writeFileSync(join(skillRoot, 'references', 'examples.md'), ex);

console.log(`manifest.json: ${manifest.count} componentes, ${drift.length} desajustes código↔doc`);
if (drift.length) for (const d of drift) console.log(`  drift ${d.component}.${d.attr}: código=[${d.code}] doc=[${d.docs}]`);
