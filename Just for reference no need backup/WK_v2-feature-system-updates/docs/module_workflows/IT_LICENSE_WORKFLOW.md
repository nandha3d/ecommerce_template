# WaferKings IT & Module License Management Workflow

## Overview
This document describes the IT-level module management system. It enables feature flagging where specific capabilities (e.g., "Order Tracking", "Coupons", "Advanced Analytics") can be enabled or disabled via license keys. This supports SaaS tiers, gradual feature rollouts, and modular deployments.

---

## Architecture

### Components
- **Actors**: IT Admin (role: `it`), Application System.
- **Frontend**:
  - `ITDashboardPage.tsx` — License management UI.
  - `licenseSlice.ts` — Redux state for active modules.
  - `licenseService.ts` — API calls for license management.
  - `useModuleLicense` hook — Frontend feature gating.
- **Backend**:
  - `LicenseController` — CRUD, activate/deactivate, module status checks.
  - `CheckModuleLicense` middleware — Route-level feature gating.
- **Database**: `module_licenses` table.

---

## API Endpoints

### Public Module Status
| Method | Endpoint | Middleware | Description |
|--------|----------|------------|-------------|
| GET | `/api/modules/status` | — | Get all module activation statuses |
| GET | `/api/modules/{moduleKey}/check` | — | Check if specific module is active |

### IT Admin Routes (`jwt.auth` + `it`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/it/licenses` | List all module licenses |
| GET | `/api/it/licenses/{id}` | View license detail |
| POST | `/api/it/licenses` | Create new module license |
| POST | `/api/it/licenses/{id}/activate` | Activate module |
| POST | `/api/it/licenses/{id}/deactivate` | Deactivate module |
| GET | `/api/it/dashboard` | IT dashboard metrics |

---

## Detailed Workflows

### 1. Module Creation (`POST /api/it/licenses`)
IT Admin defines a new licensable module:

**Input:**
```json
{
  "module_key": "track_order",
  "module_name": "Order Tracking",
  "description": "Public order tracking by order ID"
}
```

- `module_key` must be unique (e.g., `track_order`, `coupons`, `advanced_analytics`).
- Initial state: **Inactive**.
- Module is created but no routes are gated until activated.

### 2. License Activation (`POST /api/it/licenses/{id}/activate`)

**Input:**
```json
{
  "license_key": "WK-TRACK-2026-XXXXX",
  "expires_at": "2027-02-08T00:00:00Z"
}
```

**Process:**
1. Validates license key format.
2. Sets `is_active = true`.
3. Records `activated_by` (IT admin user ID) and `activated_at` timestamp.
4. Sets optional `expires_at` for time-limited licenses.

### 3. License Deactivation (`POST /api/it/licenses/{id}/deactivate`)
- Sets `is_active = false`.
- All routes protected by this module's middleware immediately return 403.
- Frontend hides associated UI elements on next status check.

### 4. Feature Gating

#### Backend Middleware (`license:{module_key}`)
Applied to routes that should be conditionally available:

```php
// In routes/api.php
Route::get('/track/{orderId}', [OrderController::class, 'track'])
    ->middleware('license:track_order');

Route::post('/cart/coupon', [CouponController::class, 'apply'])
    ->middleware('license:coupons');
```

**Middleware Logic** (`CheckModuleLicense`):
1. Receives `module_key` parameter.
2. Queries `ModuleLicense::isModuleActive($moduleKey)`.
3. Checks `is_active === true` AND `expires_at` is null or in the future.
4. If inactive → Returns 403 with message: `"Feature '{module_name}' is currently disabled"`.
5. If active → Allows request to proceed.

#### Frontend Gating

**App Initialization:**
- On app load, frontend fetches `GET /api/modules/status`.
- Response stored in `licenseSlice` Redux state.

**Component-Level Gating (`useModuleLicense` hook):**
```typescript
// In any component/page
const { isActive, isLoading } = useModuleLicense('track_order');

if (!isActive) {
  return <FeatureNotAvailable />;
}
// ... render feature
```

**Currently Gated Features:**
| Module Key | Feature | Backend Routes | Frontend Pages |
|-----------|---------|----------------|----------------|
| `track_order` | Public order tracking | `GET /track/{orderId}` | `TrackOrderPage` |
| `coupons` | Coupon/discount system | `POST/DELETE /cart/coupon`, admin coupon routes | Cart coupon input |

### 5. IT Dashboard (`GET /api/it/dashboard`)
Provides system overview metrics for IT administrators:
- Total modules created
- Active vs inactive module count
- Expiring licenses (within 30 days)
- System health status

---

## Frontend Integration

| File | Purpose |
|------|---------|
| `src/pages/it/ITDashboardPage.tsx` | IT admin dashboard with license management |
| `src/store/slices/licenseSlice.ts` | Redux state for module statuses |
| `src/services/licenseService.ts` | API calls: getModuleStatus, licenses CRUD, activate/deactivate |
| `src/hooks/useModuleLicense.ts` | Hook for feature gating in components |

---

## Configuration

### Registered Modules
Modules are stored in the database, not hardcoded. Common module keys:
- `track_order` — Public order tracking
- `coupons` — Coupon/discount system
- `advanced_analytics` — Extended payment analytics
- `cart_recovery` — Abandoned cart email campaigns

### License Key Format
License keys follow a convention: `WK-{MODULE}-{YEAR}-{RANDOM}` (e.g., `WK-TRACK-2026-A1B2C`).

---

## Database Schema (`module_licenses`)
| Column | Type | Description |
|--------|------|-------------|
| `id` | bigint | Primary key |
| `module_key` | string | Unique module identifier |
| `module_name` | string | Human-readable name |
| `description` | text | Module description |
| `license_key` | string | License key (nullable, masked in responses) |
| `is_active` | boolean | Active/inactive state |
| `expires_at` | timestamp | License expiry (nullable = permanent) |
| `activated_by` | bigint | FK to users (IT admin) |
| `activated_at` | timestamp | When activated |
| `deactivated_at` | timestamp | When deactivated |
| `created_at` | timestamp | Record creation |
| `updated_at` | timestamp | Last update |
