/* ============================================================
   Smart Affiliate Widget — Client-side JS
   Embed on any site: <script src="API_URL/widget.js" data-sw-site="pflanzengecko.de"></script>
   For specific category: <div class="smart-widget" data-sw-category="giessen"></div>
   ============================================================ */

(function () {
  'use strict';

  const script = document.currentScript;
  if (!script) return;

  const API_BASE = script.src.replace(/\/widget\.js.*$/, '');
  const SITE = script.getAttribute('data-sw-site') || '';

  if (!SITE) {
    console.warn('Smart Widget: data-sw-site not set on script tag');
    return;
  }

  // Styles injected once
  if (!document.getElementById('sw-styles')) {
    const style = document.createElement('style');
    style.id = 'sw-styles';
    style.textContent = `
      .smart-widget { max-width: 860px; margin: 1.5rem auto; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
      .sw-title { font-size: 1.1rem; font-weight: 700; color: #1a1a1a; margin: 0 0 0.75rem; }
      .sw-grid { display: grid; grid-template-columns: 1fr; gap: 0.75rem; }
      @media (min-width: 500px) { .sw-grid { grid-template-columns: repeat(3, 1fr); } }
      .sw-card { background: #fff; border: 1px solid #e0e0e0; border-radius: 10px; padding: 1rem; display: flex; flex-direction: column; transition: box-shadow 0.2s, transform 0.2s; }
      .sw-card:hover { box-shadow: 0 4px 16px rgba(0,0,0,0.1); transform: translateY(-2px); }
      .sw-badge { display: inline-block; font-size: 0.65rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; padding: 0.15rem 0.5rem; border-radius: 4px; margin-bottom: 0.5rem; align-self: flex-start; }
      .sw-badge-budget { background: #e8f5e8; color: #4a9e4a; }
      .sw-badge-value { background: #e8f0fa; color: #2B6CB0; }
      .sw-badge-premium { background: #fdf3d0; color: #8B6914; }
      .sw-name { font-size: 0.9rem; font-weight: 700; margin: 0 0 0.25rem; color: #1a1a1a; }
      .sw-desc { font-size: 0.8rem; color: #666; margin: 0 0 0.5rem; flex: 1; }
      .sw-price { font-size: 0.85rem; font-weight: 700; color: #2B6CB0; margin: 0 0 0.5rem; }
      .sw-btn { display: block; text-align: center; padding: 0.5rem; background: #2B6CB0; color: #fff; border-radius: 6px; text-decoration: none; font-weight: 600; font-size: 0.85rem; transition: background 0.2s; }
      .sw-btn:hover { background: #1a5390; color: #fff; text-decoration: none; }
      .sw-loading { text-align: center; color: #999; padding: 2rem; }
      .sw-error { text-align: center; color: #c00; padding: 1rem; font-size: 0.85rem; }
    `;
    document.head.appendChild(style);
  }

  function renderProducts(container, products) {
    if (!products || !products.length) {
      container.innerHTML = '<div class="sw-error">Keine Produkte gefunden.</div>';
      return;
    }

    const title = container.getAttribute('data-sw-title') || '🛒 Empfehlungen';
    let html = '<div class="sw-title">' + title + '</div><div class="sw-grid">';

    products.forEach(p => {
      const badgeClass = p.tier === 'budget' ? 'sw-badge-budget' : p.tier === 'premium' ? 'sw-badge-premium' : 'sw-badge-value';
      const badgeText = p.tier === 'budget' ? 'Budget' : p.tier === 'premium' ? 'Premium' : 'Beste Wahl';
      html +=
        '<div class="sw-card">' +
        '<span class="sw-badge ' + badgeClass + '">' + badgeText + '</span>' +
        '<div class="sw-name">' + p.name + '</div>' +
        '<div class="sw-desc">' + p.desc + '</div>' +
        '<div class="sw-price">' + (p.price || '') + '</div>' +
        '<a href="' + p.url + '" class="sw-btn" rel="nofollow sponsored" target="_blank">Zum Angebot →</a>' +
        '</div>';
    });

    html += '</div>';
    container.innerHTML = html;
  }

  function loadWidget(container) {
    const category = container.getAttribute('data-sw-category');
    const count = container.getAttribute('data-sw-count') || '3';

    container.innerHTML = '<div class="sw-loading">⏳ Produkte werden geladen...</div>';

    let url;
    if (category) {
      url = API_BASE + '/api/products?site=' + encodeURIComponent(SITE) + '&category=' + encodeURIComponent(category);
    } else {
      url = API_BASE + '/api/random?site=' + encodeURIComponent(SITE);
    }

    fetch(url)
      .then(r => r.json())
      .then(data => {
        if (data.error) {
          container.innerHTML = '<div class="sw-error">' + data.error + '</div>';
          return;
        }
        const products = data.products ? data.products.slice(0, parseInt(count)) : [];
        renderProducts(container, products);
      })
      .catch(() => {
        container.innerHTML = '<div class="sw-error">Produkte konnten nicht geladen werden.</div>';
      });
  }

  // Initialize on DOM ready
  function init() {
    const containers = document.querySelectorAll('.smart-widget');
    if (!containers.length) return;

    containers.forEach(container => {
      // Allow specifying site per-container
      const site = container.getAttribute('data-sw-site') || SITE;
      if (site) {
        // Override the global SITE for this container's fetch
        const origFetch = window.fetch;
        // Actually, simpler: just load with the container's site
        loadWidgetWithSite(container, site);
      } else {
        loadWidget(container);
      }
    });
  }

  function loadWidgetWithSite(container, site) {
    const category = container.getAttribute('data-sw-category');
    container.innerHTML = '<div class="sw-loading">⏳ Loading products...</div>';

    let url;
    if (category) {
      url = API_BASE + '/api/products?site=' + encodeURIComponent(site) + '&category=' + encodeURIComponent(category);
    } else {
      url = API_BASE + '/api/random?site=' + encodeURIComponent(site);
    }

    fetch(url)
      .then(r => r.json())
      .then(data => {
        if (data.error) { container.innerHTML = '<div class="sw-error">' + data.error + '</div>'; return; }
        const products = data.products ? data.products.slice(0, 3) : [];
        renderProducts(container, products);
      })
      .catch(() => { container.innerHTML = '<div class="sw-error">Failed to load products.</div>'; });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
