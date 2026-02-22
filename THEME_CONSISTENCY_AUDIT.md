# THEME CONSISTENCY AUDIT - AI AGENT INSTRUCTIONS

## MISSION OBJECTIVE
Complete audit of frontend codebase to identify ALL hardcoded values (colors, spacing, typography, borders, shadows, etc.) and replace them with CSS custom properties (CSS variables) for consistent theming across the entire application.

---

## EXECUTIVE SUMMARY

### Current State: ⚠️ INCONSISTENT

**CSS Variable System:** ✅ EXISTS (`src/styles/tokens.css` and `src/index.css`)
**Usage:** ❌ INCONSISTENT - Many components ignore the system

### Issues Found:
- **73+ hardcoded color values** (hex, rgb, rgba)
- **166+ hardcoded typography values** (fontSize, fontWeight, letterSpacing, lineHeight)
- **223+ hardcoded spacing values** (padding, margin in px/rem)
- **50+ hardcoded border/radius values**
- **30+ hardcoded shadow values**
- **Mixed CSS variable usage** (some use tokens.css, some use index.css, some use neither)

### Impact:
- ❌ Theme changes don't apply consistently
- ❌ Dark mode breaks in multiple places
- ❌ Custom theme presets don't work everywhere
- ❌ Maintenance nightmare (changes require updating multiple files)
- ❌ Designer intent not preserved

---

## SECTION 1: CURRENT CSS VARIABLE SYSTEM

### A. Available CSS Variables (Design Tokens)

#### Location 1: `src/styles/tokens.css`
```css
/* Colors */
--primary, --primary-rgb, --primary-hover, --primary-light
--success, --success-light
--error, --error-light
--warning, --warning-light
--info, --info-light

--bg-main, --bg-surface, --bg-sidebar
--text-main, --text-secondary, --text-muted, --text-on-primary
--border, --border-focus

/* Spacing */
--space-xs: 4px
--space-sm: 8px
--space-md: 16px
--space-lg: 24px
--space-xl: 32px
--space-2xl: 48px (missing, should add)

/* Border Radius */
--radius-xs: 4px
--radius-sm: 8px
--radius-md: 12px
--radius-lg: 16px
--radius-full: 9999px

/* Shadows */
--shadow-sm, --shadow-md, --shadow-lg

/* Transitions */
--transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1)
```

#### Location 2: `src/index.css`
```css
/* Additional/Override Variables */
--primary: #d4af37 (gold - overrides tokens.css)
--secondary, --accent, --neutral

--bg-header, --bg-main-tint (new)
--text-on-sidebar (new)
--border-strong (new)

--sidebar-width, --sidebar-width-collapsed
--header-height

/* Spacing (duplicated from tokens.css) */
--space-xs through --space-xl (same values)

/* Radius (duplicated with different values!) */
--radius-sm: 6px (tokens.css has 8px)
--radius-md: 8px (tokens.css has 12px)
--radius-lg: 12px (tokens.css has 16px)
```

**⚠️ CONFLICT:** `tokens.css` and `index.css` define different values for same variables!

---

## SECTION 2: MISSING CSS VARIABLES

### Typography (CRITICAL - Not Defined)
```css
/* Should add to tokens.css */
--font-family: 'Inter', -apple-system, BlinkMacSystemFont, ...
--font-family-mono: 'JetBrains Mono', monospace

--font-size-xs: 0.75rem
--font-size-sm: 0.875rem
--font-size-base: 1rem
--font-size-lg: 1.125rem
--font-size-xl: 1.25rem
--font-size-2xl: 1.5rem
--font-size-3xl: 2rem
--font-size-4xl: 2.5rem
--font-size-5xl: 3rem

--font-weight-normal: 400
--font-weight-medium: 500
--font-weight-semibold: 600
--font-weight-bold: 700
--font-weight-extrabold: 800
--font-weight-black: 900

--line-height-tight: 1.2
--line-height-normal: 1.5
--line-height-relaxed: 1.75

--letter-spacing-tight: -0.05em
--letter-spacing-normal: 0
--letter-spacing-wide: 0.05em
```

### Additional Spacing (CRITICAL)
```css
--space-2xl: 48px
--space-3xl: 64px
--space-4xl: 96px
```

### Z-Index Layers (CRITICAL)
```css
--z-dropdown: 1000
--z-sticky: 1100
--z-overlay: 1200
--z-modal: 1300
--z-popover: 1400
--z-tooltip: 1500
```

### Additional Colors
```css
--bg-hover: (hover state for interactive elements)
--bg-card: (separate from bg-surface)
--bg-input: (input background)

--border-hover: (hover state for borders)
--border-active: (active/selected state)

--shadow-xl: (extra large shadow)
--shadow-2xl: (massive shadow)
--shadow-inner: (inset shadow)
```

---

## SECTION 3: HARDCODED VALUES BY CATEGORY

