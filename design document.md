# E-COMMERCE PLATFORM - ULTRA DETAILED IMPLEMENTATION PROMPT
## Complete Specification for AI Agents - Zero Assumptions

---

## 🎯 OBJECTIVE

Build a production-ready e-commerce platform with:
- **Frontend:** React 19 + TypeScript + Tailwind CSS + Redux Toolkit
- **Backend:** Assumed ready (APIs only, no implementation)
- **Features:** All 160 sections from specification
- **Quality:** Production-grade, pixel-perfect, fully responsive

**⚠️ CRITICAL:** This is FRONTEND ONLY. Do NOT implement backend/database.

---

# 📁 COMPLETE FILE STRUCTURE

```
ecommerce-platform/
│
├── public/
│   ├── index.html                        # Main HTML file
│   ├── favicon.ico
│   ├── logo.svg
│   ├── manifest.json
│   └── assets/
│       ├── images/                       # Product images, banners
│       ├── icons/                        # UI icons
│       └── fonts/                        # Custom fonts
│
├── src/
│   ├── main.tsx                          # Application entry point
│   ├── App.tsx                           # Root component with routing
│   ├── vite-env.d.ts                     # Vite type definitions
│   │
│   ├── config/
│   │   ├── constants.ts                  # App-wide constants
│   │   ├── api.config.ts                 # API base URLs and endpoints
│   │   ├── theme.config.ts               # Theme configurations (10+ themes)
│   │   ├── routes.config.ts              # Route definitions
│   │   └── env.ts                        # Environment variable helpers
│   │
│   ├── types/
│   │   ├── index.ts                      # Export all types
│   │   ├── product.types.ts              # Product, Variant, Addon types
│   │   ├── user.types.ts                 # User, Address, Profile types
│   │   ├── order.types.ts                # Order, OrderItem types
│   │   ├── cart.types.ts                 # Cart, CartItem types
│   │   ├── payment.types.ts              # Payment method, transaction types
│   │   ├── shipping.types.ts             # Shipping method, zone types
│   │   ├── review.types.ts               # Review, Rating types
│   │   ├── coupon.types.ts               # Coupon, Discount types
│   │   └── common.types.ts               # Generic types (Pagination, etc.)
│   │
│   ├── store/
│   │   ├── index.ts                      # Redux store configuration
│   │   ├── hooks.ts                      # Typed useDispatch, useSelector
│   │   ├── slices/
│   │   │   ├── authSlice.ts              # Authentication state
│   │   │   ├── cartSlice.ts              # Shopping cart state
│   │   │   ├── productsSlice.ts          # Products catalog state
│   │   │   ├── ordersSlice.ts            # User orders state
│   │   │   ├── wishlistSlice.ts          # Wishlist state
│   │   │   ├── compareSlice.ts           # Product comparison state
│   │   │   ├── checkoutSlice.ts          # Checkout flow state
│   │   │   ├── themeSlice.ts             # UI theme state
│   │   │   ├── searchSlice.ts            # Search state
│   │   │   └── uiSlice.ts                # UI state (modals, drawers)
│   │   └── middleware/
│   │       ├── logger.ts                 # Redux logger middleware
│   │       └── errorHandler.ts           # Error handling middleware
│   │
│   ├── api/
│   │   ├── client.ts                     # Axios instance configuration
│   │   ├── endpoints.ts                  # API endpoint URLs
│   │   ├── services/
│   │   │   ├── auth.service.ts           # Login, register, logout
│   │   │   ├── products.service.ts       # Product CRUD operations
│   │   │   ├── cart.service.ts           # Cart operations
│   │   │   ├── orders.service.ts         # Order operations
│   │   │   ├── payment.service.ts        # Payment processing
│   │   │   ├── shipping.service.ts       # Shipping calculations
│   │   │   ├── reviews.service.ts        # Reviews CRUD
│   │   │   ├── wishlist.service.ts       # Wishlist operations
│   │   │   ├── user.service.ts           # User profile operations
│   │   │   └── search.service.ts         # Search operations
│   │   └── interceptors/
│   │       ├── auth.interceptor.ts       # Add auth token to requests
│   │       └── error.interceptor.ts      # Global error handling
│   │
│   ├── components/
│   │   ├── common/                       # Reusable UI components
│   │   │   ├── Button/
│   │   │   │   ├── Button.tsx
│   │   │   │   ├── Button.types.ts
│   │   │   │   ├── Button.module.css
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
│   │   │   ├── Loader/
│   │   │   ├── Alert/
│   │   │   ├── Toast/
│   │   │   ├── Pagination/
│   │   │   ├── Breadcrumb/
│   │   │   ├── Tabs/
│   │   │   ├── Accordion/
│   │   │   ├── Avatar/
│   │   │   ├── Rating/
│   │   │   └── ImageUpload/
│   │   │
│   │   ├── layout/                       # Layout components
│   │   │   ├── Header/
│   │   │   │   ├── Header.tsx            # Main header container
│   │   │   │   ├── TopBar.tsx            # Top announcement bar
│   │   │   │   ├── MainNav.tsx           # Main navigation
│   │   │   │   ├── MegaMenu.tsx          # Categories mega menu
│   │   │   │   ├── SearchBar.tsx         # Search with autocomplete
│   │   │   │   ├── CartIcon.tsx          # Cart icon with badge
│   │   │   │   ├── UserMenu.tsx          # User account dropdown
│   │   │   │   └── MobileMenu.tsx        # Mobile hamburger menu
│   │   │   ├── Footer/
│   │   │   │   ├── Footer.tsx            # Main footer container
│   │   │   │   ├── FooterLinks.tsx       # Footer link columns
│   │   │   │   ├── Newsletter.tsx        # Newsletter signup
│   │   │   │   └── SocialLinks.tsx       # Social media links
│   │   │   ├── Sidebar/
│   │   │   │   ├── Sidebar.tsx
│   │   │   │   └── SidebarMenu.tsx
│   │   │   └── Container/
│   │   │       └── Container.tsx         # Max-width container
│   │   │
│   │   ├── product/                      # Product-related components
│   │   │   ├── ProductCard/
│   │   │   │   ├── ProductCard.tsx       # Product card component
│   │   │   │   ├── ProductCardGrid.tsx   # Grid layout variant
│   │   │   │   ├── ProductCardList.tsx   # List layout variant
│   │   │   │   └── QuickView.tsx         # Quick view modal
│   │   │   ├── ProductGallery/
│   │   │   │   ├── ProductGallery.tsx    # Image gallery
│   │   │   │   ├── ImageZoom.tsx         # Zoom functionality
│   │   │   │   ├── Lightbox.tsx          # Full-screen image view
│   │   │   │   └── VideoPlayer.tsx       # Product video player
│   │   │   ├── ProductInfo/
│   │   │   │   ├── ProductInfo.tsx       # Product details
│   │   │   │   ├── PriceDisplay.tsx      # Price with discount
│   │   │   │   └── StockStatus.tsx       # Stock availability
│   │   │   ├── ProductVariants/
│   │   │   │   ├── ColorSelector.tsx     # Color options
│   │   │   │   ├── SizeSelector.tsx      # Size options
│   │   │   │   └── VariantPicker.tsx     # Generic variant picker
│   │   │   ├── ProductAddons/
│   │   │   │   └── AddonsList.tsx        # Frequently bought together
│   │   │   ├── ProductBundles/
│   │   │   │   └── BundleSelector.tsx    # Product bundles
│   │   │   ├── ProductReviews/
│   │   │   │   ├── ReviewsList.tsx       # Reviews display
│   │   │   │   ├── ReviewForm.tsx        # Write review form
│   │   │   │   ├── ReviewSummary.tsx     # Rating breakdown
│   │   │   │   └── ReviewItem.tsx        # Single review component
│   │   │   ├── ProductFilters/
│   │   │   │   ├── FilterSidebar.tsx     # Main filter container
│   │   │   │   ├── PriceRangeFilter.tsx  # Price slider
│   │   │   │   ├── CategoryFilter.tsx    # Category checkboxes
│   │   │   │   ├── BrandFilter.tsx       # Brand checkboxes
│   │   │   │   └── RatingFilter.tsx      # Rating filter
│   │   │   ├── ProductSort/
│   │   │   │   └── SortDropdown.tsx      # Sort options
│   │   │   └── RelatedProducts/
│   │   │       └── RelatedProducts.tsx   # Related products carousel
│   │   │
│   │   ├── cart/                         # Cart components
│   │   │   ├── CartItem/
│   │   │   │   ├── CartItem.tsx          # Single cart item
│   │   │   │   └── QuantitySelector.tsx  # +/- quantity buttons
│   │   │   ├── CartSummary/
│   │   │   │   └── CartSummary.tsx       # Order summary sidebar
│   │   │   ├── CartDrawer/
│   │   │   │   └── CartDrawer.tsx        # Slide-out cart
│   │   │   ├── CouponInput/
│   │   │   │   └── CouponInput.tsx       # Coupon code input
│   │   │   └── CartUpsells/
│   │   │       └── RecommendedProducts.tsx
│   │   │
│   │   ├── checkout/                     # Checkout components
│   │   │   ├── CheckoutSteps/
│   │   │   │   ├── StepIndicator.tsx     # Progress indicator
│   │   │   │   └── StepNavigation.tsx    # Back/Continue buttons
│   │   │   ├── ShippingForm/
│   │   │   │   ├── ShippingForm.tsx      # Shipping address form
│   │   │   │   └── ShippingMethodSelector.tsx
│   │   │   ├── BillingForm/
│   │   │   │   └── BillingForm.tsx       # Billing address form
│   │   │   ├── PaymentForm/
│   │   │   │   ├── PaymentForm.tsx       # Payment method selection
│   │   │   │   ├── CreditCardForm.tsx    # Card input fields
│   │   │   │   └── PaymentMethodCard.tsx # Payment option card
│   │   │   ├── OrderReview/
│   │   │   │   └── OrderReview.tsx       # Final review before placing
│   │   │   └── AddressAutocomplete/
│   │   │       └── AddressAutocomplete.tsx # Google Places autocomplete
│   │   │
│   │   ├── user/                         # User account components
│   │   │   ├── LoginForm/
│   │   │   │   └── LoginForm.tsx         # Login form
│   │   │   ├── RegisterForm/
│   │   │   │   └── RegisterForm.tsx      # Registration form
│   │   │   ├── ProfileForm/
│   │   │   │   └── ProfileForm.tsx       # Edit profile
│   │   │   ├── AddressForm/
│   │   │   │   └── AddressForm.tsx       # Add/edit address
│   │   │   ├── PasswordChange/
│   │   │   │   └── PasswordChange.tsx    # Change password
│   │   │   └── OrderCard/
│   │   │       └── OrderCard.tsx         # Order history card
│   │   │
│   │   └── admin/                        # Admin panel components
│   │       ├── Dashboard/
│   │       │   ├── StatsCard.tsx         # Statistics card
│   │       │   ├── RevenueChart.tsx      # Revenue graph
│   │       │   └── RecentOrders.tsx      # Recent orders list
│   │       ├── ProductManager/
│   │       │   ├── ProductList.tsx       # Products table
│   │       │   ├── ProductForm.tsx       # Add/edit product
│   │       │   └── ProductImageUpload.tsx
│   │       ├── OrderManager/
│   │       │   ├── OrdersList.tsx        # Orders table
│   │       │   ├── OrderDetails.tsx      # Order details view
│   │       │   └── OrderStatusUpdate.tsx # Update order status
│   │       ├── CustomerManager/
│   │       │   └── CustomersList.tsx     # Customers table
│   │       ├── Analytics/
│   │       │   └── AnalyticsDashboard.tsx
│   │       └── Settings/
│   │           └── SettingsForm.tsx      # Store settings
│   │
│   ├── pages/                            # Page components
│   │   ├── Home/
│   │   │   ├── HomePage.tsx              # Main homepage container
│   │   │   ├── HeroSection.tsx           # Hero banner
│   │   │   ├── FeaturedCategories.tsx    # Category grid
│   │   │   ├── FeaturedProducts.tsx      # Products carousel
│   │   │   ├── BenefitsBar.tsx           # Features (shipping, etc.)
│   │   │   ├── Testimonials.tsx          # Customer reviews
│   │   │   └── layouts/                  # Homepage layout variants
│   │   │       ├── Layout1.tsx           # Full-width hero
│   │   │       ├── Layout2.tsx           # Split hero
│   │   │       ├── Layout3.tsx           # Minimal hero
│   │   │       ├── Layout4.tsx           # Carousel hero
│   │   │       └── Layout5.tsx           # Video hero
│   │   │
│   │   ├── Products/
│   │   │   ├── ProductListPage.tsx       # Product listing with filters
│   │   │   ├── ProductDetailPage.tsx     # Product detail page
│   │   │   ├── CategoryPage.tsx          # Category browse page
│   │   │   ├── BrandPage.tsx             # Brand page
│   │   │   ├── SearchResultsPage.tsx     # Search results
│   │   │   └── ComparisonPage.tsx        # Product comparison
│   │   │
│   │   ├── Cart/
│   │   │   ├── CartPage.tsx              # Shopping cart page
│   │   │   └── AbandonedCartPage.tsx     # Cart recovery page
│   │   │
│   │   ├── Checkout/
│   │   │   ├── CheckoutPage.tsx          # Main checkout container
│   │   │   ├── PaymentPage.tsx           # Payment step
│   │   │   ├── OrderConfirmationPage.tsx # Order success page
│   │   │   └── OrderTrackingPage.tsx     # Track order page
│   │   │
│   │   ├── Account/
│   │   │   ├── DashboardPage.tsx         # Account dashboard
│   │   │   ├── OrderHistoryPage.tsx      # Order history
│   │   │   ├── OrderDetailPage.tsx       # Single order details
│   │   │   ├── AddressBookPage.tsx       # Saved addresses
│   │   │   ├── WishlistPage.tsx          # Wishlist page
│   │   │   ├── ProfilePage.tsx           # Edit profile
│   │   │   ├── SecurityPage.tsx          # Password & security
│   │   │   └── NotificationsPage.tsx     # Notification preferences
│   │   │
│   │   ├── Auth/
│   │   │   ├── LoginPage.tsx             # Login page
│   │   │   ├── RegisterPage.tsx          # Registration page
│   │   │   ├── ForgotPasswordPage.tsx    # Forgot password
│   │   │   └── ResetPasswordPage.tsx     # Reset password
│   │   │
│   │   ├── Static/
│   │   │   ├── AboutPage.tsx             # About us
│   │   │   ├── ContactPage.tsx           # Contact form
│   │   │   ├── FAQPage.tsx               # FAQ accordion
│   │   │   ├── TermsPage.tsx             # Terms & conditions
│   │   │   ├── PrivacyPage.tsx           # Privacy policy
│   │   │   └── ShippingInfoPage.tsx      # Shipping information
│   │   │
│   │   ├── Error/
│   │   │   ├── NotFoundPage.tsx          # 404 page
│   │   │   └── ErrorPage.tsx             # Generic error page
│   │   │
│   │   └── Admin/
│   │       ├── AdminDashboard.tsx        # Admin homepage
│   │       ├── ProductsManagement.tsx    # Manage products
│   │       ├── OrdersManagement.tsx      # Manage orders
│   │       ├── CustomersManagement.tsx   # Manage customers
│   │       ├── InventoryManagement.tsx   # Inventory tracking
│   │       ├── CouponsManagement.tsx     # Manage coupons
│   │       ├── ReviewsManagement.tsx     # Moderate reviews
│   │       ├── ReportsPage.tsx           # Analytics reports
│   │       ├── SettingsPage.tsx          # Store settings
│   │       └── AdminLayout.tsx           # Admin layout wrapper
│   │
│   ├── hooks/                            # Custom React hooks
│   │   ├── useAuth.ts                    # Authentication hook
│   │   ├── useCart.ts                    # Cart operations hook
│   │   ├── useProducts.ts                # Products data hook
│   │   ├── useOrders.ts                  # Orders data hook
│   │   ├── useWishlist.ts                # Wishlist operations hook
│   │   ├── useDebounce.ts                # Debounce hook
│   │   ├── useLocalStorage.ts            # LocalStorage hook
│   │   ├── useMediaQuery.ts              # Responsive breakpoints hook
│   │   ├── useIntersectionObserver.ts    # Lazy loading hook
│   │   ├── useClickOutside.ts            # Click outside hook
│   │   ├── useScrollLock.ts              # Scroll lock hook (modals)
│   │   └── useForm.ts                    # Form handling hook
│   │
│   ├── utils/                            # Utility functions
│   │   ├── formatters.ts                 # Price, date, number formatting
│   │   ├── validators.ts                 # Form validation functions
│   │   ├── helpers.ts                    # General helper functions
│   │   ├── constants.ts                  # App constants
│   │   ├── storage.ts                    # LocalStorage helpers
│   │   ├── analytics.ts                  # Analytics tracking
│   │   ├── seo.ts                        # SEO utilities
│   │   └── performance.ts                # Performance monitoring
│   │
│   ├── styles/                           # Global styles
│   │   ├── index.css                     # Global CSS
│   │   ├── tailwind.css                  # Tailwind imports
│   │   ├── themes/                       # Theme configurations
│   │   │   ├── default.ts                # Default theme
│   │   │   ├── dark.ts                   # Dark theme
│   │   │   ├── blue.ts                   # Blue theme
│   │   │   ├── green.ts                  # Green theme
│   │   │   ├── purple.ts                 # Purple theme
│   │   │   ├── red.ts                    # Red theme
│   │   │   ├── orange.ts                 # Orange theme
│   │   │   ├── pink.ts                   # Pink theme
│   │   │   ├── teal.ts                   # Teal theme
│   │   │   └── indigo.ts                 # Indigo theme
│   │   ├── animations.css                # CSS animations
│   │   └── variables.css                 # CSS custom properties
│   │
│   ├── routes/                           # Routing configuration
│   │   ├── index.tsx                     # Main route configuration
│   │   ├── ProtectedRoute.tsx            # Auth-required routes
│   │   ├── AdminRoute.tsx                # Admin-only routes
│   │   └── PublicRoute.tsx               # Public routes
│   │
│   ├── contexts/                         # React contexts
│   │   ├── ThemeContext.tsx              # Theme provider
│   │   ├── AuthContext.tsx               # Auth provider
│   │   └── CartContext.tsx               # Cart provider
│   │
│   └── tests/                            # Test files
│       ├── setup.ts                      # Test setup
│       ├── utils/                        # Test utilities
│       │   ├── test-utils.tsx            # Testing library wrappers
│       │   └── mocks.ts                  # Mock data
│       └── __mocks__/                    # Module mocks
│           ├── axios.ts
│           └── localStorage.ts
│
├── .env.example                          # Environment variables template
├── .env.local                            # Local environment variables
├── .gitignore                            # Git ignore file
├── package.json                          # Dependencies
├── tsconfig.json                         # TypeScript configuration
├── vite.config.ts                        # Vite configuration
├── tailwind.config.js                    # Tailwind CSS configuration
├── postcss.config.js                     # PostCSS configuration
├── eslint.config.js                      # ESLint configuration
├── prettier.config.js                    # Prettier configuration
├── vitest.config.ts                      # Vitest configuration
└── README.md                             # Project documentation
```

