/**
 * mhasmic — Scroll Animations & Micro-interactions
 * Uses CSS classes and IntersectionObserver (GSAP-enhanced when available)
 */
(function () {
  'use strict';

  /* ─────────────────────────────────────────
     UTILITY: animateCounter
     Animates a number from `from` to `to` over `duration` ms
  ───────────────────────────────────────── */
  function animateCounter(element, from, to, duration) {
    if (!element) return;
    const startTime = performance.now();

    function tick(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      const value = Math.round(from + (to - from) * eased);
      element.textContent = value;
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  /* ─────────────────────────────────────────
     HERO TEXT ENTRANCE
     Called by app.js after loader is dismissed
  ───────────────────────────────────────── */
  function triggerHeroEntrance() {
    const h1 = document.querySelector('.hero h1, .hero__title');
    const subtitle = document.querySelector('.hero .hero__subtitle, .hero p');
    const cta = document.querySelector('.hero .btn-primary, .hero .hero__cta');

    [
      { el: h1, delay: 200 },
      { el: subtitle, delay: 400 },
      { el: cta, delay: 600 },
    ].forEach(function (item) {
      if (!item.el) return;
      item.el.style.opacity = '0';
      item.el.style.transform = 'translateY(32px)';
      item.el.style.transition = 'opacity 900ms cubic-bezier(0.4,0,0.2,1), transform 900ms cubic-bezier(0.4,0,0.2,1)';
      setTimeout(function () {
        item.el.style.opacity = '1';
        item.el.style.transform = 'translateY(0)';
      }, item.delay);
    });
  }

  /* ─────────────────────────────────────────
     STAGGERED REVEAL — COLLECTION GRID
  ───────────────────────────────────────── */
  function initCollectionReveal() {
    const cards = document.querySelectorAll('.collection-grid .product-card, .collection .product-card');
    if (!cards.length) return;

    const delays = [0, 150, 300, 450];

    if (!('IntersectionObserver' in window)) {
      cards.forEach(function (card) { card.classList.add('in-view'); });
      return;
    }

    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          const idx = Array.from(cards).indexOf(entry.target);
          const delay = delays[idx] !== undefined ? delays[idx] : idx * 150;
          setTimeout(function () {
            entry.target.classList.add('in-view');
          }, delay);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

    cards.forEach(function (card) {
      card.classList.add('fade-up');
      observer.observe(card);
    });
  }

  /* ─────────────────────────────────────────
     PARALLAX TEXT — PHILOSOPHY SECTION
     Text moves at 0.3x scroll speed for depth
  ───────────────────────────────────────── */
  function initPhilosophyParallax() {
    const section = document.querySelector('#philosophy, .philosophy-section');
    if (!section) return;
    const textWrapper = section.querySelector('.philosophy__text, .section__content, p, h2');
    if (!textWrapper) return;

    let ticking = false;

    function applyParallax() {
      const rect = section.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      // Only apply when section is in view
      if (rect.bottom < 0 || rect.top > viewportHeight) {
        ticking = false;
        return;
      }
      const relativeScroll = (viewportHeight - rect.top) - viewportHeight / 2;
      const offset = relativeScroll * 0.3;
      textWrapper.style.transform = 'translateY(' + (-offset * 0.3) + 'px)';
      ticking = false;
    }

    window.addEventListener('scroll', function () {
      if (!ticking) {
        requestAnimationFrame(applyParallax);
        ticking = true;
      }
    }, { passive: true });
  }

  /* ─────────────────────────────────────────
     CRAFTSMANSHIP — SLIDE-IN ALTERNATING ROWS
  ───────────────────────────────────────── */
  function initCraftsmanshipReveal() {
    const rows = document.querySelectorAll('.craftsmanship__row, .alternating-row');
    if (!rows.length || !('IntersectionObserver' in window)) return;

    rows.forEach(function (row, index) {
      const isEven = index % 2 === 0;
      const leftContent = row.querySelector('.craftsmanship__text, .row__text, .row__left');
      const rightContent = row.querySelector('.craftsmanship__image, .row__image, .row__right');

      if (leftContent) {
        leftContent.style.opacity = '0';
        leftContent.style.transform = 'translateX(-60px)';
        leftContent.style.transition = 'opacity 900ms cubic-bezier(0.4,0,0.2,1), transform 900ms cubic-bezier(0.4,0,0.2,1)';
      }
      if (rightContent) {
        rightContent.style.opacity = '0';
        rightContent.style.transform = 'translateX(60px)';
        rightContent.style.transition = 'opacity 900ms cubic-bezier(0.4,0,0.2,1) 150ms, transform 900ms cubic-bezier(0.4,0,0.2,1) 150ms';
      }

      const observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            if (leftContent) {
              leftContent.style.opacity = '1';
              leftContent.style.transform = 'translateX(0)';
            }
            if (rightContent) {
              rightContent.style.opacity = '1';
              rightContent.style.transform = 'translateX(0)';
            }
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.15 });

      observer.observe(row);
    });
  }

  /* ─────────────────────────────────────────
     SCROLL INDICATOR — HIDE AFTER 100px
  ───────────────────────────────────────── */
  function initScrollIndicator() {
    const indicator = document.querySelector('.scroll-indicator, .hero__scroll-hint');
    if (!indicator) return;

    window.addEventListener('scroll', function () {
      if (window.scrollY > 100) {
        indicator.style.opacity = '0';
        indicator.style.pointerEvents = 'none';
      } else {
        indicator.style.opacity = '1';
        indicator.style.pointerEvents = '';
      }
    }, { passive: true });
  }

  /* ─────────────────────────────────────────
     HOVER MICRO-INTERACTIONS — PRODUCT CARDS
  ───────────────────────────────────────── */
  function initProductCardHover() {
    document.querySelectorAll('.product-card').forEach(function (card) {
      const badge = card.querySelector('.edition-badge, .product-card__badge');

      card.addEventListener('mouseenter', function () {
        card.style.boxShadow = '0 20px 60px rgba(58,46,42,0.08)';
        card.style.transition = 'box-shadow 400ms ease, transform 400ms ease';
        if (badge) {
          badge.style.transform = 'translateY(-3px)';
          badge.style.transition = 'transform 400ms ease';
        }
      });

      card.addEventListener('mouseleave', function () {
        card.style.boxShadow = '';
        if (badge) {
          badge.style.transform = 'translateY(0)';
        }
      });
    });
  }

  /* ─────────────────────────────────────────
     MAGNETIC CTA BUTTONS
     Button follows cursor within 80px radius, max 8px displacement
  ───────────────────────────────────────── */
  function initMagneticButtons() {
    document.querySelectorAll('.btn-primary').forEach(function (btn) {
      btn.addEventListener('mousemove', function (e) {
        const rect = btn.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        const dx = e.clientX - centerX;
        const dy = e.clientY - centerY;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < 80) {
          const strength = (1 - distance / 80) * 8;
          const moveX = (dx / distance) * strength;
          const moveY = (dy / distance) * strength;
          btn.style.transform = 'translate(' + moveX + 'px, ' + moveY + 'px)';
          btn.style.transition = 'transform 0.3s ease';
        }
      });

      btn.addEventListener('mouseleave', function () {
        btn.style.transform = 'translate(0, 0)';
        btn.style.transition = 'transform 0.5s ease';
      });
    });
  }

  /* ─────────────────────────────────────────
     CINEMATIC PAGE TRANSITIONS (placeholder)
     Future-proof: hook into router/navigation events
  ───────────────────────────────────────── */
  function initPageTransitions() {
    // Reserved for future implementation with a client-side router
    // Pattern: fade-out current page → load new → fade-in
    // window.mhasimicTransitions = { to: function(url) { ... } };
  }

  /* ─────────────────────────────────────────
     BOOT
  ───────────────────────────────────────── */
  function init() {
    initCollectionReveal();
    initPhilosophyParallax();
    initCraftsmanshipReveal();
    initScrollIndicator();
    initProductCardHover();
    initMagneticButtons();
    initPageTransitions();
  }

  document.addEventListener('DOMContentLoaded', init);

  // Expose public API for app.js to call
  window.mhasimicAnimations = {
    triggerHeroEntrance: triggerHeroEntrance,
    animateCounter: animateCounter,
  };

})();
