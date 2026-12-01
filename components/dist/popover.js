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
  // components/popover/popover.js
  window.__uiwc = window.__uiwc || { prefix: "ui" };
  var UiPopover = class extends HTMLElement {
    connectedCallback() {
      if (this._built) return;
      this._built = true;
      const template = this.querySelector("template[data-popover-content]");
      this._trigger = [...this.children].find((el) => el !== template);
      this._templateContent = template ? template.content : document.createDocumentFragment();
      template?.remove();
      if (!this._trigger) {
        console.warn("ui-popover: falta un elemento trigger (primer hijo, antes del <template>)");
        return;
      }
      this.classList.add("relative", "inline-block");
      this._trigger.addEventListener("click", () => this.toggle());
      this._onDocClick = (e) => {
        if (this._open && !this.contains(e.target)) this.close();
      };
      this._onKeydown = (e) => {
        if (this._open && e.key === "Escape") this.close();
      };
      document.addEventListener("click", this._onDocClick);
      document.addEventListener("keydown", this._onKeydown);
    }
    disconnectedCallback() {
      document.removeEventListener("click", this._onDocClick);
      document.removeEventListener("keydown", this._onKeydown);
    }
    get open() {
      return Boolean(this._open);
    }
    toggle() {
      this._open ? this.close() : this.show();
    }
    show() {
      if (this._open) return;
      this._open = true;
      const placement = this.getAttribute("placement") || "bottom";
      const panel = document.createElement("div");
      const wanted = [
        `${window.__uiwc.prefix}-popover-panel`,
        "absolute",
        "z-10",
        "min-w-48",
        "rounded-xl",
        "border",
        "border-base-200",
        "bg-surface",
        "p-3",
        "shadow-lg",
        "shadow-base-950/10",
        ...this.#placementClass(placement).split(" ")
      ];
      panel.className = window.__uiwc.classes(wanted, this).join(" ");
      panel.appendChild(this._templateContent.cloneNode(true));
      this.appendChild(panel);
      this._panel = panel;
      this.#keepInViewport(panel);
      this.dispatchEvent(new CustomEvent("ui-popover-open", { bubbles: true, composed: true }));
    }
    close() {
      if (!this._open) return;
      this._open = false;
      this._panel?.remove();
      this._panel = null;
      this.dispatchEvent(new CustomEvent("ui-popover-close", { bubbles: true, composed: true }));
    }
    /**
     * Si el panel se sale de la pantalla, lo reubica: horizontal → se alinea al otro
     * borde del trigger (y en último caso se corre lo justo); vertical → se abre del
     * otro lado si ahí entra.
     */
    #keepInViewport(panel) {
      const margin = 8;
      const vw = document.documentElement.clientWidth;
      const vh = window.innerHeight;
      let r = panel.getBoundingClientRect();
      if (r.right > vw - margin) {
        panel.style.left = "auto";
        panel.style.right = "0";
        r = panel.getBoundingClientRect();
      }
      if (r.left < margin) {
        panel.style.left = "0";
        panel.style.right = "auto";
        r = panel.getBoundingClientRect();
      }
      if (r.right > vw - margin) panel.style.transform = `translateX(${vw - margin - r.right}px)`;
      else if (r.left < margin) panel.style.transform = `translateX(${margin - r.left}px)`;
      const trigger = this.getBoundingClientRect();
      if (r.bottom > vh - margin && trigger.top - r.height - margin > 0) {
        panel.style.top = "auto";
        panel.style.bottom = "100%";
        panel.style.marginTop = "0";
        panel.style.marginBottom = "0.375rem";
      } else if (r.top < margin && trigger.bottom + r.height + margin < vh) {
        panel.style.bottom = "auto";
        panel.style.top = "100%";
        panel.style.marginBottom = "0";
        panel.style.marginTop = "0.375rem";
      }
    }
    #placementClass(placement) {
      const map = {
        bottom: "top-full left-0 mt-1.5",
        top: "bottom-full left-0 mb-1.5",
        "bottom-end": "top-full right-0 mt-1.5",
        "top-end": "bottom-full right-0 mb-1.5"
      };
      return map[placement] || map.bottom;
    }
  };
  window.__uiwc.register("popover", UiPopover);
})();
