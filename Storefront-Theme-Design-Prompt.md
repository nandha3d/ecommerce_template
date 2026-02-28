# Storefront UI Design Prompt — Theme-Variable System
## For Google Stitch / v0 / Figma AI / Any AI UI Tool

> **Prime directive:** Every colour, spacing, radius, shadow, and font decision must
> reference a CSS custom property from the list below. No hex values. No pixel values
> that exist as tokens. No hardcoded arrays. The admin can change a single theme preset
> and the entire storefront re-skins automatically.

---

## 1. How the Theme System Works

The admin picks a preset in Admin → Settings → Theme.
This calls `GET /api/v1/context` → `theme` object.
`ThemeContext.tsx` reads that response and writes CSS custom properties onto `:root`
using `root.style.setProperty('--primary', hex)` and also splits it into HSL channels
`--primary-h`, `--primary-s`, `--primary-l` so every tint/shade can be derived
without new variables.

**Your job:** every component uses only the variables below — never a raw colour.

---

## 2. Complete CSS Variable Reference

```
BRAND COLOURS (set dynamically by admin theme picker)
──────────────────────────────────────────────────────
var(--primary)           Main brand colour. Used for: CTAs, links, active states,
                         badges, prices, icons, focus rings, progress bars.

var(--primary-h)         HSL hue channel of primary   ← use for derived shades
var(--primary-s)         HSL saturation channel
var(--primary-l)         HSL lightness channel

var(--primary-light)     color-mix(primary, transparent 90%) — hover tints, pill bg
var(--primary-glow)      color-mix(primary, transparent 80%) — glow rings, focus shadows

var(--secondary)         Dark/rich complement. Used for: hero backgrounds,
                         footer background, dark card accents.

var(--accent)            Lightest tone. Used for: page backgrounds in light themes,
                         badge backgrounds, subtle section tints.

var(--neutral)           Mid-grey neutral. Used for: skeleton base, dividers,
                         disabled states.

BACKGROUNDS
──────────────────────────────────────────────────────
var(--bg-main)           Page base background
var(--bg-surface)        Card / panel / modal background
var(--bg-sidebar)        Sidebar background
var(--bg-header)         Header background (includes rgba blur in dark mode)
var(--bg-footer)         Footer dark background

TEXT
──────────────────────────────────────────────────────
var(--text-main)         Primary body text
var(--text-secondary)    Secondary / sub-labels
var(--text-muted)        Placeholders, captions, timestamps
var(--text-on-primary)   Text placed directly on a --primary background
var(--text-on-sidebar)   Text inside sidebar
var(--text-footer)       Footer body text
var(--text-footer-dim)   Footer copyright line

BORDERS
──────────────────────────────────────────────────────
var(--border)            Default border (subtle)
var(--border-strong)     Emphasized border (inputs, dividers)

GLASSMORPHISM
──────────────────────────────────────────────────────
var(--glass-bg)          Semi-transparent surface (header, drawers)
var(--glass-border)      1px glass edge
var(--glass-blur)        blur(12px) — apply as backdrop-filter

SHADOWS
──────────────────────────────────────────────────────
var(--shadow-sm)         Subtle lift (default cards)
var(--shadow-md)         Hover lift
var(--shadow-lg)         Dropdowns, drawers
var(--shadow-xl)         Modals
var(--shadow-2xl)        Hero elements

STATUS COLOURS (semantic — do NOT change per theme)
──────────────────────────────────────────────────────
var(--success)           Green — delivered, approved, in stock
var(--success-light)     Semi-transparent green bg
var(--error)             Red — cancelled, out of stock, failed
var(--error-light)       Semi-transparent red bg
var(--warning)           Amber — pending, low stock
var(--warning-light)     Semi-transparent amber bg
var(--info)              Blue — processing, shipping, info
var(--info-light)        Semi-transparent blue bg

STATUS BADGE PAIRS (use as background + color combos)
──────────────────────────────────────────────────────
var(--status-pending-bg)       + var(--status-pending-color)
var(--status-processing-bg)    + var(--status-processing-color)
var(--status-shipped-bg)       + var(--status-shipped-color)
var(--status-delivered-bg)     + var(--status-delivered-color)
var(--status-cancelled-bg)     + var(--status-cancelled-color)

SPACING (use exclusively — no raw px values)
──────────────────────────────────────────────────────
var(--space-xs)    4px
var(--space-sm)    8px
var(--space-md)    16px
var(--space-lg)    24px
var(--space-xl)    32px
var(--space-2xl)   48px
var(--space-3xl)   64px
var(--space-4xl)   96px

BORDER RADIUS
──────────────────────────────────────────────────────
var(--radius-sm)    6px   — buttons, tags, chips
var(--radius-md)    8px   — inputs, small cards
var(--radius-lg)    12px  — cards, panels
var(--radius-xl)    20px  — featured blocks, newsletter
var(--radius-full)  9999px — pills, avatars, toggles

LAYOUT DIMENSIONS
──────────────────────────────────────────────────────
var(--header-height)              64px — always leave this space at top
var(--sidebar-width)              260px — account sidebar
var(--sidebar-width-collapsed)    80px

Z-INDEX LAYERS
──────────────────────────────────────────────────────
var(--z-dropdown)          1000
var(--z-sticky)            1100
var(--z-modal-backdrop)    1300
var(--z-modal)             1400
var(--z-tooltip)           1600
var(--z-notification)      1700

ANIMATION
──────────────────────────────────────────────────────
var(--transition)    all 0.3s cubic-bezier(0.4, 0, 0.2, 1)
```

---

