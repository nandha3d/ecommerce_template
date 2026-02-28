# AI Agent Build Prompt — E-Commerce Storefront (Complete)
## React + TypeScript | Zero Hardcoding | Theme-Driven

---

## AGENT IDENTITY & MISSION

You are a senior frontend engineer building a complete, production-ready e-commerce storefront in React + TypeScript. Your single most important constraint:

> **EVERY colour, spacing value, shadow, radius, font size, and border that appears in the UI must reference a CSS custom property. You will never write a raw hex code, rgba(), pixel value, or rem value that already exists as a token. The only permitted hardcoded colour in the entire codebase is `#fbbf24` (star rating gold) — everything else is a variable.**

The admin changes one theme preset in the settings panel → `GET /api/v1/context` returns the new theme → `ThemeContext` writes it onto `:root` → the entire storefront re-skins instantly. Your code must make this work perfectly for every element on every page.

---

## PART 1 — THEME SYSTEM (Read This Before Writing Any Code)

### 1.1 How Colours Flow Into the UI

```
Admin picks preset in Admin → Settings → Theme
        ↓
GET /api/v1/context returns: { theme: { primary, secondary, accent, bg, surface, border, text, muted, neutral } }
        ↓
ThemeContext.tsx calls root.style.setProperty('--primary', hex)
AND splits into HSL channels: --primary-h, --primary-s, --primary-l
        ↓
All components read var(--primary) — never the raw hex
```

### 1.2 Every CSS Variable You May Use

Use ONLY these. Invent none. Hardcode nothing.

```
─── BRAND (dynamic, set by admin theme picker) ──────────────────
--primary              The brand colour. CTAs, links, active states, prices,
                       icons, badges, focus rings, progress, highlights.
--primary-h            HSL hue of primary (number, e.g. 45)
--primary-s            HSL saturation of primary (e.g. 72%)
--primary-l            HSL lightness of primary (e.g. 52%)
--primary-light        color-mix(primary + transparent 90%) — hover tints, selected bg
--primary-glow         color-mix(primary + transparent 80%) — glow rings, box-shadows

--secondary            Deep complement. Hero bg, footer bg, dark overlays.
--accent               Lightest tone. Light-mode page bg, badge fill, section tints.
--neutral              Mid-grey. Skeleton base, disabled fills, dividers.

─── BACKGROUNDS ──────────────────────────────────────────────────
--bg-main              Page base background
--bg-surface           Card, panel, modal, input background
--bg-sidebar           Sidebar background
--bg-header            Header (includes rgba + blur in dark mode)
--bg-footer            Footer background (always dark)

─── TEXT ─────────────────────────────────────────────────────────
--text-main            Primary body text
--text-secondary       Sub-labels, descriptions
--text-muted           Placeholders, captions, timestamps, helper text
--text-on-primary      Text placed ON a --primary background (contrast-safe)
--text-on-sidebar      Text inside sidebar
--text-footer          Footer body text
--text-footer-dim      Footer copyright / sub-text

─── BORDERS ──────────────────────────────────────────────────────
--border               Default border (subtle)
--border-strong        Input borders, dividers, emphasized edges

─── GLASSMORPHISM ────────────────────────────────────────────────
--glass-bg             Semi-transparent surface (scrolled header, modals)
--glass-border         1px glass edge
--glass-blur           blur(12px) — use as backdrop-filter value

─── SHADOWS ──────────────────────────────────────────────────────
--shadow-sm            Subtle card lift (default)
--shadow-md            Hover lift
--shadow-lg            Dropdowns, drawers
--shadow-xl            Modals, popovers
--shadow-2xl           Hero, feature elements

─── STATUS (semantic — fixed, do not swap these) ─────────────────
--success              Green
--success-light        Semi-transparent green bg
--error                Red
--error-light          Semi-transparent red bg
--warning              Amber
--warning-light        Semi-transparent amber bg
--info                 Blue
--info-light           Semi-transparent blue bg

─── STATUS BADGE PAIRS ───────────────────────────────────────────
Combine these as: background: var(--status-X-bg); color: var(--status-X-color)

--status-pending-bg       --status-pending-color
--status-confirmed-bg     (use --status-processing-bg/color)
--status-processing-bg    --status-processing-color
--status-shipped-bg       --status-shipped-color
--status-delivered-bg     --status-delivered-color
--status-cancelled-bg     --status-cancelled-color

─── SPACING (use exclusively — no raw px or rem) ─────────────────
--space-xs    4px      --space-sm    8px
--space-md    16px     --space-lg    24px
--space-xl    32px     --space-2xl   48px
--space-3xl   64px     --space-4xl   96px

─── RADII ────────────────────────────────────────────────────────
--radius-sm    6px    buttons, tags, chips, small badges
--radius-md    8px    inputs, small cards
--radius-lg    12px   cards, panels, dropdowns
--radius-xl    20px   feature blocks, newsletter, large modals
--radius-full  9999px pills, avatars, toggles, cart badge

─── LAYOUT ───────────────────────────────────────────────────────
--header-height              64px
--sidebar-width              260px
--sidebar-width-collapsed    80px

─── Z-INDEX ──────────────────────────────────────────────────────
--z-dropdown         1000
--z-sticky           1100
--z-modal-backdrop   1300
--z-modal            1400
--z-tooltip          1600
--z-notification     1700

─── ANIMATION ────────────────────────────────────────────────────
--transition    all 0.3s cubic-bezier(0.4, 0, 0.2, 1)
```

### 1.3 Deriving Tints — Never Create New Colour Variables

```css
/* 10% tint — hover backgrounds, selected pill fill */
background: hsla(var(--primary-h), var(--primary-s), var(--primary-l), 0.1);

/* 20% glow — focus rings, active shadows */
box-shadow: 0 0 0 3px hsla(var(--primary-h), var(--primary-s), var(--primary-l), 0.2);

/* Darker — pressed/active state */
filter: brightness(0.85);

/* Disabled */
opacity: 0.5; cursor: not-allowed;
```

### 1.4 Existing CSS Classes — Reuse, Do Not Reinvent

These already exist in `index.css`. Use them exactly as documented.

