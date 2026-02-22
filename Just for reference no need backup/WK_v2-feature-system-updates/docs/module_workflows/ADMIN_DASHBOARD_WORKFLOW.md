# WaferKings Admin Dashboard & Management Workflow

## Overview
This document covers the Admin Dashboard functionalities, including dashboard analytics, product management, order management, user management, coupon management, abandoned cart monitoring, fraud detection, and payment analytics.

---

## Architecture

### Components
- **Frontend**: `AdminDashboard`, `AdminProducts`, `AdminOrders`, `AdminOrderDetail`, `AdminUsers`.
- **Backend Controllers**:
  - `AdminController` — Dashboard stats, products CRUD, orders, abandoned carts, users.
  - `Admin\FraudController` — Fraud checks, blocked entities, IP history.
  - `Admin\PaymentAnalyticsController` — Payment metrics and reporting.
  - `Admin\RefundController` — Refund management.
  - `Admin\AdminCouponController` — Coupon CRUD and stats.
  - `Admin\PageController` — CMS page management.
  - `Admin\ShippingController` — Warehouse and shipment management.
  - `Admin\ReturnManagementController` — Return request lifecycle.
- **Services**: `FraudDetectionService`, `PaymentAnalyticsService`, `CouponService`.
- **Caching**: Dashboard stats cached for 5 minutes.

### Access Control
All admin routes require `jwt.auth` + `admin` middleware. Users must have `role = 'admin'`.

---

## API Endpoints

### Dashboard
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/dashboard` | Dashboard overview metrics (5-min cache) |

### Product Management
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/products` | List products (with pagination, search) |
| GET | `/api/admin/products/trashed` | List soft-deleted products |
| GET | `/api/admin/products/{id}` | Get product detail |
| POST | `/api/admin/products` | Create product (with image upload) |
| POST | `/api/admin/products/{id}` | Update product (FormData for images) |
| DELETE | `/api/admin/products/{id}` | Soft delete product |
| POST | `/api/admin/products/{id}/restore` | Restore soft-deleted product |
| DELETE | `/api/admin/products/{id}/force` | Permanently delete product |
| PATCH | `/api/admin/products/{id}/status` | Toggle active/inactive |
| PATCH | `/api/admin/products/{id}/stock` | Update stock quantity |

### Order Management
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/orders` | List orders (filters: status, payment, date, search) |
| GET | `/api/admin/orders/{id}` | Get order detail |
| PATCH | `/api/admin/orders/{id}/status` | Update order status |

### User Management
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/users` | List all users (paginated) |

### Abandoned Carts
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/abandoned-carts` | List abandoned carts (>24hr inactive) |
| GET | `/api/admin/abandoned-carts/stats` | Cart recovery statistics |
| POST | `/api/admin/abandoned-carts/{cart}/send-recovery` | Manually trigger recovery email |

### Coupon Management (License-gated: `license:coupons`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/coupons` | List all coupons |
| POST | `/api/admin/coupons` | Create coupon |
| GET | `/api/admin/coupons/{id}` | View coupon detail |
| PUT | `/api/admin/coupons/{id}` | Update coupon |
| DELETE | `/api/admin/coupons/{id}` | Delete coupon |
| GET | `/api/admin/coupons/{id}/stats` | Coupon usage statistics |

### Fraud Management
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/fraud/dashboard` | Fraud overview metrics |
| GET | `/api/admin/fraud/checks` | List fraud checks (filters: status, score) |
| GET | `/api/admin/fraud/checks/{id}` | View fraud check detail |
| GET | `/api/admin/fraud/blocked` | List blocked entities |
| POST | `/api/admin/fraud/block` | Block entity (IP, email, card, device) |
| DELETE | `/api/admin/fraud/unblock/{id}` | Unblock entity |
| GET | `/api/admin/fraud/ip/{ip}` | IP address history |

### Payment Analytics
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/analytics/payments` | Full payment dashboard |
| GET | `/api/admin/analytics/payments/realtime` | Real-time metrics (5-min cache) |
| GET | `/api/admin/analytics/payments/success-rate` | Payment success rate trends |
| GET | `/api/admin/analytics/payments/daily` | Daily breakdown (revenue, orders) |
| GET | `/api/admin/analytics/payments/recovery` | Payment recovery statistics |
| GET | `/api/admin/analytics/payments/refunds` | Refund metrics |
| GET | `/api/admin/analytics/payments/failures` | Top failure reasons analysis |

