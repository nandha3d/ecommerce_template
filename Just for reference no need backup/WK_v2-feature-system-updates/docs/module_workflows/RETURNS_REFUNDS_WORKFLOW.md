# WaferKings Returns & Refunds Workflow

## Overview
This document describes the complete workflow for customer returns (RMA) and financial refunds. It supports various return types (Refund, Exchange) and reasons (Defective, Wrong Item, etc.), with a rigorous Quality Control (QC) process, email notifications, and admin management capabilities.

---

## Architecture

### Components
- **Frontend**:
  - User: `RequestReturn.tsx`, `MyReturns.tsx`, `ReturnDetail.tsx` (in `pages/account/`).
  - Admin: Return management via admin panel.
- **Backend**:
  - `CustomerReturnController` — User-facing: eligibility, create, list, view, cancel.
  - `Admin\ReturnManagementController` — Admin: approve, reject, pickup, receive, QC, refund, complete, stats.
  - `Admin\RefundController` — Direct refund initiation (without return request).
  - `ReturnService` — Core return business logic.
  - `PaymentService` — Refund processing via Razorpay.
- **Database**: `return_requests`, `return_request_items`, `return_events`, `refunds`.
- **Emails**: `ReturnRequestConfirmationMail`, `ReturnApprovedMail`, `ReturnRejectedMail`.

### Status Lifecycle

```mermaid
stateDiagram-v2
    [*] --> pending: Customer Requests Return
    pending --> approved: Admin Approves
    pending --> rejected: Admin Rejects
    approved --> pickup_scheduled: Pickup Arranged
    pickup_scheduled --> picked_up: Courier Collects
    picked_up --> received: Arrived at Warehouse
    received --> qc_pending: Under Inspection
    qc_pending --> completed: QC Passed + Refund Processed
    qc_pending --> rejected: QC Failed
    pending --> cancelled: Customer Cancels
```

**Statuses:**
1. `pending` — Customer submitted, awaiting admin review.
2. `approved` — Admin accepted the return request.
3. `pickup_scheduled` — Reverse pickup courier assigned.
4. `picked_up` — Courier collected the package.
5. `received` — Package arrived at warehouse.
6. `qc_pending` — Under quality inspection.
7. `completed` — Refund/exchange processed.
8. `rejected` — Return denied (at review or QC stage).
9. `cancelled` — Customer cancelled before approval.

---

## API Endpoints

### Customer Return Routes (`jwt.auth`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/returns` | List user's return requests |
| POST | `/api/returns` | Create new return request |
| GET | `/api/returns/check-eligibility/{order}` | Check if order is eligible for return |
| GET | `/api/returns/{returnRequest}` | View return request detail |
| POST | `/api/returns/{returnRequest}/cancel` | Cancel pending return request |

### Admin Return Routes (`jwt.auth` + `admin`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/returns` | List all return requests (filters) |
| GET | `/api/admin/returns/{returnRequest}` | View return detail |
| POST | `/api/admin/returns/{returnRequest}/approve` | Approve return |
| POST | `/api/admin/returns/{returnRequest}/reject` | Reject return (reason required) |
| POST | `/api/admin/returns/{returnRequest}/schedule-pickup` | Arrange courier pickup |
| POST | `/api/admin/returns/{returnRequest}/receive` | Mark as received at warehouse |
| POST | `/api/admin/returns/{returnRequest}/qc` | Process quality control |
| POST | `/api/admin/returns/{returnRequest}/refund` | Initiate refund |
| POST | `/api/admin/returns/{returnRequest}/complete` | Mark as complete |
| POST | `/api/admin/returns/{returnRequest}/note` | Add internal note |
| GET | `/api/admin/returns/stats` | Return statistics |

### Direct Refund Routes (`jwt.auth` + `admin`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/refunds` | List refund requests |
| GET | `/api/admin/refunds/{id}` | View refund detail |
| POST | `/api/admin/refunds` | Create direct refund (without return) |
| GET | `/api/admin/refunds/stats` | Refund statistics |

---

## Detailed Workflows

### 1. Eligibility Check (`GET /api/returns/check-eligibility/{order}`)

Before a customer can request a return, the system checks:
- **Return Window**: Order must be within configurable return period (default: 7 days from delivery).
- **Order Status**: Must be `delivered`.
- **Product Returnable**: Each product has a `returnable` flag.
- **No Existing Return**: No active return request for the same order.

**Response:**
```json
{
  "eligible": true,
  "eligible_items": [
    {
      "order_item_id": 1,
      "product_name": "Classic Wafer Roll",
      "quantity": 2,
      "max_returnable": 2
    }
  ],
  "return_window_expires": "2026-02-15T00:00:00Z"
}
```

### 2. Create Return Request (`POST /api/returns`)

**Input:**
```json
{
  "order_id": 42,
  "type": "refund",
  "reason": "defective",
  "items": [
    { "order_item_id": 1, "quantity": 1 }
  ],
  "condition": "opened",
  "notes": "Product arrived damaged",
  "pickup_address_id": 5
}
```

- **Types**: `refund`, `exchange`, `return`.
- **Reasons**: `defective`, `wrong_item`, `size_issue`, `not_as_described`, `damaged`, `other`.
- **Condition**: `unopened`, `opened`.
- **Pickup Address**: References user's saved address for reverse logistics.

