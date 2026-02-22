# WaferKings Payment Module - Complete Workflow Documentation

## Overview

This document describes the complete payment flow using **Razorpay** payment gateway, including all files involved, configuration, and error handling.

---

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                              PAYMENT FLOW OVERVIEW                               │
└─────────────────────────────────────────────────────────────────────────────────┘

   FRONTEND (React)                    BACKEND (Laravel)                 RAZORPAY
   ───────────────                    ─────────────────                 ────────
        │                                    │                              │
   1. User clicks                            │                              │
      "Pay Now"                              │                              │
        │                                    │                              │
        ▼                                    │                              │
   ┌──────────────┐                          │                              │
   │ CheckoutPage │  POST /checkout/init     │                              │
   │    .tsx      │─────────────────────────►│                              │
   └──────────────┘                          │                              │
        │                                    ▼                              │
        │                           ┌────────────────────┐                  │
        │                           │ CheckoutController │                  │
        │                           │      init()        │                  │
        │                           └────────────────────┘                  │
        │                                    │                              │
        │                                    │  Create Razorpay Order       │
        │                                    │─────────────────────────────►│
        │                                    │                              │
        │                                    │◄─────────────────────────────│
        │                                    │  Return order_id             │
        │                                    │                              │
        │◄───────────────────────────────────│                              │
        │  Return razorpay order details     │                              │
        │                                    │                              │
        ▼                                    │                              │
   ┌──────────────┐                          │                              │
   │   Razorpay   │                          │                              │
   │   Checkout   │─────────────────────────────────────────────────────────►
   │    Modal     │  User enters card/UPI details                          │
   └──────────────┘                          │                              │
        │                                    │                              │
        │◄─────────────────────────────────────────────────────────────────│
        │  Payment success callback          │                              │
        │  (razorpay_payment_id,             │                              │
        │   razorpay_signature)              │                              │
        │                                    │                              │
        ▼                                    │                              │
   ┌──────────────┐  POST /checkout/verify   │                              │
   │ Verify       │─────────────────────────►│                              │
   │ Payment      │                          │                              │
   └──────────────┘                          ▼                              │
        │                           ┌────────────────────┐                  │
        │                           │ CheckoutController │                  │
        │                           │     verify()       │                  │
        │                           └────────────────────┘                  │
        │                                    │                              │
        │                                    ▼                              │
        │                           ┌────────────────────┐                  │
        │                           │  PaymentService    │                  │
        │                           │   markAsPaid()     │                  │
        │                           └────────────────────┘                  │
        │                                    │                              │
        │◄───────────────────────────────────│                              │
        │  Success response                  │                              │
        │                                    │                              │
        ▼                                    │                              │
   ┌──────────────┐                          │                              │
   │ Order        │                          │                              │
   │ Success Page │                          │                              │
   └──────────────┘                          │                              │
                                             │                              │
   ─────────────────── WEBHOOK (Async) ──────┼──────────────────────────────│
                                             │                              │
                                             │◄─────────────────────────────│
                                             │  payment.captured webhook    │
                                             │                              │
                                    ┌────────────────────┐                  │
                                    │ WebhookController  │                  │
                                    │    razorpay()      │                  │
                                    └────────────────────┘                  │
