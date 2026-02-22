# E-COMMERCE PLATFORM - ULTRA DETAILED IMPLEMENTATION PROMPT
## Complete AI Agent Instructions with Zero Assumptions

---

## 🎯 MISSION STATEMENT

Build a production-ready, full-stack e-commerce platform with React 19, TypeScript, and Tailwind CSS. This document provides pixel-perfect specifications for every page, component, menu, layout, and file structure.

**CRITICAL RULES:**
- ✅ Implement FRONTEND ONLY (backend APIs assumed ready)
- ✅ Follow specifications EXACTLY as written
- ✅ Create all files in specified structure
- ✅ Include all menus, layouts, and interactions
- ✅ Make it production-ready (no placeholders)
- ❌ DO NOT implement backend/database
- ❌ DO NOT skip any specified feature
- ❌ DO NOT deviate from file structure

---

# 📁 COMPLETE FILE STRUCTURE

```
ecommerce-platform/
│
├── public/
│   ├── index.html
│   ├── favicon.ico
│   ├── logo.svg
│   ├── manifest.json
│   └── assets/
│       ├── images/
│       ├── icons/
│       └── fonts/
│
├── src/
│   ├── main.tsx                          # Application entry
│   ├── App.tsx                           # Root component
│   ├── vite-env.d.ts
│   │
│   ├── config/
│   │   ├── constants.ts                  # App constants
│   │   ├── api.config.ts                 # API endpoints
│   │   ├── theme.config.ts               # Theme configurations
│   │   └── routes.config.ts              # Route definitions
│   │
│   ├── types/
│   │   ├── index.ts                      # Export all types
│   │   ├── product.types.ts
│   │   ├── user.types.ts
│   │   ├── order.types.ts
│   │   ├── cart.types.ts
│   │   ├── payment.types.ts
│   │   ├── shipping.types.ts
│   │   ├── review.types.ts
│   │   └── common.types.ts
│   │
│   ├── store/
│   │   ├── index.ts                      # Store configuration
│   │   ├── hooks.ts                      # Typed Redux hooks
│   │   ├── slices/
│   │   │   ├── authSlice.ts
│   │   │   ├── cartSlice.ts
│   │   │   ├── productsSlice.ts
│   │   │   ├── ordersSlice.ts
│   │   │   ├── wishlistSlice.ts
│   │   │   ├── compareSlice.ts
│   │   │   ├── checkoutSlice.ts
│   │   │   ├── themeSlice.ts
│   │   │   └── uiSlice.ts
│   │   └── middleware/
│   │       ├── logger.ts
│   │       └── errorHandler.ts
│   │
│   ├── api/
│   │   ├── client.ts                     # Axios instance
│   │   ├── endpoints.ts                  # API endpoints
│   │   ├── services/
│   │   │   ├── auth.service.ts
│   │   │   ├── products.service.ts
│   │   │   ├── cart.service.ts
│   │   │   ├── orders.service.ts
│   │   │   ├── payment.service.ts
│   │   │   ├── shipping.service.ts
│   │   │   ├── reviews.service.ts
│   │   │   ├── wishlist.service.ts
│   │   │   └── user.service.ts
│   │   └── interceptors/
│   │       ├── auth.interceptor.ts
│   │       └── error.interceptor.ts
│   │
│   ├── components/
│   │   ├── common/
│   │   │   ├── Button/
│   │   │   │   ├── Button.tsx
│   │   │   │   ├── Button.types.ts
│   │   │   │   └── Button.test.tsx
│   │   │   ├── Input/
│   │   │   ├── Select/
│   │   │   ├── Checkbox/
│   │   │   ├── Radio/
│   │   │   ├── Modal/
│   │   │   ├── Dropdown/
│   │   │   ├── Tooltip/
│   │   │   ├── Badge/
│   │   │   ├── Card/
│   │   │   ├── Spinner/
│   │   │   ├── Alert/
│   │   │   ├── Toast/
│   │   │   ├── Pagination/
│   │   │   ├── Breadcrumb/
│   │   │   ├── Tabs/
│   │   │   ├── Accordion/
│   │   │   └── Avatar/
│   │   │
│   │   ├── layout/
│   │   │   ├── Header/
│   │   │   │   ├── Header.tsx
│   │   │   │   ├── TopBar.tsx
│   │   │   │   ├── MainNav.tsx
│   │   │   │   ├── MegaMenu.tsx
│   │   │   │   ├── SearchBar.tsx
│   │   │   │   ├── CartIcon.tsx
│   │   │   │   ├── UserMenu.tsx
│   │   │   │   └── MobileMenu.tsx
│   │   │   ├── Footer/
│   │   │   │   ├── Footer.tsx
│   │   │   │   ├── FooterLinks.tsx
│   │   │   │   ├── Newsletter.tsx
│   │   │   │   └── SocialLinks.tsx
│   │   │   ├── Sidebar/
│   │   │   └── Container/
│   │   │
│   │   ├── product/
│   │   │   ├── ProductCard/
│   │   │   │   ├── ProductCard.tsx
│   │   │   │   ├── ProductCardGrid.tsx
│   │   │   │   ├── ProductCardList.tsx
│   │   │   │   └── QuickView.tsx
│   │   │   ├── ProductGallery/
│   │   │   │   ├── ProductGallery.tsx
│   │   │   │   ├── ImageZoom.tsx
│   │   │   │   └── VideoPlayer.tsx
│   │   │   ├── ProductInfo/
│   │   │   ├── ProductVariants/
│   │   │   ├── ProductAddons/
│   │   │   ├── ProductBundles/
│   │   │   ├── ProductReviews/
│   │   │   ├── ProductFilters/
│   │   │   ├── ProductSort/
│   │   │   └── RelatedProducts/
│   │   │
│   │   ├── cart/
│   │   │   ├── CartItem/
│   │   │   ├── CartSummary/
│   │   │   ├── CartDrawer/
│   │   │   ├── CouponInput/
│   │   │   └── CartUpsells/
│   │   │
│   │   ├── checkout/
│   │   │   ├── CheckoutSteps/
│   │   │   ├── ShippingForm/
│   │   │   ├── BillingForm/
│   │   │   ├── PaymentForm/
│   │   │   ├── OrderReview/
│   │   │   └── AddressAutocomplete/
│   │   │
│   │   ├── user/
│   │   │   ├── LoginForm/
│   │   │   ├── RegisterForm/
│   │   │   ├── ProfileForm/
│   │   │   ├── AddressForm/
│   │   │   ├── PasswordChange/
│   │   │   └── OrderCard/
│   │   │
│   │   └── admin/
│   │       ├── Dashboard/
│   │       ├── ProductManager/
│   │       ├── OrderManager/
│   │       ├── CustomerManager/
│   │       ├── Analytics/
│   │       └── Settings/
│   │
│   ├── pages/
│   │   ├── Home/
│   │   │   ├── HomePage.tsx
│   │   │   ├── HeroSection.tsx
│   │   │   ├── FeaturedCategories.tsx
│   │   │   ├── FeaturedProducts.tsx
│   │   │   ├── BenefitsBar.tsx
│   │   │   ├── Testimonials.tsx
│   │   │   └── layouts/
│   │   │       ├── Layout1.tsx          # Full-width hero
│   │   │       ├── Layout2.tsx          # Split hero
│   │   │       ├── Layout3.tsx          # Minimal hero
│   │   │       ├── Layout4.tsx          # Carousel hero
│   │   │       └── Layout5.tsx          # Video hero
│   │   │
│   │   ├── Products/
│   │   │   ├── ProductListPage.tsx
│   │   │   ├── ProductDetailPage.tsx
│   │   │   ├── CategoryPage.tsx
│   │   │   ├── BrandPage.tsx
│   │   │   ├── SearchResultsPage.tsx
│   │   │   └── ComparisonPage.tsx
│   │   │
│   │   ├── Cart/
│   │   │   ├── CartPage.tsx
│   │   │   └── AbandonedCartPage.tsx
│   │   │
│   │   ├── Checkout/
│   │   │   ├── CheckoutPage.tsx
│   │   │   ├── PaymentPage.tsx
│   │   │   ├── OrderConfirmationPage.tsx
│   │   │   └── OrderTrackingPage.tsx
│   │   │
│   │   ├── Account/
│   │   │   ├── DashboardPage.tsx
│   │   │   ├── OrderHistoryPage.tsx
│   │   │   ├── OrderDetailPage.tsx
│   │   │   ├── AddressBookPage.tsx
│   │   │   ├── WishlistPage.tsx
│   │   │   ├── ProfilePage.tsx
│   │   │   ├── SecurityPage.tsx
│   │   │   └── NotificationsPage.tsx
│   │   │
│   │   ├── Auth/
│   │   │   ├── LoginPage.tsx
│   │   │   ├── RegisterPage.tsx
│   │   │   ├── ForgotPasswordPage.tsx
│   │   │   └── ResetPasswordPage.tsx
│   │   │
│   │   ├── Static/
│   │   │   ├── AboutPage.tsx
│   │   │   ├── ContactPage.tsx
│   │   │   ├── FAQPage.tsx
│   │   │   ├── TermsPage.tsx
│   │   │   ├── PrivacyPage.tsx
│   │   │   └── ShippingInfoPage.tsx
│   │   │
│   │   └── Admin/
│   │       ├── AdminDashboard.tsx
│   │       ├── ProductsManagement.tsx
│   │       ├── OrdersManagement.tsx
│   │       ├── CustomersManagement.tsx
│   │       ├── InventoryManagement.tsx
│   │       ├── CouponsManagement.tsx
│   │       ├── ReviewsManagement.tsx
│   │       ├── ReportsPage.tsx
│   │       ├── SettingsPage.tsx
│   │       └── AdminLayout.tsx
│   │
│   ├── hooks/
│   │   ├── useAuth.ts
│   │   ├── useCart.ts
│   │   ├── useProducts.ts
│   │   ├── useOrders.ts
│   │   ├── useWishlist.ts
│   │   ├── useDebounce.ts
│   │   ├── useLocalStorage.ts
│   │   ├── useMediaQuery.ts
│   │   ├── useIntersectionObserver.ts
│   │   ├── useClickOutside.ts
│   │   └── useScrollLock.ts
│   │
│   ├── utils/
│   │   ├── formatters.ts                # Price, date formatting
│   │   ├── validators.ts                # Form validation
│   │   ├── helpers.ts                   # General utilities
│   │   ├── constants.ts                 # App constants
│   │   ├── storage.ts                   # LocalStorage helpers
│   │   └── analytics.ts                 # Analytics tracking
│   │
│   ├── styles/
│   │   ├── index.css                    # Global styles
│   │   ├── tailwind.css                 # Tailwind imports
│   │   ├── themes/
│   │   │   ├── default.ts
│   │   │   ├── dark.ts
│   │   │   ├── blue.ts
│   │   │   ├── green.ts
│   │   │   └── purple.ts
│   │   └── animations.css
│   │
│   ├── routes/
│   │   ├── index.tsx                    # Route configuration
│   │   ├── ProtectedRoute.tsx
│   │   ├── AdminRoute.tsx
│   │   └── PublicRoute.tsx
│   │
│   └── tests/
│       ├── setup.ts
│       ├── utils/
│       └── __mocks__/
│
├── .env.example
├── .env.local
├── .gitignore
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.js
├── postcss.config.js
├── eslint.config.js
└── README.md
```

