/**
 * mhasmic — Client Portal Modal
 * Exclusive order tracking & edition provenance
 */
(function (window) {
  'use strict';

  class ClientPortal {
    constructor() {
      this.isOpen = false;
      this.modal = null;
      this.previousActiveElement = null;
      this.init();
    }

    init() {
      this._createModalDOM();
      this._bindGlobalTriggers();
    }

    _createModalDOM() {
      if (document.getElementById('client-portal-modal')) return;

      const modalEl = document.createElement('div');
      modalEl.id = 'client-portal-modal';
      modalEl.className = 'portal-modal';
      modalEl.setAttribute('aria-hidden', 'true');
      modalEl.setAttribute('inert', '');
      modalEl.setAttribute('role', 'dialog');
      modalEl.setAttribute('aria-labelledby', 'portal-title');

      modalEl.innerHTML = `
        <div class="portal-modal__backdrop" data-portal-close></div>
        <div class="portal-modal__container">
          <button class="portal-modal__close" data-portal-close aria-label="Close Client Portal">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>

          <div class="portal-modal__header">
            <span class="portal-modal__eyebrow">Atelier Services</span>
            <h2 id="portal-title" class="portal-modal__title">Client Portal</h2>
            <p class="portal-modal__subtext">Access real-time provenance, crafting milestones, and private courier tracking for your edition.</p>
          </div>

          <div class="portal-modal__content">
            <form id="portal-track-form" class="portal-form">
              <div class="portal-form__group">
                <label for="portal-order-id" class="portal-form__label">Edition / Order Reference</label>
                <input type="text" id="portal-order-id" class="portal-form__input" placeholder="e.g. MHA-8821 or UMBRA-07" required />
              </div>
              <div class="portal-form__group">
                <label for="portal-email" class="portal-form__label">Client Email</label>
                <input type="email" id="portal-email" class="portal-form__input" placeholder="collector@private.com" required />
              </div>
              <button type="submit" class="btn-primary portal-form__submit">
                <span>Verify Edition Status</span>
              </button>
            </form>

            <div id="portal-result" class="portal-result" style="display: none;">
              <div class="portal-result__badge">
                <span class="scarcity-badge">Verified Collector Edition</span>
              </div>
              <h3 class="portal-result__product-name" id="portal-res-product">Umbra No.1 — Edition 07/100</h3>
              <p class="portal-result__specs" id="portal-res-specs">Solid American Walnut · Translucent Matte Resin · Switch &amp; Dual Touch Control</p>

              <!-- Progress Steps -->
              <div class="portal-timeline">
                <div class="portal-timeline__step is-complete">
                  <div class="portal-timeline__marker"></div>
                  <div class="portal-timeline__info">
                    <span class="portal-timeline__label">Acquisition Confirmed</span>
                    <span class="portal-timeline__date">Provenance logged into registry</span>
                  </div>
                </div>
                <div class="portal-timeline__step is-active">
                  <div class="portal-timeline__marker"></div>
                  <div class="portal-timeline__info">
                    <span class="portal-timeline__label">Artisan Sculpting & Hand-Turning</span>
                    <span class="portal-timeline__date">Currently on wood artisan bench (Estimated completion: 3 days)</span>
                  </div>
                </div>
                <div class="portal-timeline__step">
                  <div class="portal-timeline__marker"></div>
                  <div class="portal-timeline__info">
                    <span class="portal-timeline__label">Touch Sensor Calibration & Optical Inspection</span>
                    <span class="portal-timeline__date">Photometric tone testing & Certificate sealing</span>
                  </div>
                </div>
                <div class="portal-timeline__step">
                  <div class="portal-timeline__marker"></div>
                  <div class="portal-timeline__info">
                    <span class="portal-timeline__label">White-Glove Courier Dispatch</span>
                    <span class="portal-timeline__date">Custom timber-crated international transit</span>
                  </div>
                </div>
              </div>

              <div class="portal-result__cert">
                <div class="portal-cert-card">
                  <div class="portal-cert-card__icon">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                      <circle cx="12" cy="8" r="6"></circle>
                      <path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"></path>
                    </svg>
                  </div>
                  <div class="portal-cert-card__text">
                    <strong>Digital Certificate of Authenticity</strong>
                    <span>Archival ID: MHAS-VAL-2026-07 • Verified by Master Artisan</span>
                  </div>
                </div>
              </div>

              <button type="button" id="portal-reset-btn" class="btn-secondary btn--small" style="margin-top: 24px; width: 100%;">
                Track Another Piece
              </button>
            </div>
          </div>
        </div>
      `;

      document.body.appendChild(modalEl);
      this.modal = modalEl;

      // Bind events
      this.modal.querySelectorAll('[data-portal-close]').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          this.close();
        });
      });

      // Escape key to dismiss
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && this.isOpen) {
          this.close();
        }
      });

      const form = this.modal.querySelector('#portal-track-form');
      const result = this.modal.querySelector('#portal-result');
      const resetBtn = this.modal.querySelector('#portal-reset-btn');

      if (form) {
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          const orderId = document.getElementById('portal-order-id').value.trim();
          const submitBtn = form.querySelector('.portal-form__submit');

          submitBtn.disabled = true;
          submitBtn.innerHTML = '<span>Consulting Atelier Registry...</span>';

          setTimeout(() => {
            submitBtn.disabled = false;
            submitBtn.innerHTML = '<span>Verify Edition Status</span>';
            form.style.display = 'none';
            result.style.display = 'block';

            const prodNameEl = document.getElementById('portal-res-product');
            if (prodNameEl && orderId) {
              prodNameEl.textContent = `Umbra No.1 — Edition ${orderId.toUpperCase()}`;
            }
          }, 600);
        });
      }

      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          result.style.display = 'none';
          form.style.display = 'block';
          form.reset();
        });
      }
    }

    _bindGlobalTriggers() {
      document.addEventListener('click', (e) => {
        const trigger = e.target.closest('[data-portal], .nav-portal-link, a[href="#portal"]');
        if (trigger) {
          e.preventDefault();
          this.open();
        }
      });
    }

    open() {
      if (!this.modal) this._createModalDOM();
      this.previousActiveElement = document.activeElement;
      // Show modal and remove inert BEFORE moving focus so AT can find it
      this.modal.setAttribute('aria-hidden', 'false');
      this.modal.removeAttribute('inert');
      this.modal.classList.add('is-open');
      document.body.style.overflow = 'hidden';
      this.isOpen = true;

      // Use rAF so the modal is painted before we focus into it
      requestAnimationFrame(() => {
        const input = this.modal.querySelector('#portal-order-id');
        if (input) input.focus();
      });
    }

    close() {
      if (!this.modal) return;

      // Always blur synchronously first — this guarantees focus leaves the modal
      // BEFORE aria-hidden="true" is applied, eliminating the browser warning.
      const focused = document.activeElement;
      if (this.modal.contains(focused)) {
        focused.blur();
      }

      // Restore focus to the element that was active when the modal opened
      if (
        this.previousActiveElement &&
        typeof this.previousActiveElement.focus === 'function' &&
        document.body.contains(this.previousActiveElement)
      ) {
        this.previousActiveElement.focus();
      }

      this.modal.classList.remove('is-open');
      this.modal.setAttribute('aria-hidden', 'true');
      this.modal.setAttribute('inert', '');
      document.body.style.overflow = '';
      this.isOpen = false;
    }
  }

  // Inject luxury styles for portal modal
  const style = document.createElement('style');
  style.textContent = `
    .portal-modal {
      position: fixed;
      inset: 0;
      z-index: 10000;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 16px;
      opacity: 0;
      visibility: hidden;
      transition: opacity 0.5s cubic-bezier(0.19, 1, 0.22, 1), visibility 0.5s;
    }
    .portal-modal.is-open {
      opacity: 1;
      visibility: visible;
    }
    .portal-modal__backdrop {
      position: absolute;
      inset: 0;
      background: rgba(58, 46, 42, 0.65);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
    }
    .portal-modal__container {
      position: relative;
      background: var(--ivory, #FBF9F6);
      width: 100%;
      max-width: min(580px, 100%);
      max-height: 90dvh;
      overflow-y: auto;
      padding: clamp(24px, 5vw, 48px);
      border: 1px solid var(--caramel, #C29B7A);
      box-shadow: 0 30px 80px rgba(58, 46, 42, 0.25);
      transform: translateY(20px);
      transition: transform 0.5s cubic-bezier(0.19, 1, 0.22, 1);
      box-sizing: border-box;
    }
    .portal-modal.is-open .portal-modal__container {
      transform: translateY(0);
    }
    .portal-modal__close {
      position: absolute;
      top: 24px;
      right: 24px;
      background: none;
      border: none;
      color: var(--espresso, #3A2E2A);
      cursor: pointer;
      padding: 8px;
      transition: color 0.3s;
    }
    .portal-modal__close:hover {
      color: var(--amber, #D97532);
    }
    .portal-modal__eyebrow {
      font-family: var(--font-body, 'Montserrat', sans-serif);
      font-size: 11px;
      letter-spacing: 3px;
      text-transform: uppercase;
      color: var(--caramel, #C29B7A);
      display: block;
      margin-bottom: 8px;
    }
    .portal-modal__title {
      font-family: var(--font-heading, 'Playfair Display', serif);
      font-size: 32px;
      color: var(--espresso, #3A2E2A);
      margin: 0 0 12px;
      font-weight: 400;
    }
    .portal-modal__subtext {
      font-family: var(--font-body, 'Montserrat', sans-serif);
      font-size: 14px;
      line-height: 1.6;
      color: #72625C;
      margin: 0 0 32px;
    }
    .portal-form__group {
      margin-bottom: 24px;
    }
    .portal-form__label {
      display: block;
      font-family: var(--font-body, 'Montserrat', sans-serif);
      font-size: 11px;
      letter-spacing: 1.5px;
      text-transform: uppercase;
      color: var(--espresso, #3A2E2A);
      margin-bottom: 8px;
    }
    .portal-form__input {
      width: 100%;
      background: transparent;
      border: 1px solid rgba(194, 155, 122, 0.4);
      padding: 14px 18px;
      font-family: var(--font-body, 'Montserrat', sans-serif);
      font-size: 14px;
      color: var(--espresso, #3A2E2A);
      outline: none;
      transition: border-color 0.3s, background 0.3s;
    }
    .portal-form__input:focus {
      border-color: var(--amber, #D97532);
      background: rgba(255, 255, 255, 0.5);
    }
    .portal-form__submit {
      width: 100%;
      margin-top: 12px;
      padding: 16px 24px;
      cursor: pointer;
    }
    .portal-timeline {
      margin: 28px 0;
      position: relative;
      padding-left: 28px;
    }
    .portal-timeline::before {
      content: '';
      position: absolute;
      left: 7px;
      top: 10px;
      bottom: 10px;
      width: 2px;
      background: rgba(194, 155, 122, 0.3);
    }
    .portal-timeline__step {
      position: relative;
      margin-bottom: 24px;
    }
    .portal-timeline__marker {
      position: absolute;
      left: -28px;
      top: 4px;
      width: 16px;
      height: 16px;
      border-radius: 50%;
      background: var(--ivory, #FBF9F6);
      border: 2px solid var(--caramel, #C29B7A);
    }
    .portal-timeline__step.is-complete .portal-timeline__marker {
      background: var(--caramel, #C29B7A);
    }
    .portal-timeline__step.is-active .portal-timeline__marker {
      border-color: var(--amber, #D97532);
      background: var(--amber, #D97532);
      box-shadow: 0 0 12px rgba(217, 117, 50, 0.6);
    }
    .portal-timeline__label {
      display: block;
      font-family: var(--font-body, 'Montserrat', sans-serif);
      font-size: 13px;
      font-weight: 600;
      color: var(--espresso, #3A2E2A);
      letter-spacing: 0.5px;
    }
    .portal-timeline__date {
      display: block;
      font-family: var(--font-body, 'Montserrat', sans-serif);
      font-size: 12px;
      color: #8A7A72;
      margin-top: 4px;
    }
    .portal-result__product-name {
      font-family: var(--font-heading, 'Playfair Display', serif);
      font-size: 24px;
      color: var(--espresso, #3A2E2A);
      margin: 16px 0 6px;
    }
    .portal-result__specs {
      font-family: var(--font-body, 'Montserrat', sans-serif);
      font-size: 12px;
      color: var(--caramel, #C29B7A);
      margin: 0 0 20px;
    }
    .portal-cert-card {
      display: flex;
      align-items: center;
      gap: 16px;
      background: rgba(194, 155, 122, 0.12);
      border: 1px solid rgba(194, 155, 122, 0.3);
      padding: 16px 20px;
      margin-top: 20px;
    }
    .portal-cert-card__icon {
      color: var(--amber, #D97532);
      flex-shrink: 0;
    }
    .portal-cert-card__text strong {
      display: block;
      font-family: var(--font-body, 'Montserrat', sans-serif);
      font-size: 12px;
      color: var(--espresso, #3A2E2A);
      letter-spacing: 0.5px;
    }
    .portal-cert-card__text span {
      display: block;
      font-family: var(--font-body, 'Montserrat', sans-serif);
      font-size: 11px;
      color: #8A7A72;
      margin-top: 2px;
    }
  `;
  document.head.appendChild(style);

  document.addEventListener('DOMContentLoaded', () => {
    window.clientPortal = new ClientPortal();
  });

})(window);
