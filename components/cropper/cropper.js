import { LitElement, html, nothing } from 'lit';

window.__uiwc = window.__uiwc || { prefix: 'ui' };

/**
 * `<ui-cropper aspect-ratio="1" name="image_data" remove-name="remove_image" src="...">`
 *
 * Funcionamiento estándar:
 *  1. Vacío: el botón de subir (abajo a la derecha del marco) abre el selector de archivos.
 *  2. Con una imagen NUEVA: se puede mover (arrastrar) y hacer zoom (rueda o slider) para encuadrar,
 *     y "Recortar" aplica el recorte.
 *  3. Aplicado (o con una imagen que ya existía vía `src`): queda FIJA — el slider y "Recortar" se ven
 *     deshabilitados, no se puede mover, y el botón de subir pasa a ser una cruz que vacía la imagen.
 *  4. Con la cruz la imagen queda vacía y se vuelve a poder subir una nueva.
 *
 * Con `name` el componente crea solo un input hidden con el recorte (data URL PNG) y con `remove-name`
 * otro con valor "1" cuando se vació una imagen que ya existía (para que el servidor la elimine).
 * Eventos: `ui-cropper-change` (pan/zoom), `ui-cropper-apply` `{ dataURL }`, `ui-cropper-clear`.
 * `.getCroppedDataURL()` sigue disponible para disparar el recorte desde UI propia.
 */
export class UiCropper extends LitElement {
  static properties = {
    aspectRatio: { type: Number, attribute: 'aspect-ratio' },
    outputSize: { type: Number, attribute: 'output-size' },
    src: { type: String },
    name: { type: String },
    removeName: { type: String, attribute: 'remove-name' },
    _imgSrc: { state: true },
    _zoom: { state: true },
    _offsetX: { state: true },
    _offsetY: { state: true },
    _locked: { state: true },
    _dataURL: { state: true },
    _removed: { state: true },
    _nat: { state: true },
    _frame: { state: true },
  };

  createRenderRoot() {
    return this;
  }

  constructor() {
    super();
    this.aspectRatio = 1;
    this.outputSize = 400;
    this.src = '';
    this.name = '';
    this.removeName = '';
    this._imgSrc = '';
    this._zoom = 1;
    this._offsetX = 0;
    this._offsetY = 0;
    this._locked = false;
    this._dataURL = '';
    this._removed = false;
    this._nat = null;
    this._frame = null;
    this._dragging = false;
  }

  connectedCallback() {
    super.connectedCallback();
    this._ro = new ResizeObserver(() => this.#measure());
  }

  disconnectedCallback() {
    this._ro?.disconnect();
    super.disconnectedCallback();
  }

  firstUpdated() {
    const frame = this.querySelector('.ui-cropper-frame');
    if (frame) this._ro.observe(frame);
    this.#measure();
  }

  #measure() {
    const frame = this.querySelector('.ui-cropper-frame');
    if (!frame) return;
    const r = frame.getBoundingClientRect();
    if (r.width && (!this._frame || this._frame.w !== r.width || this._frame.h !== r.height)) {
      this._frame = { w: r.width, h: r.height };
    }
  }

  willUpdate(changed) {
    if (changed.has('src') && this.src) {
      // Imagen que ya existe: fija desde el inicio.
      this._imgSrc = this.src;
      this._locked = true;
      this._removed = false;
      this._dataURL = '';
      this.#reset();
    }
  }

