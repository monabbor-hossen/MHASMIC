/**
 * mhasmic — Shared Utilities
 * Luxury Artisan Lighting E-Commerce
 */
(function(window) {
  'use strict';

  const MhasmicUtils = {
    /**
     * Debounce function execution
     */
    debounce(fn, delay = 150) {
      let timer;
      return function(...args) {
        clearTimeout(timer);
        timer = setTimeout(() => fn.apply(this, args), delay);
      };
    },

    /**
     * Throttle function execution
     */
    throttle(fn, limit = 100) {
      let inThrottle = false;
      return function(...args) {
        if (!inThrottle) {
          fn.apply(this, args);
          inThrottle = true;
          setTimeout(() => (inThrottle = false), limit);
        }
      };
    },

    /**
     * Linear interpolation
     */
    lerp(start, end, factor) {
      return start + (end - start) * factor;
    },

    /**
     * Map range helper
     */
    mapRange(value, inMin, inMax, outMin, outMax) {
      return outMin + ((value - inMin) * (outMax - outMin)) / (inMax - inMin);
    },

    /**
     * Clamp number between min and max
     */
    clamp(value, min, max) {
      return Math.min(Math.max(value, min), max);
    },

    /**
     * Format currency display
     */
    formatPrice(amount, currency = 'BDT') {
      const num = Number(amount) || 0;
      if (currency === 'BDT') {
        return '৳ ' + num.toLocaleString('en-US', { minimumFractionDigits: 0 });
      }
      if (currency === 'EUR') {
        return '€ ' + num.toLocaleString('en-US', { minimumFractionDigits: 0 });
      }
      return '$' + num.toLocaleString('en-US', { minimumFractionDigits: 0 });
    },

    /**
     * Format edition scarcity label
     */
    formatEdition(editionNum, total = 100, remaining = 12) {
      const paddedNum = String(editionNum).padStart(2, '0');
      return `Edition ${paddedNum}/${total} — Only ${remaining} Remaining`;
    },

    /**
     * Check if element is in viewport with optional threshold
     */
    isInViewport(el, threshold = 0) {
      if (!el) return false;
      const rect = el.getBoundingClientRect();
      const windowHeight = window.innerHeight || document.documentElement.clientHeight;
      return rect.top <= windowHeight * (1 - threshold) && rect.bottom >= windowHeight * threshold;
    },

    /**
     * Smooth scroll to element
     */
    scrollTo(target, offset = 0) {
      const element = typeof target === 'string' ? document.querySelector(target) : target;
      if (!element) return;
      const bodyRect = document.body.getBoundingClientRect().top;
      const elementRect = element.getBoundingClientRect().top;
      const elementPosition = elementRect - bodyRect;
      const offsetPosition = elementPosition - offset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    },

    /**
     * Local storage safe wrapper
     */
    storage: {
      get(key, defaultValue = null) {
        try {
          const item = localStorage.getItem('mhasmic_' + key);
          return item ? JSON.parse(item) : defaultValue;
        } catch (e) {
          console.warn('[mhasmic] LocalStorage read error:', e);
          return defaultValue;
        }
      },
      set(key, value) {
        try {
          localStorage.setItem('mhasmic_' + key, JSON.stringify(value));
          return true;
        } catch (e) {
          console.warn('[mhasmic] LocalStorage write error:', e);
          return false;
        }
      },
      remove(key) {
        try {
          localStorage.removeItem('mhasmic_' + key);
        } catch (e) {}
      }
    },

    /**
     * Validate email format
     */
    isValidEmail(email) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim());
    },

    /**
     * Custom event bus
     */
    emit(eventName, detail = {}) {
      window.dispatchEvent(new CustomEvent('mhasmic:' + eventName, { detail }));
    },

    on(eventName, handler) {
      window.addEventListener('mhasmic:' + eventName, handler);
    },

    /**
     * Apply dynamic brand accent hex + synchronized RGB channel on :root
     */
    applyAccentColor(hex) {
      if (!hex || typeof hex !== 'string') return;
      const clean = hex.trim();
      const root = document.documentElement;
      root.style.setProperty('--amber', clean);
      const full = clean.replace(/^#/, '');
      const normalized = full.length === 3
        ? full.split('').map(c => c + c).join('')
        : full;
      if (/^[0-9a-fA-F]{6}$/.test(normalized)) {
        const r = parseInt(normalized.slice(0, 2), 16);
        const g = parseInt(normalized.slice(2, 4), 16);
        const b = parseInt(normalized.slice(4, 6), 16);
        root.style.setProperty('--amber-rgb', `${r}, ${g}, ${b}`);
      }
    }
  };

  window.MhasmicUtils = MhasmicUtils;
})(window);
