window.__uiwc = window.__uiwc || { prefix: 'ui' };

/**
 * `<ui-nav-tabs><a href="/a">Uno</a><a href="/b">Dos</a></ui-nav-tabs>` — pestañas que son LINKS
 * (navegan entre rutas), con el mismo aspecto que `<ui-tabs>`. La pestaña activa es la que tenga el
 * atributo `active` (o `aria-current`); si ninguna lo tiene, la que coincida con `location.pathname`
 * (la de href más largo que sea prefijo del path actual, para que `/stats` no pise a `/stats/users`).
 * Elemento plano (sin template de Lit): los links quedan vivos y se pueden armar desde el servidor.
 */
export class UiNavTabs extends HTMLElement {
  connectedCallback() {
    if (this._built) return;
    this._built = true;

    this.className = `${window.__uiwc.prefix}-nav-tabs flex gap-1 border-b border-base-200 overflow-x-auto`;
    this.setAttribute('role', 'navigation');

    const links = [...this.querySelectorAll('a')];
    const explicit = links.find((a) => a.hasAttribute('active') || a.hasAttribute('aria-current'));
    const active = explicit || this.#matchByPath(links);

    links.forEach((a) => {
      const isActive = a === active;
      a.className = this.#linkClass(isActive);
      if (isActive) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
  }

  #matchByPath(links) {
    const path = window.location.pathname.replace(/\/+$/, '') || '/';
    let best = null;
    let bestLength = -1;

    for (const a of links) {
      let hrefPath;
      try {
        hrefPath = new URL(a.getAttribute('href') || '', window.location.href).pathname.replace(/\/+$/, '') || '/';
      } catch {
        continue;
      }
      const matches = path === hrefPath || (hrefPath !== '/' && path.startsWith(`${hrefPath}/`));
      if (matches && hrefPath.length > bestLength) {
        best = a;
        bestLength = hrefPath.length;
      }
    }

    return best;
  }

  #linkClass(active) {
    return active
      ? 'whitespace-nowrap border-b-2 border-brand-900 px-6 py-3 text-sm font-medium text-base-900 -mb-px no-underline'
      : 'whitespace-nowrap border-b-2 border-transparent px-6 py-3 text-sm font-medium text-base-500 hover:text-base-900 -mb-px no-underline';
  }
}

window.__uiwc.register('nav-tabs', UiNavTabs);
