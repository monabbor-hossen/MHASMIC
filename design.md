# MHASMIC — Design System & Visual Architecture
**Cinematic 3D Minimalism · Luxury Artisan Lighting**

---

## 1. Core Design Philosophy: "Cinematic 3D Minimalism"

MHASMIC represents an exclusive digital gallery experience designed to showcase numbered, limited-edition sculptural lighting. The interface does not behave like a standard commercial web store; it feels like an archival exhibition catalog or a private high-end atelier viewing room.

### Fundamental Pillars
1. **Gallery-Grade Breathing Room**: Generous, intentional whitespace (60% composition) that allows sculptural geometry to command presence.
2. **Editorial Typographic Contrast**: High-contrast juxtaposition of classic serif display type and modernist tracked geometric sans-serif micro-copy.
3. **Physical-Digital Harmony**: The 3D WebGL viewport is not an isolated widget—it blends seamlessly into the DOM via dynamic wall niche lighting, realistic ambient drop-shadows, and smooth state transitions.
4. **Discreet, Buttonless Interactivity**: Interactive elements emulate capacitive touch controls embedded in physical wood and frosted glass, keeping UI chrome minimal and tactile.

---

## 2. Color Architecture & The 60-30-10 Rule

```
┌────────────────────────────────────────────────────────┐
│  Warm Ivory (60%)           — Expansive Canvas         │
│  Deep Espresso (30%)        — Typography & Architecture│
│  Glowing Amber (10%)        — Kinetic Illumination     │
│  Soft Caramel (Secondary)   — Architectural Dividers   │
└────────────────────────────────────────────────────────┘
```

### Primary Design Tokens (`css/base.css`)

| Token Name | Hex Code | Role & Usage |
|---|---|---|
| `--ivory` / `--bg-primary` | `#FBF9F6` | **60% Canvas**: Calm, warm gallery background, prevents eye strain. |
| `--ivory-surface` | `#F4EFEA` | Subtle card backdrops, elevated surfaces, inset panels. |
| `--espresso` / `--text-primary` | `#3A2E2A` | **30% Structure**: Editorial headlines, deep footers, high-contrast borders. |
| `--espresso-surface` | `#1E1715` | Dark mode surface background when lamp illumination is active. |
| `--amber` / `--accent-primary` | `#D97532` | **10% Accent**: Primary CTAs (`Acquire Edition`), active indicators, 2200K bulb warmth. |
| `--caramel` / `--accent-secondary` | `#C29B7A` | Hairline borders (0.5px - 1px), metadata tags, divider rules. |

### Dynamic Illumination Palette (`js/three-scene.js`)

When the lamp is illuminated, both the WebGL lighting and the DOM background dynamically modulate to reflect one of six curated color temperatures:

| Key | Color Name | Hex Code | Ambiance |
|---|---|---|---|
| `amber` | Sunset Amber | `#FF8A30` | 2200K warm twilight, cozy living sanctuary |
| `crimson` | Crimson Aura | `#E53935` | 1800K deep evening glow, dramatic sculptural contour |
| `rose` | Rose Quartz | `#E91E63` | 2600K soft romantic blush, diffused organic glow |
| `azure` | Cobalt Azure | `#2979FF` | 5000K moonlight tint, contemporary modern coolness |
| `gold` | Golden Solar | `#FFD54F` | 3200K warm midday daylight, golden hour radiance |
| `emerald` | Emerald Glow | `#00E676` | Botanical tranquility, architectural gallery spotlight |

---

## 3. Typography Hierarchy

### Typefaces
- **Headings & Editorial Display**: `Playfair Display` (Google Fonts: 400, 600, 700 italic)
  - Conveys timeless heirloom luxury, architectural balance, and heritage craftsmanship.
- **Body, Navigation & Micro-copy**: `Montserrat` (Google Fonts: 300, 400, 500, 600, 700)
  - Geometric, clean, open letterforms with refined letter-spacing for high legibility.

### Hierarchy Scale

