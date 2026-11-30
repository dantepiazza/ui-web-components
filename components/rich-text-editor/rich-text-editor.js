import { LitElement, html } from 'lit';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';

window.__uiwc = window.__uiwc || { prefix: 'ui' };

/**
 * `<ui-rich-text-editor>initial &lt;b&gt;HTML&lt;/b&gt;</ui-rich-text-editor>` — minimal
 * WYSIWYG editor: a `contenteditable` region with a formatting toolbar built on
 * `document.execCommand`. It's deprecated-but-still-broadly-supported and the simplest
 * thing that works for v1 — a real editor (e.g. content-model-based) is a bigger
 * project for a future version. Emits `ui-input` with `{ value }` (the HTML) on typing.
 *
 * `variables` agrega un botón "Variable" a la barra que inserta el token en el cursor.
 * Acepta JSON (`["{nombre}", {"label":"Puesto","value":"{puesto}"}]`) o una lista separada
 * por comas (`"{nombre},{puesto}"`). El token se inserta tal cual, así que la sintaxis
 * (`{x}`, `{{x}}`, `%x%`) la decide quien usa el componente.
 */
export class UiRichTextEditor extends LitElement {
  static properties = {
    placeholder: { type: String },
    name: { type: String },
    variables: { type: String },
    variablesLabel: { type: String, attribute: 'variables-label' },
    _html: { state: true },
    _varsOpen: { state: true },
  };

  createRenderRoot() {
    return this;
  }

  constructor() {
    super();
    this.placeholder = 'Escribí acá...';
    this.name = '';
    this._html = '';
    this.variables = '';
    this.variablesLabel = 'Variable';
    this._varsOpen = false;
    this._onDocClick = (e) => {
      if (this._varsOpen && !e.target.closest?.('[data-rte-vars]')) this._varsOpen = false;
    };
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    document.removeEventListener('click', this._onDocClick);
  }

  get #variableList() {
    const raw = (this.variables || '').trim();
    if (!raw) return [];
    let list;
    try {
      list = JSON.parse(raw);
    } catch {
      list = raw.split(',').map((v) => v.trim()).filter(Boolean);
    }
    return (Array.isArray(list) ? list : []).map((v) =>
      typeof v === 'string' ? { label: v, value: v } : { label: String(v.label ?? v.value), value: String(v.value ?? v.label) }
    );
  }

  #insertVariable(value) {
    const editor = this.querySelector('[contenteditable]');
    editor?.focus();
    document.execCommand('insertText', false, value);
    this._varsOpen = false;
    if (editor) {
      this._html = editor.innerHTML;
      this.dispatchEvent(new CustomEvent('ui-input', { bubbles: true, composed: true, detail: { value: editor.innerHTML } }));
    }
  }

  connectedCallback() {
    super.connectedCallback();
    document.addEventListener('click', this._onDocClick);
    if (this._content === undefined) {
      this._content = this.innerHTML.trim();
      this._html = this._content;
      this.innerHTML = '';
    }
  }

  get value() {
    return this.querySelector('[contenteditable]')?.innerHTML ?? '';
  }

  /** Reemplaza el contenido (HTML) — p. ej. al elegir una plantilla. */
  set value(html) {
    this._content = html ?? '';
    this._html = this._content;
    const editor = this.querySelector('[contenteditable]');
    if (editor) editor.innerHTML = this._content;
  }

  #exec(command, value) {
    if (command === 'createLink') {
      const url = window.prompt('URL del link:');
      if (!url) return;
      document.execCommand(command, false, url);
    } else {
      document.execCommand(command, false, value);
    }
    this.querySelector('[contenteditable]')?.focus();
  }

  #handleInput(e) {
    this._html = e.target.innerHTML;
    this.dispatchEvent(new CustomEvent('ui-input', { bubbles: true, composed: true, detail: { value: e.target.innerHTML } }));
  }

  render() {
    const toolbarBtn = (icon, label, command, value) => html`
      <button
        type="button"
        class="rounded p-1.5 text-base-500 hover:bg-base-100 hover:text-base-900"
        @mousedown=${(e) => e.preventDefault()}
        @click=${() => this.#exec(command, value)}
        aria-label=${label}
        title=${label}
      >
        <uiwc-icon name=${icon} size="sm"></uiwc-icon>
      </button>
    `;

    const vars = this.#variableList;

    return html`
      <div class="${window.__uiwc.prefix}-rich-text-editor rounded border border-base-300">
        ${this.name ? html`<textarea hidden name=${this.name} .value=${this._html}></textarea>` : ''}
        <div class="flex items-center gap-0.5 border-b border-base-200 px-1 py-1">
          ${toolbarBtn('bold', 'Negrita', 'bold')}
          ${toolbarBtn('italic', 'Cursiva', 'italic')}
          ${toolbarBtn('underline', 'Subrayado', 'underline')}
          <span class="mx-1 h-4 w-px bg-base-200"></span>
          ${toolbarBtn('list', 'Lista', 'insertUnorderedList')}
          ${toolbarBtn('list', 'Lista numerada', 'insertOrderedList')}
          <span class="mx-1 h-4 w-px bg-base-200"></span>
          ${toolbarBtn('link', 'Insertar link', 'createLink')}
          ${vars.length
            ? html`
                <span class="mx-1 h-4 w-px bg-base-200"></span>
                <div class="relative" data-rte-vars>
                  <button
                    type="button"
                    class="flex items-center gap-1 rounded px-2 py-1 text-xs font-medium text-base-600 hover:bg-base-100 hover:text-base-900"
                    @mousedown=${(e) => e.preventDefault()}
                    @click=${() => (this._varsOpen = !this._varsOpen)}
                    aria-haspopup="listbox"
                    aria-expanded=${this._varsOpen}
                  >
                    <uiwc-icon name="plus" size="sm"></uiwc-icon>${this.variablesLabel}
                  </button>
                  ${this._varsOpen
                    ? html`
                        <div class="absolute left-0 z-20 mt-1 max-h-60 min-w-[10rem] overflow-y-auto rounded border border-base-200 bg-surface py-1 shadow-lg" role="listbox">
                          ${vars.map(
                            (v) => html`
                              <div
                                role="option"
                                class="cursor-pointer px-3 py-1.5 text-sm text-base-900 hover:bg-base-50"
                                @mousedown=${(e) => e.preventDefault()}
                                @click=${() => this.#insertVariable(v.value)}
                              >${v.label}</div>
                            `
                          )}
                        </div>
                      `
                    : ''}
                </div>
              `
            : ''}
        </div>
        <div
          contenteditable="true"
          data-placeholder=${this.placeholder}
          class="ui-rte-content min-h-[8rem] px-3 py-2 text-sm text-base-900 focus:outline-none [&:empty]:before:content-[attr(data-placeholder)] [&:empty]:before:text-base-400"
          @input=${this.#handleInput}
        >${unsafeHTML(this._content || '')}</div>
      </div>
    `;
  }
}

window.__uiwc.register('rich-text-editor', UiRichTextEditor);
