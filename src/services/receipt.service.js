/**
 * mhasmic — Order Confirmation Page Controller
 * Loads the confirmed order by ?order= or mhasmic_last_order from localStorage,
 * renders the Bangladesh delivery & BDT receipt, and supports receipt download.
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

  function getSampleOrder() {
    return {
      orderId: 'MHA-ORD-842109',
      createdAt: new Date().toISOString(),
      status: 'Order Confirmed',
      customer: {
        name: 'Tahmid Hasan',
        email: 'tahmid@example.com',
        phone: '01711-000000'
      },
      address: {
        street: 'Plot 14, Zakir Hossain Road',
        apartment: 'Flat 4B',
        postal: 'Nasirabad',
        city: 'Chattogram',
        country: 'Inside Chattogram'
      },
      delivery: {
        method: 'Inside Chattogram Home Delivery',
        cost: 0
      },
      paymentMethod: 'Cash on Delivery (COD)',
      note: 'Call before arrival at gate.',
      items: [
        {
          id: 'lumina-sahara',
          name: 'Lumina Sahara',
          edition: 'Batch 01/100 · Signature Lamp',
          price: 14500,
          quantity: 1
        }
      ],
      subtotal: 14500,
      promoCode: 'MHASMIC10',
      discount: 1450,
      shippingCost: 0,
      total: 13050
    };
  }

  function findStoredOrder(orderIdParam) {
    try {
      const listRaw = localStorage.getItem('mhasmic_orders');
      const list = listRaw ? JSON.parse(listRaw) : [];
      if (orderIdParam && Array.isArray(list)) {
        const match = list.find(o => o && o.orderId === orderIdParam);
        if (match) return match;
      }
      const lastRaw = localStorage.getItem('mhasmic_last_order');
      if (lastRaw) {
        const last = JSON.parse(lastRaw);
        if (!orderIdParam || (last && last.orderId === orderIdParam)) {
          return last;
        }
      }
      if (Array.isArray(list) && list.length > 0 && !orderIdParam) {
        return list[0];
      }
    } catch (e) {}
    return null;
  }

  function getEtaText(order) {
    const method = String(order.delivery && order.delivery.method || '').toLowerCase();
    if (method.includes('express') || method.includes('same-day')) {
      return 'Estimated Delivery: Today Before 9 PM (Chattogram City)';
    }
    if (method.includes('nationwide') || method.includes('outside')) {
      return 'Estimated Delivery: 2–4 Days (Dhaka & 64 Districts · Steadfast / Pathao)';
    }
    return 'Estimated Delivery: Within 24 Hours (Inside Chattogram)';
  }

  function formatOrderDate(iso) {
    try {
      const d = new Date(iso);
      return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) +
        ' · ' + d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
    } catch (e) {
      return 'Just now';
    }
  }

  function initOrderSuccessPage() {
    const contentEl = document.getElementById('order-success-content');
    const emptyEl = document.getElementById('order-empty');
    if (!contentEl || !emptyEl) return;

    let activeOrder = null;
    const params = new URLSearchParams(window.location.search);
    const requestedOrderId = params.get('order');
    const stored = findStoredOrder(requestedOrderId);

    function renderOrder(order) {
      activeOrder = order;
      emptyEl.hidden = true;
      contentEl.hidden = false;

      const setText = (id, text) => {
        const el = document.getElementById(id);
        if (el) el.textContent = text;
      };

      const firstName = order.customer && order.customer.name
        ? order.customer.name.trim().split(/\s+/)[0]
        : '';

      setText('order-success-title', firstName ? `Thank You, ${firstName}` : 'Order Confirmed');
      setText(
        'order-success-lead',
        `Your order is confirmed. We will call ${order.customer?.phone || 'you'} before dispatch from our Chattogram workshop.`
      );
      setText('os-order-id', order.orderId);
      setText('os-eta-pill', getEtaText(order));

      const items = Array.isArray(order.items) ? order.items : [];
      const qtySum = items.reduce((s, i) => s + (Number(i.quantity) || 1), 0);
      setText('os-items-count', String(qtySum));

      const itemsList = document.getElementById('os-items-list');
      if (itemsList) {
        const cartApi = window.mhasimicCart;
        itemsList.innerHTML = items.map(item => {
          const linePrice = (Number(item.price) || 0) * (Number(item.quantity) || 1);
          const thumb = cartApi && cartApi._getLampThumbSvg ? cartApi._getLampThumbSvg(item.id) : '';
          return `
            <li class="checkout-mini-item">
              <div class="checkout-mini-item__thumb">${thumb}</div>
              <div class="checkout-mini-item__info">
                <strong>${escHtml(item.name)}</strong>
                <span>Qty: ${Number(item.quantity) || 1}${item.edition ? ' · ' + escHtml(item.edition) : ''}</span>
              </div>
              <span class="checkout-mini-item__price">${formatBdt(linePrice)}</span>
            </li>
          `;
        }).join('');
      }

      setText('os-subtotal', formatBdt(order.subtotal));
      const discRow = document.getElementById('os-discount-row');
      if (discRow) {
        const hasDisc = Boolean(order.discount && order.discount > 0);
        discRow.hidden = !hasDisc;
        if (hasDisc) {
          setText('os-promo-code', order.promoCode || 'PROMO');
          setText('os-discount', '- ' + formatBdt(order.discount));
        }
      }

      const shipEl = document.getElementById('os-shipping');
      if (shipEl) {
        const sc = Number(order.shippingCost) || 0;
        shipEl.textContent = sc > 0 ? formatBdt(sc) : 'Free';
        shipEl.classList.toggle('cart-summary-free', sc === 0);
      }

      setText('os-total', formatBdt(order.total));
      setText('os-customer', order.customer?.name || '—');
      setText('os-phone', order.customer?.phone || '—');
      setText('os-email', order.customer?.email || '—');

      const addr = order.address || {};
      const addrParts = [addr.street, addr.apartment, addr.postal, addr.city, addr.country].filter(Boolean);
      setText('os-address', addrParts.join(', ') || '—');
      setText('os-delivery', order.delivery?.method || 'Standard Delivery');
      setText('os-payment', order.paymentMethod || 'Cash on Delivery (COD)');
      setText('os-date', formatOrderDate(order.createdAt));

      const noteRow = document.getElementById('os-note-row');
      if (noteRow) {
        const hasNote = Boolean(order.note && order.note.trim());
        noteRow.hidden = !hasNote;
        if (hasNote) setText('os-note', order.note.trim());
      }

      const trackLink = document.getElementById('os-track-link');
      if (trackLink) {
        const ordersHref = window.MHASMIC_ROUTES ? window.MHASMIC_ROUTES.to('orders') : 'orders.html';
        trackLink.href = ordersHref + '?order=' + encodeURIComponent(order.orderId);
      }
    }

    if (stored) {
      renderOrder(stored);
    } else {
      contentEl.hidden = true;
      emptyEl.hidden = false;
    }

    const demoBtn = document.getElementById('order-demo-preview-btn');
    if (demoBtn) {
      demoBtn.addEventListener('click', () => {
        renderOrder(getSampleOrder());
      });
    }

    const copyBtn = document.getElementById('os-copy-id-btn');
    if (copyBtn) {
      copyBtn.addEventListener('click', () => {
        if (!activeOrder) return;
        const text = activeOrder.orderId;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).catch(() => {});
        }
        copyBtn.textContent = 'Copied ✓';
        setTimeout(() => { copyBtn.textContent = 'Copy'; }, 2000);
      });
    }

    const downloadBtn = document.getElementById('os-download-btn');
    if (downloadBtn) {
      downloadBtn.addEventListener('click', () => {
        if (!activeOrder) return;
        const addr = activeOrder.address || {};
        const addrLine = [addr.street, addr.apartment, addr.postal, addr.city, addr.country].filter(Boolean).join(', ');
        const lines = [
          '====================================================',
          'MHASMIC — ORDER CONFIRMATION RECEIPT (BANGLADESH)',
          '====================================================',
          `Order ID:      ${activeOrder.orderId}`,
          `Date:          ${formatOrderDate(activeOrder.createdAt)}`,
          `Status:        ${activeOrder.status || 'Order Confirmed'}`,
          `Customer:      ${activeOrder.customer?.name || ''}`,
          `Mobile:        ${activeOrder.customer?.phone || ''}`,
          `Email:         ${activeOrder.customer?.email || ''}`,
          `Address:       ${addrLine}`,
          `Delivery:      ${activeOrder.delivery?.method || ''}`,
          `Payment:       ${activeOrder.paymentMethod || ''}`,
          '----------------------------------------------------',
          'ITEMS:',
          ...(activeOrder.items || []).map(i => ` - ${i.name} x${i.quantity || 1} = ${formatBdt((Number(i.price) || 0) * (Number(i.quantity) || 1))}`),
          '----------------------------------------------------',
          `Subtotal:      ${formatBdt(activeOrder.subtotal)}`,
          ...(activeOrder.discount ? [`Promo (${activeOrder.promoCode}): - ${formatBdt(activeOrder.discount)}`] : []),
          `Delivery Fee:  ${Number(activeOrder.shippingCost) > 0 ? formatBdt(activeOrder.shippingCost) : 'Free'}`,
          `Total:         ${formatBdt(activeOrder.total)}`,
          '===================================================='
        ];
        const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `mhasmic-receipt-${String(activeOrder.orderId).toLowerCase()}.txt`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(url);
      });
    }
  }

  document.addEventListener('DOMContentLoaded', initOrderSuccessPage);
})(window);