---


# 🎨 DESIGN SYSTEM - COMPLETE SPECIFICATION

## Color Palette

### Default Theme
```typescript
export const colors = {
  primary: {
    50: '#eff6ff',
    100: '#dbeafe',
    200: '#bfdbfe',
    300: '#93c5fd',
    400: '#60a5fa',
    500: '#3b82f6',  // Main primary color
    600: '#2563eb',
    700: '#1d4ed8',
    800: '#1e40af',
    900: '#1e3a8a',
  },
  secondary: {
    50: '#faf5ff',
    100: '#f3e8ff',
    200: '#e9d5ff',
    300: '#d8b4fe',
    400: '#c084fc',
    500: '#a855f7',  // Main secondary color
    600: '#9333ea',
    700: '#7e22ce',
    800: '#6b21a8',
    900: '#581c87',
  },
  success: '#10b981',
  warning: '#f59e0b',
  error: '#ef4444',
  info: '#3b82f6',
  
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
};
```

### 10 Theme Variations
Each theme has complete color mapping for:
- Primary colors (50-900 shades)
- Secondary colors
- Success/Warning/Error/Info
- Background colors
- Text colors
- Border colors

**Available themes:** Default (Blue), Dark, Green, Purple, Red, Orange, Pink, Teal, Indigo, Amber

