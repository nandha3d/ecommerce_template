# WaferKings Order Management Workflow (OMS)

## Overview
This document describes the Order Management System (OMS), covering the lifecycle of an order from placement to delivery. It includes user order tracking, admin fulfillment workflows, shipment management, priority handling, and audit trails.

---

## Architecture

### Components
- **Frontend**:
  - User: `OrdersPage`, `OrderSuccessPage`, `TrackOrderPage`.
  - Admin: `AdminOrders`, `AdminOrderDetail` (OMS Dashboard).
- **Backend**:
  - `OrderController` (User facing: list, detail, track).
  - `OMSController` (Admin facing: dashboard, status, shipments, notes).
  - `OrderManagementService` (Core business logic).
- **Database**: `orders`, `order_items`, `shipments`, `shipment_items`, `order_events`, `inventory_reservations`.

### Order State Machine

```mermaid
stateDiagram-v2
    [*] --> pending: Order Created
    pending --> processing: Payment Authorized
    processing --> confirmed: Admin Confirms
    confirmed --> packed: Items Packed
    packed --> shipped: Handed to Courier
    shipped --> delivered: Customer Received
    pending --> cancelled: User/Admin Cancels
    processing --> cancelled: Admin Cancels
    confirmed --> cancelled: Admin Cancels (pre-ship)
    delivered --> refunded: Full Refund Processed
```

**Statuses:**
- `pending` — Created, awaiting payment.
- `processing` — Paid/Authorized, in queue.
- `confirmed` — Acknowledged by Admin/System.
- `packed` — Items packed, ready for shipping.
- `shipped` — Handed to courier with AWB.
- `delivered` — Customer received.
- `cancelled` — Terminated (before shipment).
- `refunded` — Money returned.

---

## API Endpoints

### User Routes (Authenticated)
| Method | Endpoint | Middleware | Description |
|--------|----------|------------|-------------|
| GET | `/api/orders` | `jwt.auth` | List user's orders (paginated, 10/page) |
| GET | `/api/orders/{order}` | `jwt.auth` | View order details (ownership enforced) |

### Public Track Route
| Method | Endpoint | Middleware | Description |
|--------|----------|------------|-------------|
| GET | `/api/track/{orderId}` | `license:track_order` | Track order by order ID (public, PII masked) |

### OMS Admin Routes (Admin Only)
| Method | Endpoint | Middleware | Description |
|--------|----------|------------|-------------|
| GET | `/api/oms/dashboard` | `jwt.auth`, `admin` | Real-time OMS metrics |
| GET | `/api/oms/orders` | `jwt.auth`, `admin` | List orders with filters |
| PATCH | `/api/oms/orders/{id}/status` | `jwt.auth`, `admin` | Update order status |
| PATCH | `/api/oms/orders/{id}/priority` | `jwt.auth`, `admin` | Set order priority |
| POST | `/api/oms/orders/{id}/cancel` | `jwt.auth`, `admin` | Cancel order |
| POST | `/api/oms/orders/{id}/note` | `jwt.auth`, `admin` | Add internal note |
| GET | `/api/oms/orders/{id}/timeline` | `jwt.auth`, `admin` | Order event timeline |
| GET | `/api/oms/orders/{id}/unfulfilled-items` | `jwt.auth`, `admin` | Get items not yet shipped |
| POST | `/api/oms/orders/{id}/shipments` | `jwt.auth`, `admin` | Create shipment (partial fulfillment) |
| PATCH | `/api/oms/shipments/{id}/status` | `jwt.auth`, `admin` | Update shipment status |
| GET | `/api/oms/couriers` | `jwt.auth`, `admin` | List available couriers |

---

## Detailed Workflows

### 1. User Order Management

#### List Orders (`GET /api/orders`)
- Returns paginated list (10 per page) of user's orders.
- Each order includes: order_id, status, status_label, total, item count, dates.

#### View Order (`GET /api/orders/{id}`)
- Ownership check: only the order's user can view it.
- Returns full details: items, shipping address, payment status, shipment info.

#### Track Order (`GET /api/track/{orderId}`)
- **Public endpoint** — requires only the order ID string (e.g., `WK-20260208-A1B2`).
- **Privacy**: Masks customer name (e.g., "John Doe" → "J*** D***"), hides full address/phone.
- **License-gated**: Protected by `license:track_order` middleware.
- **Frontend**: `TrackOrderPage.tsx` with order ID search form.

### 2. OMS Dashboard (`GET /api/oms/dashboard`)
Real-time metrics for admin fulfillment:
- **Order Counts**: By status (Pending, Confirmed, Processing, etc.).
- **Fulfillment**: Unfulfilled paid orders, Orders exceeding SLA.
- **Shipments**: Pending, In Transit, RTO counts.
- **Revenue**: Today's revenue, total orders today.
- **Priority**: Urgent and high-priority order counts.

### 3. Order Processing & Fulfillment

#### A. Status Transitions (`PATCH /api/oms/orders/{id}/status`)
- Validates transition is allowed by state machine (e.g., cannot skip `pending` → `shipped`).
- Validates payment status constraints (must be paid before confirming).
- **Audit Log**: Records admin user, old status, new status in `order_events`.
- Updates timestamps: `shipped_at`, `delivered_at` as appropriate.

