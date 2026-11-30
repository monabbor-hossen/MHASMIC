/**
 * mhasmic — Cart Drawer
 * Luxury slide-out cart experience
 */

class MhasimicCart {
  constructor() {
    this.items = [];
    this.isOpen = false;
    this.drawer = document.getElementById('cart-drawer');
    this.overlay = document.getElementById('cart-overlay');
    this.previousActiveElement = null;
    this._toastTimeout = null;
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
    // Focus trap: move focus into drawer
    const firstFocusable = this.drawer.querySelector('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
    if (firstFocusable) firstFocusable.focus();
  }

  close() {
    if (!this.drawer) return;

    // Synchronously blur first so focus always leaves before aria-hidden="true" is set
    const focused = document.activeElement;
    if (this.drawer.contains(focused)) {
      focused.blur();
    }

    // Restore focus to the trigger element
    if (
      this.previousActiveElement &&
      typeof this.previousActiveElement.focus === 'function' &&
      document.body.contains(this.previousActiveElement)
    ) {
      this.previousActiveElement.focus();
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
     ADD ITEM
     product: { id, name, edition, price, quantity, image? }
  ───────────────────────────────────────── */
  addItem(product) {
    const existing = this.items.find(function (i) { return i.id === product.id; });
    if (existing) {
      existing.quantity += (product.quantity || 1);
    } else {
      this.items.push({
        id: product.id,
        name: product.name || 'Artisan Edition',
        edition: product.edition || '',
        price: product.price || 0,
        quantity: product.quantity || 1,
        image: product.image || null,
      });
    }
    this.render();
    this._showToast(product.name || 'Edition');
    this.open();
  }

  /* ─────────────────────────────────────────
     REMOVE / UPDATE QTY
  ───────────────────────────────────────── */
  removeItem(id) {
    this.items = this.items.filter(function (i) { return i.id !== id; });
    this.render();
  }

  updateQty(id, qty) {
    const item = this.items.find(function (i) { return i.id === id; });
    if (!item) return;
    if (qty < 1) {
      this.removeItem(id);
      return;
    }
    item.quantity = qty;
    this.render();
  }

  /* ─────────────────────────────────────────
     RENDER ITEMS
  ───────────────────────────────────────── */
  renderItems() {
    const container = this.drawer ? this.drawer.querySelector('.cart-items, .cart-drawer__items, #cart-items') : null;
    const emptyMsg = this.drawer ? this.drawer.querySelector('.cart-empty, #cart-empty, .cart-drawer__empty') : null;
    if (!container) return;

    if (!this.items.length) {
      if (emptyMsg) emptyMsg.style.display = 'block';
      container.innerHTML = [
        '<div class="cart-empty" style="text-align: center; padding: 60px 20px;">',
        '  <p style="font-family: var(--font-heading); font-size: 20px; color: var(--espresso); margin-bottom: 8px;">Your selection is empty.</p>',
        '  <p class="cart-empty__sub" style="font-family: var(--font-body); font-size: 13px; color: var(--caramel);">Explore the collection to reserve your edition.</p>',
        '</div>',
      ].join('');
      return;
    }

    if (emptyMsg) emptyMsg.style.display = 'none';

    const self = this;
    container.innerHTML = this.items.map(function (item) {
      const formattedPrice = '€ ' + Number(item.price).toLocaleString('en-US', { minimumFractionDigits: 0 });
      const imgHtml = item.image
        ? '<img src="' + item.image + '" alt="' + self._escHtml(item.name) + '" class="cart-item__img">'
        : '<div class="cart-item__img cart-item__img--placeholder" style="width: 50px; height: 60px; background: rgba(194, 155, 122, 0.2); border: 1px solid var(--caramel); display: flex; align-items: center; justify-content: center; font-size: 9px; color: var(--espresso); text-transform: uppercase;">Piece</div>';

      return [
        '<div class="cart-item" data-id="' + self._escHtml(item.id) + '" style="display: flex; gap: 16px; padding: 20px 0; border-bottom: 1px solid rgba(194, 155, 122, 0.25); align-items: center;">',
        '  <div class="cart-item__visual">' + imgHtml + '</div>',
        '  <div class="cart-item__details" style="flex: 1; min-width: 0;">',
        '    <p class="cart-item__name" style="font-family: var(--font-heading); font-size: 17px; color: var(--espresso); margin: 0 0 4px;">' + self._escHtml(item.name) + '</p>',
        item.edition
          ? '    <span class="cart-item__badge" style="display: inline-block; font-size: 10px; letter-spacing: 1px; color: var(--amber); text-transform: uppercase; margin-bottom: 4px;">' + self._escHtml(item.edition) + '</span>'
          : '',
        '    <p class="cart-item__price" style="font-family: var(--font-body); font-size: 14px; color: var(--caramel); font-weight: 500; margin: 0;">' + formattedPrice + '</p>',
        '  </div>',
        '  <div class="cart-item__controls" style="display: flex; align-items: center; gap: 8px;">',
        '    <button class="cart-qty-btn cart-qty-minus" data-id="' + self._escHtml(item.id) + '" aria-label="Decrease quantity" style="width: 24px; height: 24px; border: 1px solid var(--caramel); background: none; cursor: pointer; color: var(--espresso);">−</button>',
        '    <span class="cart-qty-value" style="font-size: 13px; min-width: 16px; text-align: center;">' + item.quantity + '</span>',
        '    <button class="cart-qty-btn cart-qty-plus" data-id="' + self._escHtml(item.id) + '" aria-label="Increase quantity" style="width: 24px; height: 24px; border: 1px solid var(--caramel); background: none; cursor: pointer; color: var(--espresso);">+</button>',
        '    <button class="cart-remove" data-id="' + self._escHtml(item.id) + '" aria-label="Remove item" style="background: none; border: none; color: #9E8E87; cursor: pointer; margin-left: 8px;">✕</button>',
        '  </div>',
        '</div>',
      ].join('');
    }).join('');

    // Bind qty / remove buttons
    const self2 = this;
    container.querySelectorAll('.cart-qty-minus').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const id = this.dataset.id;
        const item = self2.items.find(function (i) { return i.id === id; });
        if (item) self2.updateQty(id, item.quantity - 1);
      });
    });
    container.querySelectorAll('.cart-qty-plus').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const id = this.dataset.id;
        const item = self2.items.find(function (i) { return i.id === id; });
        if (item) self2.updateQty(id, item.quantity + 1);
      });
    });
    container.querySelectorAll('.cart-remove').forEach(function (btn) {
      btn.addEventListener('click', function () {
        self2.removeItem(this.dataset.id);
      });
    });
  }

  /* ─────────────────────────────────────────
     RENDER SUMMARY
  ───────────────────────────────────────── */
  renderSummary() {
    const footer = this.drawer ? this.drawer.querySelector('.cart-footer, .cart-drawer__footer') : null;
    const totalEl = this.drawer ? this.drawer.querySelector('#cart-total') : null;

    const subtotal = this.items.reduce(function (sum, i) {
      return sum + i.price * i.quantity;
    }, 0);
    const formattedSubtotal = '€ ' + subtotal.toLocaleString('en-US', { minimumFractionDigits: 0 });

    if (totalEl) {
      totalEl.textContent = formattedSubtotal;
    }

    if (!footer) return;

    // If totalEl exists in existing markup, just update total and toggle checkout button
    const checkoutBtn = footer.querySelector('.cart-drawer__checkout, .cart-checkout');
    if (checkoutBtn) {
      checkoutBtn.disabled = !this.items.length;
      checkoutBtn.style.opacity = this.items.length ? '1' : '0.4';
      checkoutBtn.style.cursor = this.items.length ? 'pointer' : 'not-allowed';
      return;
    }

    footer.innerHTML = [
      '<div class="cart-subtotal" style="display: flex; justify-content: space-between; font-family: var(--font-heading); font-size: 20px; color: var(--espresso); margin-bottom: 20px;">',
      '  <span class="cart-subtotal__label">Total Allocation</span>',
      '  <span class="cart-subtotal__value">' + formattedSubtotal + '</span>',
      '</div>',
      '<button class="btn-primary cart-checkout cart-drawer__checkout" style="width:100%; padding: 18px; font-size: 12px; letter-spacing: 2px;" ' + (this.items.length ? '' : 'disabled') + '>',
      '  Secure Your Piece',
      '</button>',
      '<p class="cart-delivery-note" style="text-align: center; font-size: 11px; color: var(--caramel); margin-top: 12px; letter-spacing: 1px;">Free white-glove worldwide delivery on all editions.</p>',
    ].join('');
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
  _showToast(productName) {
    // Clear existing
    if (this._toastTimeout) clearTimeout(this._toastTimeout);
    let toast = document.getElementById('cart-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'cart-toast';
      toast.style.cssText = [
        'position:fixed',
        'top:24px',
        'right:24px',
        'max-width:calc(100vw - 32px)',
        'z-index:10001',
        'background:var(--espresso,#3A2E2A)',
        'color:var(--ivory,#FBF9F6)',
        'padding:14px 24px',
        'font-family:var(--font-body,Montserrat,sans-serif)',
        'font-size:12px',
        'letter-spacing:1.5px',
        'text-transform:uppercase',
        'border-left:3px solid var(--amber,#D97532)',
        'opacity:0',
        'transform:translateX(20px)',
        'transition:opacity 300ms ease, transform 300ms ease',
        'pointer-events:none',
      ].join(';');
      document.body.appendChild(toast);
    }

    toast.textContent = '✓ Added — ' + productName;
    requestAnimationFrame(function () {
      toast.style.opacity = '1';
      toast.style.transform = 'translateX(0)';
    });

    this._toastTimeout = setTimeout(function () {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(20px)';
    }, 3000);
  }

  /* ─────────────────────────────────────────
     CART COUNT BADGE
  ───────────────────────────────────────── */
  _updateCartCount() {
    const countEl = document.querySelector('.cart-count, .nav-cart-count');
    if (!countEl) return;
    const total = this.items.reduce(function (sum, i) { return sum + i.quantity; }, 0);
    countEl.textContent = total;
    countEl.style.display = total > 0 ? '' : 'none';
  }

  /* ─────────────────────────────────────────
     ESCAPE HTML
  ───────────────────────────────────────── */
  _escHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /* ─────────────────────────────────────────
     INIT — Wire up event listeners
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

    // Dismiss on Escape
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && self.isOpen) {
        self.close();
      }
    });

    // Build drawer structure only if not present in static HTML
    if (this.drawer && !this.drawer.querySelector('.cart-items, .cart-drawer__items, #cart-items')) {
      this.drawer.innerHTML = [
        '<div class="cart-header cart-drawer__header">',
        '  <h2 class="cart-title cart-drawer__title">Your Selection</h2>',
        '  <button class="cart-close cart-drawer__close" aria-label="Close cart">✕</button>',
        '</div>',
        '<div class="cart-items cart-drawer__items"></div>',
        '<div class="cart-footer cart-drawer__footer"></div>',
      ].join('');
    }

    // Close button
    const closeBtn = this.drawer ? this.drawer.querySelector('.cart-close, .cart-drawer__close') : null;
    if (closeBtn) closeBtn.addEventListener('click', function () { self.close(); });

    // Overlay click
    if (this.overlay) this.overlay.addEventListener('click', function () { self.close(); });

    // Cart icon in nav
    document.querySelectorAll('.nav-cart, [data-cart-toggle]').forEach(function (el) {
      el.addEventListener('click', function (e) {
        e.preventDefault();
        self.toggle();
      });
    });

    // "Acquire Edition" / .btn-acquire buttons
    document.querySelectorAll('.btn-acquire, [data-acquire], .featured-card__cta').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        // Try to read product data from DOM attributes
        const productData = {
          id: this.dataset.productId || ('product-' + Date.now()),
          name: this.dataset.productName || 'Artisan Edition',
          edition: this.dataset.productEdition || '',
          price: parseFloat(this.dataset.productPrice) || 0,
          quantity: 1,
          image: this.dataset.productImage || null,
        };
        self.addItem(productData);
      });
    });

    // Initial render
    this.render();
  }
}

document.addEventListener('DOMContentLoaded', function () {
  window.mhasimicCart = new MhasimicCart();
  window.mhasimicCart.init();
});
