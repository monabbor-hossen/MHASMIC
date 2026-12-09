/**
 * mhasmic — Saved Lamps (Wishlist) Controller
 * Manages persistent wishlist items in localStorage, powers wishlist.html
 * (?items= share import, Move All to Bag, BDT pricing), and injects Save buttons
 * onto collection.html cards & product.html details cleanly.
 */
(function (window) {
  'use strict';

  const STORAGE_KEY = 'mhasmic_wishlist';
  const ALIAS_MAP = { 'meridian-arc': 'lumina-sahara' };

  function normalizeId(id) {
    const clean = String(id || '').trim().toLowerCase();
    return ALIAS_MAP[clean] || clean;
  }

  function escHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatBdt(amount) {
    return '৳ ' + Number(amount || 0).toLocaleString('en-US');
  }

  function loadIds() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(parsed)) return [];
      const seen = new Set();
      return parsed
        .map(normalizeId)
        .filter(id => {
          if (!id || seen.has(id)) return false;
          seen.add(id);
          return true;
        });
    } catch (e) {
      return [];
    }
  }

  function saveIds(ids) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
    } catch (e) {}
    if (typeof window.updateAllWishlistCounts === 'function') {
      window.updateAllWishlistCounts();
    } else {
      document.querySelectorAll('.nav__wish-count').forEach(el => {
        el.textContent = ids.length;
        el.setAttribute('data-count', ids.length);
        el.style.opacity = ids.length > 0 ? '1' : '0';
      });
    }
  }

  function getCatalogItem(id) {
    const cat = window.MHASMIC_CATALOG;
    if (!cat) return null;
    const norm = normalizeId(id);
    if (cat[norm] && typeof cat[norm] === 'object') return cat[norm];
    if (cat.getById) {
      const item = cat.getById(norm);
      return item && item.id === norm ? item : null;
    }
    return null;
  }

  const WishlistAPI = {
    getIds: loadIds,
    has(id) {
      return loadIds().includes(normalizeId(id));
    },
    add(id) {
      const norm = normalizeId(id);
      if (!norm) return loadIds();
      const ids = loadIds();
      if (!ids.includes(norm)) {
        ids.push(norm);
        saveIds(ids);
      }
      return ids;
    },
    remove(id) {
      const norm = normalizeId(id);
      const ids = loadIds().filter(x => x !== norm);
      saveIds(ids);
      return ids;
    },
    toggle(id) {
      const norm = normalizeId(id);
      if (this.has(norm)) {
        this.remove(norm);
        return false;
      }
      this.add(norm);
      return true;
    },
    clear() {
      saveIds([]);
      return [];
    }
  };

  window.mhasmicWishlist = WishlistAPI;

  /* ─────────────────────────────────────────────
     HEART SVG HELPER
  ────────────────────────────────────────────── */
  function heartSvg(filled) {
    return `<svg width="16" height="16" viewBox="0 0 24 24" fill="${filled ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`;
  }

  function updateAllSaveButtons() {
    document.querySelectorAll('[data-wish-toggle]').forEach(btn => {
      const id = btn.getAttribute('data-wish-toggle');
      const saved = WishlistAPI.has(id);
      btn.classList.toggle('is-saved', saved);
      btn.setAttribute('aria-pressed', saved ? 'true' : 'false');
      const labelEl = btn.querySelector('.wish-btn-label');
      const iconWrap = btn.querySelector('.wish-btn-icon');
      if (iconWrap) iconWrap.innerHTML = heartSvg(saved);
      if (labelEl) {
        const compact = btn.hasAttribute('data-wish-compact');
        labelEl.textContent = saved ? (compact ? 'Saved' : 'Saved ♥') : (compact ? 'Save' : 'Save to Wishlist');
      }
    });
  }

  /* ─────────────────────────────────────────────
     CROSS-PAGE SAVE BUTTON INJECTION (collection & product)
  ────────────────────────────────────────────── */
  function wireCatalogSaveButtons() {
    // 1. Collection & related product cards: inject clean Save icon button
    document.querySelectorAll('.product-card').forEach(card => {
      const acquireBtn = card.querySelector('.btn-acquire[data-product-id]');
      const actionsWrap = card.querySelector('.collection-card__actions, .product-card__actions');
      if (!acquireBtn || !actionsWrap || actionsWrap.querySelector('[data-wish-toggle]')) return;

      const prodId = acquireBtn.getAttribute('data-product-id');
      const saveBtn = document.createElement('button');
      saveBtn.type = 'button';
      saveBtn.className = 'btn-secondary btn--small wish-card-btn';
      saveBtn.setAttribute('data-wish-toggle', prodId);
      saveBtn.setAttribute('data-wish-compact', 'true');
      saveBtn.innerHTML = `<span class="wish-btn-icon">${heartSvg(false)}</span><span class="wish-btn-label">Save</span>`;
      actionsWrap.appendChild(saveBtn);
    });

    // 2. Product detail page: inject Save to Shortlist button right after #product-acquire-btn
    const prodAcquireBtn = document.getElementById('product-acquire-btn');
    if (prodAcquireBtn && prodAcquireBtn.parentElement && !document.getElementById('product-wishlist-btn')) {
      const params = new URLSearchParams(window.location.search);
      const prodId = params.get('id') || prodAcquireBtn.getAttribute('data-product-id') || 'lumina-sahara';
      const wishBtn = document.createElement('button');
      wishBtn.type = 'button';
      wishBtn.id = 'product-wishlist-btn';
      wishBtn.className = 'btn-secondary wish-product-btn';
      wishBtn.setAttribute('data-wish-toggle', prodId);
      wishBtn.innerHTML = `<span class="wish-btn-icon">${heartSvg(false)}</span><span class="wish-btn-label">Save to Wishlist</span>`;
      prodAcquireBtn.insertAdjacentElement('afterend', wishBtn);
    }

    updateAllSaveButtons();
  }

  /* ─────────────────────────────────────────────
     DEDICATED WISHLIST PAGE CONTROLLER (wishlist.html)
  ────────────────────────────────────────────── */
  function initWishlistPage() {
    const gridEl = document.getElementById('wishlist-grid');
    const emptyEl = document.getElementById('wishlist-empty');
    const toolbarEl = document.getElementById('wishlist-toolbar');
    const countPillEl = document.getElementById('wishlist-count-pill');
    const feedbackEl = document.getElementById('wishlist-feedback');
    const suggestionsGridEl = document.getElementById('wishlist-suggestions-grid');
    const suggestionsWrapEl = document.getElementById('wishlist-suggestions-wrap');
    const addAllBtn = document.getElementById('wishlist-add-all-btn');
    const shareBtn = document.getElementById('wishlist-share-btn');
    const clearBtn = document.getElementById('wishlist-clear-btn');
    const demoBtn = document.getElementById('wishlist-demo-btn');

    if (!gridEl || !emptyEl) return;

    function showFeedback(message, tone) {
      if (!feedbackEl) return;
      if (!message) {
        feedbackEl.hidden = true;
        feedbackEl.textContent = '';
        feedbackEl.removeAttribute('data-tone');
        return;
      }
      feedbackEl.textContent = message;
      feedbackEl.setAttribute('data-tone', tone || 'info');
      feedbackEl.hidden = false;
    }

    function getStatusBadge(item) {
      if (item.status === 'available') {
        return `<span class="wishlist-status is-available">${escHtml(item.remainingText || 'Available')}</span>`;
      }
      if (item.status === 'upcoming') {
        return `<span class="wishlist-status is-upcoming">${escHtml(item.remainingText || 'Coming Soon')}</span>`;
      }
      return `<span class="wishlist-status is-closed">Sold Out</span>`;
    }

    function renderWishlistPage() {
      const ids = loadIds();
      const cartApi = window.mhasimicCart;
      const savedItems = ids.map(getCatalogItem).filter(Boolean);

      if (countPillEl) {
        countPillEl.textContent = `${savedItems.length} ${savedItems.length === 1 ? 'Item' : 'Items'}`;
      }

      if (savedItems.length === 0) {
        emptyEl.hidden = false;
        gridEl.hidden = true;
        gridEl.innerHTML = '';
        if (toolbarEl) toolbarEl.hidden = true;
      } else {
        emptyEl.hidden = true;
        gridEl.hidden = false;
        if (toolbarEl) toolbarEl.hidden = false;

        const hasAvailable = savedItems.some(i => i.status === 'available');
        if (addAllBtn) {
          addAllBtn.disabled = !hasAvailable;
        }

        gridEl.innerHTML = savedItems.map(item => {
          const thumb = cartApi && cartApi._getLampThumbSvg ? cartApi._getLampThumbSvg(item.id) : '';
          const prodHref = window.MHASMIC_ROUTES ? window.MHASMIC_ROUTES.to('product') : 'product.html';
          const waitHref = window.MHASMIC_ROUTES ? window.MHASMIC_ROUTES.to('index.html#waitlist') : 'index.html#waitlist';
          const actionPrimary = item.status === 'available'
            ? `<button type="button" class="btn-primary btn--small" data-wish-add="${escHtml(item.id)}">Add to Bag</button>`
            : `<a href="${waitHref}" class="btn-primary btn--small">Join Waitlist</a>`;

          return `
            <article class="wishlist-card" data-wish-card="${escHtml(item.id)}">
              <div class="wishlist-card__stage">
                <div class="wishlist-card__top">
                  <span class="wishlist-card__edition">${escHtml(item.edition)}</span>
                  <button type="button" class="wishlist-remove-icon" data-wish-remove="${escHtml(item.id)}"
                    aria-label="Remove ${escHtml(item.name)} from wishlist" title="Remove from wishlist">
                    ${heartSvg(true)}
                  </button>
                </div>
                <a href="${prodHref}?id=${encodeURIComponent(item.id)}" class="wishlist-card__thumb" aria-label="View ${escHtml(item.name)} in 3D">
                  ${thumb}
                </a>
              </div>

              <div class="wishlist-card__body">
                <div class="wishlist-card__meta-row">
                  <span class="wishlist-card__subtitle">${escHtml(item.subtitle || 'Sculpted Edition')}</span>
                  ${getStatusBadge(item)}
                </div>

                <h2 class="wishlist-card__title">
                  <a href="${prodHref}?id=${encodeURIComponent(item.id)}">${escHtml(item.name)}</a>
                </h2>

                <ul class="wishlist-card__specs" role="list">
                  <li><span>Wood</span><strong>${escHtml(item.wood)}</strong></li>
                  <li><span>Light</span><strong>${escHtml(item.kelvin)}</strong></li>
                </ul>

                <div class="wishlist-card__price-row">
                  <span class="wishlist-card__price">${escHtml(formatBdt(item.price))}</span>
                  <span class="wishlist-card__delivery">Free Nationwide Delivery</span>
                </div>

                <div class="wishlist-card__actions">
                  ${actionPrimary}
                  <a href="${prodHref}?id=${encodeURIComponent(item.id)}" class="btn-secondary btn--small">View 3D</a>
                </div>
              </div>
            </article>
          `;
        }).join('');
      }

      // Render non-saved catalog picks below using editorial cart-rec-card pattern
      if (suggestionsGridEl && window.MHASMIC_CATALOG && window.MHASMIC_CATALOG.getAll) {
        const savedSet = new Set(savedItems.map(i => i.id));
        const others = window.MHASMIC_CATALOG.getAll().filter(i => !savedSet.has(i.id)).slice(0, 3);

        if (others.length === 0) {
          if (suggestionsWrapEl) suggestionsWrapEl.hidden = true;
        } else {
          if (suggestionsWrapEl) suggestionsWrapEl.hidden = false;
          suggestionsGridEl.innerHTML = others.map(item => {
            const thumb = cartApi && cartApi._getLampThumbSvg ? cartApi._getLampThumbSvg(item.id) : '';
            const prodHref = window.MHASMIC_ROUTES ? window.MHASMIC_ROUTES.to('product') : 'product.html';
            return `
              <article class="cart-rec-card wishlist-rec-card">
                <div class="wishlist-rec-card__head">
                  <div class="wishlist-rec-card__thumb">${thumb}</div>
                  <div class="wishlist-rec-card__titles">
                    <span class="cart-rec-card__edition">${escHtml(item.edition)}</span>
                    <h3 class="cart-rec-card__name">
                      <a href="${prodHref}?id=${encodeURIComponent(item.id)}">${escHtml(item.name)}</a>
                    </h3>
                  </div>
                </div>
                <p class="cart-rec-card__desc">${escHtml(item.subtitle || '')} · ${escHtml(item.wood)}</p>
                <div class="wishlist-rec-card__footer">
                  <span class="cart-rec-card__price">${escHtml(formatBdt(item.price))}</span>
                  <div class="wishlist-rec-card__btns">
                    <button type="button" class="btn-secondary btn--small wish-card-btn" data-wish-toggle="${escHtml(item.id)}" data-wish-compact="true">
                      <span class="wish-btn-icon">${heartSvg(false)}</span>
                      <span class="wish-btn-label">Save</span>
                    </button>
                    <a href="${prodHref}?id=${encodeURIComponent(item.id)}" class="btn-secondary btn--small">View 3D</a>
                  </div>
                </div>
              </article>
            `;
          }).join('');
        }
      }

      updateAllSaveButtons();
    }

    // Handle ?items=id1,id2 shared shortlist import
    const params = new URLSearchParams(window.location.search);
    const sharedParam = params.get('items');
    if (sharedParam) {
      const incoming = sharedParam
        .split(',')
        .map(s => normalizeId(s))
        .filter(id => Boolean(getCatalogItem(id)));
      if (incoming.length > 0) {
        incoming.forEach(id => WishlistAPI.add(id));
        showFeedback(`Loaded ${incoming.length} shared lamp${incoming.length === 1 ? '' : 's'} into your shortlist.`, 'success');
      }
    }

    // Card clicks inside wishlist grid (add to bag or remove)
    gridEl.addEventListener('click', e => {
      const removeBtn = e.target.closest('[data-wish-remove]');
      if (removeBtn) {
        const id = removeBtn.getAttribute('data-wish-remove');
        const item = getCatalogItem(id);
        WishlistAPI.remove(id);
        showFeedback(item ? `Removed ${item.name} from saved lamps.` : 'Removed lamp from saved.', 'info');
        renderWishlistPage();
        return;
      }

      const addBtn = e.target.closest('[data-wish-add]');
      if (addBtn) {
        const id = addBtn.getAttribute('data-wish-add');
        const item = getCatalogItem(id);
        if (item && window.mhasimicCart) {
          window.mhasimicCart.addItem(item);
          showFeedback(`${item.name} added to your shopping bag.`, 'success');
        }
      }
    });

    // Move all available lamps to bag
    if (addAllBtn) {
      addAllBtn.addEventListener('click', () => {
        const ids = loadIds();
        const available = ids.map(getCatalogItem).filter(i => i && i.status === 'available');
        if (available.length === 0) {
          showFeedback('No currently available lamps in your shortlist to add.', 'error');
          return;
        }
        if (window.mhasimicCart) {
          available.forEach(item => window.mhasimicCart.addItem(item));
          showFeedback(`Moved ${available.length} available lamp${available.length === 1 ? '' : 's'} to your bag.`, 'success');
        }
      });
    }

    // Copy shareable link
    if (shareBtn) {
      shareBtn.addEventListener('click', () => {
        const ids = loadIds();
        if (ids.length === 0) return;
        const base = window.location.href.split('?')[0];
        const shareUrl = `${base}?items=${ids.map(encodeURIComponent).join(',')}`;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(shareUrl).catch(() => {});
        }
        shareBtn.textContent = 'Link Copied ✓';
        showFeedback('Shortlist link copied. Share it on WhatsApp or Messenger.', 'success');
        setTimeout(() => { shareBtn.textContent = 'Copy Share Link'; }, 2200);
      });
    }

    // Clear all saved
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        WishlistAPI.clear();
        showFeedback('All saved lamps cleared from this browser.', 'info');
        renderWishlistPage();
      });
    }

    // Load sample picks for demo
    if (demoBtn) {
      demoBtn.addEventListener('click', () => {
        ['lumina-sahara', 'vela-03', 'umbra-01'].forEach(id => WishlistAPI.add(id));
        showFeedback('Loaded 3 popular mhasmic picks into your saved shortlist.', 'success');
        renderWishlistPage();
      });
    }

    window.__rerenderWishlistPage = renderWishlistPage;
    renderWishlistPage();
  }

  /* ─────────────────────────────────────────────
     GLOBAL DELEGATED TOGGLE FOR SAVE BUTTONS
  ────────────────────────────────────────────── */
  document.addEventListener('click', e => {
    const toggleBtn = e.target.closest('[data-wish-toggle]');
    if (!toggleBtn) return;
    e.preventDefault();
    const id = toggleBtn.getAttribute('data-wish-toggle');
    const added = WishlistAPI.toggle(id);
    updateAllSaveButtons();

    const feedbackEl = document.getElementById('wishlist-feedback');
    const item = getCatalogItem(id);
    if (feedbackEl && item) {
      feedbackEl.textContent = added ? `Saved ${item.name} to your shortlist.` : `Removed ${item.name} from saved lamps.`;
      feedbackEl.setAttribute('data-tone', added ? 'success' : 'info');
      feedbackEl.hidden = false;
    }

    if (typeof window.__rerenderWishlistPage === 'function') {
      window.__rerenderWishlistPage();
    }
  });

  document.addEventListener('DOMContentLoaded', () => {
    wireCatalogSaveButtons();
    setTimeout(wireCatalogSaveButtons, 50);
    initWishlistPage();
  });
})(window);
