# FRONTEND CURRENCY AUDIT - AI AGENT INSTRUCTIONS

## MISSION OBJECTIVE
Audit frontend codebase to identify hardcoded currency values and prepare for currency switcher implementation.

---

## QUICK SUMMARY FOR AI AGENTS

### STATUS: ✅ CURRENCY MODULE EXISTS BUT NOT CONSISTENTLY USED

**What exists:**
- Currency module: `src/context/GlobalizationContext.tsx`
- Function: `formatPrice(amount: number) => string`
- Uses: `Intl.NumberFormat` for proper currency formatting
- Features: Multi-currency support, configurable symbols, decimal places, position

**What's broken:**
- 4 files use hardcoded `$` instead of `formatPrice()`
- No currency selector UI component
- No way for users to change currency

**What's needed:**
1. Fix 4 files (replace `$` with `formatPrice()`)
2. Create currency selector component
3. Add selector to layouts
4. Ensure backend integration

**Estimated effort:** 3-4 hours

---

## SECTION 1: CURRENCY MODULE ARCHITECTURE

### File: `src/context/GlobalizationContext.tsx`

**Purpose:** Centralized currency formatting for entire application

**Key Components:**

```typescript
interface Currency {
    code: string;        // "USD", "EUR", "GBP"
    symbol: string;      // "$", "€", "£"
    rate: number;        // Exchange rate (1.0 for base)
    decimals?: number;   // 2 for USD, 0 for JPY
    position?: 'left' | 'right';  // Symbol position
}

interface GlobalizationContextType {
    currency: Currency;
    setCurrency: (currency: Currency) => void;
    formatPrice: (cents: number) => string;  // MAIN FUNCTION
    locale: string;
    setLocale: (locale: string) => void;
    refreshContext: () => Promise<void>;
}
```

**How it works:**

1. **Default state:** USD, $, rate 1.0, 2 decimals, left position
2. **API integration:** Fetches from `/api/v1/context` with header `X-Currency`
3. **Formatting:** Uses `Intl.NumberFormat` for locale-aware formatting
4. **Fallback:** Manual formatting if `Intl` fails

**Usage pattern:**
```typescript
import { useGlobalization } from '@/context/GlobalizationContext';

function MyComponent() {
    const { formatPrice } = useGlobalization();
    
    return <div>{formatPrice(19.99)}</div>;  // "$19.99"
}
```

---

## SECTION 2: FILES USING CURRENCY CORRECTLY ✅

### These files are CORRECT - DO NOT MODIFY

| File | Lines | Usage |
|------|-------|-------|
| `src/features/storefront/components/ProductCard.tsx` | 15, 86, 90 | `formatPrice(product.price)` |
| `src/features/storefront/components/CartDrawer.tsx` | 20, 102, 121 | `formatPrice(item.price * quantity)` |
| `src/features/storefront/pages/ProductDetail.tsx` | 24, 183 | `formatPrice(priceToDisplay)` |
| `src/features/admin/pages/Dashboard.tsx` | 40, 138, 150, 162, 185, 210, 224 | Multiple `formatPrice()` calls |
| `src/features/admin/pages/Analytics/SalesAnalytics.tsx` | 17, 39, 102, 112 | Multiple `formatPrice()` calls |
| `src/features/admin/pages/Analytics/ProductAnalytics.tsx` | 15, 47 | `formatPrice(p.revenue)` |
| `src/components/admin/dashboard/RecentOrdersTable.tsx` | 136 | `formatPrice(order.total)` |

**Pattern observed:** All correctly use:
```typescript
const { formatPrice } = useGlobalization();
{formatPrice(amount)}
```

---

## SECTION 3: FILES WITH HARDCODED CURRENCY ❌

### CRITICAL: These 4 files MUST be fixed

---

### FIX #1: `src/features/admin/pages/OrderList.tsx`

**Location:** Line 120

**Current code (WRONG):**
```typescript
<td style={{ fontWeight: 700 }}>
    ${order.total_amount || order.total}
</td>
```

