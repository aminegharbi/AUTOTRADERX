# UI v2 — Quick reference

## Visual themes
- **Client surface** (marketing, marketplace) = `data-theme="light"` (default, white background).
- **Dealer dashboard** = `data-theme="dark"` (deep blue, set on `/dealer/layout.tsx`).
- Switch is automatic — no toggle needed. Components only use semantic tokens (`bg-canvas`, `bg-surface`, `text-fg`, `text-muted`, `border-border`, …) and adapt to the nearest `data-theme` ancestor.

## Mobile-first dealer dashboard
- Desktop (`lg+`) keeps the [`Sidebar`](src/components/dealer/sidebar.tsx).
- Mobile shows:
  - Hamburger button in [`Topbar`](src/components/dealer/topbar.tsx) → opens [`MobileDrawer`](src/components/dealer/mobile-drawer.tsx) (slide-over with backdrop, ESC + tap-to-close, body-scroll lock, iOS safe-area aware).
  - Sticky [`MobileBottomNav`](src/components/dealer/mobile-bottom-nav.tsx) with 5 destinations and a raised "Add" FAB.
- Touch targets ≥ 44×44 px via the `.tap` utility.

## Stock by color (per vehicle)
- New field on `Vehicle`: `stock_variants?: StockVariant[]`.
- Each variant = `{ exterior_color, exterior_color_hex, interior_color, qty, status, price_adjustment_aed }`.
- Status set: `in_stock | reserved | incoming | sold`.
- Dealer-side editor: [`StockVariantsEditor`](src/components/inventory/stock-variants-editor.tsx) — color swatch palette, qty stepper, status select, price-adjustment input, live "effective price" preview.
- Client-side viewer: [`StockVariantsViewer`](src/components/marketplace/stock-variants-viewer.tsx) — clickable color swatches with availability pill, surfaces the color-specific price.

## Market price comparison
- New API endpoint: `aiApi.marketComparison(payload)` → `MarketComparison`.
- Deterministic fallback in mocks: `buildMarketComparison()` generates a gaussian distribution of comparable listings (seeded by make+model+year+price).
- Component: [`MarketPriceComparison`](src/components/analytics/market-price-comparison.tsx).
  - Live position bar (min → max), median marker, AI fair-band overlay, current-price needle.
  - Verdict badge: "X % below market" (success) / "at market" / "above market" (warning/danger).
  - Tabs: Distribution histogram (recharts) · Similar listings list (source + age).
- Used on both the **dealer add-vehicle** page (live, debounced 250 ms on price change) and the **public vehicle detail** page.