### Refund Management
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/refunds` | List refund requests |
| GET | `/api/admin/refunds/{id}` | View refund detail |
| POST | `/api/admin/refunds` | Initiate direct refund (admin) |
| GET | `/api/admin/refunds/stats` | Refund statistics |

---

## Detailed Workflows

### 1. Dashboard Overview (`GET /api/admin/dashboard`)
Provides high-level metrics with 5-minute caching:

```json
{
  "orders": {
    "today": 25,
    "month": 340,
    "pending": 12,
    "processing": 8
  },
  "revenue": {
    "today": 45000,
    "month": 680000,
    "total": 2500000
  },
  "products": {
    "active": 48,
    "out_of_stock": 3
  },
  "abandoned_carts": 15,
  "users": {
    "total": 1200,
    "new_today": 8
  }
}
```

### 2. Product Management
- **CRUD**: Full lifecycle with form validation via `ProductRequest`.
- **Image Handling**: Uploads to `public/products` directory. Supports multiple images as JSON array.
- **Soft Deletes**:
  - `DELETE /admin/products/{id}`: Soft deletes (moves to Trash).
  - `POST /admin/products/{id}/restore`: Recovers from Trash.
  - `DELETE /admin/products/{id}/force`: Permanently removes (with image cleanup).
- **Status Toggle** (`PATCH /admin/products/{id}/status`): Enable/disable product visibility.
- **Stock Management** (`PATCH /admin/products/{id}/stock`): Direct stock quantity updates.
- **Cache Clearing**: All product mutations flush the product cache.

### 3. Order Operations
- **Filtering**: Status, Payment Status, Date Range, Search (by order ID or email).
- **Status Updates**: Validates state machine transitions. Updates timestamps (`shipped_at`, `delivered_at`).
- **Notes**: Appends timestamped internal notes to order record.

### 4. Fraud Detection Dashboard
The fraud system uses a multi-layer scoring engine (0-100). See **[Payment Workflow](PAYMENT_WORKFLOW.md)** for full details.

- **Dashboard Metrics**: Total checks, block rate, review rate, top risk factors.
- **Fraud Checks**: View individual transaction assessments with risk scores.
  - Filter by: decision (allow/review/block), score range, IP, date.
- **Blocked Entities**: Manage blocked IPs, emails, cards, devices.
  - Blocks can be temporary (with expiry) or permanent.
  - Blocking is immediate — prevents future checkout from that source.
- **IP History**: Full transaction history for a specific IP address.

### 5. Payment Analytics
Comprehensive payment reporting via `PaymentAnalyticsService`:

- **Real-Time Metrics**: Today's revenue, orders, success rate, active sessions, failed payments.
- **Success Rate**: Current vs previous period comparison with trend.
- **Daily Breakdown**: Revenue, order count, success rate per day.
- **Recovery Stats**: Failed payments, recovered count/amount, recovery rate.
- **Refund Metrics**: Total refunds, refund rate, top refund reasons.
- **Failure Analysis**: Top payment failure reasons with counts.

### 6. Abandoned Cart Management
- **List**: Carts inactive for >24 hours with customer/cart details.
- **Stats**: Total abandoned carts, recovery rate, recovered revenue.
- **Manual Recovery**: `POST /admin/abandoned-carts/{cart}/send-recovery` — manually triggers a recovery email.
- See **[Abandoned Cart Recovery Workflow](ABANDONED_CART_RECOVERY_WORKFLOW.md)** for automated recovery flow.

### 7. Coupon Management
- **CRUD**: Full coupon lifecycle.
- **Stats**: Per-coupon usage statistics (redemptions, revenue generated).
- **License-gated**: Requires `coupons` module license to be active.
- See **[Coupon & Discount Workflow](COUPON_DISCOUNT_WORKFLOW.md)** for full details.

### 8. User Management
- **List Users** (`GET /admin/users`): Paginated list of all users with role, email, order count.
- User details available for customer support and administrative purposes.

---

## Frontend Integration

| File | Purpose |
|------|---------|
| `src/pages/admin/AdminDashboard.tsx` | Dashboard overview with stats cards and charts |
| `src/pages/admin/AdminProducts.tsx` | Product listing, create/edit/delete |
| `src/pages/admin/AdminOrders.tsx` | Order listing with filters and status updates |
| `src/pages/admin/AdminOrderDetail.tsx` | Full order detail with actions |
| `src/pages/admin/AdminUsers.tsx` | User listing |
| `src/services/adminService.ts` | All admin API calls |

---

## Email Notifications
The admin system triggers various email notifications:
- `OrderConfirmationMail` — Sent to customer after successful order.
- `OrderStatusMail` — Sent on order status changes.
- `OrderShippedMail` — Sent when order is shipped with tracking info.
- `ShipmentStatusMail` — Sent on shipment status updates.
- `PaymentRecoveryMail` — Sent for failed payment recovery.
- `AbandonedCartMail` — Sent for abandoned cart recovery.
