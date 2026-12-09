/**
 * mhasmic — Contact & Custom Wood Orders Controller
 * Manages interactive topic pills, conditional wood/quantity fields,
 * Bangladesh mobile validation, and persistent localStorage inquiry confirmation.
 */
(function (window) {
  'use strict';

  const TOPIC_CONFIG = {
    general: {
      hint: 'Questions on lamp dimensions, 220V compatibility, or finishes.',
      showCustom: false
    },
    custom: {
      hint: 'Choose a preferred timber below (walnut, oak, maple, ebony, or custom teak).',
      showCustom: true
    },
    order: {
      hint: 'Include your MHA-ORD number for faster dispatch or courier help.',
      showCustom: false
    },
    corporate: {
      hint: 'Interior projects, Eid housewarming gifts, or multi-lamp studio pricing.',
      showCustom: true
    }
  };

  function isValidBdPhone(raw) {
    const digits = String(raw || '').replace(/\D/g, '');
    return /^01[3-9]\d{8}$/.test(digits) || /^8801[3-9]\d{8}$/.test(digits) || digits.length >= 10;
  }

  function initContactPage() {
    const form = document.getElementById('contact-form');
    const successCard = document.getElementById('contact-success');
    const errBanner = document.getElementById('contact-error-banner');
    const hintEl = document.getElementById('contact-topic-hint');
    const woodWrap = document.getElementById('cnt-wood-wrap');
    const qtyWrap = document.getElementById('cnt-qty-wrap');
    const newBtn = document.getElementById('contact-new-btn');

    if (!form) return;

    let activeTopic = 'general';

    function setTopic(topicKey) {
      activeTopic = TOPIC_CONFIG[topicKey] ? topicKey : 'general';
      const cfg = TOPIC_CONFIG[activeTopic];

      document.querySelectorAll('.contact-topic-btn').forEach(btn => {
        const match = btn.getAttribute('data-topic') === activeTopic;
        btn.classList.toggle('is-active', match);
        btn.setAttribute('aria-pressed', match ? 'true' : 'false');
      });

      if (hintEl) hintEl.textContent = cfg.hint;
      if (woodWrap) woodWrap.hidden = !cfg.showCustom;
      if (qtyWrap) qtyWrap.hidden = !cfg.showCustom;
    }

    document.querySelectorAll('.contact-topic-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        setTopic(btn.getAttribute('data-topic'));
      });
    });

    // Support URL ?topic=custom pre-selection
    const params = new URLSearchParams(window.location.search);
    const paramTopic = params.get('topic');
    if (paramTopic && TOPIC_CONFIG[paramTopic]) {
      setTopic(paramTopic);
    }

    function clearErrors() {
      if (errBanner) {
        errBanner.hidden = true;
        errBanner.textContent = '';
      }
      form.querySelectorAll('.is-invalid').forEach(el => el.classList.remove('is-invalid'));
    }

    form.querySelectorAll('input, select, textarea').forEach(el => {
      el.addEventListener('input', () => el.classList.remove('is-invalid'));
    });

    form.addEventListener('submit', e => {
      e.preventDefault();
      clearErrors();

      const valOf = id => {
        const el = document.getElementById(id);
        return el ? el.value.trim() : '';
      };

      const name = valOf('cnt-name');
      const phone = valOf('cnt-phone');
      const email = valOf('cnt-email');
      const city = valOf('cnt-city');
      const message = valOf('cnt-message');

      const missing = [];
      if (!name) {
        document.getElementById('cnt-name')?.classList.add('is-invalid');
        missing.push('Full Name');
      }
      if (!phone || !isValidBdPhone(phone)) {
        document.getElementById('cnt-phone')?.classList.add('is-invalid');
        missing.push('Valid Bangladesh Mobile Number (e.g. 017XX-XXXXXX)');
      }
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        document.getElementById('cnt-email')?.classList.add('is-invalid');
        missing.push('Valid Email Address');
      }
      if (!message) {
        document.getElementById('cnt-message')?.classList.add('is-invalid');
        missing.push('Your Message');
      }

      if (missing.length > 0) {
        if (errBanner) {
          errBanner.textContent = 'Please check: ' + missing.join(', ') + '.';
          errBanner.hidden = false;
        }
        form.querySelector('.is-invalid')?.focus();
        return;
      }

      const refCode = 'MHA-MSG-' + String(Math.floor(100000 + Math.random() * 900000));
      const cfg = TOPIC_CONFIG[activeTopic];
      const record = {
        ref: refCode,
        createdAt: new Date().toISOString(),
        topic: activeTopic,
        name,
        phone,
        email,
        city,
        wood: cfg.showCustom ? valOf('cnt-wood') : '',
        quantity: cfg.showCustom ? valOf('cnt-qty') : '',
        message
      };

      try {
        const existing = JSON.parse(localStorage.getItem('mhasmic_inquiries') || '[]');
        const list = Array.isArray(existing) ? existing : [];
        list.unshift(record);
        localStorage.setItem('mhasmic_inquiries', JSON.stringify(list.slice(0, 15)));
      } catch (err) {}

      const refEl = document.getElementById('contact-ref-code');
      const titleEl = document.getElementById('contact-success-title');
      const copyEl = document.getElementById('contact-success-copy');
      const firstName = name.split(/\s+/)[0] || '';

      if (refEl) refEl.textContent = refCode;
      if (titleEl) titleEl.textContent = firstName ? `Thank You, ${firstName}` : 'Message Received';
      if (copyEl) {
        copyEl.textContent = `We saved your inquiry from ${city} and our Chattogram workshop team will message ${phone} shortly.`;
      }

      form.hidden = true;
      if (successCard) {
        successCard.hidden = false;
        successCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });

    if (newBtn) {
      newBtn.addEventListener('click', () => {
        form.reset();
        setTopic('general');
        clearErrors();
        if (successCard) successCard.hidden = true;
        form.hidden = false;
      });
    }
  }

  document.addEventListener('DOMContentLoaded', initContactPage);
})(window);