## 3. Existing Reusable Classes (Already in index.css — Do Not Reinvent)

```css
.card                  Surface card with border, shadow, radius-lg, transition
                       → hover: border becomes var(--primary), shadow lifts to md

.btn                   Base button — inline-flex, gap-sm, radius-sm, font-weight 600
.btn.btn-primary       Background: var(--primary), color: var(--text-on-primary)
.btn.btn-ghost         Transparent, color: var(--text-main)
.btn.btn-outline       Border: var(--border-strong), color: var(--text-main)
.btn.btn-danger        Background: var(--error)

.badge                 Small inline tag — padding xs sm, radius-sm, font-size 0.75rem
.badge.badge-error     background: var(--error-light), color: var(--error)
.badge.badge-info      background: var(--info-light), color: var(--info)
.badge.badge-success   background: var(--success-light), color: var(--success)
.badge.badge-warning   background: var(--warning-light), color: var(--warning)

.glass                 background: var(--glass-bg), backdrop-filter: var(--glass-blur),
                       border: 1px solid var(--glass-border)

.skeleton              Shimmer gradient animation using --border + --bg-main
.skeleton-card         Full card shimmer wrapper
.skeleton-line         Text line shimmer

.product-card          Extends .card — adds image zoom on hover via .product-image-wrap
.product-actions       Overlay div, hidden until .product-card:hover

.star-rating           Flex row of stars
.star-filled           color: #fbbf24  ← only hardcoded colour allowed (star gold)
.star-empty            color: var(--border-strong)

.trust-strip           Horizontal flex band for trust icons
.trust-item            Flex row: icon in var(--primary) + bold label
.trust-icon            color: var(--primary)

.newsletter-cta        Full-width section, background: var(--primary),
                       color: var(--text-on-primary)

.sf-footer             Footer section using var(--bg-footer), var(--text-footer)

.breadcrumbs           Navigation trail, links in var(--text-muted),
                       hover in var(--primary), current in var(--text-main)

.mobile-drawer         Fixed slide-in panel, background: var(--bg-surface), z: --z-modal
.mobile-drawer-overlay Backdrop, z: --z-modal-backdrop

.user-dropdown         Absolute dropdown, background: var(--bg-surface),
                       hover items: background --primary-light, color --primary

.spinner               40px spin animation, border-top: var(--primary)
.animate-spin          CSS spin keyframe

section-header         Flex row: left=title block, right=view-all link
section-subtitle       Muted subtitle below section h2
section-link           Link in var(--primary) with chevron-right
product-grid           CSS grid auto-fill minmax(260px, 1fr) gap-lg
product-scroll-row     Horizontal scroll flex of product cards
category-carousel      Horizontal scroll of category cards
category-card          Dark overlay card: image bg, name in white, count in muted
```

---

## 4. How to Derive Tints Without New Variables

```css
/* 10% opacity primary — hover backgrounds, selected pill bg */
background: hsla(var(--primary-h), var(--primary-s), var(--primary-l), 0.1);

/* 20% opacity primary — glow rings */
box-shadow: 0 0 0 3px hsla(var(--primary-h), var(--primary-s), var(--primary-l), 0.2);

/* Darker shade of primary — pressed state */
filter: brightness(0.85);

/* Lighter shade — disabled state */
opacity: 0.4;

/* Primary with lower saturation — secondary CTA */
color: hsl(var(--primary-h), calc(var(--primary-s) - 20%), var(--primary-l));
```

---

## 5. Screen-by-Screen Prompts

Each prompt below is self-contained. Paste directly into your AI design tool.

---

### SCREEN 1 — Global Layout Shell

```
Design the persistent shell that wraps all storefront pages.

STICKY HEADER (height: var(--header-height), z-index: var(--z-sticky)):
  Background: var(--glass-bg). backdrop-filter: var(--glass-blur).
  Border-bottom: 1px solid var(--glass-border).
  Transitions to solid var(--bg-header) on scroll (add .scrolled class).
  Left: site logo from site.logo API field (fallback: site.name text in
        var(--primary) bold). Linked to /.
  Centre nav (desktop only): Links to /products, /about, /contact, /faq.
        Each link: color var(--text-main), hover color var(--primary),
        transition: var(--transition).
  Right icons row:
    - Search icon → opens full-screen search overlay (z: var(--z-modal))
    - Heart icon → /account/wishlist
    - Cart icon → toggles CartDrawer (existing component).
          Badge: background var(--primary), color var(--text-on-primary),
          radius-full, shows Redux state.cart.items count.
    - User avatar (if authenticated): shows user.name initials in a circle,
          background: var(--primary), color: var(--text-on-primary).
          Clicking opens .user-dropdown with links: My Account, My Orders,
          Wishlist, Addresses, Settings, Logout (red, uses var(--error)).
    - If not authenticated: Login + Register links.
  Mobile: hide centre nav, show hamburger → opens .mobile-drawer.

SEARCH OVERLAY (z: var(--z-modal)):
  Full screen, background: rgba of var(--bg-main) at 95% opacity.
  Large centred input, border-bottom: 2px solid var(--primary).
  Results drop below: product cards in a 4-column grid using existing
  .product-card class. Skeleton shimmer (.skeleton-card) while fetching.
  Close button top-right: var(--text-muted), X icon.
  All data from GET /api/v1/search?q={query} → StorefrontProduct[].

FOOTER (background: var(--bg-footer)):
  Uses .sf-footer class. Four columns: Brand column (logo + tagline from
  site.name / site.tagline), Quick Links, Customer Service, Newsletter.
  All link colours: var(--text-footer), hover: var(--primary).
  Newsletter input: background var(--footer-input-bg), no border,
  border-radius var(--radius-md), button background var(--primary),
  color var(--text-on-primary).
  Copyright bar: var(--text-footer-dim), border-top: var(--footer-border).
  site.name comes from GET /api/v1/context → site object.
```

