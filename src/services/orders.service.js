/**
 * mhasmic — Track Order & Order History Controller
 * Searches browser-saved orders (localStorage) and 3 sample Bangladesh shipments
 * by Order ID, mobile number (+880 / 01X), or email, and renders live stages.
 */
(function (window) {
  'use strict';

  const STAGES = [
    { key: 'confirmed', label: 'Order Confirmed', sub: 'Logged at Chattogram workshop' },
    { key: 'packed', label: 'Packed in Wood Box', sub: '220V tested & sealed' },
    { key: 'transit', label: 'Out for Delivery', sub: 'With rider / courier' },
    { key: 'delivered', label: 'Delivered', sub: 'Handed over safely' }
  ];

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

  function normalizePhoneDigits(str) {
    const digits = String(str || '').replace(/\D/g, '');
    if (!digits) return '';
    if (digits.startsWith('880') && digits.length >= 13) return digits.slice(3);
    if (digits.startsWith('0') && digits.length >= 11) return digits.slice(1);
    return digits;
  }

  function getSampleOrders() {
    const now = Date.now();
    const hoursAgo = h => new Date(now - h * 3600 * 1000).toISOString();
    const daysAgo = d => new Date(now - d * 86400 * 1000).toISOString();

    return [
      {
        orderId: 'MHA-ORD-842109',
        createdAt: hoursAgo(18),
        stageIndex: 2,
        status: 'Out for Delivery',
        courier: 'mhasmic Rider · Chattogram City',
        eta: 'Today Before 7 PM (Nasirabad / GEC)',
        customer: {
          name: 'Tahmid Hasan',
          email: 'tahmid@example.com',
          phone: '01711-000000'
        },
        address: {
          street: 'Plot 14, Zakir Hossain Road',
          apartment: '2nd Floor',
          postal: 'Nasirabad',
          city: 'Chattogram',
          country: 'Inside Chattogram'
        },
        delivery: {
          method: 'Inside Chattogram Home Delivery',
          cost: 0
        },
        paymentMethod: 'Cash on Delivery (COD)',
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
        total: 13050,
        isSample: true
      },
      {
        orderId: 'MHA-ORD-319420',
        createdAt: hoursAgo(9),
        stageIndex: 1,
        status: 'Packed in Wood Box',
        courier: 'Steadfast Courier · CN #STF-904821',
        eta: '1–2 Days (Chattogram to Dhaka Hub)',
        customer: {
          name: 'Nusrat Jahan',
          email: 'nusrat.dhk@example.com',
          phone: '01819-442210'
        },
        address: {
          street: 'House 24, Road 11, Block F',
          apartment: 'Flat 4B',
          postal: 'Banani',
          city: 'Dhaka',
          country: 'Outside Chattogram'
        },
        delivery: {
          method: 'Dhaka & Nationwide Courier (Steadfast)',
          cost: 0
        },
        paymentMethod: 'bKash (TrxID: BKS92A41X)',
        items: [
          {
            id: 'vela',
            name: 'Vela No.3',
            edition: 'Edition of 60 · Sculpted Light',
            price: 15500,
            quantity: 1
          },
          {
            id: 'solum',
            name: 'Solum No.2',
            edition: 'Edition of 100 · Warm Table Lamp',
            price: 11500,
            quantity: 1
          }
        ],
        subtotal: 27000,
        promoCode: '',
        discount: 0,
        shippingCost: 0,
        total: 27000,
        isSample: true
      },
      {
        orderId: 'MHA-ORD-550112',
        createdAt: daysAgo(4),
        stageIndex: 3,
        status: 'Delivered',
        courier: 'Pathao Parcel · POD Signed',
        eta: 'Delivered on ' + new Date(daysAgo(3)).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }),
        customer: {
          name: 'Farhan Ahmed',
          email: 'farhan.ctg@example.com',
          phone: '01912-338844'
        },
        address: {
          street: 'House 8/A, Sheikh Mujib Road',
          apartment: 'Apt 6C',
          postal: 'Agrabad',
          city: 'Chattogram',
          country: 'Inside Chattogram'
        },
        delivery: {
          method: 'Same-Day Express (Chattogram City)',
          cost: 150
        },
        paymentMethod: 'Nagad (TrxID: NGD77K20P)',
        items: [
          {
            id: 'umbra',
            name: 'Umbra No.1',
            edition: 'Edition of 75 · Ambient Pillar',
            price: 12500,
            quantity: 1
          }
        ],
        subtotal: 12500,
        promoCode: '',
        discount: 0,
        shippingCost: 150,
        total: 12650,
        isSample: true
      }
    ];
  }

  function readStoredOrders() {
    const out = [];
    const seen = new Set();
    try {
      const listRaw = localStorage.getItem('mhasmic_orders');
      const list = listRaw ? JSON.parse(listRaw) : [];
      if (Array.isArray(list)) {
        list.forEach(item => {
          if (item && item.orderId && !seen.has(item.orderId)) {
            seen.add(item.orderId);
            out.push(item);
          }
        });
      }
      const lastRaw = localStorage.getItem('mhasmic_last_order');
      if (lastRaw) {
        const last = JSON.parse(lastRaw);
        if (last && last.orderId && !seen.has(last.orderId)) {
          seen.add(last.orderId);
          out.unshift(last);
        }
      }
    } catch (e) {}
    return out;
  }

  function resolveStageIndex(order) {
    const statusText = String(order.status || '').toLowerCase();
    if (statusText.includes('cancel')) return -1;
    if (statusText.includes('deliver') && !statusText.includes('out')) return 3;
    if (statusText.includes('out') || statusText.includes('transit') || statusText.includes('ship') || statusText.includes('dispatch') || statusText.includes('courier')) return 2;
    if (statusText.includes('pack') || statusText.includes('craft') || statusText.includes('ready') || statusText.includes('finish') || statusText.includes('inspect') || statusText.includes('box')) return 1;
    if (typeof order.stageIndex === 'number' && order.stageIndex >= 0 && order.stageIndex < STAGES.length && !order.status) {
      return order.stageIndex;
    }

    // Derive natural stage progress from age of saved order
    if (order.createdAt) {
      const ageHours = (Date.now() - new Date(order.createdAt).getTime()) / 3600000;
      if (ageHours >= 72) return 3;
      if (ageHours >= 24) return 2;
      if (ageHours >= 4) return 1;
    }
    return 0;
  }

  function deriveCourier(order) {
    const base = order.courier || (function () {
      const method = String(order.delivery && order.delivery.method || '').toLowerCase();
      if (method.includes('express') || method.includes('same-day')) return 'mhasmic Express Rider (Chattogram City)';
      if (method.includes('nationwide') || method.includes('outside')) return 'Steadfast / Pathao Nationwide Courier';
      return 'Inside Chattogram Dedicated Dispatch';
    })();
    return order.trackingCode ? `${base} · CN #${order.trackingCode}` : base;
  }

  function deriveEta(order, stageIdx) {
    if (order.eta) return order.eta;
    if (stageIdx === 3) return 'Delivered to Customer';
    const method = String(order.delivery && order.delivery.method || '').toLowerCase();
    if (method.includes('express') || method.includes('same-day')) {
      return 'Same-Day Before 9 PM (Chattogram City)';
    }
    if (method.includes('nationwide') || method.includes('outside')) {
      return '2–4 Days (Dhaka & All 64 Districts)';
    }
    return 'Within 24 Hours (Inside Chattogram)';
  }

  function formatDate(iso) {
    try {
      const d = new Date(iso);
      return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) +
        ' · ' + d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
    } catch (e) {
      return 'Recently placed';
    }
  }

  function formatAddress(addr) {
    if (!addr) return 'Chattogram, Bangladesh';
    return [addr.street, addr.apartment, addr.postal, addr.city, addr.country]
      .filter(Boolean)
      .join(', ');
  }

  function findMatchingOrder(query, pool) {
    const raw = String(query || '').trim();
    if (!raw) return null;

    const lower = raw.toLowerCase();
    const phoneDigits = normalizePhoneDigits(raw);

    // Exact Order ID match first
    let match = pool.find(o => String(o.orderId || '').toLowerCase() === lower);
    if (match) return match;

    // Partial Order ID suffix match (e.g. "842109")
    if (/^[a-z0-9-]{5,}$/i.test(raw)) {
      match = pool.find(o => String(o.orderId || '').toLowerCase().includes(lower));
      if (match) return match;
    }

    // Email match
    if (raw.includes('@')) {
      match = pool.find(o => o.customer && String(o.customer.email || '').toLowerCase() === lower);
      if (match) return match;
    }

    // Bangladesh phone match (+880 / 01X)
    if (phoneDigits.length >= 8) {
      match = pool.find(o => {
        const orderPhone = normalizePhoneDigits(o.customer && o.customer.phone);
        return orderPhone && (orderPhone === phoneDigits || orderPhone.endsWith(phoneDigits) || phoneDigits.endsWith(orderPhone));
      });
      if (match) return match;
    }

    return null;
  }

  function initOrdersPage() {
    const authGate = document.getElementById('orders-auth-gate');
    const workspace = document.getElementById('orders-workspace');
    const session = window.mhasmicAuth && window.mhasmicAuth.getSession ? window.mhasmicAuth.getSession() : null;

    if (!session) {
      if (authGate) authGate.hidden = false;
      if (workspace) workspace.hidden = true;
      return;
    }

    if (authGate) authGate.hidden = true;
    if (workspace) workspace.hidden = false;

    const trackerCard = document.getElementById('orders-tracker-card');
    const searchForm = document.getElementById('orders-search-form');
    const queryInput = document.getElementById('orders-query-input');
    const feedbackEl = document.getElementById('orders-search-feedback');
    const timelineEl = document.getElementById('ot-timeline');
    const historyListEl = document.getElementById('orders-history-list');
    const historyEmptyEl = document.getElementById('orders-history-empty');
    const clearBtn = document.getElementById('orders-clear-history');

    if (!trackerCard || !searchForm) return;

    let activeOrderId = null;

    function getAllOrders() {
      const saved = readStoredOrders();
      const samples = getSampleOrders();
      const seen = new Set(saved.map(o => o.orderId));
      return saved.concat(samples.filter(s => !seen.has(s.orderId)));
    }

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

    function setActiveSampleChip(orderId) {
      document.querySelectorAll('[data-order-sample]').forEach(btn => {
        const match = btn.getAttribute('data-order-sample') === orderId;
        btn.classList.toggle('is-active', match);
        btn.setAttribute('aria-pressed', match ? 'true' : 'false');
      });
    }

    function renderActiveOrder(order) {
      if (!order) return;
      activeOrderId = order.orderId;

      const stageIdx = resolveStageIndex(order);
      const stageObj = STAGES[stageIdx] || STAGES[0];
      const setText = (id, text) => {
        const el = document.getElementById(id);
        if (el) el.textContent = text;
      };

      setText('ot-order-id', order.orderId);
      setText('ot-order-date', 'Placed on ' + formatDate(order.createdAt) + (order.isSample ? ' · Sample Shipment' : ''));

      const badge = document.getElementById('ot-status-badge');
      if (badge) {
        badge.textContent = stageIdx === -1 ? 'Cancelled' : stageObj.label;
        badge.setAttribute('data-stage', stageIdx === -1 ? 'cancelled' : stageObj.key);
      }

      if (timelineEl) {
        timelineEl.innerHTML = STAGES.map((st, idx) => {
          const cls = idx < stageIdx
            ? 'is-complete'
            : (idx === stageIdx ? 'is-active' : '');
          const mark = idx <= stageIdx ? '✓' : String(idx + 1);
          return `
            <li class="orders-stage ${cls}">
              <span class="orders-stage__node" aria-hidden="true">${mark}</span>
              <div class="orders-stage__copy">
                <strong class="orders-stage__title">${escHtml(st.label)}</strong>
                <span class="orders-stage__sub">${escHtml(st.sub)}</span>
              </div>
            </li>
          `;
        }).join('');
      }

      setText('ot-courier', deriveCourier(order));
      setText('ot-eta', deriveEta(order, stageIdx));
      setText(
        'ot-customer',
        [order.customer && order.customer.name, order.customer && order.customer.phone]
          .filter(Boolean)
          .join(' · ') || '—'
      );
      setText('ot-address', formatAddress(order.address));
      setText('ot-payment', (order.paymentMethod || 'Cash on Delivery (COD)') + (order.paymentStatus ? ' · ' + order.paymentStatus : ''));
      setText('ot-total', formatBdt(order.total));

      const itemsList = document.getElementById('ot-items-list');
      if (itemsList) {
        const items = Array.isArray(order.items) ? order.items : [];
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

      const receiptLink = document.getElementById('ot-receipt-link');
      if (receiptLink) {
        const succHref = window.MHASMIC_ROUTES ? window.MHASMIC_ROUTES.to('orderSuccess') : 'order-success.html';
        receiptLink.href = order.isSample && order.orderId !== 'MHA-ORD-842109'
          ? succHref + '?order=sample'
          : succHref + '?order=' + encodeURIComponent(order.orderId);
      }

      setActiveSampleChip(order.orderId);
      renderHistoryList();
    }

    function renderHistoryList() {
      if (!historyListEl || !historyEmptyEl) return;
      const saved = readStoredOrders();

      if (saved.length === 0) {
        historyListEl.innerHTML = '';
        historyListEl.hidden = true;
        historyEmptyEl.hidden = false;
        if (clearBtn) clearBtn.hidden = true;
        return;
      }

      historyEmptyEl.hidden = true;
      historyListEl.hidden = false;
      if (clearBtn) clearBtn.hidden = false;

      historyListEl.innerHTML = saved.map(order => {
        const stageIdx = resolveStageIndex(order);
        const stageObj = STAGES[stageIdx] || STAGES[0];
        const items = Array.isArray(order.items) ? order.items : [];
        const count = items.reduce((s, i) => s + (Number(i.quantity) || 1), 0);
        const isCurrent = order.orderId === activeOrderId;

        return `
          <li>
            <button type="button" class="orders-history-item${isCurrent ? ' is-current' : ''}" data-order-id="${escHtml(order.orderId)}">
              <div class="orders-history-item__top">
                <strong class="orders-history-item__id">${escHtml(order.orderId)}</strong>
                <span class="orders-history-item__badge" data-stage="${escHtml(stageObj.key)}">${escHtml(stageObj.label)}</span>
              </div>
              <div class="orders-history-item__meta">
                <span>${escHtml(formatDate(order.createdAt))} · ${count} ${count === 1 ? 'lamp' : 'lamps'}</span>
                <strong>${escHtml(formatBdt(order.total))}</strong>
              </div>
            </button>
          </li>
        `;
      }).join('');
    }

    // Search form submit
    searchForm.addEventListener('submit', e => {
      e.preventDefault();
      const rawQuery = queryInput ? queryInput.value.trim() : '';
      if (!rawQuery) {
        showFeedback('Please enter an Order ID (e.g. MHA-ORD-842109), mobile number, or email.', 'error');
        return;
      }

      const pool = getAllOrders();
      const found = findMatchingOrder(rawQuery, pool);

      if (!found) {
        showFeedback(`No order found matching "${rawQuery}". Try a sample ID below or place a test order.`, 'error');
        return;
      }

      showFeedback(`Showing shipment status for ${found.orderId}.`, 'success');
      renderActiveOrder(found);
      if (window.innerWidth <= 940) {
        trackerCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });

    // Sample order buttons
    document.querySelectorAll('[data-order-sample]').forEach(btn => {
      btn.addEventListener('click', () => {
        const sampleId = btn.getAttribute('data-order-sample');
        const pool = getAllOrders();
        const found = pool.find(o => o.orderId === sampleId);
        if (!found) return;
        if (queryInput) queryInput.value = found.orderId;
        showFeedback(`Previewing sample shipment ${found.orderId}.`, 'info');
        renderActiveOrder(found);
      });
    });

    // History list click delegation
    if (historyListEl) {
      historyListEl.addEventListener('click', e => {
        const btn = e.target.closest('[data-order-id]');
        if (!btn) return;
        const id = btn.getAttribute('data-order-id');
        const pool = getAllOrders();
        const found = pool.find(o => o.orderId === id);
        if (!found) return;
        if (queryInput) queryInput.value = found.orderId;
        showFeedback('', 'info');
        renderActiveOrder(found);
        if (window.innerWidth <= 940) {
          trackerCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    }

    // Clear saved order history
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        try {
          localStorage.removeItem('mhasmic_orders');
          localStorage.removeItem('mhasmic_last_order');
        } catch (err) {}
        showFeedback('Saved order history cleared from this browser.', 'info');
        const samples = getSampleOrders();
        renderActiveOrder(samples[0]);
      });
    }

    // Initial load: ?order= -> most recent saved -> default sample
    const params = new URLSearchParams(window.location.search);
    const paramOrder = params.get('order') || params.get('id');
    const pool = getAllOrders();
    let initial = null;

    if (paramOrder) {
      initial = findMatchingOrder(paramOrder, pool);
      if (queryInput) queryInput.value = paramOrder;
      if (!initial) {
        showFeedback(`Order "${paramOrder}" was not found on this device. Showing sample tracker instead.`, 'error');
      }
    }

    if (!initial) {
      initial = pool[0];
    }

    renderActiveOrder(initial);
  }

  document.addEventListener('DOMContentLoaded', initOrdersPage);
})(window);
