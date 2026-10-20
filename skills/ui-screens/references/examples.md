# Ejemplos canónicos (generado de las páginas de doc de cada componente — no editar a mano)

Cada bloque es el snippet "Uso básico" de la doc; si hay variante Livewire/Blade, va debajo.

## ui-avatar

```html
<ui-avatar name="Dante Herrera" src="/avatars/dante.jpg"></ui-avatar> <ui-avatar name="Maria Lopez"></ui-avatar> <!-- sin src: muestra "ML" -->
```

Blade / Livewire:

```html
{{-- resources/views/components/... --}} <ui-avatar src="{{ $user->photo_url }}" name="{{ $user->full_name }}"></ui-avatar>
```

## ui-avatar-group

```html
<ui-avatar-group size="sm"> <ui-avatar size="sm" name="Ana Gómez"></ui-avatar> <ui-avatar size="sm" name="Luis Pérez"></ui-avatar> </ui-avatar-group>
```

## ui-callout

```html
<ui-callout variant="warning" title="Atención"> Tu sesión vence en 5 minutos. </ui-callout>
```

Blade / Livewire:

```html
@if ($errors->any()) <ui-callout variant="danger">{{ $errors->first() }}</ui-callout> @endif
```

## ui-divider

```html
<div>Sección A</div> <ui-divider></ui-divider> <div>Sección B</div>
```

Blade / Livewire:

```html
{{-- resources/views/components/... --}} <ui-divider>o continuá con</ui-divider>
```

## ui-empty-state

```html
<ui-empty-state icon="folder" title="Sin resultados" desc="No encontramos nada que coincida con tu búsqueda."> </ui-empty-state>
```

## ui-flag

```html
<ui-flag country="AR"></ui-flag>
```

Blade / Livewire:

```html
<ui-flag country="{{ $user->country_code }}"></ui-flag>
```

## ui-icon

```html
<ui-icon name="check"></ui-icon>
```

Blade / Livewire:

```html
{{-- resources/views/components/... --}} <button class="btn-primary"> <ui-icon name="check"></ui-icon> Guardar </button>
```

## ui-list

```html
<ui-list title="Mi título"> <li icon="pi pi-server" title="Dominio principal">midominio.com</li> <li>Sin ícono ni título</li> </ui-list>
```

## ui-profile-card

```html
<ui-profile-card avatar-text="JP" title="Juan Pérez" subtitle="Frontend · Córdoba"> </ui-profile-card>
```

## ui-skeleton

```html
<ui-skeleton variant="text"></ui-skeleton>
```

Blade / Livewire:

```html
<div wire:loading> <ui-skeleton variant="text"></ui-skeleton> </div>
```

## ui-spinner

```html
<ui-spinner></ui-spinner>
```

Blade / Livewire:

```html
{{-- resources/views/components/... --}} <ui-spinner wire:loading></ui-spinner>
```

## ui-text

```html
<ui-text as="h2" size="2xl" weight="bold">Título de sección</ui-text> <ui-text as="p" muted>Texto secundario, atenuado.</ui-text>
```

Blade / Livewire:

```html
<ui-text as="h1" size="3xl" weight="bold">{{ $page->title }}</ui-text>
```

## ui-thumb

```html
<ui-thumb color="brand"> <ui-icon name="users" size="sm"></ui-icon> </ui-thumb> <!-- o texto plano, una imagen, lo que sea --> <ui-thumb color="base">JP</ui-thumb>
```

## ui-badge

```html
<ui-badge>Neutral</ui-badge> <ui-badge variant="success">Success</ui-badge>
```

Blade / Livewire:

```html
{{-- resources/views/components/... --}} <ui-badge variant="{{ $user->isActive() ? 'success' : 'neutral' }}"> {{ $user->isActive() ? 'Activo' : 'Inactivo' }} </ui-badge>
```

## ui-chip

```html
<ui-chip>Básico</ui-chip> <ui-chip variant="primary" icon="star">Destacado</ui-chip>
```