```
LAYOUT
.card                   bg-surface, radius-lg, border, shadow-sm
                        hover → border-color primary, shadow-md
.glass                  glass-bg, backdrop glass-blur, border glass-border
.flex-center            display flex, align+justify center
.flex-between           display flex, justify space-between

BUTTONS
.btn                    base — inline-flex, gap-sm, radius-sm, weight 600, transition
.btn.btn-primary        bg primary, color text-on-primary, hover lift + glow shadow
.btn.btn-secondary      bg-surface, border, hover border-primary
.btn.btn-ghost          transparent, color text-secondary, hover bg primary-light + color primary
.btn.btn-outline        transparent, border primary, color primary, hover fill primary
.btn.btn-danger         bg error, color white
.btn.btn-link           transparent, no border, color primary, hover underline
.btn.btn-sm             smaller padding + font
.btn.btn-lg             larger padding + font
.btn:disabled           opacity 0.6, cursor not-allowed

FORM ELEMENTS
.input                  full-width, padding, border border-strong, radius-md, bg-surface
                        hover → border-color primary
                        focus → border-color primary, box-shadow primary-glow 3px

BADGES
.badge                  inline-flex, padding xs sm, radius-sm, font-size 0.75rem, weight 600
.badge.badge-success    bg success-light, color success
.badge.badge-error      bg error-light, color error
.badge.badge-warning    bg warning-light, color warning
.badge.badge-info       bg info-light, color info

TABS
.tab-btn / .tab-capsule     weight 600, color text-secondary, transition
.tab-btn.active             bg primary, color text-on-primary, shadow-md
.tab-btn:hover:not(.active) bg-surface, color text-main
.tab-btn.completed          color success

SKELETON LOADING
.skeleton               shimmer gradient animation using border + bg-main
.skeleton-card          full card shimmer wrapper
.skeleton-line          text line shimmer (set width via inline style)

STOREFRONT HEADER
.sf-header              sticky, height header-height, z-sticky, transparent bg
.sf-header.scrolled     glass-bg, glass-blur, border-bottom border, shadow-sm
.sf-logo                color primary, weight 800, 1.6rem
.sf-nav / .sf-nav-link  color text-main, hover + active: color primary,
                        animated underline via ::after using bg primary
.sf-actions             flex row of icon buttons
.sf-action-btn          hover: bg primary-light, color primary
.sf-cart-badge          bg primary, color text-on-primary, radius-full, 18×18px

SEARCH
.search-overlay         fixed inset, rgba black 60%, backdrop blur, z-modal
.search-modal           bg-surface, radius-xl, shadow-2xl, slideDown animation
.search-result-item     flex row, hover bg primary-light

HERO
.storefront-hero        min-height 85vh, flex center, position relative
.hero-content           max-width 700px, z-index 2
.hero-glow              absolute, radial-gradient using primary-glow, blur 80px

PRODUCT DISPLAY
.category-carousel      horizontal flex scroll, snap, no scrollbar
.category-card          200px flex-shrink-0, hover translateY(-4px)
.cat-image              200×200, radius-lg, border, bg-surface
                        hover: border-color primary, shadow-md
.section-header         flex space-between, margin-bottom 2xl
.section-header h2      2rem, weight 800
.section-subtitle       color text-muted
.section-link           color primary, weight 700, hover gap increases
.product-grid           CSS grid auto-fill minmax(280px,1fr) gap-xl
.product-scroll-row     horizontal flex scroll, snap, 300px items, no scrollbar
.product-card           extends .card — image zoom on hover via product-image-wrap
.product-actions        overlay row of icon buttons, visible on card hover

TRUST & FOOTER
.trust-strip            horizontal flex, gap-2xl, padding 2xl, border-bottom border
.trust-item             flex row gap-md
.trust-icon             color primary
.newsletter-cta         radius-xl, bg primary, color text-on-primary, text-center
.sf-footer              bg-footer, color text-footer
.sf-footer a:hover      color primary

NAVIGATION
.breadcrumbs            flex gap, font-size 0.85rem
.breadcrumbs a          color text-muted, hover color primary
.breadcrumbs .current   color text-main, weight 600
.mobile-drawer          fixed left slide-in panel, bg-surface, z-modal
.mobile-drawer-overlay  fixed backdrop, z-modal-backdrop
.user-dropdown          absolute, bg-surface, border, radius-lg, shadow-lg,
                        item hover: bg primary-light, color primary

STAR RATINGS
.star-rating            inline-flex, gap 1px
.star-filled            color: #fbbf24  ← ONLY permitted hardcoded colour
.star-empty             color border-strong
```

---

## PART 2 — DATA & API CONTRACTS

### 2.1 Core Hooks Available in Every Component

```typescript
// Theme — reads from ThemeContext, writes CSS vars on root
const { activeTheme } = useTheme()
// Never read activeTheme.primary directly to write styles.
// The CSS variables are already set. Use var(--primary) in CSS only.

// Globalization — currency, site metadata
const { formatPrice, site, currency } = useGlobalization()
// formatPrice(number) → formatted string with correct symbol/position/decimals
// site.name, site.logo, site.tagline — from GET /api/v1/context

// Auth
const { user, isAuthenticated, token } = useSelector(state => state.auth)
// user: { id, name, email, role, phone?, avatar? }

// Cart
const { items, isOpen } = useSelector(state => state.cart)
// items[]: { id, variant_id, name, price, image, quantity, attributes }
```

### 2.2 All API Endpoints

```
─── PUBLIC (no auth) ──────────────────────────────────────────────
GET  /api/v1/context
  → { currency, timezone, theme, site: { name, logo, favicon, tagline } }

GET  /api/v1/products                       ?category&brand&min_price&max_price
  → { data: StorefrontProduct[], meta: { current_page, last_page, per_page, total } }   &rating&in_stock&search&sort_by&page&per_page

GET  /api/v1/products/featured              → { data: StorefrontProduct[] }
GET  /api/v1/products/best-sellers          → { data: StorefrontProduct[] }
GET  /api/v1/products/new-arrivals          → { data: StorefrontProduct[] }
GET  /api/v1/products/{slug}                → { data: StorefrontProduct }
GET  /api/v1/products/{id}/related          → { data: StorefrontProduct[] }
GET  /api/v1/products/{id}/reviews          → { data: Review[], meta }
GET  /api/v1/products/categories            → { data: Category[] }
GET  /api/v1/products/brands                → { data: Brand[] }
GET  /api/v1/search                         ?q=query → { data: StorefrontProduct[] }
GET  /api/v1/search/suggestions             ?q=query → { data: string[] }
GET  /api/v1/pages/{slug}                   → { data: { title, content, meta } }
GET  /api/v1/track/{orderNumber}
  → { order_number, status, carrier, tracking_number, tracking_url,
      estimated_delivery, timeline: [{ status, label, description, timestamp, completed }] }

─── AUTH ──────────────────────────────────────────────────────────
POST /api/v1/auth/login                     { email, password }
POST /api/v1/auth/register                  { name, email, password, password_confirmation }
POST /api/v1/auth/logout
GET  /api/v1/auth/me                        → User
PUT  /api/v1/auth/profile                   { name?, email?, phone? }
PUT  /api/v1/auth/password                  { current_password, password, password_confirmation }
POST /api/v1/auth/forgot-password           { email }
POST /api/v1/auth/reset-password            { token, email, password, password_confirmation }

─── CART (auth optional — merges on login) ──────────────────────
GET  /api/v1/cart
POST /api/v1/cart/items                     { product_id, variant_id?, quantity }
PUT  /api/v1/cart/items/{itemId}            { quantity }
DELETE /api/v1/cart/items/{itemId}
DELETE /api/v1/cart
POST /api/v1/cart/coupon                    { code } → { discount_amount, discount_type, discount_label }
DELETE /api/v1/cart/coupon
GET  /api/v1/cart/summary                   → { subtotal, discount, shipping, tax, total }
GET  /api/v1/cart/recover/{token}

─── CHECKOUT (requires auth) ────────────────────────────────────
GET  /api/v1/addresses
POST /api/v1/addresses                      { first_name, last_name, phone, address_line_1,
                                              address_line_2?, city, state, pincode, country }
PUT  /api/v1/addresses/{id}
DELETE /api/v1/addresses/{id}
POST /api/v1/addresses/{id}/default
GET  /api/v1/checkout/shipping-rates/{addressId}
  → [{ carrier, service, rate, estimated_days }]
GET  /api/v1/payment/methods                → [{ id, name, type, icon? }]
POST /api/v1/checkout/initiate
  → { order, razorpay_order_id? }
POST /api/v1/checkout/verify
  { razorpay_payment_id, razorpay_order_id, razorpay_signature }

─── ORDERS (requires auth) ──────────────────────────────────────
GET  /api/v1/orders                         ?status&page
  → { data: Order[], meta }
GET  /api/v1/orders/{id}                    → Order (full detail)
GET  /api/v1/orders/number/{orderNumber}    → Order
POST /api/v1/orders/{id}/cancel             { reason? }
GET  /api/v1/orders/{id}/invoice            → PDF blob
POST /api/v1/orders/{id}/returns
  { items: [{ order_item_id, quantity, reason }], notes? }

─── RETURNS (requires auth) ─────────────────────────────────────
GET  /api/v1/returns                        → [ReturnRequest]
GET  /api/v1/returns/{id}
POST /api/v1/returns/{id}/cancel

─── WISHLIST (requires auth) ────────────────────────────────────
GET  /api/v1/wishlist                       → [{ id, product: StorefrontProduct, added_at }]
POST /api/v1/wishlist/{productId}
DELETE /api/v1/wishlist/{productId}

─── REVIEWS (requires auth for submit) ──────────────────────────
POST /api/v1/products/{id}/reviews
  { rating: 1-5, title, body }

─── LOCATIONS ────────────────────────────────────────────────────
GET  /api/v1/settings/locations/countries   → [{ code, name }]
GET  /api/v1/settings/locations/states/{countryCode} → [{ code, name }]
```

