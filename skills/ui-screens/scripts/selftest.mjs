#!/usr/bin/env node
// Autotest de audit.mjs: node selftest.mjs
// "good" no debe producir errores ni avisos; cada "bad" debe producir (al menos) las reglas indicadas.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { auditSource } from './audit.mjs';

const good = {
  'app shell': `
<div class="flex h-screen overflow-hidden">
  <ui-sidebar>
    <ui-sidebar-header><ui-text weight="semibold">Acme</ui-text></ui-sidebar-header>
    <ui-sidebar-section>General</ui-sidebar-section>
    <a href="/" class="active"><ui-icon name="home" size="sm"></ui-icon> Inicio</a>
    <hr>
  </ui-sidebar>
  <ui-main>
    <ui-topbar heading="Postulantes" subheading="36 activas"><ui-button size="sm" icon="plus">Nuevo</ui-button></ui-topbar>
    <div class="p-6">contenido</div>
  </ui-main>
</div>`,
  'card + table': `
<ui-card remove-class="p-5">
  <ui-card-header>Título</ui-card-header>
  <ui-card-body remove-class="p-5">
    <ui-table striped remove-class="border"><table><thead><tr><th>A</th></tr></thead><tbody><tr><td>1</td></tr></tbody></table></ui-table>
  </ui-card-body>
  <ui-card-footer><ui-button variant="secondary">Cancelar</ui-button></ui-card-footer>
</ui-card>
<ui-card padding="none"><ui-card-body>x</ui-card-body></ui-card>`,
  'select ok': `<ui-select label="País" name="country" value="ar"><ui-option value="ar">Argentina</ui-option><ui-option value="bo">Bolivia</ui-option></ui-select>`,
  'modal form': `
<ui-modal id="m"><template>
  <form method="POST">
    <ui-card remove-class="p-5">
      <ui-card-header>Nuevo</ui-card-header>
      <ui-card-body><ui-input label="Nombre" name="name" required></ui-input></ui-card-body>
      <ui-card-footer><ui-button type="submit">Enviar</ui-button></ui-card-footer>
    </ui-card>
  </form>
</template></ui-modal>`,
  'icon button labelled': `<ui-button icon="trash" variant="ghost" color="danger" label="Eliminar"></ui-button>`,
  'blade syntax': `
<ui-button @if($disabled) disabled @endif variant="primary" {{ $attributes }}>{{ $label }}</ui-button>
<ui-input label="Email" name="email" error="{{ $errors->first('email') }}" value="{{ old('email') }}" wire:model.blur="email"></ui-input>
@foreach ($items as $i)
  <ui-badge variant="{{ $i->variant }}">{{ $i->name }}</ui-badge>
@endforeach`,
  'raw allowed in menu': `<ui-popover><ui-button variant="ghost" label="Menú" icon="more-vertical"></ui-button><template data-popover-content><ui-menu><a href="/p">Perfil</a><hr><form method="POST"><button type="submit" class="w-full text-left text-danger">Salir</button></form></ui-menu></template></ui-popover>`,
  'global attrs': `<button ui-theme-toggle>🌓</button><ui-button ui-tooltip="Guardar" ui-tooltip-placement="bottom" icon="check" label="Guardar"></ui-button><input type="hidden" name="_token" value="x">`,
  'tokens only': `<div class="flex items-center gap-2 text-base-500 bg-surface border-base-200 hover:bg-brand-50/50"><span class="text-success">ok</span></div>`,
  'dynamic style ok': `<div class="h-2 bg-brand-900" style="width: {{ $pct }}%"></div><div style="--accent: 1 2 3"></div>`,
  'ignore comment': `{{-- ui-audit-ignore raw-control --}}\n<select name="x"><option>1</option></select>`,
  'data tag': `<ui-command-palette><ui-command value="new">Nuevo</ui-command></ui-command-palette>`,
  'tabs': `<ui-tabs><ui-tab-panel label="A" active>a</ui-tab-panel><ui-tab-panel label="B">b</ui-tab-panel></ui-tabs>`,
  'split': `<ui-split-panel><ui-split-pane>a</ui-split-pane><ui-split-pane>b</ui-split-pane></ui-split-panel>`,
};

