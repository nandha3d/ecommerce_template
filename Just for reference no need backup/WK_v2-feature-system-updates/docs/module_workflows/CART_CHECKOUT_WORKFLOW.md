# WaferKings Cart & Checkout Workflow

## Overview
This document covers the shopping cart lifecycle, from adding items to the final checkout initialization. It includes session-based guest carts, authenticated user carts, cart merging, coupon/discount support, cart recovery for abandoned carts, and stock/price validation before handing off to the Payment module.

---

## Architecture

### Components
- **Frontend**: React (`CartPage`, `CheckoutPage`, `cartSlice`).
- **Backend**: Laravel (`CartController`, `CouponController`, `CartRecoveryController`, `CartService`, `CouponService`, `AbandonedCartService`).
- **Database**: MySQL (`carts`, `cart_items`, `coupons`, `coupon_redemptions`, `cart_recovery_tokens`, `cart_abandonment_emails`).

### Flow Diagram

```mermaid
sequenceDiagram
    participant User
    participant React as Frontend
    participant API as Backend
    participant DB as Database

    %% Add Item
    User->>React: Add to Cart
    React->>API: POST /api/cart/items
    API->>DB: Check Stock
    alt Stock Available
        API->>DB: Add/Update Item
        DB-->>API: Updated Cart
        API-->>React: Cart Data + Session Cookie
    else Out of Stock
        API-->>React: 422 Error
    end

    %% Apply Coupon
    User->>React: Enter Coupon Code
    React->>API: POST /api/cart/coupon
    API->>DB: Validate Coupon (active, min order, usage limit)
    alt Valid Coupon
        API->>DB: Apply Discount, Recalculate Totals
        API-->>React: Updated Cart with Discount
    else Invalid
        API-->>React: 422 Error (reason)
    end

    %% Merge (Login)
    User->>React: Login
    React->>API: POST /api/cart/merge (session_id)
    API->>DB: Merge Guest Cart -> User Cart
    API-->>React: Merged Cart

    %% Validate (Pre-Checkout)
    User->>React: Click Checkout
    React->>API: POST /api/cart/validate
    API->>DB: Verify Stock & Prices
    alt Valid
        API-->>React: Success
        React->>React: Redirect to Checkout
    else Changes Detected
        API-->>React: New Totals / Error
        React->>React: Show Alert
    end
```

---

## API Endpoints

### Cart Routes
| Method | Endpoint | Middleware | Description |
|--------|----------|------------|-------------|
| GET | `/api/cart` | — | Get current cart (guest via session, auth via user) |
| POST | `/api/cart/items` | — | Add item to cart |
| PATCH | `/api/cart/items/{productId}` | — | Update item quantity |
| DELETE | `/api/cart/items/{productId}` | — | Remove item from cart |
| DELETE | `/api/cart` | — | Clear entire cart |
| POST | `/api/cart/merge` | `jwt.auth` | Merge guest cart into user cart |
| POST | `/api/cart/validate` | — | Validate cart for checkout |

### Coupon Routes (License-gated: `license:coupons`)
| Method | Endpoint | Middleware | Description |
|--------|----------|------------|-------------|
| POST | `/api/cart/coupon` | `license:coupons` | Apply coupon to cart |
| DELETE | `/api/cart/coupon` | `license:coupons` | Remove coupon from cart |

### Cart Recovery Routes
| Method | Endpoint | Middleware | Description |
|--------|----------|------------|-------------|
| GET | `/api/cart/recover/{token}` | — | Restore abandoned cart via recovery link |

---

## Detailed Flows

### 1. Cart Management
- **Session Handling**: Uses a `cart_session` cookie (via `X-Cart-Session` header) to track guest carts. On login, this is merged with the user's persistent cart.
- **Add Item** (`POST /cart/items`):
  - Validates `product_id` and `quantity` (max 10 per item).
  - Checks **real-time stock** availability.
  - Recalculates totals (Subtotal, GST, Grand Total).