Blade / Livewire:

```html
<ui-chip icon="check" removable x-on:ui-chip-remove="$wire.removeFilter('{{ $item }}')"> {{ $item }} </ui-chip>
```

## ui-metergroup

```html
// las categorías se pasan como propiedad JS, no como atributos <ui-metergroup id="meter"></ui-metergroup> <script> document.getElementById('meter').segments = [ { label: 'Backend', value: 45, variant: 'primary' }, { label: 'Frontend', value: 30, variant: 'success' }, { label: 'QA', value: 25, variant: 'warning' }, ]; </script>
```

## ui-progress-bar

```html
<ui-progress-bar value="30"></ui-progress-bar>
```

Blade / Livewire:

```html
<ui-progress-bar value="{{ $uploadPercent }}"></ui-progress-bar>
```

## ui-rating

```html
<ui-rating value="3"></ui-rating>
```

Blade / Livewire:

```html
<ui-rating value="{{ $stars }}" wire:model="stars"></ui-rating>
```

## ui-stat-card

```html
<ui-stat-card icon="users" label="Postulantes" value="1.284" trend="+12%" trend-dir="up" tone="accent"> </ui-stat-card>
```

## ui-tag

```html
<ui-tag>Frontend</ui-tag> <ui-tag variant="primary">Backend</ui-tag>
```

Blade / Livewire:

```html
{{-- resources/views/components/... --}} <ui-tag removable wire:key="skill-{{ $skill }}" x-on:ui-tag-remove="$wire.removeSkill('{{ $skill }}')"> {{ $skill }} </ui-tag>
```

## ui-button

```html
<ui-button variant="primary">Primary</ui-button> <ui-button variant="danger">Danger</ui-button>
```

Blade / Livewire:

```html
<ui-button wire:click="save" wire:loading.attr="loading"> Guardar </ui-button>
```

## ui-button-copy

```html
<ui-button-copy value="npm install @ui-web-components/components"></ui-button-copy>
```

Blade / Livewire:

```html
<ui-button-copy value="{{ $apiKey }}"></ui-button-copy>
```

## ui-button-group

```html
<ui-button-group> <ui-button variant="secondary">Día</ui-button> <ui-button variant="secondary">Semana</ui-button> </ui-button-group>
```

Blade / Livewire:

```html
<ui-button-group> @foreach ($ranges as $r) <ui-button wire:click="select('{{ $r }}')">{{ $r }}</ui-button> @endforeach </ui-button-group>
```

## ui-speeddial

```html
<ui-speeddial> <ui-speeddial-item icon="users" label="Nuevo postulante"></ui-speeddial-item> <ui-speeddial-item icon="briefcase" label="Nueva vacante"></ui-speeddial-item> </ui-speeddial>
```

## ui-splitbutton

```html
<ui-splitbutton label="Guardar"> <button data-value="draft">Guardar como borrador</button> <button data-value="template">Guardar como plantilla</button> </ui-splitbutton>
```

Blade / Livewire:

```html
<ui-splitbutton label="Guardar" x-on:ui-splitbutton-select="$wire.saveAs($event.detail.value)"> <button data-value="draft">Guardar como borrador</button> </ui-splitbutton>
```

## ui-autocomplete

```html
<ui-autocomplete placeholder="Buscar país..."> <ui-option value="ar">Argentina</ui-option> <ui-option value="br">Brasil</ui-option> </ui-autocomplete>
```

Blade / Livewire:

```html
<ui-autocomplete x-on:ui-change="$wire.country = $event.detail.value"> @foreach ($countries as $c) <ui-option value="{{ $c->code }}">{{ $c->name }}</ui-option> @endforeach </ui-autocomplete>
```

## ui-checkbox

```html
<ui-checkbox>Recordarme en este dispositivo</ui-checkbox> <ui-checkbox checked>Acepto los términos</ui-checkbox>
```

Blade / Livewire:

