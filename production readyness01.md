# PRODUCTION READINESS HARDENING - COMPLETE IMPLEMENTATION PROMPT

## ROLE & CONTEXT
You are a Production Readiness Hardening Agent working on an e-commerce platform built with:
- **Backend:** Laravel 10 (PHP 8.2) - 312 files
- **Frontend:** React 19 + TypeScript + Redux Toolkit - 107 files
- **Payment:** Stripe, Razorpay, COD
- **Architecture:** Repository pattern, Service layer, Domain-driven design

**Your Mission:** Fix all gaps preventing production deployment. DO NOT add new features or rewrite existing engines.

---

## GLOBAL NON-NEGOTIABLE RULES (ABSOLUTE)

1. **Backend is the ONLY source of truth for ALL pricing**
2. **Frontend NEVER decides price, tax, or discounts**
3. **Historical orders MUST NEVER change** (immutability is law)
4. **All money values are integers** (minor units only - cents, not dollars)
5. **Every calculation MUST be auditable**
6. **SEO MUST work without JavaScript execution**
7. **If unsure → FAIL safely** (reject payment, log error, alert admin)

---

## GAP ANALYSIS: WHAT EXISTS VS WHAT'S MISSING

### ✅ WHAT ALREADY EXISTS (DO NOT REWRITE)

#### Backend Architecture (GOOD - Keep As Is)
```
✅ PricingEngine exists (app/Domain/Pricing/PricingEngine.php)
✅ TaxEngine exists (app/Domain/Pricing/TaxEngine.php)
✅ DiscountEngine exists (app/Domain/Pricing/DiscountEngine.php)
✅ PriceSnapshot model with immutability (app/Models/PriceSnapshot.php)
✅ TaxRate model with history tracking (effective_from/effective_until)
✅ Coupon model with usage tracking
✅ Order state machine (OrderStateMachine)
✅ Payment state machine (PaymentStateMachine)
✅ Fraud detection service (FraudDetectionService)
✅ 12 services use DB::transaction()
✅ All 50 models have mass assignment protection
✅ Repository pattern implemented
✅ JWT authentication with refresh
```

#### Frontend Architecture (GOOD - Keep As Is)
```
✅ Redux Toolkit for state management
✅ TypeScript for type safety
✅ React Router with lazy loading (51 usages of lazy/Suspense)
✅ SEO component using react-helmet-async
✅ Code splitting configured (vite.config.ts)
✅ Axios with retry logic
✅ DOMPurify for XSS prevention
✅ Token refresh interceptor
```

### ❌ CRITICAL GAPS TO FIX

---

## TASK GROUP 1 — PAYMENT SAFETY (CRITICAL - HIGHEST PRIORITY)

### Current State Analysis
```php
// ✅ GOOD: Payment verification EXISTS but has gaps
// File: app/Services/PaymentService.php (line 227-300)

public function handlePaymentSuccess(Order $order, string $transactionId): void
{
    // ✅ GOOD: Re-fetches order with snapshot
    $order->load(['items.variant', 'user', 'priceSnapshot']);
    
    // ✅ GOOD: Checks snapshot exists
    if (!$snapshot) {
        Log::critical("SECURITY: Price snapshot missing");
        throw new \RuntimeException('Price snapshot missing');
    }
    
    // ✅ GOOD: Verifies DB total vs snapshot
    if ($order->total !== $snapshot->final_amount) {
        $this->handleFraud($order, 'Total mismatch');
    }
    
    // ✅ GOOD: Verifies payment intent amount
    if ($intent && $intent->amount !== $order->total) {
        $this->handleFraud($order, 'Payment intent mismatch');
    }
    
    // ❌ GAP: Does NOT re-calculate using PricingEngine
    // ❌ GAP: Does NOT compare calculated vs snapshot
}
```

### ❌ CRITICAL GAPS:

1. **Missing Re-Calculation Verification**
   - Does NOT call PricingEngine to recalculate from items
   - Cannot detect if snapshot was tampered with before payment

2. **Incomplete Razorpay/COD Verification**
   - Webhook handlers need same verification
   - COD orders skip verification entirely

3. **Float Usage in Payment Gateway**
   ```php
   // ❌ PROBLEM: PaymentService.php line 101, 148, 196
   (float) $order->total  // Converting integer to float!
   
   // Payment gateways use float in signatures:
   public function createIntent(float $amount, ...)
   public function charge(float $amount, ...)
   ```

### 🔧 REQUIRED FIXES:

#### Fix 1.1: Add Complete Payment Verification
**File:** `app/Services/PaymentService.php`
**Method:** `handlePaymentSuccess()`