```

---

## File Structure

### Frontend Files

| File | Purpose |
|------|---------|
| `frontend/src/pages/CheckoutPage.tsx` | Main checkout UI, form handling, Razorpay modal |
| `frontend/src/services/checkoutService.ts` | API calls for init and verify |
| `frontend/src/services/api.ts` | Axios instance with interceptors |
| `frontend/src/types/index.ts` | TypeScript types for payment |
| `frontend/src/global.d.ts` | Razorpay window type declarations |

### Backend Files

#### Core Payment
| File | Purpose |
|------|---------|
| `backend/app/Http/Controllers/CheckoutController.php` | Init checkout, verify payment, fraud detection integration |
| `backend/app/Http/Controllers/WebhookController.php` | Handle Razorpay webhooks |
| `backend/app/Services/PaymentService.php` | Core payment logic (markAsPaid, markAsFailed) |
| `backend/app/Services/RazorpayService.php` | Razorpay API wrapper |
| `backend/app/Models/Order.php` | Order model with payment status, IP/user-agent logging |
| `backend/app/Models/PaymentAttempt.php` | Payment attempt audit trail |
| `backend/app/Models/WebhookEvent.php` | Webhook event storage |
| `backend/config/razorpay.php` | Razorpay configuration |

#### Fraud Detection & Security
| File | Purpose |
|------|---------|
| `backend/app/Services/FraudDetectionService.php` | Multi-layer fraud scoring system (0-100 score) |
| `backend/app/Models/FraudCheck.php` | Fraud detection audit trail |
| `backend/app/Models/BlockedEntity.php` | Blocked IPs, emails, cards, devices with expiry |
| `backend/app/Models/PaymentVelocity.php` | Transaction velocity tracking per IP/email/card |
| `backend/app/Http/Controllers/Admin/FraudController.php` | Admin fraud dashboard and management API |
| `backend/app/Http/Middleware/PaymentRateLimiter.php` | Endpoint-specific rate limiting |
| `backend/app/Console/Commands/CleanupPaymentData.php` | Scheduled cleanup of old velocity/fraud data |

#### Payment Recovery
| File | Purpose |
|------|---------|
| `backend/app/Services/PaymentRecoveryService.php` | Failed payment tracking and recovery email orchestration |
| `backend/app/Models/FailedPayment.php` | Failed payment records with retry schedule |
| `backend/app/Mail/PaymentRecoveryMail.php` | Recovery email template |
| `backend/resources/views/emails/payment-recovery.blade.php` | Email HTML template |
| `backend/app/Console/Commands/ProcessPaymentRecovery.php` | Scheduled email sending command |

#### Analytics & Reporting
| File | Purpose |
|------|---------|
| `backend/app/Services/PaymentAnalyticsService.php` | Comprehensive payment metrics and trends |
| `backend/app/Http/Controllers/Admin/PaymentAnalyticsController.php` | Admin analytics dashboard API |

#### Other
| File | Purpose |
|------|---------|
| `backend/app/Models/RefundRequest.php` | Refund approval workflow |
| `backend/routes/api.php` | All payment, fraud, and analytics routes |
| `backend/bootstrap/app.php` | Rate limiter registration |
| `backend/routes/console.php` | Scheduled task definitions |

---

## Configuration

### 1. Backend Environment Variables (`.env`)

```env
# Razorpay API Keys (Get from Razorpay Dashboard)
RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxx
RAZORPAY_KEY_SECRET=xxxxxxxxxxxxxxxxxxxxxxxxxx
RAZORPAY_WEBHOOK_SECRET=xxxxxxxxxxxxxxxxxxxx
```

### 2. Razorpay Config (`backend/config/razorpay.php`)

```php
<?php

