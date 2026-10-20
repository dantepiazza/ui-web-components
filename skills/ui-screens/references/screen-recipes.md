# Recetas de pantalla

Esqueletos para copiar y ajustar. **Todos los bloques `blade` de este archivo pasan `scripts/audit.mjs` sin errores ni avisos**
(el autotest lo comprueba), así que son punto de partida seguro. Los de Clousis extienden `clousis::internal` (staff) o
`clousis::panel` (cliente); fuera de Clousis ver la receta 11.

## 1. Esqueleto de vista
```blade
@extends('clousis::internal')

@section('title', 'Cobros')
@section('main-title', 'Cobros')
@section('main-subtitle', 'Últimos 30 días')

@section('main-actions')
  <ui-button size="sm" icon="plus" href="{{ route('internal.collections.create') }}">Nuevo cobro</ui-button>
@endsection

@section('content')
<div class="p-4">
  {{-- contenido --}}
</div>
@endsection
```
Migas (si hay): `ui-breadcrumb` como **primer elemento** dentro de `content`.

## 2. Listado: filtros + tabla + paginación + vacío
```blade
<div class="p-4">
  <ui-card remove-class="p-5">
    <ui-card-body>
      <form method="GET" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
        <ui-select name="status" label="Estado" value="{{ request('status') }}">
          <ui-option value="">Todos</ui-option>
          @foreach ($statuses as $status)
            <ui-option value="{{ $status }}">{{ ucfirst($status) }}</ui-option>
          @endforeach
        </ui-select>
        <ui-input type="date" name="date_from" label="Desde" value="{{ request('date_from') }}"></ui-input>
        <ui-input type="date" name="date_to" label="Hasta" value="{{ request('date_to') }}"></ui-input>
        <ui-button type="submit" icon="search" class="sm:col-span-2 lg:col-span-1">Filtrar</ui-button>
      </form>
    </ui-card-body>

    @if ($rows->isEmpty())
      <ui-card-body>
        <ui-empty-state icon="search" title="Sin resultados" desc="Ajustá los filtros e intentá de nuevo."></ui-empty-state>
      </ui-card-body>
    @else
      <ui-card-body remove-class="p-5">
        <ui-table striped remove-class="border">
          <table>
            <thead><tr><th>Referencia</th><th>Estado</th><th>Importe</th><th></th></tr></thead>
            <tbody>
              @foreach ($rows as $row)
                <tr>
                  <td>{{ $row->reference }}</td>
                  <td><ui-badge variant="{{ $row->badgeVariant }}">{{ $row->statusLabel }}</ui-badge></td>
                  <td>{{ $row->amount }}</td>
                  <td class="text-right whitespace-nowrap">
                    <ui-button size="sm" variant="ghost" icon="eye" label="Ver detalle" ui-tooltip="Ver detalle" href="{{ route('internal.collections.show', $row) }}"></ui-button>
                  </td>
                </tr>
              @endforeach
            </tbody>
          </table>
        </ui-table>
      </ui-card-body>
      <ui-card-footer class="flex justify-end">
        <ui-pagination id="pager" page="{{ $rows->currentPage() }}" total-pages="{{ $rows->lastPage() }}"></ui-pagination>
      </ui-card-footer>
    @endif
  </ui-card>
</div>

@section('scripts')
<script>
  document.getElementById('pager')?.addEventListener('ui-page-change', (e) => {
    const url = new URL(location.href);
    url.searchParams.set('page', e.detail.page);
    location.href = url;
  });
</script>
@endsection
```
Nota: el `ui-pagination` **no navega solo**; escuchá `ui-page-change`. La tabla ya llega con el borde/padding quitados (reglas 2-4).

## 3. Formulario de alta / edición
```blade
<div class="p-4">
  <form method="POST" action="{{ $action }}" class="max-w-3xl">
    @csrf
    <ui-card remove-class="p-5">
      <ui-card-header><ui-text as="h2" weight="semibold">Datos del cliente</ui-text></ui-card-header>
      <ui-card-body class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <ui-input label="Nombre" name="name" value="{{ old('name', $client->name) }}" error="{{ $errors->first('name') }}" required></ui-input>
        <ui-input label="Email" type="email" name="email" value="{{ old('email', $client->email) }}" error="{{ $errors->first('email') }}" required></ui-input>
        <ui-select label="País" name="country" value="{{ old('country', $client->country) }}" searchable>
          @foreach ($countries as $c)
            <ui-option value="{{ $c->code }}">{{ $c->name }}</ui-option>
          @endforeach
        </ui-select>
        <ui-switch name="active" checked>Cliente activo</ui-switch>
        <ui-textarea class="sm:col-span-2" label="Notas" name="notes" rows="4" value="{{ old('notes', $client->notes) }}"></ui-textarea>
      </ui-card-body>
      <ui-card-footer class="flex justify-end gap-2">
        <ui-button variant="secondary" href="{{ route('clients.index') }}">Cancelar</ui-button>
        <ui-button type="submit" icon="check">Guardar</ui-button>
      </ui-card-footer>
    </ui-card>
  </form>
</div>
```
`ui-multiselect`, `ui-slider`, `ui-file-upload`… no viajan en el submit nativo (regla 9): usá hidden inputs si van en un `<form>`.