```html
<ui-checkbox name="tos" wire:model="acceptedTos"> Acepto los términos </ui-checkbox>
```

## ui-color-picker

```html
<ui-color-picker label="Color de marca" value="#4f46e5"></ui-color-picker>
```

Blade / Livewire:

```html
<ui-color-picker label="Marca" value="{{ $brandColor }}" wire:model="brandColor"></ui-color-picker>
```

## ui-composer

```html
<ui-composer placeholder="Preguntale algo..."></ui-composer>
```

Blade / Livewire:

```html
<ui-composer x-on:ui-composer-submit="$wire.send($event.detail.value)"></ui-composer>
```

## ui-cropper

```html
<ui-cropper aspect-ratio="1"></ui-cropper> <script> // al hacer click en "Recortar": cropper.addEventListener('ui-cropper-apply', (e) => { const dataUrl = e.detail.dataURL; }); </script>
```

Blade / Livewire:

```html
<ui-cropper x-ref="cropper" aspect-ratio="1"></ui-cropper> <button x-on:click="$wire.save($refs.cropper.getCroppedDataURL())">Confirmar</button>
```

## ui-date-picker

```html
<ui-date-picker label="Fecha de entrega"></ui-date-picker>
```

Blade / Livewire:

```html
<ui-date-picker label="Entrega" wire:model="deliveryDate"></ui-date-picker>
```

## ui-fieldset

```html
<ui-fieldset legend="Datos de contacto"> <ui-input label="Nombre"></ui-input> <ui-input label="Email"></ui-input> </ui-fieldset>
```

Blade / Livewire:

```html
<ui-fieldset legend="Facturación"> ... </ui-fieldset>
```

## ui-file-upload

```html
<ui-file-upload accept="image/*" multiple></ui-file-upload>
```

Blade / Livewire:

```html
<ui-file-upload accept="image/*" multiple x-on:ui-input="$wire.uploadFiles($event.detail.files)"></ui-file-upload> // Livewire necesita $wire.upload() con su propio manejo de FormData para subir de verdad
```

## ui-filter-bar

```html
// fields es una propiedad JS (datos estructurados), no un atributo <ui-filter-bar id="bar"></ui-filter-bar> <script> document.getElementById('bar').fields = [ { name: 'q', type: 'search', label: 'Buscar', placeholder: 'Buscar producto...' }, { name: 'ready', type: 'switch', label: 'Listos para usar' }, { name: 'uso', type: 'select', label: 'Tipo de uso', options: ['Exterior', 'Interior'] }, { name: 'superficie', type: 'select-multiple', label: 'Superficie', options: ['Maderas', 'Metales', 'Paredes'] }, ]; </script>
```

## ui-input

```html
<ui-input label="Nombre" placeholder="Tu nombre"></ui-input>
```

Blade / Livewire:

```html
<ui-input label="Email" name="email" wire:model.blur="email" error="{{ $errors->first('email') }}"></ui-input>
```

## ui-input-file

```html
<ui-input-file label="Currículum" accept=".pdf,.doc,.docx"></ui-input-file>
```

Blade / Livewire:

```html
<ui-input-file label="Currículum" x-on:ui-input="$wire.upload('resume', $event.detail.file)"></ui-input-file>
```

## ui-input-password

```html
<ui-input-password label="Contraseña"></ui-input-password>
```

Blade / Livewire:

```html
<ui-input-password label="Contraseña" wire:model="password"></ui-input-password>
```

## ui-input-search

```html
<ui-input-search placeholder="Buscar componentes..."></ui-input-search>
```

Blade / Livewire:

```html
<ui-input-search wire:model.live="query"></ui-input-search>
```

## ui-knob

```html
<ui-knob value="40" label="Volumen"></ui-knob>
```

Blade / Livewire:

```html
<ui-knob label="Volumen" wire:model="volume"></ui-knob>
```

## ui-multiselect