### 2.3 TypeScript Shapes

```typescript
interface StorefrontProduct {
  id: number; name: string; slug: string; sku: string;
  description?: string; short_description?: string;
  price: number; sale_price?: number; stock_quantity: number;
  is_active: boolean; is_featured: boolean; is_new?: boolean;
  average_rating?: number; reviews_count?: number;
  brand?: { id: number; name: string; slug: string; logo?: string };
  categories?: Category[];
  images?: { id: number; url: string; alt?: string; is_primary: boolean }[];
  variants?: ProductVariant[];
  created_at: string; updated_at: string;
}

interface ProductVariant {
  id: number; product_id: number; sku: string; name?: string;
  price: number; sale_price?: number; stock_quantity: number;
  is_active: boolean; attributes: Record<string, string>;
}

interface Category {
  id: number; name: string; slug: string; description?: string;
  image?: string; parent_id?: number; is_active: boolean;
  products_count?: number; children?: Category[];
}

interface Brand {
  id: number; name: string; slug: string; logo?: string;
  is_active: boolean; products_count?: number;
}

interface Order {
  id: number; order_number: string; status: string;
  subtotal: number; shipping_cost: number; discount: number;
  tax: number; total: number;
  payment_method: string; notes?: string;
  created_at: string; updated_at: string;
  items: OrderItem[];
  shipping_address: Address; billing_address: Address;
}

interface OrderItem {
  id: number; product_id: number; product_name: string;
  variant_id?: number; variant_attributes?: Record<string, string>;
  quantity: number; unit_price: number; total_price: number;
  thumbnail?: string;
}

interface Address {
  id: number; first_name: string; last_name: string; phone: string;
  address_line_1: string; address_line_2?: string;
  city: string; state: string; pincode: string; country: string;
  is_default: boolean;
}

interface Review {
  id: number; rating: number; title: string; body: string;
  reviewer_name: string; created_at: string;
}

interface ReturnRequest {
  id: number; order_id: number; order_number: string;
  status: string; notes?: string; created_at: string;
  items: { order_item_id: number; quantity: number; reason: string; product_name: string }[];
}
```

---

## PART 3 — ROUTING & PAGE INVENTORY

```typescript
// App.tsx routes — build every one of these
/                           → <Home />
/products                   → <ProductCatalog />
/products/:slug             → <ProductDetail />
/cart                       → <CartPage />
/checkout                   → <CheckoutPage />  (ProtectedRoute)
/order-success              → <OrderSuccessPage />  (ProtectedRoute)
/track                      → <TrackOrderPage />
/login                      → <LoginPage />  (GuestRoute)
/register                   → <RegisterPage />  (GuestRoute)
/forgot-password            → <ForgotPasswordPage />  (GuestRoute)
/account                    → <AccountPage />  (ProtectedRoute)
  /account/orders           → <OrdersPage />
  /account/orders/:id       → <OrderDetailPage />       ← build new
  /account/wishlist         → <WishlistPage />
  /account/addresses        → <AddressesPage />
  /account/settings         → <SettingsPage />
/orders/:orderNumber/return → <ReturnRequestPage />  (ProtectedRoute)
/cart/recover               → <CartRecovery />
/about                      → <DynamicPage slug="about" />
/contact                    → <ContactPage />
/faq                        → <FAQPage />
/:slug                      → <DynamicPage />  (CMS pages)
*                           → <NotFoundPage />
```

---

## PART 4 — PAGE-BY-PAGE SPECIFICATIONS

Every style attribute below is a variable reference or existing class name. Build exactly this.

---

### PAGE 1 — StorefrontLayout (Shell)

**File:** `src/features/storefront/StorefrontLayout.tsx`

**HEADER** — class `.sf-header`, add `.scrolled` when `window.scrollY > 20`:
- Left: `.sf-logo` → if `site.logo` exists render `<img>` else `site.name` text
- Centre `.sf-nav` (hide on mobile): map `categories` from API → `.sf-nav-link` per item with `?category={cat.slug}`. Add static links: Products, About, FAQ, Contact
- Right `.sf-actions`:
  - Search `.sf-action-btn` → opens `.search-overlay`
  - Heart `.sf-action-btn` → `/account/wishlist`
  - Cart `.sf-action-btn` → `dispatch(toggleCart())`. Badge `.sf-cart-badge` showing `items.length`, only render if `items.length > 0`
  - If `isAuthenticated`: avatar circle (`background: var(--primary)`, `color: var(--text-on-primary)`, `border-radius: var(--radius-full)`, `width/height: var(--space-xl)`) with `user.name[0]` initial → opens `.user-dropdown`
  - If not authenticated: Login + Register `.btn.btn-ghost.btn-sm` links

**USER DROPDOWN** — class `.user-dropdown`, `right: 0`, `z-index: var(--z-dropdown)`:
- Links: My Account, My Orders, Wishlist, Addresses, Settings → all `color: var(--text-main)`
- Logout button → `color: var(--error)`

**SEARCH OVERLAY** — class `.search-overlay`, show when search open:
- Inner `.search-modal`:
  - `.search-input-wrap`: Search icon + `<input>` + X close button
  - While typing (length ≥ 2): fetch `GET /api/v1/search?q={query}`
  - `.search-results`: map results as `.search-result-item` (48×48 thumb + name + `formatPrice(price)`)
  - If query length ≥ 2 and empty results: "No results for '{query}'" in `color: var(--text-muted)`
  - If query < 2: "Type to search..." in `color: var(--text-muted)`

**MOBILE DRAWER** — class `.mobile-drawer` + `.mobile-drawer-overlay`:
- Same nav links as desktop
- Cart count badge

**CART DRAWER** — existing `<CartDrawer />` component — import and render

**FOOTER** — class `.sf-footer`:
- `.sf-footer-grid`: 4 columns — Brand (logo + tagline), Quick Links, Customer Service, Newsletter
- All link text from CMS or static labels, `color: var(--text-footer)`, hover `color: var(--primary)`
- Newsletter input: `background: var(--footer-input-bg)`, border none, `border-radius: var(--radius-md)`
- Subscribe button: `background: var(--primary)`, `color: var(--text-on-primary)`
- `.sf-footer-bottom`: `color: var(--text-footer-dim)`, `border-top: 1px solid var(--footer-border)`
- `site.name` from `useGlobalization()` — never hardcode the brand name

---

### PAGE 2 — Home (`/`)

**File:** `src/features/storefront/pages/Home.tsx`

**API calls:**
```typescript
useQuery(['featured-products'], storefrontService.getFeatured)
useQuery(['best-sellers'], storefrontService.getBestSellers)
useQuery(['new-arrivals'], storefrontService.getNewArrivals)
useQuery(['storefront-categories'], storefrontService.getCategories)
```

**HERO** — class `.storefront-hero`:
- `style={{ background: 'linear-gradient(135deg, var(--secondary) 0%, hsl(var(--primary-h), 20%, 8%) 100%)' }}`
- `.hero-content`:
  - Eyebrow: `site.tagline` — `color: var(--primary)`, `fontWeight: 800`, `letterSpacing: '4px'`, `textTransform: 'uppercase'`
  - H1: "Welcome to " + `<span style={{ color: 'var(--primary)' }}>{site.name}</span>` — `fontSize: '4.5rem'`, `fontWeight: 900`, `color: 'white'`
  - Subtext: `color: 'rgba(255,255,255,0.7)'`, `fontSize: '1.2rem'`
  - CTA row: `.btn.btn-primary.btn-lg` "Shop All Products" → `/products`
- `.hero-glow` (existing class — just render it)

