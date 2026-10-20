window.__uiwc = window.__uiwc || { prefix: 'ui' };

/**
 * `<ui-drawer-form heading="Nuevo cliente" action="/clients" method="post">` — panel lateral (drawer) con
 * formulario: header (título + X), body con scroll y footer fijo. Es el armado que cada MS repetía a mano
 * con `<ui-modal position="right">` + card + header/body/footer.
 *
 * Hijos: todo lo que no tenga `slot` va al body; lo que lleve `slot="footer"` va al footer (botones).
 * Los hijos se MUEVEN al drawer (no se clonan) la primera vez que se abre la página, así que los `id` del
 * contenido siguen siendo únicos. Para precargar valores usar `.show(data)` y leer `drawer.data`.
 *
 * Atributos: `heading`, `position` (`right` por defecto | `left`), `width` (clase de ancho, p. ej.
 * `w-[32rem]`), `action`, `method` (`post` por defecto; para PUT/DELETE mandar un `_method` hidden).
 * Si no hay `action`, el form no envía solo y se usa el evento `ui-drawer-submit`.
 * Métodos: `show(data)`, `close(result)`. Evento: `ui-drawer-close` con `{ result }`.
 */
export class UiDrawerForm extends HTMLElement {
  connectedCallback() {
    if (this._built) return;
    this._built = true;

    const prefix = window.__uiwc.prefix;
    const position = this.getAttribute('position') === 'left' ? 'left' : 'right';

    const bodyNodes = [];
    const footerNodes = [];
    [...this.childNodes].forEach((node) => {
      if (node.nodeType === 1 && node.getAttribute('slot') === 'footer') {
        node.removeAttribute('slot');
        footerNodes.push(node);
      } else {
        bodyNodes.push(node);
      }
    });

    const form = document.createElement('form');
    form.className = 'flex h-full flex-col';
    form.method = this.getAttribute('method') || 'post';
    if (this.hasAttribute('action')) form.action = this.getAttribute('action');
    form.addEventListener('submit', (event) => {
      if (!this.hasAttribute('action')) event.preventDefault();
      this.dispatchEvent(new CustomEvent('ui-drawer-submit', { bubbles: true, composed: true, detail: { form } }));
    });

    const header = document.createElement('div');
    header.className = 'flex items-center justify-between gap-4 border-b border-base-200 px-5 py-4';
    const title = document.createElement('h3');
    title.className = 'text-base font-semibold text-base-900';
    title.textContent = this.getAttribute('heading') || '';
    const close = document.createElement(`${prefix}-button`);
    close.setAttribute('type', 'button');
    close.setAttribute('variant', 'ghost');
    close.setAttribute('icon', 'x');
    close.setAttribute('label', 'Cerrar');
    close.addEventListener('click', () => this.close());
    header.append(title, close);

    const body = document.createElement('div');
    body.className = `${prefix}-drawer-form-body flex-1 overflow-y-auto p-5 flex flex-col gap-4`;
    body.append(...bodyNodes);

    form.append(header, body);

    if (footerNodes.length) {
      const footer = document.createElement('div');
      footer.className = 'flex justify-end gap-2 border-t border-base-200 px-5 py-4';
      footer.append(...footerNodes);
      form.append(footer);
    }

    const template = document.createElement('template');
    template.content.append(form);

    const modal = document.createElement(`${prefix}-modal`);
    modal.setAttribute('position', position);
    modal.setAttribute('remove-class', 'p-6');
    modal.appendChild(template);
    modal.addEventListener('ui-modal-close', (event) => {
      event.stopPropagation();
      this.dispatchEvent(new CustomEvent('ui-drawer-close', { bubbles: true, composed: true, detail: { result: event.detail.result } }));
    });

    this._modal = modal;
    this._title = title;
    this.appendChild(modal);

    const width = this.getAttribute('width');
    if (width) {
      // El <dialog> nativo recibe el ancho por clase en cuanto ui-modal lo crea.
      queueMicrotask(() => {
        const dialog = modal.querySelector('dialog');
        dialog?.classList.remove('w-96');
        dialog?.classList.add(...width.split(/\s+/).filter(Boolean));
      });
    }
  }

  static get observedAttributes() {
    return ['heading'];
  }

  attributeChangedCallback(name, _old, value) {
    if (name === 'heading' && this._title) this._title.textContent = value || '';
  }

  /** El formulario del drawer (ya dentro del <dialog>). */
  get form() {
    return this._modal?.querySelector('form') ?? null;
  }

  get data() {
    return this._modal?.data ?? null;
  }

  show(data) {
    this._modal?.show(data);
  }

  close(result) {
    this._modal?.close(result);
  }
}

window.__uiwc.register('drawer-form', UiDrawerForm);
