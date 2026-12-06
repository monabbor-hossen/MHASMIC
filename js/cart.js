/**
 * mhasmic — Cart Drawer
 * Persistent luxury slide-out selection drawer
 */

class MhasimicCart {
  constructor() {
    this.storageKey = 'cart';
    this.items = this._load();
    this.isOpen = false;
    this.drawer = document.getElementById('cart-drawer');
    this.overlay = document.getElementById('cart-overlay');
    this.previousActiveElement = null;
    this._toastTimeout = null;
  }

  /* ─────────────────────────────────────────
     PERSISTENCE
  ───────────────────────────────────────── */
  _load() {
    try {
      if (window.MhasmicUtils && window.MhasmicUtils.storage) {
        const saved = window.MhasmicUtils.storage.get(this.storageKey, []);
        return Array.isArray(saved) ? saved : [];
      }
      const raw = localStorage.getItem('mhasmic_' + this.storageKey);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  _save() {
    try {
      if (window.MhasmicUtils && window.MhasmicUtils.storage) {
        window.MhasmicUtils.storage.set(this.storageKey, this.items);
      } else {
        localStorage.setItem('mhasmic_' + this.storageKey, JSON.stringify(this.items));
      }
    } catch (e) {}
  }

  /* ─────────────────────────────────────────
     OPEN / CLOSE / TOGGLE
  ───────────────────────────────────────── */
  open() {
    if (!this.drawer) return;
    this.previousActiveElement = document.activeElement;
    this.drawer.removeAttribute('inert');
    this.drawer.setAttribute('aria-hidden', 'false');
    this.drawer.classList.add('open');
    if (this.overlay) {
      this.overlay.removeAttribute('inert');
      this.overlay.setAttribute('aria-hidden', 'false');
      this.overlay.classList.add('open');
    }
    document.body.style.overflow = 'hidden';
    this.isOpen = true;

    const firstFocusable = this.drawer.querySelector(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    if (firstFocusable) firstFocusable.focus();
  }

  close() {
    if (!this.drawer) return;

    const focused = document.activeElement;
    if (this.drawer.contains(focused)) {
      focused.blur();
    }

    if (
      this.previousActiveElement &&
      typeof this.previousActiveElement.focus === 'function' &&
      document.body.contains(this.previousActiveElement)
    ) {
      try {
        this.previousActiveElement.focus({ preventScroll: true });
      } catch (err) {
        this.previousActiveElement.focus();
      }
    }

    this.drawer.classList.remove('open');
    this.drawer.setAttribute('aria-hidden', 'true');
    this.drawer.setAttribute('inert', '');
    if (this.overlay) {
      this.overlay.classList.remove('open');
      this.overlay.setAttribute('aria-hidden', 'true');
      this.overlay.setAttribute('inert', '');
    }
    document.body.style.overflow = '';
    this.isOpen = false;
  }

  toggle() {
    this.isOpen ? this.close() : this.open();
  }

  /* ─────────────────────────────────────────
     ADD / REMOVE / UPDATE / CLEAR
  ───────────────────────────────────────── */
  addItem(product) {
    if (!product || !product.id) return;
    this._clearConfirmation();

    const qtyToAdd = Math.max(1, parseInt(product.quantity, 10) || 1);
    const existing = this.items.find(i => i.id === product.id);
    if (existing) {
      existing.quantity += qtyToAdd;
    } else {
      this.items.push({
        id: product.id,
        name: product.name || 'Artisan Edition',
        edition: product.edition || '',
        price: Number(product.price) || 0,
        quantity: qtyToAdd,
        image: product.image || null
      });
    }
    this._save();
    this.render();
    this._showToast(product.name || 'Edition');
    this.open();
  }

  removeItem(id) {
    this.items = this.items.filter(i => i.id !== id);
    this._save();
    this.render();
  }

  updateQty(id, qty) {
    const item = this.items.find(i => i.id === id);
    if (!item) return;
    if (qty < 1) {
      this.removeItem(id);
      return;
    }
    item.quantity = qty;
    this._save();
    this.render();
  }

  clear() {
    this.items = [];
    this._save();
    this.render();
  }

  showConfirmation(referenceId, piecesSummary, subtotal) {
    const body = this.drawer ? this.drawer.querySelector('.cart-drawer__body') : null;
    if (!body) return;
    this._clearConfirmation();

    const panel = document.createElement('div');
    panel.className = 'cart-confirmation';
    panel.innerHTML = [
      '<span class="cart-confirmation__eyebrow">Allocation Logged</span>',
      '<h3 class="cart-confirmation__title">Private Consultation Reserved</h3>',
      `<p class="cart-confirmation__ref">Reference: <strong>${this._escHtml(referenceId)}</strong></p>`,
      `<p class="cart-confirmation__desc">${this._escHtml(piecesSummary)} (€ ${Number(subtotal).toLocaleString('en-US')}). Our atelier concierge will reach out within 2 hours to finalize timber selection and white-glove delivery.</p>`
    ].join('');
    body.prepend(panel);
  }

  _clearConfirmation() {
    if (!this.drawer) return;
    const existing = this.drawer.querySelector('.cart-confirmation');
    if (existing) existing.remove();
  }

  /* ─────────────────────────────────────────
     RENDER ITEMS
  ───────────────────────────────────────── */
  renderItems() {
    const container = this.drawer ? this.drawer.querySelector('.cart-items, .cart-drawer__items, #cart-items') : null;
    const emptyMsg = this.drawer ? this.drawer.querySelector('.cart-empty, #cart-empty, .cart-drawer__empty') : null;
    if (!container) return;

    if (!this.items.length) {
      container.innerHTML = '';
      if (emptyMsg) {
        emptyMsg.style.display = 'flex';
      } else {
        container.innerHTML = [
          '<div class="cart-empty" style="text-align: center; padding: 60px 20px;">',
          '  <p class="cart-empty__title">Your selection is empty.</p>',
          '  <p class="cart-empty__sub">Explore the collection to reserve your edition.</p>',
          '</div>'
        ].join('');
      }
      return;
    }

    if (emptyMsg) emptyMsg.style.display = 'none';

    const self = this;
    container.innerHTML = this.items.map(function (item) {
      const lineTotal = (Number(item.price) || 0) * (item.quantity || 1);
      const formattedPrice = '€ ' + lineTotal.toLocaleString('en-US', { minimumFractionDigits: 0 });
      const imgHtml = item.image
        ? '<img src="' + self._escHtml(item.image) + '" alt="' + self._escHtml(item.name) + '" class="cart-item__img">'
        : '<div class="cart-item__img cart-item__img--placeholder">Piece</div>';

      return [
        '<li class="cart-item" data-id="' + self._escHtml(item.id) + '">',
        '  <div class="cart-item__visual">' + imgHtml + '</div>',
        '  <div class="cart-item__details">',
        '    <p class="cart-item__name">' + self._escHtml(item.name) + '</p>',
        item.edition
          ? '    <span class="cart-item__badge">' + self._escHtml(item.edition) + '</span>'
          : '',
        '    <p class="cart-item__price">' + formattedPrice + '</p>',
        '  </div>',
        '  <div class="cart-item__controls">',
        '    <button type="button" class="cart-qty-btn cart-qty-minus" data-id="' + self._escHtml(item.id) + '" aria-label="Decrease quantity">−</button>',
        '    <span class="cart-qty-value">' + item.quantity + '</span>',
        '    <button type="button" class="cart-qty-btn cart-qty-plus" data-id="' + self._escHtml(item.id) + '" aria-label="Increase quantity">+</button>',
        '    <button type="button" class="cart-remove" data-id="' + self._escHtml(item.id) + '" aria-label="Remove item">✕</button>',
        '  </div>',
        '</li>'
      ].join('');
    }).join('');

    container.querySelectorAll('.cart-qty-minus').forEach(btn => {
      btn.addEventListener('click', function () {
        const id = this.dataset.id;
        const item = self.items.find(i => i.id === id);
        if (item) self.updateQty(id, item.quantity - 1);
      });
    });

    container.querySelectorAll('.cart-qty-plus').forEach(btn => {
      btn.addEventListener('click', function () {
        const id = this.dataset.id;
        const item = self.items.find(i => i.id === id);
        if (item) self.updateQty(id, item.quantity + 1);
      });
    });

    container.querySelectorAll('.cart-remove').forEach(btn => {
      btn.addEventListener('click', function () {
        self.removeItem(this.dataset.id);
      });
    });
  }

  /* ─────────────────────────────────────────
     RENDER SUMMARY
  ───────────────────────────────────────── */
  renderSummary() {
    const footer = this.drawer ? this.drawer.querySelector('.cart-footer, .cart-drawer__footer') : null;
    const totalEl = this.drawer ? this.drawer.querySelector('#cart-total') : null;

    const subtotal = this.items.reduce((sum, i) => sum + (Number(i.price) || 0) * (i.quantity || 1), 0);
    const formattedSubtotal = this.items.length
      ? '€ ' + subtotal.toLocaleString('en-US', { minimumFractionDigits: 0 })
      : '—';

    if (totalEl) {
      totalEl.textContent = formattedSubtotal;
    }

    if (!footer) return;

    const checkoutBtn = footer.querySelector('.cart-drawer__checkout, .cart-checkout');
    if (checkoutBtn) {
      checkoutBtn.disabled = !this.items.length;
      checkoutBtn.style.opacity = this.items.length ? '1' : '0.45';
      checkoutBtn.style.cursor = this.items.length ? 'pointer' : 'not-allowed';
      checkoutBtn.setAttribute('aria-disabled', this.items.length ? 'false' : 'true');
    }
  }

  /* ─────────────────────────────────────────
     MASTER RENDER
  ───────────────────────────────────────── */
  render() {
    this.renderItems();
    this.renderSummary();
    this._updateCartCount();
  }

  /* ─────────────────────────────────────────
     TOAST NOTIFICATION
  ───────────────────────────────────────── */
  _showToast(messageText, prefix = 'Added') {
    if (this._toastTimeout) clearTimeout(this._toastTimeout);
    let toast = document.getElementById('cart-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'cart-toast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      toast.style.cssText = [
        'position:fixed',
        'top:24px',
        'right:24px',
        'max-width:calc(100vw - 32px)',
        'z-index:10001',
        'background:var(--espresso,#2C2118)',
        'color:var(--ivory,#FAF8F4)',
        'padding:14px 22px',
        'font-family:var(--font-body,Montserrat,sans-serif)',
        'font-size:12px',
        'letter-spacing:1.4px',
        'text-transform:uppercase',
        'border-left:3px solid var(--amber,#D97532)',
        'box-shadow:0 12px 32px rgba(0,0,0,0.28)',
        'opacity:0',
        'transform:translateX(20px)',
        'transition:opacity 300ms ease, transform 300ms ease',
        'pointer-events:none'
      ].join(';');
      document.body.appendChild(toast);
    }

    toast.textContent = prefix ? `✓ ${prefix} — ${messageText}` : messageText;
    requestAnimationFrame(() => {
      toast.style.opacity = '1';
      toast.style.transform = 'translateX(0)';
    });

    this._toastTimeout = setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(20px)';
    }, 3000);
  }

  /* ─────────────────────────────────────────
     CART COUNT BADGE
  ───────────────────────────────────────── */
  _updateCartCount() {
    const total = this.items.reduce((sum, i) => sum + (i.quantity || 1), 0);
    document.querySelectorAll('.nav__cart-count, .nav-cart-count, .cart-count').forEach(el => {
      el.textContent = total;
      el.setAttribute('data-count', String(total));
      el.style.opacity = total > 0 ? '1' : '0';
    });
  }

  _escHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /* ─────────────────────────────────────────
     INIT — Wire drawer internals & sync storage
  ───────────────────────────────────────── */
  init() {
    const self = this;

    if (this.drawer) {
      this.drawer.setAttribute('aria-hidden', 'true');
      this.drawer.setAttribute('inert', '');
    }
    if (this.overlay) {
      this.overlay.setAttribute('aria-hidden', 'true');
      this.overlay.setAttribute('inert', '');
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && self.isOpen) {
        self.close();
      }
    });

    // Keep cart synchronized across browser tabs
    window.addEventListener('storage', function (e) {
      if (e.key === 'mhasmic_' + self.storageKey) {
        self.items = self._load();
        self.render();
      }
    });

    this.render();
  }
}

document.addEventListener('DOMContentLoaded', function () {
  window.mhasimicCart = new MhasimicCart();
  window.mhasimicCart.init();
});
