# Cocoberrys 3D Storefront

Interactive 3D apparel storefront for **Cocoberrys** (`https://www.cocoberrys.com/`) built with **React 18**, **TypeScript**, **Tailwind CSS**, and **Three.js / React Three Fiber**.

## Highlights

- **Intro & Hero Showcase**: Frosted-glass intro video reveal synced with a letter-by-letter RGB neon `Cocoberrys` ignition, transparent top navigation ribbon, and live exclusive-offers marquee over a reactive RGB neon wave background.
- **Responsive Frosted Catalogue**: Filterable product grid (`All`, `Paws & Puns`, `Best Sellers`, `Festive Drop`, `Kids`) with Super Saver Combo deals, promises, and store footer.
- **3D T-Shirt Product Page**:
  - Automatic **2D-to-3D** graphic & garment color extraction onto a sculpted `.glb` T-shirt mesh (`shirt_baked.glb`).
  - Pure-code GLSL **Knit-Up reveal**, **360° Turntable**, and **Idle Wind Breeze** shaders with icon-only hover controls.
  - Classic left thumbnail rail (`3D Tee` + studio views), prominent **4.9★ Customer Reviews** section, Size Guide, Bag Drawer, and direct Shopify checkout links.
- **Low-Resource Device Gating**: Automatically detects CPU cores, RAM, Data Saver, reduced motion, and hardware WebGL support (`src/utils/deviceCapability.ts`) so low-end devices skip Three.js chunks and render a fast 2D view.

---

## Snapshots

### Home Hero & Exclusive Offers Ribbon
![Home Hero](docs/screenshots/home-hero.png)

### Frosted Glass Product Catalogue
![Product Catalogue](docs/screenshots/catalogue-grid.png)

### Interactive 3D Product Page
![3D Product Page](docs/screenshots/product-3d-page.png)

---

## Local Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
```

## GitHub Pages Deployment

Push to `main` and enable **Settings → Pages → Source: GitHub Actions**. The included `.github/workflows/deploy.yml` builds `dist/` and deploys automatically.