```html
<ui-multiselect placeholder="Elegí tecnologías"> <ui-option value="js">JavaScript</ui-option> <ui-option value="php">PHP</ui-option> </ui-multiselect>
```

Blade / Livewire:

```html
<ui-multiselect x-on:ui-change="$wire.skills = $event.detail.values"> @foreach ($techs as $t) <ui-option value="{{ $t->id }}">{{ $t->name }}</ui-option> @endforeach </ui-multiselect>
```

## ui-number-input

```html
<ui-number-input label="Cantidad" value="1" min="0" max="10"></ui-number-input>
```

Blade / Livewire:

```html
<ui-number-input value="{{ $qty }}" max="{{ $stock }}" wire:model="qty"></ui-number-input>
```

## ui-otp-input

```html
<ui-otp-input length="6"></ui-otp-input>
```

Blade / Livewire:

```html
<ui-otp-input length="6" x-on:ui-otp-complete="$wire.verify($event.detail.value)"></ui-otp-input>
```

## ui-pillbox

```html
<ui-pillbox placeholder="Agregar skill..."></ui-pillbox>
```

Blade / Livewire:

```html
<ui-pillbox value="{{ implode(',', $skills) }}" x-on:ui-pillbox-change="$wire.skills = $event.detail.values"></ui-pillbox>
```

## ui-radio

```html
<ui-radio name="plan" value="free" checked>Free</ui-radio> <ui-radio name="plan" value="pro">Pro</ui-radio>
```

Blade / Livewire:

```html
<ui-radio-group name="plan" value="{{ $selectedPlan }}" x-on:ui-radio-group-change="$wire.selectedPlan = $event.detail.value"> <ui-radio value="free">Free</ui-radio> </ui-radio-group>
```

## ui-rich-text-editor

```html
<ui-rich-text-editor> <p>Texto inicial con <b>negrita</b>.</p> </ui-rich-text-editor>
```

Blade / Livewire:

```html
<ui-rich-text-editor x-on:ui-input="$wire.body = $event.detail.value"> {!! $initialBody !!} </ui-rich-text-editor>
```

## ui-select

```html
<ui-select placeholder="Elegí un país"> <ui-option value="ar">Argentina</ui-option> <ui-option value="br">Brasil</ui-option> </ui-select>
```

Blade / Livewire:

```html
<ui-select value="{{ $country }}" x-on:ui-change="$wire.country = $event.detail.value"> @foreach ($countries as $c) <ui-option value="{{ $c->code }}">{{ $c->name }}</ui-option> @endforeach </ui-select>
```

## ui-slider

```html
<ui-slider label="Volumen" value="50" show-value></ui-slider>
```

Blade / Livewire:

```html
<ui-slider label="Volumen" wire:model="volume"></ui-slider>
```

## ui-switch

```html
<ui-switch>Notificaciones por email</ui-switch> <ui-switch checked>Modo oscuro</ui-switch>
```

Blade / Livewire:

```html
<ui-switch name="dark_mode" wire:model="darkMode"> Modo oscuro </ui-switch>
```

## ui-textarea

```html
<ui-textarea label="Comentario" rows="4"></ui-textarea>
```

Blade / Livewire:

```html
<ui-textarea label="Comentario" wire:model="comment"></ui-textarea>
```

## ui-time-picker

```html
<ui-time-picker label="Hora de inicio" value="09:00"></ui-time-picker>
```

Blade / Livewire:

```html
<ui-time-picker label="Inicio" wire:model="startTime"></ui-time-picker>
```

## ui-accordion

```html
<ui-accordion> <ui-accordion-item label="¿Cómo instalo?" open> Con npm install... </ui-accordion-item> <ui-accordion-item label="¿Funciona sin build?"> Sí... </ui-accordion-item> </ui-accordion>
```

Blade / Livewire:

```html
<ui-accordion> @foreach ($faqs as $f) <ui-accordion-item label="{{ $f->question }}">{{ $f->answer }}</ui-accordion-item> @endforeach </ui-accordion>
```