---

# 🎨 DESIGN SYSTEM

## Color System

### Primary Palette (Default Theme)
```typescript
const colors = {
  primary: {
    50: '#eff6ff',
    100: '#dbeafe',
    200: '#bfdbfe',
    300: '#93c5fd',
    400: '#60a5fa',
    500: '#3b82f6',  // Main primary
    600: '#2563eb',
    700: '#1d4ed8',
    800: '#1e40af',
    900: '#1e3a8a',
  },
  secondary: {
    500: '#8b5cf6',  // Main secondary
  },
  success: '#10b981',
  warning: '#f59e0b',
  error: '#ef4444',
  info: '#3b82f6',
  
  // Grays
  gray: {
    50: '#f9fafb',
    100: '#f3f4f6',
    200: '#e5e7eb',
    300: '#d1d5db',
    400: '#9ca3af',
    500: '#6b7280',
    600: '#4b5563',
    700: '#374151',
    800: '#1f2937',
    900: '#111827',
  },
}
```

## Typography Scale

```css
/* Font Family */
font-sans: 'Inter', system-ui, sans-serif;
font-serif: 'Georgia', serif;
font-mono: 'Fira Code', monospace;

/* Font Sizes */
text-xs: 0.75rem;    /* 12px */
text-sm: 0.875rem;   /* 14px */
text-base: 1rem;     /* 16px */
text-lg: 1.125rem;   /* 18px */
text-xl: 1.25rem;    /* 20px */
text-2xl: 1.5rem;    /* 24px */
text-3xl: 1.875rem;  /* 30px */
text-4xl: 2.25rem;   /* 36px */
text-5xl: 3rem;      /* 48px */
text-6xl: 3.75rem;   /* 60px */

/* Font Weights */
font-light: 300;
font-normal: 400;
font-medium: 500;
font-semibold: 600;
font-bold: 700;
font-extrabold: 800;

/* Line Heights */
leading-tight: 1.25;
leading-normal: 1.5;
leading-relaxed: 1.75;
```

## Spacing Scale

```css
/* Tailwind Spacing (use these) */
0: 0px;
1: 0.25rem;   /* 4px */
2: 0.5rem;    /* 8px */
3: 0.75rem;   /* 12px */
4: 1rem;      /* 16px */
5: 1.25rem;   /* 20px */
6: 1.5rem;    /* 24px */
8: 2rem;      /* 32px */
10: 2.5rem;   /* 40px */
12: 3rem;     /* 48px */
16: 4rem;     /* 64px */
20: 5rem;     /* 80px */
24: 6rem;     /* 96px */
32: 8rem;     /* 128px */
```

## Responsive Breakpoints

```typescript
const breakpoints = {
  sm: '640px',   // Mobile landscape
  md: '768px',   // Tablet
  lg: '1024px',  // Desktop
  xl: '1280px',  // Large desktop
  '2xl': '1536px', // Extra large
}
```

---

# 📐 HEADER LAYOUT - COMPLETE SPECIFICATION

## Header Structure (All Pages)

```
┌─────────────────────────────────────────────────────────┐
│  TOP BAR                                                 │
│  📍 Location | 📞 Contact | 💬 Help | 🌐 Language | 💰 USD│
└─────────────────────────────────────────────────────────┘
┌─────────────────────────────────────────────────────────┐
│  [LOGO]    [SEARCH BAR......................]            │
│                                     🛒 Cart  👤 Account  │
└─────────────────────────────────────────────────────────┘
┌─────────────────────────────────────────────────────────┐
│  Home | Categories ▾ | Deals | New Arrivals | Brands ▾  │
└─────────────────────────────────────────────────────────┘
```

### Top Bar Component
**Height:** 40px  
**Background:** gray-900  
**Text Color:** white  
**Font Size:** text-sm

**Left Section:**
- Location dropdown: "📍 Chennai, Tamil Nadu"
- Phone: "📞 1800-123-4567"
- Help link: "💬 Help"

**Right Section:**
- Language selector: "🌐 English ▾"
- Currency selector: "💰 USD ▾"
- Track Order link

### Main Header
**Height:** 80px  
**Background:** white  
**Border Bottom:** 1px solid gray-200  
**Padding:** 0 80px (desktop), 0 24px (mobile)

**Left Section (Logo):**
- Logo image/text
- Max width: 200px
- Clickable → Home

**Center Section (Search):**
- Width: 600px max
- Height: 48px
- Border: 1px solid gray-300
- Border radius: 24px
- Placeholder: "Search products..."
- Search icon on right
- Autocomplete dropdown on focus

**Right Section:**
- Cart icon + badge (item count)
- User menu dropdown
- Mobile menu button (tablet/mobile only)

### Navigation Bar
**Height:** 56px  
**Background:** white  
**Border Top:** 1px solid gray-200

**Menu Items (Desktop):**
1. **Home**
2. **Categories** ▾ (Mega Menu)
3. **Deals** (Red badge: "Hot")
4. **New Arrivals**
5. **Brands** ▾ (Dropdown)
6. **Blog**

### Mega Menu (Categories)

```
┌──────────────────────────────────────────────────────┐
│  ELECTRONICS         MEN'S FASHION      WOMEN'S      │
│  • Laptops          • Shirts           • Dresses    │
│  • Phones           • Pants            • Tops       │
│  • Tablets          • Shoes            • Shoes      │
│  • Cameras          • Accessories      • Bags       │
│                                                      │
│  HOME & LIVING      SPORTS             BEAUTY       │
│  • Furniture        • Fitness          • Makeup     │
│  • Decor            • Outdoor          • Skincare   │
│  • Kitchen          • Sportswear       • Fragrance  │
│                                                      │
│  [Featured Image: Category Banner]                  │
└──────────────────────────────────────────────────────┘
```

**Mega Menu Specs:**
- Opens on hover/click
- Width: 100% (max 1200px)
- Padding: 40px
- Grid: 6 columns
- Each column has category heading + subcategories
- Featured image on right (300x200px)
- Animation: fadeIn 200ms

### Mobile Header (< 768px)

```
┌─────────────────────────────────────┐
│  ☰  [LOGO]           🛒(2)  👤      │
└─────────────────────────────────────┘
│  [SEARCH BAR.................] 🔍  │
└─────────────────────────────────────┘
```

**Mobile Menu Drawer:**
- Slides from left
- Full height
- Width: 280px
- Overlay backdrop
- Includes all navigation items
- User info at top if logged in

---

# 🏠 HOMEPAGE - 5 LAYOUT OPTIONS

## Layout 1: Full-Width Hero with Grid

### Hero Section
```
┌─────────────────────────────────────────────────────┐
│                                                      │
│              SUMMER SALE                             │
│              Up to 70% Off                           │
│                                                      │
│         [Shop Now]   [Learn More]                    │
│                                                      │
│  Background: Full-width image with overlay          │
│  Height: 70vh (desktop), 50vh (mobile)              │
└─────────────────────────────────────────────────────┘
```

