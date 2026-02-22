# WaferKings Coupon & Discount Workflow

## Overview
This document describes the coupon/discount system that allows customers to apply promotional codes during checkout. The system supports percentage and fixed-amount discounts, usage limits, minimum order requirements, and per-user redemption tracking. The feature is **license-gated** — it requires the `coupons` module license to be active.

---

## Architecture

### Components
- **Frontend**: Cart page coupon input, Redux state.
- **Backend**:
  - `CouponController` — Apply/remove coupon from cart.
  - `Admin\AdminCouponController` — Admin CRUD + statistics.
  - `CouponService` — Validation, calculation, and redemption logic.
- **Database**: `coupons`, `coupon_redemptions` tables.
- **License Gate**: `license:coupons` middleware on all coupon routes.

---

## API Endpoints

### Customer Coupon Routes (License-gated)
| Method | Endpoint | Middleware | Description |
|--------|----------|------------|-------------|
| POST | `/api/cart/coupon` | `license:coupons` | Apply coupon code to cart |
| DELETE | `/api/cart/coupon` | `license:coupons` | Remove applied coupon |

### Admin Coupon Routes (`jwt.auth` + `admin` + `license:coupons`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/coupons` | List all coupons |
| POST | `/api/admin/coupons` | Create new coupon |
| GET | `/api/admin/coupons/{id}` | View coupon detail |
| PUT | `/api/admin/coupons/{id}` | Update coupon |
| DELETE | `/api/admin/coupons/{id}` | Delete coupon |
| GET | `/api/admin/coupons/{id}/stats` | Coupon usage statistics |

---

## Detailed Workflows

### 1. Coupon Application (`POST /api/cart/coupon`)

**Input:**
```json
{
  "code": "WELCOME10"
}
```

**Validation Flow** (`CouponService::validateCoupon()`):
1. **Exists**: Coupon code exists in database.
2. **Active**: `is_active = true`.
3. **Not Expired**: `expires_at` is null or in the future.
4. **Not Started**: `starts_at` is null or in the past.
5. **Min Order**: Cart total meets `min_order_amount`.
6. **Global Usage Limit**: Total redemptions < `max_uses` (if set).
7. **Per-User Limit**: User's redemptions < `max_uses_per_user` (if set).

**Application Flow** (`CouponService::applyCoupon()`):
1. Validate coupon against cart and user.
2. Calculate discount amount based on type:
   - **Percentage**: `cart_total × (discount_value / 100)`, capped at `max_discount_amount`.
   - **Fixed**: `discount_value`, capped at cart total.
3. Update cart: set `discount_amount`, recalculate `grand_total`.
4. Return updated cart with discount applied.

**Response:**
```json
{
  "success": true,
  "data": {
    "cart": {
      "items_count": 3,
      "base_total": 899,
      "discount_amount": 89.90,
      "grand_total": 809.10,
      "coupon": {
        "code": "WELCOME10",
        "type": "percentage",
        "discount_value": 10
      }
    }
  }
}
```

### 2. Coupon Removal (`DELETE /api/cart/coupon`)
- Removes applied coupon from cart.
- Recalculates totals without discount.
- Returns updated cart.

### 3. Checkout Integration
- During `POST /checkout/init`, the `CouponService::calculateCheckoutTotals()` method:
  1. Re-validates the coupon is still valid.
  2. Calculates final totals with discount.
  3. Records the coupon in the order.
- On successful payment, `CouponService::recordRedemption()`:
  1. Creates `CouponRedemption` record.
  2. Increments coupon usage count.

### 4. Admin Coupon Management

#### Create Coupon (`POST /api/admin/coupons`)
**Input:**
```json
{
  "code": "WELCOME10",
  "type": "percentage",
  "discount_value": 10,
  "max_discount_amount": 200,
  "min_order_amount": 500,
  "max_uses": 1000,
  "max_uses_per_user": 1,
  "starts_at": "2026-02-01T00:00:00Z",
  "expires_at": "2026-03-01T00:00:00Z",
  "is_active": true,
  "description": "10% off for new customers"
}
```

| Field | Type | Description |
|-------|------|-------------|
| `code` | string | Unique coupon code (uppercase) |
| `type` | enum | `percentage` or `fixed` |
| `discount_value` | decimal | Discount % or amount |
| `max_discount_amount` | decimal | Cap for percentage discounts (nullable) |
| `min_order_amount` | decimal | Minimum cart total required (nullable) |
| `max_uses` | integer | Total global usage limit (nullable = unlimited) |
| `max_uses_per_user` | integer | Per-user usage limit (nullable = unlimited) |
| `starts_at` | timestamp | Coupon start date (nullable = immediate) |
| `expires_at` | timestamp | Coupon expiry date (nullable = no expiry) |
| `is_active` | boolean | Active toggle |
| `description` | text | Internal description |

#### Coupon Statistics (`GET /api/admin/coupons/{id}/stats`)
**Response:**
```json
{
  "total_redemptions": 156,
  "unique_users": 142,
  "total_discount_given": 12450,
  "average_order_value": 850,
  "revenue_influenced": 132600
}
```

---

## License Gating
The coupon feature requires the `coupons` module license to be active:
- **Backend**: `license:coupons` middleware blocks all coupon routes when disabled.
- **Frontend**: UI checks module status and hides coupon input when disabled.
- **Admin**: Coupon management routes also gated.

See **[IT & License Workflow](IT_LICENSE_WORKFLOW.md)** for module management details.

---

## Database Schema

### `coupons`
| Column | Type | Description |
|--------|------|-------------|
| `id` | bigint | Primary key |
| `code` | string | Unique coupon code |
| `type` | enum | percentage, fixed |
| `discount_value` | decimal | Discount amount/percentage |
| `max_discount_amount` | decimal | Max discount cap (nullable) |
| `min_order_amount` | decimal | Minimum order requirement (nullable) |
| `max_uses` | integer | Global usage limit (nullable) |
| `max_uses_per_user` | integer | Per-user limit (nullable) |
| `times_used` | integer | Current usage count |
| `starts_at` | timestamp | Start date (nullable) |
| `expires_at` | timestamp | Expiry date (nullable) |
| `is_active` | boolean | Active toggle |
| `description` | text | Internal description |
| `created_at` | timestamp | Creation date |
| `updated_at` | timestamp | Last update |

### `coupon_redemptions`
| Column | Type | Description |
|--------|------|-------------|
| `id` | bigint | Primary key |
| `coupon_id` | bigint | FK to coupons |
| `user_id` | bigint | FK to users |
| `order_id` | bigint | FK to orders |
| `discount_amount` | decimal | Actual discount applied |
| `created_at` | timestamp | Redemption timestamp |
