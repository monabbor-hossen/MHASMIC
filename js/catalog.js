/**
 * MHASMIC ATELIER — Master Product Catalog Architecture
 * =====================================================
 * Central single source of truth for all sculpted lamp designs.
 *
 * HOW TO PUBLISH A NEW LAMP DESIGN:
 * ---------------------------------
 * 1. Add a new object entry to `MHASMIC_CATALOG` below with a unique `id`.
 * 2. Define the architectural specifications (name, silhouette, wood, shade, kelvin, price, edition).
 * 3. (Optional) Place your 3D GLB file in `assets/` and set `modelPath: 'assets/your_model.glb'`.
 *    If no custom GLB is available yet, omit or set to the flagship model to enable 3D preview.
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
      subtitle: 'Cellular Wave Silhouette',
      edition: 'Edition 01/100 · Debut Masterpiece',
      totalEditions: 100,
      remaining: 12,
      remainingText: 'Only 12 Editions Remaining',
      status: 'available', // available | closed | upcoming
      isFlagship: true,
      price: 2650,
      currency: 'EUR',
      wood: 'Hand-Turned Solid American Walnut',
      shadeMaterial: 'Translucent Matte Resin (Cellular Wave)',
      control: 'Power Switch (On/Off) · Color & Brightness Touch',
      power: '2m Braided Textile · USB-C Power Delivery',
      kelvin: '2200K Sunset Amber (6-Tone Spectrum)',
      dimensions: 'H: 340mm × W: 215mm × D: 215mm',
      weight: '2.4 kg',
      leadTime: 'Numbered & ready for immediate courier dispatch',
      modelPath: 'assets/lumina_sahara_cellular_wave_full_lamp.glb',
      cameraZoom: 3.7,
      description: 'Precision-crafted in a limited run of 100 numbered pieces. Artisan-made, the Lumina Sahara Cellular Wave emerges from a seamless biomimetic silhouette with seamless geometry and a translucent matte finish that diffuses 2200K warm radiant glow without glare. Seated upon a hand-turned solid American walnut pedestal integrating a physical power switch alongside dedicated touch controls for color selection and brightness dimming.',
      spec1Title: 'Seamless Interlocking',
      spec1Desc: 'The matte translucent shade mates with the solid wood spindle via a bespoke internal friction joint, requiring zero external screws or visible hardware.',
      spec2Title: 'Switch & Dual Touch Controls',
      spec2Desc: 'A tactile base switch provides crisp on/off power, one touch sensor cycles through the curated color spectrum, and a dedicated one-touch sensor adjusts brightness.',
      spec3Title: '2200K Luminescent Glow',
      spec3Desc: 'Bespoke LED array calibrated to 2200 Kelvin warm amber light. The translucent resin diffuses photometric emissions with zero hotspot artifacts.',
      provenance: 'Registered in the Atelier Archive under Provenance Protocol No. 01. Certified solid American walnut from sustainable Appalachian forestry.'
    },

    // ── EDITION 02: UMBRA NO.1 ──
    'umbra-01': {
      id: 'umbra-01',
      alias: 'umbra',
      name: 'Umbra No.1',
      subtitle: 'Parabolic Tulip Silhouette',
      edition: 'Edition 02/100',
      totalEditions: 100,
      remaining: 23,
      remainingText: '23 of 100 Remaining',
      status: 'available',
      isFlagship: false,
      price: 2400,
      currency: 'EUR',
      wood: 'Solid American Walnut',
      shadeMaterial: 'Parabolic Flared Translucent Matte Resin',
      control: 'Power Switch · Dual Touch (Color & Brightness)',
      power: '2m Braided Textile · USB-C Power Delivery',
      kelvin: '2200K Amber Glow',
      dimensions: 'H: 320mm × W: 200mm × D: 200mm',
      weight: '2.2 kg',
      leadTime: 'Crafted to order (2-3 weeks dispatch)',
      modelPath: 'assets/lumina_sahara_cellular_wave_full_lamp.glb',
      cameraZoom: 3.7,
      description: 'An exploration of upward floral parabolic symmetry. The shade sweeps outward in a serene tulip curve, directing warm ambient luminance down across hand-finished walnut grain. Precision-crafted with seamless geometry and a translucent matte finish.',
      spec1Title: 'Parabolic Silhouette',
      spec1Desc: 'A continuous fluted contour designed to cast soft indirect pools while shielding direct eye glare at desk or credenza height.',
      spec2Title: 'Switch & Touch Calibration',
      spec2Desc: 'A physical base switch turns the lamp on or off cleanly, while dedicated touch controls adjust color tone and brightness with a single tap.',
      spec3Title: 'Solid Grain Continuity',
      spec3Desc: 'Each base is turned from a single billet of Appalachian walnut, preserving natural grain alignment from base rim to stem.',
      provenance: 'Atelier Archive Registry No. 02. Single-billet Appalachian walnut provenance.'
    },

    // ── EDITION 03: VELA NO.3 ──
    'vela-03': {
      id: 'vela-03',
      alias: 'vela',
      name: 'Vela No.3',
      subtitle: 'Sculpted Umbrella Silhouette',
      edition: 'Edition 03/100',
      totalEditions: 100,
      remaining: 7,
      remainingText: 'Only 7 Remaining',
      status: 'available',
      isFlagship: false,
      price: 2850,
      currency: 'EUR',
      wood: 'Quarter-Sawn Solid White Oak',
      shadeMaterial: 'Wide Umbrella Optical Grade Diffuser',
      control: 'Power Switch · Color & Brightness Touch',
      power: '2m Braided Textile · USB-C Power Delivery',
      kelvin: '2400K Warm Sand',
      dimensions: 'H: 360mm × W: 260mm × D: 260mm',
      weight: '2.6 kg',
      leadTime: 'Numbered edition ready for immediate courier dispatch',
      modelPath: 'assets/lumina_sahara_cellular_wave_full_lamp.glb',
      cameraZoom: 3.7,
      description: 'Sculpted wide umbrella canopy dispersing downward luminescent rays over solid quarter-sawn white oak. Inspired by nautical canvas forms sculpted into solid light, with seamless geometry and an optical-grade matte diffuser.',
      spec1Title: 'Broad Radiant Field',
      spec1Desc: 'The expanded 260mm umbrella canopy disperses a generous horizontal pool of ambient light, ideal for reading tables and salon consoles.',
      spec2Title: 'Quarter-Sawn Medullary Rays',
      spec2Desc: 'Solid white oak selected specifically for its dramatic medullary fleck grain, hand-finished with organic hardwax oils.',
      spec3Title: 'Dual Touch Dimming & Color',
      spec3Desc: 'A physical base power switch pairs with dedicated touch points for shifting light color and stepping brightness.',
      provenance: 'Atelier Archive Registry No. 03. Hand-numbered edition with registered owner provenance.'
    },

    // ── EDITION 04: SOLUM NO.2 ──
    'solum-02': {
      id: 'solum-02',
      alias: 'solum',
      name: 'Solum No.2',
      subtitle: 'Flared Dome Silhouette',
      edition: 'Edition 02/100 · Closed Edition',
      totalEditions: 100,
      remaining: 0,
      remainingText: 'Closed Edition · 100/100 Allocated',
      status: 'closed',
      isFlagship: false,
      price: 2200,
      currency: 'EUR',
      wood: 'Smoked European Ebony',
      shadeMaterial: 'Architectural Parabolic Dome Matte Canopy',
      control: 'Tactile Switch · Dual Touch Control',
      power: '2m Braided Textile · USB-C Power Delivery',
      kelvin: '2000K Deep Ember',
      dimensions: 'H: 310mm × W: 195mm × D: 195mm',
      weight: '2.7 kg',
      leadTime: 'Edition Closed · Waitlist Open for Future Allocations',
      modelPath: 'assets/lumina_sahara_cellular_wave_full_lamp.glb',
      cameraZoom: 3.7,
      description: 'Deep smoked ebony turned base with an architectural parabolic dome canopy. All 100 numbered editions have been acquired by private collectors worldwide. Join the waitlist for private secondary allocation notices.',
      spec1Title: 'Deep Smoked Finish',
      spec1Desc: 'European ebony fumed in closed chambers to achieve deep charcoal and espresso grain depth without synthetic pigments.',
      spec2Title: 'Ember-Calibrated Light',
      spec2Desc: 'Tuned to 2000K candlelight warmth, evoking the intimate glow of an open hearth at twilight.',
      spec3Title: 'Closed Provenance Register',
      spec3Desc: 'All 100 original edition certificates are sealed. Registered owners maintain priority access to future atelier releases.',
      provenance: 'Atelier Archive Registry No. 02. Completed allocation. Certified closed series.'
    },

    // ── EDITION 05: LUMA NO.4 ──
    'luma-04': {
      id: 'luma-04',
      alias: 'luma',
      name: 'Luma No.4',
      subtitle: 'Precision Bell Silhouette',
      edition: 'Edition 04/100 · New Release',
      totalEditions: 100,
      remaining: 100,
      remainingText: '100 Remaining · Newly Released',
      status: 'available',
      isFlagship: false,
      price: 3100,
      currency: 'EUR',
      wood: 'Solid Canadian Sugar Maple',
      shadeMaterial: 'Precision-Sculpted Bell Canopy with Translucent Matte Finish',
      control: 'Power Switch · One-Touch Brightness & Color',
      power: '2m Braided Textile · USB-C Power Delivery',
      kelvin: '2700K Candlelight Gold',
      dimensions: 'H: 350mm × W: 220mm × D: 220mm',
      weight: '2.3 kg',
      leadTime: 'Crafted to order (3-4 weeks dispatch)',
      modelPath: 'assets/lumina_sahara_cellular_wave_full_lamp.glb',
      cameraZoom: 3.7,
      description: 'Precision-crafted bell silhouette seated upon pale Canadian Sugar Maple. Provides adjustable kelvin warmth calibration and a serene, focused downward ambient pool with seamless geometry and a translucent matte finish.',
      spec1Title: 'Bell Geometry',
      spec1Desc: 'Sculpted with mathematical curve continuity, preventing optical distortion and diffusing ambient light with architectural precision.',
      spec2Title: 'Pale Sugar Maple Pedestal',
      spec2Desc: 'Dense, fine-grained Canadian maple with satin organic oil finish, presenting a bright, contemporary atelier presence.',
      spec3Title: 'One-Touch Brightness Control',
      spec3Desc: 'A physical switch handles power on/off while a dedicated one-touch brightness sensor transitions cleanly between 25% whisper glow and 100% full salon radiance.',
      provenance: 'Atelier Archive Registry No. 04. New release allocation.'
    },

    // ── EDITION 06: AETHEL NO.5 (STUDIO PREVIEW) ──
    'aethel-05': {
      id: 'aethel-05',
      alias: 'aethel',
      name: 'Aethel No.5',
      subtitle: 'Cantilever Wave Silhouette',
      edition: 'Edition 05/100 · Atelier Studio Preview',
      totalEditions: 100,
      remaining: 0,
      remainingText: 'Allocations Opening Soon',
      status: 'upcoming',
      isFlagship: false,
      price: 3450,
      currency: 'EUR',
      wood: 'Torrefied Ash & Reclaimed Teak',
      shadeMaterial: 'Asymmetric Cellular Ribbon with Translucent Matte Finish',
      control: 'Proximity Wave & Touch Node',
      power: '2m Braided Textile · USB-C Power Delivery',
      kelvin: '2200K - 3000K Dual Spectrum',
      dimensions: 'H: 390mm × W: 270mm × D: 240mm',
      weight: '2.9 kg',
      leadTime: 'Studio Preview · Reserve Early Atelier Access',
      modelPath: 'assets/lumina_sahara_cellular_wave_full_lamp.glb',
      cameraZoom: 3.7,
      description: 'Upcoming atelier exploration challenging gravitational balance. An asymmetric cantilever wave hovering above hand-carved torrefied ash, featuring dual-spectrum lighting calibration.',
      spec1Title: 'Asymmetric Balance',
      spec1Desc: 'Engineered internal counterweights allow the canopy to extend outward dramatically while resting securely on a compact base footprint.',
      spec2Title: 'Torrefied Hardwood',
      spec2Desc: 'Thermally treated ash wood with rich caramel tone and dimensional stability that resists environmental shifts.',
      spec3Title: 'Wave Proximity Control',
      spec3Desc: 'Dual proximity node senses a hand passing above the canopy to shift color warmth seamlessly.',
      provenance: 'Atelier Archive Registry No. 05. Pre-release studio concept.'
    }
  };

  // Provide alias lookup for 'meridian-arc' -> 'lumina-sahara'
  MHASMIC_CATALOG['meridian-arc'] = MHASMIC_CATALOG['lumina-sahara'];

  // Catalog Helper APIs
  MHASMIC_CATALOG.getAll = function() {
    // Return unique items (exclude meridian-arc duplicate alias)
    const seen = new Set();
    const items = [];
    for (const key in MHASMIC_CATALOG) {
      if (typeof MHASMIC_CATALOG[key] === 'object' && MHASMIC_CATALOG[key].id) {
        const item = MHASMIC_CATALOG[key];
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
