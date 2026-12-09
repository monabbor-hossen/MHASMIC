# MHASMIC — Project Memory & Technical Logbook
**Repository**: `c:\xampp\htdocs\mhasmic`  
**Stack**: Vanilla HTML5, CSS3 Custom Properties, Modern JavaScript (ES6+), Three.js (WebGL), GSAP, PHP 8+ Test Harness  
**Current Test Status**: **128 / 128 PASSING** (`test_ui_suite.php`)

---

## 1. Project Overview & Architectural Scope

MHASMIC is a bespoke luxury e-commerce and interactive gallery experience presenting limited-edition sculpted lighting fixtures. The project combines photorealistic WebGL 3D rendering with high-contrast editorial minimalism and headless cart/portal interactions.

---

## 2. File Catalog & Ownership Matrix

```
c:\xampp\htdocs\mhasmic\
├── index.html              # Main gallery landing experience & interactive 3D hero stage
├── collection.html         # Numbered editions catalog with status filter
├── product.html            # Sculptural product inspection & interactive 3D stage
├── test_ui_suite.php       # Automated PHP UI test suite (128 test assertions)
├── design.md               # Design system, color tokens, typography & component specs
├── memory.md               # Technical logbook, architectural decisions & bug history
├── README.md               # Atelier technical & brand documentation
│
├── css/
│   ├── base.css            # Root design tokens, CSS reset, typography & fluid scales
│   ├── layout.css          # Container geometry, navbar, hero grid, wall niche, docks
│   ├── components.css      # Luxury UI components (buttons, badges, cards, drawer)
│   ├── animations.css      # Cinematic keyframes, ambient light pulses, fade reveals
│   ├── dark-mode.css       # Deep Espresso ambient lamp illumination theme (.lamp-on)
│   ├── pages.css           # Collection grid & product inspection layouts
│   └── responsive.css      # Responsive media queries across desktop, tablet & mobile
│
├── js/
│   ├── catalog.js          # Master lamp catalog data & publishing registry
│   ├── three.min.js        # Three.js core WebGL engine
│   ├── GLTFLoader.js       # glTF / GLB 3D asset loader
│   ├── OrbitControls.js    # Damped interactive camera navigation
│   ├── gsap.min.js         # GreenSock animation platform for lighting transitions
│   ├── three-scene.js      # 3D parametric lamp engine, stage lighting, shaders
│   ├── utils.js            # Debounce, throttle, lerp, pricing & storage helpers
│   ├── cart.js             # Headless slide-out cart drawer with allocation summary
│   ├── portal.js           # Client Portal provenance verification modal
│   ├── animations.js       # IntersectionObserver scroll reveals & hover states
│   ├── app.js              # Site loader, navigation scroll states, keyboard handlers
│   └── init.js             # Master event wiring, cart synchronization & orchestrator
│
└── assets/
    ├── logo-mark.png       # MHASMIC luxury emblem logo
    ├── lamp.glb            # Master 3D GLB model (Lumina Sahara Cellular Wave)
    └── icons.svg           # Scalable vector sprite sheet
```

---

## 3. Architectural Decision Records (ADRs)

### ADR-01: Luxury Atelier Positioning & Terminology Enforcement
- **Context**: The site represents high-end art-gallery lighting. Mass-market phrasing detracts from brand value and perceived luxury.
- **Decision**: Strict ban on commodity terms ("3D printing", "plastic", "manufacturing", "Add to Cart", "Buy Now", "Subscribe").
- **Enforcement**: Automated in `test_ui_suite.php` (Suite 4) scanning all HTML, CSS, and JS files on every test run.

### ADR-02: Minimalist 3D Controls Dock
- **Context**: Previous iterations featured multi-row control docks with text buttons for reset view, auto-rotate, exploded view, Kelvin labels, and lamp toggle, causing visual clutter over the 3D model.
- **Decision**: Simplified to a single-row floating frosted capsule containing **strictly**:
  1. `Lamp On / Off` toggle button.
  2. 6 color swatches for dynamic illumination.