## Typography System

```css
/* Font Families */
--font-sans: 'Inter', -apple-system, BlinkMacSystemFont, system-ui, sans-serif;
--font-serif: 'Georgia', serif;
--font-mono: 'Fira Code', 'Consolas', monospace;

/* Font Sizes */
--text-xs: 0.75rem;      /* 12px */
--text-sm: 0.875rem;     /* 14px */
--text-base: 1rem;       /* 16px */
--text-lg: 1.125rem;     /* 18px */
--text-xl: 1.25rem;      /* 20px */
--text-2xl: 1.5rem;      /* 24px */
--text-3xl: 1.875rem;    /* 30px */
--text-4xl: 2.25rem;     /* 36px */
--text-5xl: 3rem;        /* 48px */
--text-6xl: 3.75rem;     /* 60px */
--text-7xl: 4.5rem;      /* 72px */

/* Font Weights */
--font-thin: 100;
--font-light: 300;
--font-normal: 400;
--font-medium: 500;
--font-semibold: 600;
--font-bold: 700;
--font-extrabold: 800;
--font-black: 900;

/* Line Heights */
--leading-none: 1;
--leading-tight: 1.25;
--leading-snug: 1.375;
--leading-normal: 1.5;
--leading-relaxed: 1.625;
--leading-loose: 2;
```