| Element | Font Family | Size | Weight | Tracking (Letter-spacing) | Case |
|---|---|---|---|---|---|
| **Hero Headline** | `Playfair Display` | `clamp(2.8rem, 6vw, 5.2rem)` | 400 | `-0.02em` | Sentence case |
| **Section Title** | `Playfair Display` | `clamp(2rem, 4vw, 3.4rem)` | 400 | `-0.01em` | Sentence case |
| **Eyebrow / Badge** | `Montserrat` | `10px - 11px` | 600 | `2.5px - 3px` | UPPERCASE |
| **Navbar Links** | `Montserrat` | `11px - 12px` | 600 | `0.12em` | UPPERCASE |
| **Primary Buttons** | `Montserrat` | `11px - 12px` | 600 | `1.5px - 2px` | UPPERCASE |
| **Body Paragraphs** | `Montserrat` | `15px - 17px` | 300 / 400 | `0.02em` | Normal (`1.7` line-height) |
| **Technical Specs** | `Montserrat` | `12px - 13px` | 500 | `1px` | Mixed |

---

## 4. UI Components & Layout Architecture

### A. Navigation Bar (`#site-nav`)
- **Container**: Max-width `1440px`, centered with fluid padding `clamp(1rem, 2.5vw, 2.5rem)`.
- **Links (`.nav__links`)**: Centered horizontally using Flexbox with fluid gap `clamp(0.85rem, 1.8vw, 2rem)`.
- **Line-Wrap Prevention**: All navigation links strictly use `white-space: nowrap;` to prevent labels like "CLIENT PORTAL" from breaking into multiple vertical lines on laptop viewports.
- **Responsive Handling**:
  - `> 1440px`: Max-width constrained to `1440px`, centered on ultra-wide screens.
  - `1041px - 1440px`: Full desktop presentation with all links, compact capsule toggle, and "REQUEST PRIVATE ACCESS" CTA.
  - `881px - 1040px`: Primary CTA collapses gracefully; links remain accessible on single row.
  - `481px - 880px`: Desktop links tuck into the full-screen slide drawer (`#mobile-nav`); hamburger toggle activates.
  - `≤ 480px`: Compact mobile presentation (`padding: 0 10px; font-size: 10px;` on `#lamp-toggle-btn`).
  - `≤ 360px`: Ultra-compact layout: logo emblem remains, text hides to guarantee 0 horizontal overflow.

### B. 3D Hero Stage & Seamless Wall Niche
- **Dual Column Layout**:
  - **Left**: Editorial typography, product provenance narrative, and "ACQUIRE EDITION" action button.
  - **Right**: WebGL interactive 3D canvas framed inside a sculpted architectural backdrop.
- **Architectural Wall Niche (`.hero-circular-backdrop`)**:
  - Perfectly centered circular recessed niche behind the sculptural lamp.
  - Multi-layered realistic shadows simulating physical depth:
    - Subtle inner dark lip: `inset 0 20px 60px rgba(0, 0, 0, 0.7)`
    - Deep offset top bevel: `inset 0 -30px -40px 15px rgba(0, 0, 0, 0.7)`
    - Color-reactive outer glow: dynamic `box-shadow: 0 0 130px rgba(R, G, B, 0.45)`.

### C. Minimalist 3D Controls Dock (`.stage-controls-dock`)
- **Single Seamless Frosted Capsule**:
  - Replaces cluttered multi-button rows with a clean floating dock positioned directly beneath the 3D stage table.
  - **Power Pill**: Compact `Lamp On` / `Lamp Off` toggle with ambient glowing amber pip.
  - **Illumination Swatches**: 6 circular 14px color nodes with active white halos and pulse animations.
  - Background: `rgba(30, 24, 21, 0.82)` with `backdrop-filter: blur(20px)` and subtle caramel hairline border.

### D. Client Portal Modal (`#client-portal-modal`)
- **Purpose**: Authenticated provenance registry tracking for collectors.
- **Accessibility (WAI-ARIA Compliant)**:
  - Strict focus management: Focus returns to triggering link before applying `aria-hidden="true"`.
  - Modern browser `inert` attribute applied when dismissed, preventing assistive technology leakage.
  - Dismissible via backdrop click, `✕` close button, or `Escape` key.
- **Visuals**: Centered frosted glass card displaying edition serial numbers, artisan crafting milestones, and cryptographic authenticity seal.