```php
public function handlePaymentSuccess(Order $order, string $transactionId): void
{
    if ($order->status === \App\Enums\OrderState::PAID) {
        Log::info("Order already paid. Ignoring.");
        return;
    }

    DB::beginTransaction();
    
    try {
        // 1. Load fresh data with lock
        $order = Order::with(['items.variant', 'user', 'priceSnapshot', 'coupon', 'shippingAddress'])
            ->lockForUpdate()
            ->findOrFail($order->id);
        
        $snapshot = $order->priceSnapshot;
        
        // 2. CRITICAL: Verify snapshot exists
        if (!$snapshot) {
            Log::critical("SECURITY: Price snapshot missing for Order #{$order->order_number}");
            throw new \RuntimeException('Price snapshot missing for order #' . $order->id);
        }
        
        // 3. CRITICAL: Re-calculate price using PricingEngine
        /** @var \App\Domain\Pricing\PricingEngine */
        $pricingEngine = app(\App\Domain\Pricing\PricingEngine::class);
        
        // Build cart-like structure from order items
        $cartData = new \App\Models\Cart([
            'subtotal' => 0,
            'shipping_cost' => $order->shipping_cost,
            'coupon_id' => $order->coupon_id,
            'user_id' => $order->user_id,
        ]);
        
        // Mock cart items for calculation
        $cartData->setRelation('items', $order->items);
        $cartData->setRelation('coupon', $order->coupon);
        $cartData->setRelation('user', $order->user);
        $cartData->setRelation('shippingAddress', $order->shippingAddress);
        
        // Re-calculate using current pricing rules
        $recalculated = $pricingEngine->calculateCartTotal($cartData);
        
        // 4. CRITICAL: Triple verification
        // Verify A: DB Order Total = Snapshot Total
        if ($order->total !== $snapshot->final_amount) {
            $this->handleFraud($order, 'DB total mismatch with snapshot', [
                'db_total' => $order->total,
                'snapshot_total' => $snapshot->final_amount,
                'recalculated_total' => $recalculated['final_amount'],
            ]);
            DB::commit();
            return;
        }
        
        // Verify B: Recalculated Total = Snapshot Total
        if ($recalculated['final_amount'] !== $snapshot->final_amount) {
            $this->handleFraud($order, 'Recalculated price mismatch', [
                'snapshot_total' => $snapshot->final_amount,
                'recalculated_total' => $recalculated['final_amount'],
                'difference' => $recalculated['final_amount'] - $snapshot->final_amount,
            ]);
            DB::commit();
            return;
        }
        
        // Verify C: Payment Intent Amount = Order Total
        $intent = PaymentIntent::where('order_id', $order->id)
            ->where('gateway_id', $transactionId)
            ->first();
            
        if ($intent && $intent->amount !== $order->total) {
            $this->handleFraud($order, 'Payment intent amount mismatch', [
                'intent_amount' => $intent->amount,
                'order_total' => $order->total,
                'snapshot_total' => $snapshot->final_amount,
            ]);
            DB::commit();
            return;
        }
        
        // ✅ ALL VERIFICATIONS PASSED - Mark as paid
        $stateMachine = app(OrderStateMachine::class);
        $stateMachine->transition($order, \App\Enums\OrderState::PAID, [
            'reason' => 'Payment verified and accepted',
            'transaction_id' => $transactionId,
            'verified_at' => now()->toIso8601String(),
            'verification_checksums' => [
                'db_vs_snapshot' => 'PASS',
                'recalculated_vs_snapshot' => 'PASS',
                'intent_vs_order' => 'PASS',
            ],
        ]);
        
        // Release inventory reservation
        $inventoryService = app(\Core\Inventory\Services\InventoryService::class);
        $inventoryService->commitReservation($order);
        
        // Update payment intent
        if ($intent) {
            $paymentStateMachine = app(\App\Services\PaymentStateMachine::class);
            $paymentStateMachine->transition($intent, \App\Enums\PaymentIntentState::SUCCEEDED);
        }
        
        // Record successful fraud check
        if ($order->user) {
            $fraudService = app(\App\Services\FraudDetectionService::class);
            $fraudService->recordSuccess($order->user->email, request()->ip());
        }
        
        // Dispatch order confirmation email
        \App\Jobs\SendOrderConfirmationEmail::dispatch($order);
        
        DB::commit();
        
        Log::info("Payment verified and order marked as PAID", [
            'order_id' => $order->id,
            'order_number' => $order->order_number,
            'transaction_id' => $transactionId,
            'final_amount' => $order->total,
        ]);
        
    } catch (\Exception $e) {
        DB::rollBack();
        Log::error("Payment verification failed", [
            'order_id' => $order->id,
            'error' => $e->getMessage(),
            'trace' => $e->getTraceAsString(),
        ]);
        throw $e;
    }
}

private function handleFraud(Order $order, string $reason, array $details = []): void
{
    Log::critical("FRAUD DETECTED: {$reason}", array_merge([
        'order_id' => $order->id,
        'order_number' => $order->order_number,
        'user_id' => $order->user_id,
        'ip_address' => request()->ip(),
    ], $details));
    
    // Mark order as payment_failed
    $stateMachine = app(OrderStateMachine::class);
    $stateMachine->transition($order, \App\Enums\OrderState::PAYMENT_FAILED, [
        'reason' => "Fraud detected: {$reason}",
        'fraud_details' => $details,
    ]);
    
    // Create fraud check record
    \App\Models\FraudCheck::create([
        'order_id' => $order->id,
        'user_id' => $order->user_id,
        'email' => $order->user?->email,
        'ip_address' => request()->ip(),
        'score' => 100,
        'result' => 'block',
        'risk_factors' => [$reason],
        'metadata' => $details,
    ]);
    
    // Release inventory reservation
    $inventoryService = app(\Core\Inventory\Services\InventoryService::class);
    $inventoryService->releaseReservation($order);
    
    // Send alert to admin
    // TODO: Implement admin notification
}
```

#### Fix 1.2: Fix Float Usage in Payment Gateways
**Files:** 
- `app/Services/Payment/StripePaymentGateway.php`
- `app/Services/Payment/RazorpayPaymentGateway.php`
- `app/Services/Payment/CodPaymentGateway.php`

**Change ALL method signatures from:**
```php
public function createIntent(float $amount, string $currency, array $options = []): array
public function charge(float $amount, string $currency, string $source, array $options = []): array
public function refund(string $transactionId, ?float $amount = null): array
```

**TO:**
```php
public function createIntent(int $amount, string $currency, array $options = []): array
public function charge(int $amount, string $currency, string $source, array $options = []): array
public function refund(string $transactionId, ?int $amount = null): array
```

**Update conversion logic:**
```php
// ❌ OLD (WRONG):
private function getAmountInSmallestUnit(float $amount, string $currency): int
{
    return (int) ($amount * 100); // Loses precision!
}

// ✅ NEW (CORRECT):
private function getAmountInSmallestUnit(int $amount, string $currency): int
{
    // Amount is already in smallest unit (cents)
    return $amount;
}
```

#### Fix 1.3: Update PaymentService to use integers
**File:** `app/Services/PaymentService.php`

```php
// ❌ WRONG (line 101, 148):
(float) $order->total

// ✅ CORRECT:
$order->total  // Already an integer
```

#### Fix 1.4: Add COD Payment Verification
**File:** `app/Services/Payment/CodPaymentGateway.php`

```php
public function charge(int $amount, string $currency, string $source, array $options = []): array
{
    // COD doesn't charge immediately, but we still need to verify
    Log::info('COD payment initiated', [
        'amount' => $amount,
        'currency' => $currency,
        'options' => $options,
    ]);
    
    // Generate pseudo-transaction ID
    $transactionId = 'COD_' . now()->timestamp . '_' . bin2hex(random_bytes(8));
    
    return [
        'success' => true,
        'transaction_id' => $transactionId,
        'status' => 'pending',
        'message' => 'COD order created, payment on delivery',
        'requires_verification' => true,
    ];
}
```

---

## TASK GROUP 2 — PRICING SNAPSHOT HARDENING

### Current State Analysis
```php
// ✅ GOOD: PriceSnapshot model exists with:
// - Immutability enforcement (boot() method prevents updates)
// - All fields are integers
// - JSON casts for breakdown arrays
// - lock() method

// ❌ GAPS:
// 1. Missing calculation_version tracking
// 2. Missing tax_jurisdiction storage
// 3. Missing base_price breakdown per item
```

### ❌ CRITICAL GAPS:

1. **No Calculation Version Tracking**
   - Can't determine which pricing logic was used
   - Can't reproduce calculations from history