return [
    'key_id' => env('RAZORPAY_KEY_ID'),
    'key_secret' => env('RAZORPAY_KEY_SECRET'),
    'webhook_secret' => env('RAZORPAY_WEBHOOK_SECRET'),
];
```

### 3. Frontend Environment (`.env`)

```env
VITE_API_URL=http://localhost:8000/api
```

---

## Detailed Flow

### Step 1: Checkout Initialization with Fraud Detection

**Frontend: `CheckoutPage.tsx`**
```typescript
// User submits shipping form
const response = await checkoutService.initCheckout(data)
```

**Backend: `CheckoutController@init`**
1. Validate cart is not empty
2. Check stock availability
3. **[NEW] Run fraud detection check** on user IP, email, device
4. If fraud score > 70 (blocked) → Return error, don't create order
5. If fraud score 30-70 (review) → Create order but flag for manual review
6. Create Order in database (status: `pending`)
7. **[NEW] Log IP address, user-agent, device fingerprint to order**
8. Create Razorpay order via `RazorpayService`
9. Return order details + Razorpay order_id to frontend

**Response:**
```json
{
  "success": true,
  "data": {
    "order": { "id": 1, "order_id": "WK-20260204-XXXX", "total": 599 },
    "razorpay": {
      "order_id": "order_xxxxxxxxxxxxx",
      "amount": 59900,
      "currency": "INR",
      "key_id": "rzp_test_xxxx"
    },
    "customer": { "name": "John", "email": "john@example.com", "phone": "9876543210" }
  }
}
```

### Step 2: Razorpay Checkout Modal

**Frontend: Opens Razorpay modal with rate limiting**
```typescript
const razorpay = new window.Razorpay({
  key: response.data.razorpay.key_id,
  amount: response.data.razorpay.amount,
  order_id: response.data.razorpay.order_id,
  handler: (response) => { /* success callback */ },
  modal: { ondismiss: () => { /* user cancelled */ } }
})
razorpay.on('payment.failed', (response) => { /* payment failed */ })
razorpay.open()
```

**[NEW] Rate Limiting Applied:**
- 10 checkout attempts per 5 minutes per IP
- 30 checkout attempts per hour per user

### Step 3: Payment Verification with Recovery

**Frontend: On payment success callback**
```typescript
await checkoutService.verifyPayment({
  razorpay_order_id: response.razorpay_order_id,
  razorpay_payment_id: response.razorpay_payment_id,
  razorpay_signature: response.razorpay_signature
})
```

**Backend: `CheckoutController@verify`**
1. Verify signature using HMAC SHA256 (timing-safe `hash_equals()`)
2. If invalid → `markAsFailed()` and record fraud attempt
3. If valid → `PaymentService::markAsPaid()`

**Backend: `PaymentService@markAsPaid`**
1. Lock order row (prevent race condition with webhook)
2. Check if already paid (idempotent)
3. Validate stock availability (prevent overselling)
4. Decrement product stock atomically
5. Update order status to `paid`
6. Clear failed payment record (if exists)
7. Record payment attempt
8. Send confirmation email (after commit)

**[NEW] Fraud Recording:**
- If payment fails verification → `FraudDetectionService::recordFraudCheck()`
- Tracks failed signature verification as potential fraud indicator

### Step 4: Webhook Processing (Async Backup)

Razorpay sends webhooks for redundancy. Even if `verify()` fails, webhooks ensure payment is recorded.

**Endpoint:** `POST /api/webhook/razorpay`

**Backend: `WebhookController@razorpay`**
1. Verify webhook signature
2. Store webhook event (for audit + idempotency)
3. Process based on event type:
   - `payment.captured` → `markAsPaid()`
   - `payment.failed` → `markAsFailed()` (only if not already paid)
   - `refund.processed` → Update refund status

## Fraud Detection System

### Overview

The fraud detection system uses a **multi-layer scoring approach** (0-100 score) with immediate action capability:

- **Score < 30**: ✅ Allow (low risk)
- **Score 30-70**: ⚠️ Review (manual inspection by admin)
- **Score > 70**: ❌ Block (high risk, prevented automatically)

### Fraud Check Layers

#### 1. Blocked Entity Check (Score: 100 = Immediate Block)
Checks if transaction involves blocked:
- **IP addresses** (with optional expiry date)
- **Email addresses** (patterns or exact matches)
- **Card fingerprints** (last 4 digits, type)
- **Device fingerprints** (browser/device signature)

**Use Cases for Blocking:**
- Chargebacks from specific IP
- Email associated with fraud
- Known stolen card
- Suspicious device patterns

#### 2. Velocity Checks (Score: +20-30 per violation)
Tracks transaction frequency in rolling windows:
- **Per IP**: Max 10 transactions / 24 hours
- **Per Email**: Max 5 transactions / 24 hours
- **Per Card**: Max 3 transactions / 24 hours

**Tracks:**
- Consecutive failed payment attempts
- Multiple orders from same source
- Card testing patterns

#### 3. Risk Factors (Score: +10-15 each)
- **New user** (+10): Account created < 24 hours ago
- **Email mismatch** (+15): Shipping email ≠ account email
- **Multiple addresses** (+10): Same card with different addresses
- **Time-based anomaly** (+10): Payment outside typical user hours
- **Large amount** (+15): Order significantly above user's average

### Fraud Detection Flow

```
User initiates checkout
        │
        ▼
  Check blocked entities
        │
   ┌─◄─┼─►┐
   │   No  │   Yes (Blocked)
   │       │
   ▼       ▼
Check    Block + Return
Velocity Fraud Check
   │     (Score: 100)
   │
   ├─ Calculate risk factors
   │
   ▼
Get Fraud Score (0-100)
        │
   ┌────┼────┐
   │    │    │
   ▼    ▼    ▼
  <30  30-70 >70
  │    │    │