## ui-banner-card

```html
<ui-banner-card icon="zap" heading="Probá el modo oscuro" text="Se activa con un atributo, cero configuración" button-label="Activar" ></ui-banner-card>
```

## ui-card

```html
<ui-card> <h3>Título de la card</h3> <p>Contenido de ejemplo.</p> </ui-card>
```

Blade / Livewire:

```html
<ui-card> <h3>{{ $item->title }}</h3> </ui-card>
```

## ui-details

```html
<ui-details summary="¿Qué incluye el plan Pro?"> Usuarios ilimitados, soporte prioritario... </ui-details>
```

Blade / Livewire:

```html
<ui-details summary="{{ $faq->question }}">{{ $faq->answer }}</ui-details>
```

## ui-drawer-form

```html
<ui-drawer-form id="d" heading="Nuevo cliente" action="/clients" method="post"> <ui-input label="Nombre" name="name"></ui-input> <ui-button slot="footer" type="submit">Guardar</ui-button> </ui-drawer-form>
```

## ui-hero-card

```html
<ui-hero-card tone="indigo" icon="pi pi-code" heading="Desplegá una app" text="Instalá WordPress, n8n, Chatwoot y muchas apps más en segundos." button-label="Instalar aplicación" href="/apps" ></ui-hero-card>
```

## ui-main

```html
<div class="flex h-screen overflow-hidden"> <ui-sidebar>...</ui-sidebar> <ui-main> <ui-topbar heading="Título de página"></ui-topbar> <div class="p-6">...</div> </ui-main> </div>
```

## ui-nav-card

```html
<ui-nav-card layout="row" icon="folder" heading="Vacantes archivadas" text="18 vacantes cerradas o pausadas" href="/vacantes/archivadas" ></ui-nav-card>
```

## ui-nav-tabs

```html
<ui-nav-tabs> <a href="/stats/users">Usuarios</a> <a href="/stats/sales">Ventas</a> </ui-nav-tabs>
```

## ui-rail

```html
<ui-rail> <ui-rail-first> <ui-button variant="ghost" icon="home" label="Inicio"></ui-button> </ui-rail-first> <ui-rail-last> <ui-button variant="ghost" icon="settings" label="Configuración"></ui-button> </ui-rail-last> </ui-rail>
```

## ui-repeatable

```html
<ui-repeatable add-label="Agregar ítem" min="1"> <template> <input name="items[__i__][concept]"> </template> <div data-repeatable-row><input name="items[0][concept]" value="Soporte"></div> </ui-repeatable>
```

## ui-split-panel

```html
<ui-split-panel split="35"> <ui-split-pane>Panel izquierdo</ui-split-pane> <ui-split-pane>Panel derecho</ui-split-pane> </ui-split-panel>
```

Blade / Livewire:

```html
<ui-split-panel split="30"> <ui-split-pane>@include('sidebar')</ui-split-pane> <ui-split-pane>{{ $slot }}</ui-split-pane> </ui-split-panel>
```

## ui-stepper

```html
<ui-stepper> <ui-step label="Datos" active>...</ui-step> <ui-step label="Envío">...</ui-step> </ui-stepper> <script> stepper.next(); // avanza al siguiente paso stepper.back(); // vuelve al paso anterior </script>
```

Blade / Livewire:

```html
<ui-stepper x-ref="wizard"> <ui-step label="Datos" active>...</ui-step> </ui-stepper> <button x-on:click="$refs.wizard.next()">Siguiente</button>
```

## ui-tabs

```html
<ui-tabs> <ui-tab-panel label="Perfil" active> ... </ui-tab-panel> <ui-tab-panel label="Seguridad"> ... </ui-tab-panel> </ui-tabs>
```

Blade / Livewire:

```html
<ui-tabs x-on:ui-tabs-change="$wire.activeTab = $event.detail.label"> <ui-tab-panel label="Perfil" active>...</ui-tab-panel> </ui-tabs>
```