2. **Incomplete Tax Breakdown**
   - Missing jurisdiction details
   - Missing inclusive/exclusive flag
   - Missing rate ID reference

3. **No Per-Item Price Breakdown**
   - Can't audit individual item prices
   - Can't reconstruct order from snapshot alone

### 🔧 REQUIRED FIXES:

#### Fix 2.1: Enhance PriceSnapshot Structure
**File:** `database/migrations/YYYY_MM_DD_enhance_price_snapshots.php`

```php
public function up()
{
    Schema::table('price_snapshots', function (Blueprint $table) {
        // Add missing audit fields
        $table->string('calculation_version', 20)->default('1.0.0')->after('final_amount');
        $table->string('tax_jurisdiction')->nullable()->after('tax_breakdown');
        $table->unsignedBigInteger('tax_rate_id')->nullable()->after('tax_jurisdiction');
        $table->decimal('tax_rate_applied', 5, 2)->nullable()->after('tax_rate_id');
        $table->string('tax_type', 50)->nullable()->after('tax_rate_applied');
        $table->json('items_breakdown')->nullable()->after('calculation_metadata');
        
        // Add foreign key
        $table->foreign('tax_rate_id')->references('id')->on('tax_rates')->nullOnDelete();
    });
}
```

#### Fix 2.2: Update CheckoutSessionManager to Store Complete Snapshot
**File:** `app/Services/Checkout/CheckoutSessionManager.php`

```php
public function createPriceSnapshot(CheckoutSession $session, array $pricingResult): PriceSnapshot
{
    // Build items breakdown
    $itemsBreakdown = [];
    foreach ($session->cart->items as $item) {
        $itemsBreakdown[] = [
            'cart_item_id' => $item->id,
            'variant_id' => $item->variant->id,
            'sku' => $item->variant->sku,
            'product_name' => $item->product->name,
            'quantity' => $item->quantity,
            'unit_price' => $item->variant->sale_price ?? $item->variant->price,
            'subtotal' => ($item->variant->sale_price ?? $item->variant->price) * $item->quantity,
            'discount_allocated' => 0, // Calculate if item-level discounts exist
        ];
    }
    
    $snapshot = PriceSnapshot::create([
        'order_id' => null, // Set when order is created
        'subtotal' => $pricingResult['subtotal'],
        'currency' => $pricingResult['currency'],
        'discount_breakdown' => [
            'coupon_code' => $session->cart->coupon?->code,
            'coupon_type' => $session->cart->coupon?->type,
            'coupon_value' => $session->cart->coupon?->value,
            'amount' => $pricingResult['total_discount'],
        ],
        'total_discount' => $pricingResult['total_discount'],
        'tax_breakdown' => $pricingResult['tax_breakdown'],
        'total_tax' => $pricingResult['total_tax'],
        'tax_jurisdiction' => $pricingResult['tax_jurisdiction'],
        'tax_rate_id' => $pricingResult['tax_rate_id'],
        'tax_rate_applied' => $pricingResult['tax_rate_applied'],
        'tax_type' => $pricingResult['tax_type'] ?? null,
        'shipping_cost' => $pricingResult['shipping_cost'],
        'final_amount' => $pricingResult['final_amount'],
        'calculation_version' => config('pricing.calculation_version', '1.0.0'),
        'items_breakdown' => $itemsBreakdown,
        'calculation_metadata' => [
            'calculated_at' => now()->toIso8601String(),
            'cart_id' => $session->cart_id,
            'user_id' => $session->user_id,
            'shipping_address_snapshot' => $session->cart->shippingAddress?->toArray(),
        ],
    ]);
    
    // Lock immediately
    $snapshot->lock();
    
    return $snapshot;
}
```

#### Fix 2.3: Prevent Snapshot Modification After Order Creation
**File:** `app/Models/PriceSnapshot.php`

```php
protected static function boot()
{
    parent::boot();

    static::updating(function ($snapshot) {
        // Allow setting order_id once
        if ($snapshot->isDirty('order_id') && $snapshot->getOriginal('order_id') === null) {
            return; // Allow initial order_id assignment
        }
        
        // Allow locking once
        if ($snapshot->isDirty('locked_at') && $snapshot->getOriginal('locked_at') === null) {
            return; // Allow initial locking
        }
        
        // ❌ REJECT all other updates if locked
        if ($snapshot->getOriginal('locked_at') !== null) {
            throw new \RuntimeException('Cannot modify locked price snapshot #' . $snapshot->id);
        }
    });

    static::deleting(function ($snapshot) {
        if ($snapshot->locked_at !== null) {
            throw new \RuntimeException('Cannot delete locked price snapshot #' . $snapshot->id);
        }
    });
}
```

---

## TASK GROUP 3 — TAX COMPLIANCE HARDENING

### Current State Analysis
```php
// ✅ GOOD: TaxRate model exists with:
// - effective_from / effective_until for history
// - getCurrentRate() method
// - getRateOnDate() method for audit

// ❌ GAPS:
// 1. No enforcement that old rates stay unchanged
// 2. No tax calculation history per order
// 3. TaxEngine uses decimal rate (should be stored as percentage integer)
```

### 🔧 REQUIRED FIXES:

#### Fix 3.1: Prevent Modification of Historical Tax Rates
**File:** `app/Models/TaxRate.php`

```php
protected static function boot()
{
    parent::boot();
    
    static::updating(function ($taxRate) {
        $original = $taxRate->getOriginal();
        
        // If effective_from is in the past, create new record instead
        if ($original['effective_from'] && Carbon::parse($original['effective_from'])->isPast()) {
            throw new \RuntimeException(
                'Cannot modify historical tax rate. Create a new rate with effective_from set to future date.'
            );
        }
    });
    
    static::deleting(function ($taxRate) {
        if ($taxRate->effective_from && Carbon::parse($taxRate->effective_from)->isPast()) {
            throw new \RuntimeException('Cannot delete historical tax rate.');
        }
    });
}
```

#### Fix 3.2: Store Tax Application Log Per Order
**File:** `database/migrations/YYYY_MM_DD_create_order_tax_applications_table.php`

```php
public function up()
{
    Schema::create('order_tax_applications', function (Blueprint $table) {
        $table->id();
        $table->unsignedBigInteger('order_id');
        $table->unsignedBigInteger('tax_rate_id');
        $table->string('jurisdiction');
        $table->decimal('rate_applied', 5, 2); // Store the actual rate used
        $table->string('tax_type', 50);
        $table->integer('taxable_amount'); // In minor units
        $table->integer('tax_amount'); // In minor units
        $table->boolean('is_inclusive')->default(false);
        $table->json('metadata')->nullable();
        $table->timestamps();
        
        $table->foreign('order_id')->references('id')->on('orders')->cascadeOnDelete();
        $table->foreign('tax_rate_id')->references('id')->on('tax_rates')->nullOnDelete();
    });
}
```

