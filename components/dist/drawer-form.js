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
  // components/drawer-form/drawer-form.js
  window.__uiwc = window.__uiwc || { prefix: "ui" };
  var UiDrawerForm = class extends HTMLElement {
    connectedCallback() {
      if (this._built) return;
      this._built = true;
      const prefix = window.__uiwc.prefix;
      const position = this.getAttribute("position") === "left" ? "left" : "right";
      const bodyNodes = [];
      const footerNodes = [];
      [...this.childNodes].forEach((node) => {
        if (node.nodeType === 1 && node.getAttribute("slot") === "footer") {
          node.removeAttribute("slot");
          footerNodes.push(node);
        } else {
          bodyNodes.push(node);
        }
      });
      const form = document.createElement("form");
      form.className = "flex h-full flex-col";
      form.method = this.getAttribute("method") || "post";
      if (this.hasAttribute("action")) form.action = this.getAttribute("action");
      form.addEventListener("submit", (event) => {
        if (!this.hasAttribute("action")) event.preventDefault();
        this.dispatchEvent(new CustomEvent("ui-drawer-submit", { bubbles: true, composed: true, detail: { form } }));
      });
      const header = document.createElement("div");
      header.className = "flex items-center justify-between gap-4 border-b border-base-200 px-5 py-4";
      const title = document.createElement("h3");
      title.className = "text-base font-semibold text-base-900";
      title.textContent = this.getAttribute("heading") || "";
      const close = document.createElement(`${prefix}-button`);
      close.setAttribute("type", "button");
      close.setAttribute("variant", "ghost");
      close.setAttribute("icon", "x");
      close.setAttribute("label", "Cerrar");
      close.addEventListener("click", () => this.close());
      header.append(title, close);
      const body = document.createElement("div");
      body.className = `${prefix}-drawer-form-body flex-1 overflow-y-auto p-5 flex flex-col gap-4`;
      body.append(...bodyNodes);
      form.append(header, body);
      if (footerNodes.length) {
        const footer = document.createElement("div");
        footer.className = "flex justify-end gap-2 border-t border-base-200 px-5 py-4";
        footer.append(...footerNodes);
        form.append(footer);
      }
      const template = document.createElement("template");
      template.content.append(form);
      const modal = document.createElement(`${prefix}-modal`);
      modal.setAttribute("position", position);
      modal.setAttribute("remove-class", "p-6");
      modal.appendChild(template);
      modal.addEventListener("ui-modal-close", (event) => {
        event.stopPropagation();
        this.dispatchEvent(new CustomEvent("ui-drawer-close", { bubbles: true, composed: true, detail: { result: event.detail.result } }));
      });
      this._modal = modal;
      this._title = title;
      this.appendChild(modal);
      const width = this.getAttribute("width");
      if (width) {
        queueMicrotask(() => {
          const dialog = modal.querySelector("dialog");
          dialog?.classList.remove("w-96");
          dialog?.classList.add(...width.split(/\s+/).filter(Boolean));
        });
      }
    }
    static get observedAttributes() {
      return ["heading"];
    }
    attributeChangedCallback(name, _old, value) {
      if (name === "heading" && this._title) this._title.textContent = value || "";
    }
    /** El formulario del drawer (ya dentro del <dialog>). */
    get form() {
      return this._modal?.querySelector("form") ?? null;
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
  };
  window.__uiwc.register("drawer-form", UiDrawerForm);
})();
