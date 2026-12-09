/**
 * mhasmic — Customer & Studio Admin Auth + Full Demo Dashboards
 * - Enforces login visibility for Track Order across navigation & orders.html
 * - Powers full Customer Demo Dashboard (Orders, Reorder, Cancel, Address Book, Wishlist, Security)
 * - Powers full Studio Admin Demo Dashboard (Orders/TrxID/Courier, Stock/Pricing, Promo Codes, Customers, Inbox)
 */
(function (window) {
  'use strict';

  const KEYS = {
    USERS: 'mhasmic_users',
    SESSION: 'mhasmic_session',
    ORDERS: 'mhasmic_orders',
    LAST_ORDER: 'mhasmic_last_order',
    WISHLIST: 'mhasmic_wishlist',
    INQUIRIES: 'mhasmic_inquiries',
    WAITLIST: 'mhasmic_waitlist',
    CATALOG_OV: 'mhasmic_catalog_overrides',
    PROMO_OV: 'mhasmic_promo_overrides',
    SEEDED: 'mhasmic_demo_seeded_v2'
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
      secondaryAddress: 'Level 5, Road 11, Banani, Dhaka 1213',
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
      secondaryAddress: '',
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

  function seedDemoData() {
    try {
      if (localStorage.getItem(KEYS.SEEDED)) return;

      const orders = readJson(KEYS.ORDERS, []);
      if (!Array.isArray(orders) || orders.length === 0) {
        const now = Date.now();
        const seededOrders = [
          {
            orderId: 'MHA-ORD-842109',
            createdAt: new Date(now - 16 * 3600 * 1000).toISOString(),
            status: 'Out for Delivery',
            paymentMethod: 'bKash (TrxID: BKS8492A1)',
            paymentStatus: 'Verified Paid',
            trackingCode: 'CTG-RDR-842',
            courier: 'mhasmic Rider · Chattogram City',
            customer: {
              name: 'Araf Rahman',
              email: 'araf.ctg@mhasmic-demo.com',
              phone: '01711-000111'
            },
            address: {
              street: 'House 24, Road 3, Nasirabad Housing Society',
              apartment: 'Suite 4B',
              city: 'Chattogram',
              postal: '4203',
              country: 'Inside Chattogram'
            },
            delivery: { method: 'Inside Chattogram Home Delivery (Within 24 hours)', cost: 0 },
            items: [
              {
                id: 'lumina-sahara',
                name: 'Lumina Sahara',
                edition: 'Batch 01/100 · Signature Lamp',
                wood: 'Hand-Turned American Walnut',
                price: 14500,
                quantity: 1
              }
            ],
            subtotal: 14500,
            promoCode: 'MHASMIC10',
            discount: 1450,
            shippingCost: 0,
            total: 13050
          },
          {
            orderId: 'MHA-ORD-319420',
            createdAt: new Date(now - 7 * 3600 * 1000).toISOString(),
            status: 'Order Confirmed',
            paymentMethod: 'Nagad (TrxID: NGD4120K9)',
            paymentStatus: 'Pending Check',
            trackingCode: '',
            courier: 'Steadfast Courier · Dhaka Hub',
            customer: {
              name: 'Nusrat Jahan',
              email: 'nusrat.dhk@example.com',
              phone: '01819-442210'
            },
            address: {
              street: 'House 12, Road 11, Banani',
              apartment: 'Flat 4B',
              city: 'Dhaka',
              postal: '1213',
              country: 'Outside Chattogram'
            },
            delivery: { method: 'Dhaka & Nationwide Courier (2–4 Days)', cost: 0 },
            items: [
              {
                id: 'vela-03',
                name: 'Vela No.3',
                edition: 'Batch 03/100',
                wood: 'Solid White Oak',
                price: 15500,
                quantity: 1
              }
            ],
            subtotal: 15500,
            promoCode: '',
            discount: 0,
            shippingCost: 0,
            total: 15500
          },
          {
            orderId: 'MHA-ORD-550112',
            createdAt: new Date(now - 5 * 86400 * 1000).toISOString(),
            status: 'Delivered',
            paymentMethod: 'Cash on Delivery (COD)',
            paymentStatus: 'Paid on Delivery',
            trackingCode: 'PTH-550112',
            courier: 'Pathao Parcel · Chattogram',
            customer: {
              name: 'Araf Rahman',
              email: 'araf.ctg@mhasmic-demo.com',
              phone: '01711-000111'
            },
            address: {
              street: 'House 24, Road 3, Nasirabad Housing Society',
              apartment: 'Suite 4B',
              city: 'Chattogram',
              postal: '4203',
              country: 'Inside Chattogram'
            },
            delivery: { method: 'Same-Day Express (Chattogram City)', cost: 150 },
            items: [
              {
                id: 'umbra-01',
                name: 'Umbra No.1',
                edition: 'Batch 02/100',
                wood: 'Solid American Walnut',
                price: 12500,
                quantity: 1
              }
            ],
            subtotal: 12500,
            promoCode: '',
            discount: 0,
            shippingCost: 150,
            total: 12650
          }
        ];
        writeJson(KEYS.ORDERS, seededOrders);
        writeJson(KEYS.LAST_ORDER, seededOrders[0]);
      }

      const inq = readJson(KEYS.INQUIRIES, []);
      if (!Array.isArray(inq) || inq.length === 0) {
        writeJson(KEYS.INQUIRIES, [
          {
            referenceId: 'MHA-MSG-741022',
            topic: 'custom',
            topicLabel: 'Custom Wood Request',
            name: 'Nadia Karim',
            phone: '01815-990211',
            email: 'nadia.karim@example.com',
            city: 'Chattogram',
            wood: 'Burmese Teak (Custom)',
            quantity: '6–15 Pieces (Home / Cafe)',
            message: 'Looking for 8 bedside lamps in Burmese teak for our boutique cafe near GEC Circle.',
            status: 'New',
            createdAt: new Date(Date.now() - 12 * 3600 * 1000).toISOString()
          }
        ]);
      }

      const wait = readJson(KEYS.WAITLIST, []);
      if (!Array.isArray(wait) || wait.length === 0) {
        writeJson(KEYS.WAITLIST, [
          { email: 'sadia.rahman@example.com', requestedAt: new Date(Date.now() - 2 * 86400 * 1000).toISOString() },
          { email: 'tanvir.ahmed@example.com', requestedAt: new Date(Date.now() - 1 * 86400 * 1000).toISOString() }
        ]);
      }

      const wish = readJson(KEYS.WISHLIST, []);
      if (!Array.isArray(wish) || wish.length === 0) {
        writeJson(KEYS.WISHLIST, ['lumina-sahara', 'vela-03']);
      }

      localStorage.setItem(KEYS.SEEDED, '1');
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
      secondaryAddress: '',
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
    if (updates.newPassword !== undefined) {
      if (updates.currentPassword !== undefined && target.password !== String(updates.currentPassword)) {
        return { ok: false, message: 'Current password is incorrect.' };
      }
      if (String(updates.newPassword).length < 6) {
        return { ok: false, message: 'New password must be at least 6 characters.' };
      }
      target.password = String(updates.newPassword);
    }

    if (updates.name !== undefined) target.name = String(updates.name).trim() || target.name;
    if (updates.phone !== undefined) target.phone = String(updates.phone).trim();
    if (updates.address !== undefined) target.address = String(updates.address).trim();
    if (updates.apartment !== undefined) target.apartment = String(updates.apartment).trim();
    if (updates.secondaryAddress !== undefined) target.secondaryAddress = String(updates.secondaryAddress).trim();
    if (updates.city !== undefined) {
      target.city = String(updates.city).trim() || 'Chattogram';
      target.zone = target.city === 'Chattogram' ? 'Inside Chattogram' : 'Outside Chattogram';
    }
    if (updates.postal !== undefined) target.postal = String(updates.postal).trim();

    users[idx] = target;
    writeJson(KEYS.USERS, users);
    setSession(target);
    return { ok: true, user: getSession(), message: 'Saved successfully.' };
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

  function formatShortDate(iso) {
    if (!iso) return 'Recent';
    try {
      return new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    } catch (e) {
      return 'Recent';
    }
  }

  function syncNavAccountIndicators() {
    const session = getSession();
    const isSignedIn = Boolean(session);
    const firstName = session && session.name ? session.name.split(' ')[0] : '';

    document.querySelectorAll('.nav__account-link').forEach(link => {
      link.classList.toggle('is-signed-in', isSignedIn);
      link.setAttribute('aria-label', isSignedIn ? `Account — ${firstName}` : 'Sign in or view account');
      link.setAttribute('title', isSignedIn ? `Signed in as ${session.name}` : 'Account / Sign In');
      const badge = link.querySelector('.nav__account-dot');
      if (badge) badge.hidden = !isSignedIn;
    });

    document.querySelectorAll('.mobile-nav__account-link').forEach(link => {
      link.textContent = isSignedIn ? `Account (${firstName})` : 'Sign In / Account';
    });

    // Track Order links stay strictly hidden unless logged in
    document.querySelectorAll('.nav__links a[href="orders.html"], .mobile-nav__links a[href="orders.html"]').forEach(link => {
      const li = link.closest('li');
      if (li) li.hidden = !isSignedIn;
      else link.hidden = !isSignedIn;
    });
  }

  function getSafeRedirectUrl() {
    const params = new URLSearchParams(window.location.search);
    const redir = (params.get('redirect') || '').trim();
    if (!redir || redir.includes('://') || redir.startsWith('//') || redir.startsWith('/')) return '';
    if (!/^[a-zA-Z0-9_-]+\.html([?#].*)?$/.test(redir)) return '';
    return redir;
  }

  /* ─────────────────────────────────────────
     CUSTOMER DEMO DASHBOARD (account.html)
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
          ? `Reset note: Use your registered password, or click "Fill Demo Account" to sign in cleanly.`
          : 'Enter your email above or click "Fill Demo Account" to test the full Customer Demo Dashboard.';
        forgotNotice.hidden = false;
      });
    }

    function showBanner(el, msg) {
      if (!el) return;
      el.textContent = msg;
      el.hidden = false;
    }

    function handlePostAuthSuccess() {
      const redir = getSafeRedirectUrl();
      if (redir) {
        window.location.href = redir;
        return;
      }
      renderAccountView();
    }

    if (loginForm) {
      loginForm.addEventListener('submit', e => {
        e.preventDefault();
        if (loginErr) loginErr.hidden = true;
        const res = login(
          document.getElementById('login-email')?.value || '',
          document.getElementById('login-password')?.value || ''
        );
        if (!res.ok) {
          showBanner(loginErr, res.message);
          return;
        }
        handlePostAuthSuccess();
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
        handlePostAuthSuccess();
      });
    }

    function activateCustomerTab(panelId) {
      document.querySelectorAll('[data-acc-panel]').forEach(b => {
        const match = b.getAttribute('data-acc-panel') === panelId;
        b.classList.toggle('is-active', match);
        b.setAttribute('aria-pressed', match ? 'true' : 'false');
      });
      document.querySelectorAll('.acc-tab-panel').forEach(p => {
        p.hidden = p.id !== panelId;
      });
    }

    document.querySelectorAll('[data-acc-panel]').forEach(btn => {
      btn.addEventListener('click', () => activateCustomerTab(btn.getAttribute('data-acc-panel')));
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
          apartment: document.getElementById('prof-apt')?.value,
          secondaryAddress: document.getElementById('prof-secondary')?.value
        });
        if (profileStatus) {
          profileStatus.textContent = res.ok ? '✓ Saved! Delivery profile automatically pre-fills Checkout.' : res.message;
          profileStatus.dataset.tone = res.ok ? 'success' : 'error';
          profileStatus.hidden = false;
        }
        renderMemberData();
      });
    }

    const passForm = document.getElementById('acc-pass-form');
    const passStatus = document.getElementById('acc-pass-status');
    if (passForm) {
      passForm.addEventListener('submit', e => {
        e.preventDefault();
        const cur = document.getElementById('sec-cur-pass')?.value || '';
        const nxt = document.getElementById('sec-new-pass')?.value || '';
        const cnf = document.getElementById('sec-cnf-pass')?.value || '';
        if (nxt !== cnf) {
          if (passStatus) {
            passStatus.textContent = 'New passwords do not match.';
            passStatus.dataset.tone = 'error';
            passStatus.hidden = false;
          }
          return;
        }
        const res = updateProfile({ currentPassword: cur, newPassword: nxt });
        if (passStatus) {
          passStatus.textContent = res.ok ? '✓ Password updated for this account.' : res.message;
          passStatus.dataset.tone = res.ok ? 'success' : 'error';
          passStatus.hidden = false;
        }
        if (res.ok) passForm.reset();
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

    function getCustomerOrders(user) {
      const all = readJson(KEYS.ORDERS, []);
      if (!Array.isArray(all)) return [];
      if (user.role === 'admin') return all;
      const userEmail = String(user.email || '').toLowerCase();
      const userDigits = String(user.phone || '').replace(/\D/g, '').slice(-10);
      return all.filter(o => {
        if (!o || !o.customer) return false;
        const om = String(o.customer.email || '').toLowerCase() === userEmail;
        const opDigits = String(o.customer.phone || '').replace(/\D/g, '').slice(-10);
        const pm = userDigits.length >= 10 && opDigits === userDigits;
        return om || pm;
      });
    }

    function renderWishlistTab() {
      const wrap = document.getElementById('acc-wishlist-grid');
      if (!wrap) return;
      const ids = readJson(KEYS.WISHLIST, []);
      const catalog = window.MHASMIC_CATALOG;
      if (!Array.isArray(ids) || !ids.length || !catalog) {
        wrap.innerHTML = `
          <div class="auth-empty-inline">
            <p>Your wishlist has no saved lamps yet.</p>
            <a href="collection.html" class="btn-secondary btn--small">Explore Collection</a>
          </div>
        `;
        return;
      }

      wrap.innerHTML = ids.map(id => {
        const item = catalog.getById ? catalog.getById(id) : null;
        if (!item) return '';
        const isClosed = item.status === 'closed';
        return `
          <article class="acc-wish-card">
            <span class="acc-order-row__id">${escHtml(item.edition)}</span>
            <h3 class="acc-wish-card__title"><a href="product.html?id=${encodeURIComponent(item.id)}">${escHtml(item.name)}</a></h3>
            <p class="acc-wish-card__meta">${escHtml(item.wood)} · ${isClosed ? 'Sold Out' : formatBdt(item.price)}</p>
            <div class="acc-wish-card__actions">
              ${isClosed
                ? `<a href="product.html?id=${encodeURIComponent(item.id)}" class="btn-secondary btn--small">View</a>`
                : `<button type="button" class="btn-primary btn--small btn-acquire"
                    data-product-id="${escHtml(item.id)}"
                    data-product-name="${escHtml(item.name)}"
                    data-product-edition="${escHtml(item.edition)}"
                    data-product-wood="${escHtml(item.wood)}"
                    data-product-price="${item.price}">Acquire</button>`}
              <button type="button" class="btn-secondary btn--small acc-wish-remove" data-wish-remove-id="${escHtml(item.id)}">Remove</button>
            </div>
          </article>
        `;
      }).join('');

      wrap.querySelectorAll('.acc-wish-remove').forEach(btn => {
        btn.addEventListener('click', () => {
          const rid = btn.getAttribute('data-wish-remove-id');
          const cur = readJson(KEYS.WISHLIST, []);
          writeJson(KEYS.WISHLIST, Array.isArray(cur) ? cur.filter(x => x !== rid) : []);
          if (window.updateAllWishlistCounts) window.updateAllWishlistCounts();
          renderMemberData();
        });
      });
    }

    function renderMemberData() {
      const user = getSession();
      if (!user) return;

      const nameEl = document.getElementById('acc-member-name');
      const metaEl = document.getElementById('acc-member-meta');
      const rolePill = document.getElementById('acc-role-badge');
      const adminShortcut = document.getElementById('acc-admin-shortcut');

      if (nameEl) nameEl.textContent = user.name;
      if (metaEl) metaEl.textContent = `${user.email} · ${user.phone || 'Chattogram, BD'} · Default: ${user.city || 'Chattogram'}`;
      if (rolePill) rolePill.textContent = user.role === 'admin' ? 'Studio Admin' : 'Verified Member';
      if (adminShortcut) adminShortcut.hidden = user.role !== 'admin';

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
      setVal('prof-secondary', user.secondaryAddress);

      const bag = window.mhasimicCart && Array.isArray(window.mhasimicCart.items)
        ? window.mhasimicCart.items.reduce((s, i) => s + (i.quantity || 1), 0)
        : 0;
      const wishIds = readJson(KEYS.WISHLIST, []);
      const orders = getCustomerOrders(user);
      const activeOrders = orders.filter(o => !String(o.status || '').toLowerCase().includes('deliver') && !String(o.status || '').toLowerCase().includes('cancel'));

      const setText = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.textContent = String(val);
      };
      setText('acc-stat-bag', bag);
      setText('acc-stat-wish', Array.isArray(wishIds) ? wishIds.length : 0);
      setText('acc-stat-orders', orders.length);
      setText('acc-stat-district', user.city || 'Chattogram');

      // Overview latest shipment card
      const latestBox = document.getElementById('acc-latest-shipment');
      if (latestBox) {
        const latest = activeOrders[0] || orders[0];
        if (!latest) {
          latestBox.innerHTML = `<p class="adm-empty-note">No active reservations yet. Explore our limited solid wood batches.</p><a href="collection.html" class="btn-primary btn--small" style="margin-top:0.6rem;">Explore Lamps</a>`;
        } else {
          latestBox.innerHTML = `
            <div class="acc-latest-row">
              <div>
                <span class="acc-order-row__id">${escHtml(latest.orderId)}</span>
                <strong class="acc-order-row__items">${(latest.items || []).map(i => `${escHtml(i.name)} × ${i.quantity || 1}`).join(', ')}</strong>
                <span class="acc-order-row__meta">Status: <strong>${escHtml(latest.status)}</strong> · ${escHtml(latest.courier || 'Chattogram Dispatch')}</span>
              </div>
              <a href="orders.html?order=${encodeURIComponent(latest.orderId)}" class="btn-primary btn--small">Track Live</a>
            </div>
          `;
        }
      }

      // Full Orders tab
      const myOrdersEl = document.getElementById('acc-orders-list');
      if (myOrdersEl) {
        if (!orders.length) {
          myOrdersEl.innerHTML = `
            <div class="auth-empty-inline">
              <p>No reservations match this account yet.</p>
              <a href="collection.html" class="btn-secondary btn--small">Browse Lamps</a>
            </div>
          `;
        } else {
          myOrdersEl.innerHTML = orders.map(ord => {
            const st = String(ord.status || 'Order Confirmed');
            const stLow = st.toLowerCase();
            const canCancel = !stLow.includes('dispatch') && !stLow.includes('out') && !stLow.includes('deliver') && !stLow.includes('cancel');
            return `
              <article class="acc-order-card">
                <div class="acc-order-card__top">
                  <div>
                    <span class="acc-order-row__id">${escHtml(ord.orderId)} · ${escHtml(formatShortDate(ord.createdAt))}</span>
                    <strong class="acc-order-row__items">${(ord.items || []).map(i => `${escHtml(i.name)}${i.wood ? ' (' + escHtml(i.wood) + ')' : ''} × ${i.quantity || 1}`).join(', ')}</strong>
                    <span class="acc-order-row__meta">${escHtml(ord.paymentMethod || 'COD')} · ${escHtml(ord.paymentStatus || 'Pending')}</span>
                  </div>
                  <div class="acc-order-card__right">
                    <span class="acc-status-pill" data-tone="${stLow.includes('cancel') ? 'cancelled' : (stLow.includes('deliver') ? 'done' : 'active')}">${escHtml(st)}</span>
                    <strong>${formatBdt(ord.total)}</strong>
                  </div>
                </div>
                <div class="acc-order-card__actions">
                  <a href="orders.html?order=${encodeURIComponent(ord.orderId)}" class="btn-primary btn--small">Track Shipment</a>
                  <a href="order-success.html?order=${encodeURIComponent(ord.orderId)}" class="btn-secondary btn--small">Receipt</a>
                  <button type="button" class="btn-secondary btn--small acc-reorder-btn" data-order-id="${escHtml(ord.orderId)}">Order Again</button>
                  ${canCancel ? `<button type="button" class="btn-secondary btn--small acc-cancel-btn" data-order-id="${escHtml(ord.orderId)}">Cancel Order</button>` : ''}
                </div>
              </article>
            `;
          }).join('');

          myOrdersEl.querySelectorAll('.acc-reorder-btn').forEach(btn => {
            btn.addEventListener('click', () => {
              const ord = orders.find(o => o.orderId === btn.dataset.orderId);
              if (!ord || !window.mhasimicCart) return;
              (ord.items || []).forEach(it => window.mhasimicCart.addItem(it));
            });
          });

          myOrdersEl.querySelectorAll('.acc-cancel-btn').forEach(btn => {
            btn.addEventListener('click', () => {
              const all = readJson(KEYS.ORDERS, []);
              const target = Array.isArray(all) ? all.find(o => o.orderId === btn.dataset.orderId) : null;
              if (!target) return;
              target.status = 'Cancelled';
              writeJson(KEYS.ORDERS, all);
              renderMemberData();
            });
          });
        }
      }

      renderWishlistTab();
    }

    function renderAccountView() {
      const user = getSession();
      const signedIn = Boolean(user);
      guestView.hidden = signedIn;
      memberView.hidden = !signedIn;
      if (signedIn) {
        renderMemberData();
      }
      syncNavAccountIndicators();
    }

    const params = new URLSearchParams(window.location.search);
    if (params.get('tab') === 'register') setAuthTab('register');
    const overviewJump = document.getElementById('acc-overview-orders-link');
    if (overviewJump) overviewJump.addEventListener('click', () => activateCustomerTab('panel-orders'));

    renderAccountView();
  }

  /* ─────────────────────────────────────────
     STUDIO ADMIN DEMO DASHBOARD (admin.html)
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
            errEl.textContent = 'This account is a Customer account. Use Studio Admin credentials to unlock Admin Portal.';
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

    const ordSearchEl = document.getElementById('adm-order-search');
    const ordFilterEl = document.getElementById('adm-order-status-filter');
    if (ordSearchEl) ordSearchEl.addEventListener('input', renderAdminOrders);
    if (ordFilterEl) ordFilterEl.addEventListener('change', renderAdminOrders);

    function renderAdminOrders() {
      const tbody = document.getElementById('adm-orders-body');
      const all = readJson(KEYS.ORDERS, []);
      const orders = Array.isArray(all) ? all : [];

      const q = String(ordSearchEl ? ordSearchEl.value : '').trim().toLowerCase();
      const statusFilter = ordFilterEl ? ordFilterEl.value : 'all';

      const countEl = document.getElementById('adm-stat-orders');
      const revEl = document.getElementById('adm-stat-revenue');
      if (countEl) countEl.textContent = String(orders.length);
      if (revEl) {
        const rev = orders
          .filter(o => !String(o.status || '').toLowerCase().includes('cancel'))
          .reduce((s, o) => s + (Number(o.total) || 0), 0);
        revEl.textContent = formatBdt(rev);
      }

      if (!tbody) return;
      const filtered = orders.filter(ord => {
        const matchesQuery = !q ||
          String(ord.orderId || '').toLowerCase().includes(q) ||
          String(ord.customer?.name || '').toLowerCase().includes(q) ||
          String(ord.customer?.phone || '').toLowerCase().includes(q);
        const matchesStatus = statusFilter === 'all' || (ord.status || 'Order Confirmed') === statusFilter;
        return matchesQuery && matchesStatus;
      });

      if (!filtered.length) {
        tbody.innerHTML = '<tr><td colspan="5" class="adm-empty-cell">No orders match this filter.</td></tr>';
        return;
      }

      const statuses = [
        'Order Confirmed',
        'Wood Inspection & Finishing',
        'Packed in Wood Box',
        'Dispatched via Courier',
        'Out for Delivery',
        'Delivered',
        'Cancelled'
      ];
      const payStates = ['Pending Check', 'Verified Paid', 'Paid on Delivery', 'COD Due'];

      tbody.innerHTML = filtered.map(ord => `
        <tr>
          <td>
            <strong>${escHtml(ord.orderId)}</strong><br />
            <small>${escHtml((ord.items || []).map(i => `${i.name} × ${i.quantity || 1}`).join(', '))}</small>
          </td>
          <td>
            <strong>${escHtml(ord.customer?.name || 'Guest')}</strong><br />
            <small>${escHtml(ord.customer?.phone || '')} · ${escHtml(ord.address?.city || 'Chattogram')}</small>
          </td>
          <td>
            <strong>${formatBdt(ord.total)}</strong><br />
            <small>${escHtml(ord.paymentMethod || 'COD')}</small>
            <select class="checkout-input checkout-select adm-mini-select adm-pay-select" data-order-id="${escHtml(ord.orderId)}" aria-label="Payment status">
              ${payStates.map(ps => `<option value="${escHtml(ps)}"${(ord.paymentStatus || 'Pending Check') === ps ? ' selected' : ''}>${escHtml(ps)}</option>`).join('')}
            </select>
          </td>
          <td>
            <select class="checkout-input checkout-select adm-status-select" data-order-id="${escHtml(ord.orderId)}" aria-label="Fulfillment status">
              ${statuses.map(st => `<option value="${escHtml(st)}"${(ord.status || 'Order Confirmed') === st ? ' selected' : ''}>${escHtml(st)}</option>`).join('')}
            </select>
            <div class="adm-cn-row">
              <input type="text" class="checkout-input adm-cn-input" data-order-id="${escHtml(ord.orderId)}" value="${escHtml(ord.trackingCode || '')}" placeholder="Courier CN (e.g. STF-9048)" />
            </div>
          </td>
          <td>
            <div class="adm-row-btns">
              <a href="orders.html?order=${encodeURIComponent(ord.orderId)}" class="btn-secondary btn--small">Track</a>
              <a href="order-success.html?order=${encodeURIComponent(ord.orderId)}" class="btn-secondary btn--small">Invoice</a>
            </div>
          </td>
        </tr>
      `).join('');

      const updateOrderField = (orderId, updater) => {
        const list = readJson(KEYS.ORDERS, []);
        const target = Array.isArray(list) ? list.find(o => o.orderId === orderId) : null;
        if (!target) return;
        updater(target);
        writeJson(KEYS.ORDERS, list);
        const last = readJson(KEYS.LAST_ORDER, null);
        if (last && last.orderId === orderId) {
          updater(last);
          writeJson(KEYS.LAST_ORDER, last);
        }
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
    }

    function renderAdminCatalog() {
      const tbody = document.getElementById('adm-catalog-body');
      const catalog = window.MHASMIC_CATALOG && window.MHASMIC_CATALOG.getAll ? window.MHASMIC_CATALOG.getAll() : [];
      const lowStockCount = catalog.filter(i => i.status === 'available' && Number(i.remaining) <= 12).length;
      const lowEl = document.getElementById('adm-stat-lowstock');
      if (lowEl) lowEl.textContent = String(lowStockCount);
      if (!tbody) return;

      tbody.innerHTML = catalog.map(item => `
        <tr data-prod-id="${escHtml(item.id)}">
          <td><strong>${escHtml(item.name)}</strong><br /><small>${escHtml(item.edition)} · ${escHtml(item.wood)}</small></td>
          <td>
            <input type="number" min="1000" step="500" class="checkout-input adm-num-input adm-price-inp" value="${Number(item.price) || 0}" aria-label="Price for ${escHtml(item.name)}" />
          </td>
          <td>
            <input type="number" min="0" max="500" class="checkout-input adm-num-input adm-stock-inp" value="${Number(item.remaining) || 0}" aria-label="Stock for ${escHtml(item.name)}" />
          </td>
          <td>
            <select class="checkout-input checkout-select adm-mini-select adm-prod-status">
              <option value="available"${item.status === 'available' ? ' selected' : ''}>Available</option>
              <option value="closed"${item.status === 'closed' ? ' selected' : ''}>Sold Out</option>
              <option value="upcoming"${item.status === 'upcoming' ? ' selected' : ''}>Coming Soon</option>
            </select>
          </td>
          <td>
            <button type="button" class="btn-primary btn--small adm-save-prod-btn">Save</button>
          </td>
        </tr>
      `).join('');

      tbody.querySelectorAll('.adm-save-prod-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const row = btn.closest('tr');
          const id = row.dataset.prodId;
          const price = parseInt(row.querySelector('.adm-price-inp').value, 10) || 14500;
          const remaining = Math.max(0, parseInt(row.querySelector('.adm-stock-inp').value, 10) || 0);
          const status = row.querySelector('.adm-prod-status').value;

          const ov = readJson(KEYS.CATALOG_OV, {});
          ov[id] = { price, remaining, status };
          writeJson(KEYS.CATALOG_OV, ov);
          if (window.MHASMIC_CATALOG && window.MHASMIC_CATALOG.applyOverrides) {
            window.MHASMIC_CATALOG.applyOverrides();
          }
          btn.textContent = 'Saved ✓';
          setTimeout(() => { btn.textContent = 'Save'; renderAdminCatalog(); }, 1200);
        });
      });
    }

    function renderAdminPromos() {
      const tbody = document.getElementById('adm-promos-body');
      const form = document.getElementById('adm-promo-form');
      if (!tbody) return;

      const defaults = {
        MHASMIC10: { code: 'MHASMIC10', rate: 0.10, label: '10% off', active: true },
        EID10: { code: 'EID10', rate: 0.10, label: '10% off', active: true },
        WELCOME5: { code: 'WELCOME5', rate: 0.05, label: '5% off', active: true }
      };
      const ov = readJson(KEYS.PROMO_OV, {});
      const merged = { ...defaults, ...(ov && typeof ov === 'object' ? ov : {}) };

      tbody.innerHTML = Object.keys(merged).map(code => {
        const p = merged[code];
        const active = p.active !== false;
        return `
          <tr>
            <td><strong>${escHtml(code)}</strong></td>
            <td>${Math.round((p.rate || 0) * 100)}% Discount</td>
            <td><span class="acc-status-pill" data-tone="${active ? 'done' : 'cancelled'}">${active ? 'Active' : 'Paused'}</span></td>
            <td>
              <button type="button" class="btn-secondary btn--small adm-toggle-promo" data-code="${escHtml(code)}">${active ? 'Pause' : 'Activate'}</button>
            </td>
          </tr>
        `;
      }).join('');

      tbody.querySelectorAll('.adm-toggle-promo').forEach(btn => {
        btn.addEventListener('click', () => {
          const code = btn.dataset.code;
          const curOv = readJson(KEYS.PROMO_OV, {});
          const entry = merged[code];
          curOv[code] = { ...entry, active: entry.active === false };
          writeJson(KEYS.PROMO_OV, curOv);
          renderAdminPromos();
        });
      });

      if (form && !form.dataset.bound) {
        form.dataset.bound = '1';
        form.addEventListener('submit', e => {
          e.preventDefault();
          const code = String(document.getElementById('adm-new-promo-code')?.value || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
          const pct = Math.max(1, Math.min(50, parseInt(document.getElementById('adm-new-promo-pct')?.value || '10', 10)));
          if (!code) return;
          const curOv = readJson(KEYS.PROMO_OV, {});
          curOv[code] = { code, rate: pct / 100, label: `${pct}% off`, active: true };
          writeJson(KEYS.PROMO_OV, curOv);
          form.reset();
          renderAdminPromos();
        });
      }
    }

    function renderAdminCustomers() {
      const tbody = document.getElementById('adm-customers-body');
      if (!tbody) return;
      const users = getUsers().filter(u => u && u.role !== 'admin');
      const orders = readJson(KEYS.ORDERS, []);

      tbody.innerHTML = users.map(u => {
        const userEmail = String(u.email || '').toLowerCase();
        const myOrds = Array.isArray(orders)
          ? orders.filter(o => String(o.customer?.email || '').toLowerCase() === userEmail)
          : [];
        const spent = myOrds.reduce((s, o) => s + (Number(o.total) || 0), 0);
        return `
          <tr>
            <td><strong>${escHtml(u.name)}</strong><br /><small>${escHtml(u.email)}</small></td>
            <td>${escHtml(u.phone || '—')}</td>
            <td>${escHtml(u.city || 'Chattogram')}</td>
            <td>${myOrds.length}</td>
            <td><strong>${formatBdt(spent)}</strong></td>
          </tr>
        `;
      }).join('');
    }

    function renderAdminMessages() {
      const inqWrap = document.getElementById('adm-inquiries-list');
      const waitWrap = document.getElementById('adm-waitlist-list');
      const inqs = readJson(KEYS.INQUIRIES, []);
      const waits = readJson(KEYS.WAITLIST, []);

      const mInq = document.getElementById('adm-stat-inquiries');
      if (mInq) mInq.textContent = String((Array.isArray(inqs) ? inqs.length : 0) + (Array.isArray(waits) ? waits.length : 0));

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
                <button type="button" class="btn-secondary btn--small adm-toggle-inq" data-idx="${idx}">${q.status === 'Replied' ? 'Mark New' : 'Mark Replied'}</button>
              </div>
            </article>
          `).join('');

        inqWrap.querySelectorAll('.adm-toggle-inq').forEach(btn => {
          btn.addEventListener('click', () => {
            const list = readJson(KEYS.INQUIRIES, []);
            const i = parseInt(btn.dataset.idx, 10);
            if (list[i]) {
              list[i].status = list[i].status === 'Replied' ? 'New' : 'Replied';
              writeJson(KEYS.INQUIRIES, list);
              renderAdminMessages();
            }
          });
        });
      }

      if (waitWrap) {
        waitWrap.innerHTML = (!Array.isArray(waits) || !waits.length)
          ? '<p class="adm-empty-note">No early-access signups saved yet.</p>'
          : waits.map(w => `
            <div class="adm-wait-row">
              <strong>${escHtml(w.email)}</strong>
              <small>${formatShortDate(w.requestedAt)}</small>
            </div>
          `).join('');
      }

      const exportBtn = document.getElementById('adm-export-waitlist');
      if (exportBtn && !exportBtn.dataset.bound) {
        exportBtn.dataset.bound = '1';
        exportBtn.addEventListener('click', () => {
          const rows = [['Email', 'Requested At']].concat((readJson(KEYS.WAITLIST, []) || []).map(w => [w.email, w.requestedAt || '']));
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
        renderAdminPromos();
        renderAdminCustomers();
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
    seedDemoData();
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
