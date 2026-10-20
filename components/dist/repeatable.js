// Prepended (via esbuild's `banner` option) to EVERY compiled dist file — both the
// per-component ones and the combined ui-web-components.js — so `window.__uiwc`,
// `defineComponents()` and `window.__uiwc.register()` all exist before any
// component's own top-level code runs, even if that file is loaded completely alone
// (register.js is optional, same guarantee as always).
//
// `register(name, Class)` replaces calling `customElements.define()` directly. It
// solves a real ordering bug: components capture their light-DOM children once on
// connect (`this._content = this.innerHTML; this.innerHTML = ''`) and reinject them
// styled — correct IF the children are still raw when captured. If a "leaf"
// component (button, avatar, icon...) gets defined and upgrades before the
// "container" wrapping it (topbar, sidebar, popover, card...), the leaf renders
// itself first, and the container ends up capturing the leaf's *already-rendered*
// output instead of the original markup — content goes missing or doubles up.
//
// Rather than hand-listing "these components go before those" (fragile — breaks on
// any composition nobody anticipated), `register()` queues every component and, once
// the page has finished parsing (`DOMContentLoaded` — guaranteed to fire after every
// deferred script has run, so this works whether one component or all of them are
// loaded), inspects the REAL DOM to see which component tags actually nest inside
// which other component tags right now, builds a dependency graph from that, and
// topologically sorts before calling the real `customElements.define()` — so
// whatever you actually wrote gets registered outside-in, automatically, for any
// composition, not just the ones already known about.
window.__uiwc = window.__uiwc || { prefix: 'ui' };

// `remove-class` — library-wide convention, not per-component. Any component that
// applies its own classes to its main tag (self-styling host, or an inner wrapper it
// fully controls) MUST run its class list through this before applying it, so a
// consumer can strip a class they don't want WITHOUT the component having to grow a
// dedicated attribute for every possible knob (`padding="none"`, `no-border`, etc.)
// — set `remove-class="border p-4"` (space-separated) instead. Common case: a
// `<ui-table>` nested inside a `<ui-card>` doubles up borders/padding — trim either
// side with `remove-class` rather than the library trying to special-case that
// composition. Doesn't invent a new mental model: it's the same idea as the `class`
// attribute itself, just subtractive instead of additive.
window.__uiwc.classes = window.__uiwc.classes || function classes(list, el) {
  // Tolerant on purpose: entries may hold several space-separated classes or be empty
  // (`condition ? 'a b' : ''`) — classList.add() throws on both.
  const arr = (Array.isArray(list) ? list : [list]).flatMap((c) => String(c || '').split(/\s+/)).filter(Boolean);
  const removeAttr = el && el.getAttribute && el.getAttribute('remove-class');
  if (!removeAttr) return arr;
  const removed = new Set(removeAttr.split(/\s+/).filter(Boolean));
  return arr.filter((c) => !removed.has(c));
};

// Convenience for plain-`HTMLElement` self-styling components (the "no wrapper div"
// family — Rail, Sidebar, Card, Topbar...): filters `wanted` through `classes()`
// above, then removes exactly the classes it added last time before adding the new
// ones — so a `class` the consumer put on the tag themselves is never touched, and
// `remove-class` stays live if the component re-runs this on `attributeChangedCallback`.
window.__uiwc.syncClasses = window.__uiwc.syncClasses || function syncClasses(el, wanted) {
  const next = window.__uiwc.classes(wanted, el);
  if (el._uiwcOwnClasses) el.classList.remove(...el._uiwcOwnClasses);
  el.classList.add(...next);
  el._uiwcOwnClasses = next;
};

window.defineComponents = window.defineComponents || function defineComponents(prefix) {
  if (!prefix || typeof prefix !== 'string') {
    throw new Error('defineComponents(prefix): se espera un string, ej. defineComponents("wc")');
  }
  window.__uiwc.prefix = prefix;
};

window.__uiwc.register = window.__uiwc.register || (function () {
  const pending = new Map(); // name -> Class, not yet defined
  let booted = false;

  function defineNow(name, Class) {
    const tag = `${window.__uiwc.prefix}-${name}`;
    if (!customElements.get(tag)) customElements.define(tag, Class);
  }

  function boot() {
    booted = true;
    const names = [...pending.keys()];
    if (!names.length) return;

    const prefix = window.__uiwc.prefix;
    // TAGNAME -> registered name, to recognize ancestors while walking up from each
    // element (tagName is always uppercase on DOM elements, regardless of source case).
    const tagToName = new Map(names.map((n) => [`${prefix}-${n}`.toUpperCase(), n]));

    // For every component actually present in the page right now, walk up from each
    // instance and record "this ancestor's component must be defined before mine".
    const mustComeAfter = new Map(names.map((n) => [n, new Set()])); // name -> names that must be defined AFTER it
    for (const name of names) {
      let els;
      try {
        els = document.querySelectorAll(`${prefix}-${name}`);
      } catch {
        continue;
      }
      els.forEach((el) => {
        let node = el.parentElement;
        while (node) {
          const ancestorName = tagToName.get(node.tagName);
          if (ancestorName && ancestorName !== name) mustComeAfter.get(ancestorName).add(name);
          node = node.parentElement;
        }
      });
    }

    // Kahn's algorithm: components with no unmet "must come after" dependency go
    // first, freeing up whatever they were blocking as each one is placed.
    const indegree = new Map(names.map((n) => [n, 0]));
    mustComeAfter.forEach((afters) => afters.forEach((n) => indegree.set(n, indegree.get(n) + 1)));
    const queue = names.filter((n) => indegree.get(n) === 0);
    const ordered = [];
    while (queue.length) {
      const n = queue.shift();
      ordered.push(n);
      mustComeAfter.get(n).forEach((after) => {
        indegree.set(after, indegree.get(after) - 1);
        if (indegree.get(after) === 0) queue.push(after);
      });
    }
    // Only reachable with a genuine cycle (a real one shouldn't happen from actual
    // DOM nesting) — append whatever's left over rather than silently dropping it.
    if (ordered.length < names.length) names.forEach((n) => ordered.includes(n) || ordered.push(n));

    ordered.forEach((name) => defineNow(name, pending.get(name)));
    pending.clear();
  }

  // NOT `readyState === 'loading'`: a `defer`red script — how every component here
  // is meant to be loaded — never sees "loading". By the time any deferred script
  // runs, parsing has already finished and `readyState` is already "interactive";
  // `DOMContentLoaded` fires only after every deferred script has run. So the only
  // state where that event is guaranteed to have ALREADY fired is "complete" (full
  // page load, i.e. this script was injected dynamically well after the fact).
  if (document.readyState === 'complete') {
    booted = true;
  } else {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  }

  return function register(name, Class) {
    if (booted) defineNow(name, Class);
    else pending.set(name, Class);
  };
})();