**Required fix:**
```typescript
// Add at top of component (around line 19-25)
import { useGlobalization } from '../../../context/GlobalizationContext';

// Inside component function (after useState declarations)
const { formatPrice } = useGlobalization();

// Replace line 120 with:
<td style={{ fontWeight: 700 }}>
    {formatPrice(order.total_amount || order.total)}
</td>
```

**Change type:** ADD import + ADD hook usage + REPLACE display

---

### FIX #2: `src/features/admin/pages/ProductList.tsx`

**Location:** Line 158

**Current code (WRONG):**
```typescript
<td>${product.price}</td>
```

**Required fix:**
```typescript
// Add at top of component
import { useGlobalization } from '../../../context/GlobalizationContext';

// Inside component function
const { formatPrice } = useGlobalization();

// Replace line 158 with:
<td>{formatPrice(product.price)}</td>
```

**Change type:** ADD import + ADD hook usage + REPLACE display

---

### FIX #3: `src/features/admin/pages/OrderDetail.tsx`

**Locations:** Lines 184, 186, 193, 197, 201, 205

**Current code (WRONG):**
```typescript
// Line 184 - Item price
<td style={{ padding: 'var(--space-md)' }}>
    ${parseFloat(item.price).toFixed(2)}
</td>

// Line 186 - Item total
<td style={{ padding: 'var(--space-md)', textAlign: 'right', fontWeight: 600 }}>
    ${(parseFloat(item.price) * item.quantity).toFixed(2)}
</td>

// Line 193 - Subtotal
<td style={{ padding: 'var(--space-md)', textAlign: 'right', fontWeight: 600 }}>
    ${order.subtotal || order.total_amount}
</td>

// Line 197 - Shipping
<td style={{ padding: 'var(--space-md)', textAlign: 'right', fontWeight: 600 }}>
    $0.00
</td>

// Line 201 - Tax
<td style={{ padding: 'var(--space-md)', textAlign: 'right', fontWeight: 600 }}>
    $0.00
</td>

// Line 205 - Total
<td style={{ padding: 'var(--space-md)', textAlign: 'right', fontWeight: 700, fontSize: '1.1rem', color: 'var(--primary)' }}>
    ${order.total_amount}
</td>
```

**Required fix:**
```typescript
// Add at top of component
import { useGlobalization } from '../../../context/GlobalizationContext';

// Inside component function
const { formatPrice } = useGlobalization();

// Replace line 184 with:
<td style={{ padding: 'var(--space-md)' }}>
    {formatPrice(parseFloat(item.price))}
</td>

// Replace line 186 with:
<td style={{ padding: 'var(--space-md)', textAlign: 'right', fontWeight: 600 }}>
    {formatPrice(parseFloat(item.price) * item.quantity)}
</td>

// Replace line 193 with:
<td style={{ padding: 'var(--space-md)', textAlign: 'right', fontWeight: 600 }}>
    {formatPrice(order.subtotal || order.total_amount)}
</td>

// Replace line 197 with:
<td style={{ padding: 'var(--space-md)', textAlign: 'right', fontWeight: 600 }}>
    {formatPrice(0)}
</td>

// Replace line 201 with:
<td style={{ padding: 'var(--space-md)', textAlign: 'right', fontWeight: 600 }}>
    {formatPrice(0)}
</td>

// Replace line 205 with:
<td style={{ padding: 'var(--space-md)', textAlign: 'right', fontWeight: 700, fontSize: '1.1rem', color: 'var(--primary)' }}>
    {formatPrice(order.total_amount)}
</td>
```

**Change type:** ADD import + ADD hook usage + REPLACE 6 display locations

---

### FIX #4: `src/features/admin/pages/UserDetail.tsx`

**Location:** Line 243

**Current code (WRONG):**
```typescript
<div style={{ marginTop: '4px', fontWeight: 800, fontSize: '1.1rem' }}>
    ${(order.total / 100).toFixed(2)}
</div>
```

