/**
 * mhasmic — Checkout Page Controller
 * Handles live shipping calculations, promo toggle sync, card formatting,
 * friendly validation, and localStorage order persistence for order-success/orders.
 */
(function (window) {
  'use strict';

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

  function initCheckoutPage() {
    const form = document.getElementById('checkout-form');
    if (!form) return;

    const layoutEl = document.getElementById('checkout-layout');
    const emptyEl = document.getElementById('checkout-empty');
    const miniItemsEl = document.getElementById('checkout-mini-items');
    const qtyEl = document.getElementById('chk-summary-qty');
    const subEl = document.getElementById('chk-subtotal');
    const discRow = document.getElementById('chk-discount-row');
    const promoTagEl = document.getElementById('chk-promo-tag');
    const discEl = document.getElementById('chk-discount');
    const shipEl = document.getElementById('chk-shipping');
    const totalEl = document.getElementById('chk-total');
    const errBanner = document.getElementById('checkout-error-banner');
    const submitBtn = document.getElementById('checkout-submit-btn');

    let shippingCost = 0;
    let deliveryLabel = 'Inside Chattogram Home Delivery (Within 24 hours)';
    let paymentMethod = 'cod';
    let mfsProvider = 'bKash';

    let shippingCfg = {
      ctgStdCost: 0,
      ctgExpressCost: 150,
      nationwideCost: 0,
      freeThreshold: 0,
      enableCod: true,
      enableMfs: true,
      enableCard: true
    };
    try {
      const rawShip = localStorage.getItem('mhasmic_shipping_config');
      if (rawShip) Object.assign(shippingCfg, JSON.parse(rawShip) || {});
    } catch (e) {}

    function applyShippingAndPaymentConfig() {
      const rateMap = {
        'ctg-standard': Number(shippingCfg.ctgStdCost) || 0,
        'ctg-express': Number(shippingCfg.ctgExpressCost) || 0,
        'nationwide-courier': Number(shippingCfg.nationwideCost) || 0
      };
      document.querySelectorAll('input[name="delivery"]').forEach(r => {
        if (rateMap[r.value] === undefined) return;
        const cost = rateMap[r.value];
        r.dataset.cost = String(cost);
        const priceEl = r.closest('.checkout-radio-card')?.querySelector('.checkout-radio-card__price');
        if (priceEl) {
          priceEl.textContent = cost === 0 ? 'Free' : formatBdt(cost);
          priceEl.classList.toggle('checkout-free', cost === 0);
        }
        if (r.checked) shippingCost = cost;
      });

      const methodMap = {
        cod: shippingCfg.enableCod !== false,
        mfs: shippingCfg.enableMfs !== false,
        card: shippingCfg.enableCard !== false
      };
      let firstEnabled = null;
      document.querySelectorAll('input[name="payment"]').forEach(r => {
        const enabled = methodMap[r.value] !== false;
        const tabLabel = r.closest('.checkout-pay-tab');
        if (tabLabel) tabLabel.hidden = !enabled;
        if (enabled && !firstEnabled) firstEnabled = r;
      });
      if (methodMap[paymentMethod] === false && firstEnabled) {
        firstEnabled.checked = true;
        firstEnabled.dispatchEvent(new Event('change'));
      }
    }

    function getCart() {
      return window.mhasimicCart;
    }

    function renderCheckoutSummary() {
      const cart = getCart();
      const items = cart ? cart.items : [];

      if (!items.length) {
        if (layoutEl) layoutEl.hidden = true;
        if (emptyEl) emptyEl.hidden = false;
        return;
      }

      if (layoutEl) layoutEl.hidden = false;
      if (emptyEl) emptyEl.hidden = true;

      const totals = cart.getTotals ? cart.getTotals() : {
        qty: items.reduce((s, i) => s + (i.quantity || 1), 0),
        subtotal: items.reduce((s, i) => s + (Number(i.price) || 0) * (i.quantity || 1), 0),
        discount: 0,
        total: items.reduce((s, i) => s + (Number(i.price) || 0) * (i.quantity || 1), 0),
        promo: null
      };

      if (miniItemsEl) {
        miniItemsEl.innerHTML = items.map(item => {
          const linePrice = (Number(item.price) || 0) * (Number(item.quantity) || 1);
          const thumb = cart._getLampThumbSvg ? cart._getLampThumbSvg(item.id) : '';
          return `
            <li class="checkout-mini-item">
              <div class="checkout-mini-item__thumb">${thumb}</div>
              <div class="checkout-mini-item__info">
                <strong>${escHtml(item.name)}</strong>
                <span>Qty: ${item.quantity}${item.wood ? ' · ' + escHtml(item.wood) : (item.edition ? ' · ' + escHtml(item.edition) : '')}</span>
              </div>
              <span class="checkout-mini-item__price">${formatBdt(linePrice)}</span>
            </li>
          `;
        }).join('');
      }

      if (qtyEl) qtyEl.textContent = String(totals.qty);
      if (subEl) subEl.textContent = formatBdt(totals.subtotal);

      if (discRow) {
        const showDisc = Boolean(totals.promo && totals.discount > 0);
        discRow.hidden = !showDisc;
        if (showDisc) {
          if (promoTagEl) promoTagEl.textContent = totals.promo.code;
          if (discEl) discEl.textContent = '- ' + formatBdt(totals.discount);
        }
      }

      const effectiveShipping = (shippingCfg.freeThreshold > 0 && totals.subtotal >= Number(shippingCfg.freeThreshold))
        ? 0
        : shippingCost;

      if (shipEl) {
        shipEl.textContent = effectiveShipping > 0 ? formatBdt(effectiveShipping) : 'Free';
        shipEl.classList.toggle('cart-summary-free', effectiveShipping === 0);
      }

      const finalTotal = Math.max(0, totals.total + effectiveShipping);
      if (totalEl) totalEl.textContent = formatBdt(finalTotal);
    }

    // Auto-sync zone & district with delivery option
    const zoneSelect = document.getElementById('chk-country');
    const districtSelect = document.getElementById('chk-city');
    function selectDeliveryByValue(val) {
      const targetRadio = document.querySelector(`input[name="delivery"][value="${val}"]`);
      if (!targetRadio) return;
      targetRadio.checked = true;
      shippingCost = Number(targetRadio.dataset.cost) || 0;
      const bodyTitle = targetRadio.closest('.checkout-radio-card')?.querySelector('strong');
      deliveryLabel = bodyTitle ? bodyTitle.textContent.trim() : val;
      document.querySelectorAll('.checkout-radio-card').forEach(card => {
        card.classList.toggle('is-selected', card.contains(targetRadio));
      });
      applyShippingAndPaymentConfig();
    renderCheckoutSummary();
    }
    if (zoneSelect) {
      zoneSelect.addEventListener('change', () => {
        if (zoneSelect.value === 'Outside Chattogram') {
          if (districtSelect && districtSelect.value === 'Chattogram') districtSelect.value = 'Dhaka';
          selectDeliveryByValue('nationwide-courier');
        } else {
          if (districtSelect) districtSelect.value = 'Chattogram';
          selectDeliveryByValue('ctg-standard');
        }
      });
    }
    if (districtSelect && zoneSelect) {
      districtSelect.addEventListener('change', () => {
        if (districtSelect.value === 'Chattogram') {
          zoneSelect.value = 'Inside Chattogram';
          selectDeliveryByValue('ctg-standard');
        } else {
          zoneSelect.value = 'Outside Chattogram';
          selectDeliveryByValue('nationwide-courier');
        }
      });
    }

    // Delivery option toggle
    document.querySelectorAll('input[name="delivery"]').forEach(radio => {
      radio.addEventListener('change', () => {
        shippingCost = Number(radio.dataset.cost) || 0;
        const bodyTitle = radio.closest('.checkout-radio-card')?.querySelector('strong');
        deliveryLabel = bodyTitle ? bodyTitle.textContent.trim() : radio.value;

        document.querySelectorAll('.checkout-radio-card').forEach(card => {
          card.classList.toggle('is-selected', card.contains(radio));
        });
        applyShippingAndPaymentConfig();
    renderCheckoutSummary();
      });
    });

    // Payment method tabs (COD, bKash/Nagad/Rocket, Card)
    const payPanels = {
      cod: document.getElementById('pay-panel-cod'),
      mfs: document.getElementById('pay-panel-mfs'),
      card: document.getElementById('pay-panel-card')
    };
    document.querySelectorAll('input[name="payment"]').forEach(radio => {
      radio.addEventListener('change', () => {
        paymentMethod = radio.value;
        document.querySelectorAll('.checkout-pay-tab').forEach(tab => {
          tab.classList.toggle('is-selected', tab.contains(radio));
        });
        Object.keys(payPanels).forEach(key => {
          if (payPanels[key]) payPanels[key].hidden = key !== paymentMethod;
        });
      });
    });

    const mfsNameLabel = document.getElementById('mfs-active-name');
    document.querySelectorAll('input[name="mfsProvider"]').forEach(radio => {
      radio.addEventListener('change', () => {
        mfsProvider = radio.value;
        if (mfsNameLabel) mfsNameLabel.textContent = mfsProvider;
        document.querySelectorAll('.checkout-mfs-pill').forEach(pill => {
          pill.classList.toggle('is-selected', pill.contains(radio));
        });
      });
    });

    // Friendly Card Input Formatting
    const cardNumInput = document.getElementById('chk-card-num');
    const cardExpInput = document.getElementById('chk-card-exp');
    const cardCvcInput = document.getElementById('chk-card-cvc');

    if (cardNumInput) {
      cardNumInput.addEventListener('input', () => {
        const digits = cardNumInput.value.replace(/\D/g, '').slice(0, 16);
        cardNumInput.value = digits.replace(/(.{4})/g, '$1 ').trim();
      });
    }
    if (cardExpInput) {
      cardExpInput.addEventListener('input', () => {
        const digits = cardExpInput.value.replace(/\D/g, '').slice(0, 4);
        cardExpInput.value = digits.length > 2 ? digits.slice(0, 2) + '/' + digits.slice(2) : digits;
      });
    }
    if (cardCvcInput) {
      cardCvcInput.addEventListener('input', () => {
        cardCvcInput.value = cardCvcInput.value.replace(/\D/g, '').slice(0, 4);
      });
    }

    // Collapsible Promo Toggle (synced with cart.js)
    const promoToggle = document.getElementById('chk-promo-toggle');
    const promoBox = document.getElementById('chk-promo-box');
    const promoInput = document.getElementById('chk-promo-input');
    const promoApply = document.getElementById('chk-promo-apply');
    const promoFeedback = document.getElementById('chk-promo-feedback');
    const promoRemove = document.getElementById('chk-promo-remove');

    function setPromoOpen(open, focusInput) {
      if (!promoBox || !promoToggle) return;
      promoBox.hidden = !open;
      promoToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      const icon = promoToggle.querySelector('.cart-promo-toggle__icon');
      if (icon) icon.textContent = open ? '−' : '+';
      if (open && focusInput && promoInput) promoInput.focus();
    }

    if (promoToggle) {
      promoToggle.addEventListener('click', () => {
        setPromoOpen(promoBox.hidden, promoBox.hidden);
      });
    }

    function applyCheckoutPromo() {
      const cart = getCart();
      if (!cart || !cart.applyPromo) return;
      const res = cart.applyPromo(promoInput ? promoInput.value : '');
      if (promoFeedback) {
        promoFeedback.textContent = res.message;
        promoFeedback.dataset.tone = res.ok ? 'success' : 'error';
      }
      applyShippingAndPaymentConfig();
    renderCheckoutSummary();
    }

    if (promoApply) {
      promoApply.addEventListener('click', applyCheckoutPromo);
    }
    if (promoInput) {
      promoInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          applyCheckoutPromo();
        }
      });
    }
    if (promoRemove) {
      promoRemove.addEventListener('click', () => {
        const cart = getCart();
        if (cart && cart.clearPromo) cart.clearPromo();
        if (promoInput) promoInput.value = '';
        if (promoFeedback) {
          promoFeedback.textContent = 'Promo code removed.';
          promoFeedback.dataset.tone = '';
        }
        applyShippingAndPaymentConfig();
    renderCheckoutSummary();
      });
    }

    const cartOnInit = getCart();
    if (cartOnInit && cartOnInit.promoCode && promoInput) {
      promoInput.value = cartOnInit.promoCode;
      setPromoOpen(true, false);
    }

    // Wrap cart.render so drawer removals update checkout summary live
    if (cartOnInit && typeof cartOnInit.render === 'function') {
      const origRender = cartOnInit.render.bind(cartOnInit);
      cartOnInit.render = function () {
        origRender();
        applyShippingAndPaymentConfig();
    renderCheckoutSummary();
      };
    }

    // Form Submit & Validation
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const cart = getCart();
      const items = cart ? cart.items : [];
      if (!items.length) return;

      form.querySelectorAll('.is-invalid').forEach(el => el.classList.remove('is-invalid'));
      if (errBanner) errBanner.hidden = true;

      const requiredIds = ['chk-name', 'chk-phone', 'chk-email', 'chk-address', 'chk-city', 'chk-postal', 'chk-country'];
      if (paymentMethod === 'mfs') {
        requiredIds.push('chk-mfs-phone', 'chk-mfs-trx');
      } else if (paymentMethod === 'card') {
        requiredIds.push('chk-card-num', 'chk-card-exp', 'chk-card-cvc');
      }

      let firstInvalid = null;
      let errorMsg = 'Please fill in all required delivery and payment details.';

      for (const id of requiredIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        const val = el.value.trim();
        let valid = Boolean(val);

        if (valid && (id === 'chk-phone' || id === 'chk-mfs-phone')) {
          const digits = val.replace(/\D/g, '');
          valid = /^(?:880)?0?1[3-9]\d{8}$/.test(digits);
          if (!valid) errorMsg = 'Please enter a valid 11-digit Bangladesh mobile number (e.g. 017XX-XXXXXX).';
        } else if (valid && id === 'chk-email') {
          valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
          if (!valid) errorMsg = 'Please enter a valid email address.';
        } else if (valid && id === 'chk-mfs-trx') {
          valid = val.length >= 6;
          if (!valid) errorMsg = 'Please enter the bKash / Nagad / Rocket Transaction ID (TrxID).';
        } else if (valid && id === 'chk-card-num') {
          valid = val.replace(/\D/g, '').length >= 12;
          if (!valid) errorMsg = 'Please enter a valid card number (at least 12 digits).';
        } else if (valid && id === 'chk-card-exp') {
          valid = /^\d{2}\/\d{2}$/.test(val);
          if (!valid) errorMsg = 'Please enter card expiry in MM/YY format.';
        } else if (valid && id === 'chk-card-cvc') {
          valid = val.replace(/\D/g, '').length >= 3;
          if (!valid) errorMsg = 'Please enter a valid 3-4 digit card security code.';
        }

        if (!valid) {
          el.classList.add('is-invalid');
          if (!firstInvalid) firstInvalid = el;
        }
      }

      if (firstInvalid) {
        if (errBanner) {
          errBanner.textContent = errorMsg;
          errBanner.hidden = false;
        }
        firstInvalid.focus();
        firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }

      // Build order record
      const totals = cart.getTotals ? cart.getTotals() : { qty: 0, subtotal: 0, discount: 0, total: 0, promo: null };
      const orderId = 'MHA-ORD-' + Math.floor(100000 + Math.random() * 900000);
      const valOf = id => (document.getElementById(id)?.value || '').trim();

      const orderRecord = {
        orderId,
        createdAt: new Date().toISOString(),
        status: 'Order Confirmed',
        customer: {
          name: valOf('chk-name'),
          email: valOf('chk-email'),
          phone: valOf('chk-phone')
        },
        address: {
          street: valOf('chk-address'),
          apartment: valOf('chk-apt'),
          city: valOf('chk-city'),
          postal: valOf('chk-postal'),
          country: valOf('chk-country')
        },
        delivery: {
          method: deliveryLabel,
          cost: shippingCost
        },
        paymentMethod: paymentMethod === 'mfs'
          ? `${mfsProvider} (TrxID: ${valOf('chk-mfs-trx')})`
          : (paymentMethod === 'cod' ? 'Cash on Delivery (COD)' : 'Visa / Mastercard'),
        note: valOf('chk-note'),
        items: items.map(i => ({ ...i })),
        subtotal: totals.subtotal,
        promoCode: totals.promo ? totals.promo.code : '',
        discount: totals.discount,
        shippingCost,
        total: Math.max(0, totals.total + shippingCost)
      };

      try {
        localStorage.setItem('mhasmic_last_order', JSON.stringify(orderRecord));
        const existing = JSON.parse(localStorage.getItem('mhasmic_orders') || '[]');
        const list = Array.isArray(existing) ? existing : [];
        list.unshift(orderRecord);
        localStorage.setItem('mhasmic_orders', JSON.stringify(list.slice(0, 20)));
      } catch (err) {}

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Placing Order...';
      }

      cart.clear();
      if (cart.clearPromo) cart.clearPromo();

      window.location.href = (window.MHASMIC_ROUTES ? window.MHASMIC_ROUTES.to('orderSuccess') : 'order-success.html') + '?order=' + encodeURIComponent(orderId);
    });

    // Prefill checkout fields from signed-in member profile if empty
    try {
      const signedIn = window.mhasmicAuth && window.mhasmicAuth.getSession ? window.mhasmicAuth.getSession() : null;
      if (signedIn) {
        const prefill = (id, val) => {
          const el = document.getElementById(id);
          if (el && !el.value.trim() && val) el.value = val;
        };
        prefill('chk-name', signedIn.name);
        prefill('chk-phone', signedIn.phone);
        prefill('chk-email', signedIn.email);
        prefill('chk-address', signedIn.address);
        prefill('chk-apt', signedIn.apartment);
        prefill('chk-postal', signedIn.postal);
        if (signedIn.city && districtSelect) {
          districtSelect.value = signedIn.city;
          districtSelect.dispatchEvent(new Event('change'));
        }
      }
    } catch (e) {}

    applyShippingAndPaymentConfig();
    renderCheckoutSummary();
  }

  document.addEventListener('DOMContentLoaded', initCheckoutPage);
})(window);
