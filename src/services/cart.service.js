/**
 * mhasmic — Cart Drawer
 * Persistent luxury slide-out selection drawer
 */

const MHASMIC_PROMOS = {
  MHASMIC10: { code: 'MHASMIC10', type: 'pct', rate: 0.10, minSubtotal: 0, label: '10% off', active: true },
  EID10: { code: 'EID10', type: 'pct', rate: 0.10, minSubtotal: 0, label: '10% off', active: true },
  WELCOME5: { code: 'WELCOME5', type: 'pct', rate: 0.05, minSubtotal: 0, label: '5% off', active: true }
};

function getMhasmicPromos() {
  const merged = {};
  Object.keys(MHASMIC_PROMOS).forEach(k => { merged[k] = { ...MHASMIC_PROMOS[k] }; });
  try {
    const raw = localStorage.getItem('mhasmic_promo_overrides');
    if (raw) {
      const ov = JSON.parse(raw);
      if (ov && typeof ov === 'object') {
        Object.keys(ov).forEach(code => {
          const key = code.toUpperCase();
          const item = ov[code];
          if (!item) return;
          if (item.deleted) {
            delete merged[key];
            return;
          }
          const isFlat = item.type === 'flat';
          const rateVal = Number(item.rate) || 0;
          merged[key] = {
            code: key,
            type: isFlat ? 'flat' : 'pct',
            rate: rateVal,
            minSubtotal: Math.max(0, Number(item.minSubtotal) || 0),
            label: item.label || (isFlat ? `৳ ${rateVal.toLocaleString('en-US')} off` : `${Math.round(rateVal * 100)}% off`),
            active: item.active !== false
          };
        });
      }
    }
  } catch (e) {}
  return merged;
}

class MhasimicCart {
  constructor() {
    this.storageKey = 'cart';
    this.promoKey = 'mhasmic_promo';
    this.items = this._load();
    this.promoCode = this._loadPromo();
    this.isOpen = false;
    this.drawer = document.getElementById('cart-drawer');
    this.overlay = document.getElementById('cart-overlay');
    this.previousActiveElement = null;
    this._toastTimeout = null;
  }

  _loadPromo() {
    try {
      const promos = getMhasmicPromos();
      const saved = (localStorage.getItem(this.promoKey) || '').trim().toUpperCase();
      return promos[saved] && promos[saved].active !== false ? saved : '';
    } catch (e) {
      return '';
    }
  }

  _savePromo() {
    try {
      if (this.promoCode) localStorage.setItem(this.promoKey, this.promoCode);
      else localStorage.removeItem(this.promoKey);
    } catch (e) {}
  }

  getTotals() {
    const promos = getMhasmicPromos();
    const qty = this.items.reduce((sum, i) => sum + (Number(i.quantity) || 1), 0);
    const subtotal = this.items.reduce((sum, i) => sum + (Number(i.price) || 0) * (Number(i.quantity) || 1), 0);
    const candidate = this.promoCode ? promos[this.promoCode] : null;
    const eligible = candidate && candidate.active !== false && subtotal >= (candidate.minSubtotal || 0);
    const promo = eligible ? candidate : null;
    let discount = 0;
    if (promo) {
      discount = promo.type === 'flat' ? Math.min(subtotal, Math.round(promo.rate)) : Math.round(subtotal * promo.rate);
    }
    const total = Math.max(0, subtotal - discount);
    return { qty, subtotal, discount, total, promo };
  }

  applyPromo(code) {
    const promos = getMhasmicPromos();
    const clean = String(code || '').trim().toUpperCase();
    const promo = clean ? promos[clean] : null;
    if (!promo || promo.active === false) {
      return { ok: false, message: 'Code not active or recognized. Try MHASMIC10, EID10, or WELCOME5.' };
    }
    const subtotal = this.items.reduce((sum, i) => sum + (Number(i.price) || 0) * (Number(i.quantity) || 1), 0);
    if (promo.minSubtotal > 0 && subtotal < promo.minSubtotal) {
      return { ok: false, message: `Minimum bag subtotal of ৳ ${promo.minSubtotal.toLocaleString('en-US')} required for ${clean}.` };
    }
    this.promoCode = clean;
    this._savePromo();
    this.render();
    return { ok: true, message: `Promo ${clean} applied (${promo.label}).` };
  }

