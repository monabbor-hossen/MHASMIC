/**
 * mhasmic — Main Application Orchestrator
 * Luxury Artisan Lighting E-Commerce
 */
(function () {
  'use strict';

  /* ─────────────────────────────────────────
     SITE LOADER — INTERACTIVE SKELETON
  ───────────────────────────────────────── */
  function initLoader() {
    const loader = document.querySelector('#site-loader, .site-loader');
    if (!loader) return;

    // Respect saved theme immediately so skeleton matches user's Lamp On/Off state
    try {
      const savedLamp = localStorage.getItem('mhasmic_lamp_on');
      if (savedLamp === 'false') {
        document.documentElement.classList.remove('lamp-on');
        document.body.classList.remove('lamp-on');
      }
    } catch (e) {}

    const statusEl = loader.querySelector('.skel-status-text');
    const has3DStage = Boolean(document.getElementById('hero-canvas'));
    const messages = has3DStage
      ? ['Loading Studio…', 'Loading 3D Lamp…', 'Warming Up Light…']
      : ['Loading Page…', 'Getting Ready…'];

    let msgIdx = 0;
    const msgTimer = statusEl
      ? setInterval(function () {
          msgIdx = (msgIdx + 1) % messages.length;
          statusEl.textContent = messages[msgIdx];
        }, 550)
      : null;

    let dismissed = false;
    const startTime = performance.now();
    const minVisibleMs = has3DStage ? 750 : 420;
    const maxWaitMs = has3DStage ? 2300 : 850;

    function dismissLoader() {
      if (dismissed) return;
      const elapsed = performance.now() - startTime;
      const remaining = Math.max(0, minVisibleMs - elapsed);

      dismissed = true;
      setTimeout(function () {
        if (msgTimer) clearInterval(msgTimer);
        loader.classList.add('is-hidden');
        document.body.classList.remove('is-loading');

        setTimeout(function () {
          try { loader.remove(); } catch (e) {}
          if (window.mhasimicAnimations && window.mhasimicAnimations.triggerHeroEntrance) {
            window.mhasimicAnimations.triggerHeroEntrance();
          }
        }, 650);
      }, remaining);
    }

    if (has3DStage) {
      window.addEventListener('mhasmic:modelLoaded', dismissLoader, { once: true });
    }

    if (document.readyState === 'complete') {
      if (!has3DStage) dismissLoader();
    } else {
      window.addEventListener('load', function () {
        if (!has3DStage) dismissLoader();
      }, { once: true });
    }

    setTimeout(dismissLoader, maxWaitMs);
  }

  /* ─────────────────────────────────────────
     SCROLL-AWARE NAVIGATION
  ───────────────────────────────────────── */
  function initNav() {
    const header = document.getElementById('site-nav') || document.querySelector('header');
    const nav = document.querySelector('nav, .nav');

    function onScroll() {
      const isScrolled = window.scrollY > 20;
      if (header) {
        header.classList.toggle('is-scrolled', isScrolled);
        header.classList.toggle('nav--scrolled', isScrolled);
      }
      if (nav) {
        nav.classList.toggle('nav--scrolled', isScrolled);
      }
      updateActiveNavLink();
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // Mobile menu toggle is orchestrated cleanly in init.js
  }

  /* ─────────────────────────────────────────
     ACTIVE LINK HIGHLIGHTING
  ───────────────────────────────────────── */
  function updateActiveNavLink() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav__links a[href^="#"], .nav-links a[href^="#"]');
    if (!navLinks.length) return;

    let currentSection = '';
    sections.forEach(function (section) {
      const rect = section.getBoundingClientRect();
      if (rect.top <= 140 && rect.bottom >= 140) {
        currentSection = section.id;
      }
    });

    navLinks.forEach(function (link) {
      link.classList.remove('active', 'is-active');
      if (currentSection && link.getAttribute('href') === '#' + currentSection) {
        link.classList.add('active', 'is-active');
      }
    });
  }

  /* ─────────────────────────────────────────
     SMOOTH SCROLL FOR NAV LINKS
  ───────────────────────────────────────── */
  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
      anchor.addEventListener('click', function (e) {
        const targetId = this.getAttribute('href');
        if (targetId === '#') {
          e.preventDefault();
          return;
        }
        const target = document.querySelector(targetId);
        if (!target) return;
        e.preventDefault();

        const mobileNav = document.getElementById('mobile-nav');
        if (mobileNav && mobileNav.classList.contains('is-open')) {
          mobileNav.classList.remove('is-open');
          mobileNav.setAttribute('aria-hidden', 'true');
          mobileNav.setAttribute('inert', '');
          document.body.style.overflow = '';
        }
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  }

  /* ─────────────────────────────────────────
     LAMP TOGGLE
  ───────────────────────────────────────── */
  function initLampToggle() {
    // Sync initial aria/active state from default lamp-on mode (clicks handled in init.js)
    const lampToggleBtn = document.querySelector('.lamp-toggle');
    if (!lampToggleBtn) return;
    const isOn = document.body.classList.contains('lamp-on');
    lampToggleBtn.classList.toggle('lamp--on', isOn);
    lampToggleBtn.classList.toggle('is-active', isOn);
    lampToggleBtn.setAttribute('aria-pressed', isOn);
  }

  /* ─────────────────────────────────────────
     SCROLL PROGRESS BAR
  ───────────────────────────────────────── */
  function initScrollProgress() {
    const bar = document.createElement('div');
    bar.id = 'scroll-progress';
    bar.style.cssText = [
      'position:fixed',
      'top:0',
      'left:0',
      'height:2px',
      'width:0%',
      'background:var(--amber,#D97532)',
      'z-index:9999',
      'transition:width 0.1s linear',
      'pointer-events:none',
    ].join(';');
    document.body.prepend(bar);

    window.addEventListener('scroll', function () {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      bar.style.width = pct + '%';
    }, { passive: true });
  }

  /* ─────────────────────────────────────────
     SCARCITY COUNTER (simulated live)
  ───────────────────────────────────────── */
  function initScarcityCounter() {
    const scarcityEl = document.querySelector('[data-scarcity]');
    if (!scarcityEl) return;

    const target = parseInt(scarcityEl.dataset.scarcityTarget || '88', 10);
    const full = parseInt(scarcityEl.dataset.scarcityFull || '100', 10);
    const duration = 1500;
    const start = performance.now();

    function tick(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(full - (full - target) * eased);
      scarcityEl.textContent = 'Edition 07/' + full + ' — Only ' + (full - current) + ' Remaining';
      if (progress < 1) requestAnimationFrame(tick);
    }

    // Start animation after a brief delay
    setTimeout(function () { requestAnimationFrame(tick); }, 600);
  }

  /* ─────────────────────────────────────────
     INTERSECTION OBSERVER — FADE-UP REVEALS
  ───────────────────────────────────────── */
  function initFadeUpObserver() {
    const targets = document.querySelectorAll('.fade-up, .fade-in-up');
    if (!('IntersectionObserver' in window)) {
      // Fallback: show all elements
      targets.forEach(function (el) {
        el.classList.add('in-view', 'is-visible');
      });
      return;
    }

    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view', 'is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.05,
      rootMargin: '0px 0px -40px 0px',
    });

    targets.forEach(function (el) {
      observer.observe(el);
    });
  }

  /* ─────────────────────────────────────────
     KEYBOARD NAVIGATION
  ───────────────────────────────────────── */
  function initKeyboardNav() {
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        // Close cart
        if (window.mhasimicCart && window.mhasimicCart.isOpen) {
          window.mhasimicCart.close();
        }
        // Close portal
        if (window.clientPortal && window.clientPortal.isOpen) {
          window.clientPortal.close();
        }
        // Close mobile nav
        const nav = document.querySelector('nav, .nav');
        if (nav && nav.classList.contains('nav--open')) {
          nav.classList.remove('nav--open');
          document.body.style.overflow = '';
        }
      }
    });
  }

  /* ─────────────────────────────────────────
     FORM VALIDATION — WAITLIST
  ───────────────────────────────────────── */
  function initWaitlistForm() {
    const form = document.querySelector('.waitlist-form, form[data-waitlist]');
    if (!form) return;

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const emailInput = form.querySelector('input[type="email"]');
      if (!emailInput) return;

      const email = emailInput.value.trim();
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      // Clear previous messages
      const existing = form.querySelector('.form-message');
      if (existing) existing.remove();

      if (!emailPattern.test(email)) {
        showFormMessage(form, 'Please enter a valid email address.', 'error');
        return;
      }

      // Save waitlist request locally so user signups are preserved
      try {
        const key = 'mhasmic_waitlist';
        const list = JSON.parse(localStorage.getItem(key) || '[]');
        const next = Array.isArray(list) ? list : [];
        if (!next.some(entry => entry && entry.email === email)) {
          next.unshift({ email, requestedAt: new Date().toISOString() });
          localStorage.setItem(key, JSON.stringify(next.slice(0, 50)));
        }
      } catch (err) {}

      // Success
      emailInput.value = '';
      showFormMessage(form, 'Your early access request has been saved.', 'success');
    });
  }

  function showFormMessage(form, text, type) {
    const msg = document.createElement('p');
    msg.className = 'form-message form-message--' + type;
    msg.textContent = text;
    msg.style.cssText = [
      'margin-top:12px',
      'font-size:13px',
      'letter-spacing:1px',
      'font-family:var(--font-body,Montserrat,sans-serif)',
      type === 'success'
        ? 'color:var(--amber,#D97532)'
        : 'color:#c0392b',
    ].join(';');
    form.appendChild(msg);
  }

  /* ─────────────────────────────────────────
     BOOT
  ───────────────────────────────────────── */
  initLoader();

  document.addEventListener('DOMContentLoaded', function () {
    initNav();
    initSmoothScroll();
    initLampToggle();
    initScrollProgress();
    initScarcityCounter();
    initFadeUpObserver();
    initKeyboardNav();
  });

})();