**File:** `app/Models/OrderTaxApplication.php`

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class OrderTaxApplication extends Model
{
    protected $fillable = [
        'order_id',
        'tax_rate_id',
        'jurisdiction',
        'rate_applied',
        'tax_type',
        'taxable_amount',
        'tax_amount',
        'is_inclusive',
        'metadata',
    ];
    
    protected $casts = [
        'taxable_amount' => 'integer',
        'tax_amount' => 'integer',
        'is_inclusive' => 'boolean',
        'metadata' => 'array',
    ];
    
    // Immutability
    protected static function boot()
    {
        parent::boot();
        
        static::updating(function ($record) {
            throw new \RuntimeException('Tax application records are immutable');
        });
    }
    
    public function order()
    {
        return $this->belongsTo(Order::class);
    }
    
    public function taxRate()
    {
        return $this->belongsTo(TaxRate::class);
    }
}
```

#### Fix 3.3: Update Order Creation to Log Tax Application
**File:** `Core/Order/Actions/CreateOrderAction.php`

```php
// After creating order and price snapshot:

// Store tax application for audit
if ($pricingResult['tax_rate_id']) {
    \App\Models\OrderTaxApplication::create([
        'order_id' => $order->id,
        'tax_rate_id' => $pricingResult['tax_rate_id'],
        'jurisdiction' => $pricingResult['tax_jurisdiction'],
        'rate_applied' => $pricingResult['tax_rate_applied'],
        'tax_type' => $pricingResult['tax_type'],
        'taxable_amount' => $pricingResult['subtotal'] - $pricingResult['total_discount'],
        'tax_amount' => $pricingResult['total_tax'],
        'is_inclusive' => false, // Configure based on jurisdiction
        'metadata' => [
            'breakdown' => $pricingResult['tax_breakdown'],
            'calculated_at' => now()->toIso8601String(),
        ],
    ]);
}
```

---

## TASK GROUP 4 — DISCOUNT SAFETY & ABUSE PREVENTION

### Current State Analysis
```php
// ✅ GOOD: DiscountEngine exists with:
// - Atomic coupon application (lockForUpdate)
// - Per-user usage limit check
// - Global usage limit check

// ❌ GAPS:
// 1. No CouponUsage record created when coupon is used
// 2. No prevention of concurrent usage
// 3. Coupon.used_count might have race conditions
```

### 🔧 REQUIRED FIXES:

#### Fix 4.1: Create CouponUsage Record on Order Payment
**File:** `app/Services/PaymentService.php` (in `handlePaymentSuccess()`)

```php
// After marking order as PAID:

// Record coupon usage atomically
if ($order->coupon_id) {
    DB::transaction(function () use ($order) {
        $coupon = Coupon::lockForUpdate()->findOrFail($order->coupon_id);
        
        // Create usage record
        \App\Models\CouponUsage::create([
            'coupon_id' => $coupon->id,
            'user_id' => $order->user_id,
            'order_id' => $order->id,
            'discount_amount' => $order->discount_total,
            'used_at' => now(),
        ]);
        
        // Increment used count atomically
        $coupon->increment('used_count');
        
        // Deactivate if limit reached
        if ($coupon->usage_limit && $coupon->used_count >= $coupon->usage_limit) {
            $coupon->update(['is_active' => false]);
            Log::info("Coupon deactivated (limit reached)", ['coupon_id' => $coupon->id]);
        }
    });
}
```

#### Fix 4.2: Prevent Double Usage in Cart Application
**File:** `app/Domain/Pricing/DiscountEngine.php`

```php
public function applyCoupon(string $code, \App\Models\Cart $cart, ?User $user = null): array
{
    return \Illuminate\Support\Facades\DB::transaction(function () use ($code, $cart, $user) {
        // 🔒 Lock coupon for update
        $coupon = Coupon::where('code', $code)
            ->where('is_active', true)
            ->where(function ($q) {
                $q->whereNull('starts_at')->orWhere('starts_at', '<=', now());
            })
            ->where(function ($q) {
                $q->whereNull('expires_at')->orWhere('expires_at', '>=', now());
            })
            ->lockForUpdate()
            ->first();

        if (!$coupon) {
            return ['success' => false, 'message' => 'Invalid or expired coupon code'];
        }

        // Check global usage limit WITH lock
        $currentUsage = \App\Models\CouponUsage::where('coupon_id', $coupon->id)
            ->lockForUpdate()
            ->count();
        
        if ($coupon->usage_limit && $currentUsage >= $coupon->usage_limit) {
            return ['success' => false, 'message' => 'Coupon usage limit reached'];
        }

        // Check per-user usage limit WITH lock
        if ($user && $coupon->max_uses_per_user) {
            $userUsage = \App\Models\CouponUsage::where('user_id', $user->id)
                ->where('coupon_id', $coupon->id)
                ->lockForUpdate()
                ->count();

            if ($userUsage >= $coupon->max_uses_per_user) {
                return ['success' => false, 'message' => 'You have reached the limit for this coupon'];
            }
        }

        // Calculate discount
        $discount = $this->calculate($cart->subtotal, $coupon, $user);

        if ($coupon->min_order_amount && $cart->subtotal < $coupon->min_order_amount) {
            return ['success' => false, 'message' => "Minimum order amount required"];
        }

        return [
            'success' => true,
            'coupon' => $coupon,
            'discount_amount' => $discount
        ];
    });
}
```

---

## TASK GROUP 5 — MONEY & ROUNDING SAFETY

### Current State Analysis
```
❌ FLOAT USAGE FOUND:
1. Payment gateways use float in method signatures
2. ConfigurationService.getFloat() returns float
3. FraudDetectionService checkVelocity uses float $amount
4. TaxCalculationService returns float (not used by PricingEngine)
```

### 🔧 REQUIRED FIXES:

#### Fix 5.1: Remove ALL Float from Payment Flow
**Files to Update:**
- `app/Services/Payment/StripePaymentGateway.php`
- `app/Services/Payment/RazorpayPaymentGateway.php`
- `app/Services/Payment/CodPaymentGateway.php`
- `app/Contracts/PaymentGatewayInterface.php`

**Contract Update:**
```php
<?php

namespace App\Contracts;

interface PaymentGatewayInterface
{
    /**
     * Create a payment intent
     * @param int $amount Amount in minor units (cents)
     */
    public function createIntent(int $amount, string $currency, array $options = []): array;
    