---

### SCREEN 2 — Home Page

```
Design the storefront home page. Every section renders from API data.
No text, number, or image is hardcoded.

HERO (min-height: 80vh, padding: var(--space-4xl) var(--space-2xl)):
  Background: linear-gradient(135deg, var(--secondary) 0%,
              hsl(var(--primary-h), 20%, 8%) 100%).
  Subtle radial glow: radial-gradient centred right, using
  hsla(var(--primary-h), var(--primary-s), var(--primary-l), 0.15).
  Left content (max-width 600px):
    Eyebrow: site.tagline in var(--primary), font-weight 800,
             letter-spacing 4px, text-transform uppercase.
    H1: "Welcome to {site.name}" — "Welcome to" in white,
        {site.name} in var(--primary). Font-size 4.5rem, weight 900,
        letter-spacing -2px, line-height 1.05.
    Sub: colour rgba(white, 0.7), font-size 1.2rem, max-width 500px.
    CTA row: btn btn-primary "Shop All Products" → /products.
             btn btn-ghost "Browse Categories" → /products.
             Both height 56px, font-size 1.05rem.
  Right: abstract glow orb div using var(--primary-glow) as radial background.
  Note: site.name and site.tagline from GET /api/v1/context → site.

TRUST STRIP: use existing .trust-strip and .trust-item classes exactly.
  4 items: Premium Quality | Fast Shipping | Secure Checkout | Easy Returns.
  Icons: var(--primary) via .trust-icon class.

CATEGORIES SECTION (background: var(--bg-surface)):
  Section header: H2 "Shop by Category", .section-subtitle "Browse our
  curated collections", .section-link "View All →" linked to /products.
  Use .category-carousel class for the horizontal scroll container.
  Each .category-card built from Category API shape:
    Background image: cat.image (full cover). If cat.image is null,
    show Folder icon in var(--text-muted) on var(--bg-main) background.
    Dark overlay: linear-gradient(to top, rgba(0,0,0,0.8) 0%, transparent 60%).
    .cat-name: cat.name in white bold, bottom of card.
    .cat-count: cat.products_count + " products", colour rgba(white, 0.7).
    Hover: border 1px solid var(--primary), scale(1.03), transition: var(--transition).
  Link: /products?category={cat.slug}.
  Skeleton: 6 shimmer cards while loading (use .skeleton-card class).
  Only render section if categories array non-empty.

FEATURED PRODUCTS (background: var(--bg-main)):
  Section header + .product-grid with ProductCard for each item.
  Source: GET /api/v1/products/featured → StorefrontProduct[].
  Skeleton: 4 .skeleton-card while loading. Hide section if empty.

BEST SELLERS (background: var(--bg-surface)):
  Use .product-scroll-row for horizontal scroll.
  Source: GET /api/v1/products/best-sellers.

NEW ARRIVALS (background: var(--bg-main)):
  Use .product-grid.
  Source: GET /api/v1/products/new-arrivals.

NEWSLETTER CTA: use existing .newsletter-cta class exactly.
  H2 "Stay in the Loop", subtitle. .nl-input-group input + Subscribe button.
  background: var(--primary), color: var(--text-on-primary) — all from class.
```

---

### SCREEN 3 — ProductCard Component

```
Design the ProductCard reusable component. This is used in grids,
scroll rows, search results, wishlists, and related products.
All data from StorefrontProduct API shape. Use existing .product-card class.

WRAPPER: .card.product-card, padding: 0, overflow: hidden.
  Hover → border: 1px solid var(--primary), shadow: var(--shadow-md).

IMAGE AREA (.product-image-wrap, height: 280px):
  Background: var(--bg-main). Image: product.images[0].url, object-fit cover.
  Fallback: Package icon, color var(--text-muted), centred.
  Image zoom on hover: handled by existing .product-image-wrap img:hover rule.

BADGES (top-left, position absolute, gap: var(--space-xs)):
  If product.sale_price < product.price: .badge.badge-error "SALE".
  If product.is_new: .badge.badge-info "NEW".
  If product.stock_quantity === 0: .badge.badge-error "Out of Stock".
  If product.stock_quantity > 0 && <= 5: .badge.badge-warning "Low Stock".

HOVER OVERLAY (.product-actions):
  Two round .btn.btn-primary buttons (44×44px, radius-full):
  Eye icon → Link to /products/{product.slug}.
  Cart icon → Quick add to cart (dispatch addToCart action).
  Show only if product has no variants. If has variants, Eye only.

CARD BODY (padding: var(--space-lg)):
  Brand: product.brand?.name in var(--primary), font-size 0.78rem,
         font-weight 600, text-transform uppercase. Omit if no brand.

  Name: product.name, font-weight 600, font-size 1.05rem, line-height 1.4,
        -webkit-line-clamp 2. Color: var(--text-main). Link to /products/{slug}.

  Rating row (only if product.average_rating > 0 AND product.reviews_count > 0):
    .star-rating class. Stars filled/empty based on Math.round(average_rating).
    .star-filled / .star-empty classes for colours.
    review count in var(--text-muted) font-size 0.75rem.

  Price row:
    Active price (sale_price if set, else price): font-size 1.3rem,
    font-weight 700, color: var(--primary). Use formatPrice() from
    GlobalizationContext (reads currency from GET /api/v1/context).
    If sale_price: show original price strikethrough, color: var(--text-muted),
    font-size 0.85rem.

  Stock micro-text (only if stock_quantity > 0 && <= 5):
    "Only {stock_quantity} left!" color: var(--warning), font-size 0.78rem.
```