## Spacing Scale

```css
/* Tailwind Spacing Scale (use these values) */
--spacing-0: 0px;
--spacing-1: 0.25rem;    /* 4px */
--spacing-2: 0.5rem;     /* 8px */
--spacing-3: 0.75rem;    /* 12px */
--spacing-4: 1rem;       /* 16px */
--spacing-5: 1.25rem;    /* 20px */
--spacing-6: 1.5rem;     /* 24px */
--spacing-8: 2rem;       /* 32px */
--spacing-10: 2.5rem;    /* 40px */
--spacing-12: 3rem;      /* 48px */
--spacing-16: 4rem;      /* 64px */
--spacing-20: 5rem;      /* 80px */
--spacing-24: 6rem;      /* 96px */
--spacing-32: 8rem;      /* 128px */
--spacing-40: 10rem;     /* 160px */
--spacing-48: 12rem;     /* 192px */
--spacing-56: 14rem;     /* 224px */
--spacing-64: 16rem;     /* 256px */
```

## Responsive Breakpoints

```typescript
export const breakpoints = {
  sm: '640px',    // Small devices (landscape phones)
  md: '768px',    // Medium devices (tablets)
  lg: '1024px',   // Large devices (desktops)
  xl: '1280px',   // Extra large devices (large desktops)
  '2xl': '1536px', // 2X Extra large devices
};

// Usage in Tailwind
// sm:class-name   → applies at 640px and above
// md:class-name   → applies at 768px and above
// lg:class-name   → applies at 1024px and above
// xl:class-name   → applies at 1280px and above
// 2xl:class-name  → applies at 1536px and above
```