**Process:**
1. Validate eligibility (calls `ReturnService::checkEligibility()`).
2. Create `ReturnRequest` record with status `pending`.
3. Create `ReturnRequestItem` records for each item.
4. Log `return_created` event in `return_events`.
5. Send `ReturnRequestConfirmationMail` to customer.

### 3. Admin Review

#### Approve (`POST /admin/returns/{id}/approve`)
- Sets status to `approved`.
- Logs event with admin ID.
- Sends `ReturnApprovedMail` to customer with next steps.

#### Reject (`POST /admin/returns/{id}/reject`)
- **Requires**: `reason` (text) explaining rejection.
- Sets status to `rejected`.
- Sends `ReturnRejectedMail` to customer with rejection reason.

### 4. Logistics & Pickup

#### Schedule Pickup (`POST /admin/returns/{id}/schedule-pickup`)
- Admin assigns courier for reverse pickup.
- Sets status to `pickup_scheduled`.
- Input: courier details, pickup date/time window.

#### Status Updates
- **Mark Picked Up**: When courier collects → `picked_up`.
- **Mark Received**: When package arrives at warehouse → `received`.
- Each transition logged in `return_events`.

### 5. Quality Control (`POST /admin/returns/{id}/qc`)

**Critical step**. Admin inspects returned items physically.

**Input:**
```json
{
  "items": [
    {
      "return_item_id": 1,
      "qc_status": "approved",
      "refund_amount": 249,
      "notes": "Item in acceptable condition"
    }
  ]
}
```

- **Per-item QC**: Each item assessed independently.
  - `qc_status`: `approved` or `rejected`.
  - `refund_amount`: Can be partial if item damaged by customer.
  - `notes`: Internal record of inspection findings.

### 6. Refund Processing (`POST /admin/returns/{id}/refund`)

After QC approval:
- Calls `PaymentService::processRefund()` or `RazorpayService::createRefund()`.
- **Refund Modes**:
  - **Original Payment Source**: Refund to the card/UPI used for payment.
  - **Store Credit**: Credit to customer's account balance.
  - **Bank Transfer**: Manual bank transfer (for COD orders).
- Updates return request with refund details.
- Creates `Refund` record with Razorpay refund ID.

### 7. Direct Refunds (Admin Only)
Admin can initiate refunds directly without a return request:
- **Use Cases**: Missing items, goodwill gestures, service recovery.
- **Endpoint**: `POST /api/admin/refunds`.
- **Constraint**: Refund amount cannot exceed remaining order value.

### 8. Customer Cancellation (`POST /api/returns/{id}/cancel`)
- Customer can cancel a return request only while it's `pending`.
- Sets status to `cancelled`.
- Logs cancellation event.

---

## Configuration

### Return Policy Config (`config/returns.php`)
```php
return [
    'return_window_days' => env('RETURN_WINDOW_DAYS', 7),
    'auto_approve' => env('AUTO_APPROVE_RETURNS', false),
    'require_qc' => env('REQUIRE_QC', true),
    'refund_modes' => ['original_source', 'store_credit', 'bank_transfer'],
];
```

---

## Frontend Integration

| File | Purpose |
|------|---------|
| `src/pages/account/RequestReturn.tsx` | Return request form with eligibility check |
| `src/pages/account/MyReturns.tsx` | List of user's return requests |
| `src/pages/account/ReturnDetail.tsx` | Return request detail with status timeline |

---

## Email Notifications

| Email Class | Trigger | Content |
|-------------|---------|---------|
| `ReturnRequestConfirmationMail` | Return request created | Confirmation with request ID and next steps |
| `ReturnApprovedMail` | Admin approves return | Approval notification with pickup instructions |
| `ReturnRejectedMail` | Admin rejects return | Rejection with reason explanation |

---

## Database Schema

### `return_requests`
| Column | Type | Description |
|--------|------|-------------|
| `id` | bigint | Primary key |
| `order_id` | bigint | FK to orders |
| `user_id` | bigint | FK to users |
| `type` | enum | refund, exchange, return |
| `reason` | enum | defective, wrong_item, size_issue, etc. |
| `status` | enum | pending → approved → ... → completed/rejected |
| `condition` | enum | unopened, opened |
| `notes` | text | Customer notes |
| `admin_notes` | text | Admin internal notes |
| `refund_amount` | decimal | Total refund amount |
| `refund_method` | string | original_source, store_credit, bank_transfer |

### `return_request_items`
| Column | Type | Description |
|--------|------|-------------|
| `id` | bigint | Primary key |
| `return_request_id` | bigint | FK to return_requests |
| `order_item_id` | bigint | FK to order_items |
| `quantity` | integer | Return quantity |
| `qc_status` | enum | pending, approved, rejected |
| `refund_amount` | decimal | Per-item refund |
| `qc_notes` | text | QC inspection notes |

### `return_events`
| Column | Type | Description |
|--------|------|-------------|
| `id` | bigint | Primary key |
| `return_request_id` | bigint | FK to return_requests |
| `event_type` | string | created, approved, rejected, received, qc, completed |
| `description` | text | Event description |
| `metadata` | JSON | Additional context |
| `created_by` | bigint | FK to users (admin who acted) |
| `created_at` | timestamp | Event timestamp |