(() => {
  // components/repeatable/repeatable.js
  window.__uiwc = window.__uiwc || { prefix: "ui" };
  var UiRepeatable = class extends HTMLElement {
    connectedCallback() {
      if (this._built) return;
      this._built = true;
      const prefix = window.__uiwc.prefix;
      this._template = this.querySelector("template");
      this._rows = document.createElement("div");
      this._rows.className = `${prefix}-repeatable-rows flex flex-col gap-3`;
      const existing = [...this.querySelectorAll(":scope > [data-repeatable-row]")];
      existing.forEach((row) => this.#decorate(row));
      this._rows.append(...existing);
      this._next = this.#highestIndex(existing) + 1;
      this._addButton = document.createElement(`${prefix}-button`);
      this._addButton.setAttribute("type", "button");
      this._addButton.setAttribute("variant", "secondary");
      this._addButton.setAttribute("size", "sm");
      this._addButton.setAttribute("icon", "plus");
      this._addButton.textContent = this.getAttribute("add-label") || "Agregar";
      this._addButton.addEventListener("click", () => this.add());
      const footer = document.createElement("div");
      footer.append(this._addButton);
      this.classList.add("flex", "flex-col", "gap-3");
      this.append(this._rows, footer);
      while (this.#count() < this.#min()) this.add();
      this.#refresh();
    }
    #min() {
      return Math.max(0, parseInt(this.getAttribute("min") || "0", 10) || 0);
    }
    #max() {
      const max = parseInt(this.getAttribute("max") || "", 10);
      return Number.isFinite(max) ? max : Infinity;
    }
    #count() {
      return this._rows.children.length;
    }
    #highestIndex(rows) {
      let highest = -1;
      rows.forEach((row) => {
        row.querySelectorAll("[name]").forEach((field) => {
          const match = /\[(\d+)\]/.exec(field.getAttribute("name"));
          if (match) highest = Math.max(highest, parseInt(match[1], 10));
        });
      });
      return Math.max(highest, rows.length - 1);
    }
    #decorate(row) {
      row.classList.add("flex", "items-start", "gap-2");
      const remove = document.createElement(`${window.__uiwc.prefix}-button`);
      remove.setAttribute("type", "button");
      remove.setAttribute("variant", "ghost");
      remove.setAttribute("size", "sm");
      remove.setAttribute("icon", "trash");
      remove.setAttribute("label", "Quitar");
      remove.dataset.repeatableRemove = "";
      remove.addEventListener("click", () => this.#remove(row));
      row.append(remove);
    }
    #refresh() {
      const atMin = this.#count() <= this.#min();
      this._rows.querySelectorAll("[data-repeatable-remove]").forEach((button) => button.toggleAttribute("disabled", atMin));
      this._addButton.toggleAttribute("disabled", this.#count() >= this.#max());
    }
    #remove(row) {
      if (this.#count() <= this.#min()) return;
      const index = [...this._rows.children].indexOf(row);
      row.remove();
      this.#refresh();
      this.dispatchEvent(new CustomEvent("ui-repeatable-remove", { bubbles: true, composed: true, detail: { row, index } }));
      this.dispatchEvent(new CustomEvent("ui-repeatable-change", { bubbles: true, composed: true }));
    }
    /** Agrega una fila (opcionalmente con valores iniciales). Devuelve la fila, o null si se llegó a `max`. */
    add(values = {}) {
      if (!this._template || this.#count() >= this.#max()) return null;
      const html = this._template.innerHTML.replaceAll("__i__", String(this._next++));
      const row = document.createElement("div");
      row.dataset.repeatableRow = "";
      row.innerHTML = html;
      Object.entries(values || {}).forEach(([key, value]) => {
        const field = row.querySelector(`[name$="[${key}]"]`);
        if (!field) return;
        field.value = value ?? "";
        if (field.tagName.includes("-")) field.setAttribute("value", String(value ?? ""));
      });
      this.#decorate(row);
      this._rows.append(row);
      this.#refresh();
      this.dispatchEvent(new CustomEvent("ui-repeatable-add", { bubbles: true, composed: true, detail: { row, index: this.#count() - 1 } }));
      this.dispatchEvent(new CustomEvent("ui-repeatable-change", { bubbles: true, composed: true }));
      return row;
    }
    get rows() {
      return [...this._rows.children];
    }
  };
  window.__uiwc.register("repeatable", UiRepeatable);
})();