### E. Cart Drawer (`#cart-drawer`)
- **Slide-out Transition**: Glides in from the right edge with cubic-bezier easing (`0.19, 1, 0.22, 1`).
- **Tactile Details**: Real-time allocation total, individual piece quantity adjusters, and white-glove delivery assurance micro-copy.
- **Strict Focus & `inert` handling**: Prevents browser accessibility warnings upon close.

---

## 5. Brand Tone & Luxury Vocabulary Standards

MHASMIC products are high-end collectible illuminated sculptures. Ordinary mass-market e-commerce phrasing is strictly prohibited.

### Vocabulary Matrix

| Prohibited Mass-Market Terms | Mandated Atelier Luxury Alternatives |
|---|---|
| ❌ "3D printing" / "3D printed" | ✅ **"Precision-crafted"**, **"Sculpted"**, **"Artisan-made"** |
| ❌ "Plastic" / "Plastics" | ✅ **"Translucent matte finish"**, **"Cellular wave resin"**, **"Optical polymer"** |
| ❌ "Manufacturing" / "Factory" | ✅ **"Atelier crafting"**, **"Hand-turning"**, **"Artisan finishing"** |
| ❌ "Add to Cart" | ✅ **"Acquire Edition"**, **"Reserve Yours"**, **"Secure Your Piece"** |
| ❌ "Buy Now" | ✅ **"Acquire Edition"**, **"Request Private Access"** |
| ❌ "Subscribe" / "Newsletter" | ✅ **"Join the Waitlist"**, **"Request Private Access"** |
| ❌ "In Stock" / "Cheap" | ✅ **"Numbered Edition 07/100 Available"**, **"Limited Atelier Allocation"** |

---

## 6. Multi-Product Catalog Architecture & Publishing Standards

MHASMIC is structured as an atelier design house representing multiple distinct lamp silhouettes and editions, rather than a single-product site.

### Catalog Data Schema (`js/catalog.js`)
Each lamp design is registered in `MHASMIC_CATALOG`:

| Field | Type | Description |
|---|---|---|
| `id` | `string` | Unique slug (e.g. `'lumina-sahara'`, `'vela-03'`). |
| `name` | `string` | Architectural edition name (e.g. `'Lumina Sahara'`). |
| `subtitle` | `string` | Silhouette design classification (e.g. `'Cellular Wave Silhouette'`). |
| `edition` | `string` | Numbered allocation label (e.g. `'Edition 01/100 · Debut Masterpiece'`). |
| `totalEditions` | `number` | Total edition size (typically 100). |
| `remaining` | `number` | Unallocated editions remaining. |
| `status` | `string` | `'available'` \| `'closed'` \| `'upcoming'`. |
| `price` | `number` | Valuation in Euros (€). |
| `wood` | `string` | Solid hardwood species (e.g. `'Hand-Turned Solid American Walnut'`). |
| `shadeMaterial`| `string` | Architectural shade material description. |
| `control` | `string` | Capacitive technology description. |
| `power` | `string` | Cable & power specification. |
| `kelvin` | `string` | Color warmth rating (e.g. `'2200K Sunset Amber'`). |
| `modelPath` | `string` | Relative path to 3D GLB asset in `assets/`. |
| `cameraZoom` | `number` | Default WebGL camera distance (default 3.7). |
| `description` | `string` | Tailored editorial description. |
| `spec1Title...` | `string` | Architectural specification breakdown entries. |

### Dynamic Product Routing
- Visiting `product.html?id=<id>` automatically hydrates the page title, breadcrumb, 3D viewport, specs matrix, and cart triggers.
- If no `id` parameter is specified, `product.html` defaults seamlessly to the flagship debut edition (`lumina-sahara`).

---

## 7. Motion & Interaction Design

1. **Camera Orbit & Damping**: OrbitControls configure smooth inertia (`enableDamping: true`, `dampingFactor: 0.05`) with restricted vertical elevation angles (`minPolarAngle: Math.PI / 4`, `maxPolarAngle: Math.PI / 1.8`) to maintain gallery perspective.
2. **Atmospheric Lighting Lerping**: Color transitions animate smoothly over 400ms using GSAP and Three.js `Color.lerp()`.
3. **Scroll Entrance Choreography**: IntersectionObserver triggers subtle upward drift (`translateY(24px) -> translateY(0)`) and opacity fade-in on section arrival.