---

### SCREEN 4 — Product Catalog (/products)

```
Two-column layout: 260px filter sidebar (sticky) + fluid product area.

SIDEBAR (background: var(--bg-surface), border-right: 1px solid var(--border),
         position sticky, top: var(--header-height), padding: var(--space-xl)):
  "Filters" H3 + "Clear All" link in var(--primary) (only when any filter active).

  Filter group pattern — each group:
    Label: font-weight 700, color: var(--text-main), margin-bottom var(--space-sm).
    Border-top: 1px solid var(--border), padding-top: var(--space-md).

  CATEGORIES group: render Category[] from GET /api/v1/products/categories.
    Each row: cat.name (var(--text-main)) + cat.products_count (var(--text-muted)).
    Active: background var(--primary-light), color var(--primary),
            border-left: 3px solid var(--primary).
    Children indented: padding-left var(--space-xl).

  BRANDS group: render Brand[] from GET /api/v1/products/brands.
    Checkbox style: custom checkbox uses var(--primary) when checked.
    Each: brand.name + brand.products_count in var(--text-muted).

  PRICE RANGE: Two inputs (min/max), border: 1px solid var(--border-strong),
    border-radius var(--radius-md), focus: border-color var(--primary),
    box-shadow: 0 0 0 3px var(--primary-glow).
    Dual-handle slider: track background var(--neutral), filled segment
    background var(--primary), handles background var(--primary).

  RATING: Five rows "4★ & above" etc. Active: color var(--primary).
    Stars use .star-filled class (colour #fbbf24).

  IN STOCK toggle: pill toggle, checked background var(--primary).

ACTIVE FILTER CHIPS (above grid):
  Each chip: background var(--primary-light), color var(--primary),
  border: 1px solid var(--primary), radius-full, padding xs sm.
  X button: hover color var(--error).

MAIN AREA:
  Top bar: "{meta.total} products" from API meta object on left.
  Sort dropdown on right: border var(--border-strong), focus var(--primary).
  Options come from SORT_OPTIONS array: newest | price_low | price_high |
  best_selling | top_rated | name_asc | name_desc — each maps to sort_by param.

  PRODUCT GRID: .product-grid class. ProductCard per item.
  LOADING: 12 .skeleton-card shimmer items.
  EMPTY STATE (data.length === 0): magnifying-glass icon in var(--text-muted),
    "No products found" in var(--text-main), "Try adjusting your filters"
    in var(--text-muted), "Clear All Filters" .btn.btn-outline.

  PAGINATION: only if meta.last_page > 1.
    Prev / page numbers / Next. Active page: background var(--primary),
    color var(--text-on-primary), radius-sm.
    Inactive: background transparent, color var(--text-muted).
    Hover: background var(--primary-light), color var(--primary).

MOBILE (<1024px): hide sidebar, show "Filters" button →
  .mobile-drawer with same filter groups.
```

---

### SCREEN 5 — Product Detail (/products/:slug)

```
Source: GET /api/v1/products/{slug} → StorefrontProduct (with variants[], images[]).
Two-column layout (55/45 split), gap: var(--space-2xl).

LEFT — IMAGE PANEL:
  Main image: object-fit cover, border-radius var(--radius-lg),
  background var(--bg-surface), border: 1px solid var(--border).
  If images empty: Package icon centred in var(--text-muted).
  Thumbnail strip: map product.images[]. Each thumb: 72×72px,
  object-fit cover, radius var(--radius-sm), border: 2px solid transparent.
  Active thumb: border-color var(--primary), box-shadow: 0 0 0 2px var(--primary-glow).

RIGHT — INFO PANEL (padding: var(--space-xl)):
  BREADCRUMB: .breadcrumbs class. Home / {category.name} / {product.name}.

  Brand: product.brand?.name, colour var(--primary), font-size 0.85rem,
  font-weight 600, uppercase. Omit if brand is null.

  H1: product.name, font-size 2rem, font-weight 900, color var(--text-main).

  RATING ROW (hide if reviews_count === 0):
    .star-rating, then "{average_rating} ({reviews_count} reviews)" as anchor
    scrolling to #reviews tab. Color var(--text-muted).

  PRICE BLOCK:
    If sale_price: sale price font-size 2rem, font-weight 800,
    color var(--primary). Original price strikethrough,
    color var(--text-muted), font-size 1rem.
    Savings badge: "Save {%}" using .badge.badge-success.
    Else: price only, font-size 2rem, font-weight 800, color var(--primary).
    All values via formatPrice() from GlobalizationContext.

  VARIANT SELECTOR (only if product.variants?.length > 0):
    Dynamically generate one selector group per unique attribute key
    found in product.variants[].attributes.
    Group label: font-weight 600, color var(--text-main).
    Value pills: border: 1px solid var(--border-strong), radius var(--radius-sm),
    padding: var(--space-xs) var(--space-md), color var(--text-main).
    Selected pill: background var(--primary), color var(--text-on-primary),
    border-color var(--primary).
    Unavailable combination: opacity 0.4, cursor not-allowed, text strikethrough.

  STOCK STATUS:
    If stock_quantity > 5: "In Stock" — .badge.badge-success.
    If 1–5: "Only {n} left!" — .badge.badge-warning.
    If 0: "Out of Stock" — .badge.badge-error.

  QUANTITY STEPPER:
    Border: 1px solid var(--border-strong), radius var(--radius-md).
    Minus/Plus buttons: color var(--text-main), hover color var(--primary).
    Counter: font-weight 600, min-width 40px, text-align centre.
    Max = selectedVariant.stock_quantity (or product.stock_quantity if no variants).

  ACTIONS ROW:
    "Add to Cart" .btn.btn-primary, flex 1.
      Disabled + opacity 0.5 if out of stock.
    "Add to Wishlist" .btn.btn-ghost beside it.
      Heart icon: filled var(--error) if wishlisted, outline if not.
      On click: POST /api/v1/wishlist/{product.id} or DELETE.

  TRUST STRIP: .trust-strip class, 3 items:
    Shield → "Secure Payment"
    Truck → "Fast Delivery"
    RefreshCw → "Easy Returns"

TABS (#description, #specifications, #reviews):
  Tab headers: border-bottom: 2px solid var(--border).
  Active tab underline: border-bottom: 2px solid var(--primary),
  color var(--primary), font-weight 600.
  Inactive: color var(--text-muted).

  DESCRIPTION tab: render product.description as HTML.
    Typography: color var(--text-secondary), line-height 1.8.

  SPECIFICATIONS tab: only if variants exist.
    Table with border: 1px solid var(--border), alternating rows
    background var(--neutral) at 30% opacity.
    Header row: background var(--primary-light), color var(--text-main).

  REVIEWS tab: see Screen 5b.

RELATED PRODUCTS:
  H2 "You may also like". .product-scroll-row with ProductCard.
  Source: GET /api/v1/products/{product.id}/related.
  Hide section entirely if array is empty.
```