## 4. Detalle con pestañas y datos clave
```blade
<div class="p-4 grid gap-4">
  <ui-card>
    <div class="flex items-center gap-3">
      <ui-avatar name="{{ $client->name }}" size="lg"></ui-avatar>
      <div>
        <ui-text as="h2" size="lg" weight="semibold">{{ $client->name }}</ui-text>
        <ui-text size="sm" color="muted">{{ $client->email }}</ui-text>
      </div>
      <ui-badge variant="success" class="ml-auto">Activo</ui-badge>
    </div>
  </ui-card>

  <ui-tabs>
    <ui-tab-panel label="Resumen" active>
      <ui-list title="Datos" variant="right" color="base">
        <li icon="mail" title="Email">{{ $client->email }}</li>
        <li icon="phone" title="Teléfono">{{ $client->phone }}</li>
        <li icon="calendar" title="Alta">{{ $client->created_at->format('d/m/Y') }}</li>
      </ui-list>
    </ui-tab-panel>
    <ui-tab-panel label="Actividad">
      <ui-timeline>
        @foreach ($events as $event)
          <ui-timeline-item date="{{ $event->date }}" title="{{ $event->title }}">{{ $event->detail }}</ui-timeline-item>
        @endforeach
      </ui-timeline>
    </ui-tab-panel>
  </ui-tabs>
</div>
```

## 5. Modal con formulario (UI-SPEC regla 5)
```blade
<ui-button icon="plus" onclick="document.getElementById('dialog-client').show()">Nuevo cliente</ui-button>

<ui-modal id="dialog-client">
  <template>
    <form method="POST" action="{{ route('clients.store') }}">
      @csrf
      <ui-card remove-class="p-5">
        <ui-card-header><ui-text as="h2" weight="semibold">Nuevo cliente</ui-text></ui-card-header>
        <ui-card-body class="grid gap-4">
          <ui-input label="Nombre" name="name" required></ui-input>
          <ui-input label="Email" type="email" name="email" required></ui-input>
        </ui-card-body>
        <ui-card-footer class="flex justify-end gap-2">
          <ui-button type="button" variant="secondary" onclick="this.closest('ui-modal').close()">Cancelar</ui-button>
          <ui-button type="submit">Guardar</ui-button>
        </ui-card-footer>
      </ui-card>
    </form>
  </template>
</ui-modal>
```
Panel lateral: `<ui-modal position="right">`. Pasar datos al abrir: `modal.show({ id: 7 })` y leer `modal.data`.

## 6. Borrar con confirmación (+ toast)
```blade
<form id="delete-client-{{ $client->id }}" method="POST" action="{{ route('clients.destroy', $client) }}">
  @csrf
  @method('DELETE')
  <ui-button type="button" color="danger" variant="outlined" size="sm" icon="trash"
    onclick="UiDialog.confirm('Se elimina {{ e($client->name) }} y no se puede deshacer.', { title: 'Eliminar cliente', confirmLabel: 'Eliminar', variant: 'danger' }).then(ok => ok && document.getElementById('delete-client-{{ $client->id }}').submit())">
    Eliminar
  </ui-button>
</form>
```
Acciones asíncronas (fetch/Livewire): `UiToast.show('Guardado', { variant: 'success' })` al terminar.

