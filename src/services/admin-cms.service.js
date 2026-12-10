/**
 * mhasmic — WordPress-Style Admin Backend & CMS Controller (admin.html)
 * Manages Dashboard KPIs & Notes, Orders (Search/Create/Status/CN/Delete),
 * Products CMS (Create/Edit/Delete), Pages & Copy CMS, Appearance & Custom CSS,
 * Coupons (% & Flat BDT), Shipping & Payment Zones, QR Verify Vault Registry,
 * User Roles, Inquiries & Waitlist, and Full Store JSON Backup / Reset.
 */
(function (window) {
  'use strict';

  const STORAGE = {
    ORDERS: 'mhasmic_orders',
    LAST_ORDER: 'mhasmic_last_order',
    USERS: 'mhasmic_users',
    CUSTOM_PRODS: 'mhasmic_custom_products',
    DELETED_PRODS: 'mhasmic_deleted_products',
    CAT_OV: 'mhasmic_catalog_overrides',
    PROMO_OV: 'mhasmic_promo_overrides',
    SITE_CMS: 'mhasmic_site_cms',
    THEME_CMS: 'mhasmic_theme_cms',
    SHIPPING: 'mhasmic_shipping_config',
    VAULT_RECS: 'mhasmic_vault_records',
    VAULT_REQS: 'mhasmic_vault_requests',
    INQUIRIES: 'mhasmic_inquiries',
    WAITLIST: 'mhasmic_waitlist',
    SETTINGS: 'mhasmic_site_settings',
    NOTES: 'mhasmic_admin_notes'
  };

  function readJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return parsed !== null && parsed !== undefined ? parsed : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function writeJson(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) {}
  }

  function escHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatBdt(val) {
    return '৳ ' + (Number(val) || 0).toLocaleString('en-US', { minimumFractionDigits: 0 });
  }

  function formatDate(iso) {
    if (!iso) return 'Recent';
    try {
      return new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    } catch (e) {
      return 'Recent';
    }
  }

  function flashStatus(elId, text, isError) {
    const el = document.getElementById(elId);
    if (!el) return;
    el.textContent = text;
    el.dataset.tone = isError ? 'error' : 'success';
    el.hidden = false;
    clearTimeout(el._timer);
    el._timer = setTimeout(() => { el.hidden = true; }, 3200);
  }

  function mountAdminCms() {
    if (!document.getElementById('admin-dashboard')) return;

    // 1. Bind WordPress Sidebar Navigation
    const navBtns = document.querySelectorAll('[data-adm-tab]');
    const panels = document.querySelectorAll('.adm-panel');
    function openAdminTab(panelId) {
      navBtns.forEach(b => {
        const match = b.getAttribute('data-adm-tab') === panelId;
        b.classList.toggle('is-active', match);
        b.setAttribute('aria-pressed', match ? 'true' : 'false');
      });
      panels.forEach(p => {
        p.hidden = p.id !== panelId;
      });
    }
    if (!document.body.dataset.wpNavBound) {
      document.body.dataset.wpNavBound = '1';
      navBtns.forEach(b => b.addEventListener('click', () => openAdminTab(b.getAttribute('data-adm-tab'))));
      document.querySelectorAll('[data-adm-jump]').forEach(b => {
        b.addEventListener('click', () => openAdminTab(b.getAttribute('data-adm-jump')));
      });
    }

    // 2. Render All Modules
    function renderOverview() {
      const orders = readJson(STORAGE.ORDERS, []);
      const inqs = readJson(STORAGE.INQUIRIES, []);
      const waits = readJson(STORAGE.WAITLIST, []);
      const vaultReqs = readJson(STORAGE.VAULT_REQS, []);
      const catalog = window.MHASMIC_CATALOG && window.MHASMIC_CATALOG.getAll ? window.MHASMIC_CATALOG.getAll() : [];

      const activeRev = (Array.isArray(orders) ? orders : [])
        .filter(o => !String(o.status || '').toLowerCase().includes('cancel'))
        .reduce((s, o) => s + (Number(o.total) || 0), 0);
      const lowStock = catalog.filter(i => i.status === 'available' && Number(i.remaining) <= 12).length;
      const inboxTotal = (Array.isArray(inqs) ? inqs.length : 0) + (Array.isArray(waits) ? waits.length : 0) + (Array.isArray(vaultReqs) ? vaultReqs.length : 0);

      const setText = (id, v) => {
        const el = document.getElementById(id);
        if (el) el.textContent = String(v);
      };
      setText('adm-stat-revenue', formatBdt(activeRev));
      setText('adm-stat-orders', Array.isArray(orders) ? orders.length : 0);
      setText('adm-stat-lowstock', lowStock);
      setText('adm-stat-inquiries', inboxTotal);

      // Recent orders widget
      const recentEl = document.getElementById('adm-recent-orders');
      if (recentEl) {
        const list = (Array.isArray(orders) ? orders : []).slice(0, 4);
        recentEl.innerHTML = !list.length
          ? '<p class="adm-empty-note">No orders yet.</p>'
          : list.map(o => `
            <div class="adm-wait-row">
              <div>
                <strong>${escHtml(o.orderId)}</strong> · <span>${escHtml(o.customer?.name || 'Guest')}</span><br />
                <small>${escHtml(o.status || 'Order Confirmed')}</small>
              </div>
              <strong>${formatBdt(o.total)}</strong>
            </div>
          `).join('');
      }

      // Quick Draft / Studio Scratchpad
      const notesForm = document.getElementById('adm-notes-form');
      const notesInput = document.getElementById('adm-notes-text');
      const notesListEl = document.getElementById('adm-notes-list');
      const renderNotes = () => {
        const notes = readJson(STORAGE.NOTES, []);
        if (!notesListEl) return;
        notesListEl.innerHTML = (!Array.isArray(notes) || !notes.length)
          ? '<p class="adm-empty-note">No workshop notes pinned yet.</p>'
          : notes.map((n, idx) => `
            <div class="adm-wait-row">
              <span>${escHtml(n.text)}</span>
              <button type="button" class="btn-secondary btn--small adm-del-note" data-idx="${idx}">×</button>
            </div>
          `).join('');
        notesListEl.querySelectorAll('.adm-del-note').forEach(btn => {
          btn.addEventListener('click', () => {
            const cur = readJson(STORAGE.NOTES, []);
            cur.splice(parseInt(btn.dataset.idx, 10), 1);
            writeJson(STORAGE.NOTES, cur);
            renderNotes();
          });
        });
      };
      if (notesForm && !notesForm.dataset.bound) {
        notesForm.dataset.bound = '1';
        notesForm.addEventListener('submit', e => {
          e.preventDefault();
          const txt = notesInput ? notesInput.value.trim() : '';
          if (!txt) return;
          const cur = readJson(STORAGE.NOTES, []);
          const next = Array.isArray(cur) ? cur : [];
          next.unshift({ text: txt, createdAt: new Date().toISOString() });
          writeJson(STORAGE.NOTES, next.slice(0, 10));
          notesInput.value = '';
          renderNotes();
        });
      }
      renderNotes();
    }

    // 3. Orders & WooCommerce Panel
    const ordSearch = document.getElementById('adm-order-search');
    const ordStatus = document.getElementById('adm-order-status-filter');
    const manualOrdForm = document.getElementById('adm-manual-order-form');
    if (ordSearch && !ordSearch.dataset.bound) {
      ordSearch.dataset.bound = '1';
      ordSearch.addEventListener('input', renderOrders);
    }
    if (ordStatus && !ordStatus.dataset.bound) {
      ordStatus.dataset.bound = '1';
      ordStatus.addEventListener('change', renderOrders);
    }

    function renderOrders() {
      const tbody = document.getElementById('adm-orders-body');
      const orders = readJson(STORAGE.ORDERS, []);
      const list = Array.isArray(orders) ? orders : [];
      const q = String(ordSearch ? ordSearch.value : '').trim().toLowerCase();
      const stFilt = ordStatus ? ordStatus.value : 'all';

      // Populate manual order product dropdown
      const manProdSel = document.getElementById('adm-man-product');
      if (manProdSel && window.MHASMIC_CATALOG && !manProdSel.dataset.loaded) {
        manProdSel.dataset.loaded = '1';
        manProdSel.innerHTML = window.MHASMIC_CATALOG.getAll().map(p =>
          `<option value="${escHtml(p.id)}">${escHtml(p.name)} (${formatBdt(p.price)})</option>`
        ).join('');
      }

      if (manualOrdForm && !manualOrdForm.dataset.bound) {
        manualOrdForm.dataset.bound = '1';
        manualOrdForm.addEventListener('submit', e => {
          e.preventDefault();
          const cName = document.getElementById('adm-man-name')?.value.trim();
          const cPhone = document.getElementById('adm-man-phone')?.value.trim();
          const cCity = document.getElementById('adm-man-city')?.value || 'Chattogram';
          const pId = document.getElementById('adm-man-product')?.value;
          const qty = Math.max(1, parseInt(document.getElementById('adm-man-qty')?.value || '1', 10));
          const prod = window.MHASMIC_CATALOG.getById(pId);
          if (!cName || !cPhone || !prod) return;
          const total = (Number(prod.price) || 0) * qty;
          const newOrder = {
            orderId: 'MHA-ORD-' + Math.floor(100000 + Math.random() * 900000),
            createdAt: new Date().toISOString(),
            status: 'Order Confirmed',
            paymentMethod: 'Studio Phone Order (COD)',
            paymentStatus: 'COD Due',
            trackingCode: '',
            courier: cCity === 'Chattogram' ? 'mhasmic Rider · Chattogram' : 'Steadfast Courier',
            customer: { name: cName, email: 'phone-order@mhasmic.com', phone: cPhone },
            address: { street: cCity + ' Studio Dispatch', apartment: '', city: cCity, postal: '', country: cCity === 'Chattogram' ? 'Inside Chattogram' : 'Outside Chattogram' },
            delivery: { method: 'Studio Manual Entry', cost: 0 },
            items: [{ id: prod.id, name: prod.name, edition: prod.edition, wood: prod.wood, price: prod.price, quantity: qty }],
            subtotal: total,
            promoCode: '',
            discount: 0,
            shippingCost: 0,
            total
          };
          const cur = readJson(STORAGE.ORDERS, []);
          cur.unshift(newOrder);
          writeJson(STORAGE.ORDERS, cur);
          manualOrdForm.reset();
          flashStatus('adm-manual-order-status', `✓ Created ${newOrder.orderId} successfully.`);
          renderOverview();
          renderOrders();
        });
      }

      if (!tbody) return;
      const filtered = list.filter(ord => {
        const matchQ = !q ||
          String(ord.orderId || '').toLowerCase().includes(q) ||
          String(ord.customer?.name || '').toLowerCase().includes(q) ||
          String(ord.customer?.phone || '').toLowerCase().includes(q);
        const matchS = stFilt === 'all' || (ord.status || 'Order Confirmed') === stFilt;
        return matchQ && matchS;
      });

      if (!filtered.length) {
        tbody.innerHTML = '<tr><td colspan="5" class="adm-empty-cell">No orders match this filter.</td></tr>';
        return;
      }

      const statuses = ['Order Confirmed', 'Wood Inspection & Finishing', 'Packed in Wood Box', 'Dispatched via Courier', 'Out for Delivery', 'Delivered', 'Cancelled'];
      const payStates = ['Pending Check', 'Verified Paid', 'Paid on Delivery', 'COD Due'];

      tbody.innerHTML = filtered.map(ord => `
        <tr>
          <td>
            <strong>${escHtml(ord.orderId)}</strong><br />
            <small>${escHtml((ord.items || []).map(i => `${i.name} × ${i.quantity || 1}`).join(', '))}</small><br />
            <small>${formatDate(ord.createdAt)}</small>
          </td>
          <td>
            <strong>${escHtml(ord.customer?.name || 'Guest')}</strong><br />
            <small>${escHtml(ord.customer?.phone || '')} · ${escHtml(ord.address?.city || 'Chattogram')}</small>
          </td>
          <td>
            <strong>${formatBdt(ord.total)}</strong><br />
            <small>${escHtml(ord.paymentMethod || 'COD')}</small>
            <select class="checkout-input checkout-select adm-mini-select adm-pay-select" data-order-id="${escHtml(ord.orderId)}">
              ${payStates.map(ps => `<option value="${escHtml(ps)}"${(ord.paymentStatus || 'Pending Check') === ps ? ' selected' : ''}>${escHtml(ps)}</option>`).join('')}
            </select>
          </td>
          <td>
            <select class="checkout-input checkout-select adm-status-select" data-order-id="${escHtml(ord.orderId)}">
              ${statuses.map(st => `<option value="${escHtml(st)}"${(ord.status || 'Order Confirmed') === st ? ' selected' : ''}>${escHtml(st)}</option>`).join('')}
            </select>
            <div class="adm-cn-row">
              <input type="text" class="checkout-input adm-cn-input" data-order-id="${escHtml(ord.orderId)}" value="${escHtml(ord.trackingCode || '')}" placeholder="Courier CN (e.g. STF-9048)" />
            </div>
          </td>
          <td>
            <div class="adm-row-btns">
              <a href="${(window.MHASMIC_ROUTES ? window.MHASMIC_ROUTES.to('orders') : 'orders.html')}?order=${encodeURIComponent(ord.orderId)}" class="btn-secondary btn--small">Track</a>
              <a href="${(window.MHASMIC_ROUTES ? window.MHASMIC_ROUTES.to('orderSuccess') : 'order-success.html')}?order=${encodeURIComponent(ord.orderId)}" class="btn-secondary btn--small">Invoice</a>
              <button type="button" class="btn-secondary btn--small adm-del-order-btn" data-order-id="${escHtml(ord.orderId)}">Delete</button>
            </div>
          </td>
        </tr>
      `).join('');

      const updateOrderField = (orderId, updater) => {
        const cur = readJson(STORAGE.ORDERS, []);
        const target = Array.isArray(cur) ? cur.find(o => o.orderId === orderId) : null;
        if (!target) return;
        updater(target);
        writeJson(STORAGE.ORDERS, cur);
        const last = readJson(STORAGE.LAST_ORDER, null);
        if (last && last.orderId === orderId) {
          updater(last);
          writeJson(STORAGE.LAST_ORDER, last);
        }
        renderOverview();
      };

      tbody.querySelectorAll('.adm-status-select').forEach(sel => {
        sel.addEventListener('change', () => updateOrderField(sel.dataset.orderId, o => { o.status = sel.value; }));
      });
      tbody.querySelectorAll('.adm-pay-select').forEach(sel => {
        sel.addEventListener('change', () => updateOrderField(sel.dataset.orderId, o => { o.paymentStatus = sel.value; }));
      });
      tbody.querySelectorAll('.adm-cn-input').forEach(inp => {
        inp.addEventListener('change', () => updateOrderField(inp.dataset.orderId, o => { o.trackingCode = inp.value.trim(); }));
      });
      tbody.querySelectorAll('.adm-del-order-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const cur = readJson(STORAGE.ORDERS, []);
          writeJson(STORAGE.ORDERS, (Array.isArray(cur) ? cur : []).filter(o => o.orderId !== btn.dataset.orderId));
          renderOverview();
          renderOrders();
        });
      });
    }

    // 4. Products CMS Panel (Create New Lamp, Edit Stock/Price/Name, Delete/Restore)
    function renderProducts() {
      const addForm = document.getElementById('adm-add-product-form');
      const tbody = document.getElementById('adm-catalog-body');

      if (addForm && !addForm.dataset.bound) {
        addForm.dataset.bound = '1';
        addForm.addEventListener('submit', e => {
          e.preventDefault();
          const name = document.getElementById('adm-np-name')?.value.trim();
          const subtitle = document.getElementById('adm-np-subtitle')?.value.trim() || 'Sculpted Matte Shade';
          const wood = document.getElementById('adm-np-wood')?.value.trim() || 'Solid American Walnut';
          const price = Math.max(1000, parseInt(document.getElementById('adm-np-price')?.value || '14500', 10));
          const stock = Math.max(0, parseInt(document.getElementById('adm-np-stock')?.value || '25', 10));
          const edition = document.getElementById('adm-np-edition')?.value.trim() || 'Batch 06/50 · New Release';
          const desc = document.getElementById('adm-np-desc')?.value.trim() || 'Hand-turned hardwood lamp crafted in our Chattogram studio.';
          if (!name) return;

          const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '-' + Math.floor(10 + Math.random() * 89);
          const customList = readJson(STORAGE.CUSTOM_PRODS, []);
          customList.unshift({
            id: slug,
            name,
            subtitle,
            wood,
            price,
            remaining: stock,
            totalEditions: stock,
            remainingText: stock === 0 ? 'Sold Out' : `Only ${stock} Left`,
            status: stock === 0 ? 'closed' : 'available',
            edition,
            kelvin: '2200K Warm Amber',
            description: desc
          });
          writeJson(STORAGE.CUSTOM_PRODS, customList);
          if (window.MHASMIC_CATALOG && window.MHASMIC_CATALOG.applyOverrides) window.MHASMIC_CATALOG.applyOverrides();
          addForm.reset();
          flashStatus('adm-add-prod-status', `✓ Published "${name}" to live Collection!`);
          renderProducts();
          renderOverview();
        });
      }

      if (!tbody || !window.MHASMIC_CATALOG) return;
      const catalog = window.MHASMIC_CATALOG.getAll(true);
      const delIds = readJson(STORAGE.DELETED_PRODS, []);

      tbody.innerHTML = catalog.map(item => {
        const isDel = Array.isArray(delIds) && delIds.includes(item.id);
        return `
          <tr data-prod-id="${escHtml(item.id)}"${isDel ? ' style="opacity:0.55;"' : ''}>
            <td>
              <input type="text" class="checkout-input adm-cn-input adm-name-inp" value="${escHtml(item.name)}" aria-label="Lamp title" />
              <small>${escHtml(item.edition)} ${item.isCustom ? '· Custom CMS' : ''}</small>
            </td>
            <td><input type="number" min="1000" step="500" class="checkout-input adm-num-input adm-price-inp" value="${Number(item.price) || 0}" /></td>
            <td><input type="number" min="0" max="500" class="checkout-input adm-num-input adm-stock-inp" value="${Number(item.remaining) || 0}" /></td>
            <td>
              <select class="checkout-input checkout-select adm-mini-select adm-prod-status">
                <option value="available"${item.status === 'available' ? ' selected' : ''}>Available</option>
                <option value="closed"${item.status === 'closed' ? ' selected' : ''}>Sold Out</option>
                <option value="upcoming"${item.status === 'upcoming' ? ' selected' : ''}>Coming Soon</option>
              </select>
            </td>
            <td>
              <div class="adm-row-btns">
                <button type="button" class="btn-primary btn--small adm-save-prod-btn">Save</button>
                <button type="button" class="btn-secondary btn--small adm-del-prod-btn">${isDel ? 'Restore' : 'Hide'}</button>
              </div>
            </td>
          </tr>
        `;
      }).join('');

      tbody.querySelectorAll('.adm-save-prod-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const row = btn.closest('tr');
          const id = row.dataset.prodId;
          const name = row.querySelector('.adm-name-inp').value.trim();
          const price = parseInt(row.querySelector('.adm-price-inp').value, 10) || 14500;
          const remaining = Math.max(0, parseInt(row.querySelector('.adm-stock-inp').value, 10) || 0);
          const status = row.querySelector('.adm-prod-status').value;

          const ov = readJson(STORAGE.CAT_OV, {});
          ov[id] = { ...(ov[id] || {}), name, price, remaining, status };
          writeJson(STORAGE.CAT_OV, ov);
          if (window.MHASMIC_CATALOG.applyOverrides) window.MHASMIC_CATALOG.applyOverrides();
          btn.textContent = 'Saved ✓';
          setTimeout(() => { btn.textContent = 'Save'; renderProducts(); renderOverview(); }, 1000);
        });
      });

      tbody.querySelectorAll('.adm-del-prod-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = btn.closest('tr').dataset.prodId;
          const cur = readJson(STORAGE.DELETED_PRODS, []);
          const set = new Set(Array.isArray(cur) ? cur : []);
          if (set.has(id)) set.delete(id);
          else set.add(id);
          writeJson(STORAGE.DELETED_PRODS, Array.from(set));
          if (window.MHASMIC_CATALOG.applyOverrides) window.MHASMIC_CATALOG.applyOverrides();
          renderProducts();
        });
      });
    }

    // 5. Pages & Content CMS
    function renderCms() {
      const form = document.getElementById('adm-cms-form');
      const resetBtn = document.getElementById('adm-cms-reset');
      if (!form) return;

      const cms = readJson(STORAGE.SITE_CMS, {});
      const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v || ''; };
      const chk = document.getElementById('cms-ann-enabled');
      if (chk) chk.checked = Boolean(cms.announcementEnabled);
      setVal('cms-ann-text', cms.announcementText || 'Free Courier in Chattogram · Batch 04 Open Now');
      setVal('cms-hero-title', cms.heroTitle || '');
      setVal('cms-hero-sub', cms.heroSubtitle || '');
      setVal('cms-hero-cta', cms.heroCta || '');
      setVal('cms-about-lead', cms.aboutLead || '');
      setVal('cms-footer-email', cms.contactEmail || 'concierge@mhasmic.com');
      setVal('cms-footer-loc', cms.contactLocation || 'Chattogram, Bangladesh');
      setVal('cms-footer-copy', cms.copyrightText || '© 2026 mhasmic. Artisan-made. Limited edition.');

      if (!form.dataset.bound) {
        form.dataset.bound = '1';
        form.addEventListener('submit', e => {
          e.preventDefault();
          writeJson(STORAGE.SITE_CMS, {
            announcementEnabled: Boolean(document.getElementById('cms-ann-enabled')?.checked),
            announcementText: document.getElementById('cms-ann-text')?.value.trim(),
            heroTitle: document.getElementById('cms-hero-title')?.value.trim(),
            heroSubtitle: document.getElementById('cms-hero-sub')?.value.trim(),
            heroCta: document.getElementById('cms-hero-cta')?.value.trim(),
            aboutLead: document.getElementById('cms-about-lead')?.value.trim(),
            contactEmail: document.getElementById('cms-footer-email')?.value.trim(),
            contactLocation: document.getElementById('cms-footer-loc')?.value.trim(),
            copyrightText: document.getElementById('cms-footer-copy')?.value.trim()
          });
          flashStatus('adm-cms-status', '✓ Pages & Announcement published live to Storefront!');
        });
      }
      if (resetBtn && !resetBtn.dataset.bound) {
        resetBtn.dataset.bound = '1';
        resetBtn.addEventListener('click', () => {
          try { localStorage.removeItem(STORAGE.SITE_CMS); } catch (e) {}
          flashStatus('adm-cms-status', 'Restored default studio page text.');
          renderCms();
        });
      }
    }

    // 6. Appearance & Additional CSS
    function renderAppearance() {
      const form = document.getElementById('adm-appearance-form');
      if (!form) return;
      const theme = readJson(STORAGE.THEME_CMS, { accentColor: '#D97532', showWaitlist: true, customCss: '' });
      const accInput = document.getElementById('thm-accent-color');
      const wlChk = document.getElementById('thm-show-waitlist');
      const cssInput = document.getElementById('thm-custom-css');
      if (accInput) accInput.value = theme.accentColor || '#D97532';
      if (wlChk) wlChk.checked = theme.showWaitlist !== false;
      if (cssInput) cssInput.value = theme.customCss || '';

      document.querySelectorAll('[data-accent-preset]').forEach(btn => {
        if (!btn.dataset.bound) {
          btn.dataset.bound = '1';
          btn.addEventListener('click', () => {
            if (accInput) accInput.value = btn.getAttribute('data-accent-preset');
          });
        }
      });

      if (!form.dataset.bound) {
        form.dataset.bound = '1';
        form.addEventListener('submit', e => {
          e.preventDefault();
          const nextTheme = {
            accentColor: accInput ? accInput.value.trim() : '#D97532',
            showWaitlist: wlChk ? wlChk.checked : true,
            customCss: cssInput ? cssInput.value : ''
          };
          writeJson(STORAGE.THEME_CMS, nextTheme);
          if (window.MhasmicUtils && typeof window.MhasmicUtils.applyAccentColor === 'function') {
            window.MhasmicUtils.applyAccentColor(nextTheme.accentColor);
          } else {
            document.documentElement.style.setProperty('--amber', nextTheme.accentColor);
          }
          flashStatus('adm-appearance-status', '✓ Theme Accent & Custom CSS saved!');
        });
      }
    }

    // 7. Marketing & Coupons
    function renderPromos() {
      const tbody = document.getElementById('adm-promos-body');
      const form = document.getElementById('adm-promo-form');
      if (!tbody) return;

      const defaults = {
        MHASMIC10: { code: 'MHASMIC10', type: 'pct', rate: 0.10, minSubtotal: 0, label: '10% off', active: true },
        EID10: { code: 'EID10', type: 'pct', rate: 0.10, minSubtotal: 0, label: '10% off', active: true },
        WELCOME5: { code: 'WELCOME5', type: 'pct', rate: 0.05, minSubtotal: 0, label: '5% off', active: true }
      };
      const ov = readJson(STORAGE.PROMO_OV, {});
      const merged = { ...defaults, ...(ov && typeof ov === 'object' ? ov : {}) };
      Object.keys(merged).forEach(k => { if (merged[k].deleted) delete merged[k]; });

      tbody.innerHTML = Object.keys(merged).map(code => {
        const p = merged[code];
        const active = p.active !== false;
        const valText = p.type === 'flat' ? `${formatBdt(p.rate)} Fixed Off` : `${Math.round((p.rate || 0) * 100)}% Off`;
        const minTxt = p.minSubtotal > 0 ? ` · Min ${formatBdt(p.minSubtotal)}` : '';
        return `
          <tr>
            <td><strong>${escHtml(code)}</strong></td>
            <td>${valText}<br /><small>${minTxt || 'No minimum'}</small></td>
            <td><span class="acc-status-pill" data-tone="${active ? 'done' : 'cancelled'}">${active ? 'Active' : 'Paused'}</span></td>
            <td>
              <div class="adm-row-btns">
                <button type="button" class="btn-secondary btn--small adm-toggle-promo" data-code="${escHtml(code)}">${active ? 'Pause' : 'Activate'}</button>
                <button type="button" class="btn-secondary btn--small adm-del-promo" data-code="${escHtml(code)}">Delete</button>
              </div>
            </td>
          </tr>
        `;
      }).join('');

      tbody.querySelectorAll('.adm-toggle-promo').forEach(btn => {
        btn.addEventListener('click', () => {
          const code = btn.dataset.code;
          const curOv = readJson(STORAGE.PROMO_OV, {});
          curOv[code] = { ...merged[code], active: merged[code].active === false };
          writeJson(STORAGE.PROMO_OV, curOv);
          renderPromos();
        });
      });

      tbody.querySelectorAll('.adm-del-promo').forEach(btn => {
        btn.addEventListener('click', () => {
          const code = btn.dataset.code;
          const curOv = readJson(STORAGE.PROMO_OV, {});
          curOv[code] = { deleted: true };
          writeJson(STORAGE.PROMO_OV, curOv);
          renderPromos();
        });
      });

      if (form && !form.dataset.bound) {
        form.dataset.bound = '1';
        form.addEventListener('submit', e => {
          e.preventDefault();
          const code = String(document.getElementById('adm-new-promo-code')?.value || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
          const type = document.getElementById('adm-new-promo-type')?.value || 'pct';
          const amt = Math.max(1, parseFloat(document.getElementById('adm-new-promo-amt')?.value || '10'));
          const minSub = Math.max(0, parseInt(document.getElementById('adm-new-promo-min')?.value || '0', 10));
          if (!code) return;
          const rate = type === 'flat' ? Math.round(amt) : Math.min(0.8, amt / 100);
          const curOv = readJson(STORAGE.PROMO_OV, {});
          curOv[code] = {
            code,
            type,
            rate,
            minSubtotal: minSub,
            label: type === 'flat' ? `${formatBdt(rate)} off` : `${Math.round(rate * 100)}% off`,
            active: true
          };
          writeJson(STORAGE.PROMO_OV, curOv);
          form.reset();
          renderPromos();
        });
      }
    }

    // 8. Shipping & Payments Configuration
    function renderShipping() {
      const form = document.getElementById('adm-shipping-form');
      if (!form) return;
      const cfg = readJson(STORAGE.SHIPPING, {
        ctgStdCost: 0,
        ctgExpressCost: 150,
        nationwideCost: 0,
        freeThreshold: 0,
        enableCod: true,
        enableMfs: true,
        enableCard: true
      });

      const setV = (id, v) => { const el = document.getElementById(id); if (el) el.value = String(v); };
      const setC = (id, b) => { const el = document.getElementById(id); if (el) el.checked = b !== false; };
      setV('shp-ctg-std', cfg.ctgStdCost);
      setV('shp-ctg-exp', cfg.ctgExpressCost);
      setV('shp-nation', cfg.nationwideCost);
      setV('shp-free-thresh', cfg.freeThreshold);
      setC('shp-en-cod', cfg.enableCod);
      setC('shp-en-mfs', cfg.enableMfs);
      setC('shp-en-card', cfg.enableCard);

      if (!form.dataset.bound) {
        form.dataset.bound = '1';
        form.addEventListener('submit', e => {
          e.preventDefault();
          writeJson(STORAGE.SHIPPING, {
            ctgStdCost: Math.max(0, parseInt(document.getElementById('shp-ctg-std')?.value || '0', 10)),
            ctgExpressCost: Math.max(0, parseInt(document.getElementById('shp-ctg-exp')?.value || '150', 10)),
            nationwideCost: Math.max(0, parseInt(document.getElementById('shp-nation')?.value || '0', 10)),
            freeThreshold: Math.max(0, parseInt(document.getElementById('shp-free-thresh')?.value || '0', 10)),
            enableCod: Boolean(document.getElementById('shp-en-cod')?.checked),
            enableMfs: Boolean(document.getElementById('shp-en-mfs')?.checked),
            enableCard: Boolean(document.getElementById('shp-en-card')?.checked)
          });
          flashStatus('adm-shipping-status', '✓ Shipping rates & payment options saved for Checkout!');
        });
      }
    }

    // 9. Verify Lamp Vault Registry & Service Bookings
    function renderVault() {
      const form = document.getElementById('adm-vault-form');
      const serialsTbody = document.getElementById('adm-vault-body');
      const reqsList = document.getElementById('adm-vault-reqs-list');

      const prodSel = document.getElementById('vlt-catalog-id');
      if (prodSel && window.MHASMIC_CATALOG && !prodSel.dataset.loaded) {
        prodSel.dataset.loaded = '1';
        prodSel.innerHTML = window.MHASMIC_CATALOG.getAll().map(p =>
          `<option value="${escHtml(p.id)}">${escHtml(p.name)}</option>`
        ).join('');
      }

      if (form && !form.dataset.bound) {
        form.dataset.bound = '1';
        form.addEventListener('submit', e => {
          e.preventDefault();
          const code = String(document.getElementById('vlt-code')?.value || '').trim().toUpperCase();
          const catId = document.getElementById('vlt-catalog-id')?.value || 'lumina-sahara';
          const edLabel = document.getElementById('vlt-edition')?.value.trim() || 'Batch 20/100';
          const timber = document.getElementById('vlt-timber')?.value.trim() || 'American Walnut · Chattogram';
          const status = document.getElementById('vlt-status')?.value || 'Verified Authentic Lamp';
          if (!code) return;

          const cur = readJson(STORAGE.VAULT_RECS, {});
          cur[code] = {
            code,
            catalogId: catId,
            editionLabel: edLabel,
            statusLabel: status,
            timberLot: timber,
            shadeBatch: 'Translucent Matte Shade',
            ledSpec: '16.7M Color LEDs · Warm 2200K',
            controlSpec: 'Base Power Switch · Dual Touch',
            certId: `MHAS-${code} · Chattogram Studio`,
            completedSteps: status.includes('Verified') ? 5 : 2,
            activeStep: status.includes('Verified') ? -1 : 2,
            dates: ['Logged in Chattogram', 'Hardwood turned & oiled', 'LED bench checked', 'Ready for customer', 'Active warranty']
          };
          writeJson(STORAGE.VAULT_RECS, cur);
          form.reset();
          flashStatus('adm-vault-status', `✓ Registered "${code}" — verify live on vault.html!`);
          renderVault();
        });
      }

      const recs = readJson(STORAGE.VAULT_RECS, {});
      if (serialsTbody) {
        const keys = Object.keys(recs || {});
        serialsTbody.innerHTML = !keys.length
          ? '<tr><td colspan="4" class="adm-empty-cell">Default 5 built-in serials active (MHA-SAHARA-014, UMBRA-007, etc.). Add custom QR serials above.</td></tr>'
          : keys.map(k => {
            const r = recs[k];
            return `
              <tr>
                <td><strong>${escHtml(r.code)}</strong></td>
                <td>${escHtml(r.editionLabel)} · ${escHtml(r.timberLot)}</td>
                <td>${escHtml(r.statusLabel)}</td>
                <td><button type="button" class="btn-secondary btn--small adm-del-serial" data-code="${escHtml(r.code)}">Delete</button></td>
              </tr>
            `;
          }).join('');

        serialsTbody.querySelectorAll('.adm-del-serial').forEach(btn => {
          btn.addEventListener('click', () => {
            const cur = readJson(STORAGE.VAULT_RECS, {});
            delete cur[btn.dataset.code];
            writeJson(STORAGE.VAULT_RECS, cur);
            renderVault();
          });
        });
      }

      const reqs = readJson(STORAGE.VAULT_REQS, []);
      if (reqsList) {
        reqsList.innerHTML = (!Array.isArray(reqs) || !reqs.length)
          ? '<p class="adm-empty-note">No Vault Care or Re-Registration tickets yet.</p>'
          : reqs.map(q => `
            <div class="adm-wait-row">
              <div><strong>${escHtml(q.ticket)}</strong> · ${escHtml(q.serial)}<br /><small>${escHtml(q.serviceType)} · ${escHtml(q.email || '')}</small></div>
              <span class="acc-status-pill">${escHtml(q.status || 'Open')}</span>
            </div>
          `).join('');
      }
    }

    // 10. Users & Roles Directory
    function renderUsers() {
      const tbody = document.getElementById('adm-customers-body');
      const addForm = document.getElementById('adm-add-user-form');
      const auth = window.mhasmicAuth;
      if (!auth) return;

      if (addForm && !addForm.dataset.bound) {
        addForm.dataset.bound = '1';
        addForm.addEventListener('submit', e => {
          e.preventDefault();
          const name = document.getElementById('usr-new-name')?.value.trim();
          const email = document.getElementById('usr-new-email')?.value.trim().toLowerCase();
          const phone = document.getElementById('usr-new-phone')?.value.trim();
          const role = document.getElementById('usr-new-role')?.value || 'customer';
          const pass = document.getElementById('usr-new-pass')?.value || 'Mhasmic@2026';
          if (!name || !email) return;

          const users = auth.getUsers();
          if (users.some(u => String(u.email).toLowerCase() === email)) {
            flashStatus('adm-user-status', 'Email already registered.', true);
            return;
          }
          users.unshift({
            id: 'usr-' + Date.now(),
            name,
            email,
            phone,
            password: pass,
            role,
            city: 'Chattogram',
            createdAt: new Date().toISOString()
          });
          auth.saveUsers(users);
          addForm.reset();
          flashStatus('adm-user-status', `✓ Added user ${name} (${role}).`);
          renderUsers();
        });
      }

      if (!tbody) return;
      const users = auth.getUsers();
      const orders = readJson(STORAGE.ORDERS, []);
      const me = auth.getSession();

      tbody.innerHTML = users.map(u => {
        const userEmail = String(u.email || '').toLowerCase();
        const myOrds = Array.isArray(orders) ? orders.filter(o => String(o.customer?.email || '').toLowerCase() === userEmail) : [];
        const spent = myOrds.reduce((s, o) => s + (Number(o.total) || 0), 0);
        const isSelf = me && String(me.email).toLowerCase() === userEmail;
        return `
          <tr>
            <td><strong>${escHtml(u.name)}</strong><br /><small>${escHtml(u.email)}</small></td>
            <td>${escHtml(u.phone || '—')}<br /><small>${escHtml(u.city || 'Chattogram')}</small></td>
            <td>
              <select class="checkout-input checkout-select adm-mini-select adm-user-role-sel" data-email="${escHtml(u.email)}"${isSelf ? ' disabled' : ''}>
                <option value="customer"${u.role === 'customer' ? ' selected' : ''}>Customer</option>
                <option value="editor"${u.role === 'editor' ? ' selected' : ''}>Studio Editor</option>
                <option value="admin"${u.role === 'admin' ? ' selected' : ''}>Admin</option>
              </select>
            </td>
            <td>${myOrds.length} (${formatBdt(spent)})</td>
            <td>${isSelf ? '<small>Current Session</small>' : `<button type="button" class="btn-secondary btn--small adm-del-user" data-email="${escHtml(u.email)}">Delete</button>`}</td>
          </tr>
        `;
      }).join('');

      tbody.querySelectorAll('.adm-user-role-sel').forEach(sel => {
        sel.addEventListener('change', () => {
          const all = auth.getUsers();
          const u = all.find(x => x.email === sel.dataset.email);
          if (u) {
            u.role = sel.value;
            auth.saveUsers(all);
          }
        });
      });

      tbody.querySelectorAll('.adm-del-user').forEach(btn => {
        btn.addEventListener('click', () => {
          const filtered = auth.getUsers().filter(x => x.email !== btn.dataset.email);
          auth.saveUsers(filtered);
          renderUsers();
        });
      });
    }

    // 11. Inbox & Waitlist
    function renderInbox() {
      const inqWrap = document.getElementById('adm-inquiries-list');
      const waitWrap = document.getElementById('adm-waitlist-list');
      const inqs = readJson(STORAGE.INQUIRIES, []);
      const waits = readJson(STORAGE.WAITLIST, []);

      if (inqWrap) {
        inqWrap.innerHTML = (!Array.isArray(inqs) || !inqs.length)
          ? '<p class="adm-empty-note">No Contact or Custom Wood messages saved yet.</p>'
          : inqs.map((q, idx) => `
            <article class="adm-msg-card">
              <div class="adm-msg-card__head">
                <strong>${escHtml(q.name)} · ${escHtml(q.topicLabel || q.topic || 'General')}</strong>
                <span>${escHtml(q.status || 'New')}</span>
              </div>
              <p>${escHtml(q.message)}</p>
              <div class="adm-msg-card__foot">
                <small>${escHtml(q.phone || '')} · ${escHtml(q.city || 'Chattogram')}${q.wood ? ' · ' + escHtml(q.wood) : ''}</small>
                <div style="display:flex; gap:0.4rem;">
                  <button type="button" class="btn-secondary btn--small adm-toggle-inq" data-idx="${idx}">${q.status === 'Replied' ? 'Mark New' : 'Mark Replied'}</button>
                  <button type="button" class="btn-secondary btn--small adm-del-inq" data-idx="${idx}">Delete</button>
                </div>
              </div>
            </article>
          `).join('');

        inqWrap.querySelectorAll('.adm-toggle-inq').forEach(btn => {
          btn.addEventListener('click', () => {
            const list = readJson(STORAGE.INQUIRIES, []);
            const i = parseInt(btn.dataset.idx, 10);
            if (list[i]) {
              list[i].status = list[i].status === 'Replied' ? 'New' : 'Replied';
              writeJson(STORAGE.INQUIRIES, list);
              renderInbox();
            }
          });
        });

        inqWrap.querySelectorAll('.adm-del-inq').forEach(btn => {
          btn.addEventListener('click', () => {
            const list = readJson(STORAGE.INQUIRIES, []);
            list.splice(parseInt(btn.dataset.idx, 10), 1);
            writeJson(STORAGE.INQUIRIES, list);
            renderInbox();
            renderOverview();
          });
        });
      }

      if (waitWrap) {
        waitWrap.innerHTML = (!Array.isArray(waits) || !waits.length)
          ? '<p class="adm-empty-note">No early-access signups saved yet.</p>'
          : waits.map((w, idx) => `
            <div class="adm-wait-row">
              <div><strong>${escHtml(w.email)}</strong><br /><small>${formatDate(w.requestedAt)}</small></div>
              <button type="button" class="btn-secondary btn--small adm-del-wait" data-idx="${idx}">×</button>
            </div>
          `).join('');

        waitWrap.querySelectorAll('.adm-del-wait').forEach(btn => {
          btn.addEventListener('click', () => {
            const list = readJson(STORAGE.WAITLIST, []);
            list.splice(parseInt(btn.dataset.idx, 10), 1);
            writeJson(STORAGE.WAITLIST, list);
            renderInbox();
            renderOverview();
          });
        });
      }

      const addWaitForm = document.getElementById('adm-add-wait-form');
      if (addWaitForm && !addWaitForm.dataset.bound) {
        addWaitForm.dataset.bound = '1';
        addWaitForm.addEventListener('submit', e => {
          e.preventDefault();
          const email = document.getElementById('adm-add-wait-email')?.value.trim();
          if (!email) return;
          const cur = readJson(STORAGE.WAITLIST, []);
          cur.unshift({ email, requestedAt: new Date().toISOString() });
          writeJson(STORAGE.WAITLIST, cur);
          addWaitForm.reset();
          renderInbox();
          renderOverview();
        });
      }

      const exportBtn = document.getElementById('adm-export-waitlist');
      if (exportBtn && !exportBtn.dataset.bound) {
        exportBtn.dataset.bound = '1';
        exportBtn.addEventListener('click', () => {
          const rows = [['Email', 'Requested At']].concat((readJson(STORAGE.WAITLIST, []) || []).map(w => [w.email, w.requestedAt || '']));
          const csv = rows.map(r => r.map(v => `"${String(v || '').replace(/"/g, '""')}"`).join(',')).join('\n');
          const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = 'mhasmic-waitlist.csv';
          a.click();
          setTimeout(() => URL.revokeObjectURL(url), 1000);
        });
      }
    }

    // 12. Settings, SEO, Maintenance & Backup / Factory Reset
    function renderSettings() {
      const form = document.getElementById('adm-settings-form');
      const exportAllBtn = document.getElementById('adm-export-backup');
      const topExportBtn = document.getElementById('adm-topbar-backup');
      const importInput = document.getElementById('adm-import-backup');
      const resetAllBtn = document.getElementById('adm-factory-reset');

      const st = readJson(STORAGE.SETTINGS, { siteTitle: 'mhasmic | Sculpted Light & Form', maintenanceMode: false, maintenanceMsg: '' });
      const tInput = document.getElementById('set-site-title');
      const mChk = document.getElementById('set-maint-mode');
      const mMsg = document.getElementById('set-maint-msg');
      if (tInput) tInput.value = st.siteTitle || 'mhasmic | Sculpted Light & Form';
      if (mChk) mChk.checked = Boolean(st.maintenanceMode);
      if (mMsg) mMsg.value = st.maintenanceMsg || '';

      if (form && !form.dataset.bound) {
        form.dataset.bound = '1';
        form.addEventListener('submit', e => {
          e.preventDefault();
          writeJson(STORAGE.SETTINGS, {
            siteTitle: tInput ? tInput.value.trim() : '',
            maintenanceMode: mChk ? mChk.checked : false,
            maintenanceMsg: mMsg ? mMsg.value.trim() : ''
          });
          flashStatus('adm-settings-status', '✓ Site SEO & Maintenance settings updated!');
        });
      }

      const triggerFullBackup = () => {
        const dump = {};
        Object.keys(localStorage).forEach(k => {
          if (k.startsWith('mhasmic_')) {
            try { dump[k] = JSON.parse(localStorage.getItem(k)); } catch (e) { dump[k] = localStorage.getItem(k); }
          }
        });
        const blob = new Blob([JSON.stringify(dump, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `mhasmic-store-backup-${new Date().toISOString().slice(0, 10)}.json`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      };

      if (exportAllBtn && !exportAllBtn.dataset.bound) {
        exportAllBtn.dataset.bound = '1';
        exportAllBtn.addEventListener('click', triggerFullBackup);
      }
      if (topExportBtn && !topExportBtn.dataset.bound) {
        topExportBtn.dataset.bound = '1';
        topExportBtn.addEventListener('click', triggerFullBackup);
      }

      if (importInput && !importInput.dataset.bound) {
        importInput.dataset.bound = '1';
        importInput.addEventListener('change', () => {
          const file = importInput.files && importInput.files[0];
          if (!file) return;
          const reader = new FileReader();
          reader.onload = () => {
            try {
              const parsed = JSON.parse(reader.result);
              if (!parsed || typeof parsed !== 'object') throw new Error('Invalid');
              Object.keys(parsed).forEach(k => {
                if (k.startsWith('mhasmic_')) {
                  localStorage.setItem(k, typeof parsed[k] === 'string' ? parsed[k] : JSON.stringify(parsed[k]));
                }
              });
              flashStatus('adm-settings-status', '✓ Backup restored! Reloading workspace…');
              setTimeout(() => window.location.reload(), 900);
            } catch (err) {
              flashStatus('adm-settings-status', 'Could not read JSON backup file.', true);
            }
          };
          reader.readAsText(file);
        });
      }

      if (resetAllBtn && !resetAllBtn.dataset.bound) {
        resetAllBtn.dataset.bound = '1';
        resetAllBtn.addEventListener('click', () => {
          Object.keys(localStorage).forEach(k => {
            if (k.startsWith('mhasmic_') && k !== STORAGE.USERS && k !== 'mhasmic_session') {
              localStorage.removeItem(k);
            }
          });
          flashStatus('adm-settings-status', '✓ Store overrides reset to defaults! Reloading…');
          setTimeout(() => window.location.reload(), 900);
        });
      }
    }

    renderOverview();
    renderOrders();
    renderProducts();
    renderCms();
    renderAppearance();
    renderPromos();
    renderShipping();
    renderVault();
    renderUsers();
    renderInbox();
    renderSettings();
  }

  window.mhasmicAdminCms = {
    mount: mountAdminCms
  };
})(window);