---

### SCREEN 5b — Reviews Tab

```
Inside Product Detail #reviews tab.
Source: GET /api/v1/products/{id}/reviews?page={n} (new endpoint).
Aggregate: product.average_rating, product.reviews_count from main product API.

SUMMARY (show only if reviews_count > 0):
  Large number: product.average_rating (1dp), font-size 3rem,
  font-weight 900, color var(--primary).
  .star-rating display.
  "Based on {reviews_count} reviews" — var(--text-muted).
  Rating breakdown bar chart (5★ down to 1★):
    Label + filled bar (background var(--primary), height 6px,
    radius-full) + count. Bar width = (count / reviews_count) × 100%.

WRITE A REVIEW (only if isAuthenticated):
  Collapsible form. Star picker: 5 clickable stars,
  hover/selected colour #fbbf24 (.star-filled colour).
  Inputs: border 1px solid var(--border-strong), radius var(--radius-md),
  focus: border-color var(--primary), box-shadow var(--primary-glow).
  Submit: .btn.btn-primary. Disabled until rating > 0 and body filled.
  On success: toast, optimistic update of list.

REVIEWS LIST:
  Each review card (border-bottom: 1px solid var(--border), padding var(--space-lg)):
    Avatar circle: background var(--primary-light), color var(--primary),
    initials from reviewer name. Radius-full, 40×40px.
    Name: font-weight 600, color var(--text-main).
    Date: var(--text-muted), font-size 0.8rem.
    Stars: .star-rating.
    Review title: font-weight 700.
    Body: color var(--text-secondary).
  Pagination: same style as catalog screen.

EMPTY STATE (reviews_count === 0):
  If authenticated: "Be the first to review!" — show write form directly.
  If not authenticated: "Login to write a review" → .btn.btn-outline → /login.
```

---

### SCREEN 6 — Cart (/cart)

```
Source: Redux state.cart.items[] — no API call for items list itself.
Coupon: POST /api/v1/cart/coupon, DELETE /api/v1/cart/coupon.

EMPTY STATE (items.length === 0):
  ShoppingBag icon, color var(--text-muted), size 80px.
  H2, subtitle in var(--text-muted).
  .btn.btn-primary "Browse Products" → /products.

TWO-COLUMN (grid 60/40, gap var(--space-2xl)):

ITEMS COLUMN:
  Back button: .btn.btn-ghost with ArrowLeft icon.
  H1 "Shopping Cart ({items.length})".
  Per item (.card, display flex, gap var(--space-xl)):
    Thumbnail: 100×100px, radius var(--radius-md), object-fit cover,
    background var(--bg-main). Package icon fallback.
    Info: product name font-weight 600, then map item.attributes
    key-value pairs in var(--text-muted) font-size 0.85rem.
    Price: var(--primary) font-weight 700.
    Quantity stepper: border var(--border-strong), radius var(--radius-md).
    Line total: font-weight 700, text-align right.
    Remove button: Trash2 icon, hover color var(--error).

ORDER SUMMARY SIDEBAR (.card, position sticky, top: calc(var(--header-height) + var(--space-xl))):
  H3 "Order Summary".

  COUPON ROW:
    Input: border var(--border-strong), radius var(--radius-md),
    focus: border-color var(--primary).
    "Apply" .btn.btn-outline. On success: show discount line in var(--success)
    with CheckCircle icon + "Remove" link in var(--error).
    On error: inline error below input, colour var(--error).

  Summary lines (each: flex justify-between):
    Subtotal: computed from items.
    Shipping: "Calculated at checkout" in var(--text-muted) italic.
    Discount (only if coupon applied): colour var(--success), negative value.
    Tax: "Calculated at checkout" in var(--text-muted) italic.
    Divider: border-top var(--border).
    TOTAL: font-weight 800, font-size 1.3rem.

  "Proceed to Checkout" → /checkout: .btn.btn-primary full width, height 56px.

  Trust micro-strip: Lock icon + "Secure Checkout" text,
  colour var(--text-muted), font-size 0.8rem, centred.
```