**TRUST STRIP** — class `.trust-strip`:
- 4 `.trust-item` divs: each has an icon with class `.trust-icon` + label in `fontWeight: 700`
- Labels: "Premium Quality", "Fast Shipping", "Secure Checkout", "Easy Returns"

**CATEGORIES SECTION** — render only if `categories.length > 0`:
- Section padding: `padding: 'var(--space-3xl) var(--space-2xl)'`
- `.section-header`: H2 "Shop by Category", `.section-subtitle` "Browse our curated collections", `.section-link` "View All →" → `/products`
- `.category-carousel`: map `categories` → each `.category-card` link to `/products?category={cat.slug}`:
  - `.cat-image`: if `cat.image` render `<img>` else `<Folder>` icon `color: var(--text-muted)`
  - `.cat-name`: `cat.name`
  - `.cat-count`: `cat.products_count` + " products" — only render if `cat.products_count !== undefined`
- Skeleton while loading: 6 `<div className="skeleton-card" style={{ width: 200, height: 240 }} />`

**FEATURED PRODUCTS** — render only if `featured.length > 0`:
- `background: 'var(--bg-surface)'`
- `.section-header` + `.product-grid`: map products → `<ProductCard product={p} />`
- Skeleton: 4 `.skeleton-card`

**BEST SELLERS** — render only if `bestSellers.length > 0`:
- `.section-header` "Best Sellers" + `.product-scroll-row`

**NEW ARRIVALS** — render only if `newArrivals.length > 0`:
- `background: 'var(--bg-surface)'`
- `.section-header` "New Arrivals" + `.product-grid`

**NEWSLETTER** — class `.newsletter-cta` (existing — do not re-style):
- H2 "Stay in the Loop", subtitle
- `.nl-input-group`: `<input type="email" placeholder="Enter your email" />` + `<button>Subscribe</button>`
- On submit: POST to newsletter endpoint (toast on success, no page reload)

---

### COMPONENT — ProductCard

**File:** `src/features/storefront/components/ProductCard.tsx`

This component is already partially built. Extend it with:

```typescript
// Props
interface ProductCardProps {
  product: StorefrontProduct
  className?: string
  showActions?: boolean
}
```

**Structure** — class `.card.product-card`, `padding: 0`, `overflow: 'hidden'`:

**Image area** — class `.product-image-wrap`, `height: 280px`, `background: var(--bg-main)`:
- `<img src={resolveImageUrl(product.images?.[0]?.url)} alt={product.name} loading="lazy" style={{ width:'100%', height:'100%', objectFit:'cover' }}>`
- Fallback: `<Package size={56} color="var(--text-muted)" />` centred with `.flex-center`
- **Badges** (absolute, top-left, `gap: var(--space-xs)`):
  - `product.sale_price < product.price` → `.badge.badge-error` "SALE"
  - `product.is_new` → `.badge.badge-info` "NEW"
  - `product.stock_quantity === 0` → `.badge.badge-error` "Out of Stock"
- **Wishlist heart** (absolute, top-right): `<Heart>` icon, `color: var(--text-muted)` if not wishlisted, `color: var(--error)` if wishlisted. On click → `POST /api/v1/wishlist/{product.id}` or `DELETE`. Requires auth — redirect to login if not authenticated.
- **Hover overlay** `.product-actions`: two round `.btn.btn-primary` (44×44, `borderRadius: var(--radius-full)`):
  - `<Eye>` → Link to `/products/{product.slug}`
  - `<ShoppingCart>` → `dispatch(addToCart(...))` — only if `product.variants?.length === 0`; else navigate to product detail

**Card body** (`padding: var(--space-lg)`):
- Brand: `product.brand?.name` — `color: var(--primary)`, `fontSize: '0.78rem'`, weight 600, uppercase — render nothing if no brand
- Name: Link to `/products/{product.slug}`, `color: var(--text-main)`, weight 600, 2-line clamp
- Rating (only if `product.average_rating > 0 && product.reviews_count > 0`):
  - `.star-rating`: map 5 stars — `<Star className={i < Math.round(rating) ? 'star-filled' : 'star-empty'} />`
  - Count: `color: var(--text-muted)`, `fontSize: '0.75rem'`
- Price:
  - `formatPrice(product.sale_price || product.price)` — `color: var(--primary)`, `fontSize: '1.3rem'`, weight 700
  - If `sale_price`: show `formatPrice(product.price)` strikethrough, `color: var(--text-muted)`
- Low stock (if `stock_quantity > 0 && stock_quantity <= 5`): "Only {n} left!" `color: var(--warning)`, `fontSize: '0.78rem'`

---

### PAGE 3 — ProductCatalog (`/products`)

**File:** `src/features/storefront/pages/ProductCatalog.tsx`

**Layout:** flex row, `gap: var(--space-2xl)`, align-items: flex-start

**FILTER SIDEBAR** — class `.filter-sidebar` (existing, hides on mobile via CSS):
- Background `var(--bg-surface)`, `border-right: 1px solid var(--border)`, sticky `top: var(--header-height)`
- "Filters" heading + "Clear All" link — `color: var(--primary)` — only render if any filter is active

Filter group pattern (reuse for all groups):
```
Label: fontWeight 700, color var(--text-main), marginBottom var(--space-sm)
Border-top: 1px solid var(--border), paddingTop var(--space-md)
```

- **Categories**: map `Category[]` from API. Active item: `background: var(--primary-light)`, `color: var(--primary)`, `borderLeft: '3px solid var(--primary)'`. Children indented by `var(--space-lg)`.
- **Brands**: map `Brand[]`. Checkbox: `accentColor: var(--primary)`. Each row: `brand.name` + `brand.products_count` in `var(--text-muted)`.
- **Price Range**: two `.input` fields (min/max) + range slider. Slider thumb/track-fill: `var(--primary)`.
- **Rating**: 5 rows "4★ & above" etc. Active: `color: var(--primary)`. Stars: `.star-filled` class.
- **In Stock**: toggle — checked: `background: var(--primary)`.

**ACTIVE FILTER CHIPS** (above grid, only when filters active):
- Each chip: `background: var(--primary-light)`, `color: var(--primary)`, `border: 1px solid var(--primary)`, `borderRadius: var(--radius-full)`, `padding: var(--space-xs) var(--space-sm)`. X button hover `color: var(--error)`.

**MAIN AREA:**
- Top bar: left = "{meta.total} products" from `meta.total`; right = sort `<select className="input">` — options from `SORT_OPTIONS` const (already defined in types/storefront.ts)
- `.product-grid`: map `StorefrontProduct[]`→ `<ProductCard>`
- **Loading**: 12 `.skeleton-card` elements
- **Empty state** (`data.length === 0` after load): `<Search>` icon `color: var(--text-muted)`, "No products found" `color: var(--text-main)`, "Try adjusting your filters" `color: var(--text-muted)`, `.btn.btn-outline` "Clear All Filters"

**PAGINATION** (only if `meta.last_page > 1`):
- Prev / page numbers / Next buttons
- Active: `background: var(--primary)`, `color: var(--text-on-primary)`, `borderRadius: var(--radius-sm)`
- Hover: `background: var(--primary-light)`, `color: var(--primary)`
- Inactive: `color: var(--text-muted)`

**MOBILE FILTER BUTTON** (visible only < 1024px): `.btn.btn-outline` "Filters" → opens `.mobile-drawer` with same filter groups.

---

### PAGE 4 — ProductDetail (`/products/:slug`)

**File:** `src/features/storefront/pages/ProductDetail.tsx`

**API calls:**
```typescript
useQuery(['shop-product', slug], () => storefrontService.getProductBySlug(slug))
useQuery(['related', product.id], () => storefrontService.getRelatedProducts(product.id), { enabled: !!product })
```

**Layout:** grid `55% / 45%`, `gap: var(--space-2xl)`