const bad = {
  'unknown-component': [`<ui-copy-button value="x"></ui-copy-button>`, ['unknown-component']],
  'unknown typo': [`<ui-buton>x</ui-buton>`, ['unknown-component']],
  'global-attr-as-tag': [`<ui-tooltip text="x">y</ui-tooltip>`, ['global-attr-as-tag']],
  'unknown-attribute': [`<ui-input label="x" rows="5" colour="red"></ui-input>`, ['unknown-attribute']],
  'invalid-value': [`<ui-badge variant="blue">x</ui-badge><ui-button size="xl">x</ui-button>`, ['invalid-value']],
  'boolean-false': [`<ui-button disabled="false">x</ui-button>`, ['boolean-false']],
  'deprecated variant danger': [`<ui-button variant="danger">x</ui-button>`, ['deprecated-api']],
  'remove-class-unsupported': [`<ui-button remove-class="p-2">x</ui-button>`, ['remove-class-unsupported']],
  'remove-class-noop': [`<ui-card padding="lg" remove-class="p-5"><ui-card-body>x</ui-card-body></ui-card>`, ['remove-class-noop', 'card-padding']],
  'js-only-prop': [`<ui-filter-bar fields="[]"></ui-filter-bar>`, ['js-only-prop']],
  'icon-unknown': [`<ui-icon name="rocket"></ui-icon>`, ['icon-unknown']],
  'select-native-option': [`<ui-select label="x"><option value="a">A</option></ui-select>`, ['select-native-option']],
  'option selected': [`<ui-select label="x"><ui-option value="a" selected>A</ui-option></ui-select>`, ['option-selected-ignored']],
  'select-value-mismatch': [`<ui-select label="x" value="zz"><ui-option value="a">A</ui-option><ui-option value="b">B</ui-option></ui-select>`, ['select-value-mismatch']],
  'card-padding': [`<ui-card><ui-card-header>t</ui-card-header><ui-card-body>b</ui-card-body></ui-card>`, ['card-padding']],
  'table-in-card': [`<ui-card padding="none"><ui-table><table></table></ui-table></ui-card>`, ['table-in-card']],
  'table-body-padding': [`<ui-card remove-class="p-5"><ui-card-body><ui-table remove-class="border"><table></table></ui-table></ui-card-body></ui-card>`, ['table-body-padding']],
  'dialog-form': [`<ui-dialog><template><form><ui-input label="x"></ui-input></form></template></ui-dialog>`, ['dialog-form']],
  'modal-form-structure': [`<ui-modal><template><form><ui-input label="x"></ui-input></form></template></ui-modal>`, ['modal-form-structure']],
  'overlay-template': [`<ui-modal><div>contenido</div></ui-modal>`, ['overlay-template']],
  'popover without template': [`<ui-popover><ui-button label="x" icon="check"></ui-button><div>panel</div></ui-popover>`, ['overlay-template']],
  'bad-child': [`<ui-tabs><div>x</div><ui-tab-panel label="a">a</ui-tab-panel></ui-tabs>`, ['bad-child']],
  'missing-parent': [`<div><ui-tab-panel label="a">a</ui-tab-panel></div>`, ['missing-parent']],
  'partial root is not judged (no missing-parent)': [`<ui-card-body>x</ui-card-body>`, []],
  'split-panes': [`<ui-split-panel><ui-split-pane>a</ui-split-pane></ui-split-panel>`, ['split-panes']],
  'raw button': [`<button type="submit" class="btn btn-brand">Enviar</button>`, ['raw-control', 'legacy-class']],
  'raw input': [`<input type="text" name="a"><input type="checkbox" name="b"><textarea></textarea><select></select>`, ['raw-control']],
  'raw table': [`<table><tr><td>1</td></tr></table>`, ['raw-control']],
  'raw link button': [`<a href="/x" class="btn btn-brand">Ir</a>`, ['raw-link-button', 'legacy-class']],
  'raw-icon': [`<i class="pi pi-check"></i>`, ['raw-icon']],
  'legacy-class': [`<div class="panel"><div class="panel-body">x</div></div>`, ['legacy-class']],
  'off-token': [`<p class="text-gray-500 bg-red-100 border-green-200 text-blue-600">x</p>`, ['off-token-color']],
  'fixed white': [`<div class="bg-white text-black">x</div>`, ['off-token-color']],
  'hex-color': [`<div class="bg-[#5144fd]" style="color:#fff">x</div>`, ['hex-color', 'inline-style']],
  'inline-style': [`<div style="display:flex;gap:8px">x</div>`, ['inline-style']],
  'a11y-icon-button': [`<ui-button icon="trash"></ui-button>`, ['a11y-icon-button']],
  'a11y-field-label': [`<ui-input name="x"></ui-input>`, ['a11y-field-label']],
  'form-native-submit': [`<form method="POST"><ui-slider label="Nivel"></ui-slider></form>`, ['form-native-submit']],
  'hints': [`<div class="rounded border border-base-200 bg-surface p-5">x</div><div class="animate-spin"></div><details><summary>a</summary></details>`, ['custom-card', 'custom-spinner', 'custom-details']],
};

let failed = 0;
const ok = (msg) => console.log('  ok   ' + msg);
const ko = (msg) => {
  failed++;
  console.log('  FAIL ' + msg);
};

console.log('Casos buenos (sin errores ni avisos):');
for (const [name, src] of Object.entries(good)) {
  const f = auditSource(src).filter((x) => x.severity !== 'hint');
  if (f.length) ko(`${name}: ${f.map((x) => `${x.rule}@${x.line}`).join(', ')}`);
  else ok(name);
}
console.log('\nCasos malos (deben disparar su regla):');
for (const [name, [src, rules]] of Object.entries(bad)) {
  const got = new Set(auditSource(src).map((x) => x.rule));
  const missing = rules.filter((r) => !got.has(r));
  if (missing.length) ko(`${name}: faltan ${missing.join(', ')} (salió: ${[...got].join(', ') || 'nada'})`);
  else ok(name);
}
// Las recetas de references/screen-recipes.md deben pasar su propio verificador (sin errores ni avisos)
const recipes = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'references', 'screen-recipes.md'), 'utf8');
const blocks = [...recipes.matchAll(/```blade\n([\s\S]*?)```/g)].map((m) => m[1]);
console.log(`\nRecetas (${blocks.length} bloques blade):`);
blocks.forEach((src, i) => {
  const f = auditSource(src).filter((x) => x.severity !== 'hint');
  if (f.length) ko(`receta #${i + 1}: ${f.map((x) => `${x.rule}@${x.line}`).join(', ')}`);
  else ok(`receta #${i + 1}`);
});

console.log(failed ? `\n${failed} fallos` : '\nTodo en orden');
process.exit(failed ? 1 : 0);