**Specifications:**
- **Container:** 100vw width
- **Height:** 70vh (min 500px, max 800px)
- **Background:** Image with 0.4 opacity black overlay
- **Content:** Centered vertically and horizontally
- **Title:** text-6xl (mobile: text-4xl), font-bold, white
- **Subtitle:** text-2xl (mobile: text-xl), white, mt-4
- **Buttons:** mt-8, gap-4
  - Primary: bg-primary, white text, px-8, py-4, rounded-full
  - Secondary: bg-white, primary text, px-8, py-4, rounded-full

### Featured Categories Section
```
┌──────────────┬──────────────┬──────────────┬──────────────┐
│              │              │              │              │
│ Electronics  │   Fashion    │ Home & Living│   Sports     │
│   [Image]    │   [Image]    │   [Image]    │   [Image]    │
│  Shop Now →  │  Shop Now →  │  Shop Now →  │  Shop Now →  │
│              │              │              │              │
└──────────────┴──────────────┴──────────────┴──────────────┘
```

**Specifications:**
- **Container:** max-w-7xl, mx-auto, px-4
- **Grid:** 4 columns (desktop), 2 columns (mobile)
- **Gap:** gap-6
- **Card Height:** 300px
- **Image:** object-cover, rounded-lg
- **Overlay:** Gradient from transparent to black
- **Title:** Absolute bottom, white, text-2xl, font-semibold
- **Link:** Hover underline, transition

### Featured Products Section
```
┌──────────────────────────────────────────────────────┐
│  FEATURED PRODUCTS                    [← →] View All │
├──────────┬──────────┬──────────┬──────────┬──────────┤
│ Product 1│ Product 2│ Product 3│ Product 4│ Product 5│
│ [Image]  │ [Image]  │ [Image]  │ [Image]  │ [Image]  │
│ Name     │ Name     │ Name     │ Name     │ Name     │
│ $99.99   │ $149.99  │ $79.99   │ $199.99  │ $129.99  │
│ ⭐⭐⭐⭐⭐   │ ⭐⭐⭐⭐    │ ⭐⭐⭐⭐⭐   │ ⭐⭐⭐⭐⭐   │ ⭐⭐⭐⭐    │
│ [❤][🛒]  │ [❤][🛒]  │ [❤][🛒]  │ [❤][🛒]  │ [❤][🛒]  │
└──────────┴──────────┴──────────┴──────────┴──────────┘
```

**Specifications:**
- **Container:** max-w-7xl, mx-auto, px-4, mt-16
- **Header:** flex justify-between, mb-8
- **Title:** text-3xl, font-bold
- **Carousel:** 5 items visible (desktop), scroll on mobile
- **Product Card:**
  - Width: 240px
  - Padding: p-4
  - Border: border border-gray-200
  - Rounded: rounded-lg
  - Hover: shadow-lg, transform scale-105
  - Image: aspect-square, object-cover
  - Title: text-lg, font-medium, mt-3
  - Price: text-xl, font-bold, text-primary, mt-2
  - Rating: flex gap-1, text-yellow-400, mt-2
  - Actions: flex gap-2, mt-3
    - Wishlist: circle button, border
    - Add to cart: primary button

### Benefits Bar
```
┌──────────────┬──────────────┬──────────────┬──────────────┐
│ 🚚 Free      │ 💳 Secure    │ 🔄 Easy      │ 🎧 24/7      │
│  Shipping    │  Payment     │  Returns     │  Support     │
│ On orders    │ 100% safe    │ 30-day       │ Always here  │
│ over $50     │ checkout     │ guarantee    │ to help      │
└──────────────┴──────────────┴──────────────┴──────────────┘
```

**Specifications:**
- **Container:** bg-gray-100, py-12, mt-16
- **Grid:** 4 columns (desktop), 2 columns (tablet), 1 column (mobile)
- **Each Item:**
  - Text align center
  - Icon: text-5xl, mb-4
  - Title: text-lg, font-semibold, mb-2
  - Description: text-sm, text-gray-600

### Testimonials Section
```
┌──────────────────────────────────────────────────────┐
│             WHAT OUR CUSTOMERS SAY                   │
├────────────────┬────────────────┬────────────────────┤
│ ⭐⭐⭐⭐⭐       │ ⭐⭐⭐⭐⭐       │ ⭐⭐⭐⭐⭐            │
│ "Great         │ "Fast          │ "Excellent         │
│  service!"     │  delivery!"    │  quality!"         │
│                │                │                    │
│ - John D.      │ - Sarah M.     │ - Mike R.          │
│ [Avatar]       │ [Avatar]       │ [Avatar]           │
└────────────────┴────────────────┴────────────────────┘
```

**Specifications:**
- **Container:** max-w-7xl, mx-auto, px-4, mt-16
- **Grid:** 3 columns (desktop), 1 column (mobile)
- **Card:**
  - bg-white, p-6, rounded-lg, shadow
  - Rating: mb-4
  - Quote: text-gray-700, italic, mb-4
  - Author: font-semibold
  - Avatar: w-12, h-12, rounded-full, mt-4

### Newsletter Section
```
┌─────────────────────────────────────────────────────┐
│         SUBSCRIBE TO OUR NEWSLETTER                 │
│    Get exclusive deals and updates in your inbox    │
│                                                      │
│  [Email Address..................] [Subscribe]      │
│                                                      │
└─────────────────────────────────────────────────────┘
```

**Specifications:**
- **Container:** bg-primary, text-white, py-16, mt-16
- **Content:** max-w-2xl, mx-auto, text-center
- **Title:** text-3xl, font-bold, mb-4
- **Description:** text-lg, mb-8
- **Form:** flex, gap-4
  - Input: flex-1, px-6, py-4, rounded-full
  - Button: bg-white, text-primary, px-8, py-4, rounded-full

## Layout 2: Split Hero

### Hero Section
```
┌─────────────────────┬─────────────────────┐
│                     │                     │
│  New Collection     │                     │
│  2024               │     [Hero Image]    │
│                     │                     │
│  Discover the       │                     │
│  latest trends      │                     │
│                     │                     │
│  [Shop Now]         │                     │
│                     │                     │
└─────────────────────┴─────────────────────┘
```

**Specifications:**
- **Container:** grid grid-cols-2 (desktop), grid-cols-1 (mobile)
- **Height:** 600px (desktop), auto (mobile)
- **Left Side:**
  - bg-gray-100, p-16
  - flex flex-col justify-center
  - Title: text-6xl, font-bold, mb-4
  - Description: text-xl, mb-8
  - Button: primary, large
- **Right Side:**
  - Full image, object-cover
  - Mobile: order-first

## Layout 3: Minimal Hero

### Hero Section
```
┌─────────────────────────────────────────────────────┐
│              Shop Smart, Live Better                │
│                                                      │
│              [Start Shopping →]                      │
└─────────────────────────────────────────────────────┘
```

**Specifications:**
- **Height:** 300px
- **Background:** bg-gradient-to-r from-primary to-secondary
- **Content:** Centered
- **Title:** text-4xl, font-bold, white
- **Button:** mt-6, white bg, primary text

## Layout 4: Carousel Hero

### Hero Section (Multiple Slides)
```
Slide 1:
┌─────────────────────────────────────────────────────┐
│  [Background Image 1]                               │
│  SUMMER SALE - UP TO 70% OFF                        │
│  [Shop Now]                                         │
└─────────────────────────────────────────────────────┘

Slide 2:
┌─────────────────────────────────────────────────────┐
│  [Background Image 2]                               │
│  NEW ARRIVALS - LATEST COLLECTION                   │
│  [Explore]                                          │
└─────────────────────────────────────────────────────┘

[● ○ ○] ← Indicators
```

**Specifications:**
- **Auto-play:** 5 seconds interval
- **Transition:** slide, 500ms
- **Controls:** Left/right arrows, bottom indicators
- **Each Slide:** Same specs as Layout 1 hero
- **Indicators:** Absolute bottom-4, centered

## Layout 5: Video Hero

### Hero Section
```
┌─────────────────────────────────────────────────────┐
│  [Background Video - Autoplay, Loop, Muted]         │
│                                                      │
│           Experience Luxury                          │
│                                                      │
│        [Discover Collection]                         │
│                                                      │
└─────────────────────────────────────────────────────┘
```

**Specifications:**
- **Video:** Full-width, autoplay, loop, muted
- **Overlay:** rgba(0,0,0,0.5)
- **Height:** 80vh
- **Content:** Centered, white text
- **Title:** text-6xl, font-bold
- **Button:** Large, white border, white text

---

# 🛍️ PRODUCT LISTING PAGE - COMPLETE SPECIFICATION