  clearPromo() {
    this.promoCode = '';
    this._savePromo();
    this.render();
  }

  /* ─────────────────────────────────────────
     PERSISTENCE
  ───────────────────────────────────────── */
  _load() {
    try {
      let parsed = [];
      if (window.MhasmicUtils && window.MhasmicUtils.storage) {
        const saved = window.MhasmicUtils.storage.get(this.storageKey, []);
        parsed = Array.isArray(saved) ? saved : [];
      } else {
        const raw = localStorage.getItem('mhasmic_' + this.storageKey);
        const rawParsed = raw ? JSON.parse(raw) : [];
        parsed = Array.isArray(rawParsed) ? rawParsed : [];
      }
      // Migrate legacy EUR prices (< 5000) to current BDT catalog pricing if cached
      if (window.MHASMIC_CATALOG && window.MHASMIC_CATALOG.getById) {
        parsed = parsed.map(item => {
          if (item && Number(item.price) < 5000) {
            const cat = window.MHASMIC_CATALOG.getById(item.id);
            if (cat && cat.price) {
              return { ...item, price: cat.price };
            }
          }
          return item;
        });
      }
      return parsed;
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
     INVENTORY & LINE-KEY HELPERS
  ───────────────────────────────────────── */
  _makeLineKey(id, wood) {
    const cleanId = String(id || '').trim();
    const cleanWood = String(wood || '').trim();
    return cleanWood ? `${cleanId}::${cleanWood}` : cleanId;
  }

  _getKey(item) {
    return (item && item.lineKey) ? item.lineKey : this._makeLineKey(item ? item.id : '', item ? item.wood : '');
  }

  _getMaxStock(productId) {
    const catalog = window.MHASMIC_CATALOG;
    const entry = catalog && catalog.getById ? catalog.getById(productId) : null;
    if (!entry) return null;
    if (entry.status === 'closed') return 0;
    return typeof entry.remaining === 'number' ? Math.max(0, entry.remaining) : null;
  }

  _getTotalQtyForProduct(productId, excludeKey = null) {
    return this.items.reduce((sum, item) => {
      if (item.id !== productId) return sum;
      if (excludeKey && this._getKey(item) === excludeKey) return sum;
      return sum + (Number(item.quantity) || 1);
    }, 0);
  }

  /* ─────────────────────────────────────────
     ADD / REMOVE / UPDATE / CLEAR
  ───────────────────────────────────────── */
  addItem(product) {
    if (!product || !product.id) return;
    this._clearConfirmation();

    const qtyRequested = Math.max(1, parseInt(product.quantity, 10) || 1);
    const catalog = window.MHASMIC_CATALOG;
    const catEntry = catalog && catalog.getById ? catalog.getById(product.id) : null;
    const wood = (product.wood || (catEntry && catEntry.wood) || '').trim();
    const lineKey = this._makeLineKey(product.id, wood);
    const maxStock = this._getMaxStock(product.id);
    const currentProductQty = this._getTotalQtyForProduct(product.id);

    if (maxStock === 0) {
      this._showToast('This edition is currently sold out', 'Sold Out');
      return;
    }

    let qtyToAdd = qtyRequested;
    if (maxStock !== null) {
      const availableLeft = Math.max(0, maxStock - currentProductQty);
      if (availableLeft <= 0) {
        this._showToast(`Only ${maxStock} left in this numbered batch`, 'Edition Limit');
        return;
      }
      qtyToAdd = Math.min(qtyRequested, availableLeft);
    }

    const existing = this.items.find(i => this._getKey(i) === lineKey || (i.id === product.id && !i.wood && !wood));
    if (existing) {
      existing.quantity += qtyToAdd;
      existing.lineKey = lineKey;
      if (wood) existing.wood = wood;
    } else {
      this.items.push({
        id: product.id,
        lineKey,
        name: product.name || (catEntry && catEntry.name) || 'Artisan Edition',
        edition: product.edition || (catEntry && catEntry.edition) || '',
        wood,
        price: Number(product.price) || (catEntry && catEntry.price) || 0,
        quantity: qtyToAdd,
        image: product.image || null
      });
    }
    this._save();
    this.render();
    this._showToast(wood ? `${product.name || 'Edition'} · ${wood}` : (product.name || 'Edition'));
    if (!document.getElementById('cart-page-items')) {
      this.open();
    }
  }

  removeItem(keyOrId) {
    this.items = this.items.filter(i => this._getKey(i) !== keyOrId && i.id !== keyOrId);
    this._save();
    this.render();
  }

  updateQty(keyOrId, qty) {
    const item = this.items.find(i => this._getKey(i) === keyOrId || i.id === keyOrId);
    if (!item) return;
    if (qty < 1) {
      this.removeItem(keyOrId);
      return;
    }
    const maxStock = this._getMaxStock(item.id);
    if (maxStock !== null) {
      const otherQty = this._getTotalQtyForProduct(item.id, this._getKey(item));
      const allowed = Math.max(1, maxStock - otherQty);
      if (qty > allowed) {
        this._showToast(`Only ${maxStock} left in this numbered batch`, 'Edition Limit');
        item.quantity = allowed;
        this._save();
        this.render();
        return;
      }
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
      '<span class="cart-confirmation__eyebrow">Request Saved</span>',
      '<h3 class="cart-confirmation__title">Reservation Received</h3>',
      `<p class="cart-confirmation__ref">Reference: <strong>${this._escHtml(referenceId)}</strong></p>`,
      `<p class="cart-confirmation__desc">${this._escHtml(piecesSummary)} (৳ ${Number(subtotal).toLocaleString('en-US')}). We will email you within 2 hours to confirm wood finish and free delivery.</p>`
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
      const lineKey = self._getKey(item);
      const lineTotal = (Number(item.price) || 0) * (item.quantity || 1);
      const formattedPrice = '৳ ' + lineTotal.toLocaleString('en-US', { minimumFractionDigits: 0 });
      const thumbSvg = self._getLampThumbSvg ? self._getLampThumbSvg(item.id) : '';
      const imgHtml = item.image
        ? '<img src="' + self._escHtml(item.image) + '" alt="' + self._escHtml(item.name) + '" class="cart-item__img">'
        : (thumbSvg || '<div class="cart-item__img cart-item__img--placeholder">Lamp</div>');
      const maxStock = self._getMaxStock(item.id);
      const totalForProd = self._getTotalQtyForProduct(item.id);
      const atMax = maxStock !== null && totalForProd >= maxStock;

      return [
        '<li class="cart-item" data-key="' + self._escHtml(lineKey) + '">',
        '  <div class="cart-item__visual">' + imgHtml + '</div>',
        '  <div class="cart-item__details">',
        '    <div class="cart-item__top">',
        '      <p class="cart-item__name">' + self._escHtml(item.name) + '</p>',
        '      <button type="button" class="cart-remove" data-key="' + self._escHtml(lineKey) + '" aria-label="Remove item">✕</button>',
        '    </div>',
        item.edition
          ? '    <span class="cart-item__badge">' + self._escHtml(item.edition) + '</span>'
          : '',
        item.wood
          ? '    <span class="cart-item__wood">' + self._escHtml(item.wood) + '</span>'
          : '',
        '    <div class="cart-item__bottom">',
        '      <div class="cart-item__controls cart-item__stepper">',
        '        <button type="button" class="cart-qty-btn cart-qty-minus" data-key="' + self._escHtml(lineKey) + '" aria-label="Decrease quantity">−</button>',
        '        <span class="cart-qty-value">' + item.quantity + '</span>',
        '        <button type="button" class="cart-qty-btn cart-qty-plus" data-key="' + self._escHtml(lineKey) + '" aria-label="Increase quantity"' + (atMax ? ' disabled title="Maximum edition stock reached"' : '') + '>+</button>',
        '      </div>',
        '      <p class="cart-item__price">' + formattedPrice + '</p>',
        '    </div>',
        '  </div>',
        '</li>'
      ].join('');
    }).join('');

    container.querySelectorAll('.cart-qty-minus').forEach(btn => {
      btn.addEventListener('click', function () {
        const key = this.dataset.key;
        const item = self.items.find(i => self._getKey(i) === key);
        if (item) self.updateQty(key, item.quantity - 1);
      });
    });

    container.querySelectorAll('.cart-qty-plus').forEach(btn => {
      btn.addEventListener('click', function () {
        const key = this.dataset.key;
        const item = self.items.find(i => self._getKey(i) === key);
        if (item) self.updateQty(key, item.quantity + 1);
      });
    });

    container.querySelectorAll('.cart-remove').forEach(btn => {
      btn.addEventListener('click', function () {
        self.removeItem(this.dataset.key);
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
      ? '৳ ' + subtotal.toLocaleString('en-US', { minimumFractionDigits: 0 })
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
    this.renderBagPage();
  }

  _getLampThumbSvg(id) {
    const key = String(id || '').toLowerCase();
    if (key.includes('vela')) {
      return '<svg width="56" height="72" viewBox="0 0 200 280" fill="none" aria-hidden="true"><circle cx="100" cy="115" r="70" fill="#D97532" opacity="0.35"/><path d="M25 110 C50 60, 150 60, 175 110 C145 118, 55 118, 25 110 Z" fill="#FDFBF7" stroke="#C29B7A" stroke-width="2"/><path d="M95 115 L93 215 L107 215 L105 115 Z" fill="#604938"/><ellipse cx="100" cy="220" rx="46" ry="14" fill="#4B3A2C"/></svg>';
    }
    if (key.includes('luma')) {
      return '<svg width="56" height="72" viewBox="0 0 200 280" fill="none" aria-hidden="true"><circle cx="100" cy="105" r="70" fill="#D97532" opacity="0.38"/><path d="M45 130 C48 95, 75 45, 100 45 C125 45, 152 95, 155 130 C135 138, 65 138, 45 130 Z" fill="#FDFBF7" stroke="#C29B7A" stroke-width="2"/><path d="M96 132 L94 220 L106 220 L104 132 Z" fill="#806248"/><ellipse cx="100" cy="225" rx="44" ry="12" fill="#5E4734"/></svg>';
    }
    if (key.includes('solum')) {
      return '<svg width="56" height="72" viewBox="0 0 200 280" fill="none" aria-hidden="true"><path d="M35 125 C35 65, 165 65, 165 125 Z" fill="#F4F0EA" stroke="#A99B94" stroke-width="2"/><path d="M96 125 L94 220 L106 220 L104 125 Z" fill="#2E2421"/><ellipse cx="100" cy="225" rx="44" ry="12" fill="#1E1715"/></svg>';
    }
    return '<svg width="56" height="72" viewBox="0 0 200 280" fill="none" aria-hidden="true"><circle cx="100" cy="110" r="65" fill="#D97532" opacity="0.4"/><path d="M40 120 C45 60, 80 40, 100 40 C120 40, 155 60, 160 120 C140 135, 60 135, 40 120 Z" fill="#FDFBF7" stroke="#C29B7A" stroke-width="2"/><path d="M96 125 L94 220 L106 220 L104 125 Z" fill="#4A3728"/><ellipse cx="100" cy="225" rx="42" ry="12" fill="#3A2E2A"/></svg>';
  }

  renderBagPage() {
    const itemsEl = document.getElementById('cart-page-items');
    if (!itemsEl) return;

    const emptyEl = document.getElementById('cart-page-empty');
    const wrapEl = document.getElementById('cart-page-list-wrap');
    const countEl = document.getElementById('cart-page-count');
    const qtyEl = document.getElementById('cart-summary-qty');
    const subEl = document.getElementById('cart-page-subtotal');
    const discRow = document.getElementById('cart-page-discount-row');
    const discEl = document.getElementById('cart-page-discount');
    const promoTagEl = document.getElementById('cart-page-promo-tag');
    const totalEl = document.getElementById('cart-page-total');
    const checkoutBtn = document.getElementById('cart-page-checkout-btn');
    const recGrid = document.getElementById('cart-page-recommendations');

    const { qty, subtotal, discount, total, promo } = this.getTotals();
    if (countEl) countEl.textContent = `(${qty})`;
    if (qtyEl) qtyEl.textContent = String(qty);
    if (subEl) subEl.textContent = '৳ ' + subtotal.toLocaleString('en-US');
    if (totalEl) totalEl.textContent = '৳ ' + total.toLocaleString('en-US');

    if (discRow) {
      const showDisc = Boolean(promo && discount > 0);
      discRow.hidden = !showDisc;
      if (showDisc) {
        if (promoTagEl) promoTagEl.textContent = promo.code;
        if (discEl) discEl.textContent = '- ৳ ' + discount.toLocaleString('en-US');
      }
    }

    if (checkoutBtn) {
      checkoutBtn.classList.toggle('is-disabled', !this.items.length);
      checkoutBtn.setAttribute('aria-disabled', this.items.length ? 'false' : 'true');
    }

    if (!this.items.length) {
      if (emptyEl) emptyEl.hidden = false;
      if (wrapEl) wrapEl.hidden = true;
      itemsEl.innerHTML = '';
    } else {
      if (emptyEl) emptyEl.hidden = true;
      if (wrapEl) wrapEl.hidden = false;

      const catalog = window.MHASMIC_CATALOG;
      itemsEl.innerHTML = this.items.map(item => {
        const lineKey = this._getKey(item);
        const info = catalog && catalog.getById ? catalog.getById(item.id) : null;
        const unitPrice = Number(item.price) || (info ? info.price : 0);
        const lineTotal = unitPrice * (Number(item.quantity) || 1);
        const woodMeta = item.wood || (info ? info.wood : 'Solid hardwood base & matte shade');
        const badgeText = item.edition || (info ? info.edition : 'Limited Edition');
        const maxStock = this._getMaxStock(item.id);
        const atMax = maxStock !== null && this._getTotalQtyForProduct(item.id) >= maxStock;

        return `
          <li class="cart-bag-item" data-key="${this._escHtml(lineKey)}">
            <div class="cart-bag-item__thumb">${this._getLampThumbSvg(item.id)}</div>
            <div class="cart-bag-item__info">
              <span class="cart-bag-item__badge">${this._escHtml(badgeText)}</span>
              <h3 class="cart-bag-item__name">
                <a href="${(window.MHASMIC_ROUTES ? window.MHASMIC_ROUTES.to('product') : 'product.html')}?id=${encodeURIComponent(item.id)}">${this._escHtml(item.name)}</a>
              </h3>
              <p class="cart-bag-item__meta">${this._escHtml(woodMeta)}</p>
              <span class="cart-bag-item__unit-price">৳ ${unitPrice.toLocaleString('en-US')} each</span>
            </div>
            <div class="cart-bag-item__controls">
              <span class="cart-bag-item__line-total">৳ ${lineTotal.toLocaleString('en-US')}</span>
              <div class="cart-bag-qty-wrap">
                <button type="button" class="cart-bag-qty-btn bag-qty-minus" data-key="${this._escHtml(lineKey)}" aria-label="Decrease quantity">−</button>
                <span class="cart-bag-qty-val">${item.quantity}</span>
                <button type="button" class="cart-bag-qty-btn bag-qty-plus" data-key="${this._escHtml(lineKey)}" aria-label="Increase quantity"${atMax ? ' disabled title="Maximum edition stock reached"' : ''}>+</button>
              </div>
              <button type="button" class="cart-bag-remove" data-key="${this._escHtml(lineKey)}">Remove</button>
            </div>
          </li>
        `;
      }).join('');

      itemsEl.querySelectorAll('.bag-qty-minus').forEach(btn => {
        btn.addEventListener('click', () => {
          const key = btn.dataset.key;
          const item = this.items.find(i => this._getKey(i) === key);
          if (item) this.updateQty(key, item.quantity - 1);
        });
      });
      itemsEl.querySelectorAll('.bag-qty-plus').forEach(btn => {
        btn.addEventListener('click', () => {
          const key = btn.dataset.key;
          const item = this.items.find(i => this._getKey(i) === key);
          if (item) this.updateQty(key, item.quantity + 1);
        });
      });
      itemsEl.querySelectorAll('.cart-bag-remove').forEach(btn => {
        btn.addEventListener('click', () => this.removeItem(btn.dataset.key));
      });
    }

    if (recGrid && !recGrid.dataset.rendered && window.MHASMIC_CATALOG) {
      const inBag = new Set(this.items.map(i => i.id));
      const available = window.MHASMIC_CATALOG.getAvailable ? window.MHASMIC_CATALOG.getAvailable() : [];
      const picks = available.filter(p => !inBag.has(p.id)).slice(0, 3);
      const list = picks.length ? picks : available.slice(0, 3);
      recGrid.innerHTML = list.map(lamp => `
        <article class="cart-rec-card">
          <span class="cart-rec-card__edition">${this._escHtml(lamp.edition)}</span>
          <h3 class="cart-rec-card__name">${this._escHtml(lamp.name)}</h3>
          <p class="cart-rec-card__desc">${this._escHtml(lamp.wood)} · ${this._escHtml(lamp.subtitle)}</p>
          <div class="cart-rec-card__footer">
            <span class="cart-rec-card__price">৳ ${lamp.price.toLocaleString('en-US')}</span>
            <div class="cart-rec-card__btns">
              <a href="${(window.MHASMIC_ROUTES ? window.MHASMIC_ROUTES.to('product') : 'product.html')}?id=${encodeURIComponent(lamp.id)}" class="btn-secondary btn--small">View 3D</a>
              <button type="button" class="btn-primary btn--small btn-acquire"
                data-product-id="${this._escHtml(lamp.id)}"
                data-product-name="${this._escHtml(lamp.name)}"
                data-product-edition="${this._escHtml(lamp.edition)}"
                data-product-price="${lamp.price}">Add Lamp</button>
            </div>
          </div>
        </article>
      `).join('');
      recGrid.dataset.rendered = 'true';
    }
  }

  _bindBagPageControls() {
    if (!document.getElementById('cart-page-items')) return;

    const clearBtn = document.getElementById('cart-page-clear-btn');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => this.clear());
    }

    const promoForm = document.getElementById('cart-promo-form');
    const promoToggle = document.getElementById('cart-promo-toggle');
    const promoBox = document.getElementById('cart-promo-box');
    const promoInput = document.getElementById('cart-promo-input');
    const promoFeedback = document.getElementById('cart-promo-feedback');
    const promoRemove = document.getElementById('cart-promo-remove');

    const setPromoOpen = (open, focusInput = false) => {
      if (!promoBox || !promoToggle) return;
      promoBox.hidden = !open;
      promoToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      const icon = promoToggle.querySelector('.cart-promo-toggle__icon');
      if (icon) icon.textContent = open ? '−' : '+';
      if (open && focusInput && promoInput) {
        promoInput.focus();
      }
    };

    if (promoToggle && promoBox) {
      promoToggle.addEventListener('click', () => {
        const nextOpen = promoBox.hidden;
        setPromoOpen(nextOpen, nextOpen);
      });
    }

    if (promoInput && this.promoCode) {
      promoInput.value = this.promoCode;
      setPromoOpen(true, false);
    }

    if (promoForm) {
      promoForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const res = this.applyPromo(promoInput ? promoInput.value : '');
        if (promoFeedback) {
          promoFeedback.textContent = res.message;
          promoFeedback.dataset.tone = res.ok ? 'success' : 'error';
        }
      });
    }

    if (promoRemove) {
      promoRemove.addEventListener('click', () => {
        this.clearPromo();
        if (promoInput) promoInput.value = '';
        if (promoFeedback) {
          promoFeedback.textContent = 'Promo code removed.';
          promoFeedback.dataset.tone = '';
        }
      });
    }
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
      if (e.key === 'mhasmic_' + self.storageKey || e.key === self.promoKey) {
        self.items = self._load();
        self.promoCode = self._loadPromo();
        self.render();
      }
    });

    this._bindBagPageControls();
    this.render();
  }
}

document.addEventListener('DOMContentLoaded', function () {
  window.mhasimicCart = new MhasimicCart();
  window.mhasimicCart.init();
});