#### B. Priority Management (`PATCH /api/oms/orders/{id}/priority`)
- Set order priority: `normal`, `high`, or `urgent`.
- Useful for expediting VIP customers or SLA-breaching orders.
- `OrderManagementService::calculatePriority()` auto-calculates based on order age and amount.
- `autoPrioritizeOrders()` scheduled job auto-escalates aging orders.

#### C. Inventory Reservation
- **Reserve**: On checkout init, `reserveInventory()` holds stock for 15 minutes.
- **Commit**: On payment success, `commitInventory()` permanently deducts stock.
- **Release**: On payment failure/timeout, `releaseInventory()` frees reserved stock.
- **Cleanup**: `releaseExpiredReservations()` scheduled job frees stale reservations.

#### D. Shipment Creation (`POST /api/oms/orders/{id}/shipments`)
- **Inputs**: Courier, Service Type, AWB number, Weight, Items (partial fulfillment supported).
- **Logic**:
  - Checks remaining unfulfilled quantity per item.
  - Creates `Shipment` and `ShipmentItem` records.
  - Updates Order fulfillment status (`partial` or `fulfilled`).
  - Logs `SHIPMENT_CREATED` event in timeline.
- **Unfulfilled Items** (`GET /api/oms/orders/{id}/unfulfilled-items`): Returns items/quantities not yet assigned to a shipment.

#### E. Shipment Tracking (`PATCH /api/oms/shipments/{id}/status`)
- Updates shipment status (e.g., `picked_up`, `in_transit`, `out_for_delivery`, `delivered`, `rto`).
- **Automation**: If ALL shipments for an order are delivered, order auto-transitions to `delivered`.
- Sends email notifications on status changes.

### 4. Order Cancellation (`POST /api/oms/orders/{id}/cancel`)
- **Inputs**: `reason` (required), `notes` (optional).
- **Constraints**: Cannot cancel if already shipped or delivered.
- **Side Effects**:
  - Cancels any pending/unshipped shipments.
  - Releases inventory reservations.
  - Logs cancellation event in timeline.

### 5. Notes & Timeline
- **Add Note** (`POST /api/oms/orders/{id}/note`): Internal notes attached to order.
- **Timeline** (`GET /api/oms/orders/{id}/timeline`): Complete audit trail of all events:
  - Status changes (with admin who made the change)
  - Payment events
  - Shipment creation/updates
  - Notes and comments
  - Cancellation reasons

### 6. SLA Management
- `OrderManagementService::isExceedingSLA()`: Checks if order processing exceeds configured SLA timeframes.
- `getOrdersExceedingSLA()`: Returns all SLA-breaching orders for dashboard alerts.
- `getSLAMetrics()`: Aggregate SLA performance statistics.

---

## Frontend Integration

| File | Purpose |
|------|---------|
| `src/pages/OrdersPage.tsx` | User order list with status badges |
| `src/pages/OrderSuccessPage.tsx` | Post-checkout success with order ID |
| `src/pages/TrackOrderPage.tsx` | Public order tracking with search |
| `src/pages/admin/AdminOrders.tsx` | Admin order list with filters |
| `src/pages/admin/AdminOrderDetail.tsx` | Admin order detail with status actions |
| `src/store/slices/orderSlice.ts` | Redux state for user orders |
| `src/services/orderService.ts` | API: getOrders, getOrder, trackOrder |
| `src/services/omsService.ts` | API: OMS dashboard, status updates, shipments, notes |

---

## Database Schema

### `orders`
| Column | Type | Description |
|--------|------|-------------|
| `id` | bigint | Primary key |
| `order_id` | string | Human-readable (WK-YYYYMMDD-XXXX), unique |
| `user_id` | bigint | FK to users (nullable for guest checkout) |
| `status` | enum | Order status (see state machine) |
| `payment_status` | enum | pending/processing/paid/failed/refunded |
| `total` | decimal | Order total |
| `subtotal` | decimal | Pre-tax subtotal |
| `tax_amount` | decimal | GST amount |
| `discount_amount` | decimal | Coupon discount |
| `shipping_name/city/state/pincode` | string | Shipping address fields |
| `razorpay_order_id` | string | Razorpay reference |
| `ip_address` | string | Customer IP (fraud detection) |
| `user_agent` | string | Browser user-agent |
| `priority` | enum | normal/high/urgent |
| `fulfillment_status` | enum | unfulfilled/partial/fulfilled |
| `shipped_at` | timestamp | When first shipped |
| `delivered_at` | timestamp | When delivered |

### `order_items`
| Column | Type | Description |
|--------|------|-------------|
| `id` | bigint | Primary key |
| `order_id` | bigint | FK to orders |
| `product_id` | bigint | FK to products |
| `product_name` | string | Snapshot of product name |
| `quantity` | integer | Ordered quantity |
| `price` | decimal | Unit price at time of order |
| `total` | decimal | Line total |

### `order_events`
| Column | Type | Description |
|--------|------|-------------|
| `id` | bigint | Primary key |
| `order_id` | bigint | FK to orders |
| `event_type` | string | status_change, note, shipment, payment, etc. |
| `description` | text | Event description |
| `metadata` | JSON | Additional context (old/new status, admin ID, etc.) |
| `created_at` | timestamp | Event timestamp |

### `inventory_reservations`
| Column | Type | Description |
|--------|------|-------------|
| `id` | bigint | Primary key |
| `order_id` | bigint | FK to orders |
| `product_id` | bigint | FK to products |
| `quantity` | integer | Reserved quantity |
| `status` | enum | reserved/committed/released |
| `expires_at` | timestamp | Reservation expiry |