    /**
     * Charge a payment method
     * @param int $amount Amount in minor units (cents)
     */
    public function charge(int $amount, string $currency, string $source, array $options = []): array;
    
    /**
     * Refund a transaction
     * @param int|null $amount Amount in minor units (cents), null for full refund
     */
    public function refund(string $transactionId, ?int $amount = null): array;
    
    // ... other methods
}
```

#### Fix 5.2: Fix FraudDetectionService Float Usage
**File:** `app/Services/FraudDetectionService.php`

```php
// Change line 122:
private function checkVelocity(?string $email, ?string $ip, ?int $userId, float $amount): array

// TO:
private function checkVelocity(?string $email, ?string $ip, ?int $userId, int $amount): array
```

#### Fix 5.3: Delete Old TaxCalculationService (Not Used)
**File:** `app/Services/Cart/TaxCalculationService.php`

```bash
# This service returns float and is NOT used by PricingEngine
# Delete it to prevent accidental usage:
rm app/Services/Cart/TaxCalculationService.php
```

#### Fix 5.4: Define Centralized Rounding Strategy
**File:** `config/pricing.php` (CREATE NEW)

```php
<?php

return [
    /**
     * Pricing calculation version
     * Increment when pricing logic changes
     */
    'calculation_version' => '1.0.0',
    
    /**
     * Rounding strategy
     * - 'none': No rounding (recommended for minor units)
     * - 'half_up': Round 0.5 up (PHP_ROUND_HALF_UP)
     * - 'half_down': Round 0.5 down (PHP_ROUND_HALF_DOWN)
     * - 'half_even': Banker's rounding (PHP_ROUND_HALF_EVEN)
     */
    'rounding_mode' => 'half_up',
    
    /**
     * When to apply rounding
     * - 'per_item': Round each item calculation
     * - 'final_only': Round only final total
     */
    'rounding_timing' => 'final_only',
    
    /**
     * Minimum order amount (in minor units)
     */
    'minimum_order_amount' => 100, // $1.00
    
    /**
     * Maximum order amount (in minor units)
     * Set to prevent fraud
     */
    'maximum_order_amount' => 10000000, // $100,000
];
```

**File:** `app/Domain/Pricing/PricingEngine.php`

```php
// Add helper method:
private function round(int $amount): int
{
    $mode = config('pricing.rounding_mode', 'half_up');
    $timing = config('pricing.rounding_timing', 'final_only');
    
    if ($timing === 'final_only') {
        // No rounding for intermediate calculations
        return $amount;
    }
    
    // Rounding for per-item mode (rarely needed with integers)
    return match($mode) {
        'half_up' => (int) round($amount, 0, PHP_ROUND_HALF_UP),
        'half_down' => (int) round($amount, 0, PHP_ROUND_HALF_DOWN),
        'half_even' => (int) round($amount, 0, PHP_ROUND_HALF_EVEN),
        default => $amount,
    };
}
```

---

## TASK GROUP 6 — SEO INFRASTRUCTURE COMPLETION

### Current State Analysis
```
✅ GOOD: SEO component exists (src/components/common/SEO.tsx)
✅ GOOD: react-helmet-async configured
✅ GOOD: OpenGraph and Twitter meta tags

❌ GAPS:
1. SEO component only works client-side (requires JS)
2. No server-side rendering (SSR)
3. No static meta tags in index.html
4. Product pages have no structured data (schema.org)
```

### 🔧 REQUIRED FIXES:

#### Fix 6.1: Add Static SEO to index.html
**File:** `frontend/index.html`

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    
    <!-- ✅ Static SEO (works without JS) -->
    <title>ShopKart - Your Online Store</title>
    <meta name="description" content="Shop the latest products with fast shipping and secure payments." />
    <link rel="canonical" href="https://yoursite.com/" />
    
    <!-- Open Graph -->
    <meta property="og:type" content="website" />
    <meta property="og:title" content="ShopKart - Your Online Store" />
    <meta property="og:description" content="Shop the latest products with fast shipping and secure payments." />
    <meta property="og:image" content="/images/og-default.jpg" />
    <meta property="og:url" content="https://yoursite.com/" />
    <meta property="og:site_name" content="ShopKart" />
    
    <!-- Twitter Card -->
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="ShopKart - Your Online Store" />
    <meta name="twitter:description" content="Shop the latest products with fast shipping and secure payments." />
    <meta name="twitter:image" content="/images/og-default.jpg" />
    
    <!-- Favicon -->
    <link rel="icon" type="image/svg+xml" href="/vite.svg" />
</head>
<body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
    
    <!-- Fallback for no-JS users -->
    <noscript>
        <div style="text-align: center; padding: 50px;">
            <h1>JavaScript Required</h1>
            <p>Please enable JavaScript to use this application.</p>
        </div>
    </noscript>
</body>
</html>
```

#### Fix 6.2: Add Product Structured Data
**File:** `frontend/src/features/products/ProductDetailPage.tsx`

```tsx
import { SEO } from '../../components/common/SEO';

const ProductDetailPage = () => {
    const product = // ... fetch product
    
    // Generate structured data (schema.org)
    const structuredData = {
        "@context": "https://schema.org/",
        "@type": "Product",
        "name": product.name,
        "image": product.images.map(img => img.url),
        "description": product.description,
        "sku": product.sku,
        "brand": {
            "@type": "Brand",
            "name": product.brand?.name || "ShopKart"
        },
        "offers": {
            "@type": "Offer",
            "url": window.location.href,
            "priceCurrency": "USD",
            "price": (product.sale_price || product.price) / 100,
            "priceValidUntil": "2025-12-31",
            "itemCondition": "https://schema.org/NewCondition",
            "availability": product.stock > 0 
                ? "https://schema.org/InStock" 
                : "https://schema.org/OutOfStock"
        },
        "aggregateRating": product.rating_count > 0 ? {
            "@type": "AggregateRating",
            "ratingValue": product.average_rating,
            "reviewCount": product.rating_count
        } : undefined
    };
    
    return (
        <>
            <SEO
                title={product.name}
                description={product.short_description || product.description}
                image={product.images[0]?.url}
                type="product"
            >
                {/* Structured Data */}
                <script type="application/ld+json">
                    {JSON.stringify(structuredData)}
                </script>
            </SEO>
            
            {/* Product content */}
        </>
    );
};
```

#### Fix 6.3: Add Backend SEO Route for Crawlers
**File:** `routes/web.php`

```php
// Special route for search engine crawlers
Route::get('/product/{slug}', function ($slug) {
    $product = \Core\Product\Models\Product::where('slug', $slug)->firstOrFail();
    
    return view('seo.product', [
        'product' => $product,
        'title' => $product->name,
        'description' => $product->short_description,
        'image' => $product->images->first()?->url,
        'price' => $product->sale_price ?? $product->price,
        'currency' => config('app.currency', 'USD'),
    ]);
})->middleware('web')->where('slug', '[a-z0-9-]+');
```

