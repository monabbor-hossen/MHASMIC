/**
 * mhasmic — Customer & Studio Admin Authentication Controller (Frontend Demo)
 * Manages registration, sign-in, session persistence, saved Bangladesh
 * delivery addresses, and role-based Studio Admin portal access via localStorage.
 */
(function (window) {
  'use strict';

  const KEYS = {
    USERS: 'mhasmic_users',
    SESSION: 'mhasmic_session',
    STOCK_OVERRIDES: 'mhasmic_stock_overrides'
  };

  const DEMO_ACCOUNTS = [
    {
      id: 'usr-demo-customer',
      name: 'Araf Rahman',
      email: 'araf.ctg@mhasmic-demo.com',
      phone: '01711-000111',
      password: 'Mhasmic@2026',
      role: 'customer',
      address: 'House 24, Road 3, Nasirabad Housing Society',
      apartment: 'Suite 4B',
      city: 'Chattogram',
      postal: '4203',
      zone: 'Inside Chattogram',
      createdAt: '2026-11-18T10:30:00.000Z'
    },
    {
      id: 'usr-studio-admin',
      name: 'Tariq Mahmud (Chattogram Studio)',
      email: 'studio@mhasmic.com',
      phone: '01811-000000',
      password: 'Chattogram@2026',
      role: 'admin',
      address: 'Nasirabad Housing Society Workshop',
      apartment: 'Ground Floor Studio',
      city: 'Chattogram',
      postal: '4203',
      zone: 'Inside Chattogram',
      createdAt: '2026-01-01T00:00:00.000Z'
    }
  ];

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

  function writeJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {}
  }

  function getUsers() {
    const stored = readJson(KEYS.USERS, []);
    const list = Array.isArray(stored) ? [...stored] : [];
    let seeded = false;
    DEMO_ACCOUNTS.forEach(demo => {
      if (!list.some(u => u && String(u.email).toLowerCase() === demo.email.toLowerCase())) {
        list.push({ ...demo });
        seeded = true;
      }
    });
    if (seeded) writeJson(KEYS.USERS, list);
    return list;
  }

  function getSession() {
    const s = readJson(KEYS.SESSION, null);
    if (!s || !s.email) return null;
    const users = getUsers();
    const fresh = users.find(u => u && String(u.email).toLowerCase() === String(s.email).toLowerCase());
    if (!fresh) return null;
    const safeUser = { ...fresh };
    delete safeUser.password;
    return safeUser;
  }

  function setSession(user) {
    if (!user) {
      try { localStorage.removeItem(KEYS.SESSION); } catch (e) {}
      syncNavAccountIndicators();
      return;
    }
    writeJson(KEYS.SESSION, {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role || 'customer',
      signedInAt: new Date().toISOString()
    });
    syncNavAccountIndicators();
  }

  function isValidBdPhone(raw) {
    const digits = String(raw || '').replace(/\D/g, '');
    return /^(?:880)?0?1[3-9]\d{8}$/.test(digits);
  }

  function login(identifier, password) {
    const cleanId = String(identifier || '').trim().toLowerCase();
    const cleanDigits = cleanId.replace(/\D/g, '');
    const users = getUsers();

    const user = users.find(u => {
      if (!u) return false;
      const emailMatch = String(u.email || '').toLowerCase() === cleanId;
      const phoneDigits = String(u.phone || '').replace(/\D/g, '');
      const phoneMatch = cleanDigits.length >= 10 && phoneDigits.endsWith(cleanDigits.slice(-10));
      return emailMatch || phoneMatch;
    });

    if (!user || user.password !== String(password || '')) {
      return { ok: false, message: 'Incorrect email/phone or password. Please check and try again.' };
    }

    setSession(user);
    return { ok: true, user: getSession() };
  }

  function register(payload) {
    const name = String(payload.name || '').trim();
    const email = String(payload.email || '').trim().toLowerCase();
    const phone = String(payload.phone || '').trim();
    const city = String(payload.city || 'Chattogram').trim();
    const address = String(payload.address || '').trim();
    const password = String(payload.password || '');
    const confirm = String(payload.confirmPassword || '');

    if (!name) return { ok: false, field: 'reg-name', message: 'Please enter your full name.' };
    if (!isValidBdPhone(phone)) return { ok: false, field: 'reg-phone', message: 'Enter a valid 11-digit Bangladesh mobile number.' };
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, field: 'reg-email', message: 'Please enter a valid email address.' };
    if (password.length < 6) return { ok: false, field: 'reg-password', message: 'Password must be at least 6 characters.' };
    if (password !== confirm) return { ok: false, field: 'reg-confirm', message: 'Passwords do not match.' };

    const users = getUsers();
    if (users.some(u => u && String(u.email).toLowerCase() === email)) {
      return { ok: false, field: 'reg-email', message: 'An account with this email already exists. Try signing in.' };
    }

    const newUser = {
      id: 'usr-' + Date.now(),
      name,
      email,
      phone,
      password,
      role: 'customer',
      address,
      apartment: '',
      city,
      postal: city === 'Chattogram' ? '4203' : (city === 'Dhaka' ? '1212' : ''),
      zone: city === 'Chattogram' ? 'Inside Chattogram' : 'Outside Chattogram',
      createdAt: new Date().toISOString()
    };

    users.unshift(newUser);
    writeJson(KEYS.USERS, users);
    setSession(newUser);
    return { ok: true, user: getSession() };
  }

  function updateProfile(updates) {
    const session = getSession();
    if (!session) return { ok: false, message: 'Not signed in.' };

    const users = getUsers();
    const idx = users.findIndex(u => u && String(u.email).toLowerCase() === String(session.email).toLowerCase());
    if (idx === -1) return { ok: false, message: 'Account not found.' };

    const target = users[idx];
    if (updates.name !== undefined) target.name = String(updates.name).trim() || target.name;
    if (updates.phone !== undefined) target.phone = String(updates.phone).trim();
    if (updates.address !== undefined) target.address = String(updates.address).trim();
    if (updates.apartment !== undefined) target.apartment = String(updates.apartment).trim();
    if (updates.city !== undefined) {
      target.city = String(updates.city).trim() || 'Chattogram';
      target.zone = target.city === 'Chattogram' ? 'Inside Chattogram' : 'Outside Chattogram';
    }
    if (updates.postal !== undefined) target.postal = String(updates.postal).trim();
    if (updates.newPassword) {
      if (String(updates.newPassword).length < 6) {
        return { ok: false, message: 'New password must be at least 6 characters.' };
      }
      target.password = String(updates.newPassword);
    }

    users[idx] = target;
    writeJson(KEYS.USERS, users);
    setSession(target);
    return { ok: true, user: getSession(), message: 'Profile saved.' };
  }

  function logout() {
    setSession(null);
  }

  function escHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatBdt(amount) {
    return '৳ ' + (Number(amount) || 0).toLocaleString('en-US', { minimumFractionDigits: 0 });
  }

  function syncNavAccountIndicators() {
    const session = getSession();
    const isSignedIn = Boolean(session);
    const firstName = session && session.name ? session.name.split(' ')[0] : '';

    document.querySelectorAll('.nav__account-link').forEach(link => {
      link.classList.toggle('is-signed-in', isSignedIn);
      link.setAttribute('aria-label', isSignedIn ? `Account — ${firstName}` : 'Sign in or view account');
      link.setAttribute('title', isSignedIn ? `Signed in as ${session.name}` : 'Account / Sign In');
      if (session && session.role === 'admin' && link.dataset.adminRedirect !== 'false') {
        link.href = 'account.html';
      }
      const badge = link.querySelector('.nav__account-dot');
      if (badge) badge.hidden = !isSignedIn;
    });

    document.querySelectorAll('.mobile-nav__account-link').forEach(link => {
      link.textContent = isSignedIn ? `Account (${firstName})` : 'Sign In / Account';
    });
  }

  /* ─────────────────────────────────────────
     CUSTOMER ACCOUNT PAGE CONTROLLER (account.html)
  ───────────────────────────────────────── */
  function initAccountPage() {
    const guestView = document.getElementById('auth-guest-view');
    const memberView = document.getElementById('auth-member-view');
    if (!guestView || !memberView) return;

    const tabLogin = document.getElementById('auth-tab-login');
    const tabRegister = document.getElementById('auth-tab-register');
    const loginForm = document.getElementById('auth-login-form');
    const regForm = document.getElementById('auth-register-form');
    const forgotBtn = document.getElementById('auth-forgot-btn');
    const forgotNotice = document.getElementById('auth-forgot-notice');
    const fillDemoBtn = document.getElementById('auth-fill-demo-btn');
    const loginErr = document.getElementById('auth-login-error');
    const regErr = document.getElementById('auth-reg-error');

    function setAuthTab(mode) {
      const isLogin = mode === 'login';
      if (tabLogin) {
        tabLogin.classList.toggle('is-active', isLogin);
        tabLogin.setAttribute('aria-selected', isLogin ? 'true' : 'false');
      }
      if (tabRegister) {
        tabRegister.classList.toggle('is-active', !isLogin);
        tabRegister.setAttribute('aria-selected', !isLogin ? 'true' : 'false');
      }
      if (loginForm) loginForm.hidden = !isLogin;
      if (regForm) regForm.hidden = isLogin;
      if (loginErr) loginErr.hidden = true;
      if (regErr) regErr.hidden = true;
      if (forgotNotice) forgotNotice.hidden = true;
    }

    if (tabLogin) tabLogin.addEventListener('click', () => setAuthTab('login'));
    if (tabRegister) tabRegister.addEventListener('click', () => setAuthTab('register'));

    // Password reveal toggles
    document.querySelectorAll('[data-toggle-pass]').forEach(btn => {
      btn.addEventListener('click', () => {
        const input = document.getElementById(btn.getAttribute('data-toggle-pass'));
        if (!input) return;
        const show = input.type === 'password';
        input.type = show ? 'text' : 'password';
        btn.textContent = show ? 'Hide' : 'Show';
        btn.setAttribute('aria-pressed', show ? 'true' : 'false');
      });
    });

    if (fillDemoBtn) {
      fillDemoBtn.addEventListener('click', () => {
        const em = document.getElementById('login-email');
        const pw = document.getElementById('login-password');
        if (em) em.value = DEMO_ACCOUNTS[0].email;
        if (pw) pw.value = DEMO_ACCOUNTS[0].password;
        if (loginErr) loginErr.hidden = true;
      });
    }

    if (forgotBtn && forgotNotice) {
      forgotBtn.addEventListener('click', () => {
        const emailVal = (document.getElementById('login-email')?.value || '').trim();
        forgotNotice.textContent = emailVal
          ? `Reset note: Use your registered password, or test the Demo Member button above for ${emailVal}.`
          : 'Enter your email above or click "Fill Demo Account" to test signing in immediately.';
        forgotNotice.hidden = false;
      });
    }

    function showBanner(el, msg) {
      if (!el) return;
      el.textContent = msg;
      el.hidden = false;
    }

    if (loginForm) {
      loginForm.addEventListener('submit', e => {
        e.preventDefault();
        if (loginErr) loginErr.hidden = true;
        const idVal = document.getElementById('login-email')?.value || '';
        const pwVal = document.getElementById('login-password')?.value || '';
        const res = login(idVal, pwVal);
        if (!res.ok) {
          showBanner(loginErr, res.message);
          return;
        }
        renderAccountView();
      });
    }

    if (regForm) {
      regForm.addEventListener('submit', e => {
        e.preventDefault();
        if (regErr) regErr.hidden = true;
        regForm.querySelectorAll('.is-invalid').forEach(el => el.classList.remove('is-invalid'));

        const res = register({
          name: document.getElementById('reg-name')?.value,
          phone: document.getElementById('reg-phone')?.value,
          email: document.getElementById('reg-email')?.value,
          city: document.getElementById('reg-city')?.value,
          address: document.getElementById('reg-address')?.value,
          password: document.getElementById('reg-password')?.value,
          confirmPassword: document.getElementById('reg-confirm')?.value
        });

        if (!res.ok) {
          if (res.field) document.getElementById(res.field)?.classList.add('is-invalid');
          showBanner(regErr, res.message);
          return;
        }
        renderAccountView();
      });
    }

    // Member Dashboard Panels & Actions
    const panelBtns = document.querySelectorAll('[data-acc-panel]');
    const panels = document.querySelectorAll('.acc-tab-panel');
    panelBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const targetId = btn.getAttribute('data-acc-panel');
        panelBtns.forEach(b => {
          const match = b === btn;
          b.classList.toggle('is-active', match);
          b.setAttribute('aria-pressed', match ? 'true' : 'false');
        });
        panels.forEach(p => {
          p.hidden = p.id !== targetId;
        });
      });
    });

    const profileForm = document.getElementById('acc-profile-form');
    const profileStatus = document.getElementById('acc-profile-status');
    if (profileForm) {
      profileForm.addEventListener('submit', e => {
        e.preventDefault();
        const res = updateProfile({
          name: document.getElementById('prof-name')?.value,
          phone: document.getElementById('prof-phone')?.value,
          city: document.getElementById('prof-city')?.value,
          postal: document.getElementById('prof-postal')?.value,
          address: document.getElementById('prof-address')?.value,
          apartment: document.getElementById('prof-apt')?.value
        });
        if (profileStatus) {
          profileStatus.textContent = res.ok ? '✓ Saved! Delivery info will pre-fill at checkout.' : res.message;
          profileStatus.dataset.tone = res.ok ? 'success' : 'error';
          profileStatus.hidden = false;
        }
        renderMemberHeader();
      });
    }

    const logoutBtn = document.getElementById('acc-logout-btn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => {
        logout();
        setAuthTab('login');
        renderAccountView();
      });
    }

    function renderMemberHeader() {
      const user = getSession();
      if (!user) return;
      const nameEl = document.getElementById('acc-member-name');
      const metaEl = document.getElementById('acc-member-meta');
      const rolePill = document.getElementById('acc-role-badge');
      const adminShortcut = document.getElementById('acc-admin-shortcut');

      if (nameEl) nameEl.textContent = user.name;
      if (metaEl) metaEl.textContent = `${user.email} · ${user.phone || 'Chattogram, BD'}`;
      if (rolePill) rolePill.textContent = user.role === 'admin' ? 'Studio Admin' : 'Verified Member';
      if (adminShortcut) adminShortcut.hidden = user.role !== 'admin';
    }

    function renderMemberData() {
      const user = getSession();
      if (!user) return;

      const setVal = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.value = val || '';
      };
      setVal('prof-name', user.name);
      setVal('prof-phone', user.phone);
      setVal('prof-city', user.city || 'Chattogram');
      setVal('prof-postal', user.postal);
      setVal('prof-address', user.address);
      setVal('prof-apt', user.apartment);

      // Member metrics: Bag, Wishlist, Orders
      const bag = window.mhasimicCart && Array.isArray(window.mhasimicCart.items)
        ? window.mhasimicCart.items.reduce((s, i) => s + (i.quantity || 1), 0)
        : 0;
      const wishIds = readJson('mhasmic_wishlist', []);
      const orders = readJson('mhasmic_orders', []);
      const myOrdersEl = document.getElementById('acc-orders-list');

      const mBag = document.getElementById('acc-stat-bag');
      const mWish = document.getElementById('acc-stat-wish');
      const mOrd = document.getElementById('acc-stat-orders');
      if (mBag) mBag.textContent = String(bag);
      if (mWish) mWish.textContent = String(Array.isArray(wishIds) ? wishIds.length : 0);
      if (mOrd) mOrd.textContent = String(Array.isArray(orders) ? orders.length : 0);

      if (myOrdersEl) {
        if (!Array.isArray(orders) || !orders.length) {
          myOrdersEl.innerHTML = `
            <div class="auth-empty-inline">
              <p>No orders placed in this browser yet.</p>
              <a href="collection.html" class="btn-secondary btn--small">Browse Lamps</a>
            </div>
          `;
        } else {
          myOrdersEl.innerHTML = orders.slice(0, 8).map(ord => `
            <article class="acc-order-row">
              <div>
                <span class="acc-order-row__id">${escHtml(ord.orderId)}</span>
                <strong class="acc-order-row__items">${(ord.items || []).map(i => `${escHtml(i.name)} × ${i.quantity || 1}`).join(', ') || 'Studio Edition'}</strong>
                <span class="acc-order-row__meta">${escHtml(ord.status || 'Order Confirmed')} · ${escHtml(ord.address?.city || 'Chattogram')}</span>
              </div>
              <div class="acc-order-row__right">
                <strong>${formatBdt(ord.total)}</strong>
                <a href="orders.html?order=${encodeURIComponent(ord.orderId)}" class="btn-secondary btn--small">Track</a>
              </div>
            </article>
          `).join('');
        }
      }
    }

    function renderAccountView() {
      const user = getSession();
      const signedIn = Boolean(user);
      guestView.hidden = signedIn;
      memberView.hidden = !signedIn;
      if (signedIn) {
        renderMemberHeader();
        renderMemberData();
      }
      syncNavAccountIndicators();
    }

    // URL param ?tab=register support
    const params = new URLSearchParams(window.location.search);
    if (params.get('tab') === 'register') setAuthTab('register');
    renderAccountView();
  }

  /* ─────────────────────────────────────────
     STUDIO ADMIN PORTAL CONTROLLER (admin.html)
  ───────────────────────────────────────── */
  function initAdminPage() {
    const gate = document.getElementById('admin-gate');
    const dash = document.getElementById('admin-dashboard');
    if (!gate || !dash) return;

    const form = document.getElementById('admin-login-form');
    const errEl = document.getElementById('admin-login-error');
    const fillBtn = document.getElementById('admin-fill-demo');
    const logoutBtn = document.getElementById('admin-logout-btn');
    const switchMsg = document.getElementById('admin-role-notice');

    if (fillBtn) {
      fillBtn.addEventListener('click', () => {
        const em = document.getElementById('admin-email');
        const pw = document.getElementById('admin-password');
        if (em) em.value = DEMO_ACCOUNTS[1].email;
        if (pw) pw.value = DEMO_ACCOUNTS[1].password;
        if (errEl) errEl.hidden = true;
      });
    }

    if (form) {
      form.addEventListener('submit', e => {
        e.preventDefault();
        if (errEl) errEl.hidden = true;
        const res = login(
          document.getElementById('admin-email')?.value,
          document.getElementById('admin-password')?.value
        );
        if (!res.ok) {
          if (errEl) {
            errEl.textContent = res.message;
            errEl.hidden = false;
          }
          return;
        }
        if (res.user.role !== 'admin') {
          if (errEl) {
            errEl.textContent = 'This account is a Customer account. Use the Studio Admin credentials to enter.';
            errEl.hidden = false;
          }
          return;
        }
        renderAdmin();
      });
    }

    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => {
        logout();
        renderAdmin();
      });
    }

    const adminTabs = document.querySelectorAll('[data-adm-tab]');
    const adminPanels = document.querySelectorAll('.adm-panel');
    adminTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        const target = tab.getAttribute('data-adm-tab');
        adminTabs.forEach(t => {
          const match = t === tab;
          t.classList.toggle('is-active', match);
          t.setAttribute('aria-pressed', match ? 'true' : 'false');
        });
        adminPanels.forEach(p => {
          p.hidden = p.id !== target;
        });
      });
    });

    function renderAdminOrders() {
      const tbody = document.getElementById('adm-orders-body');
      const orders = readJson('mhasmic_orders', []);
      const list = Array.isArray(orders) ? orders : [];

      const countEl = document.getElementById('adm-stat-orders');
      const revEl = document.getElementById('adm-stat-revenue');
      if (countEl) countEl.textContent = String(list.length);
      if (revEl) {
        const totalRev = list.reduce((s, o) => s + (Number(o.total) || 0), 0);
        revEl.textContent = formatBdt(totalRev);
      }

      if (!tbody) return;
      if (!list.length) {
        tbody.innerHTML = '<tr><td colspan="5" class="adm-empty-cell">No customer orders saved in this browser yet. Place a test order from Checkout to manage it here.</td></tr>';
        return;
      }

      const statuses = [
        'Order Confirmed',
        'Wood Inspection & Finishing',
        'Packed in Wood Box',
        'Dispatched via Courier',
        'Delivered'
      ];

      tbody.innerHTML = list.map((ord, idx) => `
        <tr>
          <td>
            <strong>${escHtml(ord.orderId)}</strong><br />
            <small>${escHtml((ord.items || []).map(i => `${i.name} × ${i.quantity || 1}`).join(', '))}</small>
          </td>
          <td>
            ${escHtml(ord.customer?.name || 'Guest')}<br />
            <small>${escHtml(ord.customer?.phone || '')} · ${escHtml(ord.address?.city || 'Chattogram')}</small>
          </td>
          <td><strong>${formatBdt(ord.total)}</strong><br /><small>${escHtml(ord.paymentMethod || 'COD')}</small></td>
          <td>
            <select class="checkout-input checkout-select adm-status-select" data-order-idx="${idx}" aria-label="Order status for ${escHtml(ord.orderId)}">
              ${statuses.map(st => `<option value="${escHtml(st)}"${(ord.status || 'Order Confirmed') === st ? ' selected' : ''}>${escHtml(st)}</option>`).join('')}
            </select>
          </td>
          <td>
            <a href="orders.html?order=${encodeURIComponent(ord.orderId)}" class="btn-secondary btn--small">View</a>
          </td>
        </tr>
      `).join('');

      tbody.querySelectorAll('.adm-status-select').forEach(sel => {
        sel.addEventListener('change', () => {
          const i = parseInt(sel.dataset.orderIdx, 10);
          const all = readJson('mhasmic_orders', []);
          if (all[i]) {
            all[i].status = sel.value;
            writeJson('mhasmic_orders', all);
            const last = readJson('mhasmic_last_order', null);
            if (last && last.orderId === all[i].orderId) {
              last.status = sel.value;
              writeJson('mhasmic_last_order', last);
            }
          }
        });
      });
    }

    function renderAdminCatalog() {
      const tbody = document.getElementById('adm-catalog-body');
      const catalog = window.MHASMIC_CATALOG && window.MHASMIC_CATALOG.getAll ? window.MHASMIC_CATALOG.getAll() : [];
      if (!tbody) return;

      tbody.innerHTML = catalog.map(item => `
        <tr>
          <td><strong>${escHtml(item.name)}</strong><br /><small>${escHtml(item.edition)}</small></td>
          <td>${escHtml(item.wood)}</td>
          <td><strong>${formatBdt(item.price)}</strong></td>
          <td>${item.status === 'closed' ? 'Sold Out (0)' : (item.remaining + ' Left')}</td>
          <td><a href="product.html?id=${encodeURIComponent(item.id)}" class="btn-secondary btn--small">Inspect</a></td>
        </tr>
      `).join('');
    }

    function renderAdminMessages() {
      const inqWrap = document.getElementById('adm-inquiries-list');
      const waitWrap = document.getElementById('adm-waitlist-list');
      const inqs = readJson('mhasmic_inquiries', []);
      const waits = readJson('mhasmic_waitlist', []);

      const mInq = document.getElementById('adm-stat-inquiries');
      const mWait = document.getElementById('adm-stat-waitlist');
      if (mInq) mInq.textContent = String(Array.isArray(inqs) ? inqs.length : 0);
      if (mWait) mWait.textContent = String(Array.isArray(waits) ? waits.length : 0);

      if (inqWrap) {
        inqWrap.innerHTML = (!Array.isArray(inqs) || !inqs.length)
          ? '<p class="adm-empty-note">No Contact or Custom Wood messages saved yet.</p>'
          : inqs.map(q => `
            <article class="adm-msg-card">
              <div class="adm-msg-card__head">
                <strong>${escHtml(q.name)} (${escHtml(q.topicLabel || q.topic || 'General')})</strong>
                <span>${escHtml(q.referenceId || '')}</span>
              </div>
              <p>${escHtml(q.message)}</p>
              <small>${escHtml(q.phone || '')} · ${escHtml(q.email || '')} · ${escHtml(q.city || 'Chattogram')}${q.wood ? ' · Wood: ' + escHtml(q.wood) : ''}</small>
            </article>
          `).join('');
      }

      if (waitWrap) {
        waitWrap.innerHTML = (!Array.isArray(waits) || !waits.length)
          ? '<p class="adm-empty-note">No early-access signups saved yet.</p>'
          : waits.map(w => `
            <div class="adm-wait-row">
              <strong>${escHtml(w.email)}</strong>
              <small>${w.requestedAt ? new Date(w.requestedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : ''}</small>
            </div>
          `).join('');
      }
    }

    function renderAdmin() {
      const user = getSession();
      const isAdmin = Boolean(user && user.role === 'admin');
      gate.hidden = isAdmin;
      dash.hidden = !isAdmin;

      if (switchMsg) {
        switchMsg.hidden = !(user && user.role !== 'admin');
      }

      if (isAdmin) {
        const nameEl = document.getElementById('adm-welcome-name');
        if (nameEl) nameEl.textContent = user.name;
        renderAdminOrders();
        renderAdminCatalog();
        renderAdminMessages();
      }
      syncNavAccountIndicators();
    }

    renderAdmin();
  }

  window.mhasmicAuth = {
    getSession,
    login,
    register,
    updateProfile,
    logout,
    syncNavAccountIndicators,
    DEMO_ACCOUNTS
  };

  document.addEventListener('DOMContentLoaded', () => {
    syncNavAccountIndicators();
    initAccountPage();
    initAdminPage();
    window.addEventListener('storage', e => {
      if (e.key === KEYS.SESSION || e.key === KEYS.USERS) {
        syncNavAccountIndicators();
      }
    });
  });
})(window);