---

# 🧭 HEADER & NAVIGATION - ULTRA DETAILED

## Header Structure (3-Tier)

###Tier 1: Top Bar
**Height:** 40px  
**Background:** bg-gray-900  
**Text Color:** text-white  
**Font Size:** text-sm  
**Padding:** px-4 sm:px-8

```
┌─────────────────────────────────────────────────────────────────┐
│ 📍 Chennai, TN | 📞 1800-123-4567 | 💬 Help  [Lang▾] [USD▾] Track│
└─────────────────────────────────────────────────────────────────┘
```

**Left Section (flex items-center gap-6):**
- Location dropdown
  - Icon: MapPin from lucide-react
  - Text: "Chennai, Tamil Nadu"
  - Dropdown shows top cities
  - Modal for all locations

- Phone number
  - Icon: Phone
  - Text: "1800-123-4567"
  - Clickable: `tel:18001234567`

- Help link
  - Icon: HelpCircle
  - Text: "Help"
  - Links to: /help

**Right Section (flex items-center gap-4):**
- Language selector
  - Icon: Globe
  - Current: "English"
  - Options: English, Hindi, Tamil, etc.

- Currency selector
  - Icon: DollarSign
  - Current: "USD"
  - Options: USD, EUR, GBP, INR, etc.

- Track Order
  - Text: "Track Order"
  - Links to: /track-order

### Tier 2: Main Header
**Height:** 80px  
**Background:** bg-white  
**Border Bottom:** border-b border-gray-200  
**Padding:** px-4 sm:px-8  
**Position:** sticky top-0 z-50

```
┌─────────────────────────────────────────────────────────────────┐
│ [LOGO]        [SEARCH BAR........................]  🛒(3) 👤   │
└─────────────────────────────────────────────────────────────────┘
```

**Logo Section (width: 200px):**
```tsx
<Link to="/" className="flex items-center gap-2">
  <img src="/logo.svg" alt="Store Logo" className="h-10" />
  <span className="text-2xl font-bold text-primary">YourStore</span>
</Link>
```

**Search Bar (flex-1, max-w-2xl, mx-8):**
```tsx
<div className="relative">
  <input 
    type="text"
    placeholder="Search products..."
    className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-primary"
  />
  <button className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-primary rounded-full text-white">
    <Search className="w-5 h-5" />
  </button>
  
  {/* Autocomplete Dropdown (shows on focus) */}
  {showAutocomplete && (
    <div className="absolute top-full mt-2 w-full bg-white rounded-lg shadow-lg border">
      {/* Recent searches */}
      {/* Popular searches */}
      {/* Search results */}
    </div>
  )}
</div>
```

**Right Icons (flex items-center gap-6):**

1. **Cart Icon:**
```tsx
<Link to="/cart" className="relative">
  <ShoppingCart className="w-6 h-6 text-gray-700" />
  {cartCount > 0 && (
    <span className="absolute -top-2 -right-2 bg-primary text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
      {cartCount}
    </span>
  )}
</Link>
```

2. **User Menu:**
```tsx
<div className="relative">
  <button onClick={toggleUserMenu} className="flex items-center gap-2">
    <User className="w-6 h-6 text-gray-700" />
    <ChevronDown className="w-4 h-4" />
  </button>
  
  {showUserMenu && (
    <div className="absolute right-0 mt-2 w-64 bg-white rounded-lg shadow-lg border py-2">
      {isAuthenticated ? (
        <>
          <div className="px-4 py-3 border-b">
            <p className="font-medium">John Doe</p>
            <p className="text-sm text-gray-500">john@email.com</p>
          </div>
          <Link to="/account" className="block px-4 py-2 hover:bg-gray-50">
            <User className="inline w-4 h-4 mr-2" />
            My Account
          </Link>
          <Link to="/orders" className="block px-4 py-2 hover:bg-gray-50">
            <Package className="inline w-4 h-4 mr-2" />
            Orders
          </Link>
          <Link to="/wishlist" className="block px-4 py-2 hover:bg-gray-50">
            <Heart className="inline w-4 h-4 mr-2" />
            Wishlist
          </Link>
          <hr className="my-2" />
          <button onClick={handleLogout} className="block w-full text-left px-4 py-2 hover:bg-gray-50 text-red-600">
            <LogOut className="inline w-4 h-4 mr-2" />
            Logout
          </button>
        </>
      ) : (
        <>
          <Link to="/login" className="block px-4 py-2 hover:bg-gray-50">
            Login
          </Link>
          <Link to="/register" className="block px-4 py-2 hover:bg-gray-50">
            Create Account
          </Link>
        </>
      )}
    </div>
  )}
</div>
```

3. **Mobile Menu Button (< md):**
```tsx
<button onClick={toggleMobileMenu} className="md:hidden">
  <Menu className="w-6 h-6" />
</button>
```

### Tier 3: Navigation Bar
**Height:** 56px  
**Background:** bg-white  
**Border Top:** border-t border-gray-200  
**Padding:** px-4 sm:px-8

```
┌─────────────────────────────────────────────────────────────────┐
│ Home | Categories▾ | 🔥Deals | New Arrivals | Brands▾ | Blog   │
└─────────────────────────────────────────────────────────────────┘
```