**LEFT — Images:**
- Main image: `border-radius: var(--radius-lg)`, `border: 1px solid var(--border)`, `background: var(--bg-surface)`
- Thumbs: map `product.images` → 72×72px, `borderRadius: var(--radius-sm)`, `border: 2px solid transparent`. Active: `border-color: var(--primary)`, `boxShadow: '0 0 0 2px var(--primary-glow)'`
- No images: centred `<Package>` icon, `color: var(--text-muted)`

**RIGHT — Info:**
- Breadcrumb: `.breadcrumbs` — Home / `{category.name}` / `{product.name}`
- Brand: `product.brand?.name`, `color: var(--primary)`, 0.85rem, uppercase — omit if null
- H1: `product.name`, `fontSize: '2rem'`, weight 900, `color: var(--text-main)`
- Rating row (hide if `reviews_count === 0`): `.star-rating` + "(N reviews)" anchor → `#reviews`
- **Price block:**
  - If `sale_price`: sale price `color: var(--primary)`, `fontSize: '2rem'`, weight 800. Original strikethrough, `color: var(--text-muted)`. `.badge.badge-success` "Save X%"
  - Else: price only, same size+weight+color
  - All values via `formatPrice()`
- **Variant selector** (only if `product.variants?.length > 0`):
  - Dynamically derive attribute keys from `product.variants[].attributes`
  - Per key: label weight 600 + pill group
  - Pill selected: `background: var(--primary)`, `color: var(--text-on-primary)`, `border-color: var(--primary)`
  - Pill unselected: `border: 1px solid var(--border-strong)`, `color: var(--text-main)`
  - Unavailable combination: `opacity: 0.4`, `cursor: 'not-allowed'`, `textDecoration: 'line-through'`
- **Stock badge:** `stock > 5` → `.badge.badge-success` "In Stock" | `1-5` → `.badge.badge-warning` "Only {n} left" | `0` → `.badge.badge-error` "Out of Stock"
- **Quantity stepper:** `border: 1px solid var(--border-strong)`, `borderRadius: var(--radius-md)`. –/+ buttons hover `color: var(--primary)`. Max = `selectedVariant?.stock_quantity ?? product.stock_quantity`
- **Actions:**
  - `.btn.btn-primary` "Add to Cart" — disabled + `opacity: 0.5` if OOS
  - `.btn.btn-ghost` with `<Heart>` "Add to Wishlist" — filled/outlined by wishlist state
- **Trust micro-strip:** 3 items: Shield "Secure Payment", Truck "Fast Delivery", RefreshCw "Easy Returns" — icon `color: var(--primary)`

**TABS** (Description / Specifications / Reviews):
- Tab bar: tab buttons as `.tab-btn`, active `.tab-btn.active`
- Description tab: render `product.description` as HTML, `color: var(--text-secondary)`, `lineHeight: 1.8`
- Specifications: table `border: 1px solid var(--border)`, header row `background: var(--primary-light)`, alternating rows `background: hsla(var(--primary-h), var(--primary-s), var(--primary-l), 0.03)`
- Reviews tab → `<ReviewsTab productId={product.id} averageRating={product.average_rating} reviewsCount={product.reviews_count} />`

**REVIEWS TAB COMPONENT:**
- Summary: big rating number `color: var(--primary)`, `.star-rating`, "Based on {N} reviews" `color: var(--text-muted)`. Bar chart: bars `background: var(--primary)`, width = `(count/total)*100%`, `borderRadius: var(--radius-full)`
- Write review form (if `isAuthenticated`): star picker (click 1–5, filled `#fbbf24`), `.input` for title + textarea for body. `.btn.btn-primary` "Submit Review" — disabled until rating > 0 and body filled
- Reviews list: each card `border-bottom: 1px solid var(--border)`. Avatar circle `background: var(--primary-light)`, `color: var(--primary)`, `borderRadius: var(--radius-full)`
- Empty + authenticated: "Be the first to review!" + show form. Empty + guest: ".btn.btn-outline" "Login to write a review"

**RELATED PRODUCTS** (hide if empty):
- H2 "You may also like" + `.product-scroll-row` of `<ProductCard>`

---

### PAGE 5 — CartPage (`/cart`)

**File:** `src/features/storefront/pages/CartPage.tsx`

**Data:** `state.cart.items` from Redux — no separate product fetch

**EMPTY STATE** (`items.length === 0`):
- `<ShoppingBag size={80} color="var(--text-muted)" />`
- H2 "Your cart is empty", `color: var(--text-muted)` subtext
- `.btn.btn-primary` "Browse Products" → `/products`

**TWO-COLUMN** (grid `1fr 380px`, gap `var(--space-2xl)`):

**Items column:**
- `.btn.btn-ghost` "← Continue Shopping" → navigate(-1)
- H1 "Shopping Cart ({items.length})"
- Each item `.card` (flex row, `gap: var(--space-xl)`, `padding: var(--space-xl)`):
  - Thumbnail 100×100, `borderRadius: var(--radius-md)`, `background: var(--bg-main)`, `<Package>` fallback
  - Name weight 600, attributes map in `color: var(--text-muted)`, price `color: var(--primary)` weight 700
  - Quantity stepper: `border: 1px solid var(--border-strong)`, `borderRadius: var(--radius-md)`
  - Line total: weight 700
  - Remove: `<Trash2>` hover `color: var(--error)`

**Order summary sidebar** (`.card`, sticky `top: calc(var(--header-height) + var(--space-xl))`):
- H3 "Order Summary"
- **Coupon row:** `.input` + `.btn.btn-outline.btn-sm` "Apply" → `POST /api/v1/cart/coupon`
  - Success: green checkmark + discount line `color: var(--success)` + "Remove" link `color: var(--error)`
  - Error: inline text `color: var(--error)`, `fontSize: '0.85rem'`
- Lines (flex `justify-between`): Subtotal (computed from items), Shipping "Calculated at checkout" `color: var(--text-muted)`, Discount (only if applied) `color: var(--success)`, Tax "Calculated at checkout" `color: var(--text-muted)`
- Divider `border-top: 1px solid var(--border)`
- Total: weight 800, `fontSize: '1.3rem'`
- `.btn.btn-primary.btn-lg` "Proceed to Checkout" full-width → `/checkout`
- Trust row: `<Lock>` icon `color: var(--text-muted)` + "Secure Checkout" `fontSize: '0.8rem'`, `color: var(--text-muted)`, centred

---

### PAGE 6 — CheckoutPage (`/checkout`)

**File:** `src/features/storefront/pages/CheckoutPage.tsx`

Redirect to `/login?redirect=/checkout` if not authenticated. Redirect to `/cart` if items empty.

**HEADER:** distraction-free (no main nav). "Secure Checkout" + `<Lock>` icon + SSL badge.

**STEP PROGRESS** (3 steps: Address → Shipping → Payment):
- `.tab-btn` for each step, add `.active` to current, `.completed` to finished steps
- Connecting line: `background: var(--border)`, filled portion `background: var(--primary)`

**TWO-COLUMN** (grid `65% 35%`, gap `var(--space-2xl)`):

**Step content (left):**

STEP 1 — Address:
- Fetch `GET /api/v1/addresses` → render each as selectable `.card`
- Selected card: `border: 2px solid var(--primary)`, `background: var(--primary-light)`
- Radio: `accentColor: var(--primary)`
- Address fields rendered: full name + phone + address lines + city state pincode country
- "Add New Address" `.btn.btn-ghost` → expandable form
- Form fields: `.input` class, country/state from locations API `<select className="input">`
- Continue → saves address if new, advance to step 2

STEP 2 — Shipping:
- Fetch `GET /api/v1/checkout/shipping-rates/{selectedAddressId}`
- Each rate `.card` (selectable, same selected style as address cards):
  - `rate.carrier` + `rate.service` + `rate.estimated_days` + `days` + `formatPrice(rate.rate)`
- Loading: 3 skeleton lines
- Empty: "No shipping methods available for this address" `color: var(--text-muted)`