- **Placement**: Cleanly positioned below the wooden pedestal stage, leaving the 3D sculpture completely unobstructed.

### ADR-03: Architectural Recessed Wall Niche
- **Context**: The lamp needed a physical sense of depth behind it on the right hero column.
- **Decision**: Implemented a circular recessed architectural wall niche (`.hero-circular-backdrop`) using layered inset and outset box-shadows.
- **Dynamic Lighting**: When illumination colors change, the backdrop's radial gradient, outer glow (`0 0 130px`), and subtle rim highlights update programmatically to match the selected color tone.

### ADR-04: Header Layout & Zero-Wrap Navigation
- **Context**: On laptop screens (1150px - 1366px), "CLIENT PORTAL" broke onto two lines and "REQUEST PRIVATE ACCESS" clipped off the right viewport edge.
- **Decision**:
  - Added `white-space: nowrap;` to `.nav__link` and `.nav__cta`.
  - Expanded container max-width to `1440px` with fluid clamp gaps.
  - Made the header `#lamp-toggle-btn` compact (`Lamp On` / `Lamp Off`) saving ~120px horizontal width.
  - Implemented responsive collapsing at `1040px` (hide CTA) and `880px` (switch to mobile drawer).

### ADR-05: WAI-ARIA Focus Lifecycle & `inert` Specification
- **Context**: Chromium logged warnings: `Blocked aria-hidden on an element because its descendant retained focus` when closing `#client-portal-modal`.
- **Decision**:
  - Focus must leave the container *before* setting `aria-hidden="true"`.
  - Stored `previousActiveElement` on modal/drawer open.
  - On close: restore focus to `previousActiveElement` or `.blur()` the active element, then apply `aria-hidden="true"` and the modern `inert` attribute.
  - Applied uniformly across `js/portal.js`, `js/cart.js`, and `js/init.js`.

### ADR-06: Scalable Multi-Lamp Catalog Architecture & Dynamic Hydration
- **Context**: The client designed one physical/3D prototype ("Lumina Sahara Cellular Wave") but will design and publish many additional lamp editions in the future. The website must not be locked as a single-product site; it must function as a scalable luxury atelier catalog where new lamps can be published effortlessly.
- **Decision**:
  - Created `js/catalog.js` exporting `window.MHASMIC_CATALOG`, acting as the single source of truth for all lamp editions (Lumina Sahara, Umbra No.1, Vela No.3, Solum No.2, Luma No.4, Aethel No.5, and future designs).
  - Transformed `product.html` into a dynamic template that reads `?id=...` from URL parameters, auto-hydrating metadata, title, badges, pricing, description, materials matrix, architectural specs, and related editions.
  - Upgraded `three-scene.js` `loadLampModel(customPath)` to dynamically respect `data-model` from `<canvas id="hero-canvas">` or direct API calls.
  - Upgraded `collection.html` with multi-category filter tabs (All, Available, Closed, Studio Previews) and unified links `product.html?id=<id>`.
  - Upgraded `init.js` with delegated acquisition listeners so dynamically rendered cards add seamlessly to the cart drawer.

---

## 4. How to Publish New Lamp Designs

Adding a new lamp to the MHASMIC Atelier is designed to take less than 2 minutes without altering backend code or writing custom HTML pages:

### Step 1: Add the Lamp Entry to `js/catalog.js`
Open `js/catalog.js` and add a new entry to `MHASMIC_CATALOG`:
```javascript
'aurora-06': {
  id: 'aurora-06',
  name: 'Aurora No.6',
  subtitle: 'Fluted Ribbon Silhouette',
  edition: 'Edition 06/100 · New Release',
  totalEditions: 100,
  remaining: 68,
  status: 'available', // 'available' | 'closed' | 'upcoming'
  price: 3200,
  currency: 'EUR',
  wood: 'Charred Japanese Cedar',
  shadeMaterial: 'Fluted Translucent Matte Resin',
  control: 'Invisible Capacitive Node',
  power: '2m Braided Textile · USB-C Power Delivery',
  kelvin: '2400K Warm Amber',
  dimensions: 'H: 360mm × W: 230mm × D: 230mm',
  weight: '2.5 kg',
  leadTime: 'Hand-sculpted to order (3-4 weeks dispatch)',
  modelPath: 'assets/aurora_no6.glb', // (Optional) path to 3D GLB model
  cameraZoom: 3.7,
  description: 'Precision-crafted in a limited run of 100 numbered pieces. Artisan-made with seamless geometry and a translucent matte finish.',
  spec1Title: 'Fluted Ribbon Geometry',
  spec1Desc: 'Vertical fluting diffuses glare while sculpting shadows across the wooden pedestal.',
  spec2Title: 'Charred Cedar Pedestal',
  spec2Desc: 'Traditional Yakisugi fire treatment highlights natural growth rings.',
  spec3Title: 'Capacitive Proximity',
  spec3Desc: 'Micro-sensor node concealed inside the wood grain responds to hand touch.'
}
```

### Step 2: (Optional) Add 3D Model File
Place your 3D GLB file into `c:\xampp\htdocs\mhasmic\assets\`. If you do not have a custom GLB file yet, omit `modelPath` and the system will automatically utilize the atelier master 3D preview.

### Step 3: Verify with the Automated Test Suite
Run `c:\xampp\php\php.exe test_ui_suite.php` to verify all 132 tests pass. The new lamp is now live on `collection.html`, inspectable in 3D at `product.html?id=aurora-06`, and acquirable through the cart drawer!

---

## 5. Chronological Incident & Bug Resolution Log

| Date | Component | Issue Description | Root Cause | Resolution Applied |
|---|---|---|---|---|
| **2026-11-15** | `js/three-scene.js` | Uncaught syntax errors at line 355; broken rendering | Corrupted multi-replace merge left unclosed braces and duplicate `const` declarations (`targetKey`, `shadeIntensity`, `grad`, `glowGeo`) | Rewrote scene file cleanly; added PHP brace-depth validator verifying depth = 0 |
| **2026-11-15** | Hero Section | Hero canvas clipped; bottom table pedestal cut off | CSS overflow restrictions and canvas explicit height mismatch | Calibrated canvas container height to 720px desktop / 500px tablet, fixed aspect ratio camera framing |
| **2026-11-15** | Layout | Horizontal scrollbar appearing on desktop | Canvas toolbar overflow and oversized backdrop shadow spread | Set `overflow-x: hidden` on viewport wrappers; constrained backdrop box-shadow blur radius |
| **2026-11-15** | Controls Dock | User requested removing secondary buttons | Secondary options (explode, rotate, reset, Kelvin label) overwhelmed stage | Stripped all buttons except `Lamp On/Off` and 6 color nodes into a single floating capsule |
| **2026-11-15** | Wall Niche | Flat circular background lacked physical realism | Simple solid color / 1-layer gradient | Implemented multi-layered 3D niche shadows with deep upper bevel, soft ambient glow, and dynamic JS color sync |
| **2026-11-16** | `#site-nav` | "CLIENT PORTAL" wrapped vertically; CTA clipped on right | Container width restricted to 1280px; 40px link gap; `#lamp-toggle-btn` displayed verbose 25-char string | Expanded to 1440px fluid container; added `white-space: nowrap;`; shortened toggle label to `Lamp Off` / `Lamp On` |
| **2026-11-16** | `js/portal.js` | Chromium console warning: `Blocked aria-hidden on an element because its descendant retained focus` | Close button `<button.portal-modal__close>` held DOM focus when `aria-hidden="true"` was set | Relocated focus to previous active element before setting `aria-hidden="true"`; added `inert` attribute and Escape dismissal |
| **2026-11-16** | `js/app.js` & `js/init.js` | Hamburger toggle double-firing | Both files had separate click listeners attached to `.nav__menu-toggle` | Consolidated mobile menu orchestration in `init.js`; removed duplicate handler in `app.js` |
| **2026-11-17** | `css/responsive.css` & `js/three-scene.js` | Comprehensive responsiveness across all device sizes | Fragmented media queries, legacy class overrides in `pages.css`, fixed 3D camera distance on mobile | Rewrote `responsive.css` covering 9 discrete device tiers (4K to 320px ultra-compact); scoped legacy styles in `pages.css`; implemented responsive camera Z-depth framing in `three-scene.js` |
| **2026-11-17** | `js/three-scene.js` & `js/OrbitControls.js` | Smooth scroll stuck on Hero; 3D lamp zooming out of visible range | `OrbitControls` intercepted mouse wheel with `event.preventDefault()` to zoom camera, blocking native page scroll; touch listeners blocked vertical swipe | Disabled `enableZoom` so mouse wheel passes smoothly to page scroll; updated touchmove to distinguish vertical page scroll from horizontal 3D drag |
| **2026-11-17** | `js/three-scene.js` | Default lamp zoom distance configuration | Previous camera default distance was 4.6 (zoomed out); user requested default zoom 3.7 | Set `defaultCamPos.z = 3.7` on desktop and calibrated responsive distances (`4.05` tablet / `4.35` phone) |
| **2026-11-17** | Atelier Architecture | Architecture locked to single product | Product detail was static HTML; no centralized catalog; site framed as single-lamp project | Built `js/catalog.js` master catalog, dynamic `product.html?id=...` hydration, 6-lamp collection filter in `collection.html`, and dynamic 3D model loading in `three-scene.js` |