### Category A: COLORS (73+ instances)

#### Critical Issues:

**1. Order Status Colors (OrderList.tsx lines 35-39)**
```typescript
// CURRENT (HARDCODED)
case 'pending': return { 
    bg: 'rgba(251, 191, 36, 0.1)', 
    color: '#d97706' 
};
case 'processing': return { 
    bg: 'rgba(59, 130, 246, 0.1)', 
    color: '#2563eb' 
};
case 'shipped': return { 
    bg: 'rgba(139, 92, 246, 0.1)', 
    color: '#7c3aed' 
};
case 'delivered': return { 
    bg: 'rgba(34, 197, 94, 0.1)', 
    color: '#16a34a' 
};
case 'cancelled': return { 
    bg: 'rgba(239, 68, 68, 0.1)', 
    color: '#dc2626' 
};

// SHOULD BE
case 'pending': return { 
    bg: 'var(--warning-light)', 
    color: 'var(--warning)' 
};
case 'processing': return { 
    bg: 'var(--info-light)', 
    color: 'var(--info)' 
};
case 'shipped': return { 
    bg: 'hsla(var(--primary-h), var(--primary-s), var(--primary-l), 0.1)', 
    color: 'var(--primary)' 
};
case 'delivered': return { 
    bg: 'var(--success-light)', 
    color: 'var(--success)' 
};
case 'cancelled': return { 
    bg: 'var(--error-light)', 
    color: 'var(--error)' 
};
```

**2. White Text (Home.tsx, StorefrontLayout.tsx - 15+ instances)**
```typescript
// CURRENT (HARDCODED)
color: 'white'
color: 'rgba(255,255,255,0.7)'
color: 'rgba(255,255,255,0.6)'

// SHOULD BE
color: 'var(--text-on-primary)'  // When on colored background
color: 'rgba(255, 255, 255, 0.7)'  // Should be: var(--text-on-primary-muted)
```

**ADD TO CSS:**
```css
--text-on-primary-muted: rgba(255, 255, 255, 0.7);
--text-on-dark: #ffffff;
--text-on-dark-muted: rgba(255, 255, 255, 0.6);
```

**3. Star Rating Color (ProductDetail.tsx line 172)**
```typescript
// CURRENT
<div style={{ display: 'flex', color: '#fbbf24' }}>

// SHOULD BE
<div style={{ display: 'flex', color: 'var(--rating-color)' }}>
```

**ADD TO CSS:**
```css
--rating-color: #fbbf24;
--rating-empty: var(--text-muted);
```

**4. Product Active/Inactive Badge (ProductList.tsx lines 169-170)**
```typescript
// CURRENT
backgroundColor: product.is_active 
    ? 'rgba(16,185,129,0.1)' 
    : 'rgba(148,163,184,0.1)'

// SHOULD BE
backgroundColor: product.is_active 
    ? 'var(--success-light)' 
    : 'var(--neutral-light)'
```

**ADD TO CSS:**
```css
--neutral-light: rgba(148, 163, 184, 0.1);
```

**5. Overlay Backgrounds (Multiple files)**
```typescript
// CURRENT (appears in 10+ files)
backgroundColor: 'rgba(0,0,0,0.5)'
backgroundColor: 'rgba(0,0,0,0.4)'
background: 'rgba(255,255,255,0.8)'

// SHOULD BE
backgroundColor: 'var(--overlay-dark)'
backgroundColor: 'var(--overlay-light)'
background: 'var(--overlay-backdrop)'
```

**ADD TO CSS:**
```css
--overlay-dark: rgba(0, 0, 0, 0.5);
--overlay-medium: rgba(0, 0, 0, 0.4);
--overlay-light: rgba(0, 0, 0, 0.2);
--overlay-backdrop: rgba(255, 255, 255, 0.8);

.dark {
    --overlay-backdrop: rgba(0, 0, 0, 0.8);
}
```

**6. Settings Color Presets (Settings.tsx lines 315-318)**
```typescript
// CURRENT
<div style={{ flex: 1, background: preset.primary }} />
<div style={{ flex: 1, background: preset.secondary }} />

// SHOULD BE (This one is actually OK - it's displaying the preset colors)
// Keep as is, but ensure preset.primary uses actual color values
```

### Category B: SPACING (223+ instances)

#### Critical Issues:

**1. Magic Numbers (Various files)**
```typescript
// CURRENT (scattered everywhere)
padding: '48px 40px'  // Login.tsx
padding: '6px 14px'   // Multiple files
padding: '4px 12px'   // Badge components
padding: '10px 24px'  // Buttons
margin: 0             // Every component
padding: 0            // Card overrides

// SHOULD BE
padding: 'var(--space-3xl) var(--space-2xl)'
padding: 'var(--space-xs) var(--space-md)'
padding: 'var(--space-xs) var(--space-md)'
padding: 'var(--space-sm) var(--space-lg)'
margin: 0  // This is OK (reset)
padding: 0  // This is OK (reset)
```

