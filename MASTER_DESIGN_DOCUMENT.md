# MASTER DESIGN DOCUMENT - SUPPLEMENT E-COMMERCE PLATFORM
## High-Fidelity Technical Specification & UI/UX Master Plan

---

## 🎯 VISION & OBJECTIVE
Build a world-class, production-ready e-commerce platform that rivals industry giants like Amazon and Flipkart in functionality and exceeds them in aesthetic appeal.

**Core Tech Stack:**
- **Frontend:** React 19 + TypeScript + Tailwind CSS + Redux Toolkit + Framer Motion (Animations)
- **State Management:** Redux Toolkit + RTK Query (API Layer)
- **Styling:** Tailwind CSS (Utility-first) + CSS Modules (Complex components)
- **Internationalization:** i18next + react-i18next (Zero-hardcode policy)

---

## 🛑 THE ZERO-HARDCODE POLICY (CRITICAL)
**Absolute Prohibition of Hardcoded Strings:**
- NO plain text allowed in any JSX/TSX files.
- All labels, placeholders, titles, messages, and descriptions MUST be retrieved from:
    1. **i18n JSON files:** For static UI labels (e.g., `common:addToCart`, `auth:login`).
    2. **Backend API:** For dynamic product content, banners, and categories.
    3. **Environment Variables:** For brand names, support emails, etc.

**Internalization Structure (`src/locales/`):**
```
src/locales/
├── en/
│   ├── common.json
│   ├── auth.json
│   ├── cart.json
│   └── errors.json
└── hi/
    ├── common.json
    ...
```

---

## 📁 MASTER FILE STRUCTURE
```
src/
├── api/                  # RTK Query Services
├── components/           # Atomic Design Components
│   ├── ui/               # Base UI (Button, Input, etc.)
│   ├── common/           # Shared components (Layout, Feed)
│   └── icons/            # Lucide-react wrappers
├── features/             # Domain-specific modules
│   ├── auth/             # Login, Register, Profile
│   ├── catalog/          # Products, Categories, Search
│   ├── cart/             # Shopping list management
│   ├── checkout/         # Multi-step payment flow
│   └── admin/            # Dashboard & Management
├── hooks/                # Custom reusable hooks
├── locales/              # i18n translation files
├── store/                # Redux store & Slices
├── styles/               # Global CSS & Design Tokens
└── utils/                # Helper functions (Formatting, Validation)
```

---

## 🎨 DESIGN SYSTEM & THEMING
**Theme Engine:** Supports 10+ themes (Default Blue, Dark, Glassmorphic Gold, etc.)

### 💎 Glassmorphic Design Tokens (Elite UI)
```css
:root {
  --glass-bg: rgba(255, 255, 255, 0.1);
  --glass-border: rgba(255, 255, 255, 0.2);
  --glass-blur: blur(12px);
  --glass-shadow: 0 8px 32px 0 rgba(31, 38, 135, 0.37);
  
  --primary-gold: #D4AF37;
  --secondary-black: #121212;
  --accent-white: #FFFFFF;
}
```

### 🌗 10 Theme Variations
1. **Classic Blue** (Corporate/Trust)
2. **Dark Mode** (Premium/Modern)
3. **Royal Gold** (Luxury/Supplement high-end)
4. **Emerald Green** (Organic/Health)
5. **Vibrant Orange** (Energy/Fitness)
6. **Deep Purple** (Exclusive/Tech)
7. **Minimalist Light** (Clean/Apple-style)
8. **Cyberpunk Red** (Intense/Gaming energy)
9. **Soft Teal** (Wellness/Beauty)
10. **Indigo Ocean** (Refined/Deep)

---

## 🧭 NAVIGATION & HEADER ARCHITECTURE

### 3-Tier Header System
1. **Tier 1 (Utilities):** Location, Contact, Language/Currency Switcher, Track Order.
2. **Tier 2 (Identity & Search):** Logo, Smart Autocomplete Search (AI-driven), Cart (with Live Preview), User Account.
3. **Tier 3 (Discovery):** Mega Menu (Categories), Hot Deals (Animated badge), New Arrivals, Brands, Community/Blog.

### 🚀 Smart Mega Menu
- Opens on hover with micro-animations.
- 6-column grid featuring top categories + visual banners.
- Dynamic loading: Content populated via API to ensure sync with backend categories.

---

## 🏠 HOMEPAGE LAYOUTS (5 ELITE VARIANTS)
1. **The Minimalist:** Focuses on search and high-quality imagery. Large search-centric hero.
2. **The Power Grid:** Uses a complex grid for varying content types (Deals, Recents, Trending).
3. **The Storyteller:** Long-scroll layout with full-screen videos and parallax storytelling.
4. **The Carousel Pro:** Slide-based navigation for highly active seasonal sales.
5. **The Dashboard Style:** Logged-in view showing "Welcome back [Name]", "Finish your purchase", and personalized recommendations.

---

## 🛍️ PRODUCT ECOSYSTEM

### Product Page (Ultra-Detailed)
- **Gallery:** 600x600px main view, 360° spin support, zoom-to-pixel, and lightbox.
- **Dynamic Variants:** Instant price updates when selecting Color/Size/Storage.
- **Scarcity Engine:** "Only 3 left!", "50 people viewed this today".
- **Bundles:** "Frequently Bought Together" with one-click multi-add.
- **Reviews:** Image/Video reviews with sentiment analysis highlights.

---

## 💳 CART & CHECKOUT REDEFINED
- **The Mini-Cart:** Slide-out drawer with free shipping "Progress Bar" (e.g., "Add $20 more for Free Shipping").
- **Multi-Step Checkout:** 4-stage validation (Info → Shipping → Payment → Review).
- **Fraud Prevention:** Automated address validation + signature verification checks.

---

## 📊 ADMIN CONTROL CENTER
- **Real-time Stats:** Websocket-driven revenue and order tracking.
- **Product Hub:** Bulk editor, image optimizer, SEO auditor.
- **Customer CRM:** Comprehensive history, lifetime value tracking, and support chat.

---

## ✨ EXCELLENT UI/UX - THE MISSING PIECES
1. **Micro-Interactions:** Haptic-like feedback on buttons (scale down 0.95), smooth page transitions using `Framer Motion`.
2. **Performance:** Skeleton loaders generated from layout schemas, Brotli-compressed assets.
3. **Personalization:** "Recently Viewed" history, "For You" recommendations based on browsing affinity.
4. **Error Handling:** Beautifully illustrated empty states (Empty Cart, 404, No Results) with actionable "Continue Shopping" paths.
5. **A11y:** Full keyboard navigation, screen reader support, high contrast mode toggle.

---

## 🛠️ CODING STANDARDS & COMPLIANCE
- **Commit Linting:** Strict adherence to `feat:`, `fix:`, `refactor:` prefixes.
- **Testing:** 100% coverage for core utility functions and cart logic.
- **Documentation:** JSDoc mandatory for all exported hooks and services.

**STRICT COMPLIANCE:** Every component must support `GlobalizationProvider` to ensure currency and timezone accuracy platform-wide.