**Navigation Items:**
```tsx
<nav className="flex items-center gap-8">
  <Link to="/" className="font-medium hover:text-primary">
    Home
  </Link>
  
  <div className="relative group">
    <button className="flex items-center gap-1 font-medium hover:text-primary">
      Categories
      <ChevronDown className="w-4 h-4" />
    </button>
    {/* Mega Menu - see below */}
  </div>
  
  <Link to="/deals" className="flex items-center gap-2 font-medium hover:text-primary">
    <Flame className="w-4 h-4 text-red-500" />
    <span className="text-red-600">Deals</span>
    <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">Hot</span>
  </Link>
  
  <Link to="/new-arrivals" className="font-medium hover:text-primary">
    New Arrivals
  </Link>
  
  <div className="relative group">
    <button className="flex items-center gap-1 font-medium hover:text-primary">
      Brands
      <ChevronDown className="w-4 h-4" />
    </button>
    {/* Brands Dropdown */}
  </div>
  
  <Link to="/blog" className="font-medium hover:text-primary">
    Blog
  </Link>
</nav>
```

## Mega Menu (Categories)

**Trigger:** Hover or click on "Categories"  
**Width:** 100% (max-width: 1200px)  
**Position:** Absolute, top: 100%  
**Background:** bg-white  
**Shadow:** shadow-2xl  
**Padding:** p-8  
**Animation:** fadeIn 200ms

```
┌──────────────────────────────────────────────────────────────────┐
│  ELECTRONICS        MEN'S FASHION     WOMEN'S FASHION   [Image]  │
│  • Laptops          • Shirts          • Dresses                  │
│  • Phones           • Pants           • Tops                     │
│  • Tablets          • Shoes           • Skirts                   │
│  • Cameras          • Accessories     • Shoes                    │
│  • Headphones       • Watches         • Bags                     │
│  • Gaming           • Jackets         • Jewelry                  │
│                                                                   │
│  HOME & LIVING      SPORTS & FITNESS  BEAUTY & HEALTH            │
│  • Furniture        • Fitness Equip.  • Makeup                   │
│  • Decor            • Sports Gear     • Skincare                 │
│  • Kitchen          • Yoga            • Fragrance                │
│  • Bedding          • Outdoor         • Haircare                 │
│  • Lighting         • Athletic Wear   • Bath & Body              │
│                                                                   │
│  [View All Categories →]                                         │
└──────────────────────────────────────────────────────────────────┘
```

**Implementation:**
```tsx
<div className="absolute left-0 right-0 top-full mt-0 bg-white shadow-2xl border-t opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
  <div className="container mx-auto max-w-7xl px-8 py-8">
    <div className="grid grid-cols-6 gap-8">
      {/* Column 1: Electronics */}
      <div>
        <h3 className="font-bold text-lg mb-4 text-primary">Electronics</h3>
        <ul className="space-y-2">
          <li><Link to="/category/laptops" className="text-sm hover:text-primary">Laptops</Link></li>
          <li><Link to="/category/phones" className="text-sm hover:text-primary">Phones</Link></li>
          <li><Link to="/category/tablets" className="text-sm hover:text-primary">Tablets</Link></li>
          <li><Link to="/category/cameras" className="text-sm hover:text-primary">Cameras</Link></li>
          <li><Link to="/category/headphones" className="text-sm hover:text-primary">Headphones</Link></li>
          <li><Link to="/category/gaming" className="text-sm hover:text-primary">Gaming</Link></li>
        </ul>
      </div>
      
      {/* Repeat for other columns */}
      
      {/* Featured Image Column */}
      <div className="col-span-2">
        <img 
          src="/images/mega-menu-banner.jpg" 
          alt="Featured Category" 
          className="w-full h-full object-cover rounded-lg"
        />
      </div>
    </div>
    
    <div className="mt-6 pt-6 border-t">
      <Link to="/categories" className="text-primary font-medium flex items-center gap-2">
        View All Categories
        <ArrowRight className="w-4 h-4" />
      </Link>
    </div>
  </div>
</div>
```

## Mobile Header (< 768px)

```
┌─────────────────────────────────┐
│ ☰  [LOGO]        🛒(3)  👤      │
├─────────────────────────────────┤
│ [Search.................] 🔍   │
└─────────────────────────────────┘
```

**Mobile Menu Drawer:**
- Slides from left
- Full height overlay
- Width: 280px or 80vw
- Background: white
- Backdrop: bg-black/50

```tsx
<div className={`fixed inset-0 z-50 ${isOpen ? '' : 'hidden'}`}>
  {/* Backdrop */}
  <div className="absolute inset-0 bg-black/50" onClick={close}></div>
  
  {/* Drawer */}
  <div className="absolute left-0 top-0 bottom-0 w-80 bg-white shadow-2xl overflow-y-auto">
    {/* Header */}
    <div className="p-4 border-b flex items-center justify-between">
      <h2 className="text-xl font-bold">Menu</h2>
      <button onClick={close}>
        <X className="w-6 h-6" />
      </button>
    </div>
    
    {/* User Info (if logged in) */}
    {user && (
      <div className="p-4 bg-gray-50 flex items-center gap-3">
        <Avatar src={user.avatar} className="w-12 h-12" />
        <div>
          <p className="font-medium">{user.name}</p>
          <p className="text-sm text-gray-500">{user.email}</p>
        </div>
      </div>
    )}
    
    {/* Navigation */}
    <nav className="p-4">
      <Link to="/" className="block py-3 border-b">
        <Home className="inline w-5 h-5 mr-3" />
        Home
      </Link>
      
      {/* Categories Accordion */}
      <Accordion title="Categories" icon={<Grid className="w-5 h-5" />}>
        <Link to="/category/electronics" className="block py-2 pl-8">Electronics</Link>
        <Link to="/category/fashion" className="block py-2 pl-8">Fashion</Link>
        {/* ... more categories */}
      </Accordion>
      
      <Link to="/deals" className="block py-3 border-b text-red-600">
        <Flame className="inline w-5 h-5 mr-3" />
        Deals
      </Link>
      
      {/* More menu items */}
    </nav>
    
    {/* Bottom Section */}
    <div className="p-4 border-t">
      {!user ? (
        <>
          <Link to="/login" className="block w-full bg-primary text-white text-center py-3 rounded-lg mb-2">
            Login
          </Link>
          <Link to="/register" className="block w-full border border-primary text-primary text-center py-3 rounded-lg">
            Register
          </Link>
        </>
      ) : (
        <button onClick={logout} className="block w-full border border-red-500 text-red-500 text-center py-3 rounded-lg">
          Logout
          </button>
      )}
    </div>
  </div>
</div>
```