Allow Review Block
```

### Database Schema

#### `blocked_entities` Table
```sql
id, type (ip/email/card/device), value, reason, 
is_active, expires_at, created_at, updated_at
```

#### `fraud_checks` Table
```sql
id, user_id, order_id, ip_address, email, card_last4,
risk_score (0-100), risk_factors (JSON), action (allow/review/block),
created_at
```

Example `risk_factors`:
```json
{
  "blocked_entity": true,
  "high_velocity": "10 tx in last 24h",
  "new_user": true,
  "email_mismatch": true,
  "total_score": 85
}
```

#### `payment_velocity` Table
```sql
id, identifier_type (ip/email/card), identifier_value,
transaction_count, window_start, window_end, 
first_at, last_at, created_at, updated_at
```

### Admin Fraud Dashboard

**Endpoint:** `GET /api/v1/admin/fraud/dashboard`

**Response:**
```json
{
  "total_checks": 1450,
  "blocked_count": 89,
  "review_count": 234,
  "allowed_count": 1127,
  "block_rate": "6.1%",
  "top_risk_factors": [
    {"factor": "high_velocity", "count": 456, "percentage": 31.4},
    {"factor": "blocked_entity", "count": 234, "percentage": 16.1}
  ],
  "blocked_entities": {
    "ips": 12,
    "emails": 8,
    "cards": 5,
    "devices": 3
  }
}
```

### Admin Fraud Management

**View fraud checks:** `GET /api/v1/admin/fraud/checks?status=review&limit=50`

**Block entity:** `POST /api/v1/admin/fraud/block`
```json
{
  "type": "ip",
  "value": "192.168.1.1",
  "reason": "Chargeback from this IP",
  "expires_at": "2026-03-04T00:00:00Z"
}
```

**Unblock entity:** `DELETE /api/v1/admin/fraud/unblock/123`

**IP history:** `GET /api/v1/admin/fraud/ip/192.168.1.1`

---

## Payment Recovery System

### Problem Solved
- **15-25% of failed payments are recoverable** (network errors, temporary card blocks)
- Lost revenue from abandoned checkouts

### How It Works

#### 1. Failed Payment Tracking
When payment fails (network error, card decline, etc.):
1. `PaymentRecoveryService::recordFailedPayment()` stores:
   - Failure reason (network, card decline, insufficient funds, etc.)
   - Failure code (Razorpay error code)
   - Amount and order details
   - Next retry schedule (1hr, 4hr, 24hr, 72hr windows)

#### 2. Recovery Email Campaign
Scheduled job sends recovery emails:
- **1 hour after failure**: "Your payment failed, retry here"
- **4 hours after failure**: "Complete your purchase with 10% discount"
- **24 hours after failure**: "Your cart is reserved, finish checkout"
- **72 hours after failure**: "Final reminder, cart expires in 24 hours"

**Email includes:**
- Secure recovery link (HMAC token)
- Order summary
- New discount code (optional)

#### 3. Recovery Link Verification
Token generation (HMAC-SHA256):
```php
$token = hash_hmac('sha256', $order->id . $order->created_at, config('app.key'));
```

**Time-safe verification** prevents timing attacks.

### Database Schema

#### `failed_payments` Table
```sql
id, order_id, user_id, razorpay_payment_id, failure_reason,
failure_code, amount, next_retry_at, recovery_email_sent,
recovery_email_sent_at, is_recovered, recovered_at,
retry_count, last_retry_at, created_at, updated_at
```

### Admin Recovery Dashboard

**View recovery statistics:** `GET /api/v1/admin/analytics/payments/recovery`

**Response:**
```json
{
  "total_failed": 125,
  "total_amount": 45000,
  "recovered_count": 28,
  "recovered_amount": 12500,
  "recovery_rate": "22.4%",
  "emails_sent": 89,
  "pending_recovery": 12
}
```

### Scheduled Tasks

**Process recovery emails:**
```bash
php artisan payments:process-recovery --limit=50
# Runs: Every 4 hours
# Sends up to 50 recovery emails
```

**Cleanup old data:**
```bash
php artisan payments:cleanup --velocity-hours=24 --fraud-days=90
# Runs: Daily at 4 AM IST
# Resets velocity counters older than 24 hours
# Archives fraud checks older than 90 days
```

---

## Refund Management System

### Refund Approval Workflow

```
User requests refund
        │
        ▼
Create RefundRequest (pending)
        │
        ▼
Admin reviews request
        │
   ┌────┼────┐
   │    │    │