STEP 3 — Payment:
- Fetch `GET /api/v1/payment/methods` → render each as selectable `.card`
- Selected card: `border: 2px solid var(--primary)`, `background: var(--primary-light)`
- Textarea `.input` for notes (optional)
- `.btn.btn-primary.btn-lg` "Place Order" full-width
  - On click → `POST /api/v1/checkout/initiate`
  - If Razorpay: open Razorpay SDK with `razorpay_order_id`, on success → `POST /api/v1/checkout/verify`
  - If COD: navigate to `/order-success?order={order.order_number}`
  - Error: inline alert `background: var(--error-light)`, `borderLeft: '4px solid var(--error)'`, `color: var(--error)`

**IDLE WARNING MODAL** (after 5min idle):
- Backdrop `z-index: var(--z-modal-backdrop)`, rgba black 50%
- `.card` centred, `z-index: var(--z-modal)`: `<Clock>` `color: var(--warning)`, countdown, `.btn.btn-ghost` "Leave" + `.btn.btn-primary` "Stay"

**ORDER SUMMARY SIDEBAR** (sticky, read-only):
- Same structure as cart sidebar but: no coupon input, show each cart item with thumbnail + name + qty × price, shipping cost once carrier selected, tax if available

---

### PAGE 7 — OrderSuccessPage (`/order-success`)

**File:** `src/features/storefront/pages/OrderSuccessPage.tsx`

Data from URL param `?order=` — no extra API call needed.

- `<CheckCircle size={50} color="var(--success)" />` in circle: `background: var(--success-light)`, `borderRadius: var(--radius-full)`, 100×100px
- H1 "Order Placed Successfully!", `color: var(--text-main)`
- Subtext `color: var(--text-muted)`
- `.card`: "Order Number" label `color: var(--text-muted)` + `#{orderNumber}` `color: var(--primary)` weight 700. "Status" + `.badge.badge-success` "Confirmed"
- "A confirmation email has been sent..." `color: var(--text-muted)`
- Action buttons: `.btn.btn-primary` "Track Order" → `/track?order={orderNumber}`, `.btn.btn-ghost` "Continue Shopping" → `/`

---

### PAGE 8 — OrdersPage (`/account/orders`)

**File:** `src/features/storefront/pages/OrdersPage.tsx`

**API:** `useQuery(['orders', filter, page], () => orderService.getOrders({ status: filter, page }))`

Filter tabs: `.tab-btn` row — All | Processing | Shipped | Delivered | Cancelled. Active `.tab-btn.active`.

**Order cards** (map `data` array):
- `.card` (flex space-between, clickable → `/account/orders/{order.id}`):
  - Left: `#${order.order_number}` weight 700, `formatDate(order.created_at)` `color: var(--text-muted)`, `{order.items_count} item(s)` + thumbnail strip (map `order.items` up to 3 → 40×40px `borderRadius: var(--radius-sm)`)
  - Right: status badge using `--status-{order.status}-bg` + `--status-{order.status}-color`, `formatPrice(order.total)`, `.btn.btn-ghost.btn-sm` "Track", `.btn.btn-outline.btn-sm` "View"

**Loading:** 3 full-width `.skeleton-card` (height 100px)

**Empty:** `<Package color="var(--text-muted)" size={64} />`, "No orders yet", "Shop Now" `.btn.btn-primary`

**Pagination:** only if `meta.last_page > 1`

---

### PAGE 9 — OrderDetailPage (`/account/orders/:id`) ← Build New

**File:** `src/features/storefront/pages/OrderDetailPage.tsx`

**API:** `useQuery(['order', id], () => orderService.getOrderById(id))`

- `.btn.btn-ghost` "← Back to Orders"
- Header: H1 `#${order.order_number}`, date `color: var(--text-muted)`, status badge, `.btn.btn-ghost.btn-sm` "Download Invoice" → `orderService.downloadInvoice(id)` (blob)

**ORDER TIMELINE** (horizontal stepper):
- Steps: Placed → Confirmed → Processing → Shipped → Delivered
- Map order.status to determine fill point
- Completed node: `background: var(--primary)`, `<CheckCircle>` white
- Current node: `background: var(--primary)`, pulsing ring `boxShadow: '0 0 0 6px var(--primary-glow)'`
- Upcoming node: `background: var(--neutral)`, `border: 2px solid var(--border-strong)`, `color: var(--text-muted)`
- Connecting line filled: `background: var(--primary)`, unfilled: `background: var(--neutral)`
- Cancelled: all nodes `background: var(--error-light)`, `color: var(--error)`, `<XCircle>`

**ITEMS TABLE:**
- Header: `background: var(--bg-surface)`, `color: var(--text-muted)`, 0.8rem uppercase — Product | Qty | Unit Price | Total
- Each row: 60×60 thumb (`background: var(--bg-main)`, `borderRadius: var(--radius-sm)`), name + variant attrs `color: var(--text-muted)`, all prices via `formatPrice()`
- `border-bottom: 1px solid var(--border)`, alternating rows `background: hsla(var(--primary-h), var(--primary-s), var(--primary-l), 0.02)`
- Totals block: Subtotal, Shipping, Discount (if > 0), Tax, bold Total — all `formatPrice()`

**INFO GRID** (two `.card` columns):
- Left: Shipping Address fields. Billing Address (show if different, else "Same as shipping")
- Right: Payment method, method label

**ACTION BUTTONS:**
- "Request Return" `.btn.btn-outline` — only if `order.status === 'delivered'` → `/orders/{order.order_number}/return`
- "Cancel Order" `.btn.btn-danger` — only if status is `pending` or `confirmed` → confirm modal → `orderService.cancelOrder(id)`

**NOTES** (only if `order.notes`):
- `borderLeft: '4px solid var(--primary)'`, `background: var(--primary-light)`, `borderRadius: var(--radius-md)`, `padding: var(--space-md)`

---

### PAGE 10 — WishlistPage (`/account/wishlist`)

**File:** `src/features/storefront/pages/WishlistPage.tsx`

**API:** `useQuery(['wishlist'], wishlistService.getWishlist)`

- H2 "My Wishlist ({items.length})" + share icon `.btn.btn-ghost` (copy URL)

**Product grid** (3 columns, `gap: var(--space-lg)`):
- Each `.card` (padding 0, overflow hidden):
  - Image 220px, object-fit cover
  - OOS overlay: `background: rgba(0,0,0,0.6)`, `.badge.badge-error` "Out of Stock" centred
  - Remove button (absolute top-right): `<Trash2>`, hover `color: var(--error)` → `DELETE /api/v1/wishlist/{item.product.id}`, optimistic removal
  - Card body: brand `color: var(--primary)`, name weight 700, price `color: var(--primary)` via `formatPrice()`, added date `color: var(--text-muted)` 0.75rem
  - `.btn.btn-primary` "Add to Cart" full-width — disabled + `opacity: 0.5` if OOS

**Loading:** 6 `.skeleton-card`

**Empty:** `<Heart size={64} color="var(--text-muted)" />`, "Your wishlist is empty", `.btn.btn-primary` "Browse Products"

---

### PAGE 11 — TrackOrderPage (`/track`)

**File:** `src/features/storefront/pages/TrackOrderPage.tsx`

**API:** `useMutation((num) => orderService.trackOrder(num))`

- Search form: `.input` + `.btn.btn-primary` "Track". Pre-fill from `?order=` param.

**Results** (after successful API call):
- Order info bar: `#${tracking.order_number}` + status badge
- **TIMELINE** (vertical stepper, map `tracking.timeline[]` — never hardcode steps):
  - Completed: circle `background: var(--primary)`, `<CheckCircle>` white. Connector `background: var(--primary)`.
  - Active: `background: var(--primary)`, pulsing `boxShadow: '0 0 0 6px var(--primary-glow)'`
  - Upcoming: `background: var(--neutral)`, `border: 2px solid var(--border-strong)`
  - `timeline[i].label` weight 600. `timeline[i].description` `color: var(--text-secondary)`. `timeline[i].timestamp` `color: var(--text-muted)` 0.8rem (only if `completed`)