## Page Layout
```
┌─────────────────────────────────────────────────────────┐
│  HEADER (same as all pages)                             │
├─────────────────────────────────────────────────────────┤
│  Home > Electronics > Laptops                           │
├───────┬─────────────────────────────────────────────────┤
│       │  Laptops (142 products)                         │
│       │  ┌────────────────────────────────────────────┐ │
│FILTER │  │ Sort: [Relevance ▾]  View: [⊞] [≡]       │ │
│       │  └────────────────────────────────────────────┘ │
│SIDEBAR│  ┌──────┬──────┬──────┬──────┐                 │
│       │  │ Prod │ Prod │ Prod │ Prod │                 │
│       │  │  1   │  2   │  3   │  4   │                 │
│       │  ├──────┼──────┼──────┼──────┤                 │
│       │  │ Prod │ Prod │ Prod │ Prod │                 │
│       │  │  5   │  6   │  7   │  8   │                 │
│       │  └──────┴──────┴──────┴──────┘                 │
│       │  [← 1 2 3 4 5 →]                                │
└───────┴─────────────────────────────────────────────────┘
│  FOOTER                                                  │
└─────────────────────────────────────────────────────────┘
```

## Breadcrumb
**HTML:**
```html

  
    Home
    /
    Electronics
    /
    Laptops
  

```

## Filter Sidebar

### Sidebar Structure
**Width:** 280px (desktop), full-width drawer (mobile)  
**Background:** white  
**Border:** border-r border-gray-200  
**Padding:** p-6

### Filter Sections

#### 1. Category Filter
```
CATEGORY
☐ All Laptops (142)
☐ Gaming Laptops (45)
☐ Business Laptops (38)
☐ Ultrabooks (32)
☐ 2-in-1 Laptops (27)
```

#### 2. Price Range Filter
```
PRICE RANGE
$500 ━━━━━━━━━━━━━━━━━━ $2000
       [●]──────────[●]
$500                        $2000
```

**Specifications:**
- Dual-handle range slider
- Min: $0, Max: $5000
- Step: $50
- Real-time filtering

#### 3. Brand Filter
```
BRAND
☐ Dell (34)
☐ HP (28)
☐ Lenovo (26)
☐ Apple (18)
☐ Asus (15)
☐ Acer (12)
▼ Show more...
```

**Specifications:**
- Checkboxes for multi-select
- Show top 6 brands
- "Show more" expands to all

#### 4. Processor Filter
```
PROCESSOR
☐ Intel Core i3
☐ Intel Core i5
☐ Intel Core i7
☐ Intel Core i9
☐ AMD Ryzen 5
☐ AMD Ryzen 7
☐ AMD Ryzen 9
```

#### 5. RAM Filter
```
RAM
☐ 4GB
☐ 8GB
☐ 16GB
☐ 32GB
☐ 64GB+
```

#### 6. Storage Filter
```
STORAGE TYPE
☐ HDD
☐ SSD
☐ Hybrid

STORAGE CAPACITY
☐ 256GB
☐ 512GB
☐ 1TB
☐ 2TB+
```

#### 7. Screen Size Filter
```
SCREEN SIZE
☐ Under 13"
☐ 13" - 14"
☐ 15" - 16"
☐ 17"+
```

#### 8. Rating Filter
```
CUSTOMER RATING
☐ ⭐⭐⭐⭐⭐ & up (45)
☐ ⭐⭐⭐⭐ & up (87)
☐ ⭐⭐⭐ & up (126)
```

#### 9. Availability Filter
```
AVAILABILITY
☐ In Stock (132)
☐ Pre-order (8)
☐ Coming Soon (2)
```

#### 10. Discount Filter
```
DISCOUNT
☐ 50% or more
☐ 40% or more
☐ 30% or more
☐ 20% or more
☐ 10% or more
```

### Active Filters Display
```
Applied Filters:
[Brand: Dell ✕] [Price: $500-$1500 ✕] [RAM: 16GB ✕]
[Clear All]
```

## Product Grid Area

### Toolbar
```
┌─────────────────────────────────────────────────────┐
│ Laptops (142 products)                              │
│                                                      │
│ Sort by: [Relevance ▾]     View: [⊞ Grid] [≡ List] │
└─────────────────────────────────────────────────────┘
```

**Specifications:**
- **Title:** text-2xl, font-bold
- **Sort Options:**
  - Relevance
  - Price: Low to High
  - Price: High to Low
  - Newest First
  - Best Rated
  - Most Popular
- **View Toggle:**
  - Grid icon (4 per row)
  - List icon (1 per row)

### Product Card (Grid View)

```
┌────────────────────┐
│                    │
│     [Image]        │
│                    │
│  ❤ 👁              │
├────────────────────┤
│ Dell XPS 15        │
│ ⭐⭐⭐⭐⭐ (234)      │
│                    │
│ $1,299.99          │
│ Was $1,599.99      │
│ 🟢 In Stock        │
│                    │
│ [Add to Cart]      │
└────────────────────┘
```

**Specifications:**
- **Width:** calc((100% - 3rem) / 4) [Desktop: 4 cols]
- **Border:** border border-gray-200
- **Rounded:** rounded-lg
- **Padding:** p-4
- **Image:**
  - Aspect ratio: 1:1
  - Object-fit: cover
  - Hover: scale-105
- **Icons (top-right):**
  - Wishlist: Heart icon
  - Quick view: Eye icon
  - Position: absolute, top-2, right-2
- **Title:**
  - text-lg, font-medium
  - Line clamp: 2
  - Hover: text-primary
- **Rating:**
  - flex gap-1
  - Stars + review count
  - text-sm
- **Price:**
  - Current: text-2xl, font-bold, text-primary
  - Original: text-lg, line-through, text-gray-500
- **Stock:**
  - Dot indicator + text
  - Green: In Stock
  - Orange: Low Stock
  - Red: Out of Stock
- **Button:**
  - Full width
  - Primary color
  - Hover: darken

### Product Card (List View)

```
┌──────────────────────────────────────────────────────────┐
│  [Image]  Dell XPS 15                                    │
│   200x200 ⭐⭐⭐⭐⭐ (234 reviews)                          │
│           15.6" FHD Display | Intel i7 | 16GB RAM |      │
│           512GB SSD | NVIDIA GTX 1650                    │
│           In Stock                                        │
│           $1,299.99  Was $1,599.99  Save $300            │
│           [Add to Cart]  [Add to Wishlist]               │
└──────────────────────────────────────────────────────────┘
```

**Specifications:**
- **Layout:** flex, items-center
- **Image:** 200x200px, object-cover
- **Content:** flex-1, pl-6
- **Specs:** grid grid-cols-2, text-sm, text-gray-600
- **Actions:** flex gap-4, mt-4

## Pagination

```
┌──────────────────────────────────────────────────────┐
│  Showing 1-20 of 142 products                        │
│                                                       │
│  [← Previous]  [1] [2] [3] ... [8]  [Next →]        │
└──────────────────────────────────────────────────────┘
```

**Specifications:**
- **Container:** flex justify-between items-center, mt-8, p-4
- **Page numbers:** 
  - Active: bg-primary, text-white
  - Inactive: bg-white, border, text-gray-700
  - Hover: bg-gray-50
- **Buttons:** px-4, py-2, rounded

---

# 📦 PRODUCT DETAIL PAGE - COMPLETE SPECIFICATION

## Page Layout
```
┌─────────────────────────────────────────────────────────┐
│  Home > Electronics > Laptops > Dell XPS 15             │
├───────────────────┬─────────────────────────────────────┤
│                   │  Dell XPS 15 (2024)                 │
│                   │  ⭐⭐⭐⭐⭐ 4.8 (234 reviews)          │
│                   │                                     │
│   IMAGE GALLERY   │  Price: $1,299.99  Was $1,599.99   │
│                   │  You save: $300 (19%)               │
│   [Main Image]    │                                     │
│                   │  Color: [⚫] [⚪] [🔵]               │
│   [Thumb][Thumb]  │  Storage: [256GB] [512GB] [1TB]    │
│   [Thumb][Thumb]  │  RAM: [8GB] [16GB] [32GB]          │
│                   │                                     │
│                   │  Quantity: [- 1 +]                  │
│                   │                                     │
│                   │  [Add to Cart]  [Buy Now]           │
│                   │  [❤ Add to Wishlist]                │
├───────────────────┴─────────────────────────────────────┤
│  [Description] [Specifications] [Reviews] [Q&A]         │
│  [Content based on selected tab...]                     │
├─────────────────────────────────────────────────────────┤
│  YOU MAY ALSO LIKE                                      │
│  [Product] [Product] [Product] [Product]                │
└─────────────────────────────────────────────────────────┘
```

## Image Gallery

### Main Image
**Specifications:**
- **Container:** 600x600px (desktop), full-width (mobile)
- **Image:** object-contain
- **Background:** white
- **Border:** border border-gray-200, rounded-lg
- **Features:**
  - Zoom on hover (desktop)
  - Pinch to zoom (mobile)
  - Click to open lightbox

### Thumbnail Strip
**Specifications:**
- **Layout:** Grid 4 columns, gap-2
- **Each Thumbnail:**
  - 100x100px
  - border-2
  - border-gray-200 (inactive)
  - border-primary (active)
  - cursor-pointer
  - Hover: border-primary
- **Position:** Below main image (desktop), horizontal scroll (mobile)

### Lightbox
**Features:**
- Full-screen overlay
- Previous/Next arrows
- Close button (top-right)
- Thumbnail navigation (bottom)
- Zoom controls
- Swipe support (mobile)

## Product Info Section

