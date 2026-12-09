/**
 * mhasmic — Atelier Vault & QR Provenance Registry
 * Dedicated page controller (vault.html) with live camera & image QR scanning,
 * edition registry verification, custody chronology, and collector services.
 */
(function (window) {
  'use strict';

  /* ─────────────────────────────────────────────────────────────
     PROVENANCE REGISTRY RECORDS
  ───────────────────────────────────────────────────────────── */
  const VAULT_RECORDS = {
    'MHA-SAHARA-014': {
      code: 'MHA-SAHARA-014',
      catalogId: 'lumina-sahara',
      editionLabel: 'Batch 14/100',
      statusLabel: 'Verified Authentic Lamp',
      timberLot: 'American Black Walnut · Batch #AW-26-04',
      shadeBatch: 'Matte Textured Shade · Batch #CW-14',
      ledSpec: '16.7M Color LEDs · Warm 2200K Default',
      controlSpec: 'Base Power Switch · Two Touch Pads',
      certId: 'MHAS-VAULT-2026-014 · Signed by Maker',
      completedSteps: 5,
      activeStep: -1,
      dates: [
        'Order logged · 12 Sep 2026',
        'Wood turned & assembled · 19 Sep 2026 (Chattogram)',
        'Light & touch checked · 24 Sep 2026',
        'Packed in wood crate & shipped · 26 Sep 2026',
        'Delivered & activated · 02 Oct 2026'
      ]
    },
    'UMBRA-007': {
      code: 'UMBRA-007',
      catalogId: 'umbra-01',
      editionLabel: 'Batch 07/100',
      statusLabel: 'Being Built in Workshop',
      timberLot: 'American Black Walnut · Batch #AW-26-11',
      shadeBatch: 'Curved Tulip Matte Shade · Batch #PF-07',
      ledSpec: '16.7M Color LEDs · Warm 2200K Amber',
      controlSpec: 'Base Power Switch · Color & Dim Touch',
      certId: 'MHAS-VAULT-2026-007 · Awaiting Final Check',
      completedSteps: 1,
      activeStep: 1,
      dates: [
        'Order logged · 28 Nov 2026',
        'In progress · Wood shaping & beeswax finish (~3 days left)',
        'Next · LED & touch sensor testing',
        'Next · Custom wood box packing',
        'Pending delivery & activation'
      ]
    },
    'VELA-003': {
      code: 'VELA-003',
      catalogId: 'vela-03',
      editionLabel: 'Batch 03/100',
      statusLabel: 'Out for Delivery',
      timberLot: 'Solid White Oak · Batch #WO-26-02',
      shadeBatch: 'Wide Matte Shade · Batch #WU-03',
      ledSpec: '16.7M Color LEDs · Warm 2400K Sand',
      controlSpec: 'Power Switch · Color & 4-Step Dimming',
      certId: 'MHAS-VAULT-2026-003 · Signed by Maker',
      completedSteps: 3,
      activeStep: 3,
      dates: [
        'Order logged · 09 Nov 2026',
        'White oak base finished · 18 Nov 2026',
        'Light & touch checked · 25 Nov 2026',
        'In transit · Tracking #ZRH-8841-CH',
        'Pending signature on arrival'
      ]
    },
    'LUMA-019': {
      code: 'LUMA-019',
      catalogId: 'luma-04',
      editionLabel: 'Batch 19/100',
      statusLabel: 'Light & Touch Testing',
      timberLot: 'Solid Canadian Maple · Batch #SM-26-09',
      shadeBatch: 'Smooth Bell Matte Shade · Batch #PB-19',
      ledSpec: '16.7M Color LEDs · Warm 2700K Gold',
      controlSpec: 'Power Switch · 4-Step Brightness & Color',
      certId: 'MHAS-VAULT-2026-019 · Testing Bench #04',
      completedSteps: 2,
      activeStep: 2,
      dates: [
        'Order logged · 18 Nov 2026',
        'Maple base oiled & sealed · 26 Nov 2026',
        'In progress · 24-hour LED & touch check',
        'Next · Wood crate shipping',
        'Pending delivery'
      ]
    },
    'SOLUM-088': {
      code: 'SOLUM-088',
      catalogId: 'solum-02',
      editionLabel: 'Batch 88/100 · Sold Out Series',
      statusLabel: 'Archived Authentic Lamp',
      timberLot: 'Smoked European Ebony · Batch #EE-25-19',
      shadeBatch: 'Dome Matte Shade · Batch #PD-88',
      ledSpec: '16.7M Color LEDs · Warm 2000K Ember',
      controlSpec: 'Base Power Switch · Two Touch Pads',
      certId: 'MHAS-VAULT-2025-088 · Archived Record',
      completedSteps: 5,
      activeStep: -1,
      dates: [
        'Order logged · 04 Oct 2025',
        'Smoked wood base finished · 16 Oct 2025',
        'Warm ember light checked · 22 Oct 2025',
        'Delivered · 30 Oct 2025 (Dhaka)',
        'Series complete · Design retired'
      ]
    }
  };

  const TIMELINE_TITLES = [
    'Order Logged',
    'Wood Shaping & Assembly',
    'Light & Touch Testing',
    'Packed & Shipped',
    'Delivered & Active'
  ];

  /* ─────────────────────────────────────────────────────────────
     ATELIER VAULT PAGE CONTROLLER
  ───────────────────────────────────────────────────────────── */
  class AtelierVault {
    constructor() {
      this.isVaultPage = Boolean(document.getElementById('vault-dossier'));
      this.stream = null;
      this.scanRafId = null;
      this.isScanning = false;
      this.videoDevices = [];
      this.activeDeviceIndex = 0;
      this.barcodeDetector = null;
      this.activeRecord = null;
      this.isOpen = false; // compatibility flag for global Escape handler in app.js

      if (this.isVaultPage) {
        this._initVaultPage();
      }
      this._bindLegacyTriggers();
    }

    _initVaultPage() {
      this.video = document.getElementById('vault-qr-video');
      this.canvas = document.getElementById('vault-qr-canvas');
      this.ctx = this.canvas ? this.canvas.getContext('2d', { willReadFrequently: true }) : null;
      this.qrFrame = document.getElementById('vault-qr-frame');
      this.qrPlaceholder = document.getElementById('vault-qr-placeholder');
      this.qrStatus = document.getElementById('vault-qr-status');
      this.startBtn = document.getElementById('vault-start-scan-btn');
      this.stopBtn = document.getElementById('vault-stop-scan-btn');
      this.switchBtn = document.getElementById('vault-switch-cam-btn');
      this.fileInput = document.getElementById('vault-qr-file');
      this.captureInput = document.getElementById('vault-qr-capture');
      this.captureBtn = document.getElementById('vault-qr-capture-btn');
      this.dropzone = document.getElementById('vault-qr-dropzone');
      this.lookupForm = document.getElementById('vault-lookup-form');
      this.codeInput = document.getElementById('vault-code-input');
      this.conciergeForm = document.getElementById('vault-concierge-form');
      this.downloadBtn = document.getElementById('vault-download-cert-btn');

      if ('BarcodeDetector' in window) {
        try {
          this.barcodeDetector = new window.BarcodeDetector({ formats: ['qr_code'] });
        } catch (err) {
          this.barcodeDetector = null;
        }
      }

      this._bindTabs();
      this._bindScannerControls();
      this._bindFileUpload();
      this._bindLookupForm();
      this._bindSampleChips();
      this._bindServicePills();
      this._bindConciergeForm();
      this._bindCertificateDownload();

      window.addEventListener('pagehide', () => this.stopCamera());

      // Check URL query parameters (e.g., vault.html?code=MHA-SAHARA-014)
      const params = new URLSearchParams(window.location.search);
      const initialCode = params.get('code') || params.get('edition') || 'MHA-SAHARA-014';
      this.resolveCode(initialCode, { fromUrl: Boolean(params.get('code') || params.get('edition')) });
    }

    _bindTabs() {
      const tabs = document.querySelectorAll('.vault-tab');
      const panels = document.querySelectorAll('.vault-tab-panel');

      tabs.forEach(tab => {
        tab.addEventListener('click', () => {
          const targetId = tab.getAttribute('aria-controls');
          tabs.forEach(t => {
            const active = t === tab;
            t.classList.toggle('is-active', active);
            t.setAttribute('aria-selected', active ? 'true' : 'false');
          });

          panels.forEach(panel => {
            const active = panel.id === targetId;
            panel.classList.toggle('is-active', active);
            panel.hidden = !active;
          });

          if (targetId !== 'panel-qr' && this.isScanning) {
            this.stopCamera();
          }
        });
      });
    }

    _bindScannerControls() {
      if (this.startBtn) {
        this.startBtn.addEventListener('click', () => this.startCamera());
      }
      if (this.stopBtn) {
        this.stopBtn.addEventListener('click', () => this.stopCamera());
      }
      if (this.switchBtn) {
        this.switchBtn.addEventListener('click', () => this.switchCamera());
      }
    }

    async startCamera(preferredDeviceId) {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        this._setQrStatus(
          'Live camera access requires HTTPS or localhost. You can upload a QR photo or use Serial Lookup.',
          'warning'
        );
        return;
      }

      this.stopCamera({ preserveStatus: true });
      this._setQrStatus('Starting camera...', 'info');

      try {
        const videoConstraints = preferredDeviceId
          ? { deviceId: { exact: preferredDeviceId }, width: { ideal: 1280 }, height: { ideal: 720 } }
          : { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } };

        this.stream = await navigator.mediaDevices.getUserMedia({
          video: videoConstraints,
          audio: false
        });

        this.video.srcObject = this.stream;
        await this.video.play();

        this.isScanning = true;
        if (this.qrFrame) this.qrFrame.classList.add('is-scanning');
        if (this.qrPlaceholder) this.qrPlaceholder.style.display = 'none';
        if (this.startBtn) this.startBtn.style.display = 'none';
        if (this.stopBtn) this.stopBtn.style.display = 'inline-flex';

        await this._refreshCameraList();
        this._setQrStatus('Camera active. Hold the QR code inside the frame.', 'info');
        this._scanLoop();
      } catch (err) {
        const isPermissionBlock = err && (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError');
        const msg = isPermissionBlock
          ? 'Camera permission was blocked by Android/browser (often due to a screen overlay or dimmer). Tap "Snap QR with Camera" or "Upload QR Photo" instead.'
          : 'No live camera found. Use "Snap QR with Camera" or "Upload QR Photo" below.';
        this._setQrStatus(msg, 'error');
        if (this.captureBtn) {
          this.captureBtn.style.display = 'inline-flex';
        }
        this.stopCamera({ preserveStatus: true });
      }
    }

    async _refreshCameraList() {
      if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) return;
      try {
        const devices = await navigator.mediaDevices.enumerateDevices();
        this.videoDevices = devices.filter(d => d.kind === 'videoinput');
        if (this.switchBtn) {
          this.switchBtn.style.display = this.videoDevices.length > 1 ? 'inline-flex' : 'none';
        }
      } catch (err) {
        this.videoDevices = [];
      }
    }

    switchCamera() {
      if (this.videoDevices.length < 2) return;
      this.activeDeviceIndex = (this.activeDeviceIndex + 1) % this.videoDevices.length;
      const nextDevice = this.videoDevices[this.activeDeviceIndex];
      if (nextDevice && nextDevice.deviceId) {
        this.startCamera(nextDevice.deviceId);
      }
    }

    stopCamera(options = {}) {
      this.isScanning = false;
      if (this.scanRafId) {
        cancelAnimationFrame(this.scanRafId);
        this.scanRafId = null;
      }
      if (this.stream) {
        this.stream.getTracks().forEach(track => track.stop());
        this.stream = null;
      }
      if (this.video) {
        this.video.srcObject = null;
      }
      if (this.qrFrame) this.qrFrame.classList.remove('is-scanning');
      if (this.qrPlaceholder) this.qrPlaceholder.style.display = '';
      if (this.startBtn) this.startBtn.style.display = 'inline-flex';
      if (this.stopBtn) this.stopBtn.style.display = 'none';
      if (this.switchBtn) this.switchBtn.style.display = 'none';

      if (!options.preserveStatus) {
        this._setQrStatus('Camera stopped. Ready for another QR scan or image upload.', 'neutral');
      }
    }

    async _scanLoop() {
      if (!this.isScanning || !this.video) return;

      if (this.video.readyState === this.video.HAVE_ENOUGH_DATA && this.video.videoWidth > 0) {
        const decoded = await this._decodeFromVideoFrame();
        if (decoded) {
          this._handleDecodedPayload(decoded, 'Live Camera QR Scan');
          this.stopCamera({ preserveStatus: true });
          return;
        }
      }

      this.scanRafId = requestAnimationFrame(() => this._scanLoop());
    }

    async _decodeFromVideoFrame() {
      // 1. Fast native BarcodeDetector when supported
      if (this.barcodeDetector) {
        try {
          const codes = await this.barcodeDetector.detect(this.video);
          if (codes && codes.length > 0 && codes[0].rawValue) {
            return codes[0].rawValue;
          }
        } catch (err) {
          // Fall back to jsQR
        }
      }

      // 2. Universal jsQR fallback
      if (typeof window.jsQR === 'function' && this.ctx && this.canvas) {
        const w = this.video.videoWidth;
        const h = this.video.videoHeight;
        if (w && h) {
          this.canvas.width = w;
          this.canvas.height = h;
          this.ctx.drawImage(this.video, 0, 0, w, h);
          const imgData = this.ctx.getImageData(0, 0, w, h);
          const qr = window.jsQR(imgData.data, w, h, { inversionAttempts: 'dontInvert' });
          if (qr && qr.data) {
            return qr.data;
          }
        }
      }

      return null;
    }

    _bindFileUpload() {
      [this.fileInput, this.captureInput].filter(Boolean).forEach(inputEl => {
        inputEl.addEventListener('change', (e) => {
          const file = e.target.files && e.target.files[0];
          if (file) {
            this._decodeImageFile(file);
            inputEl.value = '';
          }
        });
      });

      const dropTargets = [this.dropzone, this.qrFrame].filter(Boolean);
      dropTargets.forEach(target => {
        ['dragenter', 'dragover'].forEach(evt => {
          target.addEventListener(evt, (e) => {
            e.preventDefault();
            target.classList.add('is-dragover');
          });
        });

        ['dragleave', 'drop'].forEach(evt => {
          target.addEventListener(evt, (e) => {
            e.preventDefault();
            target.classList.remove('is-dragover');
          });
        });

        target.addEventListener('drop', (e) => {
          const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
          if (file) this._decodeImageFile(file);
        });
      });
    }

    _decodeImageFile(file) {
      if (!file.type.startsWith('image/')) {
        this._setQrStatus('Please choose a valid image file (PNG, JPG, WEBP) containing a QR code.', 'error');
        return;
      }

      this._setQrStatus('Inspecting uploaded QR image...', 'info');
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = async () => {
          const decoded = await this._decodeImageElement(img);
          if (decoded) {
            this._handleDecodedPayload(decoded, 'QR Image Scan');
          } else {
            this._setQrStatus(
              'No QR code could be detected in that image. Ensure the QR pattern is crisp and well-lit.',
              'error'
            );
          }
        };
        img.onerror = () => {
          this._setQrStatus('Unable to read the selected image file.', 'error');
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    }

    async _decodeImageElement(img) {
      if (this.barcodeDetector) {
        try {
          const codes = await this.barcodeDetector.detect(img);
          if (codes && codes.length > 0 && codes[0].rawValue) {
            return codes[0].rawValue;
          }
        } catch (err) {
          // Fall back to jsQR
        }
      }

      if (typeof window.jsQR === 'function' && this.ctx && this.canvas) {
        const maxDim = 1400;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        this.canvas.width = w;
        this.canvas.height = h;
        this.ctx.drawImage(img, 0, 0, w, h);
        const imgData = this.ctx.getImageData(0, 0, w, h);
        const qr = window.jsQR(imgData.data, w, h, { inversionAttempts: 'attemptBoth' });
        if (qr && qr.data) {
          return qr.data;
        }
      }

      return null;
    }

    _handleDecodedPayload(rawPayload, sourceLabel) {
      const extracted = this._extractCodeFromPayload(rawPayload);
      this._setQrStatus(`${sourceLabel} succeeded: "${rawPayload}"`, 'success');
      if (this.codeInput) {
        this.codeInput.value = extracted;
      }
      this.resolveCode(extracted, { rawPayload, sourceLabel });

      const dossier = document.getElementById('vault-dossier');
      if (dossier && window.innerWidth < 960) {
        dossier.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }

    _extractCodeFromPayload(raw) {
      const trimmed = String(raw || '').trim();
      if (!trimmed) return 'MHA-SAHARA-014';

      // JSON payload support: {"code": "UMBRA-007"}
      if (trimmed.startsWith('{')) {
        try {
          const parsed = JSON.parse(trimmed);
          const candidate = parsed.code || parsed.edition || parsed.serial || parsed.id;
          if (candidate) return String(candidate).trim();
        } catch (err) {
          // Continue with string parsing
        }
      }

      // URL payload support: https://.../vault.html?code=VELA-003
      if (/^https?:\/\//i.test(trimmed)) {
        try {
          const url = new URL(trimmed);
          const q = url.searchParams.get('code') || url.searchParams.get('edition') || url.searchParams.get('id');
          if (q) return q.trim();
        } catch (err) {
          // Continue
        }
      }

      return trimmed;
    }

    _bindLookupForm() {
      if (!this.lookupForm) return;
      this.lookupForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const code = this.codeInput ? this.codeInput.value.trim() : '';
        if (!code) return;
        this.resolveCode(code, { sourceLabel: 'Registry Lookup' });
      });
    }

    _bindSampleChips() {
      document.querySelectorAll('[data-sample-code]').forEach(chip => {
        chip.addEventListener('click', () => {
          const code = chip.getAttribute('data-sample-code');
          if (this.codeInput) this.codeInput.value = code;
          this.resolveCode(code, { sourceLabel: 'Sample Tag' });
        });
      });
    }

    _bindServicePills() {
      const hiddenInput = document.getElementById('vault-service-type');
      const pills = document.querySelectorAll('.vault-service-pill');
      pills.forEach(pill => {
        pill.addEventListener('click', () => {
          pills.forEach(p => {
            const active = p === pill;
            p.classList.toggle('is-active', active);
            p.setAttribute('aria-checked', active ? 'true' : 'false');
          });
          if (hiddenInput) {
            hiddenInput.value = pill.getAttribute('data-service') || pill.textContent.trim();
          }
        });
      });
    }

    resolveCode(rawCode, meta = {}) {
      const normalized = String(rawCode || '').trim().toUpperCase();
      let customRecords = {};
      try {
        const rawV = localStorage.getItem('mhasmic_vault_records');
        if (rawV) customRecords = JSON.parse(rawV) || {};
      } catch (e) {}
      const mergedRegistry = { ...VAULT_RECORDS, ...customRecords };

      let record = mergedRegistry[normalized];
      let isExactRegistryMatch = Boolean(record);

      if (!record) {
        // Fuzzy match by model keyword
        if (normalized.includes('UMBRA')) record = mergedRegistry['UMBRA-007'];
        else if (normalized.includes('VELA')) record = mergedRegistry['VELA-003'];
        else if (normalized.includes('LUMA')) record = mergedRegistry['LUMA-019'];
        else if (normalized.includes('SOLUM')) record = mergedRegistry['SOLUM-088'];
        else if (normalized.includes('SAHARA') || normalized.includes('MHA')) record = mergedRegistry['MHA-SAHARA-014'];
      }

      const catalog = window.MHASMIC_CATALOG;
      if (!record) {
        // Custom / external QR tag or unlisted serial
        const fallbackItem = catalog ? catalog.getById('lumina-sahara') : null;
        record = {
          code: meta.rawPayload || rawCode,
          catalogId: 'lumina-sahara',
          editionLabel: `Code ${normalized || 'CUSTOM'}`,
          statusLabel: meta.sourceLabel && meta.sourceLabel.includes('QR')
            ? 'QR Scanned · Custom Code'
            : 'Matched Standard Model',
          timberLot: fallbackItem ? fallbackItem.wood : 'Hand-Turned American Walnut',
          shadeBatch: fallbackItem ? fallbackItem.shadeMaterial : 'Matte Textured Shade',
          ledSpec: '16.7M Color LEDs',
          controlSpec: 'Base Power Switch · Two Touch Pads',
          certId: `MHAS-VERIFY-${normalized.replace(/[^A-Z0-9]/g, '').slice(0, 10) || 'TAG'}`,
          completedSteps: 2,
          activeStep: 2,
          dates: [
            'QR tag scanned cleanly',
            'Matched to lamp model specs',
            'Waiting for final manual check',
            'Shipping details updated on dispatch',
            'Use Support below if registering a gift'
          ],
          customName: meta.sourceLabel && meta.sourceLabel.includes('QR')
            ? 'Scanned QR Lamp Code'
            : `Lamp — ${normalized}`
        };
      }

      const catalogItem = catalog ? catalog.getById(record.catalogId) : null;
      const displayName = record.customName || `${catalogItem ? catalogItem.name : 'Lumina Sahara'} — ${record.editionLabel}`;
      const displaySubtitle = catalogItem
        ? `${catalogItem.subtitle} · ${isExactRegistryMatch ? 'Verified Record' : 'QR Tag Preview'}`
        : 'Limited Edition Lamp';

      this.activeRecord = {
        ...record,
        displayName,
        displaySubtitle,
        rawPayload: meta.rawPayload || rawCode
      };

      this._renderDossier(this.activeRecord);

      // Keep sample chips and concierge serial in sync
      document.querySelectorAll('[data-sample-code]').forEach(chip => {
        chip.classList.toggle('is-active', chip.getAttribute('data-sample-code') === normalized);
      });
      const serviceSerial = document.getElementById('vault-service-serial');
      if (serviceSerial && isExactRegistryMatch) {
        serviceSerial.value = record.code;
      }
    }

    _renderDossier(dossier) {
      const setText = (id, value) => {
        const el = document.getElementById(id);
        if (el) el.textContent = value;
      };

      setText('vault-res-name', dossier.displayName);
      setText('vault-res-subtitle', dossier.displaySubtitle);
      setText('vault-res-status', dossier.statusLabel);
      setText('vault-res-code', dossier.rawPayload || dossier.code);
      setText('vault-res-wood', dossier.timberLot);
      setText('vault-res-shade', dossier.shadeBatch);
      setText('vault-res-led', dossier.ledSpec);
      setText('vault-res-control', dossier.controlSpec);
      setText('vault-res-cert', `Certificate ID: ${dossier.certId}`);

      const inspectLink = document.getElementById('vault-inspect-link');
      if (inspectLink) {
        const prodHref = window.MHASMIC_ROUTES ? window.MHASMIC_ROUTES.to('product') : 'product.html';
        inspectLink.href = `${prodHref}?id=${encodeURIComponent(dossier.catalogId)}`;
      }

      const timelineEl = document.getElementById('vault-timeline');
      if (timelineEl) {
        timelineEl.innerHTML = TIMELINE_TITLES.map((title, idx) => {
          let stateClass = '';
          if (idx < dossier.completedSteps) stateClass = 'is-complete';
          else if (idx === dossier.activeStep) stateClass = 'is-active';

          return `
            <div class="vault-timeline__step ${stateClass}">
              <div class="vault-timeline__marker"></div>
              <div class="vault-timeline__info">
                <span class="vault-timeline__label">${this._escapeHtml(title)}</span>
                <span class="vault-timeline__date">${this._escapeHtml(dossier.dates[idx] || '')}</span>
              </div>
            </div>
          `;
        }).join('');
      }
    }

    _bindConciergeForm() {
      if (!this.conciergeForm) return;
      this.conciergeForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const typeEl = document.getElementById('vault-service-type');
        const serialEl = document.getElementById('vault-service-serial');
        const emailEl = document.getElementById('vault-service-email');
        const feedbackEl = document.getElementById('vault-concierge-feedback');

        const ticket = 'ATELIER-' + Math.floor(100000 + Math.random() * 900000);
        const serviceType = typeEl ? typeEl.value : 'Care Appointment';
        const serial = serialEl ? serialEl.value.trim().toUpperCase() : 'EDITION';
        const emailVal = emailEl ? emailEl.value.trim() : '';

        try {
          const reqs = JSON.parse(localStorage.getItem('mhasmic_vault_requests') || '[]');
          const next = Array.isArray(reqs) ? reqs : [];
          next.unshift({ ticket, serviceType, serial, email: emailVal, status: 'Open', createdAt: new Date().toISOString() });
          localStorage.setItem('mhasmic_vault_requests', JSON.stringify(next.slice(0, 40)));
        } catch (err) {}

        if (feedbackEl) {
          feedbackEl.textContent = `Request sent (${ticket}) for ${serial} — ${serviceType}. We will reply to ${emailVal || 'your email'}.`;
          feedbackEl.classList.add('is-visible');
        }
        this.conciergeForm.reset();
        if (serialEl && this.activeRecord) {
          serialEl.value = this.activeRecord.code;
        }
      });
    }

    _bindCertificateDownload() {
      if (!this.downloadBtn) return;
      this.downloadBtn.addEventListener('click', () => {
        const rec = this.activeRecord;
        if (!rec) return;

        const text = [
          '====================================================',
          'MHASMIC — LAMP AUTHENTICITY CERTIFICATE',
          '====================================================',
          `Lamp:           ${rec.displayName}`,
          `Serial / QR:    ${rec.rawPayload || rec.code}`,
          `Status:         ${rec.statusLabel}`,
          `Wood Base:      ${rec.timberLot}`,
          `Shade:          ${rec.shadeBatch}`,
          `Light Engine:   ${rec.ledSpec}`,
          `Controls:       ${rec.controlSpec}`,
          `Certificate ID: ${rec.certId}`,
          `Checked On:     ${new Date().toISOString()}`,
          '===================================================='
        ].join('\n');

        const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `mhasmic-provenance-${String(rec.code).toLowerCase().replace(/[^a-z0-9-_]/g, '-')}.txt`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(url);
      });
    }

    _setQrStatus(message, tone = 'neutral') {
      if (!this.qrStatus) return;
      this.qrStatus.textContent = message;
      this.qrStatus.dataset.tone = tone;
    }

    _escapeHtml(str) {
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    _bindLegacyTriggers() {
      // Only intercept explicit modal triggers or #portal anchors; real links to vault.html navigate normally.
      document.addEventListener('click', (e) => {
        const trigger = e.target.closest('[data-portal-modal], a[href="#portal"]');
        if (trigger) {
          e.preventDefault();
          window.location.href = window.MHASMIC_ROUTES ? window.MHASMIC_ROUTES.to('vault') : 'vault.html';
        }
      });
    }

    close() {
      if (this.isScanning) {
        this.stopCamera();
      }
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    const vault = new AtelierVault();
    window.atelierVault = vault;
    window.clientPortal = vault;
  });
})(typeof window !== 'undefined' ? window : this);