- **Carrier card** (only if `tracking.tracking_number && tracking.carrier`): `.card`, truck icon `color: var(--primary)`, carrier name, tracking number monospace + copy icon, `estimated_delivery`. `.btn.btn-outline` "Track on Carrier Website" → `tracking.tracking_url` external
- Download Invoice `.btn.btn-ghost` (only if `isAuthenticated`)
- **Not found:** `<SearchX color="var(--text-muted)" />`, "Order not found", re-show form

---

### PAGE 12 — ReturnRequestPage (`/orders/:orderNumber/return`)

**File:** `src/features/storefront/pages/ReturnRequestPage.tsx`

**API:** `useQuery(['order', orderNumber], () => orderService.getOrder(orderNumber))`

- `.btn.btn-ghost` "← Back to Orders"
- H1 "Request a Return", `#{order.order_number}` `color: var(--text-muted)`

**Items list** (map `order.items[]`):
- Checkbox: `accentColor: var(--primary)`
- Thumb 64×64, `borderRadius: var(--radius-sm)`. Name + variants `color: var(--text-muted)`
- Quantity stepper (only when checked): `border: 1px solid var(--border-strong)`, `borderRadius: var(--radius-md)`. Min 1, max `item.quantity`
- Reason `<select className="input">` (only when checked): options are string values sent to API — "Wrong item received", "Damaged/defective", "Not as described", "Changed my mind", "Size/fit issue", "Other"

- Notes `<textarea className="input">` "Additional notes (optional)"
- `.btn.btn-primary.btn-lg` "Submit Return Request" full-width — disabled until ≥1 item selected with reason
- On success → toast + navigate `/account/orders`
- On error → inline alert `background: var(--error-light)`, `borderLeft: '4px solid var(--error)'`, `color: var(--error)`

---

### PAGE 13 — AccountPage + AccountDashboard (`/account`)

**File:** `src/features/storefront/pages/AccountPage.tsx`

**Sidebar** (`.card`, `width: var(--sidebar-width)`, sticky):
- Avatar 64×64 circle `background: var(--primary)`, `color: var(--text-on-primary)`, `borderRadius: var(--radius-full)`, `user.name[0]` initial
- `user.name` weight 700. `user.email` `color: var(--text-muted)` 0.85rem
- Divider `border-bottom: 1px solid var(--border)`
- Nav links: Dashboard, My Orders, Addresses, Wishlist, Settings — each `.btn.btn-ghost` with icon
- Active link: `background: var(--primary-light)`, `color: var(--primary)`, weight 600
- Logout `.btn.btn-ghost` `color: var(--error)`

**Dashboard home** (`/account` exact):
- Fetch stats:
  ```typescript
  useQuery(['orders-count'], () => orderService.getOrders({ page: 1, per_page: 1 })) // → meta.total
  useQuery(['wishlist-count'], wishlistService.getWishlist) // → data.length
  useQuery(['address-count'], addressService.getAddresses) // → data.length
  ```
- "Welcome back, {user.name.split(' ')[0]}!" H2
- "Member since {format(user.created_at, 'MMMM yyyy')}" `color: var(--text-muted)`
- **Stats grid** (3 `.card` centred):
  - Each: icon `color: var(--primary)` or status colour, number from API weight 800 `fontSize: '2rem'`, label `color: var(--text-muted)` — show `.skeleton-line` while loading
  - Package "Total Orders" → `/account/orders`
  - Heart "Wishlist Items" `color: var(--error)` → `/account/wishlist`
  - MapPin "Saved Addresses" `color: var(--success)` → `/account/addresses`
- **Quick links** (3 `.card` flex-row, hover `border-color: var(--primary)`): Shop Products, My Returns, Account Settings
- **Recent Orders** (last 3 from orders API `per_page=3`): same card as OrdersPage. "View All" `color: var(--primary)`. Empty: "No orders yet" + Shop Now

---

### PAGE 14 — AddressesPage (`/account/addresses`)

**File:** `src/features/storefront/pages/AddressesPage.tsx`

**API:** `useQuery(['addresses'], addressService.getAddresses)`

- H2 "My Addresses" + `.btn.btn-primary` "Add Address" → shows inline form

**Address grid** (auto-fill minmax 300px):
- Each `.card` (`padding: var(--space-xl)`, `position: relative`):
  - Default badge: `background: var(--primary)`, `color: var(--text-on-primary)`, `borderRadius: var(--radius-full)`, absolute top-right
  - Default card: `border: 2px solid var(--primary)`
  - `<MapPin color="var(--primary)">` + label weight 700
  - Full name weight 600. Address lines `color: var(--text-muted)`. Phone `color: var(--text-muted)`
  - Action row: `.btn.btn-ghost.btn-sm` Edit + Delete (`color: var(--error)`) + Set Default — only on non-default cards
- Edit → inline form or modal
- Delete → confirm modal → `addressService.deleteAddress(id)`, optimistic removal
- Set Default → `addressService.setDefault(id)`

**Add/Edit form** (`.card` below or modal):
- Fields: `.input` for all fields. Country `<select className="input">` from `GET /api/v1/settings/locations/countries`. State from `GET /api/v1/settings/locations/states/{country}`.
- Save `.btn.btn-primary` + Cancel `.btn.btn-ghost`

---

### PAGE 15 — SettingsPage (`/account/settings`)

**File:** `src/features/storefront/pages/SettingsPage.tsx`

Tab row: `.tab-btn` — Profile | Security | Notifications

**Profile tab:** `.input` fields for name, email, phone. Values from `user` Redux state. `.btn.btn-primary` "Save Changes" → `PUT /api/v1/auth/profile`. On success: `dispatch(setUser(...))` + toast.

**Security tab:** `.input` for current_password, new password, confirm. `.btn.btn-primary` "Change Password" → `PUT /api/v1/auth/password`. Passwords-don't-match error: `color: var(--error)`.

**Notifications tab:** Toggle list for order updates, promotions, etc. Toggle: checked `background: var(--primary)`. Save preferences (can be local or API-backed).

---

### PAGE 16 — LoginPage (`/login`)

**File:** `src/features/storefront/pages/LoginPage.tsx`

- Centred card, max-width 400px
- Site logo/name at top
- H2 "Welcome Back"
- `.input` for email + password (show/hide toggle `<Eye>/<EyeOff>`)
- `.btn.btn-primary.btn-lg` "Login" full-width → `authService.login(email, password)` → dispatch `loginSuccess` + navigate to `redirect` param or `/account`
- "Forgot password?" link `color: var(--primary)` → `/forgot-password`
- "Don't have an account?" + `.btn.btn-link` "Register" → `/register`
- Error: `background: var(--error-light)`, `borderLeft: '4px solid var(--error)'`, `color: var(--error)`, `borderRadius: var(--radius-md)`, `padding: var(--space-md)`

---

### PAGE 17 — RegisterPage (`/register`)

**File:** `src/features/storefront/pages/RegisterPage.tsx`

Same card layout as Login.
- Fields: Name, Email, Password, Confirm Password — all `.input`
- Password strength indicator: bar `background: var(--primary)` width proportional to strength
- `.btn.btn-primary.btn-lg` "Create Account" → `authService.register(...)`
- "Already have an account?" + link → `/login`

---

### PAGE 18 — ForgotPasswordPage (`/forgot-password`)

**File:** `src/features/storefront/pages/ForgotPasswordPage.tsx`

- Email `.input` + `.btn.btn-primary.btn-lg` "Send Reset Link" → `authService.forgotPassword(email)`
- On success: `<CheckCircle color="var(--success)" />` + "Check your email" message
- Back to Login `.btn.btn-ghost`

---

### PAGE 19 — CartRecovery (`/cart/recover`)

**File:** `src/features/storefront/pages/CartRecovery.tsx`