**Required fix:**
```typescript
// Add at top of component
import { useGlobalization } from '../../../context/GlobalizationContext';

// Inside component function
const { formatPrice } = useGlobalization();

// Replace line 243 with:
<div style={{ marginTop: '4px', fontWeight: 800, fontSize: '1.1rem' }}>
    {formatPrice(order.total / 100)}
</div>
```

**Change type:** ADD import + ADD hook usage + REPLACE display

**Note:** This file divides by 100, suggesting backend stores in cents. Verify if this is correct.

---

### FIX #5: `src/features/storefront/pages/ProductDetail.tsx` (Minor)

**Location:** Line 269

**Current code:**
```typescript
<div style={{ color: 'var(--text-muted)' }}>On orders over $100</div>
```

**Recommended fix (optional but better):**
```typescript
// Already has formatPrice imported
<div style={{ color: 'var(--text-muted)' }}>
    On orders over {formatPrice(100)}
</div>
```

**Change type:** REPLACE hardcoded text with dynamic currency

---

## SECTION 4: NEW COMPONENT CREATION

### Create: `src/components/CurrencySelector.tsx`

**Purpose:** UI dropdown for users to select currency

**Full implementation:**

```typescript
import React, { useState } from 'react';
import { useGlobalization } from '../context/GlobalizationContext';
import { Globe } from 'lucide-react';

interface Currency {
    code: string;
    name: string;
    symbol: string;
}

// Configuration: Add/remove currencies as needed
const SUPPORTED_CURRENCIES: Currency[] = [
    { code: 'USD', name: 'US Dollar', symbol: '$' },
    { code: 'EUR', name: 'Euro', symbol: '€' },
    { code: 'GBP', name: 'British Pound', symbol: '£' },
    { code: 'JPY', name: 'Japanese Yen', symbol: '¥' },
    { code: 'CAD', name: 'Canadian Dollar', symbol: 'CA$' },
    { code: 'AUD', name: 'Australian Dollar', symbol: 'A$' },
    { code: 'INR', name: 'Indian Rupee', symbol: '₹' },
    { code: 'CNY', name: 'Chinese Yuan', symbol: '¥' },
];

export const CurrencySelector: React.FC = () => {
    const { currency, refreshContext } = useGlobalization();
    const [isOpen, setIsOpen] = useState(false);

    const handleCurrencyChange = async (currencyCode: string) => {
        // Save to localStorage
        localStorage.setItem('currency', currencyCode);
        
        // Refresh context to fetch new currency data from API
        await refreshContext();
        
        // Close dropdown
        setIsOpen(false);
    };

    return (
        <div style={{ position: 'relative' }}>
            {/* Trigger Button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 'var(--space-xs)',
                    padding: 'var(--space-sm) var(--space-md)',
                    backgroundColor: 'var(--bg-main)',
                    border: '1px solid var(--border)',
                    borderRadius: 'var(--radius-md)',
                    cursor: 'pointer',
                    fontSize: '0.9rem',
                    fontWeight: 500,
                    color: 'var(--text-main)',
                    transition: 'var(--transition)',
                }}
                onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'var(--bg-hover)';
                }}
                onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'var(--bg-main)';
                }}
            >
                <Globe size={18} />
                <span>{currency.code}</span>
                <span>{currency.symbol}</span>
            </button>

            {/* Dropdown Menu */}
            {isOpen && (
                <>
                    {/* Backdrop - closes on click */}
                    <div
                        style={{
                            position: 'fixed',
                            top: 0,
                            left: 0,
                            right: 0,
                            bottom: 0,
                            zIndex: 999,
                        }}
                        onClick={() => setIsOpen(false)}
                    />
                    
                    {/* Dropdown */}
                    <div
                        style={{
                            position: 'absolute',
                            top: 'calc(100% + 8px)',
                            right: 0,
                            backgroundColor: 'var(--bg-card)',
                            border: '1px solid var(--border)',
                            borderRadius: 'var(--radius-md)',
                            boxShadow: 'var(--shadow-lg)',
                            minWidth: '220px',
                            maxHeight: '300px',
                            overflowY: 'auto',
                            zIndex: 1000,
                        }}
                    >
                        {SUPPORTED_CURRENCIES.map((curr) => (
                            <button
                                key={curr.code}
                                onClick={() => handleCurrencyChange(curr.code)}
                                style={{
                                    width: '100%',
                                    padding: 'var(--space-sm) var(--space-md)',
                                    textAlign: 'left',
                                    border: 'none',
                                    backgroundColor: currency.code === curr.code 
                                        ? 'rgba(var(--primary-rgb), 0.1)' 
                                        : 'transparent',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    color: 'var(--text-main)',
                                    fontSize: '0.875rem',
                                    transition: 'var(--transition)',
                                }}
                                onMouseEnter={(e) => {
                                    if (currency.code !== curr.code) {
                                        e.currentTarget.style.backgroundColor = 'var(--bg-hover)';
                                    }
                                }}
                                onMouseLeave={(e) => {
                                    if (currency.code !== curr.code) {
                                        e.currentTarget.style.backgroundColor = 'transparent';
                                    }
                                }}
                            >
                                <span>{curr.name}</span>
                                <span style={{ 
                                    fontWeight: 600,
                                    color: currency.code === curr.code ? 'var(--primary)' : 'inherit'
                                }}>
                                    {curr.symbol} {curr.code}
                                </span>
                            </button>
                        ))}
                    </div>
                </>
            )}
        </div>
    );
};

export default CurrencySelector;
```