**File:** `resources/views/seo/product.blade.php` (CREATE NEW)

```blade
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{{ $title }} | ShopKart</title>
    <meta name="description" content="{{ $description }}">
    
    <!-- Open Graph -->
    <meta property="og:type" content="product" />
    <meta property="og:title" content="{{ $title }}" />
    <meta property="og:description" content="{{ $description }}" />
    <meta property="og:image" content="{{ $image }}" />
    <meta property="og:url" content="{{ url()->current() }}" />
    
    <!-- Product Structured Data -->
    <script type="application/ld+json">
    {
        "@context": "https://schema.org/",
        "@type": "Product",
        "name": "{{ $product->name }}",
        "description": "{{ $product->description }}",
        "image": "{{ $image }}",
        "sku": "{{ $product->sku }}",
        "offers": {
            "@type": "Offer",
            "priceCurrency": "{{ $currency }}",
            "price": "{{ $price / 100 }}",
            "availability": "{{ $product->stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock' }}"
        }
    }
    </script>
    
    <!-- Redirect to SPA -->
    <meta http-equiv="refresh" content="0;url=/#/products/{{ $product->slug }}">
</head>
<body>
    <!-- Content for crawlers -->
    <h1>{{ $product->name }}</h1>
    <p>{{ $product->description }}</p>
    <p>Price: ${{ $price / 100 }}</p>
    <img src="{{ $image }}" alt="{{ $product->name }}">
    
    <!-- Redirect message -->
    <p>If you are not redirected, <a href="/#/products/{{ $product->slug }}">click here</a>.</p>
</body>
</html>
```

---

## TASK GROUP 7 — FRONTEND PERFORMANCE (PERCEIVED SPEED)

### Current State Analysis
```
✅ GOOD: Lazy loading configured (51 usages)
✅ GOOD: Code splitting in vite.config.ts
✅ GOOD: Minification enabled

❌ GAPS:
1. No skeleton loaders
2. No progressive loading strategy
3. No route-based prefetching
4. No compression configured
```

### 🔧 REQUIRED FIXES:

#### Fix 7.1: Add Skeleton Loaders
**File:** `frontend/src/components/ui/Skeleton.tsx` (CREATE NEW)

```tsx
import React from 'react';

interface SkeletonProps {
    className?: string;
    variant?: 'text' | 'circular' | 'rectangular';
    width?: string | number;
    height?: string | number;
    animation?: 'pulse' | 'wave' | 'none';
}

export const Skeleton: React.FC<SkeletonProps> = ({
    className = '',
    variant = 'rectangular',
    width,
    height,
    animation = 'pulse',
}) => {
    const baseClasses = 'bg-gray-200 dark:bg-gray-700';
    
    const variantClasses = {
        text: 'rounded',
        circular: 'rounded-full',
        rectangular: 'rounded-md',
    };
    
    const animationClasses = {
        pulse: 'animate-pulse',
        wave: 'animate-wave',
        none: '',
    };
    
    const style = {
        width: width || '100%',
        height: height || (variant === 'text' ? '1em' : '100%'),
    };
    
    return (
        <div
            className={`${baseClasses} ${variantClasses[variant]} ${animationClasses[animation]} ${className}`}
            style={style}
        />
    );
};

export const ProductCardSkeleton: React.FC = () => (
    <div className="border rounded-lg p-4 space-y-4">
        <Skeleton height={200} variant="rectangular" />
        <Skeleton height={20} width="80%" variant="text" />
        <Skeleton height={20} width="60%" variant="text" />
        <div className="flex justify-between items-center">
            <Skeleton height={24} width={80} variant="text" />
            <Skeleton height={36} width={100} variant="rectangular" />
        </div>
    </div>
);

export const ProductListSkeleton: React.FC = () => (
    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {[...Array(8)].map((_, i) => (
            <ProductCardSkeleton key={i} />
        ))}
    </div>
);
```

#### Fix 7.2: Use Skeleton in ProductsPage
**File:** `frontend/src/features/products/ProductsPage.tsx`

```tsx
import { ProductListSkeleton } from '../../components/ui/Skeleton';

const ProductsPage = () => {
    const { products, isLoading } = useAppSelector(state => state.product);
    
    if (isLoading) {
        return (
            <MainLayout>
                <ProductListSkeleton />
            </MainLayout>
        );
    }
    
    // ... rest of component
};
```

#### Fix 7.3: Configure Compression
**File:** `frontend/vite.config.ts`

```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import viteCompression from 'vite-plugin-compression'

export default defineConfig({
    plugins: [
        react(),
        
        // Gzip compression
        viteCompression({
            algorithm: 'gzip',
            ext: '.gz',
        }),
        
        // Brotli compression
        viteCompression({
            algorithm: 'brotliCompress',
            ext: '.br',
        }),
    ],
    
    server: {
        proxy: {
            '/api': {
                target: 'http://localhost:8000',
                changeOrigin: true,
                secure: false,
            }
        }
    },
    
    build: {
        target: 'esnext',
        minify: 'esbuild',
        cssMinify: true,
        sourcemap: false,
        chunkSizeWarningLimit: 1000,
        
        rollupOptions: {
            output: {
                manualChunks: {
                    'vendor-react': ['react', 'react-dom', 'react-router-dom'],
                    'vendor-redux': ['@reduxjs/toolkit', 'react-redux'],
                    'vendor-ui': ['lucide-react', 'framer-motion'],
                    'vendor-forms': ['react-hook-form', 'zod'],
                    'vendor-utils': ['axios', 'dompurify'],
                },
                
                // Better caching with content hashing
                chunkFileNames: 'assets/[name]-[hash].js',
                entryFileNames: 'assets/[name]-[hash].js',
                assetFileNames: 'assets/[name]-[hash].[ext]',
            },
        },
    },
    
    esbuild: {
        drop: ['console', 'debugger'],
    },
})
```

**Install compression plugin:**
```bash
npm install --save-dev vite-plugin-compression
```

#### Fix 7.4: Add Route Prefetching
**File:** `frontend/src/App.tsx`

```tsx
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

// Prefetch critical routes
const prefetchRoutes = [
    () => import('./features/products/ProductDetailPage'),
    () => import('./features/cart/CartPage'),
    () => import('./features/checkout/CheckoutPage'),
];

function App() {
    const location = useLocation();
    
    useEffect(() => {
        // Prefetch on idle
        if ('requestIdleCallback' in window) {
            requestIdleCallback(() => {
                prefetchRoutes.forEach(route => route());
            });
        } else {
            // Fallback for browsers without requestIdleCallback
            setTimeout(() => {
                prefetchRoutes.forEach(route => route());
            }, 2000);
        }
    }, []);
    
    // ... rest of App
}
```