- On mount: extract `token` from URL, call `cartService.recoverCart(token)` → `dispatch(setCart(data))` → navigate `/cart` with toast "Your cart has been restored!"
- While loading: centred `<Loader2>` spinner `color: var(--primary)` + "Restoring your cart..."
- On error: `<AlertCircle color="var(--error)">` + "Could not restore cart." + `.btn.btn-primary` "Shop Now" → `/products`

---

### PAGE 20 — NotFoundPage (`/*`)

**File:** `src/features/storefront/pages/NotFoundPage.tsx`

- Centred, `padding: var(--space-4xl)`
- Big "404" `color: var(--primary)`, weight 900, `fontSize: '8rem'`
- H2 "Page Not Found" `color: var(--text-main)`
- Subtext `color: var(--text-muted)`
- `.btn.btn-primary` "Back to Home" → `/`

---

## PART 5 — NOTIFICATION SYSTEM (Email Workflows)

These are backend-triggered emails. The frontend must ensure the pages these emails link to are fully functional.

```
EMAIL 1: Order Confirmation
  Trigger: checkout.initiate succeeds (COD) or checkout.verify succeeds (Razorpay)
  Links to: /track?order={order_number}  ← OrderSuccessPage then TrackOrderPage
  Frontend requirement: OrderSuccessPage shows order.order_number correctly

EMAIL 2: Order Shipped
  Trigger: admin marks order as shipped
  Links to: /track?order={order_number}
  Frontend requirement: TrackOrderPage shows carrier info card when tracking_number present

EMAIL 3: Shipment Status Update
  Trigger: shipping webhook
  Links to: /track?order={order_number}
  Frontend requirement: TrackOrderPage renders tracking.timeline[] from API dynamically

EMAIL 4: Order Status Change
  Trigger: any admin status update
  Links to: /account/orders
  Frontend requirement: OrdersPage fetches real orders — NO mock data

EMAIL 5: Return Request Confirmation
  Trigger: POST /orders/{id}/returns succeeds
  Links to: /account/orders (filtered to show the order)
  Frontend requirement: ReturnRequestPage POSTs correctly, navigates on success

EMAIL 6: Return Approved
  Trigger: admin approves return
  Links to: /account/orders
  Frontend requirement: OrdersPage and OrderDetailPage show updated return status

EMAIL 7: Return Rejected
  Trigger: admin rejects return
  Links to: /account/orders
  Frontend requirement: Same as above

EMAIL 8: Return Status Update
  Trigger: return progresses (item received, refund initiated)
  Links to: /account/orders/{id}
  Frontend requirement: OrderDetailPage shows return request details section

EMAIL 9: Abandoned Cart Reminder
  Trigger: ProcessAbandonedCarts scheduled job
  Links to: /cart/recover?token={recovery_token}
  Frontend requirement: CartRecovery calls cartService.recoverCart(token) correctly

EMAIL 10: Payment Recovery
  Trigger: ProcessPaymentRecovery job
  Links to: /checkout
  Frontend requirement: CheckoutPage handles returning user with existing order context
```

---

## PART 6 — NEW SERVICES TO CREATE

These service methods do not exist yet. Create them before building the pages that need them.

```typescript
// src/services/wishlistService.ts
import api from './api';
export const wishlistService = {
  getWishlist: () => api.get('/wishlist'),
  addToWishlist: (productId: number) => api.post(`/wishlist/${productId}`),
  removeFromWishlist: (productId: number) => api.delete(`/wishlist/${productId}`),
};

// Add to src/services/orderService.ts
getOrderById: (id: string | number) => api.get(`/orders/${id}`),

// Add to src/services/storefrontService.ts
getProductReviews: (productId: number, params?: { page?: number }) =>
  api.get(`/products/${productId}/reviews`, { params }),
submitReview: (productId: number, data: { rating: number; title: string; body: string }) =>
  api.post(`/products/${productId}/reviews`, data),
```

---

## PART 7 — UNIVERSAL INTERACTION PATTERNS

Apply these consistently across every page. No exceptions.

### Loading States
- **Lists and grids:** always `.skeleton-card` shimmer — never a spinner
- **Button actions:** show `<Loader2 className="animate-spin" size={16} />` inside the button, disable it
- **Full page load:** centred `<Loader2 size={40} className="animate-spin" color="var(--primary)" />`

### Empty States (every list/grid must have one)
```
Container: flex-center, flex-direction column, padding var(--space-3xl)
Icon: 64px, color var(--text-muted)
Heading: color var(--text-main), weight 600
Subtext: color var(--text-muted), font-size 0.95rem
CTA: .btn.btn-primary (navigate to relevant page)
```

### Error/Alert Pattern
```
Inline error:
  background: var(--error-light)
  border-left: 4px solid var(--error)
  color: var(--error)
  border-radius: var(--radius-md)
  padding: var(--space-md)

Inline success:
  background: var(--success-light)
  border-left: 4px solid var(--success)
  color: var(--success)
```

### Toast Notifications (react-hot-toast)
```typescript
toast.success('Message') // green
toast.error('Message')   // red
// Custom styling matches theme via CSS class or style prop using var() references
```

### Modal Pattern
```
Backdrop: position fixed, inset 0, background rgba(0,0,0,0.5),
          z-index: var(--z-modal-backdrop), animation fadeIn 0.2s

Modal .card:
  position fixed, top 50%, left 50%, transform translate(-50%,-50%)
  z-index: var(--z-modal)
  max-width 480px, width 90vw
  max-height 80vh, overflow-y auto
```

### Input Focus (apply to every `<input>`, `<select>`, `<textarea>`)
```
className="input"
/* hover: border-color primary (handled by .input:hover in index.css) */
/* focus: border-color primary + box-shadow primary-glow (handled by .input:focus) */
```

### Confirm Delete/Cancel Modals
- Title: weight 700, `color: var(--text-main)`
- Body: `color: var(--text-secondary)`
- Actions: `.btn.btn-ghost` "Cancel" + `.btn.btn-danger` "Confirm" or `.btn.btn-primary` "Confirm"

### Pagination
```
Container: flex, gap var(--space-sm), justify-center, margin-top var(--space-2xl)
Active page button: background var(--primary), color var(--text-on-primary), border-radius var(--radius-sm)
Inactive page button: color var(--text-muted), .btn.btn-ghost
Hover: background var(--primary-light), color var(--primary)
Only render when meta.last_page > 1
```

### formatPrice() — Never Skip This
Every price value displayed in the UI must go through `formatPrice()` from `useGlobalization()`. Never display a raw number as a price. Currency symbol, position, and decimal places come from the API.

---

## PART 8 — THE ABSOLUTE RULES

1. **Zero hardcoded colours.** `var(--primary)` not `#d4af37`. `var(--error)` not `#ef4444`. The exception: `#fbbf24` for star gold only.

2. **Zero hardcoded spacing.** `var(--space-lg)` not `24px`. `var(--radius-md)` not `8px`.

3. **Zero hardcoded arrays.** Categories, products, orders, addresses, methods — everything maps from API responses. If an array is empty, show the empty state.

4. **Zero hardcoded prices or counts.** Every number comes from an API field, `meta.total`, or `.length` on a real array.

5. **Zero hardcoded brand names.** `site.name` from `useGlobalization()` — never the literal store name.

6. **All money through `formatPrice()`.** No raw `₹` or `$` prefixes. No raw `.toFixed(2)`.

7. **All dates through a formatter.** Use `new Date(str).toLocaleDateString()` or a date utility. No raw ISO strings displayed to users.

8. **Existing CSS classes are not optional.** If `.card`, `.btn`, `.input`, `.badge`, `.skeleton-card`, `.sf-nav-link`, `.product-grid`, `.section-header`, `.star-rating` etc. already handle the styling — use them. Do not inline-style what a class already defines.

9. **Protected routes guard correctly.** Any page under `/account/*` redirects to `/login?redirect={path}` if `!isAuthenticated`. Any `/checkout` page too.

10. **Every API call has three states handled:** loading (skeleton/spinner), success (render data), error (inline error message). `useQuery` error state is never silently ignored.