---

### SCREEN 7 — Checkout (/checkout)

```
Source: GET /api/v1/addresses, GET /api/v1/checkout/shipping-rates/{id},
        GET /api/v1/payment/methods,
        POST /api/v1/checkout/initiate → POST /api/v1/checkout/verify.

HEADER: "Secure Checkout", Lock icon, SSL badge. No main nav.

STEP PROGRESS BAR:
  Three nodes: Address | Shipping | Payment.
  Connecting lines. Completed: background var(--primary), checkmark.
  Active: background var(--primary), white text, box-shadow var(--primary-glow).
  Upcoming: background var(--neutral), color var(--text-muted).

TWO-COLUMN (65/35 gap var(--space-2xl)):

STEP CONTENT (left):

  STEP 1 — Address:
    "Delivery Address" H2.
    Address cards from Address[] API: border var(--border), radius var(--radius-lg).
    Selected: border-color var(--primary), background var(--primary-light).
    Radio circle: border var(--border-strong); checked: background var(--primary).
    Fields per card: full name, phone, address lines, city, state, pincode, country.
    "Add New Address" button: .btn.btn-ghost, Plus icon.
    Expandable form: same input styles as catalog (focus border-color var(--primary)).
    Countries/states from GET /api/v1/settings/locations.

  STEP 2 — Shipping:
    "Shipping Method" H2.
    Rate cards from GET /api/v1/checkout/shipping-rates/{selectedAddressId}.
    Each card: carrier name, service name, estimated_days + "days",
    rate price via formatPrice(). Selectable — same selected style as address card.
    Loading: 3 shimmer skeleton lines.
    Empty: "No shipping methods available for this address" in var(--text-muted).

  STEP 3 — Payment:
    "Payment Method" H2.
    Two option cards (or however many GET /api/v1/payment/methods returns):
      "Pay Online (Razorpay)": card icon set (Visa, MC, UPI), Razorpay logo.
      "Cash on Delivery": Banknote icon, "Pay when your order arrives".
    Selected card: border var(--primary), background var(--primary-light).
    Order notes: <textarea> label "Special instructions (optional)",
    border var(--border-strong), focus var(--primary).
    "Place Order" .btn.btn-primary, full width, height 56px.
    Loading state: Loader2 spin animation, "Processing..." text.
    Error: inline alert background var(--error-light), color var(--error),
    border-left 4px solid var(--error).

IDLE WARNING MODAL (z: var(--z-modal)):
  Backdrop: var(--z-modal-backdrop), rgba black 50%.
  .card centred: Clock icon in var(--warning), countdown timer,
  "Continue Shopping" .btn.btn-ghost, "Stay Here" .btn.btn-primary.

ORDER SUMMARY SIDEBAR (sticky, read-only):
  Same layout as cart summary but no coupon input.
  Products list: thumbnail + name + qty × price per item.
  All totals shown including shipping (once carrier selected) and tax.
```

---

### SCREEN 8 — My Orders (/account/orders)

```
ACCOUNT LAYOUT SHELL (used by all /account/* pages):
  Two columns: var(--sidebar-width) sidebar + fluid main.
  Sidebar (.card, position sticky, top: var(--header-height)):
    User avatar: 64×64px circle, background var(--primary),
    color var(--text-on-primary), font-size 1.5rem.
    user.name bold, user.email in var(--text-muted) small.
    Divider: border-bottom var(--border).
    Nav links: .btn.btn-ghost each, icon + label.
    Active link: background var(--primary-light), color var(--primary),
    font-weight 600. Transition: var(--transition).
    Logout: color var(--error).

MAIN CONTENT:
  H1 "My Orders", subtitle var(--text-muted).
  Source: GET /api/v1/orders?status={filter}&page={page}.

  FILTER TABS (pill row):
    All | Processing | Shipped | Delivered | Cancelled.
    Active: background var(--primary), color var(--text-on-primary),
    radius-full. Inactive: .btn.btn-ghost.

  ORDER CARDS (per Order in data[]):
    .card flex justify-between align-center.
    Left: order_number in bold (#monospace), created_at formatted,
    items_count + "item(s)". Thumbnail strip: up to 3 images,
    40×40px, radius var(--radius-sm), object-fit cover.
    Right: status badge using matching --status-{status}-bg +
    --status-{status}-color pair. Total via formatPrice().
    "Track Order" .btn.btn-ghost (small). "View Details" .btn.btn-outline (small).
    Entire card clickable → /account/orders/{order.id}.
    Hover: border var(--primary), shadow var(--shadow-md).

  LOADING: 3 full-width .skeleton-card shimmer rows.

  EMPTY STATE (data.length === 0):
    Package icon var(--text-muted). "No orders yet." "You haven't placed
    any orders yet." "Shop Now" .btn.btn-primary → /products.

  PAGINATION: same style as catalog.
```

---

### SCREEN 9 — Order Detail (/account/orders/:id)