**Features:**
- ✅ Dropdown with backdrop
- ✅ Highlights current currency
- ✅ Saves to localStorage
- ✅ Calls refreshContext() to update prices
- ✅ Hover effects
- ✅ Click outside to close

---

## SECTION 5: INTEGRATION INTO LAYOUTS

### Update: `src/features/storefront/StorefrontLayout.tsx`

**Add currency selector to header/navbar**

**Location:** Find the header/navbar section (usually near top of render)

**Add import:**
```typescript
import { CurrencySelector } from '../../components/CurrencySelector';
```

**Add to header:**
```typescript
// Find your header/navbar element and add CurrencySelector
// Example placement (adjust based on your layout):

<header style={{ 
    display: 'flex', 
    justifyContent: 'space-between', 
    alignItems: 'center',
    padding: 'var(--space-md) var(--space-xl)'
}}>
    {/* Logo / Nav Items */}
    <div>...</div>
    
    {/* Right side items */}
    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
        <CurrencySelector />
        {/* Other header items: cart, profile, etc. */}
    </div>
</header>
```

---

### Update: `src/features/admin/AdminLayout.tsx`

**Add currency selector to admin header**

**Add import:**
```typescript
import { CurrencySelector } from '../../components/CurrencySelector';
```

**Add to header:**
```typescript
// Find admin header and add CurrencySelector
// Similar placement as storefront

<header>
    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
        <CurrencySelector />
        {/* Other admin header items */}
    </div>
</header>
```

---

## SECTION 6: API INTEGRATION

### Current API endpoint: `/api/v1/context`

**Request:**
```http
GET /api/v1/context
Headers:
  X-Currency: EUR
  X-Timezone: America/New_York
```

**Expected response:**
```json
{
    "currency": {
        "active_code": "EUR",
        "symbol": "€",
        "exchange_rate": 0.85,
        "decimals": 2,
        "position": "right"
    },
    "timezone": "America/New_York"
}
```

### Ensure API headers are sent

**Update:** `src/services/api.ts`

**Current code (lines 12-18):**
```typescript
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('auth_token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});
```

**Add currency header:**
```typescript
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('auth_token');
    const currency = localStorage.getItem('currency') || 'USD';
    
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    
    // Add currency header to ALL requests
    config.headers['X-Currency'] = currency;
    
    return config;
});
```

**Why:** Backend needs to know which currency to return prices in.

---

## SECTION 7: BACKEND REQUIREMENTS

### Required backend endpoints:

#### 1. Context Endpoint (VERIFY EXISTS)
```
GET /api/v1/context
Headers: X-Currency, X-Timezone
Returns: Current currency settings + exchange rate
```