Approve Reject Review Later
   │    │    │
   ▼    ▼    ▼
Refund Order → Razorpay API
        │
        ▼
Update RefundRequest (processed)
        │
        ▼
Send email to customer
```

### Database Schema

#### `refund_requests` Table
```sql
id, order_id, user_id, amount, reason, status (pending/approved/rejected/processed),
admin_notes, admin_id, requested_at, processed_at, 
razorpay_refund_id, created_at, updated_at
```

### Admin Refund API

**View pending refunds:** `GET /api/v1/admin/analytics/payments/refunds?status=pending`

**Approve refund:** `POST /api/v1/admin/refunds/approve/123`
```json
{
  "admin_notes": "Customer confirmed defective item",
  "amount": 500
}
```

**Reject refund:** `POST /api/v1/admin/refunds/reject/123`
```json
{
  "reason": "Order already shipped, customer should return first"
}
```

---

## Payment Analytics & Reporting

### Metrics Tracked

#### Real-Time Metrics (5-minute cache)
```json
{
  "today_revenue": 125000,
  "today_orders": 156,
  "today_success_rate": 94.2,
  "active_sessions": 43,
  "failed_payments_today": 9
}
```

#### Success Rate Metrics
```json
{
  "current_period": 94.2,
  "previous_period": 91.5,
  "trend": "up",
  "trend_percentage": 2.9,
  "daily": [
    {"date": "2026-02-04", "rate": 94.2, "total": 156}
  ]
}
```

#### Daily Breakdown
```json
{
  "revenue": {
    "2026-02-04": 125000,
    "2026-02-03": 98500,
    ...
  },
  "orders": {
    "2026-02-04": 156,
    "2026-02-03": 121,
    ...
  },
  "success_rate": {
    "2026-02-04": 94.2,
    "2026-02-03": 92.1,
    ...
  }
}
```

#### Fraud Metrics
```json
{
  "checks_30_days": 1450,
  "blocked_30_days": 89,
  "review_30_days": 234,
  "block_rate": 6.1,
  "top_factors": ["high_velocity", "new_user", "email_mismatch"]
}
```

### Admin Analytics API

**Full dashboard:** `GET /api/v1/admin/analytics/payments/`

**Real-time metrics:** `GET /api/v1/admin/analytics/payments/realtime`

**Success rate:** `GET /api/v1/admin/analytics/payments/success-rate`

**Daily breakdown:** `GET /api/v1/admin/analytics/payments/daily?days=30`

**Failure analysis:** `GET /api/v1/admin/analytics/payments/failures`

---



```
                    ┌─────────┐
                    │ pending │ (Order created, awaiting payment)
                    └────┬────┘
                         │
           ┌─────────────┼─────────────┐
           │             │             │
           ▼             ▼             ▼
    ┌────────────┐ ┌───────────┐ ┌───────────┐
    │ processing │ │   paid    │ │  failed   │
    │(authorized)│ │           │ │           │
    └─────┬──────┘ └─────┬─────┘ └───────────┘
          │              │
          ▼              │
    ┌───────────┐        │
    │   paid    │        │
    └─────┬─────┘        │
          │              │
          ▼              ▼
    ┌──────────────────────────┐
    │   partially_refunded     │
    └────────────┬─────────────┘
                 │
                 ▼
          ┌───────────┐
          │  refunded │
          └───────────┘