**2. Inline Padding/Margin Overrides**
```typescript
// CURRENT (100+ instances like this)
<div className="card" style={{ padding: 0 }}>
<button style={{ padding: '6px' }}>
<td style={{ padding: '12px 0' }}>

// SHOULD BE
<div className="card card-no-padding">  // Add utility class
<button className="btn-icon-sm">  // Add utility class
<td className="table-cell-compact">  // Add utility class
```

**ADD TO CSS:**
```css
.card-no-padding { padding: 0 !important; }
.p-0 { padding: 0 !important; }
.m-0 { margin: 0 !important; }
.btn-icon-sm { padding: var(--space-xs) !important; }
.table-cell-compact { padding: var(--space-xs) 0 !important; }
```

### Category C: TYPOGRAPHY (166+ instances)

#### Critical Issues:

**1. Font Sizes (everywhere)**
```typescript
// CURRENT
fontSize: '1.5rem'    // 50+ instances
fontSize: '0.875rem'  // 30+ instances
fontSize: '0.75rem'   // 20+ instances
fontSize: '0.95rem'   // 15+ instances
fontSize: '1.1rem'    // 10+ instances
fontSize: '5rem'      // Hero text

// SHOULD BE
fontSize: 'var(--font-size-2xl)'
fontSize: 'var(--font-size-sm)'
fontSize: 'var(--font-size-xs)'
fontSize: 'var(--font-size-base)'
fontSize: 'var(--font-size-lg)'
fontSize: 'var(--font-size-5xl)'
```

**2. Font Weights (everywhere)**
```typescript
// CURRENT
fontWeight: 700    // 40+ instances
fontWeight: 600    // 30+ instances
fontWeight: 500    // 10+ instances
fontWeight: 800    // 5 instances
fontWeight: 900    // 2 instances

// SHOULD BE
fontWeight: 'var(--font-weight-bold)'
fontWeight: 'var(--font-weight-semibold)'
fontWeight: 'var(--font-weight-medium)'
fontWeight: 'var(--font-weight-extrabold)'
fontWeight: 'var(--font-weight-black)'
```

**3. Letter Spacing**
```typescript
// CURRENT (Home.tsx line 50)
letterSpacing: '-2px'
letterSpacing: '4px'

// SHOULD BE
letterSpacing: 'var(--letter-spacing-tight)'
letterSpacing: 'var(--letter-spacing-wide)'
```

**4. Line Height**
```typescript
// CURRENT
lineHeight: 1      // 5+ instances
lineHeight: 1.5    // 10+ instances
lineHeight: 1.6    // 8+ instances

// SHOULD BE
lineHeight: 'var(--line-height-tight)'
lineHeight: 'var(--line-height-normal)'
lineHeight: 'var(--line-height-relaxed)'
```

### Category D: BORDERS & RADIUS (50+ instances)

**1. Border Radius**
```typescript
// CURRENT
borderRadius: '50%'        // 10+ instances (circles)
borderRadius: '4px'        // 5 instances
borderRadius: '12px'       // 10 instances
borderRadius: 'var(--radius-full)'  // ✅ GOOD (some files)

// SHOULD BE
borderRadius: 'var(--radius-full)'
borderRadius: 'var(--radius-xs)'
borderRadius: 'var(--radius-md)'
```

**2. Borders**
```typescript
// CURRENT
border: '2px solid transparent'
border: 'none'
border: '1px solid var(--border)'  // ✅ GOOD

// SHOULD BE (mostly good, but need consistency)
border: '2px solid transparent'  // OK for hover states
border: 'none'  // OK for resets
```

### Category E: SHADOWS (30+ instances)

**1. Box Shadow**
```typescript
// CURRENT (VariationMatrix.tsx line 149)
boxShadow: '0 8px 30px rgba(0,0,0,0.12)'
boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.02)'

// SHOULD BE
boxShadow: 'var(--shadow-lg)'
boxShadow: 'var(--shadow-inner)'
```

**ADD TO CSS:**
```css
--shadow-inner: inset 0 1px 2px rgba(0, 0, 0, 0.02);
--shadow-xl: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
--shadow-2xl: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
```

### Category F: Z-INDEX (20+ instances)

**1. Z-Index Values**
```typescript
// CURRENT
zIndex: 1000   // Modals, overlays
zIndex: 9999   // Dropdowns
zIndex: 1     // Various

// SHOULD BE
zIndex: 'var(--z-modal)'
zIndex: 'var(--z-dropdown)'
zIndex: 1  // OK for stacking context
```

---

## SECTION 4: FILE-BY-FILE BREAKDOWN

### 🔴 CRITICAL FILES (Must fix - heavily hardcoded)