---

# 🏠 HOMEPAGE - 5 DETAILED LAYOUTS

## Layout 1: Full-Width Hero with Grid

### Hero Section
**Container:** Full width (100vw)  
**Height:** 70vh (min: 500px, max: 800px)  
**Background:** Image with overlay  
**Overlay:** rgba(0, 0, 0, 0.4)

```tsx
<section className="relative h-[70vh] min-h-[500px] max-h-[800px] overflow-hidden">
  {/* Background Image */}
  <img 
    src="/images/hero-banner.jpg" 
    alt="Hero Banner" 
    className="absolute inset-0 w-full h-full object-cover"
  />
  
  {/* Overlay */}
  <div className="absolute inset-0 bg-black/40"></div>
  
  {/* Content */}
  <div className="relative h-full flex items-center justify-center text-center px-4">
    <div className="max-w-4xl">
      <h1 className="text-6xl md:text-7xl font-bold text-white mb-6">
        Summer Sale
      </h1>
      <p className="text-2xl md:text-3xl text-white mb-8">
        Up to 70% Off on Selected Items
      </p>
      <div className="flex flex-wrap justify-center gap-4">
        <Link 
          to="/deals" 
          className="px-8 py-4 bg-primary text-white text-lg font-semibold rounded-full hover:bg-primary-600 transition"
        >
          Shop Now
        </Link>
        <Link 
          to="/new-arrivals" 
          className="px-8 py-4 bg-white text-primary text-lg font-semibold rounded-full hover:bg-gray-100 transition"
        >
          Learn More
        </Link>
      </div>
    </div>
  </div>
  
  {/* Scroll Indicator */}
  <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
    <ChevronDown className="w-8 h-8 text-white" />
  </div>
</section>
```

### Featured Categories Section
**Spacing:** mt-24  
**Container:** max-w-7xl mx-auto px-4

```tsx
<section className="mt-24 max-w-7xl mx-auto px-4">
  <h2 className="text-3xl font-bold text-center mb-12">Shop by Category</h2>
  
  <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
    {categories.map(category => (
      <Link 
        key={category.id}
        to={`/category/${category.slug}`}
        className="group relative h-80 rounded-lg overflow-hidden"
      >
        {/* Image */}
        <img 
          src={category.image} 
          alt={category.name}
          className="w-full h-full object-cover group-hover:scale-110 transition duration-500"
        />
        
        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent"></div>
        
        {/* Text */}
        <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
          <h3 className="text-2xl font-semibold mb-2">{category.name}</h3>
          <p className="text-sm opacity-90">{category.productCount} products</p>
          <div className="mt-4 inline-flex items-center gap-2 group-hover:gap-3 transition-all">
            <span className="text-sm font-medium">Shop Now</span>
            <ArrowRight className="w-4 h-4" />
          </div>
        </div>
      </Link>
    ))}
  </div>
</section>
```

### Featured Products Carousel
**Spacing:** mt-24  
**Container:** max-w-7xl mx-auto px-4

```tsx
<section className="mt-24 max-w-7xl mx-auto px-4">
  <div className="flex items-center justify-between mb-8">
    <h2 className="text-3xl font-bold">Featured Products</h2>
    <Link to="/products" className="text-primary font-medium flex items-center gap-2 hover:gap-3 transition-all">
      View All
      <ArrowRight className="w-4 h-4" />
    </Link>
  </div>
  
  <div className="relative">
    {/* Navigation Arrows */}
    <button 
      onClick={scrollLeft}
      className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 z-10 w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center hover:bg-gray-50"
    >
      <ChevronLeft className="w-6 h-6" />
    </button>
    
    <button 
      onClick={scrollRight}
      className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 z-10 w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center hover:bg-gray-50"
    >
      <ChevronRight className="w-6 h-6" />
    </button>
    
    {/* Products Carousel */}
    <div className="overflow-x-auto scrollbar-hide scroll-smooth" ref={carouselRef}>
      <div className="flex gap-6 pb-4">
        {products.map(product => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  </div>
</section>
```

### Product Card Component
**Width:** 240px (fixed)  
**Padding:** p-4  
**Border:** border border-gray-200  
**Rounded:** rounded-lg

