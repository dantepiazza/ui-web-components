window.__uiwc = window.__uiwc || { prefix: 'ui' };

/**
 * `<ui-repeatable add-label="Agregar ítem" min="1">` — filas repetibles con agregar / quitar (ítems de una
 * factura, experiencia/educación/idiomas, etapas de un pipeline…).
 *
 * Estructura:
 * ```html
 * <ui-repeatable add-label="Agregar ítem" min="1">
 *   <template>
 *     <input name="items[__i__][concept]"> <input name="items[__i__][qty]">
 *   </template>
 *   <!-- opcional: filas ya dibujadas por el servidor, cada una con data-repeatable-row -->
 *   <div data-repeatable-row> ... </div>
 * </ui-repeatable>
 * ```
 * `__i__` en el template se reemplaza por un índice que sigue contando a partir de las filas existentes
 * (nunca se reutiliza, así el servidor recibe índices únicos). Cada fila lleva un botón para quitarla
 * (deshabilitado al llegar a `min`). Elemento plano: no captura ni reprocesa las filas, así el texto y los
 * valores que dibuje el servidor no se pierden.
 *
 * Métodos: `add(values?)` — `values` rellena los campos cuyo `name` termina en `[clave]`.
 * Eventos: `ui-repeatable-add` / `ui-repeatable-remove` con `{ row, index }`; `ui-repeatable-change` en ambos.
 * Atributos: `add-label`, `min` (default 0), `max` (default sin tope).
 */
export class UiRepeatable extends HTMLElement {
  connectedCallback() {
    if (this._built) return;
    this._built = true;

    const prefix = window.__uiwc.prefix;
    this._template = this.querySelector('template');
    this._rows = document.createElement('div');
    this._rows.className = `${prefix}-repeatable-rows flex flex-col gap-3`;

    // Filas ya dibujadas: se mueven al contenedor (no se clonan).
    const existing = [...this.querySelectorAll(':scope > [data-repeatable-row]')];
    existing.forEach((row) => this.#decorate(row));
    this._rows.append(...existing);
    this._next = this.#highestIndex(existing) + 1;

    this._addButton = document.createElement(`${prefix}-button`);
    this._addButton.setAttribute('type', 'button');
    this._addButton.setAttribute('variant', 'secondary');
    this._addButton.setAttribute('size', 'sm');
    this._addButton.setAttribute('icon', 'plus');
    this._addButton.textContent = this.getAttribute('add-label') || 'Agregar';
    this._addButton.addEventListener('click', () => this.add());

    const footer = document.createElement('div');
    footer.append(this._addButton);

    this.classList.add('flex', 'flex-col', 'gap-3');
    this.append(this._rows, footer);

    while (this.#count() < this.#min()) this.add();
    this.#refresh();
  }

  #min() {
    return Math.max(0, parseInt(this.getAttribute('min') || '0', 10) || 0);
  }

  #max() {
    const max = parseInt(this.getAttribute('max') || '', 10);
    return Number.isFinite(max) ? max : Infinity;
  }

  #count() {
    return this._rows.children.length;
  }

  #highestIndex(rows) {
    let highest = -1;
    rows.forEach((row) => {
      row.querySelectorAll('[name]').forEach((field) => {
        const match = /\[(\d+)\]/.exec(field.getAttribute('name'));
        if (match) highest = Math.max(highest, parseInt(match[1], 10));
      });
    });
    return Math.max(highest, rows.length - 1);
  }

  #decorate(row) {
    row.classList.add('flex', 'items-start', 'gap-2');
    const remove = document.createElement(`${window.__uiwc.prefix}-button`);
    remove.setAttribute('type', 'button');
    remove.setAttribute('variant', 'ghost');
    remove.setAttribute('size', 'sm');
    remove.setAttribute('icon', 'trash');
    remove.setAttribute('label', 'Quitar');
    remove.dataset.repeatableRemove = '';
    remove.addEventListener('click', () => this.#remove(row));
    row.append(remove);
  }

  #refresh() {
    const atMin = this.#count() <= this.#min();
    this._rows.querySelectorAll('[data-repeatable-remove]').forEach((button) => button.toggleAttribute('disabled', atMin));
    this._addButton.toggleAttribute('disabled', this.#count() >= this.#max());
  }

  #remove(row) {
    if (this.#count() <= this.#min()) return;
    const index = [...this._rows.children].indexOf(row);
    row.remove();
    this.#refresh();
    this.dispatchEvent(new CustomEvent('ui-repeatable-remove', { bubbles: true, composed: true, detail: { row, index } }));
    this.dispatchEvent(new CustomEvent('ui-repeatable-change', { bubbles: true, composed: true }));
  }

  /** Agrega una fila (opcionalmente con valores iniciales). Devuelve la fila, o null si se llegó a `max`. */
  add(values = {}) {
    if (!this._template || this.#count() >= this.#max()) return null;

    const html = this._template.innerHTML.replaceAll('__i__', String(this._next++));
    const row = document.createElement('div');
    row.dataset.repeatableRow = '';
    row.innerHTML = html;

    Object.entries(values || {}).forEach(([key, value]) => {
      const field = row.querySelector(`[name$="[${key}]"]`);
      if (!field) return;
      field.value = value ?? '';
      if (field.tagName.includes('-')) field.setAttribute('value', String(value ?? ''));
    });

    this.#decorate(row);
    this._rows.append(row);
    this.#refresh();

    this.dispatchEvent(new CustomEvent('ui-repeatable-add', { bubbles: true, composed: true, detail: { row, index: this.#count() - 1 } }));
    this.dispatchEvent(new CustomEvent('ui-repeatable-change', { bubbles: true, composed: true }));
    return row;
  }

  get rows() {
    return [...this._rows.children];
  }
}

window.__uiwc.register('repeatable', UiRepeatable);
