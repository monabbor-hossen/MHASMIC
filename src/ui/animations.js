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
    // Magnetic horizontal translation disabled so multi-button rows remain crisply aligned on hover.
    return;
  }

  /* ─────────────────────────────────────────
     STUDIO SCROLL REVEALS (SITE-WIDE)
     Smoothly reveals below-the-fold cards & sections across all pages
  ───────────────────────────────────────── */
  function initStudioScrollReveals(root) {
    const scope = root || document;
    const selectors = [
      '.section-header',
      '.craft-block',
      '.craft-gallery__item',
      '.craft-detail-item',
      '.featured-card',
      '.material-item',
      '.trust-signal',
      '.about-principle-card',
      '.about-value-card',
      '.about-metric',
      '.about-process-row',
      '.about-studio-stage',
      '.about-end-band',
      '.checkout-card',
      '.legal-card',
      '.cart-rec-card',
      '.wishlist-card',
      '.order-card'
    ].join(', ');

    const targets = Array.from(scope.querySelectorAll(selectors)).filter(function (el) {
      if (el.dataset.studioRevealWired === '1') return false;
      if (el.closest('.hero') || el.closest('.site-loader')) return false;
      return true;
    });

    if (!targets.length) return;

    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !('IntersectionObserver' in window)) {
      targets.forEach(function (el) {
        el.dataset.studioRevealWired = '1';
        el.classList.add('is-revealed');
      });
      return;
    }

    const viewportBottom = window.innerHeight || 900;
    const observer = new IntersectionObserver(function (entries) {
      let batchIndex = 0;
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const delay = Math.min(batchIndex * 65, 260);
        batchIndex++;
        el.style.transitionDelay = delay + 'ms';
        requestAnimationFrame(function () {
          el.classList.add('is-revealed');
        });
        setTimeout(function () {
          el.style.transitionDelay = '';
        }, delay + 700);
        observer.unobserve(el);
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -28px 0px' });

    targets.forEach(function (el) {
      el.dataset.studioRevealWired = '1';
      const rect = el.getBoundingClientRect();
      // Elements already in the initial viewport enter naturally without hiding
      if (rect.top < viewportBottom * 0.92) {
        el.classList.add('studio-reveal', 'is-revealed');
      } else {
        el.classList.add('studio-reveal');
        observer.observe(el);
      }
    });
  }

  /* ─────────────────────────────────────────
     SMOOTH SUBTLE PAGE NAVIGATION
  ───────────────────────────────────────── */
  function initPageTransitions() {
    window.addEventListener('pageshow', function (event) {
      if (event.persisted) {
        document.body.style.opacity = '1';
      }
    });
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
    initStudioScrollReveals();
    initPageTransitions();
  }

  document.addEventListener('DOMContentLoaded', init);

  // Expose public API for app.js and dynamic page scripts
  window.mhasimicAnimations = {
    triggerHeroEntrance: triggerHeroEntrance,
    animateCounter: animateCounter,
    refreshReveals: initStudioScrollReveals,
  };

})();