---

## TASK GROUP 8 — SYSTEM HARDENING CHECKS

### 🔧 REQUIRED FIXES:

#### Fix 8.1: Extract Business Logic from Controllers
**Current violations:** Found business logic in controllers

**Example violation:** `app/Http/Controllers/Api/CartController.php`

```php
// ❌ WRONG: Business logic in controller
public function addItem(\App\Http\Requests\CartItemRequest $request): JsonResponse
{
    $validated = $request->validated();
    $cart = $this->getOrCreateCart($request);
    
    try {
        $this->cartService->addItem(
            $cart,
            $validated['product_id'],
            $validated['quantity'] ?? 1,
            $validated['variant_id']
        );

        $cart->load(['items.product.images', 'items.variant', 'coupon']);

        return $this->success(new CartResource($cart), 'Item added to cart');
    } catch (\Exception $e) {
        return $this->error($e->getMessage(), ApiErrorCode::CART_EMPTY->value, 400);
    }
}

// ✅ CORRECT: Move cart loading to service
public function addItem(\App\Http\Requests\CartItemRequest $request): JsonResponse
{
    $validated = $request->validated();
    $cart = $this->getOrCreateCart($request);
    
    try {
        $updatedCart = $this->cartService->addItemWithRelations(
            $cart,
            $validated['product_id'],
            $validated['quantity'] ?? 1,
            $validated['variant_id']
        );

        return $this->success(new CartResource($updatedCart), 'Item added to cart');
    } catch (\Exception $e) {
        return $this->error($e->getMessage(), ApiErrorCode::CART_EMPTY->value, 400);
    }
}
```

**Update CartService:**
```php
public function addItemWithRelations(Cart $cart, int $productId, int $quantity, ?int $variantId): Cart
{
    $this->addItem($cart, $productId, $quantity, $variantId);
    return $cart->load(['items.product.images', 'items.variant', 'coupon']);
}
```

#### Fix 8.2: Add Comprehensive Logging
**File:** `app/Services/PaymentService.php`

```php
// Add structured logging throughout
Log::info('Payment processing started', [
    'order_id' => $order->id,
    'order_number' => $order->order_number,
    'amount' => $order->total,
    'currency' => $order->currency,
    'payment_method' => $method,
    'user_id' => $order->user_id,
    'ip_address' => request()->ip(),
]);

// On success
Log::info('Payment verified successfully', [
    'order_id' => $order->id,
    'transaction_id' => $transactionId,
    'verification_time_ms' => microtime(true) - $startTime,
]);

// On failure
Log::error('Payment verification failed', [
    'order_id' => $order->id,
    'reason' => $reason,
    'details' => $details,
    'stack_trace' => debug_backtrace(DEBUG_BACKTRACE_IGNORE_ARGS),
]);
```

#### Fix 8.3: Add Safe Failure Defaults
**File:** `app/Domain/Pricing/PricingEngine.php`

```php
public function calculateCartTotal(\App\Models\Cart $cart): array
{
    try {
        // Existing calculation logic
        $result = $this->performCalculation($cart);
        
        // Validation
        if ($result['final_amount'] < 0) {
            throw new \RuntimeException('Negative total calculated');
        }
        
        if ($result['final_amount'] > config('pricing.maximum_order_amount')) {
            throw new \RuntimeException('Order exceeds maximum amount');
        }
        
        return $result;
        
    } catch (\Exception $e) {
        Log::critical('Pricing calculation failed', [
            'cart_id' => $cart->id,
            'error' => $e->getMessage(),
            'trace' => $e->getTraceAsString(),
        ]);
        
        // ✅ FAIL SAFELY: Return conservative estimate
        return [
            'subtotal' => $cart->items->sum(fn($item) => 
                ($item->variant->price * $item->quantity)
            ),
            'total_discount' => 0, // Don't apply discount on error
            'total_tax' => (int) ceil($cart->subtotal * 0.10), // Conservative 10% tax
            'tax_breakdown' => [],
            'shipping_cost' => $cart->shipping_cost ?? 0,
            'final_amount' => $cart->subtotal + (int) ceil($cart->subtotal * 0.10),
            'currency' => config('app.currency', 'USD'),
            'error' => 'Calculation error - using safe estimate',
        ];
    }
}
```

---

## FINAL ACCEPTANCE CHECKLIST

Before marking as production-ready, ALL must be ✅:

### Payment Safety
- [ ] Payment callback re-calculates price using PricingEngine
- [ ] Triple verification: DB vs Snapshot vs Recalculated
- [ ] Fraud detection logs all mismatches
- [ ] All payment gateways use integers (no float)
- [ ] COD payments require manual verification

### Pricing Snapshot
- [ ] Snapshot includes calculation_version
- [ ] Snapshot includes complete tax breakdown
- [ ] Snapshot includes per-item breakdown
- [ ] Snapshot includes tax_jurisdiction and tax_rate_id
- [ ] Snapshot locked immediately after creation
- [ ] Snapshot cannot be modified after lock
- [ ] Old orders remain unchanged when config changes

### Tax Compliance
- [ ] Historical tax rates cannot be modified
- [ ] Tax application logged per order (OrderTaxApplication)
- [ ] Tax rate, jurisdiction, and type stored
- [ ] getRateOnDate() used for historical queries
- [ ] Tax breakdown includes inclusive/exclusive flag

### Discount Safety
- [ ] CouponUsage record created on payment success
- [ ] Coupon.used_count incremented atomically
- [ ] Per-user limits enforced with row locks
- [ ] Global limits enforced with row locks
- [ ] Concurrent application prevented

### Money Handling
- [ ] NO float usage anywhere in payment flow
- [ ] All amounts stored as integers (minor units)
- [ ] Rounding strategy defined in config
- [ ] Rounding applied once (centrally)
- [ ] Minimum/maximum order amounts enforced

### SEO Infrastructure
- [ ] Static meta tags in index.html
- [ ] SEO component works client-side
- [ ] Product structured data (schema.org)
- [ ] Canonical URLs set
- [ ] OpenGraph tags complete
- [ ] Twitter Card tags complete
- [ ] Backend route for crawlers (optional SSR)

### Frontend Performance
- [ ] Skeleton loaders implemented
- [ ] Code splitting by route
- [ ] Critical routes prefetched
- [ ] Gzip/Brotli compression enabled
- [ ] First contentful paint < 1.5s
- [ ] Lazy loading for non-critical components

