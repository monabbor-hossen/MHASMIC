# mhasmic — Sculpted Illumination
**Luxury Artisan Lighting (Premium E-commerce)**  
*Core Design Philosophy: "Cinematic 3D Minimalism"*

---

## Brand Positioning & Strategy

- **The Product**: Limited-edition sculptural lamps (numbered runs of 50–100 pieces). Features include organic silhouettes (umbrella / tulip shapes), solid premium wood bases (American Walnut, Quarter-Sawn White Oak, Smoked Ebony, Sugar Maple), and invisible/buttonless capacitive touch controls.
- **The Narrative**: Zero references to "3D printing", "plastic", or "mass manufacturing". Positioned using authentic atelier luxury terminology: *"Precision-crafted"*, *"Sculpted"*, *"Artisan-made"*, *"Seamless geometry"*, and *"Translucent matte finish"*.
- **The Vibe**: An exclusive art gallery experience. Sells exclusivity, architectural geometry, and craftsmanship.

---

## Color Architecture (60-30-10 Rule)

- **Background (60%)**: Warm Ivory (`#FBF9F6`) — Expansive whitespace, calm, gallery-grade atmosphere.
- **Typography & Dark Elements (30%)**: Deep Espresso (`#3A2E2A`) — High-contrast editorial typography, rich footer, and cinematic dark mode.
- **Primary Accent (10%)**: Glowing Amber (`#D97532`) — Used for primary CTAs (`Acquire Edition`, `Reserve Yours`), active interactive states, and the 2200K warm glow of the 3D lighting.
- **Secondary Accent**: Soft Caramel (`#C29B7A`) — Used for hairline borders, dividers, subtle tags, and secondary highlights.

---

## Typography Hierarchy

- **Headings**: `Playfair Display` (Serif) — Classic timeless luxury.
- **Body & Captions**: `Montserrat` (Clean Modern Sans-Serif) — Crisp readability, uppercase tracked micro-copy.

---

## 3D WebGL / Three.js Engine (`js/three-scene.js`)

1. **Parametric Sculptural Silhouettes**: Built with procedural lathe geometry and double-sided translucent physical materials (`MeshPhysicalMaterial`) alongside warm procedural wood textures.
2. **Scroll-Triggered Rotation**: Smooth damped camera and group rotation as the user travels through the gallery layout.
3. **Interactive Lighting & Theme Shift**: Toggling the lamp "on" shifts the lighting intensity inside the shade and switches the page's background and typography via the `.lamp-on` class (`css/dark-mode.css`).
4. **Exploded View Animation**: Smoothly lifts the translucent shade off the solid wood base to expose the seamless internal friction joint and hidden capacitive sensor node.

---

## Headless E-commerce & Client Portal

- **Slide-out Cart Drawer (`js/cart.js`)**: Seamless drawer sliding from the right edge with subtotal computation, quantity controls, and scarcity-compliant CTAs.
- **Client Portal (`js/portal.js`)**: Interactive provenance tracking modal allowing collectors to verify edition authenticity and view live atelier crafting stages.
- **Luxury Terminology Enforced**:
  - `Acquire Edition` / `Reserve Yours` / `Secure Your Piece` (never "Add to Cart" or "Buy Now")
  - `Edition 07/100 Available` / `Only 12 Editions Remaining`
  - `Request Private Access` / `Join the Waitlist` (never "Subscribe")

---

## Directory Structure

```
c:\xampp\htdocs\mhasmic\
│
├── index.html              # Main gallery landing experience & 3D hero stage
├── collection.html         # Numbered editions catalog with status filter
├── product.html            # Sculptural product inspection & interactive 3D stage
├── site.webmanifest        # Progressive Web App manifest
├── robots.txt              # Production search engine directives
├── README.md               # Atelier technical & brand documentation
│
├── css/
│   ├── base.css            # CSS custom properties, reset, typography scale
│   ├── layout.css          # Whitespace architecture, section grid systems
│   ├── components.css      # Luxury UI components (nav, buttons, cards, drawer)
│   ├── animations.css      # Slow cinematic fade-up keyframes & micro-interactions
│   ├── dark-mode.css       # Deep Espresso ambient lamp illumination theme
│   ├── pages.css           # Collection grid & product inspection layouts
│   └── responsive.css      # Tablet & mobile responsive breakpoints
│
├── js/
│   ├── three.min.js        # Three.js WebGL library
│   ├── gsap.min.js         # GSAP animation library
│   ├── three-scene.js      # 3D parametric lamp engine & WebGL interactions
│   ├── utils.js            # Debounce, throttle, lerp, pricing & storage helpers
│   ├── cart.js             # Headless slide-out cart drawer controller
│   ├── portal.js           # Client Portal provenance verification modal
│   ├── animations.js       # IntersectionObserver scroll reveals & hover states
│   ├── app.js              # Site loader, navigation, and keyboard handlers
│   └── init.js             # Master event wiring & module synchronization
│
└── assets/
    └── icons.svg           # Luxury vector icon sprite sheet
```

---

## Local Development (XAMPP)

1. Ensure Apache is running in XAMPP.
2. Navigate to `http://localhost/mhasmic/` in any modern WebGL-compatible browser.
3. Test key interactions:
   - **Click "Lamp On / Off"** in the navigation to experience the cinematic lighting shift.
   - **Scroll down** to observe the smooth 3D lamp rotation and scroll-triggered exploded view in the Craft section.
   - **Click "Acquire Edition"** to slide open the cart drawer.
   - **Click "Client Portal"** to verify edition tracking and digital certificate of authenticity.
