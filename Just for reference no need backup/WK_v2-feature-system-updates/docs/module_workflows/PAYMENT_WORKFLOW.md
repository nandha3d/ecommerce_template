# WaferKings Payment Module - Complete Workflow Documentation

## Overview

This document describes the complete payment flow using **Razorpay** payment gateway, including checkout initialization, payment verification, webhook processing, fraud detection, payment recovery, refund management, and analytics.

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
| `src/pages/CheckoutPage.tsx` | Main checkout UI, shipping form, Razorpay modal |
| `src/pages/OrderSuccessPage.tsx` | Post-payment success page |
| `src/services/checkoutService.ts` | API calls for init and verify, Razorpay script loader |
| `src/services/api.ts` | Axios instance with JWT interceptors |
| `src/types/index.ts` | TypeScript types for payment responses |
| `src/global.d.ts` | Razorpay window type declarations |

### Backend Files

#### Core Payment
| File | Purpose |
|------|---------|
| `app/Http/Controllers/CheckoutController.php` | Init checkout, verify payment, fraud detection |
| `app/Http/Controllers/WebhookController.php` | Handle Razorpay webhooks |
| `app/Services/PaymentService.php` | Core: markAsPaid, markAsFailed, markAsProcessing, processRefund, cancelOrder |
| `app/Services/RazorpayService.php` | Razorpay API: createOrder, verifySignature, verifyWebhookSignature, fetchPayment, createRefund |
| `app/Models/Order.php` | Order model with payment status state machine |
| `app/Models/PaymentAttempt.php` | Payment attempt audit trail |
| `app/Models/WebhookEvent.php` | Webhook idempotency and storage |
| `config/razorpay.php` | Razorpay configuration |

#### Fraud Detection & Security
| File | Purpose |
|------|---------|
| `app/Services/FraudDetectionService.php` | Multi-layer scoring (0-100): blocked entities, velocity, risk factors |
| `app/Models/FraudCheck.php` | Fraud check audit trail |
| `app/Models/BlockedEntity.php` | Blocked IPs, emails, cards, devices with optional expiry |
| `app/Models/PaymentVelocity.php` | Transaction velocity tracking per IP/email/card |
| `app/Http/Controllers/Admin/FraudController.php` | Admin fraud dashboard and management |
| `app/Http/Middleware/PaymentRateLimiter.php` | Endpoint-specific rate limiting |

#### Payment Recovery
| File | Purpose |
|------|---------|
| `app/Services/PaymentRecoveryService.php` | Failed payment tracking, recovery email orchestration |
| `app/Models/FailedPayment.php` | Failed payment records with retry schedule |
| `app/Mail/PaymentRecoveryMail.php` | Recovery email template |

#### Analytics & Reporting
| File | Purpose |
|------|---------|
| `app/Services/PaymentAnalyticsService.php` | Comprehensive payment metrics and trends |
| `app/Http/Controllers/Admin/PaymentAnalyticsController.php` | Admin analytics dashboard API |

---

## API Endpoints

### Checkout Routes
| Method | Endpoint | Middleware | Description |
|--------|----------|------------|-------------|
| POST | `/api/checkout/init` | `throttle:payment` | Initialize checkout + create Razorpay order |
| POST | `/api/checkout/verify` | `throttle:payment` | Verify payment signature |

### Webhook Routes
| Method | Endpoint | Middleware | Description |
|--------|----------|------------|-------------|
| POST | `/api/webhook/razorpay` | — | Razorpay payment/refund webhooks |

### Admin Fraud Routes (`jwt.auth` + `admin`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/fraud/dashboard` | Fraud overview metrics |
| GET | `/api/admin/fraud/checks` | List fraud checks (filter: status, score) |
| GET | `/api/admin/fraud/checks/{id}` | Fraud check detail |
| GET | `/api/admin/fraud/blocked` | List blocked entities |
| POST | `/api/admin/fraud/block` | Block entity (IP, email, card, device) |
| DELETE | `/api/admin/fraud/unblock/{id}` | Unblock entity |
| GET | `/api/admin/fraud/ip/{ip}` | IP address transaction history |

### Admin Analytics Routes (`jwt.auth` + `admin`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/analytics/payments` | Full payment dashboard |
| GET | `/api/admin/analytics/payments/realtime` | Real-time metrics (5-min cache) |
| GET | `/api/admin/analytics/payments/success-rate` | Success rate trends |
| GET | `/api/admin/analytics/payments/daily` | Daily breakdown |
| GET | `/api/admin/analytics/payments/recovery` | Recovery statistics |
| GET | `/api/admin/analytics/payments/refunds` | Refund metrics |
| GET | `/api/admin/analytics/payments/failures` | Failure reasons analysis |