## 7. Dashboard: KPIs + gráfico + últimos movimientos
```blade
<div class="p-4 grid gap-4">
  <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
    <ui-stat-card icon="users" label="Clientes" value="{{ $stats['clients'] }}" trend="+12%" trend-dir="up" tone="info"></ui-stat-card>
    <ui-stat-card icon="credit-card" label="Cobros" value="{{ $stats['payments'] }}" tone="success"></ui-stat-card>
    <ui-stat-card icon="warning" label="Pendientes" value="{{ $stats['pending'] }}" tone="warning"></ui-stat-card>
    <ui-stat-card icon="clock" label="Vencidos" value="{{ $stats['overdue'] }}" trend="-3%" trend-dir="down" tone="danger"></ui-stat-card>
  </div>

  <ui-card remove-class="p-5">
    <ui-card-header><ui-text as="h2" weight="semibold">Cobros por mes</ui-text></ui-card-header>
    <ui-card-body><ui-chart id="chart-payments" type="bar" height="220"></ui-chart></ui-card-body>
  </ui-card>
</div>

@section('scripts')
<script>
  window.addEventListener('DOMContentLoaded', () => {
    customElements.whenDefined('ui-chart').then(() => {
      document.getElementById('chart-payments').data = @json($series);
    });
  });
</script>
@endsection
```
`$series` = `[{ "label": "Ene", "value": 120 }, …]`. Solo hay barras y líneas.

## 8. Pantalla de configuración (grilla de accesos)
```blade
<div class="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
  <ui-nav-card icon="users" heading="Equipo" text="Invitá personas y asigná roles" href="{{ route('settings.team') }}"></ui-nav-card>
  <ui-nav-card icon="lock" heading="Seguridad" text="2FA y sesiones activas" href="{{ route('settings.security') }}" tone="info"></ui-nav-card>
  <ui-nav-card icon="credit-card" heading="Facturación" text="Plan y medios de pago" href="{{ route('settings.billing') }}" tone="success"></ui-nav-card>
</div>
```

## 9. Menú de acciones por fila (popover + menu)
```blade
<ui-popover placement="bottom-end">
  <ui-button variant="ghost" size="sm" icon="more-vertical" label="Acciones" ui-tooltip="Acciones"></ui-button>
  <template data-popover-content>
    <ui-menu>
      <a href="{{ route('clients.edit', $client) }}">Editar</a>
      <a href="{{ route('clients.show', $client) }}">Ver detalle</a>
      <hr>
      <form method="POST" action="{{ route('clients.destroy', $client) }}">
        @csrf
        @method('DELETE')
        <button type="submit" class="w-full text-left text-danger">Eliminar</button>
      </form>
    </ui-menu>
  </template>
</ui-popover>
```

## 10. Kanban
```blade
<div class="p-4">
  <ui-kanban id="board">
    @foreach ($columns as $column)
      <ui-kanban-column column-id="{{ $column->id }}" label="{{ $column->name }}" color="{{ $column->color }}" wip-limit="{{ $column->wip }}">
        @foreach ($column->cards as $card)
          <ui-kanban-card card-id="{{ $card->id }}" priority="{{ $card->priority }}" due="{{ $card->due?->toDateString() }}" clickable>
            <span slot="title">{{ $card->title }}</span>
            @foreach ($card->labels as $label)
              <ui-kanban-label slot="labels" color="{{ $label->color }}">{{ $label->name }}</ui-kanban-label>
            @endforeach
            <ui-avatar-group slot="assignees" size="sm">
              @foreach ($card->assignees as $user)
                <ui-avatar size="sm" name="{{ $user->name }}"></ui-avatar>
              @endforeach
            </ui-avatar-group>
          </ui-kanban-card>
        @endforeach
      </ui-kanban-column>
    @endforeach
  </ui-kanban>
</div>

@section('scripts')
<script>
  document.getElementById('board').addEventListener('ui-kanban-move', (e) => {
    const { cardId, toColumnId, toOrderedIds, fromOrderedIds } = e.detail;
    // persistir; si el servidor rechaza: e.preventDefault() (sync) o board.revert() (async)
  });
</script>
@endsection
```

## 11. Shell a mano (solo fuera de Clousis)
```blade
<div class="flex h-screen overflow-hidden">
  <ui-sidebar>
    <ui-sidebar-header><ui-text weight="semibold">Acme</ui-text></ui-sidebar-header>
    <ui-sidebar-section>General</ui-sidebar-section>
    <a href="/" class="active"><ui-icon name="home" size="sm"></ui-icon> Inicio</a>
    <a href="/clientes"><ui-icon name="users" size="sm"></ui-icon> Clientes</a>
  </ui-sidebar>
  <ui-main>
    <ui-topbar heading="Clientes" subheading="128 activos">
      <ui-button size="sm" icon="plus">Nuevo</ui-button>
    </ui-topbar>
    <div class="p-4">contenido</div>
  </ui-main>
</div>
```
Sin sidebar en la página: `<ui-topbar sidebar-toggle-display="none">`.