  #reset() {
    this._zoom = 1;
    this._offsetX = 0;
    this._offsetY = 0;
    this._nat = null;
  }

  #handleFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      this._imgSrc = reader.result;
      this._locked = false;
      this._dataURL = '';
      this.#reset();
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  }

  #clear() {
    const hadSrc = !!this.src;
    this._imgSrc = '';
    this._locked = false;
    this._dataURL = '';
    this._removed = hadSrc;
    this.#reset();
    this.dispatchEvent(new CustomEvent('ui-cropper-clear', { bubbles: true, composed: true }));
  }

  /** Escala base: la imagen cubre el marco a zoom 1. */
  get #cover() {
    if (!this._nat || !this._frame) return 1;
    return Math.max(this._frame.w / this._nat.w, this._frame.h / this._nat.h);
  }

  #clamp() {
    if (!this._nat || !this._frame) return;
    const s = this.#cover * this._zoom;
    const maxX = Math.max(0, (this._nat.w * s - this._frame.w) / 2);
    const maxY = Math.max(0, (this._nat.h * s - this._frame.h) / 2);
    this._offsetX = Math.max(-maxX, Math.min(maxX, this._offsetX));
    this._offsetY = Math.max(-maxY, Math.min(maxY, this._offsetY));
  }

  #setZoom(z) {
    this._zoom = Math.max(1, Math.min(4, z));
    this.#clamp();
    this.#emitChange();
  }

  #handleWheel(e) {
    e.preventDefault();
    this.#setZoom(this._zoom - e.deltaY * 0.001);
  }

  #handlePointerDown(e) {
    this._dragging = true;
    this._lastX = e.clientX;
    this._lastY = e.clientY;
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  #handlePointerMove(e) {
    if (!this._dragging) return;
    this._offsetX += e.clientX - this._lastX;
    this._offsetY += e.clientY - this._lastY;
    this._lastX = e.clientX;
    this._lastY = e.clientY;
    this.#clamp();
    this.#emitChange();
  }

  #handlePointerUp() {
    this._dragging = false;
  }

  #emitChange() {
    this.dispatchEvent(
      new CustomEvent('ui-cropper-change', {
        bubbles: true,
        composed: true,
        detail: { zoom: this._zoom, offsetX: this._offsetX, offsetY: this._offsetY },
      })
    );
  }

  /** Renders the current crop onto an offscreen canvas and returns a data: URL (PNG). Cálculo matemático, no depende del DOM. */
  getCroppedDataURL() {
    const img = this.querySelector('.ui-cropper-img');
    if (!img || !this._imgSrc || !this._nat || !this._frame) return null;

    const s = this.#cover * this._zoom; // px de pantalla por px de imagen
    const fw = this._frame.w;
    const fh = this._frame.h;
    // Esquina superior izquierda del marco, en px de la imagen original.
    const sx = this._nat.w / 2 - (fw / 2 + this._offsetX) / s;
    const sy = this._nat.h / 2 - (fh / 2 + this._offsetY) / s;

    const canvas = document.createElement('canvas');
    canvas.width = this.outputSize;
    canvas.height = Math.round(this.outputSize / this.aspectRatio);
    canvas.getContext('2d').drawImage(img, sx, sy, fw / s, fh / s, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/png');
  }

  #handleApply() {
    if (this._locked || !this._imgSrc) return;
    let dataURL = null;
    try {
      dataURL = this.getCroppedDataURL();
    } catch (err) {
      // Imagen de otro origen sin CORS: el canvas queda "tainted" y no se puede exportar.
      console.error('ui-cropper: no se pudo recortar la imagen', err);
    }
    if (!dataURL) return;
    this._dataURL = dataURL;
    this._locked = true;
    this.dispatchEvent(new CustomEvent('ui-cropper-apply', { bubbles: true, composed: true, detail: { dataURL } }));
  }

  render() {
    const hasImg = !!this._imgSrc;
    const editing = hasImg && !this._locked;
    const s = this.#cover * this._zoom;
    const imgStyle = this._nat
      ? `width:${this._nat.w * s}px;height:${this._nat.h * s}px;transform:translate(-50%,-50%) translate(${this._offsetX}px,${this._offsetY}px)`
      : 'visibility:hidden;max-width:100%';
    if (!this._fileId) this._fileId = `ui-cropper-file-${Math.random().toString(36).slice(2)}`;
    const btn = 'absolute bottom-2 right-2 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-surface text-base-700 shadow hover:bg-base-50';

    return html`
      <div class="${window.__uiwc.prefix}-cropper flex flex-col gap-3" style="width:16rem">
        <div
          class="ui-cropper-frame relative overflow-hidden rounded border border-base-200 bg-base-50 touch-none"
          style="aspect-ratio:${this.aspectRatio};cursor:${editing ? (this._dragging ? 'grabbing' : 'grab') : 'default'}"
          @wheel=${editing ? this.#handleWheel : null}
          @pointerdown=${editing ? this.#handlePointerDown : null}
          @pointermove=${editing ? this.#handlePointerMove : null}
          @pointerup=${editing ? this.#handlePointerUp : null}
        >
          ${hasImg
            ? html`
                <img
                  class="ui-cropper-img absolute left-1/2 top-1/2 max-w-none select-none"
                  src=${this._imgSrc}
                  crossorigin=${this.src && this._imgSrc === this.src ? 'anonymous' : nothing}
                  style=${imgStyle}
                  draggable="false"
                  alt="Imagen a recortar"
                  @load=${(e) => {
                    this._nat = { w: e.target.naturalWidth, h: e.target.naturalHeight };
                    this.#measure();
                  }}
                />
              `
            : ''}
          <input id=${this._fileId} type="file" accept="image/*" class="sr-only" @change=${this.#handleFile} />
          ${hasImg
            ? html`<button type="button" class=${btn} title="Quitar imagen" @click=${this.#clear}><uiwc-icon name="x" size="sm"></uiwc-icon></button>`
            : html`<label for=${this._fileId} class=${btn} title="Elegir imagen"><uiwc-icon name="upload" size="sm"></uiwc-icon></label>`}
        </div>
        <div class="flex items-center gap-2">
          <input
            type="range"
            min="1"
            max="4"
            step="0.01"
            .value=${String(this._zoom)}
            class="flex-1 accent-base-900 disabled:opacity-40 disabled:cursor-not-allowed"
            aria-label="Zoom"
            ?disabled=${!editing}
            @input=${(e) => this.#setZoom(Number(e.target.value))}
          />
          <button
            type="button"
            class="shrink-0 rounded bg-base-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-base-800 disabled:opacity-40 disabled:pointer-events-none"
            ?disabled=${!editing}
            @click=${this.#handleApply}
          >
            Recortar
          </button>
        </div>
        ${this.name && this._dataURL ? html`<input type="hidden" name=${this.name} .value=${this._dataURL} />` : nothing}
        ${this.removeName && this._removed && !this._dataURL ? html`<input type="hidden" name=${this.removeName} value="1" />` : nothing}
      </div>
    `;
  }
}

window.__uiwc.register('cropper', UiCropper);
