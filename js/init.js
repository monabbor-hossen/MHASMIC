/**
 * mhasmic — Master Integration & Initialization
 * Ties Three.js 3D viewer, Cart Drawer, Client Portal, and luxury interactions together.
 */
(function(window) {
  'use strict';

  // Master Product Catalog Reference (Single Source of Truth)
  const MHASMIC_CATALOG = (typeof window !== 'undefined' && window.MHASMIC_CATALOG) ? window.MHASMIC_CATALOG : {
    'lumina-sahara': {
      id: 'lumina-sahara',
      name: 'Lumina Sahara',
      edition: 'Edition 01/100 · Debut Masterpiece',
      remaining: 12,
      price: 14500,
      currency: 'BDT',
      description: 'Cellular wave canopy seated upon hand-turned American walnut.'
    },
    'umbra-01': {
      id: 'umbra-01',
      name: 'Umbra No.1',
      edition: 'Edition 02/100',
      remaining: 23,
      price: 12500,
      currency: 'BDT',
      description: 'Parabolic tulip silhouette. Solid American walnut. Power switch & dual touch controls.'
    },
    'vela-03': {
      id: 'vela-03',
      name: 'Vela No.3',
      edition: 'Edition 03/100',
      remaining: 7,
      price: 15500,
      currency: 'BDT',
      description: 'Umbrella silhouette. Solid white oak. Switch & touch brightness dimmer.'
    },
    'solum-02': {
      id: 'solum-02',
      name: 'Solum No.2',
      edition: 'Edition 02/100',
      remaining: 0,
      price: 11500,
      currency: 'BDT',
      description: 'Flared dome. Smoked ebony base. Switch & dual touch control.'
    },
    'luma-04': {
      id: 'luma-04',
      name: 'Luma No.4',
      edition: 'Edition 04/100',
      remaining: 100,
      price: 16500,
      currency: 'BDT',
      description: 'Bell shade. Canadian maple. Adjustable warmth.'
    },
    'meridian-arc': {
      id: 'lumina-sahara',
      name: 'Lumina Sahara',
      edition: 'Edition 01/100',
      remaining: 12,
      price: 14500,
      currency: 'BDT',
      description: 'Sculpted cellular wave canopy with hand-turned solid walnut base.'
    }
  };

  document.addEventListener('DOMContentLoaded', () => {
    console.log('[mhasmic] Atelier initialized — Cinematic 3D Minimalism');

    /* ─── 1. Wire Acquisition ("Acquire Edition") Buttons (Delegated) ─── */
    document.addEventListener('click', (e) => {
      const browseBtn = e.target.closest('.cart-drawer__browse');
      if (browseBtn && window.mhasimicCart && window.mhasimicCart.isOpen) {
        window.mhasimicCart.close();
        return;
      }

      const btn = e.target.closest('.btn-acquire, [data-product-id], .featured-card__acquire, .hero__cta');
      if (btn && !btn.closest('#cart-drawer') && !btn.closest('.cart-drawer') && !btn.hasAttribute('data-acquire-disabled')) {
        e.preventDefault();
        const prodId = btn.dataset.productId || 'lumina-sahara';
        const catalogSource = (typeof window !== 'undefined' && window.MHASMIC_CATALOG) ? window.MHASMIC_CATALOG : MHASMIC_CATALOG;
        const baseItem = (catalogSource.getById ? catalogSource.getById(prodId) : catalogSource[prodId]) || {
          id: prodId,
          name: btn.dataset.productName || 'Lumina Sahara',
          edition: btn.dataset.productEdition || 'Edition 01/100',
          price: parseFloat(btn.dataset.productPrice) || 14500
        };
        const catalogItem = {
          ...baseItem,
          wood: btn.dataset.productWood || baseItem.wood || ''
        };

        if (window.mhasimicCart) {
          window.mhasimicCart.addItem(catalogItem);
          updateAllCartCounts();
        }
      }
    });

    /* ─── 2. Wire Cart & Wishlist Count Synchronization ─── */
    function updateAllCartCounts() {
      if (!window.mhasimicCart) return;
      const count = window.mhasimicCart.items.reduce((sum, i) => sum + i.quantity, 0);
      document.querySelectorAll('.nav__cart-count, .nav-cart-count, .cart-count').forEach(el => {
        el.textContent = count;
        el.setAttribute('data-count', count);
        el.style.opacity = count > 0 ? '1' : '0';
      });
    }

    function updateAllWishlistCounts() {
      let count = 0;
      try {
        if (window.mhasmicWishlist && typeof window.mhasmicWishlist.getIds === 'function') {
          count = window.mhasmicWishlist.getIds().length;
        } else {
          const raw = localStorage.getItem('mhasmic_wishlist');
          const arr = raw ? JSON.parse(raw) : [];
          count = Array.isArray(arr) ? arr.length : 0;
        }
      } catch (e) {}

      document.querySelectorAll('.nav__wish-count').forEach(el => {
        el.textContent = count;
        el.setAttribute('data-count', count);
        el.style.opacity = count > 0 ? '1' : '0';
      });
    }

    window.updateAllWishlistCounts = updateAllWishlistCounts;
    updateAllWishlistCounts();
    window.addEventListener('storage', (e) => {
      if (e.key === 'mhasmic_wishlist') updateAllWishlistCounts();
    });

    // Also observe cart updates
    const origAddItem = window.mhasimicCart ? window.mhasimicCart.addItem : null;
    if (origAddItem && window.mhasimicCart) {
      window.mhasimicCart.addItem = function(product) {
        origAddItem.call(window.mhasimicCart, product);
        updateAllCartCounts();
      };
    }

    /* ─── 3. Wire Cart Drawer Open/Close/Checkout ─── */
    const cartToggles = document.querySelectorAll('.nav__cart-toggle, [data-cart-toggle], .nav-cart');
    cartToggles.forEach(toggle => {
      toggle.addEventListener('click', (e) => {
        e.preventDefault();
        if (window.mhasimicCart) {
          window.mhasimicCart.toggle();
        }
      });
    });

    // Close buttons on cart drawer
    const cartCloseBtns = document.querySelectorAll('.cart-drawer__close, .cart-close, #cart-overlay');
    cartCloseBtns.forEach(closeBtn => {
      closeBtn.addEventListener('click', (e) => {
        e.preventDefault();
        if (window.mhasimicCart) {
          window.mhasimicCart.close();
        }
      });
    });

    // Checkout / "Reserve Now" -> navigate cleanly to checkout.html
    document.addEventListener('click', (e) => {
      const checkoutBtn = e.target.closest('.cart-checkout, .cart-drawer__checkout');
      if (checkoutBtn) {
        e.preventDefault();
        if (!window.mhasimicCart || window.mhasimicCart.items.length === 0) return;
        if (window.mhasimicCart.isOpen) {
          window.mhasimicCart.close();
        }
        window.location.href = 'checkout.html';
      }
    });

    /* ─── 4. Wire Mobile Menu Toggle ─── */
    const menuToggle = document.querySelector('.nav__menu-toggle, .nav-hamburger');
    const mobileNav = document.getElementById('mobile-nav') || document.querySelector('.mobile-nav');

    if (menuToggle && mobileNav) {
      mobileNav.setAttribute('inert', '');
      mobileNav.setAttribute('aria-hidden', 'true');

      const closeMenu = () => {
        // Synchronously blur first, then restore to toggle — prevents aria-hidden warning
        const focused = document.activeElement;
        if (mobileNav.contains(focused)) {
          focused.blur();
        }
        try {
          menuToggle.focus({ preventScroll: true });
        } catch (err) {
          menuToggle.focus();
        }
        menuToggle.setAttribute('aria-expanded', 'false');
        menuToggle.classList.remove('active');
        mobileNav.classList.remove('is-open');
        mobileNav.setAttribute('aria-hidden', 'true');
        mobileNav.setAttribute('inert', '');
        document.body.style.overflow = '';
      };

      const openMenu = () => {
        menuToggle.setAttribute('aria-expanded', 'true');
        menuToggle.classList.add('active');
        mobileNav.removeAttribute('inert');
        mobileNav.setAttribute('aria-hidden', 'false');
        mobileNav.classList.add('is-open');
        document.body.style.overflow = 'hidden';
      };

      menuToggle.addEventListener('click', () => {
        const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
        if (isExpanded) {
          closeMenu();
        } else {
          openMenu();
        }
      });

      // Close mobile menu on link click
      mobileNav.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', closeMenu);
      });

      // Dismiss on Escape
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
          closeMenu();
        }
      });
    }

    /* ─── 5. Wire Interactive Lamp Controls & 3D Toolbar ─── */
    const lampToggles = document.querySelectorAll('.lamp-toggle, #lamp-toggle-btn, #tool-lamp-toggle, [data-lamp-toggle]');
    const applyStaticLampState = (isOn) => {
      document.body.classList.toggle('lamp-on', isOn);
      document.documentElement.classList.toggle('lamp-on', isOn);
      document.querySelectorAll('#lamp-toggle-btn .lamp-toggle-text, #tool-lamp-toggle .lamp-toggle-text').forEach(el => {
        el.textContent = isOn ? 'Lamp On' : 'Lamp Off';
      });
      lampToggles.forEach(t => {
        t.classList.toggle('is-active', isOn);
        t.setAttribute('aria-pressed', String(isOn));
      });
      try {
        localStorage.setItem('mhasmic_lamp_on', JSON.stringify(isOn));
      } catch (err) {}
    };

    let lampGlobalState = true;
    if (window.mhasmicScene) {
      lampGlobalState = window.mhasmicScene.isLampOn;
    } else {
      try {
        const savedLamp = localStorage.getItem('mhasmic_lamp_on');
        lampGlobalState = savedLamp !== null ? JSON.parse(savedLamp) !== false : document.body.classList.contains('lamp-on');
      } catch (err) {
        lampGlobalState = document.body.classList.contains('lamp-on');
      }
      applyStaticLampState(lampGlobalState);
    }

    lampToggles.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        lampGlobalState = window.mhasmicScene
          ? !window.mhasmicScene.isLampOn
          : !document.body.classList.contains('lamp-on');
        if (window.mhasmicScene) {
          window.mhasmicScene.toggleLampLight(lampGlobalState);
        } else {
          applyStaticLampState(lampGlobalState);
        }
      });
    });

    // Exploded View Toolbar Button
    const explodeToggleBtn = document.getElementById('tool-explode-toggle');
    if (explodeToggleBtn) {
      explodeToggleBtn.addEventListener('click', (e) => {
        e.preventDefault();
        if (window.mhasmicScene) {
          window.mhasmicScene.toggleExplode();
        }
      });
    }

    // Auto-Rotate Toolbar Button
    const rotateToggleBtn = document.getElementById('tool-rotate-toggle');
    if (rotateToggleBtn) {
      rotateToggleBtn.addEventListener('click', (e) => {
        e.preventDefault();
        if (window.mhasmicScene) {
          window.mhasmicScene.toggleAutoRotate();
        }
      });
    }

    // Reset View Toolbar Button
    const resetViewBtn = document.getElementById('tool-reset-view');
    if (resetViewBtn) {
      resetViewBtn.addEventListener('click', (e) => {
        e.preventDefault();
        if (window.mhasmicScene) {
          window.mhasmicScene.resetView();
        }
      });
    }

    // Illumination Spectrum Color Swatches (Amber, Crimson, Rose, Azure, Gold, Emerald)
    const lampColorDots = document.querySelectorAll('.lamp-color-dot, [data-lamp-color]');
    lampColorDots.forEach(dot => {
      dot.addEventListener('click', (e) => {
        e.preventDefault();
        const colorKey = dot.dataset.lampColor;
        if (colorKey && window.mhasmicScene && window.mhasmicScene.setLampColor) {
          window.mhasmicScene.setLampColor(colorKey);
        }
      });
    });

    // Kelvin / Spectrum Cycle Toggle Button
    const kelvinBtn = document.getElementById('tool-kelvin-toggle');
    if (kelvinBtn) {
      kelvinBtn.addEventListener('click', (e) => {
        e.preventDefault();
        if (window.mhasmicScene && window.mhasmicScene.cycleNextColor) {
          window.mhasmicScene.cycleNextColor();
        }
      });
    }

    // Stage Ambience / Background Color Switcher Dots
    const ambienceDots = document.querySelectorAll('.ambience-dot');
    ambienceDots.forEach(dot => {
      dot.addEventListener('click', (e) => {
        e.preventDefault();
        const theme = dot.dataset.bg || 'gallery';
        if (window.mhasmicScene && window.mhasmicScene.setBackdropColor) {
          window.mhasmicScene.setBackdropColor(theme);
        }
      });
    });

    /* ─── 6. Wire Craftsmanship Exploded View & Hardware Console ─── */
    const craftExplodeBtn = document.getElementById('craft-explode-btn');
    if (craftExplodeBtn) {
      craftExplodeBtn.addEventListener('click', (e) => {
        e.preventDefault();
        if (window.mhasmicScene) {
          window.mhasmicScene.explodeShade();
          const span = craftExplodeBtn.querySelector('span');
          if (span) span.textContent = 'Inside View Open ↑';

          const heroEl = document.getElementById('hero');
          if (heroEl) {
            heroEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        }
      });
    }

    const craftConsole = document.getElementById('craft-hardware-console');
    const craftSwitchBtn = document.getElementById('craft-switch-btn');
    const craftColorBtn = document.getElementById('craft-color-btn');
    const craftBrightnessBtn = document.getElementById('craft-brightness-btn');
    const craftSwitchVal = document.getElementById('craft-switch-val');

    const syncCraftConsole = () => {
      const scene = window.mhasmicScene;
      const isOn = scene ? scene.isLampOn : document.body.classList.contains('lamp-on');
      const brightness = scene ? (scene.brightness || 1.0) : 1.0;
      const colorCfg = scene && scene.lampColors ? (scene.lampColors[scene.currentColorKey] || scene.lampColors.amber) : null;
      const glowHex = colorCfg ? (colorCfg.css || '#FF6B1A') : '#FF6B1A';

      if (craftConsole) {
        craftConsole.classList.toggle('is-off', !isOn);
        craftConsole.style.setProperty('--console-glow', glowHex);
        craftConsole.style.setProperty('--console-opacity', isOn ? String(brightness) : '0');
      }
      if (craftSwitchBtn) {
        craftSwitchBtn.classList.toggle('is-active', isOn);
        craftSwitchBtn.setAttribute('aria-pressed', String(isOn));
      }
      if (craftSwitchVal) {
        craftSwitchVal.textContent = isOn ? 'On · Active' : 'Off · Standby';
      }
      if (craftBrightnessBtn) {
        const activeBars = isOn ? Math.max(1, Math.round(brightness * 4)) : 0;
        craftBrightnessBtn.querySelectorAll('.craft-node__bars span').forEach((bar, i) => {
          bar.classList.toggle('is-lit', i < activeBars);
        });
      }
    };

    if (craftSwitchBtn) {
      craftSwitchBtn.addEventListener('click', () => {
        if (window.mhasmicScene) window.mhasmicScene.toggleLampLight();
        else if (lampToggleBtn) lampToggleBtn.click();
        syncCraftConsole();
      });
    }
    if (craftColorBtn) {
      craftColorBtn.addEventListener('click', () => {
        if (window.mhasmicScene) window.mhasmicScene.cycleNextColor();
        syncCraftConsole();
      });
    }
    if (craftBrightnessBtn) {
      craftBrightnessBtn.addEventListener('click', () => {
        if (window.mhasmicScene) window.mhasmicScene.cycleBrightness();
        syncCraftConsole();
      });
    }

    window.addEventListener('mhasmic:lampToggled', syncCraftConsole);
    window.addEventListener('mhasmic:colorChanged', syncCraftConsole);
    window.addEventListener('mhasmic:brightnessChanged', syncCraftConsole);
    syncCraftConsole();

    /* ─── 7. Waitlist Forms Handling (Unified across index, collection, product) ─── */
    document.querySelectorAll('#waitlist-form, .waitlist__form, .waitlist-form, form[data-waitlist]').forEach(form => {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const input = form.querySelector('input[type="email"]');
        const submitBtn = form.querySelector('button[type="submit"]');
        const email = input ? input.value.trim() : '';
        const isValid = window.MhasmicUtils
          ? window.MhasmicUtils.isValidEmail(email)
          : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

        const existingError = form.parentElement.querySelector('.waitlist-error');
        if (existingError) existingError.remove();

        if (!isValid) {
          const errNote = document.createElement('p');
          errNote.className = 'waitlist-error';
          errNote.setAttribute('role', 'alert');
          errNote.style.cssText = 'color: #e06c53; font-size: 13px; letter-spacing: 0.5px; margin-top: 12px; font-family: var(--font-body);';
          errNote.textContent = 'Please enter a valid email address.';
          form.parentElement.appendChild(errNote);
          if (input) input.focus();
          return;
        }

        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.dataset.originalText = submitBtn.textContent;
          submitBtn.textContent = 'Sending...';
        }

        setTimeout(() => {
          try {
            const wKey = 'mhasmic_waitlist';
            const saved = JSON.parse(localStorage.getItem(wKey) || '[]');
            const list = Array.isArray(saved) ? saved : [];
            if (!list.some(item => item && item.email === email)) {
              list.unshift({ email, requestedAt: new Date().toISOString() });
              localStorage.setItem(wKey, JSON.stringify(list.slice(0, 50)));
            }
          } catch (err) {}

          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Added ✓';
          }
          if (input) input.value = '';

          const staticSuccess = document.getElementById('waitlist-success');
          if (staticSuccess && form.id === 'waitlist-form') {
            staticSuccess.hidden = false;
          } else {
            let note = form.parentElement.querySelector('.waitlist-confirmation');
            if (!note) {
              note = document.createElement('p');
              note.className = 'waitlist-confirmation';
              note.style.cssText = 'color: var(--amber, #D97532); font-size: 13px; letter-spacing: 1px; margin-top: 16px; font-family: var(--font-body);';
              form.parentElement.appendChild(note);
            }
            note.textContent = 'You are on the list. We will email you before the next release.';
          }

          setTimeout(() => {
            if (submitBtn && submitBtn.dataset.originalText) {
              submitBtn.textContent = submitBtn.dataset.originalText;
            }
          }, 3500);
        }, 450);
      });
    });

    // Synchronize initial cart badges
    updateAllCartCounts();
  });

})(window);
