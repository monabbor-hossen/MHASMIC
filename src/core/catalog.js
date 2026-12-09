/**
 * MHASMIC ATELIER — Master Product Catalog Architecture
 * =====================================================
 * Central single source of truth for all sculpted lamp designs.
 *
 * HOW TO PUBLISH A NEW LAMP DESIGN:
 * ---------------------------------
 * 1. Add a new object entry to `MHASMIC_CATALOG` below with a unique `id`.
 * 2. Define the architectural specifications (name, silhouette, wood, shade, kelvin, price, edition).
 * 3. (Optional) Place your 3D GLB file in `vault_source/`, run `scripts/protect_models.ps1`, and set `modelId: 'your-id'`.
 *    If no custom sculpture vault exists yet, omit or set to `'lumina-sahara'` to enable 3D preview.
 * 4. The new lamp will automatically appear across:
 *    - The Collection Catalog (`collection.html`)
 *    - Dynamic Product Detail pages (`product.html?id=your-id`)
 *    - Cart Drawer & White-Glove Allocation Concierge
 *    - Homepage Collection showcases (`index.html`)
 */

(function(window) {
  'use strict';

  const MHASMIC_CATALOG = {
    // ── EDITION 01: LUMINA SAHARA (FLAGSHIP DEBUT) ──
    'lumina-sahara': {
      id: 'lumina-sahara',
      alias: 'meridian-arc',
      name: 'Lumina Sahara',
      subtitle: 'Textured Wave Shade',
      edition: 'Batch 01/100 · Signature Lamp',
      totalEditions: 100,
      remaining: 12,
      remainingText: 'Only 12 Left',
      status: 'available', // available | closed | upcoming
      isFlagship: true,
      price: 14500,
      currency: 'BDT',
      wood: 'Hand-Turned American Walnut',
      shadeMaterial: 'Matte Textured Shade',
      control: 'Power Switch · Color & Dim Touch',
      power: '2m Woven Cord · USB-C',
      kelvin: '2200K Warm Amber (6 Colors)',
      dimensions: 'H: 340mm × W: 215mm × D: 215mm',
      weight: '2.4 kg',
      leadTime: 'Includes wooden shipping box & signed certificate',
      modelId: 'lumina-sahara',
      cameraZoom: 3.7,
      description: 'Precision-crafted and artisan-made in a limited batch of 100 numbered lamps. This sculpted piece pairs seamless geometry with a translucent matte finish for soft, glare-free 2200K warm light. Built on a hand-turned American walnut base with a physical power switch plus touch controls for color and brightness.',
      spec1Title: 'Seamless Shade Fit',
      spec1Desc: 'The matte diffuser rests gracefully on the hand-turned wooden stem — zero screws or visible hardware.',
      spec2Title: 'Switch & Dual Touch',
      spec2Desc: 'Use the base switch for power, touch once to shift light hue, and touch softly to adjust room brightness.',
      spec3Title: 'Soft 16.7M Color LED',
      spec3Desc: 'Our multi-color LED light engine creates 16.7 million rich color combinations through a glare-free matte shade.',
      provenance: 'Listed in our lamp registry under Batch No. 01 with sustainably harvested American walnut.'
    },

    // ── EDITION 02: UMBRA NO.1 ──
    'umbra-01': {
      id: 'umbra-01',
      alias: 'umbra',
      name: 'Umbra No.1',
      subtitle: 'Curved Tulip Shade',
      edition: 'Batch 02/100',
      totalEditions: 100,
      remaining: 23,
      remainingText: '23 of 100 Left',
      status: 'available',
      isFlagship: false,
      price: 12500,
      currency: 'BDT',
      wood: 'Solid American Walnut',
      shadeMaterial: 'Curved Translucent Matte Shade',
      control: 'Power Switch · Color & Dim Touch',
      power: '2m Woven Cord · USB-C',
      kelvin: '2200K Warm Amber',
      dimensions: 'H: 320mm × W: 200mm × D: 200mm',
      weight: '2.2 kg',
      leadTime: 'Made to order (ships in 2–3 weeks)',
      modelId: 'lumina-sahara',
      cameraZoom: 3.7,
      description: 'A smooth tulip canopy that casts calm, indirect light across desks or bedside tables. Precision-crafted with seamless geometry and a translucent matte finish over solid American walnut.',
      spec1Title: 'Tulip Shape',
      spec1Desc: 'Designed to guide soft warm light outward while hiding glare from direct eye level.',
      spec2Title: 'Simple Switch & Touch',
      spec2Desc: 'A physical base switch turns power on or off cleanly, while touch pads adjust color and brightness.',
      spec3Title: 'Solid Walnut Grain',
      spec3Desc: 'Turned from one solid block of walnut wood so the natural grain flows smoothly from base to neck.',
      provenance: 'Listed in our lamp registry under Batch No. 02 · Solid American walnut.'
    },

    // ── EDITION 03: VELA NO.3 ──
    'vela-03': {
      id: 'vela-03',
      alias: 'vela',
      name: 'Vela No.3',
      subtitle: 'Wide Umbrella Shade',
      edition: 'Batch 03/100',
      totalEditions: 100,
      remaining: 7,
      remainingText: 'Only 7 Left',
      status: 'available',
      isFlagship: false,
      price: 15500,
      currency: 'BDT',
      wood: 'Solid White Oak',
      shadeMaterial: 'Wide Matte Diffuser Shade',
      control: 'Power Switch · Color & Dim Touch',
      power: '2m Woven Cord · USB-C',
      kelvin: '2400K Warm Sand',
      dimensions: 'H: 360mm × W: 260mm × D: 260mm',
      weight: '2.6 kg',
      leadTime: 'Numbered & ready to ship',
      modelId: 'lumina-sahara',
      cameraZoom: 3.7,
      description: 'Wide umbrella shade that spreads gentle reading light down onto a solid white oak wood base. Built with seamless geometry and a translucent matte finish for smooth room lighting.',
      spec1Title: 'Wide Light Spread',
      spec1Desc: 'The 260mm wide shade casts a broad pool of soft light ideal for desks, side tables, and reading corners.',
      spec2Title: 'Hand-Oiled White Oak',
      spec2Desc: 'Solid white oak hand-finished with natural oil to protect the wood and highlight the grain.',
      spec3Title: 'Touch Color & Dimming',
      spec3Desc: 'Includes a base power switch plus touch sensors for switching light color and brightness.',
      provenance: 'Listed in our lamp registry under Batch No. 03.'
    },

    // ── EDITION 04: SOLUM NO.2 ──
    'solum-02': {
      id: 'solum-02',
      alias: 'solum',
      name: 'Solum No.2',
      subtitle: 'Dome Shade',
      edition: 'Batch 02/100 · Sold Out',
      totalEditions: 100,
      remaining: 0,
      remainingText: 'Sold Out · 100/100 Claimed',
      status: 'closed',
      isFlagship: false,
      price: 11500,
      currency: 'BDT',
      wood: 'Dark Smoked Ebony',
      shadeMaterial: 'Rounded Dome Matte Shade',
      control: 'Power Switch · Two Touch Pads',
      power: '2m Woven Cord · USB-C',
      kelvin: '2000K Deep Ember',
      dimensions: 'H: 310mm × W: 195mm × D: 195mm',
      weight: '2.7 kg',
      leadTime: 'Sold Out · Join the waitlist below for updates',
      modelId: 'lumina-sahara',
      cameraZoom: 3.7,
      description: 'Dark smoked ebony wood base paired with a rounded dome shade. All 100 numbered lamps have been claimed. Join the waitlist below to hear about future designs.',
      spec1Title: 'Smoked Wood Finish',
      spec1Desc: 'European ebony darkened naturally with smoke to bring out deep charcoal wood tones without paint.',
      spec2Title: 'Extra-Warm Evening Glow',
      spec2Desc: 'Tuned to soft 2000K candlelight warmth for cozy late-evening lighting.',
      spec3Title: 'All 100 Claimed',
      spec3Desc: 'All 100 certificates have been issued to owners.',
      provenance: 'Batch No. 02 · Sold out and closed.'
    },

    // ── EDITION 05: LUMA NO.4 ──
    'luma-04': {
      id: 'luma-04',
      alias: 'luma',
      name: 'Luma No.4',
      subtitle: 'Smooth Bell Shade',
      edition: 'Batch 04/100 · New',
      totalEditions: 100,
      remaining: 100,
      remainingText: '100 Left · New Release',
      status: 'available',
      isFlagship: false,
      price: 16500,
      currency: 'BDT',
      wood: 'Solid Canadian Maple',
      shadeMaterial: 'Bell Shade with Translucent Matte Finish',
      control: 'Power Switch · Brightness & Color Touch',
      power: '2m Woven Cord · USB-C',
      kelvin: '2700K Warm Gold',
      dimensions: 'H: 350mm × W: 220mm × D: 220mm',
      weight: '2.3 kg',
      leadTime: 'Made to order (ships in 3–4 weeks)',
      modelId: 'lumina-sahara',
      cameraZoom: 3.7,
      description: 'Precision-crafted bell shade on light Canadian maple wood. Spreads clean, focused light downward with seamless geometry and a translucent matte finish.',
      spec1Title: 'Clean Bell Shape',
      spec1Desc: 'Shaped smoothly to focus warm downward light without harsh glare.',
      spec2Title: 'Light Maple Wood Base',
      spec2Desc: 'Smooth pale maple finished with natural oil for a clean, modern look.',
      spec3Title: '4-Step Touch Dimming',
      spec3Desc: 'Base switch handles power on/off while a touch pad cycles smoothly from 25% to 100% brightness.',
      provenance: 'Batch No. 04 · Newly opened.'
    },

    // ── EDITION 06: AETHEL NO.5 (STUDIO PREVIEW) ──
    'aethel-05': {
      id: 'aethel-05',
      alias: 'aethel',
      name: 'Aethel No.5',
      subtitle: 'Angled Wave Shade',
      edition: 'Batch 05/100 · Coming Soon',
      totalEditions: 100,
      remaining: 0,
      remainingText: 'Opening Soon',
      status: 'upcoming',
      isFlagship: false,
      price: 18500,
      currency: 'BDT',
      wood: 'Heat-Aged Ash & Teak',
      shadeMaterial: 'Angled Wave Shade with Translucent Matte Finish',
      control: 'Hand-Wave & Touch Controls',
      power: '2m Woven Cord · USB-C',
      kelvin: '2200K - 3000K Adjustable Warmth',
      dimensions: 'H: 390mm × W: 270mm × D: 240mm',
      weight: '2.9 kg',
      leadTime: 'Coming Soon · Join waitlist for early access',
      modelId: 'lumina-sahara',
      cameraZoom: 3.7,
      description: 'An upcoming design featuring a balanced angled shade hovering over solid heat-aged ash wood with adjustable warm light.',
      spec1Title: 'Balanced Angled Shade',
      spec1Desc: 'Weighted inside the base so the wide angled shade stays completely steady on a compact footprint.',
      spec2Title: 'Heat-Aged Ash Wood',
      spec2Desc: 'Kiln-baked solid ash wood with rich caramel color that resists warping over time.',
      spec3Title: 'Easy Wave Control',
      spec3Desc: 'Pass your hand gently near the top to shift between soft warm and bright glow.',
      provenance: 'Batch No. 05 · Preview model.'
    }
  };

  // Provide alias lookup for 'meridian-arc' -> 'lumina-sahara'
  MHASMIC_CATALOG['meridian-arc'] = MHASMIC_CATALOG['lumina-sahara'];

  // Apply live custom lamps, deleted flags, and overrides managed from Studio Admin
  const BASE_CATALOG_SNAPSHOT = {};
  Object.keys(MHASMIC_CATALOG).forEach(k => {
    if (typeof MHASMIC_CATALOG[k] === 'object' && MHASMIC_CATALOG[k] && MHASMIC_CATALOG[k].id) {
      BASE_CATALOG_SNAPSHOT[k] = { ...MHASMIC_CATALOG[k] };
    }
  });

  MHASMIC_CATALOG.applyOverrides = function() {
    try {
      // Restore base snapshot first so deletions/edits stay clean across reloads
      Object.keys(MHASMIC_CATALOG).forEach(k => {
        if (typeof MHASMIC_CATALOG[k] === 'object' && MHASMIC_CATALOG[k] && MHASMIC_CATALOG[k].id && k !== 'meridian-arc') {
          if (BASE_CATALOG_SNAPSHOT[k]) {
            Object.assign(MHASMIC_CATALOG[k], BASE_CATALOG_SNAPSHOT[k]);
            delete MHASMIC_CATALOG[k]._deleted;
            delete MHASMIC_CATALOG[k].isCustom;
          } else {
            delete MHASMIC_CATALOG[k];
          }
        }
      });

      const customRaw = localStorage.getItem('mhasmic_custom_products');
      const customList = customRaw ? JSON.parse(customRaw) : [];
      if (Array.isArray(customList)) {
        customList.forEach(item => {
          if (item && item.id) {
            MHASMIC_CATALOG[item.id] = {
              totalEditions: 50,
              currency: 'BDT',
              shadeMaterial: 'Matte Textured Shade',
              control: 'Power Switch · Color & Dim Touch',
              power: '2m Woven Cord · USB-C',
              modelId: 'lumina-sahara',
              cameraZoom: 3.7,
              leadTime: 'Studio Crafted · Chattogram Dispatch',
              ...item,
              isCustom: true
            };
          }
        });
      }

      const delRaw = localStorage.getItem('mhasmic_deleted_products');
      const delIds = delRaw ? JSON.parse(delRaw) : [];
      if (Array.isArray(delIds)) {
        delIds.forEach(id => {
          if (MHASMIC_CATALOG[id]) MHASMIC_CATALOG[id]._deleted = true;
        });
      }

      const raw = localStorage.getItem('mhasmic_catalog_overrides');
      const overrides = raw ? JSON.parse(raw) : null;
      if (overrides && typeof overrides === 'object') {
        Object.keys(overrides).forEach(id => {
          const entry = MHASMIC_CATALOG[id];
          const ov = overrides[id];
          if (!entry || !ov || typeof entry !== 'object') return;
          if (ov.name) entry.name = ov.name;
          if (ov.subtitle) entry.subtitle = ov.subtitle;
          if (ov.edition) entry.edition = ov.edition;
          if (ov.wood) entry.wood = ov.wood;
          if (ov.kelvin) entry.kelvin = ov.kelvin;
          if (ov.description) entry.description = ov.description;
          if (typeof ov.price === 'number' && ov.price > 0) entry.price = ov.price;
          if (typeof ov.remaining === 'number' && ov.remaining >= 0) {
            entry.remaining = ov.remaining;
            entry.remainingText = ov.remaining === 0
              ? 'Sold Out · 100/100 Claimed'
              : (ov.remaining <= 15 ? `Only ${ov.remaining} Left` : `${ov.remaining} of ${entry.totalEditions || 100} Left`);
          }
          if (ov.status) entry.status = ov.status;
        });
      }
      MHASMIC_CATALOG['meridian-arc'] = MHASMIC_CATALOG['lumina-sahara'];
    } catch (e) {}
  };
  MHASMIC_CATALOG.applyOverrides();

  // Catalog Helper APIs
  MHASMIC_CATALOG.getAll = function(includeDeleted) {
    // Return unique items (exclude meridian-arc duplicate alias)
    const seen = new Set();
    const items = [];
    for (const key in MHASMIC_CATALOG) {
      if (typeof MHASMIC_CATALOG[key] === 'object' && MHASMIC_CATALOG[key] && MHASMIC_CATALOG[key].id) {
        const item = MHASMIC_CATALOG[key];
        if (!includeDeleted && item._deleted) continue;
        if (!seen.has(item.id)) {
          seen.add(item.id);
          items.push(item);
        }
      }
    }
    return items;
  };

  MHASMIC_CATALOG.getById = function(id) {
    if (!id) return MHASMIC_CATALOG['lumina-sahara'];
    return MHASMIC_CATALOG[id] || MHASMIC_CATALOG[id.toLowerCase()] || MHASMIC_CATALOG['lumina-sahara'];
  };

  MHASMIC_CATALOG.getAvailable = function() {
    return MHASMIC_CATALOG.getAll().filter(item => item.status === 'available');
  };

  MHASMIC_CATALOG.getFeatured = function() {
    return MHASMIC_CATALOG['lumina-sahara'];
  };

  MHASMIC_CATALOG.getByStatus = function(status) {
    if (!status || status === 'all') return MHASMIC_CATALOG.getAll();
    return MHASMIC_CATALOG.getAll().filter(item => item.status === status);
  };

  // Expose to window
  window.MHASMIC_CATALOG = MHASMIC_CATALOG;

})(typeof window !== 'undefined' ? window : this);