#### 2. Currencies List (VERIFY EXISTS)
```
GET /api/v1/currencies
Returns: List of supported currencies
Response example:
{
    "data": [
        {
            "code": "USD",
            "name": "US Dollar",
            "symbol": "$",
            "decimals": 2,
            "position": "left",
            "is_active": true
        },
        {
            "code": "EUR",
            "name": "Euro",
            "symbol": "€",
            "decimals": 2,
            "position": "right",
            "is_active": true
        }
    ]
}
```

#### 3. Exchange Rates (VERIFY EXISTS OR CREATE)
```
GET /api/v1/exchange-rates
Returns: Current exchange rates
Response example:
{
    "base": "USD",
    "rates": {
        "EUR": 0.85,
        "GBP": 0.73,
        "JPY": 110.50
    },
    "updated_at": "2026-02-13T10:00:00Z"
}
```

### Backend must:
- ✅ Accept `X-Currency` header in all requests
- ✅ Convert all prices to requested currency
- ✅ Use stored exchange rates
- ✅ Return currency metadata (symbol, decimals, position)
- ✅ Cache exchange rates (update daily or hourly)

---

## SECTION 8: TESTING CHECKLIST

### Test Plan for AI Agent:

#### Phase 1: Fix Verification
- [ ] Open `OrderList.tsx` - verify prices show with formatPrice()
- [ ] Open `ProductList.tsx` - verify prices show with formatPrice()
- [ ] Open `OrderDetail.tsx` - verify all 6 price locations use formatPrice()
- [ ] Open `UserDetail.tsx` - verify price uses formatPrice()
- [ ] No console errors about missing imports
- [ ] All prices display with $ (USD) by default

#### Phase 2: Component Creation
- [ ] `CurrencySelector.tsx` created in `src/components/`
- [ ] No TypeScript errors
- [ ] Component renders without crashes

#### Phase 3: Integration
- [ ] Storefront header shows currency selector
- [ ] Admin header shows currency selector
- [ ] Clicking selector opens dropdown
- [ ] Dropdown shows all currencies
- [ ] Current currency is highlighted

#### Phase 4: Functionality
- [ ] Select EUR - all prices update to €
- [ ] Select GBP - all prices update to £
- [ ] Select JPY - all prices update to ¥ (no decimals)
- [ ] Refresh page - currency persists
- [ ] Navigate between pages - currency persists
- [ ] Backend receives `X-Currency` header

#### Phase 5: Edge Cases
- [ ] Test with 0.00 amounts
- [ ] Test with large amounts (1,000,000)
- [ ] Test with 3+ decimal places
- [ ] Test symbol position (left vs right)
- [ ] Test page load without localStorage currency
- [ ] Test API failure - should fallback to USD

---

## SECTION 9: COMMON ERRORS AND FIXES

### Error 1: "useGlobalization must be used within a GlobalizationProvider"
**Cause:** Component not wrapped in provider
**Fix:** Check `src/main.tsx` or `src/App.tsx` - ensure:
```typescript
<GlobalizationProvider>
    <App />
</GlobalizationProvider>
```

### Error 2: Prices still show $ after selecting EUR
**Cause:** Backend not returning converted prices
**Fix:** Check backend receives `X-Currency` header and converts prices

### Error 3: Currency selector not showing
**Cause:** Not added to layout or import path wrong
**Fix:** Verify import path: `import { CurrencySelector } from '../../components/CurrencySelector';`

### Error 4: Dropdown doesn't close on click outside
**Cause:** Backdrop not working
**Fix:** Check z-index values: backdrop=999, dropdown=1000

### Error 5: localStorage.getItem('currency') returns null
**Cause:** Never been set
**Fix:** Add default in GlobalizationContext:
```typescript
const savedCurrency = localStorage.getItem('currency') || 'USD';
```

---

## SECTION 10: FILE STRUCTURE REFERENCE