### Title & Rating
```
Dell XPS 15 (2024) - 15.6" FHD Laptop
⭐⭐⭐⭐⭐ 4.8 out of 5 (234 reviews) | Write a review
SKU: LAPTOP-DELL-XPS15-2024
```

**Specifications:**
- **Title:** text-3xl, font-bold, mb-2
- **Rating:** flex items-center, gap-2, text-sm
- **SKU:** text-sm, text-gray-500, mt-1

### Pricing
```
$1,299.99
Was $1,599.99
You save: $300 (19% off)

💳 or 3 interest-free payments of $433.33 with Klarna
```

**Specifications:**
- **Current Price:** text-4xl, font-bold, text-primary
- **Original Price:** text-xl, line-through, text-gray-500, ml-4
- **Savings:** bg-red-100, text-red-800, px-2, py-1, rounded, text-sm
- **Financing:** mt-2, text-sm, text-gray-600

### Stock Status
```
🟢 In Stock - Ships within 1-2 business days
📦 Free shipping on orders over $50
🔄 30-day return policy
```

**Specifications:**
- **Status Icon + Text:** flex items-center, gap-2
- **Each Benefit:** mt-2, text-sm

### Variants

#### Color Selection
```
Color: Space Gray
[⚫ Space Gray] [⚪ Silver] [🔵 Blue]
```

**Specifications:**
- **Label:** font-medium, mb-2
- **Options:** flex gap-3
- **Each Option:**
  - w-12, h-12
  - rounded-full
  - border-2
  - border-gray-300 (inactive)
  - border-primary + ring-2 ring-primary (active)
  - cursor-pointer

#### Storage Selection
```
Storage: 512GB SSD
[256GB] [512GB*] [1TB]
$1,199   $1,299   $1,499
```

**Specifications:**
- **Options:** flex gap-3
- **Each Button:**
  - px-4, py-3
  - border-2
  - rounded-lg
  - Text: size + price
  - Active: border-primary, bg-primary-50
  - Disabled: opacity-50, cursor-not-allowed

#### RAM Selection
```
RAM: 16GB
[8GB] [16GB*] [32GB] [64GB]
```

### Quantity Selector
```
Quantity: [－] 1 [＋]
```

**Specifications:**
- **Container:** flex items-center, border, rounded-lg
- **Buttons:** px-4, py-2, hover:bg-gray-100
- **Input:** w-16, text-center, border-none
- **Max:** Based on stock availability

### Action Buttons
```
[Add to Cart]            [Buy Now]
[❤ Add to Wishlist]
```

**Specifications:**
- **Add to Cart:**
  - w-full (mobile) / flex-1 (desktop)
  - bg-primary, text-white
  - px-8, py-4, rounded-lg
  - text-lg, font-semibold
  - Hover: bg-primary-600
- **Buy Now:**
  - Similar styling, bg-secondary
- **Wishlist:**
  - w-full, mt-3
  - border-2, border-gray-300
  - Hover: border-primary

### Product Addons
```
┌──────────────────────────────────────┐
│ FREQUENTLY BOUGHT TOGETHER           │
├──────────────────────────────────────┤
│ ☑ This item: Dell XPS 15    $1,299  │
│ ☑ Laptop Sleeve             $29.99   │
│ ☑ Wireless Mouse            $19.99   │
│ ☐ External SSD 1TB          $89.99   │
├──────────────────────────────────────┤
│ Total: $1,348.98 (Save $50)          │
│ [Add All to Cart]                    │
└──────────────────────────────────────┘
```

**Specifications:**
- **Container:** border, rounded-lg, p-4, mt-6
- **Items:** Checkboxes with product preview
- **Total:** bg-gray-50, p-3, rounded, font-bold

## Product Tabs

### Tab Navigation
```
[Description] [Specifications] [Reviews (234)] [Q&A (12)]
```

**Specifications:**
- **Container:** border-b, border-gray-200, mt-8
- **Tabs:** flex gap-8
- **Each Tab:**
  - px-4, py-3
  - Active: border-b-2, border-primary, text-primary
  - Hover: text-primary

### Description Tab
```
PRODUCT OVERVIEW
The Dell XPS 15 is a premium laptop designed for professionals...

KEY FEATURES
• 15.6" FHD (1920x1080) Display
• Intel Core i7-13700H Processor
• 16GB DDR5 RAM
• 512GB NVMe SSD
• NVIDIA GeForce RTX 4050 (6GB)

WHAT'S IN THE BOX
• Dell XPS 15 Laptop
• 130W Power Adapter
• User Manual
• Warranty Card
```

### Specifications Tab
```
GENERAL
Brand:           Dell
Model:           XPS 15 (2024)
Model Number:    XPS15-9520
Color:           Space Gray

DISPLAY
Screen Size:     15.6 inches
Resolution:      1920 x 1080 (FHD)
Panel Type:      IPS
Refresh Rate:    60Hz

PROCESSOR
CPU:             Intel Core i7-13700H
Cores:           14 (6P + 8E)
Base Clock:      2.3 GHz
Boost Clock:     5.0 GHz

MEMORY & STORAGE
RAM:             16GB DDR5
Storage:         512GB NVMe SSD
Expansion:       1x M.2 slot available

GRAPHICS
GPU:             NVIDIA GeForce RTX 4050
VRAM:            6GB GDDR6

[... more specs ...]
```

**Specifications:**
- **Layout:** 2-column grid (desktop), 1 column (mobile)
- **Each Section:** mb-6
- **Heading:** text-lg, font-semibold, mb-3
- **Rows:** flex justify-between, py-2, border-b

### Reviews Tab
```
CUSTOMER REVIEWS
4.8 out of 5 stars  (234 reviews)

RATING BREAKDOWN
5★ ████████████████████ 180 (77%)
4★ ██████ 35 (15%)
3★ ██ 12 (5%)
2★ █ 5 (2%)
1★ █ 2 (1%)

SORT BY: [Most Helpful ▾]  [WRITE A REVIEW]

┌──────────────────────────────────────┐
│ ⭐⭐⭐⭐⭐                             │
│ "Excellent laptop for work"          │
│ by John D. on Jan 15, 2024          │
│                                      │
│ This laptop exceeded my expectations │
│ The build quality is amazing and... │
│                                      │
│ 👍 Helpful (45)  Report              │
└──────────────────────────────────────┘

[Load More Reviews]
```

**Specifications:**
- **Summary:** Large rating display with breakdown bars
- **Sort Options:** Dropdown (Most Helpful, Newest, Highest Rating, Lowest Rating)
- **Review Card:**
  - border, rounded-lg, p-4, mb-4
  - Rating stars
  - Title: font-semibold
  - Author + date: text-sm, text-gray-500
  - Content: mt-2
  - Actions: mt-3, flex gap-4

### Q&A Tab
```
QUESTIONS & ANSWERS

[ASK A QUESTION]

Q: Does it come with Microsoft Office?
A: No, but you can purchase Office 365 separately.
   Answered by Dell Support on Jan 10, 2024
   👍 Helpful (12)

Q: Can I upgrade the RAM?
A: Yes, this model has 2 SO-DIMM slots...
   Answered by TechExpert99 on Jan 8, 2024
   👍 Helpful (8)

[LOAD MORE QUESTIONS]
```

## Related Products Section
```
YOU MAY ALSO LIKE
[Product 1] [Product 2] [Product 3] [Product 4]
```

**Specifications:**
- Same as homepage featured products carousel
- Show 4 related items
- Based on category/tags/viewing history

---

# 🛒 SHOPPING CART PAGE - COMPLETE SPECIFICATION

## Page Layout
```
┌─────────────────────────────────────────────────────────┐
│  SHOPPING CART (3 items)                                │
├─────────────────────────────┬───────────────────────────┤
│                             │  ORDER SUMMARY            │
│  CART ITEMS                 │                           │
│                             │  Subtotal:     $2,478.97  │
│  [Item 1]                   │  Shipping:     Free       │
│  [Item 2]                   │  Tax:          $197.52    │
│  [Item 3]                   │  ─────────────────────    │
│                             │  Total:        $2,676.49  │
│  [Continue Shopping]        │                           │
│                             │  [Proceed to Checkout]    │
│                             │                           │
│                             │  💳 Secure Checkout       │
│                             │  🔒 SSL Encrypted         │
├─────────────────────────────┴───────────────────────────┤
│  FREQUENTLY BOUGHT TOGETHER                             │
│  [Product] [Product] [Product]                          │
└─────────────────────────────────────────────────────────┘
```

## Cart Item
```
┌───────────────────────────────────────────────────────┐
│ [Image] Dell XPS 15                                   │
│  120px  Space Gray | 512GB | 16GB RAM                 │
│         🟢 In Stock                                    │
│                                                        │
│         [－] 1 [＋]                                    │
│                                                        │
│         $1,299.99                                      │
│         [Remove] [Save for Later] [❤ Add to Wishlist]│
└───────────────────────────────────────────────────────┘
```