### System Hardening
- [ ] Controllers contain NO business logic
- [ ] PricingEngine reused everywhere
- [ ] Structured logging in all critical paths
- [ ] Safe failure defaults implemented
- [ ] All exceptions logged with context
- [ ] Admin alerts configured for fraud

---

## IMPLEMENTATION ORDER (CRITICAL PATH)

### Phase 1: Payment Safety (Days 1-2) - BLOCKING
1. Fix payment verification (Task 1.1)
2. Remove float usage (Task 1.2, 1.3)
3. Add COD verification (Task 1.4)
4. Test with sandbox payments

### Phase 2: Data Integrity (Days 3-4) - BLOCKING
1. Enhance price snapshot (Task 2.1, 2.2, 2.3)
2. Add tax application logging (Task 3.1, 3.2, 3.3)
3. Fix discount race conditions (Task 4.1, 4.2)
4. Test concurrent scenarios

### Phase 3: Rounding & Money (Day 5) - BLOCKING
1. Remove all float usage (Task 5.1, 5.2, 5.3)
2. Define rounding strategy (Task 5.4)
3. Test edge cases (0.01, 0.99, etc.)

### Phase 4: Frontend (Days 6-7) - HIGH PRIORITY
1. Add SEO infrastructure (Task 6.1, 6.2, 6.3)
2. Add skeleton loaders (Task 7.1, 7.2)
3. Enable compression (Task 7.3)
4. Add prefetching (Task 7.4)

### Phase 5: Hardening (Day 8) - MEDIUM PRIORITY
1. Extract controller logic (Task 8.1)
2. Add comprehensive logging (Task 8.2)
3. Implement safe failures (Task 8.3)

---

## TESTING REQUIREMENTS

### Payment Verification Tests
```php
// tests/Feature/PaymentVerificationTest.php

public function test_payment_rejected_when_price_tampered()
{
    $order = $this->createOrderWithSnapshot([
        'total' => 10000, // $100
        'snapshot_total' => 10000,
    ]);
    
    // Tamper with order total
    $order->update(['total' => 5000]); // Changed to $50
    
    $response = $this->postJson('/api/webhooks/stripe', [
        'type' => 'payment_intent.succeeded',
        'data' => ['object' => ['id' => 'pi_test', 'amount' => 10000]],
    ]);
    
    $order->refresh();
    $this->assertEquals(OrderState::PAYMENT_FAILED, $order->status);
    $this->assertDatabaseHas('fraud_checks', [
        'order_id' => $order->id,
        'result' => 'block',
    ]);
}

public function test_payment_rejected_when_recalculated_price_differs()
{
    // Snapshot shows $100, but current prices would calculate to $120
    $order = $this->createOrderWithSnapshot(['snapshot_total' => 10000]);
    
    // Change product price after snapshot
    $order->items[0]->variant->update(['price' => 12000]);
    
    $response = $this->handlePaymentWebhook($order);
    
    $order->refresh();
    $this->assertEquals(OrderState::PAYMENT_FAILED, $order->status);
}
```

### Concurrent Coupon Tests
```php
public function test_coupon_limit_enforced_with_concurrent_requests()
{
    $coupon = Coupon::factory()->create(['usage_limit' => 1]);
    
    // Simulate 10 concurrent requests
    $responses = [];
    for ($i = 0; $i < 10; $i++) {
        $responses[] = $this->postJson('/api/cart/apply-coupon', [
            'code' => $coupon->code
        ]);
    }
    
    // Only 1 should succeed
    $successful = collect($responses)->filter(fn($r) => $r->status() === 200)->count();
    $this->assertEquals(1, $successful);
}
```

---

## SUCCESS CRITERIA

**System is production-ready when:**

1. ✅ Payment can ONLY succeed if price verification passes
2. ✅ Historical orders NEVER change (immutability proven)
3. ✅ Tax compliance audit can be performed for any date
4. ✅ Concurrent coupon usage cannot exceed limits
5. ✅ NO float usage exists in payment flow
6. ✅ SEO works without JavaScript (proven with crawler test)
7. ✅ Page loads show content within 1 second
8. ✅ All critical flows have comprehensive logging

**Deployment blocked if ANY criteria fails.**

---

## FILES TO CREATE/MODIFY SUMMARY

### New Files (12)
1. `config/pricing.php` - Pricing configuration
2. `database/migrations/..._enhance_price_snapshots.php` - Snapshot enhancement
3. `database/migrations/..._create_order_tax_applications_table.php` - Tax logging
4. `app/Models/OrderTaxApplication.php` - Tax application model
5. `frontend/src/components/ui/Skeleton.tsx` - Skeleton loader
6. `resources/views/seo/product.blade.php` - SEO template
7. `tests/Feature/PaymentVerificationTest.php` - Payment tests
8. `tests/Feature/ConcurrentCouponTest.php` - Coupon tests

### Files to Modify (18)
1. `app/Services/PaymentService.php` - Payment verification logic
2. `app/Services/Payment/StripePaymentGateway.php` - Remove float
3. `app/Services/Payment/RazorpayPaymentGateway.php` - Remove float
4. `app/Services/Payment/CodPaymentGateway.php` - Remove float + verification
5. `app/Contracts/PaymentGatewayInterface.php` - Update signatures
6. `app/Services/FraudDetectionService.php` - Remove float
7. `app/Services/Checkout/CheckoutSessionManager.php` - Enhanced snapshot
8. `app/Models/PriceSnapshot.php` - Immutability enforcement
9. `app/Models/TaxRate.php` - Prevent historical changes
10. `app/Domain/Pricing/DiscountEngine.php` - Atomic coupon usage
11. `app/Domain/Pricing/PricingEngine.php` - Safe failures
12. `Core/Order/Actions/CreateOrderAction.php` - Tax logging
13. `frontend/index.html` - Static SEO
14. `frontend/vite.config.ts` - Compression
15. `frontend/src/features/products/ProductDetailPage.tsx` - Structured data
16. `frontend/src/features/products/ProductsPage.tsx` - Skeleton loader
17. `frontend/src/App.tsx` - Route prefetching
18. `routes/web.php` - SEO crawler route

### Files to Delete (1)
1. `app/Services/Cart/TaxCalculationService.php` - Uses float, not needed

---

## END OF PROMPT

**This prompt contains EVERYTHING needed to make the system production-ready.**

Copy this entire prompt to Claude/GPT and ask it to implement the fixes in order.
Each task group builds on the previous one - DO NOT skip or reorder.

**Estimated Implementation Time:** 6-8 days with focused development
**Testing Time:** 2-3 days
**Total to Production:** 10-12 days