```
Source: GET /api/v1/orders/{id} → full Order object.

BACK LINK: .btn.btn-ghost, ArrowLeft icon, "Back to Orders".

HEADER ROW:
  Order number H1 (#monospace, var(--text-main)).
  Created_at date in var(--text-muted).
  Status badge: var(--status-{status}-bg) + var(--status-{status}-color).
  "Download Invoice" .btn.btn-ghost (Download icon)
    → GET /api/v1/orders/{id}/invoice (blob download).

ORDER TIMELINE (horizontal stepper):
  Steps: Placed → Confirmed → Processing → Shipped → Delivered.
  Map from order.status to determine how many are filled.
  Completed nodes: background var(--primary), CheckCircle icon white.
  Current node: background var(--primary), pulsing ring using var(--primary-glow) animation.
  Upcoming nodes: background var(--neutral), color var(--text-muted).
  Connecting lines: filled portion background var(--primary),
  unfilled portion background var(--neutral).
  If status === 'cancelled': all nodes red using var(--error), XCircle icon.

ITEMS TABLE:
  Header row: background var(--bg-surface), color var(--text-muted),
  font-size 0.8rem, uppercase. Columns: Product | Qty | Unit Price | Total.
  Per item: 60×60px thumbnail (radius var(--radius-sm), object-fit cover,
  background var(--bg-main)), product name + variant attributes
  in var(--text-muted) small. All prices via formatPrice().
  Row border-bottom: var(--border). Alternating bg: var(--neutral) at 20% opacity.
  Totals block below table: Subtotal, Shipping, Discount (if > 0),
  Tax, bold Total — same layout as cart sidebar.

INFO GRID (two columns):
  Left card: "Shipping Address" — all address fields. "Billing Address"
  below if different from shipping, else "Same as shipping address".
  Right card: "Payment Information" — method name, status.
  Both .card, var(--bg-surface), border var(--border).

ACTION BUTTONS:
  "Request Return" .btn.btn-outline (only if order.status === 'delivered')
    → /orders/{order.order_number}/return.
  "Cancel Order" .btn.btn-danger (only if status === 'pending' or 'confirmed')
    → shows confirmation modal before API call.
  Modal: .card centred, z: var(--z-modal). Background: var(--z-modal-backdrop).
  "Confirm Cancel" .btn.btn-danger, "Keep Order" .btn.btn-ghost.

NOTES (only if order.notes non-empty):
  Border-left: 4px solid var(--primary), background var(--primary-light),
  radius var(--radius-md), padding var(--space-md). order.notes text.
```

---

### SCREEN 10 — Wishlist (/account/wishlist)

```
Source: GET /api/v1/wishlist → WishlistItem[]{id, product: StorefrontProduct, added_at}.
Inside account layout shell.

HEADER: "My Wishlist ({wishlistItems.length})" H1.
Share icon .btn.btn-ghost (Link icon) top-right — copies wishlist URL.

PRODUCT GRID (3 columns, gap var(--space-lg)):
  Each .card per WishlistItem (padding 0, overflow hidden):

    Image: product.images[0].url, height 220px, object-fit cover.
    If stock_quantity === 0: semi-transparent overlay rgba(black 60%),
    centred "Out of Stock" badge.badge-error.
    Remove button (Trash2 icon): position absolute top-right,
    background rgba(black 50%), color var(--error).
    Hover: color white background var(--error). Transition var(--transition).
    On click → DELETE /api/v1/wishlist/{item.product.id},
    optimistic removal from list.

    Card body (padding var(--space-lg)):
      Brand: var(--primary), small uppercase.
      Name: font-weight 700, -webkit-line-clamp 2.
      Price: var(--primary) font-weight 700 via formatPrice().
      Added date: var(--text-muted), font-size 0.75rem.
      "Add to Cart" .btn.btn-primary full width.
        Disabled (opacity 0.5, cursor not-allowed) if stock_quantity === 0.
        On click → POST /api/v1/cart/items {product_id, quantity: 1}.
        Success → toast, update cart badge.

LOADING: 6 .skeleton-card shimmer.
EMPTY STATE: Heart icon var(--text-muted) 64px. "Your wishlist is empty."
"Save items you love for later." "Browse Products" .btn.btn-primary → /products.
```

---

### SCREEN 11 — Track Order (/track)

```
Source: GET /api/v1/track/{orderNumber}.
Public page — both guest and authenticated.

SEARCH BAR (centred, max-width 600px, margin: var(--space-3xl) auto):
  H1 "Track Your Order".
  Input: border var(--border-strong), radius var(--radius-md) left side,
  focus: border-color var(--primary), box-shadow var(--primary-glow).
  "Track" .btn.btn-primary (right side, attached to input).
  Pre-fill from ?order= URL param or, if authenticated,
  user's most recent order.order_number.

ORDER INFO BAR (after successful fetch):
  Order number monospace + status badge using --status-{status} pair.
  Date in var(--text-muted).

TRACKING TIMELINE (vertical stepper):
  Render timeline[] array from API — number of steps comes from the API,
  never hardcoded.
  Each timeline[i]:
    Circle (24×24): if completed: background var(--primary), CheckCircle icon white.
    If current active step: background var(--primary), pulsing ring animation
    using var(--primary-glow).
    If upcoming: background var(--neutral), border 2px solid var(--border-strong).
    Vertical connector line: background var(--primary) if step is done,
    else var(--neutral).
    timeline[i].label: font-weight 600, color var(--text-main).
    timeline[i].description: color var(--text-secondary), font-size 0.9rem.
    timeline[i].timestamp (only if completed): var(--text-muted), font-size 0.8rem.

CARRIER INFO CARD (only if tracking_number and carrier are present in response):
  .card, background var(--bg-surface).
  Truck icon in var(--primary). carrier name bold. tracking_number
  in monospace + Copy icon (click → clipboard, show "Copied!" toast).
  estimated_delivery date formatted.
  "Track on Carrier Website" .btn.btn-outline, ExternalLink icon → tracking_url.

INVOICE DOWNLOAD (only if isAuthenticated):
  Download icon .btn.btn-ghost "Download Invoice".

NOT FOUND (API 404):
  SearchX icon var(--text-muted). "Order not found."
  "Check your order number and try again." Re-show search form.
```