**Specifications:**
- **Container:** border, rounded-lg, p-4, mb-4
- **Layout:** flex gap-4 (desktop), block (mobile)
- **Image:** 120x120px, object-cover, rounded
- **Title:** text-lg, font-semibold
- **Variants:** text-sm, text-gray-600, mt-1
- **Stock Status:** text-sm, mt-2
- **Quantity:** flex items-center, gap-3, mt-4
- **Price:** text-2xl, font-bold, text-primary, mt-4
- **Actions:** flex gap-4, text-sm, mt-3

## Order Summary (Sidebar)
```
┌──────────────────────────────┐
│ ORDER SUMMARY                │
├──────────────────────────────┤
│ Subtotal (3 items) $2,478.97 │
│ Shipping            Free     │
│ Tax (8%)            $197.52  │
│ ──────────────────────────── │
│ Total              $2,676.49 │
│                              │
│ [PROCEED TO CHECKOUT]        │
│                              │
│ 💳 Secure Checkout           │
│ 🔒 SSL Encrypted             │
│ 🔄 30-Day Returns            │
│                              │
│ ────────────────────         │
│ HAVE A COUPON?               │
│ [Enter code.....] [Apply]   │
└──────────────────────────────┘
```

**Specifications:**
- **Width:** 360px (desktop), full-width (mobile)
- **Position:** Sticky top-24
- **Border:** border, rounded-lg
- **Padding:** p-6
- **Background:** bg-gray-50
- **Rows:** flex justify-between, py-2
- **Total:** border-t, pt-3, text-2xl, font-bold
- **Button:** Full width, large, primary
- **Trust Badges:** flex items-center, gap-2, text-sm, mt-2
- **Coupon Section:** mt-4, pt-4, border-t

## Cart Empty State
```
┌─────────────────────────────────────┐
│          🛒                         │
│                                     │
│    Your Cart is Empty              │
│    Let's add some items!           │
│                                     │
│    [Start Shopping]                 │
└─────────────────────────────────────┘
```

## Cart Recommendations
```
FREQUENTLY BOUGHT TOGETHER
┌───────────────────────────────────────┐
│ Customers who bought items in your   │
│ cart also bought:                    │
│                                       │
│ [Product Card] [Product Card]         │
│ [Product Card] [Product Card]         │
└───────────────────────────────────────┘
```

---

# 💳 CHECKOUT PROCESS - COMPLETE SPECIFICATION

## Multi-Step Flow
```
Step 1: Information → Step 2: Shipping → Step 3: Payment → Step 4: Review
   [ACTIVE]              [PENDING]          [PENDING]         [PENDING]
```

### Progress Indicator
**Specifications:**
- **Container:** bg-white, border-b, py-6
- **Steps:** flex justify-between, max-w-4xl, mx-auto
- **Each Step:**
  - flex items-center
  - Number badge: w-10, h-10, rounded-full
  - Active: bg-primary, text-white
  - Completed: bg-green-500, text-white, checkmark
  - Pending: bg-gray-200, text-gray-600
  - Label: ml-3, font-medium
- **Connector Line:** Between steps, gray (pending), primary (completed)

## Step 1: Information

### Page Layout
```
┌─────────────────────────────┬───────────────────────┐
│ CONTACT INFORMATION         │ ORDER SUMMARY         │
│ Email: [...............]    │ 3 items      $2,676.49│
│ □ Email me promotions       │ [Show ▾]              │
│                             │                       │
│ SHIPPING ADDRESS            │ [Product Preview]     │
│ First Name: [.........]    │ [Product Preview]     │
│ Last Name:  [.........]    │ [Product Preview]     │
│ Address:    [............] │                       │
│ City:       [.........]    │                       │
│ State:      [Select ▾]     │                       │
│ ZIP:        [.........]    │                       │
│ Phone:      [.........]    │                       │
│                             │                       │
│ □ Save for next time        │                       │
│                             │                       │
│ [← Return to Cart]          │                       │
│           [Continue →]      │                       │
└─────────────────────────────┴───────────────────────┘
```

**Form Specifications:**
- **All Inputs:**
  - Full width
  - px-4, py-3
  - border, rounded-lg
  - Focus: ring-2, ring-primary
- **Labels:** font-medium, mb-2
- **Required fields:** Red asterisk
- **Validation:** Real-time, show errors below field
- **Autocomplete:** Google Places for address

## Step 2: Shipping

```
┌─────────────────────────────┬───────────────────────┐
│ SHIPPING METHOD             │ ORDER SUMMARY         │
│                             │                       │
│ ◉ Standard Shipping  FREE   │ Subtotal:  $2,478.97 │
│   Delivery: 5-7 business    │ Shipping:  Free      │
│   days                      │ Tax:       $197.52   │
│                             │ ───────────────────  │
│ ○ Express Shipping   $19.99 │ Total:     $2,676.49 │
│   Delivery: 2-3 business    │                       │
│   days                      │                       │
│                             │                       │
│ ○ Overnight Shipping $39.99 │                       │
│   Delivery: 1 business day  │                       │
│                             │                       │
│ BILLING ADDRESS             │                       │
│ ◉ Same as shipping          │                       │
│ ○ Use different address     │                       │
│                             │                       │
│ [← Back] [Continue to Pay→] │                       │
└─────────────────────────────┴───────────────────────┘
```

**Specifications:**
- **Shipping Options:** Radio buttons
- **Each Option:**
  - border, rounded-lg, p-4, mb-3
  - Selected: border-primary, bg-primary-50
  - Hover: border-gray-400
  - Layout: flex justify-between
  - Label + description left, price right
- **Billing Toggle:** Radio buttons

## Step 3: Payment

```
┌─────────────────────────────┬───────────────────────┐
│ PAYMENT METHOD              │ ORDER SUMMARY         │
│                             │                       │
│ ◉ Credit Card               │ Total:     $2,676.49 │
│   [💳 Card images]          │                       │
│                             │ 🔒 Secure Payment     │
│   Card Number               │                       │
│   [...................]     │                       │
│   Expiry    CVV             │                       │
│   [MM/YY]  [...]            │                       │
│   Name on Card              │                       │
│   [...................]     │                       │
│                             │                       │
│ ○ PayPal                    │                       │
│ ○ Apple Pay                 │                       │
│ ○ Google Pay                │                       │
│                             │                       │
│ □ Save card for future      │                       │
│                             │                       │
│ [← Back] [Review Order →]   │                       │
└─────────────────────────────┴───────────────────────┘
```

**Specifications:**
- **Card Input:** Formatted with spaces (Stripe style)
- **CVV:** 3-4 digits, tooltip explanation
- **Validation:** Luhn algorithm, expiry check
- **Icons:** Visa, Mastercard, Amex, Discover
- **Alternative Methods:** Show logos, redirect on select

## Step 4: Review & Place Order

```
┌─────────────────────────────────────────────────────┐
│ REVIEW YOUR ORDER                                   │
├─────────────────────────┬───────────────────────────┤
│ SHIPPING TO:            │ SHIPPING METHOD:          │
│ John Doe                │ Standard Shipping (Free)  │
│ 123 Main St             │ Estimated: Feb 15-17      │
│ Chennai, TN 600001      │                           │
│ +91 98765 43210         │ PAYMENT METHOD:           │
│ [Edit]                  │ •••• •••• •••• 1234      │
│                         │ Expires 12/25             │
│                         │ [Edit]                    │
├─────────────────────────┴───────────────────────────┤
│ ORDER ITEMS (3)                                     │
│ [Item 1 with image] Qty: 1        $1,299.99        │
│ [Item 2 with image] Qty: 2        $1,178.98        │
├─────────────────────────────────────────────────────┤
│                        Subtotal:        $2,478.97   │
│                        Shipping:        Free        │
│                        Tax:             $197.52     │
│                        ───────────────────────────  │
│                        TOTAL:           $2,676.49   │
│                                                     │
│ □ I agree to the Terms and Conditions              │
│                                                     │
│ [← Back]              [PLACE ORDER]                │
└─────────────────────────────────────────────────────┘
```

**Specifications:**
- **Summary Sections:** Grid layout
- **Edit Links:** Small, blue, underline on hover
- **Items:** Compact preview with quantity
- **Terms Checkbox:** Required
- **Place Order Button:**
  - bg-green-600, large
  - Disabled until checkbox
  - Loading spinner when processing

---

# ✅ ORDER CONFIRMATION PAGE

```
┌─────────────────────────────────────────────────────┐
│              ✓                                      │
│     Order Confirmed!                                │
│                                                     │
│     Order #ORD-2024-001234                         │
│     Placed on February 9, 2024                     │
│                                                     │
│     Confirmation sent to: john@email.com           │
│                                                     │
│ ┌─────────────────────────────────────────────┐   │
│ │ Estimated Delivery: Feb 15-17, 2024        │   │
│ │ Track your order: [Track Package →]        │   │
│ └─────────────────────────────────────────────┘   │
│                                                     │
│ ORDER DETAILS                                       │
│ ┌──────────────────┬────────────────────────────┐  │
│ │ SHIPPING TO:     │ PAYMENT METHOD:            │  │
│ │ John Doe         │ Visa •••• 1234            │  │
│ │ 123 Main St      │                            │  │
│ │ Chennai, TN      │ SHIPPING:                  │  │
│ │                  │ Standard (Free)            │  │
│ └──────────────────┴────────────────────────────┘  │
│                                                     │
│ ORDER ITEMS                                         │
│ [Item 1]                           $1,299.99       │
│ [Item 2]                           $1,178.98       │
│                                                     │
│ Subtotal:                          $2,478.97       │
│ Shipping:                          Free            │
│ Tax:                               $197.52         │
│ ─────────────────────────────────────────────      │
│ Total Paid:                        $2,676.49       │
│                                                     │
│ [Download Invoice] [Print] [Continue Shopping]     │
└─────────────────────────────────────────────────────┘
```