- **Update Item** (`PATCH /cart/items/{productId}`):
  - If quantity = 0, removes item.
  - Updates line totals and cart totals.
- **Remove Item** (`DELETE /cart/items/{productId}`): Removes and recalculates.
- **Clear Cart** (`DELETE /cart`): Removes all items.

### 2. Cart Merging (`POST /cart/merge`)
- Triggered after successful login.
- Migrates items from Guest Cart (`session_id`) to User Cart (`user_id`).
- If conflicts (item exists in both), quantities are added (up to stock limit).
- Guest cart is cleared after merge.

### 3. Coupon System
- **Apply Coupon** (`POST /cart/coupon`):
  - Validates coupon code exists and is active.
  - Checks min order amount, usage limits (global + per-user), expiry date.
  - Supports discount types: percentage, fixed amount.
  - Recalculates cart totals with discount applied.
- **Remove Coupon** (`DELETE /cart/coupon`):
  - Removes applied coupon and recalculates totals.
- **License Gating**: Coupon routes require `license:coupons` module to be active.
- See **[Coupon & Discount Workflow](COUPON_DISCOUNT_WORKFLOW.md)** for full details.

### 4. Checkout Validation (`POST /cart/validate`)
**Critical Step:** Before initiating payment, the cart is re-validated.
- **Stock Check**: Ensures items haven't sold out while in cart.
- **Price Check**: Detects if product prices changed since item was added.
- **Response**: Returns `valid: true/false`. If false, provides updated items/totals.

### 5. Checkout Initialization
(See **[Payment Workflow](PAYMENT_WORKFLOW.md)** for full payment details)
- **Init** (`POST /checkout/init`): Creates Order from Cart.
- **Fraud Check**: API runs fraud detection before order creation.
- **Razorpay Order**: Generates Razorpay order ID for payment.

### 6. Cart Recovery (Abandoned Carts)
- **Background**: `AbandonedCartService` identifies carts inactive for >24 hours.
- **Recovery Email Sequence**: Multi-step email campaign (1hr, 4hr, 24hr, 72hr).
- **Recovery Link**: `GET /cart/recover/{token}` restores the cart for the user.
- **Tracking**: Email opens and clicks are tracked.
- See **[Abandoned Cart Recovery Workflow](ABANDONED_CART_RECOVERY_WORKFLOW.md)** for full details.

---

## Frontend Integration

| File | Purpose |
|------|---------|
| `src/pages/CartPage.tsx` | Cart view, quantity adjustments, coupon input, proceed to checkout |
| `src/pages/CheckoutPage.tsx` | Shipping form, order summary, payment initiation |
| `src/store/slices/cartSlice.ts` | Redux state: items, totals, add/update/remove/clear/merge actions |
| `src/services/cartService.ts` | API calls: getCart, addItem, updateItem, removeItem, clearCart, mergeCart |
| `src/services/checkoutService.ts` | API calls: initCheckout, verifyPayment |

---

## Database Schema

### `carts`
| Column | Type | Description |
|--------|------|-------------|
| `id` | bigint | Primary key |
| `user_id` | bigint | FK to users (nullable for guests) |
| `session_id` | string | Session identifier (nullable for auth users) |
| `items_count` | integer | Number of distinct items |
| `items_qty` | integer | Total quantity of all items |
| `grand_total` | decimal | Final total (after discounts + tax) |
| `base_total` | decimal | Subtotal before tax/discounts |
| `discount_amount` | decimal | Applied coupon discount |
| `created_at` | timestamp | Cart creation time |
| `updated_at` | timestamp | Last activity (used for abandonment detection) |

### `cart_items`
| Column | Type | Description |
|--------|------|-------------|
| `id` | bigint | Primary key |
| `cart_id` | bigint | FK to carts |
| `product_id` | bigint | FK to products |
| `quantity` | integer | Item quantity |
| `unit_price` | decimal | Price at time of adding |
| `total` | decimal | Line total (price × quantity) |
| `tax_amount` | decimal | GST amount |
| `gst_rate` | decimal | GST rate percentage |