```

**Valid Transitions (defined in `Order.php`):**
```php
const PAYMENT_TRANSITIONS = [
    self::PAYMENT_PENDING => [self::PAYMENT_PROCESSING, self::PAYMENT_PAID, self::PAYMENT_FAILED, self::PAYMENT_CANCELLED],
    self::PAYMENT_PROCESSING => [self::PAYMENT_PAID, self::PAYMENT_FAILED],
    self::PAYMENT_PAID => [self::PAYMENT_REFUNDED, self::PAYMENT_PARTIALLY_REFUNDED],
    self::PAYMENT_PARTIALLY_REFUNDED => [self::PAYMENT_REFUNDED, self::PAYMENT_PARTIALLY_REFUNDED],
    // Terminal states - no further transitions
    self::PAYMENT_FAILED => [],
    self::PAYMENT_REFUNDED => [],
    self::PAYMENT_CANCELLED => [],
];
```

---

## Error Handling

### Frontend Error Scenarios

| Scenario | Handler | User Feedback |
|----------|---------|---------------|
| Razorpay script fails to load | `loadRazorpayScript()` returns false | "Failed to load payment gateway" |
| Checkout init fails | `catch` block in `onSubmit` | "Failed to initialize checkout" |
| User cancels payment modal | `modal.ondismiss` callback | "Payment cancelled" |
| Card declined / Payment failed | `razorpay.on('payment.failed')` | Shows Razorpay error description |
| Verification fails | `catch` in handler | Shows API error message |

### Backend Error Handling

| Scenario | Service Method | Behavior |
|----------|----------------|----------|
| Invalid signature | `CheckoutController@verify` | Returns 422, marks order as failed |
| Already paid | `markAsPaid()` | Returns false (idempotent) |
| Stock insufficient | `markAsPaid()` | Throws exception, transaction rolls back |
| Late "failed" webhook | `markAsFailed()` | Rejected if already paid (safe transition) |
| Duplicate webhook | `WebhookEvent::recordEvent()` | Returns existing event, skips processing |

---

## Razorpay Dashboard Setup

### 1. API Keys
- Go to **Settings → API Keys**
- Generate/copy Key ID and Key Secret
- Add to `.env` file

### 2. Webhook Configuration
- Go to **Settings → Webhooks**
- Add webhook URL: `https://yourdomain.com/api/webhook/razorpay`
- Select events:
  - `payment.captured`
  - `payment.failed`
  - `payment.authorized`
  - `refund.created`
  - `refund.processed`
- Copy Webhook Secret to `.env`

### 3. Test Mode
- Use test API keys during development
- Test card: `4111 1111 1111 1111`, any future expiry, any CVV

---

## Database Tables (Complete Schema)

### Orders Table (Enhanced)
| Column | Type | Purpose |
|--------|------|---------|
| `id` | bigint | Primary key |
| `order_id` | string | Human-readable order ID (WK-YYYYMMDD-XXXX) |
| `razorpay_order_id` | string | Razorpay order reference |
| `razorpay_payment_id` | string | Razorpay payment reference |
| `razorpay_signature` | string | Payment signature |
| `payment_status` | enum | pending/processing/paid/failed/refunded |
| `ip_address` | string | **[NEW]** Customer IP address |
| `user_agent` | string | **[NEW]** Browser user-agent |
| `device_fingerprint` | string | **[NEW]** Device identifier for fraud detection |
| `paid_at` | timestamp | When payment was confirmed |
| `failed_at` | timestamp | When payment failed |
| `refunded_at` | timestamp | When fully refunded |

### Payment Attempts Table
| Column | Type | Purpose |
|--------|------|---------|
| `order_id` | bigint | Foreign key to orders |
| `razorpay_payment_id` | string | Payment ID |
| `status` | string | captured/failed/refunded |
| `amount` | decimal | Amount in INR |
| `gateway_response` | json | Full Razorpay response |

### Webhook Events Table
| Column | Type | Purpose |
|--------|------|---------|
| `event_id` | string | Unique event identifier |
| `event_type` | string | payment.captured, etc. |
| `payload` | json | Full webhook payload |
| `processed_at` | timestamp | When event was processed |

### Blocked Entities Table (NEW)
| Column | Type | Purpose |
|--------|------|---------|
| `id` | bigint | Primary key |
| `type` | enum | ip/email/card/device |
| `value` | string | IP, email, card last4, device ID |
| `reason` | string | Why this entity was blocked |
| `is_active` | boolean | Active block status |
| `expires_at` | timestamp | Optional expiry date |
| `created_at` | timestamp | When blocked |

### Fraud Checks Table (NEW)
| Column | Type | Purpose |
|--------|------|---------|
| `id` | bigint | Primary key |
| `user_id` | bigint | User attempting payment |
| `order_id` | bigint | Order being checked |
| `ip_address` | string | Customer IP |
| `email` | string | Customer email |
| `card_last4` | string | Last 4 digits of card |
| `risk_score` | int (0-100) | Fraud risk score |
| `risk_factors` | json | Breakdown of risk factors |
| `action` | enum | allow/review/block |
| `created_at` | timestamp | When check was performed |