---

## 6. Automated Test Suite (`test_ui_suite.php`)

The test suite validates the integrity of the entire application across 5 key suites:
- **Suite 1: 3D GLB Asset & Engine Verification** (9 tests)
  - Validates `lamp.glb` existence, file size (> 1MB), magic header `glTF`, version 2, and presence of all Three.js libraries.
- **Suite 2: HTML Page Verification & DOM Architecture** (57 tests)
  - Validates `index.html`, `collection.html`, `product.html` DOCTYPE, meta tags, titles, semantic headers, cart drawer, client portal triggers, and all linked CSS/JS assets including `js/catalog.js`.
- **Suite 3: 3D Canvas & Interactive Controls Wiring** (12 tests)
  - Validates canvas elements, toolbar structure, toggle buttons, and exploded view hooks.
- **Suite 4: Luxury Brand Tone & Forbidden Term Audit** (20 tests)
  - Scans all HTML, CSS, and JS files for 0 occurrences of prohibited terms and verifies required luxury vocabulary presence.
- **Suite 5: CSS Design Tokens & 60-30-10 Rule** (8 tests)
  - Validates color hex codes, font loading, dark mode classes, and responsive breakpoints.

### Running the Test Suite
```powershell
c:\xampp\php\php.exe c:\xampp\htdocs\mhasmic\test_ui_suite.php
```
**Expected Outcome**: `Total Tests: 132 | Passed: 132 | Failed: 0`

---

## 7. Commitments & Developer Guidelines

1. **Never Reintroduce Prices in the Hero Section**: The Hero is strictly an editorial and art showcase. Pricing belongs exclusively in collection grids and the cart drawer.
2. **Never Add Cluttered Toolbar Buttons to the Hero Stage**: The 3D stage controls must remain strictly limited to the `Lamp On / Off` toggle and the 6 color dots.
3. **Always Run `test_ui_suite.php` After Any File Edit**: Ensure 132 / 132 tests remain green.
4. **Never Bypass Accessibility Focus Lifecycles**: Any modal, drawer, or dialog must release focus before applying `aria-hidden="true"` and must toggle `inert`.
5. **Maintain Clickable File Links**: When reporting technical details in agent workflows, always format absolute file references as `[filename](file:///c:/xampp/htdocs/mhasmic/...)`.
