# WaferKings Abandoned Cart Recovery Workflow

## Overview
This document describes the abandoned cart detection and recovery system. It automatically identifies carts that have been inactive for a configurable period, sends a multi-step email recovery campaign, and provides recovery links to bring customers back to complete their purchase.

---

## Architecture

### Components
- **Backend**:
  - `CartRecoveryController` — Handles recovery link clicks and email open tracking.
  - `AbandonedCartService` — Core logic: detection, email campaign orchestration, statistics.
  - `AdminController` — Admin endpoints for viewing abandoned carts and triggering manual recovery.
- **Database**: `carts`, `cart_recovery_tokens`, `cart_abandonment_emails`.
- **Email**: `AbandonedCartMail` — Recovery email template with dynamic content.
- **Scheduled Jobs**: Automated detection and email sending via Laravel scheduler.

---

## API Endpoints

### Public Recovery Routes
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/cart/recover/{token}` | Restore cart from recovery link |

### Admin Routes (`jwt.auth` + `admin`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/abandoned-carts` | List abandoned carts |
| GET | `/api/admin/abandoned-carts/stats` | Recovery statistics |
| POST | `/api/admin/abandoned-carts/{cart}/send-recovery` | Manually send recovery email |

---

## Detailed Workflows

### 1. Abandoned Cart Detection

**Criteria:**
- Cart has items (`items_count > 0`).
- Cart has not been updated for a configurable period (default: 24 hours).
- Cart is not associated with a completed order.
- User has an email address (for authenticated carts) or email was captured.

**Scheduled Job:** `AbandonedCartService::processAbandonedCarts()` runs periodically (every hour via Laravel scheduler) to identify newly abandoned carts and advance the email sequence.

### 2. Recovery Email Campaign

Multi-step email sequence triggered at configured intervals after cart abandonment:

| Sequence | Timing | Subject/Theme | Strategy |
|----------|--------|---------------|----------|
| 1 | 1 hour after abandonment | "You left items in your cart" | Gentle reminder |
| 2 | 4 hours after | "Your cart is waiting" | Urgency + product images |
| 3 | 24 hours after | "Complete your purchase" | Social proof / reviews |
| 4 | 72 hours after | "Last chance - cart expires soon" | Scarcity + optional discount |

**Email Sending Flow:**
1. `AbandonedCartService::getCartsForSequence()` — Finds carts ready for each sequence step.
2. `AbandonedCartService::sendRecoveryEmail()` — Sends email via `AbandonedCartMail`.
3. `AbandonedCartService::createRecoveryToken()` — Generates unique recovery token for the link.
4. Records sent email in `cart_abandonment_emails` table.

### 3. Recovery Token Generation

**Token Creation:**
```php
$token = AbandonedCartService::createRecoveryToken($cart);
// Generates cryptographically secure token
// Stored in cart_recovery_tokens with expiry
```

**Recovery Link Format:**
```
https://waferkings.com/cart/recover/{token}
```

### 4. Cart Recovery (`GET /api/cart/recover/{token}`)

When customer clicks the recovery link:
1. **Validate Token**: Check token exists, is not expired, not already used.
2. **Restore Cart**: Reload the cart with its items.
3. **Redirect**: Redirect customer to the cart page with items restored.
4. **Track**: Mark recovery as successful.

### 5. Email Tracking

#### Open Tracking
- Recovery emails include tracking pixel.
- `CartRecoveryController::trackOpen()` records when email is opened.

#### Click Tracking
- Recovery links pass through tracking endpoint.
- `CartRecoveryController::trackEmailClick()` records click before redirecting.

### 6. Manual Recovery (Admin)

Admin can manually trigger a recovery email: 
`POST /api/admin/abandoned-carts/{cart}/send-recovery`

- Sends immediate recovery email regardless of sequence timing.
- Useful for high-value carts or VIP customers.

### 7. Recovery Statistics

`GET /api/admin/abandoned-carts/stats` returns:
```json
{
  "total_abandoned": 245,
  "total_recovered": 42,
  "recovery_rate": "17.1%",
  "recovered_revenue": 35600,
  "emails_sent": 520,
  "email_open_rate": "45.2%",
  "click_through_rate": "12.8%",
  "avg_recovery_time_hours": 6.4,
  "by_sequence": {
    "1": { "sent": 200, "recovered": 18 },
    "2": { "sent": 160, "recovered": 12 },
    "3": { "sent": 100, "recovered": 8 },
    "4": { "sent": 60, "recovered": 4 }
  }
}
```

---

## Configuration

### Cart Recovery Config (`config/cart_recovery.php`)
```php
return [
    'abandoned_threshold_hours' => env('CART_ABANDONED_HOURS', 24),
    'recovery_token_expiry_hours' => env('CART_RECOVERY_TOKEN_EXPIRY', 168), // 7 days
    'email_sequences' => [
        1 => ['delay_hours' => 1,  'template' => 'reminder'],
        2 => ['delay_hours' => 4,  'template' => 'urgency'],
        3 => ['delay_hours' => 24, 'template' => 'social_proof'],
        4 => ['delay_hours' => 72, 'template' => 'last_chance'],
    ],
    'max_emails_per_cart' => 4,
];
```

### Scheduled Commands
```bash
# Process abandoned carts (runs every hour via scheduler)
php artisan schedule:run

# Manual execution
php artisan cart:process-abandoned --limit=100
```

---

## Database Schema

### `cart_recovery_tokens`
| Column | Type | Description |
|--------|------|-------------|
| `id` | bigint | Primary key |
| `cart_id` | bigint | FK to carts |
| `token` | string | Unique recovery token |
| `expires_at` | timestamp | Token expiry |
| `used_at` | timestamp | When token was used (nullable) |
| `created_at` | timestamp | Token creation |

### `cart_abandonment_emails`
| Column | Type | Description |
|--------|------|-------------|
| `id` | bigint | Primary key |
| `cart_id` | bigint | FK to carts |
| `user_id` | bigint | FK to users (nullable) |
| `email` | string | Recipient email |
| `sequence_number` | integer | Email sequence (1-4) |
| `template` | string | Template used |
| `sent_at` | timestamp | When email was sent |
| `opened_at` | timestamp | When email was opened (nullable) |
| `clicked_at` | timestamp | When recovery link clicked (nullable) |
| `recovered_at` | timestamp | When cart was recovered (nullable) |
| `created_at` | timestamp | Record creation |