### Payment Velocity Table (NEW)
| Column | Type | Purpose |
|--------|------|---------|
| `id` | bigint | Primary key |
| `identifier_type` | enum | ip/email/card |
| `identifier_value` | string | Value of identifier |
| `transaction_count` | int | Transactions in window |
| `window_start` | timestamp | Window start time |
| `window_end` | timestamp | Window end time |
| `first_at` | timestamp | First transaction timestamp |
| `last_at` | timestamp | Latest transaction timestamp |

### Failed Payments Table (NEW)
| Column | Type | Purpose |
|--------|------|---------|
| `id` | bigint | Primary key |
| `order_id` | bigint | Related order |
| `user_id` | bigint | User who initiated payment |
| `razorpay_payment_id` | string | Payment ID |
| `failure_reason` | string | Why payment failed |
| `failure_code` | string | Razorpay error code |
| `amount` | decimal | Transaction amount |
| `recovery_email_sent` | boolean | Email sent flag |
| `recovery_email_sent_at` | timestamp | When recovery email sent |
| `is_recovered` | boolean | Successfully retried |
| `recovered_at` | timestamp | When payment succeeded |
| `retry_count` | int | Retry attempts |

### Refund Requests Table (NEW)
| Column | Type | Purpose |
|--------|------|---------|
| `id` | bigint | Primary key |
| `order_id` | bigint | Related order |
| `user_id` | bigint | Requesting user |
| `amount` | decimal | Refund amount |
| `reason` | string | User's refund reason |
| `status` | enum | pending/approved/rejected/processed |
| `admin_notes` | text | Admin decision notes |
| `admin_id` | bigint | Admin who processed |
| `razorpay_refund_id` | string | Razorpay refund reference |
| `requested_at` | timestamp | When requested |
| `processed_at` | timestamp | When completed |

---

## Testing Checklist

- [ ] Successful payment flow (verify fraud check passes)
- [ ] Payment cancellation (user closes modal)
- [ ] Payment failure (use test card that fails, verify recovery email tracking)
- [ ] Verification failure handling (check fraud_checks audit trail)
- [ ] Webhook processing (use Razorpay webhook tester)
- [ ] Idempotency (double-click protection)
- [ ] Race condition (verify + webhook same time)
- [ ] Stock validation during payment
- [ ] **[NEW]** Fraud detection blocking (high-risk IPs, emails)
- [ ] **[NEW]** Velocity checks (10 rapid attempts from same IP)
- [ ] **[NEW]** Blocked entity management (add/remove/expiry)
- [ ] **[NEW]** Recovery email sending (check scheduled job)
- [ ] **[NEW]** Rate limiting (10/min checkout hits)
- [ ] **[NEW]** Admin fraud dashboard (displays checks, stats)
- [ ] **[NEW]** Admin analytics dashboard (success rate, daily breakdown)
- [ ] **[NEW]** Refund flow (admin initiated with approval)

---

## Troubleshooting

### "Payment verification failed" but money deducted
1. Check Razorpay dashboard for payment status
2. Check `webhook_events` table - webhook should mark as paid
3. Check `payment_attempts` for the order
4. Manual resolution: Update order status in admin panel

### Webhook not received
1. Verify webhook URL is publicly accessible
2. Check webhook secret matches
3. Check server logs for signature verification failures
4. Use Razorpay webhook test feature

### Stuck "Processing" state
1. Fixed in `CheckoutPage.tsx` - `setIsProcessing(false)` in all error handlers
2. `payment.failed` event listener added

---

## Security Considerations

### Existing Security
1. **Never expose `key_secret`** - Only used server-side
2. **Always verify signatures** - Both payment and webhook with timing-safe `hash_equals()`
3. **Use HTTPS** in production for webhook endpoint
4. **Row locking** - Prevents race conditions during payment update
5. **Idempotent processing** - Safe to retry payments
6. **Audit trail** - All payment attempts logged

### New Security Hardening (Feb 2026)

#### Fraud Detection
- **IP Address Logging**: All orders capture source IP for pattern analysis
- **Device Fingerprinting**: Browser/device signature tracking ready for blocking
- **Blocked Entity List**: Proactive blocking of known fraudulent IPs/emails/cards
- **Velocity Limiting**: Automatic detection of transaction patterns

#### Rate Limiting
- **Checkout endpoints**: Max 10 attempts per 5 minutes per IP
- **Refund endpoints**: Max 5 per hour per user
- **Prevents**: Brute force attacks, card testing, DOS attacks