## ui-toolbar

```html
<ui-toolbar> <ui-button variant="ghost">Cancelar</ui-button> <ui-button>Guardar</ui-button> </ui-toolbar>
```

Blade / Livewire:

```html
<ui-toolbar justify="between">...</ui-toolbar>
```

## ui-topbar

```html
<ui-topbar heading="Postulantes" subheading="36 vacantes activas"> <ui-button size="sm" icon="plus">Nuevo</ui-button> </ui-topbar>
```

## ui-command-palette

```html
<ui-command-palette> <ui-command value="new-file">Nuevo archivo</ui-command> <ui-command value="settings">Abrir configuración</ui-command> </ui-command-palette>
```

Blade / Livewire:

```html
<ui-command-palette x-on:ui-command-select="$wire.run($event.detail.value)"> @foreach ($commands as $c) <ui-command value="{{ $c->id }}">{{ $c->label }}</ui-command> @endforeach </ui-command-palette>
```

## ui-context-menu

```html
<ui-context-menu> <div>Click derecho acá</div> <template data-menu-items> <button data-value="rename">Renombrar</button> <button data-value="delete">Eliminar</button> </template> </ui-context-menu>
```

Blade / Livewire:

```html
<ui-context-menu x-on:ui-context-menu-select="$wire.handle($event.detail.value)"> <div>{{ $file->name }}</div> <template data-menu-items> <button data-value="rename">Renombrar</button> </template> </ui-context-menu>
```

## ui-dialog

```html
<ui-dialog id="demo-dialog"> <template> <h3>Confirmar acción</h3> <ui-button id="dialog-cancel">Cancelar</ui-button> </template> </ui-dialog> <script> document.getElementById('dialog-trigger').onclick = () => document.getElementById('demo-dialog').show(); </script>
```

Blade / Livewire:

```html
<ui-dialog x-ref="dialog"> <template>...</template> </ui-dialog> <button x-on:click="$refs.dialog.show()">Eliminar</button>
```

## ui-modal

```html
<ui-modal id="demo-modal"> <template> <!-- lo que quieras --> </template> </ui-modal> <script> document.getElementById('modal-trigger').onclick = () => document.getElementById('demo-modal').show(); </script>
```

## ui-popover

```html
<ui-popover> <ui-button>Compartir</ui-button> <template data-popover-content> <input type="text" readonly value="https://..."> </template> </ui-popover>
```

Blade / Livewire:

```html
<ui-popover> <ui-button>Compartir</ui-button> <template data-popover-content> @include('share-form') </template> </ui-popover>
```

## ui-toast

```html
<div id="toast-container" style="position:fixed;top:1rem;right:1rem"></div> <script> // al confirmar una acción: const toast = document.createElement('ui-toast'); toast.setAttribute('variant', 'success'); toast.textContent = 'Cambios guardados'; document.getElementById('toast-container').appendChild(toast); </script>
```

Blade / Livewire:

```html
<div x-data x-on:notify.window="..."> // disparar desde Livewire con $dispatch('notify', { message, variant }) // y crear el <ui-toast> en el handler de Alpine </div>
```

## ui-breadcrumb

```html
<ui-breadcrumb> <a href="/">Inicio</a> <a href="/docs">Componentes</a> <span>Breadcrumb</span> </ui-breadcrumb>
```

Blade / Livewire:

```html
<ui-breadcrumb> @foreach ($crumbs as $c) <a href="{{ $c->url }}">{{ $c->label }}</a> @endforeach </ui-breadcrumb>
```

## ui-menu

```html
<ui-menu> <div class="menu-section">Acciones</div> <a href="#" class="active">Editar</a> <a href="#">Duplicar</a> <hr> <a href="#">Salir</a> </ui-menu>
```

## ui-navbar