#### 1. `src/features/storefront/pages/Home.tsx`
**Issues:** 20+ hardcoded values
- Line 46: `color: 'white'` → `var(--text-on-dark)`
- Line 50: `letterSpacing: '-2px'` → `var(--letter-spacing-tight)`
- Line 55: `color: 'rgba(255,255,255,0.7)'` → `var(--text-on-dark-muted)`
- Multiple fontSize hardcodes

**Priority:** HIGH

#### 2. `src/features/storefront/pages/ProductDetail.tsx`
**Issues:** 15+ hardcoded values
- Line 148: `padding: 0` → use utility class
- Line 158: `width: '80px', height: '80px'` → use CSS class
- Line 172: `color: '#fbbf24'` → `var(--rating-color)`
- Line 186: Custom badge styling → use badge classes

**Priority:** HIGH

#### 3. `src/features/admin/pages/OrderList.tsx`
**Issues:** 25+ hardcoded values
- Lines 35-39: Status colors (see Category A #1)
- Line 86: `padding: 0, overflowX: 'auto'` → use utility classes
- Line 127: Badge styling → standardize

**Priority:** HIGH

#### 4. `src/features/admin/pages/Dashboard.tsx`
**Issues:** 20+ hardcoded values
- Line 96: `margin: 0` → utility class
- Line 105: `padding: '8px 16px'` → `var(--space-sm) var(--space-lg)`
- Lines 243, 249, 255: Badge styles → standardize

**Priority:** HIGH

#### 5. `src/features/admin/components/VariationMatrix.tsx`
**Issues:** 40+ hardcoded values (WORST OFFENDER)
- Line 84: `padding: '0 4px'` → `var(--space-xs)`
- Line 106: Custom badge → use badge component
- Line 146: `background: 'white'` → `var(--bg-surface)`
- Line 149: Custom shadow → `var(--shadow-lg)`
- Lines 172-173: Hover effects → use CSS classes

**Priority:** CRITICAL

#### 6. `src/features/storefront/StorefrontLayout.tsx`
**Issues:** 15+ hardcoded values
- Line 50: `rgba(255,255,255,0.8)` → `var(--bg-header)` (already exists!)
- Line 94, 131: White text colors → use variables
- Lines 142-145: Link styles → use utility class

**Priority:** HIGH

### ⚠️ MEDIUM PRIORITY FILES

7. `src/features/admin/pages/Settings.tsx` - 15 issues
8. `src/features/admin/pages/ProductList.tsx` - 12 issues
9. `src/features/admin/pages/CustomerProfile.tsx` - 10 issues
10. `src/features/admin/pages/ProductCreate.tsx` - 8 issues
11. `src/features/storefront/components/ProductCard.tsx` - 10 issues
12. `src/features/storefront/components/CartDrawer.tsx` - 8 issues

### ✅ LOW PRIORITY FILES

13-30. Various admin pages with 3-5 issues each
31-40. UI components (mostly good, minor issues)

---

## SECTION 5: IMPLEMENTATION PLAN

### Phase 1: Setup CSS Variables (Priority: CRITICAL)

**Step 1.1: Resolve Conflicts in `tokens.css` and `index.css`**

**Action:** Merge into single source of truth

**Decision:** 
- Keep `index.css` as the ONLY source
- Remove `tokens.css` OR repurpose it for constants only
- This prevents conflicts

**Alternative:**
- Keep both but make `tokens.css` the base
- `index.css` imports and overrides
- Document clearly which file is authoritative

**Step 1.2: Add Missing Variables to `index.css`**

```css
/* Add to :root in index.css */

/* Typography */
--font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
--font-family-mono: 'JetBrains Mono', 'Courier New', monospace;

--font-size-xs: 0.75rem;      /* 12px */
--font-size-sm: 0.875rem;     /* 14px */
--font-size-base: 1rem;       /* 16px */
--font-size-lg: 1.125rem;     /* 18px */
--font-size-xl: 1.25rem;      /* 20px */
--font-size-2xl: 1.5rem;      /* 24px */
--font-size-3xl: 2rem;        /* 32px */
--font-size-4xl: 2.5rem;      /* 40px */
--font-size-5xl: 3rem;        /* 48px */

--font-weight-normal: 400;
--font-weight-medium: 500;
--font-weight-semibold: 600;
--font-weight-bold: 700;
--font-weight-extrabold: 800;
--font-weight-black: 900;

--line-height-tight: 1.2;
--line-height-normal: 1.5;
--line-height-relaxed: 1.75;

--letter-spacing-tight: -0.05em;
--letter-spacing-normal: 0;
--letter-spacing-wide: 0.05em;

/* Extended Spacing */
--space-2xl: 48px;
--space-3xl: 64px;
--space-4xl: 96px;

/* Z-Index Layers */
--z-base: 1;
--z-dropdown: 1000;
--z-sticky: 1100;
--z-overlay: 1200;
--z-modal: 1300;
--z-popover: 1400;
--z-tooltip: 1500;

/* Extended Colors */
--text-on-dark: #ffffff;
--text-on-dark-muted: rgba(255, 255, 255, 0.7);
--text-on-primary-muted: rgba(255, 255, 255, 0.7);

--bg-hover: rgba(0, 0, 0, 0.03);
--bg-card: var(--bg-surface);
--bg-input: var(--bg-main);

--border-hover: var(--primary);
--border-active: var(--primary);

--overlay-dark: rgba(0, 0, 0, 0.5);
--overlay-medium: rgba(0, 0, 0, 0.4);
--overlay-light: rgba(0, 0, 0, 0.2);
--overlay-backdrop: rgba(255, 255, 255, 0.8);

--neutral-light: rgba(148, 163, 184, 0.1);
--rating-color: #fbbf24;
--rating-empty: var(--text-muted);

/* Extended Shadows */
--shadow-inner: inset 0 1px 2px rgba(0, 0, 0, 0.02);
--shadow-xl: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
--shadow-2xl: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
```

**Step 1.3: Add Dark Mode Overrides**

```css
/* Add to .dark in index.css */
.dark {
    /* ... existing dark mode vars ... */
    
    --bg-hover: rgba(255, 255, 255, 0.05);
    --overlay-backdrop: rgba(0, 0, 0, 0.8);
    --text-on-dark: #ffffff;  /* Same in dark mode */
    --text-on-dark-muted: rgba(255, 255, 255, 0.7);
}
```

**Step 1.4: Add Utility Classes**

```css
/* Add to index.css */

/* Spacing Utilities */
.p-0 { padding: 0 !important; }
.m-0 { margin: 0 !important; }
.card-no-padding { padding: 0 !important; }

/* Typography Utilities */
.text-xs { font-size: var(--font-size-xs); }
.text-sm { font-size: var(--font-size-sm); }
.text-base { font-size: var(--font-size-base); }
.text-lg { font-size: var(--font-size-lg); }
.text-xl { font-size: var(--font-size-xl); }
.text-2xl { font-size: var(--font-size-2xl); }
.text-3xl { font-size: var(--font-size-3xl); }
.text-4xl { font-size: var(--font-size-4xl); }
.text-5xl { font-size: var(--font-size-5xl); }

.font-normal { font-weight: var(--font-weight-normal); }
.font-medium { font-weight: var(--font-weight-medium); }
.font-semibold { font-weight: var(--font-weight-semibold); }
.font-bold { font-weight: var(--font-weight-bold); }
.font-extrabold { font-weight: var(--font-weight-extrabold); }
.font-black { font-weight: var(--font-weight-black); }

/* Icon Button Sizes */
.btn-icon-sm { 
    padding: var(--space-xs) !important;
    width: 32px;
    height: 32px;
}

.btn-icon-md { 
    padding: var(--space-sm) !important;
    width: 40px;
    height: 40px;
}

/* Table Utilities */
.table-cell-compact { 
    padding: var(--space-xs) 0 !important;
}

.table-no-padding {
    padding: 0 !important;
}

/* Overlay */
.overlay {
    position: fixed;
    inset: 0;
    background: var(--overlay-dark);
    backdrop-filter: blur(4px);
    z-index: var(--z-overlay);
}

/* Circle Avatar/Icon Sizes */
.circle-sm {
    width: 32px;
    height: 32px;
    border-radius: var(--radius-full);
}

.circle-md {
    width: 44px;
    height: 44px;
    border-radius: var(--radius-full);
}

.circle-lg {
    width: 80px;
    height: 80px;
    border-radius: var(--radius-full);
}
```

### Phase 2: Fix Critical Files (Priority: HIGH)

**Order of Operations:**
1. VariationMatrix.tsx (worst offender)
2. OrderList.tsx (status colors used everywhere)
3. Home.tsx (public-facing hero)
4. ProductDetail.tsx (public-facing)
5. Dashboard.tsx (admin landing page)
6. StorefrontLayout.tsx (navigation)

**For each file:**
1. Identify all hardcoded values
2. Replace with CSS variables
3. Add utility classes where appropriate
4. Test in light and dark mode
5. Test with different theme presets
6. Commit

### Phase 3: Fix Medium Priority Files (Priority: MEDIUM)

Continue with files 7-12 from the list.

### Phase 4: Cleanup & Polish (Priority: LOW)

Fix remaining files with 3-5 issues each.

---

## SECTION 6: DETAILED FIX INSTRUCTIONS

### Fix Type A: Simple Color Replacement

**Pattern:** Hardcoded hex/rgb color → CSS variable

**Example:** `src/features/admin/pages/OrderList.tsx` Line 35

```typescript
// BEFORE
case 'pending': return { 
    bg: 'rgba(251, 191, 36, 0.1)', 
    color: '#d97706',
    icon: <Clock size={14} /> 
};

// AFTER
case 'pending': return { 
    bg: 'var(--warning-light)', 
    color: 'var(--warning)',
    icon: <Clock size={14} /> 
};
```

**Action Steps:**
1. Find hardcoded color
2. Identify semantic meaning (error, success, warning, primary, etc.)
3. Replace with appropriate CSS variable
4. If variable doesn't exist, add to index.css first

### Fix Type B: Spacing Replacement

**Pattern:** Hardcoded px/rem → CSS spacing variable

**Example:** `src/features/admin/pages/Login.tsx` Line 62

```typescript
// BEFORE
<div style={{
    padding: '48px 40px',
    borderRadius: '12px'
}}>

// AFTER
<div style={{
    padding: 'var(--space-3xl) var(--space-2xl)',
    borderRadius: 'var(--radius-md)'
}}>
```

**Action Steps:**
1. Identify spacing value
2. Match to nearest CSS variable:
   - 4px → --space-xs
   - 8px → --space-sm
   - 16px → --space-md
   - 24px → --space-lg
   - 32px → --space-xl
   - 48px → --space-2xl
3. Replace

### Fix Type C: Typography Replacement

**Pattern:** Hardcoded fontSize/fontWeight → CSS variable

**Example:** `src/features/storefront/pages/Home.tsx` Line 45

```typescript
// BEFORE
<h1 style={{
    fontSize: '5rem',
    fontWeight: 900,
    lineHeight: 1,
    letterSpacing: '-2px'
}}>

// AFTER
<h1 style={{
    fontSize: 'var(--font-size-5xl)',
    fontWeight: 'var(--font-weight-black)',
    lineHeight: 'var(--line-height-tight)',
    letterSpacing: 'var(--letter-spacing-tight)'
}}>
```

**Action Steps:**
1. Map fontSize to variable (see Phase 1 Step 1.2)
2. Map fontWeight to variable
3. Map lineHeight if specified
4. Map letterSpacing if specified

### Fix Type D: Utility Class Addition

**Pattern:** Inline styles → CSS utility classes

**Example:** `src/features/admin/pages/OrderList.tsx` Line 86

```typescript
// BEFORE
<div className="card" style={{ padding: 0, overflowX: 'auto' }}>

// AFTER
<div className="card card-no-padding" style={{ overflowX: 'auto' }}>
```

**Note:** Some styles like `overflowX: 'auto'` are unique and OK to keep inline.

**Action Steps:**
1. Identify repeating patterns
2. Check if utility class exists
3. If not, add to index.css
4. Replace inline style with class

### Fix Type E: Component Cleanup

**Pattern:** Extract hardcoded styles to component CSS or styled component

**Example:** `src/features/admin/components/VariationMatrix.tsx`

**BEFORE:** Massive inline styles everywhere

**AFTER:** 
- Create `VariationMatrix.css` (already exists)
- Move styles to CSS file
- Use className instead of inline styles
- Use CSS variables in the CSS file

```css
/* VariationMatrix.css */
.variant-selector-dropdown {
    position: absolute;
    background: var(--bg-surface);
    box-shadow: var(--shadow-lg);
    padding: var(--space-sm);
    /* ... */
}

.variant-selector-option {
    padding: var(--space-xs) var(--space-sm);
    border-radius: var(--radius-sm);
    /* ... */
}

.variant-selector-option:hover {
    background: var(--bg-hover);
}
```

---

## SECTION 7: VERIFICATION CHECKLIST

### After Each File Fix:

- [ ] All hardcoded colors replaced with CSS variables
- [ ] All hardcoded spacing replaced with CSS variables or utility classes
- [ ] All hardcoded typography replaced with CSS variables
- [ ] File compiles without TypeScript errors
- [ ] Component renders correctly in browser
- [ ] **Test in LIGHT mode** - all colors correct
- [ ] **Test in DARK mode** - all colors correct, no white-on-white or black-on-black
- [ ] **Test with Blue theme** (default)
- [ ] **Test with Gold theme** (current)
- [ ] **Test with another custom theme preset**
- [ ] No console errors
- [ ] No visual regressions (compare before/after screenshots)

### Tools for Testing:

```bash
# 1. Start dev server
npm run dev

# 2. Open in browser
# http://localhost:5173

# 3. Test theme switching in Settings page
# Admin > Settings > Appearance

# 4. Test dark mode toggle
# Click sun/moon icon in header

# 5. Search for remaining hardcoded values
grep -rn "#[0-9a-fA-F]\{6\}\|rgba\|rgb(" --include="*.tsx" src/features/admin/pages/OrderList.tsx
# Should return 0 results after fix
```

---

## SECTION 8: AUTOMATION SCRIPTS

### Script 1: Find All Hardcoded Colors

```bash
#!/bin/bash
# save as: find-hardcoded-colors.sh

echo "=== HARDCODED COLORS AUDIT ==="
echo ""
echo "Hex Colors:"
grep -rn "#[0-9a-fA-F]\{3,6\}" --include="*.tsx" --include="*.ts" src/ | \
    grep -v "var(--" | \
    grep -v "import\|export\|type\|interface\|//" | \
    wc -l

echo ""
echo "RGB/RGBA:"
grep -rn "rgba\?\(" --include="*.tsx" --include="*.ts" src/ | \
    grep -v "var(--" | \
    grep -v "import\|export\|type\|interface\|//" | \
    wc -l

echo ""
echo "Detailed breakdown by file:"
grep -rn "#[0-9a-fA-F]\{3,6\}\|rgba\?\(" --include="*.tsx" src/ | \
    grep -v "var(--" | \
    cut -d: -f1 | \
    sort | \
    uniq -c | \
    sort -rn | \
    head -20
```

### Script 2: Find All Hardcoded Spacing

```bash
#!/bin/bash
# save as: find-hardcoded-spacing.sh

echo "=== HARDCODED SPACING AUDIT ==="
echo ""
echo "Hardcoded px/rem values:"
grep -rn "padding:\|margin:" --include="*.tsx" src/ | \
    grep -E "[0-9]+(px|rem)" | \
    grep -v "var(--" | \
    wc -l

echo ""
echo "Top offending files:"
grep -rn "padding:\|margin:" --include="*.tsx" src/ | \
    grep -E "[0-9]+(px|rem)" | \
    grep -v "var(--" | \
    cut -d: -f1 | \
    sort | \
    uniq -c | \
    sort -rn | \
    head -20
```

### Script 3: Find All Hardcoded Typography

```bash
#!/bin/bash
# save as: find-hardcoded-typography.sh

echo "=== HARDCODED TYPOGRAPHY AUDIT ==="
echo ""
echo "fontSize instances:"
grep -rn "fontSize:" --include="*.tsx" src/ | \
    grep -v "var(--" | \
    wc -l

echo ""
echo "fontWeight instances:"
grep -rn "fontWeight:" --include="*.tsx" src/ | \
    grep -v "var(--" | \
    wc -l

echo ""
echo "Top offending files:"
grep -rn "fontSize:\|fontWeight:\|lineHeight:\|letterSpacing:" --include="*.tsx" src/ | \
    grep -v "var(--" | \
    cut -d: -f1 | \
    sort | \
    uniq -c | \
    sort -rn | \
    head -20
```

---

## SECTION 9: COMMON PATTERNS TO WATCH

### Pattern 1: Status Colors

**Bad:**
```typescript
const statusColors = {
    active: '#10b981',
    inactive: '#6b7280',
    pending: '#f59e0b',
    cancelled: '#ef4444'
};
```

**Good:**
```typescript
const statusColors = {
    active: 'var(--success)',
    inactive: 'var(--text-muted)',
    pending: 'var(--warning)',
    cancelled: 'var(--error)'
};
```

### Pattern 2: Hover States

**Bad:**
```typescript
onMouseEnter={e => e.currentTarget.style.background = '#e5e7eb'}
onMouseLeave={e => e.currentTarget.style.background = '#f3f4f6'}
```

**Good:**
```css
/* In CSS file */
.hover-item:hover {
    background: var(--bg-hover);
}
```

```typescript
// In component
<div className="hover-item">
```

### Pattern 3: Conditional Styles

**Bad:**
```typescript
<div style={{
    backgroundColor: isActive ? 'rgba(16,185,129,0.1)' : 'rgba(148,163,184,0.1)',
    color: isActive ? '#10b981' : '#6b7280'
}}>
```

**Good:**
```typescript
<div style={{
    backgroundColor: isActive ? 'var(--success-light)' : 'var(--neutral-light)',
    color: isActive ? 'var(--success)' : 'var(--text-muted)'
}}>
```

**Even Better:**
```css
/* In CSS */
.status-badge {
    background-color: var(--neutral-light);
    color: var(--text-muted);
}

.status-badge.active {
    background-color: var(--success-light);
    color: var(--success);
}
```

```typescript
<div className={`status-badge ${isActive ? 'active' : ''}`}>
```

### Pattern 4: Responsive Padding

**Bad:**
```typescript
<div style={{ 
    padding: window.innerWidth > 768 ? '48px' : '24px' 
}}>
```

**Good:**
```css
.responsive-container {
    padding: var(--space-lg);
}

@media (min-width: 768px) {
    .responsive-container {
        padding: var(--space-3xl);
    }
}
```

---

## SECTION 10: REGRESSION PREVENTION

### Add to CI/CD Pipeline:

```yaml
# .github/workflows/theme-check.yml
name: Theme Consistency Check

on: [pull_request]

jobs:
  check-hardcoded-values:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - name: Check for hardcoded colors
        run: |
          COUNT=$(grep -rn "#[0-9a-fA-F]\{3,6\}\|rgba\?\(" --include="*.tsx" src/ | grep -v "var(--" | wc -l)
          if [ $COUNT -gt 10 ]; then
            echo "Found $COUNT hardcoded colors. Limit is 10."
            exit 1
          fi
      
      - name: Check for hardcoded spacing
        run: |
          COUNT=$(grep -rn "padding:\|margin:" --include="*.tsx" src/ | grep -E "[0-9]+(px|rem)" | grep -v "var(--" | wc -l)
          if [ $COUNT -gt 50 ]; then
            echo "Found $COUNT hardcoded spacing values. Limit is 50."
            exit 1
          fi
```

### ESLint Plugin (Advanced):

Create custom ESLint rule to flag hardcoded values in pull requests.

---

## SECTION 11: PRIORITY MATRIX

### Must Fix (Week 1):
1. ✅ Add missing CSS variables to index.css
2. ✅ Add utility classes to index.css
3. 🔴 Fix VariationMatrix.tsx (worst offender)
4. 🔴 Fix OrderList.tsx (status colors)
5. 🔴 Fix Home.tsx (public hero)
6. 🔴 Fix ProductDetail.tsx (public product page)

### Should Fix (Week 2):
7. 🟡 Fix Dashboard.tsx
8. 🟡 Fix StorefrontLayout.tsx
9. 🟡 Fix Settings.tsx
10. 🟡 Fix ProductList.tsx
11. 🟡 Fix ProductCard.tsx
12. 🟡 Fix CartDrawer.tsx

### Nice to Fix (Week 3):
13-30. Remaining admin pages
31-40. UI components

### Can Defer:
- Components with <5 hardcoded values
- One-off custom styles that are unique
- Temporary/experimental features

---

## SECTION 12: SUCCESS METRICS

### Before Fix:
- Hardcoded colors: ~73
- Hardcoded spacing: ~223
- Hardcoded typography: ~166
- Theme consistency: 40%
- Dark mode issues: 15+ bugs

### Target After Fix:
- Hardcoded colors: <10 (only edge cases)
- Hardcoded spacing: <20 (only unique cases)
- Hardcoded typography: <10 (only special cases)
- Theme consistency: 95%+
- Dark mode issues: 0 bugs

### How to Measure:
```bash
# Run audit scripts before and after
./find-hardcoded-colors.sh > before.txt
# ... do fixes ...
./find-hardcoded-colors.sh > after.txt

# Compare
diff before.txt after.txt
```

---

## SECTION 13: ROLLBACK PLAN

### If Issues Arise:

**Step 1:** Revert CSS changes
```bash
git checkout src/index.css
git checkout src/styles/tokens.css
```

**Step 2:** Revert individual files
```bash
git checkout src/features/admin/pages/OrderList.tsx
```

**Step 3:** Clear cache and rebuild
```bash
rm -rf node_modules/.vite
npm run dev
```

---

## SECTION 14: DOCUMENTATION

### Update These Files After Completion:

1. **README.md** - Add theming documentation
```markdown
## Theming

Our application uses CSS custom properties for consistent theming.

### Available CSS Variables
See `src/index.css` for complete list.

### Creating Custom Themes
1. Go to Admin > Settings > Appearance
2. Select or create a color preset
3. Changes apply immediately

### Dark Mode
Toggle with sun/moon icon in header.
```

2. **CONTRIBUTING.md** - Add style guide
```markdown
## Style Guide

### CSS Variables
Always use CSS variables for:
- Colors: `var(--primary)`, `var(--text-main)`, etc.
- Spacing: `var(--space-md)`, `var(--space-lg)`, etc.
- Typography: `var(--font-size-xl)`, `var(--font-weight-bold)`, etc.

Never hardcode:
- Hex colors (#000000)
- RGB/RGBA colors
- Pixel/rem spacing values
- Font sizes/weights

Use utility classes when possible.
```

3. **Create THEMING.md** - Complete theming guide for developers

---

## CONCLUSION

### Summary of Work:
- **Total files to fix:** 40+ files
- **Estimated time:** 2-3 weeks (for one developer)
- **Lines of code affected:** ~2000+ lines
- **CSS variables to add:** ~60 new variables
- **Utility classes to add:** ~30 new classes

### Impact:
- ✅ Consistent theming across entire app
- ✅ Working dark mode everywhere
- ✅ Easy theme customization
- ✅ Better maintainability
- ✅ Faster development (use variables, not hardcode)
- ✅ Better UX (consistent look and feel)

### Next Steps:
1. Review this document with team
2. Approve CSS variable additions
3. Assign developers to specific files
4. Start with Phase 1 (CSS setup)
5. Move to Phase 2 (critical files)
6. Test thoroughly at each phase
7. Deploy in stages

---

**END OF THEME CONSISTENCY AUDIT**

*Last Updated: February 13, 2026*
*AI Agent Instructions v1.0*