#### Timing-Safe Operations
- **Recovery token verification**: Uses `hash_equals()` to prevent timing attacks
- **Signature verification**: Already uses `hash_equals()` for Razorpay signatures
- **All HMAC operations**: Time-safe comparison of tokens

#### Audit & Monitoring
- **Fraud Checks Table**: Complete audit trail of all fraud decisions
- **Failed Payment Tracking**: Detailed failure reason recording
- **Admin Dashboard**: Real-time fraud metrics and blocking statistics

#### Scheduled Cleanup
- **Velocity Reset**: Old window records auto-deleted every 24 hours
- **Fraud Check Archiving**: Details removed after 90 days (scores kept)
- **Prevents**: Database bloat from velocity tracking

---

## Deployment Checklist

### Prerequisites
- [ ] PHP 8.2+ with Composer
- [ ] MySQL 8.0+
- [ ] Razorpay API keys (test + production)
- [ ] Redis (optional, for caching)

### Database Setup
```bash
cd backend
php artisan migrate --force
```

Creates all 5 new tables:
- `blocked_entities`
- `fraud_checks`
- `payment_velocity`
- `failed_payments`
- `refund_requests`

### Configuration
```env
# .env file
RAZORPAY_KEY_ID=rzp_live_xxxxxxxxxxxx
RAZORPAY_KEY_SECRET=xxxxxxxxxxxxxxxxxxxxxxxxxx
RAZORPAY_WEBHOOK_SECRET=xxxxxxxxxxxxxxxxxxxx

# App configuration
APP_URL=https://yourdomain.com
APP_FRONTEND_URL=https://frontend.yourdomain.com
```

### Scheduled Jobs Setup (Cron)

Add to your crontab:
```bash
# Runs Laravel scheduler every minute
* * * * * php /path/to/artisan schedule:run >> /dev/null 2>&1

# Optional: Queue worker for email processing
* * * * * php /path/to/artisan queue:work --stop-when-empty --max-time=50 >> /dev/null 2>&1
```

Scheduled tasks registered in `/backend/routes/console.php`:
1. **Payment Recovery**: Every 4 hours (sends recovery emails)
2. **Data Cleanup**: Daily at 4 AM IST (resets velocity, archives fraud checks)

### Razorpay Webhook Setup
1. Go to Razorpay Dashboard → Settings → Webhooks
2. Add endpoint: `https://yourdomain.com/api/webhook/razorpay`
3. Select events:
   - `payment.captured`
   - `payment.failed`
   - `payment.authorized`
   - `refund.created`
   - `refund.processed`
4. Copy webhook secret to `.env`

### Admin User Setup
Admin users can access:
- **Fraud Dashboard**: `/api/v1/admin/fraud/*`
- **Analytics Dashboard**: `/api/v1/admin/analytics/payments/*`

Requires admin role in user model.

### Monitoring & Logs
- Payment recovery: `storage/logs/payment-recovery.log`
- Payment cleanup: `storage/logs/payment-cleanup.log`
- General scheduler: `storage/logs/scheduler.log`

---

## Troubleshooting

### Fraud Checks Not Showing
- Check `fraud_checks` table for records
- Verify `FraudDetectionService` is injected in `CheckoutController`
- Check logs for service errors

### Recovery Emails Not Sending
- Check scheduled jobs are running: `php artisan schedule:list`
- Verify mail driver configured in `.env`
- Check `failed_payments` table for records
- Run manually: `php artisan payments:process-recovery --limit=50`

### Rate Limit Errors
- Verify rate limiter middleware registered in `bootstrap/app.php`
- Check `routes/api.php` has `throttle:payment` on checkout routes
- Test with multiple rapid requests

### Webhook Not Received
- Verify webhook URL is publicly accessible
- Check webhook secret matches `.env`
- Check server logs for signature verification failures
- Use Razorpay webhook test feature in dashboard

### Payment Stuck in Processing
- Check `payment_attempts` table for the order
- Verify webhook logs in `webhook_events` table
- Check if order locked (transaction didn't commit)
- Manual resolution: Update `payment_status` in admin panel

### High Fraud Block Rate
- Review `blocked_entities` table - may have overly broad blocks
- Check velocity thresholds - may be too strict for your user base
- Adjust risk factor weights in `FraudDetectionService`
- Review false positives in admin fraud dashboard