```tsx
<div className="w-60 flex-shrink-0 border border-gray-200 rounded-lg p-4 hover:shadow-lg transition">
  {/* Image Container */}
  <div className="relative aspect-square mb-4 overflow-hidden rounded-md group">
    <img 
      src={product.image} 
      alt={product.name}
      className="w-full h-full object-cover group-hover:scale-110 transition duration-500"
    />
    
    {/* Quick Actions (show on hover) */}
    <div className="absolute top-2 right-2 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition">
      <button 
        onClick={() => addToWishlist(product.id)}
        className="w-10 h-10 bg-white rounded-full shadow-md flex items-center justify-center hover:bg-primary hover:text-white transition"
      >
        <Heart className="w-5 h-5" />
      </button>
      <button 
        onClick={() => openQuickView(product.id)}
        className="w-10 h-10 bg-white rounded-full shadow-md flex items-center justify-center hover:bg-primary hover:text-white transition"
      >
        <Eye className="w-5 h-5" />
      </button>
    </div>
    
    {/* Badges */}
    {product.isNew && (
      <span className="absolute top-2 left-2 bg-green-500 text-white text-xs px-2 py-1 rounded-full">
        NEW
      </span>
    )}
    {product.discount > 0 && (
      <span className="absolute top-2 left-2 bg-red-500 text-white text-xs px-2 py-1 rounded-full">
        -{product.discount}%
      </span>
    )}
  </div>
  
  {/* Product Info */}
  <Link to={`/product/${product.slug}`}>
    <h3 className="font-medium text-lg line-clamp-2 mb-2 hover:text-primary transition">
      {product.name}
    </h3>
  </Link>
  
  {/* Rating */}
  <div className="flex items-center gap-1 mb-2">
    {[1,2,3,4,5].map(star => (
      <Star 
        key={star}
        className={`w-4 h-4 ${star <= product.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
      />
    ))}
    <span className="text-sm text-gray-500 ml-1">({product.reviewCount})</span>
  </div>
  
  {/* Price */}
  <div className="flex items-baseline gap-2 mb-4">
    <span className="text-2xl font-bold text-primary">
      ${product.price.toFixed(2)}
    </span>
    {product.originalPrice && (
      <span className="text-lg text-gray-500 line-through">
        ${product.originalPrice.toFixed(2)}
      </span>
    )}
  </div>
  
  {/* Stock Status */}
  <div className="flex items-center gap-2 mb-4">
    <div className={`w-2 h-2 rounded-full ${product.inStock ? 'bg-green-500' : 'bg-red-500'}`}></div>
    <span className={`text-sm ${product.inStock ? 'text-green-600' : 'text-red-600'}`}>
      {product.inStock ? 'In Stock' : 'Out of Stock'}
    </span>
  </div>
  
  {/* Add to Cart Button */}
  <button 
    onClick={() => addToCart(product.id)}
    disabled={!product.inStock}
    className="w-full py-3 bg-primary text-white font-medium rounded-lg hover:bg-primary-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition"
  >
    {product.inStock ? 'Add to Cart' : 'Out of Stock'}
  </button>
</div>
```

### Benefits Bar
**Spacing:** mt-24  
**Background:** bg-gray-100  
**Padding:** py-16

```tsx
<section className="mt-24 bg-gray-100 py-16">
  <div className="max-w-7xl mx-auto px-4">
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
      {[
        {
          icon: <Truck className="w-12 h-12 text-primary" />,
          title: 'Free Shipping',
          description: 'On orders over $50'
        },
        {
          icon: <CreditCard className="w-12 h-12 text-primary" />,
          title: 'Secure Payment',
          description: '100% safe checkout'
        },
        {
          icon: <RotateCcw className="w-12 h-12 text-primary" />,
          title: 'Easy Returns',
          description: '30-day guarantee'
        },
        {
          icon: <Headphones className="w-12 h-12 text-primary" />,
          title: '24/7 Support',
          description: 'Always here to help'
        }
      ].map((benefit, index) => (
        <div key={index} className="text-center">
          <div className="flex justify-center mb-4">
            {benefit.icon}
          </div>
          <h3 className="text-lg font-semibold mb-2">{benefit.title}</h3>
          <p className="text-sm text-gray-600">{benefit.description}</p>
        </div>
      ))}
    </div>
  </div>
</section>
```

### Testimonials Section
**Spacing:** mt-24  
**Container:** max-w-7xl mx-auto px-4

```tsx
<section className="mt-24 max-w-7xl mx-auto px-4">
  <h2 className="text-3xl font-bold text-center mb-12">What Our Customers Say</h2>
  
  <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
    {testimonials.map(testimonial => (
      <div key={testimonial.id} className="bg-white p-6 rounded-lg shadow-md">
        {/* Rating */}
        <div className="flex gap-1 mb-4">
          {[1,2,3,4,5].map(star => (
            <Star key={star} className="w-5 h-5 fill-yellow-400 text-yellow-400" />
          ))}
        </div>
        
        {/* Quote */}
        <p className="text-gray-700 italic mb-6">
          "{testimonial.quote}"
        </p>
        
        {/* Author */}
        <div className="flex items-center gap-3">
          <img 
            src={testimonial.avatar} 
            alt={testimonial.name}
            className="w-12 h-12 rounded-full object-cover"
          />
          <div>
            <p className="font-semibold">{testimonial.name}</p>
            <p className="text-sm text-gray-500">{testimonial.role}</p>
          </div>
        </div>
      </div>
    ))}
  </div>
</section>
```

### Newsletter Section
**Spacing:** mt-24  
**Background:** bg-primary  
**Padding:** py-16  
**Text:** text-white

```tsx
<section className="mt-24 bg-primary py-16">
  <div className="max-w-2xl mx-auto px-4 text-center">
    <Mail className="w-16 h-16 mx-auto mb-6 text-white" />
    <h2 className="text-3xl font-bold mb-4">Subscribe to Our Newsletter</h2>
    <p className="text-lg mb-8 opacity-90">
      Get exclusive deals and updates delivered to your inbox
    </p>
    
    <form onSubmit={handleNewsletterSubmit} className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
      <input 
        type="email"
        placeholder="Enter your email address"
        className="flex-1 px-6 py-4 rounded-full focus:outline-none focus:ring-2 focus:ring-white"
        required
      />
      <button 
        type="submit"
        className="px-8 py-4 bg-white text-primary font-semibold rounded-full hover:bg-gray-100 transition"
      >
        Subscribe
      </button>
    </form>
    
    <p className="text-sm mt-4 opacity-75">
      We respect your privacy. Unsubscribe at any time.
    </p>
  </div>
</section>
```