```html
<ui-navbar> <span>Acme Inc.</span> <div> <ui-menu-item label="Inicio" href="/"></ui-menu-item> <ui-menu-item label="Productos"> <ui-menu-item label="Componentes" href="/componentes"></ui-menu-item> </ui-menu-item> </div> </ui-navbar>
```

Blade / Livewire:

```html
<ui-navbar> @foreach ($links as $l) <ui-menu-item label="{{ $l->label }}" href="{{ $l->href }}"></ui-menu-item> @endforeach </ui-navbar>
```

## ui-pagination

```html
<ui-pagination page="4" total-pages="12"></ui-pagination>
```

Blade / Livewire:

```html
<ui-pagination page="{{ $currentPage }}" total-pages="{{ $totalPages }}" x-on:ui-page-change="$wire.currentPage = $event.detail.page"></ui-pagination>
```

## ui-sidebar

```html
<ui-sidebar> <ui-sidebar-header>...logo, workspace switcher...</ui-sidebar-header> <ui-sidebar-section>Infraestructura</ui-sidebar-section> <a href="#" class="active">Consola</a> <a href="#">Jobs fallidos</a> <ui-sidebar-group label="Configuración" icon="settings"> <a href="#">General</a> <ui-sidebar-group label="Avanzado"> <a href="#">Webhooks</a> </ui-sidebar-group> </ui-sidebar-group> <ui-sidebar-footer>v1.4.2</ui-sidebar-footer> </ui-sidebar>
```

## ui-sidebar-group

```html
<ui-sidebar-group label="Configuración" icon="settings"> <a href="#">General</a> <ui-sidebar-group label="Avanzado"> <a href="#">Webhooks</a> </ui-sidebar-group> </ui-sidebar-group>
```

## ui-tree

```html
<ui-tree> <ui-tree-item label="src"> <ui-tree-item label="button.js"></ui-tree-item> </ui-tree-item> <ui-tree-item label="package.json"></ui-tree-item> </ui-tree>
```

Blade / Livewire:

```html
<ui-tree> @foreach ($nodes as $n) <ui-tree-item label="{{ $n->name }}"></ui-tree-item> @endforeach </ui-tree>
```

## ui-calendar

```html
<ui-calendar value="2026-09-04"></ui-calendar>
```

Blade / Livewire:

```html
<ui-calendar value="{{ $selectedDate }}" wire:model="selectedDate"></ui-calendar>
```

## ui-carousel

```html
<ui-carousel> <ui-carousel-slide>...</ui-carousel-slide> <ui-carousel-slide>...</ui-carousel-slide> </ui-carousel>
```

Blade / Livewire:

```html
<ui-carousel> @foreach ($images as $img) <ui-carousel-slide><img src="{{ $img->url }}"></ui-carousel-slide> @endforeach </ui-carousel>
```

## ui-chart

```html
<ui-chart id="chart" type="bar"></ui-chart> <script> document.getElementById('chart').data = [ { label: 'Ene', value: 40 }, { label: 'Feb', value: 65 }, ]; </script>
```

Blade / Livewire:

```html
<ui-chart x-ref="chart" x-init="$refs.chart.data = @js($monthlySales)"></ui-chart>
```

## ui-data-grid

```html
<ui-data-grid id="grid"> <ui-data-grid-column field="name" label="Nombre" sortable></ui-data-grid-column> <ui-data-grid-column field="email" label="Email"></ui-data-grid-column> </ui-data-grid> <script> document.getElementById('grid').rows = [ { name: 'Dante Herrera', email: 'dante@ej.com', role: 'Admin' }, { name: 'Maria Lopez', email: 'maria@ej.com', role: 'Editor' }, ]; </script>
```

Blade / Livewire:

```html
<ui-data-grid x-ref="grid" x-init="$refs.grid.rows = @js($users)"> <ui-data-grid-column field="name" label="Nombre" sortable></ui-data-grid-column> </ui-data-grid>
```

## ui-file-manager