### Admin Refund Routes (`jwt.auth` + `admin`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/refunds` | List refund requests |
| GET | `/api/admin/refunds/{id}` | Refund detail |
| POST | `/api/admin/refunds` | Initiate direct refund |
| GET | `/api/admin/refunds/stats` | Refund statistics |

---

## Detailed Checkout Flow

### Step 1: Checkout Initialization (`POST /checkout/init`)

**Frontend (`CheckoutPage.tsx`):**
```typescript
const response = await checkoutService.initCheckout(data)
```

**Backend (`CheckoutController@init`):**
1. Validate cart is not empty.
2. Check stock availability for all items.
3. **Fraud Detection**: Run `FraudDetectionService::check()` on user IP, email, device.
   - Score > 70 → Block, return error.
   - Score 30-70 → Create order, flag for manual review.
   - Score < 30 → Allow normally.
4. Create Order in database (status: `pending`).
5. Log IP address, user-agent, device fingerprint.
6. Create Razorpay order via `RazorpayService::createOrder()`.
7. Return order details + Razorpay order_id.

**Response:**
```json
{
  "success": true,
  "data": {
    "order": { "id": 1, "order_id": "WK-20260208-XXXX", "total": 599 },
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

Frontend opens Razorpay modal with:
- `key`: Razorpay key_id
- `amount`: Amount in paise
- `order_id`: Razorpay order ID
- `handler`: Success callback → verify payment
- `modal.ondismiss`: User cancelled
- `payment.failed`: Payment error

**Rate Limiting**: 10 checkout attempts / 5 min per IP, 30 / hour per user.

### Step 3: Payment Verification (`POST /checkout/verify`)

**Backend (`CheckoutController@verify`):**
1. Verify HMAC SHA256 signature (timing-safe `hash_equals()`).
2. If invalid → `markAsFailed()`, record fraud attempt.
3. If valid → `PaymentService::markAsPaid()`:
   - Lock order row (prevent race condition with webhook).
   - Check if already paid (idempotent).
   - Validate stock, decrement atomically.
   - Update order status to `paid`.
   - Clear failed payment record.
   - Record payment attempt.
   - Send `OrderConfirmationMail` (after commit).

### Step 4: Webhook Processing (Async Backup)

Redundancy mechanism — ensures payment is recorded even if verify() fails.

**Endpoint:** `POST /api/webhook/razorpay`

1. Verify webhook signature (`RazorpayService::verifyWebhookSignature()`).
2. Store webhook event (idempotency — skip if already processed).
3. Process by event type:
   - `payment.captured` → `markAsPaid()`
   - `payment.failed` → `markAsFailed()` (only if not already paid)
   - `refund.processed` → Update refund status

---

## Fraud Detection System

### Scoring Engine (0-100)
| Score Range | Action | Description |
|-------------|--------|-------------|
| 0-29 | ✅ Allow | Low risk |
| 30-70 | ⚠️ Review | Flag for admin manual review |
| 71-100 | ❌ Block | Reject checkout immediately |

### Check Layers

**1. Blocked Entity Check (Score: 100 = Immediate Block)**
- Blocked IPs, emails, card fingerprints, device fingerprints.
- Supports temporary blocks with expiry dates.

**2. Velocity Checks (Score: +20-30 per violation)**
- Per IP: Max 10 transactions / 24 hours.
- Per Email: Max 5 transactions / 24 hours.
- Per Card: Max 3 transactions / 24 hours.

**3. Risk Factors (Score: +10-15 each)**
- New user (+10): Account created < 24 hours ago.
- Email mismatch (+15): Shipping email ≠ account email.
- Multiple addresses (+10): Same card, different addresses.
- Time anomaly (+10): Payment outside typical hours.
- Large amount (+15): Order significantly above user's average.

### Admin Fraud Dashboard (`GET /api/admin/fraud/dashboard`)
```json
{
  "total_checks": 1450,
  "blocked_count": 89,
  "review_count": 234,
  "allowed_count": 1127,
  "block_rate": "6.1%",
  "top_risk_factors": [
    {"factor": "high_velocity", "count": 456, "percentage": 31.4}
  ],
  "blocked_entities": { "ips": 12, "emails": 8, "cards": 5, "devices": 3 }
}
```

---

## Payment Recovery System

When payment fails (network error, card decline, etc.):

1. **Record**: `PaymentRecoveryService::recordFailedPayment()` stores failure details.
2. **Email Campaign**: Recovery emails at configurable intervals:
   - 1 hour: "Your payment failed, retry here"
   - 4 hours: "Complete your purchase"
   - 24 hours: "Your cart is reserved"
   - 72 hours: "Final reminder"
3. **Recovery Link**: HMAC-SHA256 token with timing-safe verification.
4. **Tracking**: Recovered vs abandoned metrics.

**Scheduled Tasks:**
- `php artisan payments:process-recovery --limit=50` — Every 4 hours.
- `php artisan payments:cleanup` — Daily at 4 AM IST (resets velocity, archives fraud).

---

## Payment Status State Machine

```
pending → processing → paid → partially_refunded → refunded
pending → paid (direct capture)
pending → failed
paid → partially_refunded
paid → refunded
pending → cancelled
```

**Defined in `Order.php`:**
```php
const PAYMENT_TRANSITIONS = [
    'pending' => ['processing', 'paid', 'failed', 'cancelled'],
    'processing' => ['paid', 'failed'],
    'paid' => ['refunded', 'partially_refunded'],
    'partially_refunded' => ['refunded', 'partially_refunded'],
    'failed' => [],        // Terminal
    'refunded' => [],      // Terminal
    'cancelled' => [],     // Terminal
];
```

---

## Refund Management

### Admin Refund Flow
1. Admin reviews refund request in dashboard.
2. **Approve**: Triggers `PaymentService::processRefund()` → `RazorpayService::createRefund()`.
3. **Record**: Creates `Refund` record with Razorpay refund ID.
4. **Order Update**: Payment status → `partially_refunded` or `refunded`.

### Direct Refunds
Admin can initiate refunds without a return request (goodwill, missing items).
- Constraint: Cannot exceed remaining order value.
- Creates `Refund` record with admin notes.

---

## Payment Analytics

### Real-Time Metrics (`GET /api/admin/analytics/payments/realtime`)
```json
{
  "today_revenue": 125000,
  "today_orders": 156,
  "today_success_rate": 94.2,
  "active_sessions": 43,
  "failed_payments_today": 9
}
```

### Success Rate (`GET /api/admin/analytics/payments/success-rate`)
Current vs previous period with trend direction and percentage change.

### Daily Breakdown (`GET /api/admin/analytics/payments/daily?days=30`)
Revenue, orders, and success rate per day for the specified period.

### Recovery Stats (`GET /api/admin/analytics/payments/recovery`)
```json
{
  "total_failed": 125,
  "recovered_count": 28,
  "recovered_amount": 12500,
  "recovery_rate": "22.4%",
  "emails_sent": 89
}
```

---

## Configuration

### Environment Variables
```env
RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxx
RAZORPAY_KEY_SECRET=xxxxxxxxxxxxxxxxxxxxxxxxxx
RAZORPAY_WEBHOOK_SECRET=xxxxxxxxxxxxxxxxxxxx
```

### Frontend Environment
```env
VITE_API_URL=http://localhost:8000/api
```

---

## Security Measures
1. **Server-side secret**: `key_secret` never exposed to frontend.
2. **Timing-safe verification**: `hash_equals()` for all HMAC operations.
3. **Row locking**: Prevents race conditions during payment updates.
4. **Idempotent processing**: Safe to retry payments and webhooks.
5. **Audit trail**: All payment attempts logged.
6. **Rate limiting**: Checkout endpoints throttled per IP and user.
7. **Fraud detection**: Multi-layer scoring blocks suspicious transactions.
8. **Recovery token security**: HMAC-SHA256 tokens with timing-safe verification.

---

## Database Tables

### Core Tables
- **`orders`**: Order records with payment status, IP, user-agent, device fingerprint.
- **`payment_attempts`**: Audit trail of all payment attempts (order_id, razorpay_payment_id, status, amount, gateway_response).
- **`webhook_events`**: Webhook event storage for idempotency (event_id, event_type, payload, processed_at).

### Fraud Tables
- **`fraud_checks`**: Transaction risk assessments (user_id, order_id, ip, email, risk_score, risk_factors, action).
- **`blocked_entities`**: Blocked IPs/emails/cards/devices with reason and optional expiry.
- **`payment_velocity`**: Rolling window transaction counts per identifier.

### Recovery Tables
- **`failed_payments`**: Failed payment records with retry schedule, recovery email tracking.
- **`refunds`**: Refund records with Razorpay refund ID, amount, status, admin notes.

---

## Razorpay Dashboard Setup

1. **API Keys**: Settings → API Keys → Copy Key ID and Secret to `.env`.
2. **Webhooks**: Settings → Webhooks → Add `https://yourdomain.com/api/webhook/razorpay`.
   - Events: `payment.captured`, `payment.failed`, `payment.authorized`, `refund.created`, `refund.processed`.
3. **Test Mode**: Use `rzp_test_*` keys, test card `4111 1111 1111 1111`.

---

## Troubleshooting

| Issue | Resolution |
|-------|-----------|
| "Payment verification failed" but money deducted | Check `webhook_events` table — webhook should auto-mark as paid |
| Webhook not received | Verify URL accessibility, webhook secret, server logs |
| Stuck "Processing" state | Check `payment_attempts`, update via admin panel |
| High fraud block rate | Review `blocked_entities`, adjust velocity thresholds |
| Recovery emails not sending | Check scheduler, mail config, `failed_payments` table |
| Rate limit errors | Verify rate limiter in `bootstrap/app.php` |
