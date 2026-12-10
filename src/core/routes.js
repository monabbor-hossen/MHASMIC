/**
 * mhasmic — Clean Architecture Route & Asset Resolver
 * Normalizes page routes and asset paths regardless of directory nesting
 * (root `./`, `admin/` `../`, `pages/<group>/` `../../`).
 */
(function (window, document) {
  'use strict';

  const ROUTE_MAP = {
    home: 'index.html',
    'index.html': 'index.html',
    notfound: '404.html',
    '404.html': '404.html',
    admin: 'admin/index.html',
    'admin.html': 'admin/index.html',
    collection: 'pages/shop/collection.html',
    'collection.html': 'pages/shop/collection.html',
    product: 'pages/shop/product.html',
    'product.html': 'pages/shop/product.html',
    cart: 'pages/shop/cart.html',
    'cart.html': 'pages/shop/cart.html',
    checkout: 'pages/shop/checkout.html',
    'checkout.html': 'pages/shop/checkout.html',
    ordersuccess: 'pages/shop/order-success.html',
    'order-success.html': 'pages/shop/order-success.html',
    wishlist: 'pages/shop/wishlist.html',
    'wishlist.html': 'pages/shop/wishlist.html',
    account: 'pages/account/account.html',
    'account.html': 'pages/account/account.html',
    orders: 'pages/account/orders.html',
    'orders.html': 'pages/account/orders.html',
    about: 'pages/studio/about.html',
    'about.html': 'pages/studio/about.html',
    contact: 'pages/studio/contact.html',
    'contact.html': 'pages/studio/contact.html',
    faq: 'pages/studio/faq.html',
    'faq.html': 'pages/studio/faq.html',
    vault: 'pages/studio/vault.html',
    'vault.html': 'pages/studio/vault.html',
    privacy: 'pages/legal/privacy.html',
    'privacy.html': 'pages/legal/privacy.html',
    terms: 'pages/legal/terms.html',
    'terms.html': 'pages/legal/terms.html'
  };

  function getRootPrefix() {
    const attr = document.documentElement && document.documentElement.getAttribute('data-root');
    if (attr !== null && attr !== undefined && attr !== '') {
      return attr.endsWith('/') ? attr : attr + '/';
    }
    const p = (window.location && window.location.pathname || '').replace(/\\/g, '/');
    if (/\/pages\/[^/]+\//.test(p)) return '../../';
    if (/\/admin\//.test(p)) return '../';
    return '';
  }

  function resolveRoute(target, suffix) {
    const raw = String(target || '').trim();
    if (!raw) return getRootPrefix() + 'index.html';
    if (/^(https?:|mailto:|tel:|#)/i.test(raw)) return raw;

    const hashIdx = raw.indexOf('#');
    const hash = hashIdx !== -1 ? raw.slice(hashIdx) : '';
    const beforeHash = hashIdx !== -1 ? raw.slice(0, hashIdx) : raw;

    const qIdx = beforeHash.indexOf('?');
    const query = qIdx !== -1 ? beforeHash.slice(qIdx) : '';
    const cleanKey = (qIdx !== -1 ? beforeHash.slice(0, qIdx) : beforeHash).replace(/^\.\//, '');

    const lower = cleanKey.toLowerCase();
    const mapped = ROUTE_MAP[lower] || ROUTE_MAP[lower.replace(/-/g, '')] || cleanKey;
    const root = getRootPrefix() === './' ? '' : getRootPrefix();
    return root + mapped + query + hash + (suffix || '');
  }

  function resolveAsset(relPath) {
    const clean = String(relPath || '').replace(/^\.?\//, '');
    const root = getRootPrefix() === './' ? '' : getRootPrefix();
    return root + clean;
  }

  function isSafeLocalRoute(candidate) {
    const val = String(candidate || '').trim();
    if (!val || val.includes('://') || val.startsWith('//') || val.startsWith('/')) return '';
    if (/^(pages\/|admin\/)?[a-zA-Z0-9_-]+\.html([?#].*)?$/.test(val)) {
      return resolveRoute(val);
    }
    return '';
  }

  window.MHASMIC_ROUTES = {
    MAP: ROUTE_MAP,
    getRoot: getRootPrefix,
    to: resolveRoute,
    asset: resolveAsset,
    isSafeRedirect: isSafeLocalRoute
  };
})(window, document);