```
src/
├── components/
│   ├── ui/
│   │   └── ... (existing UI components)
│   └── CurrencySelector.tsx  ← CREATE THIS
│
├── context/
│   └── GlobalizationContext.tsx  ← ALREADY EXISTS (GOOD!)
│
├── features/
│   ├── admin/
│   │   ├── AdminLayout.tsx  ← UPDATE (add CurrencySelector)
│   │   └── pages/
│   │       ├── OrderList.tsx  ← FIX (line 120)
│   │       ├── ProductList.tsx  ← FIX (line 158)
│   │       ├── OrderDetail.tsx  ← FIX (lines 184, 186, 193, 197, 201, 205)
│   │       └── UserDetail.tsx  ← FIX (line 243)
│   │
│   └── storefront/
│       ├── StorefrontLayout.tsx  ← UPDATE (add CurrencySelector)
│       └── pages/
│           └── ProductDetail.tsx  ← OPTIONAL FIX (line 269)
│
└── services/
    └── api.ts  ← UPDATE (add X-Currency header)
```

---

## SECTION 11: IMPLEMENTATION PRIORITY

### Priority 1: CRITICAL (Do first)
1. Fix 4 files with hardcoded currency
   - OrderList.tsx
   - ProductList.tsx
   - OrderDetail.tsx
   - UserDetail.tsx
2. Update api.ts to send X-Currency header

**Estimated time:** 30-45 minutes

### Priority 2: HIGH (Do second)
3. Create CurrencySelector.tsx component
4. Add to StorefrontLayout.tsx
5. Add to AdminLayout.tsx

**Estimated time:** 1-2 hours

### Priority 3: MEDIUM (Do third)
6. Test all pages with different currencies
7. Verify backend integration
8. Fix edge cases

**Estimated time:** 1-2 hours

### Priority 4: LOW (Optional enhancements)
9. Add currency to URL params for sharing
10. Add geolocation-based default currency
11. Add loading states during currency change
12. Add currency conversion rate display

**Estimated time:** 2-4 hours

---

## SECTION 12: VERIFICATION COMMANDS

### For AI agents to verify changes:

```bash
# 1. Check if formatPrice is used in OrderList
grep -n "formatPrice" src/features/admin/pages/OrderList.tsx

# 2. Check if formatPrice is used in ProductList
grep -n "formatPrice" src/features/admin/pages/ProductList.tsx

# 3. Check if formatPrice is used in OrderDetail
grep -n "formatPrice" src/features/admin/pages/OrderDetail.tsx

# 4. Check if formatPrice is used in UserDetail
grep -n "formatPrice" src/features/admin/pages/UserDetail.tsx

# 5. Check if CurrencySelector exists
ls src/components/CurrencySelector.tsx

# 6. Check if CurrencySelector is imported in layouts
grep -n "CurrencySelector" src/features/storefront/StorefrontLayout.tsx
grep -n "CurrencySelector" src/features/admin/AdminLayout.tsx

# 7. Check if X-Currency header is sent
grep -n "X-Currency" src/services/api.ts

# 8. Find all remaining hardcoded $ symbols (should be minimal)
grep -rn '\$[0-9]' src/features/admin/pages/ src/features/storefront/
```

**Expected results after fixes:**
- Commands 1-4: Should show line numbers with `formatPrice`
- Command 5: Should show file exists
- Commands 6-7: Should show line numbers with imports/usage
- Command 8: Should show minimal results (only in comments or non-price contexts)

---

## SECTION 13: ROLLBACK PLAN

### If something breaks:

#### Rollback Step 1: Revert file changes
```bash
git checkout src/features/admin/pages/OrderList.tsx
git checkout src/features/admin/pages/ProductList.tsx
git checkout src/features/admin/pages/OrderDetail.tsx
git checkout src/features/admin/pages/UserDetail.tsx
```

#### Rollback Step 2: Remove new component
```bash
rm src/components/CurrencySelector.tsx
```

#### Rollback Step 3: Revert layout changes
```bash
git checkout src/features/storefront/StorefrontLayout.tsx
git checkout src/features/admin/AdminLayout.tsx
```

#### Rollback Step 4: Revert API changes
```bash
git checkout src/services/api.ts
```

**Note:** Make git commits after each phase for easier rollback.

---

## SECTION 14: SUCCESS CRITERIA

### Definition of Done:

✅ **Phase 1 Complete when:**
- All 4 files use `formatPrice()` instead of hardcoded `$`
- No TypeScript errors
- Prices still display correctly (in USD)
- No runtime errors in browser console

✅ **Phase 2 Complete when:**
- CurrencySelector component created and renders
- Component added to both layouts
- Dropdown opens and closes correctly
- No console errors

✅ **Phase 3 Complete when:**
- Can select different currencies from dropdown
- Prices update immediately after selection
- Currency persists after page reload
- Currency persists when navigating between pages
- Backend logs show correct `X-Currency` header

✅ **Phase 4 Complete when:**
- All test cases pass (see Section 8)
- Works with USD, EUR, GBP, JPY, INR
- Symbol position correct ($ left, € right)
- Decimal places correct (USD: 2, JPY: 0)
- No visual glitches or layout issues

---

## SECTION 15: ADDITIONAL NOTES FOR AI AGENTS

### Code Style Guidelines:
- Use functional components (React hooks)
- Use TypeScript interfaces for type safety
- Follow existing naming conventions
- Use existing CSS custom properties (var(--primary), var(--space-md), etc.)
- Import from relative paths for local files
- Use `useGlobalization()` hook for currency
- Don't modify working files unnecessarily

### Files to NOT modify:
- `src/context/GlobalizationContext.tsx` (already perfect)
- Files already using `formatPrice()` correctly
- Form input components (price inputs don't need formatting)
- Mock data files
- Configuration files

### Important assumptions:
- Backend API endpoint `/api/v1/context` exists and works
- Backend accepts `X-Currency` header
- Backend returns prices converted to requested currency
- Exchange rates are managed by backend
- Currency persistence uses localStorage (standard web approach)

### Performance considerations:
- `formatPrice()` uses memoization (useMemo in context)
- Only re-renders when currency changes
- localStorage access is synchronous and fast
- API call to `/api/v1/context` happens once on mount and on currency change

---

## SECTION 16: QUICK REFERENCE COMMANDS

### For AI agent to implement:

```bash
# Step 1: Navigate to project
cd /path/to/frontend

# Step 2: Create new component
touch src/components/CurrencySelector.tsx
# Then copy implementation from Section 4

# Step 3: Update files (use text editor or sed)
# Edit OrderList.tsx, ProductList.tsx, OrderDetail.tsx, UserDetail.tsx
# See Section 3 for exact changes

# Step 4: Update layouts
# Edit StorefrontLayout.tsx and AdminLayout.tsx
# See Section 5 for exact changes

# Step 5: Update API service
# Edit api.ts
# See Section 6 for exact changes

# Step 6: Verify changes
npm run lint  # Check for errors
npm run build  # Ensure builds successfully
npm run dev  # Test in browser

# Step 7: Run verification commands (Section 12)
```

---

## SECTION 17: EXPECTED OUTPUT BEHAVIOR

### Before fixes:
```
Product List: $19.99 (hardcoded, always USD)
Order Total: $156.78 (hardcoded, always USD)
Cart Subtotal: $45.99 (correct, using formatPrice)
```

### After fixes:
```
Product List: $19.99 (USD selected)
Order Total: $156.78 (USD selected)
Cart Subtotal: $45.99 (USD selected)

[User selects EUR from dropdown]

Product List: €16.99 (converted)
Order Total: €133.26 (converted)
Cart Subtotal: €39.09 (converted)
```

---

## CONCLUSION

**Total changes required:**
- 4 files to fix (add `formatPrice()`)
- 1 file to create (`CurrencySelector.tsx`)
- 2 files to update (add component to layouts)
- 1 file to update (add API header)

**Total lines of code:**
- ~20 lines to fix in existing files
- ~150 lines for new component
- ~10 lines for layout integration
- ~3 lines for API header

**Complexity:** LOW to MEDIUM
**Risk:** LOW (existing infrastructure already works)
**Testing effort:** MEDIUM (need to test multiple currencies)

**Estimated total time:** 3-4 hours for complete implementation and testing

---

**END OF AI AGENT INSTRUCTIONS**