```html
<ui-file-manager path="Proyectos/2026" root-label="Mi unidad"> <ui-file-manager-item item-id="7" type="folder" name="Entregas" modified="02/10/2026"></ui-file-manager-item> <ui-file-manager-item item-id="12" name="Contrato.pdf" ext="pdf" size="1,2 MB" modified="01/10/2026"></ui-file-manager-item> </ui-file-manager>
```

Blade / Livewire:

```html
<ui-file-manager path="{{ $path }}" x-on:ui-fm-open="$event.detail.type === 'folder' ? $wire.open($event.detail.itemId) : $wire.preview($event.detail.itemId)" x-on:ui-fm-navigate="$wire.goTo($event.detail.path)"> @foreach ($items as $i) <ui-file-manager-item wire:key="fm-{{ $i->id }}" item-id="{{ $i->id }}" type="{{ $i->type }}" name="{{ $i->name }}" size="{{ $i->size }}"></ui-file-manager-item> @endforeach </ui-file-manager>
```

## ui-kanban

```html
// síncrono: no se mueve nada board.addEventListener('ui-kanban-move', (e) => { if (!allowed(e.detail)) e.preventDefault(); }); // asíncrono (default mode): se movió optimista; si el server dice que no… board.addEventListener('ui-kanban-move', async (e) => { const ok = await save(e.detail); if (!ok) board.revert(); });
```

Blade / Livewire:

```html
<ui-kanban x-on:ui-kanban-move="$wire.moved($event.detail.cardId, $event.detail.toColumnId, $event.detail.toOrderedIds, $event.detail.fromOrderedIds)" x-on:ui-kanban-sort="$wire.sorted($event.detail.columnId, $event.detail.orderedIds)"> @foreach ($columns as $col) <ui-kanban-column wire:key="col-{{ $col->id }}" column-id="{{ $col->id }}" label="{{ $col->name }}"> @foreach ($col->cards as $c) <ui-kanban-card wire:key="card-{{ $c->id }}" card-id="{{ $c->id }}"> <span slot="title">{{ $c->title }}</span> </ui-kanban-card> @endforeach </ui-kanban-column> @endforeach </ui-kanban> <!-- Modo default: el tablero mueve el nodo y morphdom lo reconcilia por wire:key. Un re-render durante un arrastre (wire:poll) no lo interrumpe: lo arrastrado es un clon. -->
```

## ui-kanban-label

```html
<ui-kanban-label color="#7c3aed">Diseño</ui-kanban-label> <!-- el color viene del dato: --> <ui-kanban-label color="{{ $label->color }}">{{ $label->name }}</ui-kanban-label>
```

## ui-table

```html
<ui-table striped> <table> <thead><tr><th>Nombre</th></tr></thead> <tbody><tr><td>Dante Herrera</td></tr></tbody> </table> </ui-table>
```

Blade / Livewire:

```html
<ui-table> <table> <tbody> @foreach ($users as $u) <tr><td>{{ $u->name }}</td></tr> @endforeach </tbody> </table> </ui-table>
```

## ui-timeline

```html
<ui-timeline> <ui-timeline-item title="Pedido creado" date="Hace 3 días" variant="success"> El pedido fue creado. </ui-timeline-item> </ui-timeline>
```

Blade / Livewire:

```html
<ui-timeline> @foreach ($events as $e) <ui-timeline-item title="{{ $e->title }}" date="{{ $e->date }}">{{ $e->description }}</ui-timeline-item> @endforeach </ui-timeline>
```

## ui-video

```html
<ui-video src="clip.mp4" poster="thumb.jpg"></ui-video>
```

Blade / Livewire:

```html
<ui-video src="{{ $lesson->video_url }}" poster="{{ $lesson->thumbnail }}"></ui-video>
```

## ui-pull-refresh

```html
<ui-pull-refresh id="feed"> <!-- lista larga --> </ui-pull-refresh> <script> feed.addEventListener('ui-refresh', async () => { await recargarDatos(); feed.complete(); }); </script>
```