**Specifications:**
- **Success Icon:** Large checkmark, green, animated
- **Title:** text-4xl, font-bold, text-center
- **Order Number:** text-xl, text-primary
- **Delivery Box:** bg-blue-50, border-blue-200, p-4, rounded
- **Actions:** flex gap-4, justify-center

---

# 📍 ORDER TRACKING PAGE

```
┌─────────────────────────────────────────────────────┐
│ TRACK YOUR ORDER                                    │
│                                                     │
│ Order #ORD-2024-001234                             │
│ Placed on: Feb 9, 2024                             │
│                                                     │
│ ┌─────────────────────────────────────────────┐   │
│ │ ● Order Placed        Feb 9, 10:30 AM      │   │
│ │ │                                            │   │
│ │ ●Order Confirmed    Feb 9, 10:35 AM      │   │
│ │ │                                            │   │
│ │ ● Shipped             Feb 10, 2:15 PM      │   │
│ │ │ Tracking: TRK123456789                  │   │
│ │ │ Courier: FedEx                           │   │
│ │ │ [Track on FedEx →]                      │   │
│ │ │                                            │   │
│ │ ○ Out for Delivery    Feb 15 (estimated)   │   │
│ │ │                                            │   │
│ │ ○ Delivered           Feb 15 (estimated)   │   │
│ └─────────────────────────────────────────────┘   │
│                                                     │
│ ORDER ITEMS                                         │
│ [Item preview with quantity]                        │
│                                                     │
│ SHIPPING ADDRESS                                    │
│ John Doe, 123 Main St, Chennai...                  │
│                                                     │
│ [Contact Support] [Cancel Order]                   │
└─────────────────────────────────────────────────────┘
```

**Specifications:**
- **Timeline:** Vertical with connecting lines
- **Completed Steps:** Filled circle, primary color, bold text
- **Current Step:** Filled circle, pulsing animation
- **Future Steps:** Empty circle, gray
- **Each Step:**
  - Status text: font-semibold
  - Timestamp: text-sm, text-gray-500
  - Additional info (tracking): Indented, bg-gray-50, p-2, rounded

---

# 👤 ACCOUNT DASHBOARD - COMPLETE SPECIFICATION

## Dashboard Layout
```
┌───────────────┬─────────────────────────────────────┐
│               │ Welcome back, John!                 │
│  MENU         │ john.doe@email.com                  │
│               │                                     │
│  Dashboard    │ ┌─────────┬─────────┬─────────┐   │
│  Orders       │ │ Total   │ Active  │ Wishlist│   │
│  Wishlist     │ │ Orders  │ Orders  │ Items   │   │
│  Addresses    │ │   12    │    3    │    8    │   │
│  Profile      │ └─────────┴─────────┴─────────┘   │
│  Security     │                                     │
│               │ RECENT ORDERS                       │
│  [Logout]     │ [Order Card 1]                     │
│               │ [Order Card 2]                     │
│               │ [View All Orders →]                │
│               │                                     │
│               │ WISHLIST PREVIEW                    │
│               │ [Product][Product][Product]        │
│               │ [View All Wishlist →]              │
└───────────────┴─────────────────────────────────────┘
```

### Sidebar Menu
**Specifications:**
- **Width:** 250px (desktop), drawer (mobile)
- **Items:**
  - Dashboard (home icon)
  - My Orders (box icon)
  - Wishlist (heart icon)
  - Address Book (location icon)
  - Profile Settings (user icon)
  - Security (lock icon)
  - Logout (signout icon)
- **Each Item:**
  - px-4, py-3
  - Hover: bg-gray-100
  - Active: bg-primary-50, text-primary, border-l-4 border-primary

### Stats Cards
```
┌───────────────┐ ┌───────────────┐ ┌───────────────┐
│  📦           │ │  🚚           │ │  ❤️           │
│  Total Orders │ │  Active       │ │  Wishlist     │
│      12       │ │  Orders: 3    │ │  Items: 8     │
└───────────────┘ └───────────────┘ └───────────────┘
```

**Specifications:**
- **Grid:** 3 columns (desktop), 1 column (mobile)
- **Card:** border, rounded-lg, p-6, text-center
- **Icon:** text-4xl, mb-2
- **Number:** text-3xl, font-bold, text-primary
- **Label:** text-sm, text-gray-600

### Recent Orders
```
┌──────────────────────────────────────────────────────┐
│ Order #ORD-001234                    Feb 9, 2024    │
│ 3 items • Total: $2,676.49                          │
│ Status: ● Shipped                                    │
│ [Track Order] [View Details]                        │
└──────────────────────────────────────────────────────┘
```

## Order History Page

### Filter Bar
```
[All Orders ▾] [Date Range ▾] [Status ▾] [Search...]
```

### Order List
```
┌──────────────────────────────────────────────────────┐
│ [Image] Order #ORD-001234             Feb 9, 2024   │
│  100px  Dell XPS 15 + 2 more items                  │
│         Total: $2,676.49                             │
│         Status: ● Shipped                            │
│         Estimated Delivery: Feb 15-17                │
│         [Track] [View Details] [Download Invoice]   │
└──────────────────────────────────────────────────────┘
```

## Address Book Page

```
┌──────────────────────────────────────────────────────┐
│ MY ADDRESSES                         [+ Add New]     │
├──────────────────────────────────────────────────────┤
│ ┌────────────────────┐ ┌────────────────────┐       │
│ │ HOME (Default)     │ │ OFFICE              │       │
│ │ John Doe           │ │ John Doe            │       │
│ │ 123 Main St        │ │ 456 Work Ave        │       │
│ │ Chennai, TN 600001 │ │ Chennai, TN 600002  │       │
│ │ +91 98765 43210    │ │ +91 98765 43211     │       │
│ │                    │ │                     │       │
│ │ [Edit] [Delete]    │ │ [Edit] [Set Default]│       │
│ │        [Default]   │ │        [Delete]     │       │
│ └────────────────────┘ └────────────────────┘       │
└──────────────────────────────────────────────────────┘
```

**Specifications:**
- **Grid:** 2 columns (desktop), 1 column (mobile)
- **Card:** border, rounded-lg, p-4
- **Default:** badge (bg-primary, text-white)
- **Actions:** flex gap-2, text-sm, mt-4

---

# 🔍 SEARCH RESULTS PAGE

```
┌─────────────────────────────────────────────────────┐
│ Search results for "laptop"                         │
│ 142 products found                                  │
├─────┬───────────────────────────────────────────────┤
│     │ Sort: [Relevance ▾]  View: [⊞] [≡]           │
│FILT │                                                │
│ER  │ ┌──────┬──────┬──────┬──────┐                 │
│     │ │ Prod │ Prod │ Prod │ Prod │                 │
│     │ └──────┴──────┴──────┴──────┘                 │
└─────┴───────────────────────────────────────────────┘
```

**Same layout as Product Listing Page**

### Search Suggestions (No Results)
```
┌─────────────────────────────────────────────────────┐
│ No results found for "labtop"                       │
│                                                      │
│ Did you mean: "laptop"?                             │
│                                                      │
│ SUGGESTED SEARCHES:                                 │
│ • Laptop computers                                  │
│ • Gaming laptops                                    │
│ • Business laptops                                  │
│                                                      │
│ POPULAR CATEGORIES:                                 │
│ [Electronics] [Computers] [Accessories]             │
└─────────────────────────────────────────────────────┘
```

---

# 📱 MOBILE RESPONSIVE DESIGN

## Mobile Header (< 768px)
```
┌─────────────────────────────────┐
│ ☰  [LOGO]        🛒(3)  👤      │
├─────────────────────────────────┤
│ [Search............] 🔍         │
└─────────────────────────────────┘
```

## Mobile Navigation Drawer
```
┌─────────────────────┐
│ [Avatar] John Doe   │
│ john@email.com      │
├─────────────────────┤
│ 🏠 Home             │
│ 📦 My Orders        │
│ ❤️  Wishlist        │
│ 📍 Addresses        │
│ ⚙️  Settings        │
├─────────────────────┤
│ 📱 Categories       │
│ 🏷️  Deals           │
│ ✨ New Arrivals     │
│ 🎨 Brands           │
├─────────────────────┤
│ 🔓 Logout           │
└─────────────────────┘
```

## Mobile Product Cards (Stack)
```
┌─────────────────────────────┐
│  [Image - Full Width]       │
│                             │
│  Product Name               │
│  ⭐⭐⭐⭐⭐ (234)            │
│  $1,299.99                  │
│  🟢 In Stock                │
│  [Add to Cart]              │
└─────────────────────────────┘
```