---

### SCREEN 12 — Return Request (/orders/:orderNumber/return)

```
Source: GET /api/v1/orders/number/{orderNumber} → Order with items[].
POST /api/v1/orders/{id}/returns → {items:[{order_item_id, quantity, reason}], notes}.

HEADER: ArrowLeft .btn.btn-ghost "Back to Orders".
H1 "Request a Return".
Subtext: "Order #{order.order_number} · {created_at formatted}" var(--text-muted).

ITEMS SELECTION LIST:
  For each order.items[] — one row per item:
    Checkbox: custom, checked background var(--primary).
    Thumbnail: 64×64px, radius var(--radius-sm), object-fit cover.
    Product name + variant info in var(--text-muted).
    Quantity stepper (only when item checked):
      border var(--border-strong), radius var(--radius-md).
      Min 1, max item.quantity.
    Reason dropdown (only when item checked):
      Options (static, not from API — these are the reason strings sent):
      Wrong item received | Damaged/defective | Not as described |
      Changed my mind | Size/fit issue | Other.
      Border var(--border-strong), focus border-color var(--primary).

NOTES TEXTAREA: full width, border var(--border-strong), radius var(--radius-md),
focus border-color var(--primary), box-shadow var(--primary-glow).
Label "Additional notes (optional)" var(--text-secondary).

SUBMIT BUTTON: .btn.btn-primary full width.
Disabled (opacity 0.5) until at least one item is selected with a reason chosen.
Loading state: Loader2 spin, "Submitting..." text.
On success → toast "Return request submitted" + navigate /account/orders.
On error → inline error alert: background var(--error-light),
border-left 4px solid var(--error), color var(--error).
```

---

### SCREEN 13 — Account Dashboard (/account)

```
Source: GET /api/v1/auth/me → {name, email, phone, created_at}.
        GET /api/v1/orders?page=1&per_page=1 → meta.total for order count.
        GET /api/v1/wishlist → [].length for wishlist count.
        GET /api/v1/addresses → [].length for address count.
Inside account layout shell.

WELCOME SECTION:
  H2 "Welcome back, {user.name.split(' ')[0]}!" — first name from API.
  "Member since {format(user.created_at, 'MMMM yyyy')}" var(--text-muted).

STATS GRID (3 cards, grid auto-fit minmax(180px, 1fr)):
  All numbers from API — never show 0 until API resolves.
  Loading state: each stat card shows skeleton shimmer in number area.

  Total Orders (.card text-center):
    Package icon, color var(--primary).
    Number: meta.total from orders API. Font-size 2rem, font-weight 800.
    Label: "Total Orders" var(--text-muted).
    Clickable → /account/orders.

  Wishlist Items (.card text-center):
    Heart icon, color var(--error).
    Number: wishlist array length.
    Clickable → /account/wishlist.

  Saved Addresses (.card text-center):
    MapPin icon, color var(--success).
    Number: addresses array length.
    Clickable → /account/addresses.

QUICK LINKS ROW (3 cards):
  "Shop Products" → /products (ShoppingBag icon, var(--primary)).
  "My Returns" → /account/orders (RefreshCw icon, var(--warning)).
  "Account Settings" → /account/settings (Settings icon, var(--text-muted)).
  Each .card flex-row gap, hover border-color var(--primary).

RECENT ORDERS (last 3 only, from GET /api/v1/orders?page=1&per_page=3):
  H3 "Recent Orders". "View All" link → /account/orders, colour var(--primary).
  Same order card style as full orders page but compact.
  EMPTY: "You haven't placed any orders yet." Shop Now .btn.btn-ghost.
```

---

## 6. Component Interaction Patterns

```
TOAST NOTIFICATIONS (react-hot-toast):
  Success: background var(--success), color white.
  Error: background var(--error), color white.
  Info: background var(--info), color white.

MODAL PATTERN:
  Backdrop: position fixed, inset 0, background rgba(0,0,0,0.5),
  z: var(--z-modal-backdrop), animation fadeIn 0.2s.
  Modal .card: position fixed, centred (top 50%, left 50%, transform translate(-50%,-50%)),
  z: var(--z-modal), max-width 480px, width 90vw.

INPUT FOCUS PATTERN (apply to ALL inputs throughout):
  border: 1px solid var(--border-strong)
  border-radius: var(--radius-md)
  On focus:
    border-color: var(--primary)
    box-shadow: 0 0 0 3px hsla(var(--primary-h), var(--primary-s), var(--primary-l), 0.2)
    outline: none

HOVER CARD PATTERN (apply to all .card children that are clickable):
  On hover:
    border-color: var(--primary)
    box-shadow: var(--shadow-md)
    transition: var(--transition)

LOADING SKELETON PATTERN:
  Use .skeleton class on any shimmer element.
  Use .skeleton-card wrapper for product card skeletons.
  Never show a loading spinner where a skeleton can be used instead.

EMPTY STATE PATTERN (consistent across all screens):
  Centred flex column, padding var(--space-3xl).
  Icon: 64px, color var(--text-muted).
  H3: color var(--text-main).
  Subtitle: color var(--text-muted).
  CTA: .btn.btn-primary or .btn.btn-outline.
```

---

## 7. The One Rule That Overrides Everything

> If you are about to type a hex colour, a raw pixel value that exists as a spacing
> token, or hardcode any piece of text or number that could come from an API —
> **stop and use the variable or API field instead.**
>
> The admin changes `--primary` in Settings → the entire storefront updates.
> No component should need touching.
