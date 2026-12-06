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
      editionLabel: 'Edition 14/100',
      statusLabel: 'Registered in Private Collection',
      timberLot: 'American Black Walnut · Lot #AW-26-04',
      shadeBatch: 'Translucent Matte Cellular Wave Resin · Optical Batch #CW-14',
      ledSpec: '24-bit Full-Spectrum LED · 16.7M Color Combinations (2200K Default)',
      controlSpec: 'Base Power Switch · Dual Capacitive Touch',
      certId: 'MHAS-VAULT-2026-014 · Signed by Master Artisan',
      completedSteps: 5,
      activeStep: -1,
      dates: [
        'Logged 12 Sep 2026 · Registry #01-014',
        'Completed 19 Sep 2026 · Bench #02, Zurich',
        'Calibrated 24 Sep 2026 · Zero-hotspot verified',
        'Dispatched 26 Sep 2026 · Timber-crated air transit',
        'Activated 02 Oct 2026 · Private Residence Custody'
      ]
    },
    'UMBRA-007': {
      code: 'UMBRA-007',
      catalogId: 'umbra-01',
      editionLabel: 'Edition 07/100',
      statusLabel: 'On Wood Artisan Bench',
      timberLot: 'Single-Billet Appalachian Walnut · Lot #AW-26-11',
      shadeBatch: 'Parabolic Flared Matte Resin · Optical Batch #PF-07',
      ledSpec: '24-bit Full-Spectrum LED · 16.7M Color Combinations (2200K Amber)',
      controlSpec: 'Tactile Base Switch · Color & Brightness Touch',
      certId: 'MHAS-VAULT-2026-007 · Pending Final Optical Seal',
      completedSteps: 1,
      activeStep: 1,
      dates: [
        'Logged 28 Nov 2026 · Registry #02-007',
        'In Progress · Hand-turning & beeswax sealing (Est. 3 days)',
        'Scheduled · Touch calibration & photometric check',
        'Scheduled · Custom timber crate preparation',
        'Awaiting collector activation upon arrival'
      ]
    },
    'VELA-003': {
      code: 'VELA-003',
      catalogId: 'vela-03',
      editionLabel: 'Edition 03/100',
      statusLabel: 'White-Glove Courier Transit',
      timberLot: 'Quarter-Sawn Solid White Oak · Lot #WO-26-02',
      shadeBatch: 'Wide Umbrella Optical Diffuser · Batch #WU-03',
      ledSpec: '24-bit Full-Spectrum LED · 16.7M Color Combinations (2400K Warm Sand)',
      controlSpec: 'Power Switch · Capacitive Color & 4-Step Dimming',
      certId: 'MHAS-VAULT-2026-003 · Signed by Master Artisan',
      completedSteps: 3,
      activeStep: 3,
      dates: [
        'Logged 09 Nov 2026 · Registry #03-003',
        'Completed 18 Nov 2026 · Medullary grain hand-oiled',
        'Calibrated 25 Nov 2026 · Photometric seal passed',
        'In Transit · Courier Waybill #ZRH-8841-CH',
        'Pending · Signature release at destination'
      ]
    },
    'LUMA-019': {
      code: 'LUMA-019',
      catalogId: 'luma-04',
      editionLabel: 'Edition 19/100',
      statusLabel: 'Optical & Touch Calibration',
      timberLot: 'Solid Canadian Sugar Maple · Lot #SM-26-09',
      shadeBatch: 'Precision Bell Matte Canopy · Batch #PB-19',
      ledSpec: '24-bit Full-Spectrum LED · 16.7M Color Combinations (2700K Gold)',
      controlSpec: 'Power Switch · One-Touch Brightness & Tone',
      certId: 'MHAS-VAULT-2026-019 · Calibration Bench #04',
      completedSteps: 2,
      activeStep: 2,
      dates: [
        'Logged 18 Nov 2026 · Registry #04-019',
        'Completed 26 Nov 2026 · Maple plinth & spindle sealed',
        'In Progress · 24-hour burn-in & touch sensor tuning',
        'Scheduled · Timber-crated dispatch',
        'Pending collector delivery'
      ]
    },
    'SOLUM-088': {
      code: 'SOLUM-088',
      catalogId: 'solum-02',
      editionLabel: 'Edition 88/100 · Closed Series',
      statusLabel: 'Archival Sealed Edition',
      timberLot: 'Fumed European Ebony · Lot #EE-25-19',
      shadeBatch: 'Parabolic Dome Matte Canopy · Batch #PD-88',
      ledSpec: '24-bit Full-Spectrum LED · 16.7M Color Combinations (2000K Ember)',
      controlSpec: 'Tactile Switch · Dual Capacitive Touch',
      certId: 'MHAS-VAULT-2025-088 · Closed Archive Vault',
      completedSteps: 5,
      activeStep: -1,
      dates: [
        'Logged 04 Oct 2025 · Registry #02-088',
        'Completed 16 Oct 2025 · Chamber-fumed ebony',
        'Calibrated 22 Oct 2025 · Deep ember photometric tune',
        'Delivered 30 Oct 2025 · Milan Private Collection',
        'Closed Archive · Molds sealed in Zurich vault'
      ]
    }
  };

  const TIMELINE_TITLES = [
    'Acquisition & Archive Entry',
    'Artisan Sculpting & Hand-Turning',
    'LED Calibration & Optical Inspection',
    'White-Glove Courier Dispatch',
    'Collector Registry Activation'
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
      this._setQrStatus('Initializing optical camera sensor...', 'info');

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
        this._setQrStatus('Scanner active. Align provenance QR badge inside the amber frame.', 'info');
        this._scanLoop();
      } catch (err) {
        const isPermissionBlock = err && (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError');
        const msg = isPermissionBlock
          ? 'Live camera permission was blocked by Android/browser (often caused by a hidden sidebar, screen dimmer, or overlay). Tap "Snap QR with Camera" or "Upload QR Photo" to scan immediately.'
          : 'No active live camera detected. Use "Snap QR with Camera" or "Upload QR Photo" below.';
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
      let record = VAULT_RECORDS[normalized];
      let isExactRegistryMatch = Boolean(record);

      if (!record) {
        // Fuzzy match by model keyword
        if (normalized.includes('UMBRA')) record = VAULT_RECORDS['UMBRA-007'];
        else if (normalized.includes('VELA')) record = VAULT_RECORDS['VELA-003'];
        else if (normalized.includes('LUMA')) record = VAULT_RECORDS['LUMA-019'];
        else if (normalized.includes('SOLUM')) record = VAULT_RECORDS['SOLUM-088'];
        else if (normalized.includes('SAHARA') || normalized.includes('MHA')) record = VAULT_RECORDS['MHA-SAHARA-014'];
      }

      const catalog = window.MHASMIC_CATALOG;
      if (!record) {
        // Custom / external QR tag or unlisted serial
        const fallbackItem = catalog ? catalog.getById('lumina-sahara') : null;
        record = {
          code: meta.rawPayload || rawCode,
          catalogId: 'lumina-sahara',
          editionLabel: `Reference ${normalized || 'CUSTOM'}`,
          statusLabel: meta.sourceLabel && meta.sourceLabel.includes('QR')
            ? 'Decoded QR Tag · Unregistered Serial'
            : 'Provisional Archive Match',
          timberLot: fallbackItem ? fallbackItem.wood : 'Hand-Turned Solid American Walnut',
          shadeBatch: fallbackItem ? fallbackItem.shadeMaterial : 'Translucent Matte Cellular Wave Resin',
          ledSpec: '24-bit Full-Spectrum LED · 16.7M Color Combinations',
          controlSpec: 'Base Power Switch · Dual Capacitive Touch',
          certId: `MHAS-VERIFY-${normalized.replace(/[^A-Z0-9]/g, '').slice(0, 10) || 'TAG'}`,
          completedSteps: 2,
          activeStep: 2,
          dates: [
            'Tag scanned and parsed cleanly',
            'Matched to Atelier specification baseline',
            'Awaiting master registry cross-check',
            'White-glove dispatch logged upon confirmation',
            'Register via Atelier Concierge below if newly gifted'
          ],
          customName: meta.sourceLabel && meta.sourceLabel.includes('QR')
            ? 'Decoded QR Provenance Payload'
            : `Atelier Piece — ${normalized}`
        };
      }

      const catalogItem = catalog ? catalog.getById(record.catalogId) : null;
      const displayName = record.customName || `${catalogItem ? catalogItem.name : 'Lumina Sahara'} — ${record.editionLabel}`;
      const displaySubtitle = catalogItem
        ? `${catalogItem.subtitle} · ${isExactRegistryMatch ? 'Verified Archive Entry' : 'Provisional Tag Inspection'}`
        : 'Limited Atelier Edition';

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
      setText('vault-res-cert', `Registry Seal: ${dossier.certId}`);

      const inspectLink = document.getElementById('vault-inspect-link');
      if (inspectLink) {
        inspectLink.href = `product.html?id=${encodeURIComponent(dossier.catalogId)}`;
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

        if (feedbackEl) {
          feedbackEl.textContent = `Request logged (${ticket}) for ${serial} — ${serviceType}. Our Zurich concierge will reply to ${emailEl ? emailEl.value.trim() : 'your email'}.`;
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
          'MHASMIC ATELIER — PROVENANCE & AUTHENTICITY RECORD',
          '====================================================',
          `Edition:            ${rec.displayName}`,
          `Tag / Serial:       ${rec.rawPayload || rec.code}`,
          `Status:             ${rec.statusLabel}`,
          `Timber Provenance:  ${rec.timberLot}`,
          `Optical Canopy:     ${rec.shadeBatch}`,
          `Illumination:       ${rec.ledSpec}`,
          `Tactile Controls:   ${rec.controlSpec}`,
          `Certificate Seal:   ${rec.certId}`,
          `Verified At:        ${new Date().toISOString()}`,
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
          window.location.href = 'vault.html';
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