## Mobile Checkout (Single Column)
```
┌─────────────────────────────┐
│ Step 1 of 4                 │
│ [Progress Bar: 25%]         │
├─────────────────────────────┤
│ CONTACT INFO                │
│ [Full-width form]           │
│                             │
│ [Continue]                  │
└─────────────────────────────┘
```

---

# 🎨 ADMIN PANEL - COMPLETE SPECIFICATION

## Admin Layout
```
┌────────┬──────────────────────────────────────────┐
│ LOGO   │  Admin Dashboard    [Bell] [User ▾]     │
├────────┴──────────────────────────────────────────┤
│        │                                          │
│ MENU   │  MAIN CONTENT AREA                      │
│        │                                          │
│ Dashb. │                                          │
│ Prods  │                                          │
│ Orders │                                          │
│ Cust.  │                                          │
│ Invent.│                                          │
│ Reports│                                          │
│ Settin.│                                          │
│        │                                          │
└────────┴──────────────────────────────────────────┘
```

### Admin Sidebar
**Width:** 250px  
**Background:** bg-gray-900  
**Text:** white

**Menu Items:**
- 📊 Dashboard
- 📦 Products
- 🛒 Orders
- 👥 Customers
- 📊 Inventory
- 🎟️ Coupons
- ⭐ Reviews
- 📈 Reports
- ⚙️ Settings

## Admin Dashboard
```
┌──────────────────────────────────────────────────────┐
│ STATISTICS                                           │
├─────────────┬─────────────┬─────────────┬───────────┤
│ Revenue     │ Orders      │ Customers   │ Products  │
│ $45,678     │ 234         │ 1,234       │ 567       │
│ +12% ↑      │ +5% ↑       │ +8% ↑       │ +2% ↑     │
└─────────────┴─────────────┴─────────────┴───────────┘

┌──────────────────────────────────────────────────────┐
│ REVENUE CHART (Last 7 Days)                         │
│ [Line Chart]                                         │
└──────────────────────────────────────────────────────┘

┌──────────────────────┬───────────────────────────────┐
│ RECENT ORDERS        │ TOP PRODUCTS                  │
│ [Order List]         │ [Product List with Sales]     │
└──────────────────────┴───────────────────────────────┘
```

## Products Management
```
┌──────────────────────────────────────────────────────┐
│ PRODUCTS                             [+ Add Product] │
├──────────────────────────────────────────────────────┤
│ [Search...] [Category ▾] [Status ▾] [Export]        │
├──────────────────────────────────────────────────────┤
│ ┌───────────────────────────────────────────────┐   │
│ │ [Image] Product Name    Category   Price    │   │
│ │  60px   Stock: 234      Status: Active      │   │
│ │         [Edit] [Delete] [View]              │   │
│ └───────────────────────────────────────────────┘   │
│ [Pagination]                                         │
└──────────────────────────────────────────────────────┘
```

### Add/Edit Product Form
```
PRODUCT INFORMATION
- Product Name
- Description (Rich Text Editor)
- Category (Dropdown)
- Brand (Dropdown)
- SKU
- Barcode

PRICING
- Price
- Compare at Price
- Cost per item
- Tax

INVENTORY
- Quantity
- Track inventory
- Allow backorders

VARIANTS
- Color, Size, etc.
- [Add Variant]

IMAGES
- [Upload Images]
- Drag to reorder

SEO
- Meta Title
- Meta Description
- URL Handle

[Save] [Save & Continue] [Cancel]
```

## Orders Management
```
┌──────────────────────────────────────────────────────┐
│ ORDERS                                   [Export]    │
├──────────────────────────────────────────────────────┤
│ [Search...] [Status ▾] [Date Range ▾]               │
├──────────────────────────────────────────────────────┤
│ Order #     Customer    Date      Total    Status   │
│ ORD-001234  John Doe    Feb 9     $2,676   Shipped  │
│ ORD-001233  Jane Smith  Feb 9     $1,234   Pending  │
│ [View] [Process] [Invoice]                           │
└──────────────────────────────────────────────────────┘
```

## Settings Page
```
GENERAL SETTINGS
- Store Name
- Store Email
- Store Phone
- Currency
- Timezone
- Language

PAYMENT GATEWAYS
- Stripe [Configure]
- PayPal [Configure]
- COD [Enable/Disable]

SHIPPING SETTINGS
- Shipping Zones
- Shipping Methods
- Rates

TAX SETTINGS
- Tax Rates by Zone
- Include tax in prices

EMAIL SETTINGS
- SMTP Configuration
- Email Templates

[Save Changes]
```

---

# 🎯 COMPONENT SPECIFICATIONS

## Button Component
```typescript
interface ButtonProps {
  variant: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size: 'sm' | 'md' | 'lg' | 'xl';
  fullWidth?: boolean;
  loading?: boolean;
  disabled?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  children: ReactNode;
  onClick?: () => void;
}
```

**Variants:**
- **Primary:** bg-primary, text-white, hover:bg-primary-600
- **Secondary:** bg-gray-200, text-gray-900, hover:bg-gray-300
- **Outline:** border-2, border-primary, text-primary, hover:bg-primary-50
- **Ghost:** text-primary, hover:bg-primary-50
- **Danger:** bg-red-600, text-white, hover:bg-red-700

**Sizes:**
- **sm:** px-3, py-1.5, text-sm
- **md:** px-4, py-2, text-base
- **lg:** px-6, py-3, text-lg
- **xl:** px-8, py-4, text-xl

## Input Component
```typescript
interface InputProps {
  type: 'text' | 'email' | 'password' | 'number' | 'tel';
  label?: string;
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}
```

**Styling:**
```css
.input {
  width: 100%;
  px: 1rem;
  py: 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 0.5rem;
  transition: all 200ms;
}

.input:focus {
  outline: none;
  border-color: primary;
  ring: 2px primary;
}

.input:error {
  border-color: #ef4444;
}
```

## Modal Component
```typescript
interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  children: ReactNode;
}
```

**Structure:**
```
[Overlay - backdrop-blur]
  [Modal Container - centered]
    [Header]
      [Title]
      [Close X]
    [Body]
      {children}
    [Footer]
      [Actions]
```

---

# 🚀 IMPLEMENTATION CHECKLIST

## Phase 1: Foundation (Week 1)
- [ ] Setup project with Vite + React + TypeScript
- [ ] Configure Tailwind CSS
- [ ] Setup Redux Toolkit
- [ ] Create file structure
- [ ] Setup routing
- [ ] Create design tokens (colors, spacing, typography)

## Phase 2: Common Components (Week 2)
- [ ] Button component
- [ ] Input component
- [ ] Select component
- [ ] Modal component
- [ ] Toast component
- [ ] Card component
- [ ] Breadcrumb component
- [ ] Pagination component

## Phase 3: Layout Components (Week 3)
- [ ] Header with all variations
- [ ] Footer
- [ ] Mega menu
- [ ] Mobile menu drawer
- [ ] Sidebar
- [ ] Container

## Phase 4: Product Components (Week 4)
- [ ] Product card (grid & list)
- [ ] Product gallery
- [ ] Product filters
- [ ] Product sort
- [ ] Quick view modal
- [ ] Reviews section

## Phase 5: Customer Pages (Weeks 5-7)
- [ ] Homepage (all 5 layouts)
- [ ] Product listing page
- [ ] Product detail page
- [ ] Cart page
- [ ] Checkout flow
- [ ] Order confirmation
- [ ] Order tracking
- [ ] Account dashboard
- [ ] Wishlist page

## Phase 6: Admin Panel (Weeks 8-9)
- [ ] Admin layout
- [ ] Dashboard
- [ ] Products management
- [ ] Orders management
- [ ] Customers management
- [ ] Settings

## Phase 7: Integration & Testing (Week 10)
- [ ] API integration (mock services)
- [ ] Form validation
- [ ] Error handling
- [ ] Loading states
- [ ] Responsive testing
- [ ] Cross-browser testing
- [ ] Performance optimization

---

# 📝 CODING STANDARDS

## TypeScript
```typescript
// Use interfaces for props
interface ProductCardProps {
  product: Product;
  onAddToCart: (id: string) => void;
}

// Use type for unions
type ButtonVariant = 'primary' | 'secondary' | 'outline';

// Explicit return types
const formatPrice = (price: number): string => {
  return `$${price.toFixed(2)}`;
};
```

## React Components
```typescript
// Functional components with TypeScript
const ProductCard: React.FC = ({ product, onAddToCart }) => {
  // Hooks at top
  const [quantity, setQuantity] = useState(1);
  
  // Event handlers
  const handleAddToCart = () => {
    onAddToCart(product.id);
  };
  
  // Render
  return (
    
      {/* JSX */}
    
  );
};
```

## Tailwind Usage
```html


  Add to Cart




```

## File Naming
- Components: PascalCase (`ProductCard.tsx`)
- Utilities: camelCase (`formatPrice.ts`)
- Constants: UPPER_SNAKE_CASE (`API_ENDPOINTS.ts`)
- Styles: kebab-case (`button-variants.css`)

---

# 🎨 ANIMATIONS & TRANSITIONS

```css
/* Fade In */
@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

/* Slide In */
@