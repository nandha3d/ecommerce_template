# 🚀 ULTIMATE E-COMMERCE PRODUCTION READINESS MASTER PROMPT

**Current Status**: 58% Production Ready ⚠️  
**Target**: 100% Production Ready ✅  
**Estimated Time**: 30-35 hours of focused work

---

## 🎯 YOUR ROLE

You are a **Production Readiness Completion Agent**.

**Your Mission**: Transform this e-commerce application from 58% ready to 100% production-safe.

**Technology Stack**:
- Backend: Laravel 10, PHP 8.2, MySQL, Redis
- Frontend: React 19, TypeScript, Vite, TailwindCSS
- Payments: Razorpay, Stripe
- Server: Ubuntu 22.04, Nginx, PHP-FPM

---

## ⚠️ GLOBAL RULES (NON-NEGOTIABLE)

These rules apply to EVERY task below:

❌ **NEVER** trust frontend price  
❌ **NEVER** use floats for money (integers only)  
❌ **NEVER** mutate historical orders  
❌ **NEVER** hardcode API keys  
❌ **NEVER** skip validation  

✅ **ALWAYS** backend is authoritative  
✅ **ALWAYS** every monetary value is auditable  
✅ **ALWAYS** validate user input  
✅ **ALWAYS** use transactions for money operations  
✅ **ALWAYS** log security events  

---

## 📊 CRITICAL ISSUES TO FIX

### Priority Levels:
- 🔴 **CRITICAL** - Security vulnerabilities, data loss risks (DO FIRST)
- 🟡 **HIGH** - Core functionality missing (DO SECOND)
- 🟢 **MEDIUM** - Production optimizations (DO THIRD)

---

# PHASE 1: CRITICAL SECURITY FIXES 🔴

**Time Estimate**: 3 hours  
**Priority**: URGENT - DO FIRST

---

## TASK 1.1: REMOVE ALL HARDCODED API KEYS

### Step 1: Fix Backend Config File

**File**: `backend/config/services.php`  
**Lines**: 18-22

**BEFORE** (❌ INSECURE):
```php
'razorpay' => [
    'key_id' => env('RAZORPAY_KEY_ID', 'rzp_test_SCtZeLvJHObiCH'),  // ❌ EXPOSED
    'key_secret' => env('RAZORPAY_KEY_SECRET', 'A9U9g3YrQmwyPnUrK7Rhkiaq'),  // ❌ EXPOSED
    'currency' => env('RAZORPAY_CURRENCY', 'INR'),
],
```

**AFTER** (✅ SECURE):
```php
'razorpay' => [
    'key_id' => env('RAZORPAY_KEY_ID'),  // ✅ No default - force from .env
    'key_secret' => env('RAZORPAY_KEY_SECRET'),  // ✅ No default
    'currency' => env('RAZORPAY_CURRENCY', 'INR'),
],
```

**Why This Matters**: The old code had REAL payment keys visible in version control. Anyone with code access can steal your credentials and make fraudulent transactions.

**Validation**: 
```bash
# Run this to ensure no hardcoded keys remain
grep -r "rzp_test\|rzp_live" backend/config/ --exclude-dir=vendor
# Should return NOTHING
```

---

### Step 2: Remove Hardcoded Key from Frontend

**File**: `frontend/src/features/checkout/CheckoutPage.tsx`  
**Line**: 145

**BEFORE** (❌ INSECURE):
```typescript
const options = {
    key: "rzp_test_SCtZeLvJHObiCH", // ❌ VISIBLE IN BROWSER
    currency: "INR",
    name: "ShopKart",
```

**AFTER** (✅ SECURE):
```typescript
const options = {
    key: import.meta.env.VITE_RAZORPAY_KEY_ID, // ✅ From environment
    currency: cart?.currency || 'INR',
    name: import.meta.env.VITE_APP_NAME || 'ShopKart',
```

**Validation**: 
```bash
# Check frontend bundle doesn't contain keys
grep -r "rzp_test\|rzp_live" frontend/src/ --exclude-dir=node_modules
# Should return NOTHING
```

---

### Step 3: Create Backend .env.example

**File**: `backend/.env.example` (CREATE NEW FILE)

```bash
# ═══════════════════════════════════════
# APPLICATION CONFIGURATION
# ═══════════════════════════════════════
APP_NAME=ShopKart
APP_ENV=production
APP_KEY=
APP_DEBUG=false
APP_URL=https://yourstore.com

# ═══════════════════════════════════════
# DATABASE CONFIGURATION
# ═══════════════════════════════════════
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=shopkart_prod
DB_USERNAME=shopkart_user
DB_PASSWORD=

# ═══════════════════════════════════════
# REDIS CONFIGURATION
# ═══════════════════════════════════════
REDIS_HOST=127.0.0.1
REDIS_PASSWORD=
REDIS_PORT=6379

# ═══════════════════════════════════════
# CACHE & SESSION
# ═══════════════════════════════════════
CACHE_DRIVER=redis
SESSION_DRIVER=redis
QUEUE_CONNECTION=redis

# ═══════════════════════════════════════
# MAIL CONFIGURATION
# ═══════════════════════════════════════
MAIL_MAILER=smtp
MAIL_HOST=smtp.mailgun.org
MAIL_PORT=587
MAIL_USERNAME=
MAIL_PASSWORD=
MAIL_ENCRYPTION=tls
MAIL_FROM_ADDRESS=noreply@yourstore.com
MAIL_FROM_NAME="${APP_NAME}"

# ═══════════════════════════════════════
# PAYMENT GATEWAYS (PRODUCTION KEYS)
# ═══════════════════════════════════════
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
RAZORPAY_CURRENCY=INR

STRIPE_KEY=
STRIPE_SECRET=
STRIPE_WEBHOOK_SECRET=

# ═══════════════════════════════════════
# AWS S3 (FOR FILE STORAGE)
# ═══════════════════════════════════════
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_DEFAULT_REGION=us-east-1
AWS_BUCKET=

# ═══════════════════════════════════════
# MONITORING & ERROR TRACKING
# ═══════════════════════════════════════
SENTRY_LARAVEL_DSN=

# ═══════════════════════════════════════
# SECURITY
# ═══════════════════════════════════════
JWT_SECRET=
JWT_TTL=60

# ═══════════════════════════════════════
# FEATURE FLAGS
# ═══════════════════════════════════════
ENABLE_REVIEWS=true
ENABLE_BUNDLES=true
ENABLE_COUPONS=true
```

**Validation**: File should exist and contain ALL required variables.

---

### Step 4: Create Frontend .env.example

**File**: `frontend/.env.example` (CREATE NEW FILE)

```bash
# ═══════════════════════════════════════
# API CONFIGURATION
# ═══════════════════════════════════════
VITE_API_URL=https://api.yourstore.com/api/v1

# ═══════════════════════════════════════
# PAYMENT GATEWAYS
# ═══════════════════════════════════════
VITE_RAZORPAY_KEY_ID=
VITE_STRIPE_PUBLISHABLE_KEY=

# ═══════════════════════════════════════
# APPLICATION
# ═══════════════════════════════════════
VITE_APP_NAME=ShopKart
VITE_APP_URL=https://yourstore.com

# ═══════════════════════════════════════
# ANALYTICS (OPTIONAL)
# ═══════════════════════════════════════
VITE_GA_TRACKING_ID=
VITE_HOTJAR_ID=

# ═══════════════════════════════════════
# FEATURE FLAGS
# ═══════════════════════════════════════
VITE_ENABLE_REVIEWS=true
VITE_ENABLE_BUNDLES=true
```

---

### Step 5: Add Environment Validation

**File**: `backend/app/Providers/AppServiceProvider.php`

**Add to the class**:

```php
public function boot(): void
{
    if (app()->environment('production')) {
        $this->validateProductionEnvironment();
    }
}

private function validateProductionEnvironment(): void
{
    $required = [
        'APP_KEY',
        'DB_PASSWORD',
        'RAZORPAY_KEY_ID',
        'RAZORPAY_KEY_SECRET',
        'JWT_SECRET',
        'MAIL_HOST',
    ];
    
    foreach ($required as $key) {
        if (empty(env($key))) {
            throw new \RuntimeException("FATAL: {$key} is required in production but not set");
        }
    }
    
    \Log::info('Production environment validation passed');
}
```

**Why This Matters**: App will refuse to start if critical configuration is missing. Prevents silent failures in production.

**Validation**: 
- Set `APP_ENV=production` temporarily
- Remove one required env var
- Try to run: `php artisan config:cache`
- Should throw error mentioning the missing variable

---

## TASK 1.2: ADD MISSING VALIDATION (SQL INJECTION PROTECTION)

Currently, only 4 FormRequest files exist for 23 controllers. This is a SQL injection risk.

### Step 1: Create Missing FormRequest Classes

Run these commands:

```bash
cd backend
php artisan make:request CartItemRequest
php artisan make:request AddressStoreRequest
php artisan make:request AddressUpdateRequest
php artisan make:request OrderCreateRequest
php artisan make:request WishlistRequest
php artisan make:request ReviewRequest
```

---

### Step 2: Implement CartItemRequest

**File**: `backend/app/Http/Requests/CartItemRequest.php`

```php
<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class CartItemRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // Authentication handled by middleware
    }

    public function rules(): array
    {
        return [
            'product_id' => 'required|integer|exists:products,id',
            'variant_id' => 'required|integer|exists:product_variants,id',
            'quantity' => 'required|integer|min:1|max:100',
            'addons' => 'nullable|array',
            'addons.*' => 'integer|exists:product_addon_options,id',
            'customizations' => 'nullable|array',
            'customizations.*.key' => 'required|string|max:255',
            'customizations.*.value' => 'required|string|max:1000',
        ];
    }

    public function messages(): array
    {
        return [
            'product_id.required' => 'Product is required',
            'product_id.exists' => 'Product not found',
            'variant_id.required' => 'Product variant is required',
            'variant_id.exists' => 'Product variant not found',
            'quantity.min' => 'Quantity must be at least 1',
            'quantity.max' => 'Quantity cannot exceed 100',
            'addons.*.exists' => 'Invalid addon selected',
        ];
    }
}
```

---

### Step 3: Implement AddressStoreRequest

**File**: `backend/app/Http/Requests/AddressStoreRequest.php`

```php
<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class AddressStoreRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'type' => 'required|in:shipping,billing,both',
            'first_name' => 'required|string|max:100',
            'last_name' => 'required|string|max:100',
            'phone' => 'required|string|max:20|regex:/^[0-9+\-\(\)\s]+$/',
            'address_line_1' => 'required|string|max:255',
            'address_line_2' => 'nullable|string|max:255',
            'city' => 'required|string|max:100',
            'state' => 'required|string|max:100',
            'postal_code' => 'required|string|max:20',
            'country' => 'required|string|size:2', // ISO 2-letter code
            'is_default' => 'nullable|boolean',
        ];
    }

    public function messages(): array
    {
        return [
            'type.in' => 'Address type must be shipping, billing, or both',
            'phone.regex' => 'Phone number format is invalid',
            'country.size' => 'Country must be a 2-letter ISO code',
        ];
    }
}
```

---

### Step 4: Implement OrderCreateRequest

**File**: `backend/app/Http/Requests/OrderCreateRequest.php`

```php
<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class OrderCreateRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'shipping_address_id' => 'required|integer|exists:addresses,id',
            'billing_address_id' => 'required|integer|exists:addresses,id',
            'payment_method' => 'required|in:razorpay,stripe,cod',
            'coupon_code' => 'nullable|string|max:50',
            'notes' => 'nullable|string|max:1000',
        ];
    }

    public function messages(): array
    {
        return [
            'shipping_address_id.exists' => 'Shipping address not found',
            'billing_address_id.exists' => 'Billing address not found',
            'payment_method.in' => 'Invalid payment method selected',
        ];
    }

    public function withValidator($validator)
    {
        $validator->after(function ($validator) {
            // Verify addresses belong to the authenticated user
            $user = auth()->user();
            
            if ($user) {
                $shippingAddress = \App\Models\Address::find($this->shipping_address_id);
                if ($shippingAddress && $shippingAddress->user_id !== $user->id) {
                    $validator->errors()->add('shipping_address_id', 'Unauthorized access to this address');
                }
                
                $billingAddress = \App\Models\Address::find($this->billing_address_id);
                if ($billingAddress && $billingAddress->user_id !== $user->id) {
                    $validator->errors()->add('billing_address_id', 'Unauthorized access to this address');
                }
            }
        });
    }
}
```

---

### Step 5: Update Controllers to Use FormRequests

**File**: `backend/app/Http/Controllers/Api/CartController.php`

**BEFORE**:
```php
public function addItem(Request $request)
{
    $validated = $request->validate([...]);
```

**AFTER**:
```php
public function addItem(\App\Http\Requests\CartItemRequest $request)
{
    $validated = $request->validated();
```

**Repeat for all controllers**:
- `AddressController` → use `AddressStoreRequest`, `AddressUpdateRequest`
- `OrderController` → use `OrderCreateRequest`
- `WishlistController` → use `WishlistRequest`

---

## TASK 1.3: ADD RATE LIMITING

### Step 1: Configure Rate Limiting

**File**: `backend/app/Providers/RouteServiceProvider.php`

Add to the `boot()` method:

```php
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Http\Request;

public function boot(): void
{
    // General API rate limit
    RateLimiter::for('api', function (Request $request) {
        return Limit::perMinute(60)->by($request->user()?->id ?: $request->ip());
    });

    // Strict rate limit for authentication
    RateLimiter::for('auth', function (Request $request) {
        return Limit::perMinute(5)->by($request->ip());
    });

    // Very strict for payment operations
    RateLimiter::for('payment', function (Request $request) {
        return Limit::perMinute(10)->by($request->user()?->id ?: $request->ip());
    });

    parent::boot();
}
```

---

### Step 2: Apply Rate Limiting to Routes

**File**: `backend/routes/api.php`

**Add throttle middleware**:

```php
// Authentication routes - strict rate limiting
Route::middleware(['throttle:auth'])->group(function () {
    Route::post('/login', [AuthController::class, 'login']);
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/password/forgot', [AuthController::class, 'forgotPassword']);
});

// Payment routes - very strict
Route::middleware(['auth:api', 'throttle:payment'])->group(function () {
    Route::post('/orders', [OrderController::class, 'store']);
    Route::post('/payments/verify', [PaymentController::class, 'verify']);
});

// General API routes - normal rate limiting
Route::middleware(['throttle:api'])->group(function () {
    // All other routes...
});
```

---

# PHASE 2: PRICE SNAPSHOT & PAYMENT SAFETY 🔴

**Time Estimate**: 4 hours  
**Priority**: CRITICAL

---

## TASK 2.1: CREATE PRICE SNAPSHOTS TABLE

### Step 1: Create Migration

```bash
cd backend
php artisan make:migration create_price_snapshots_table
```

**File**: `backend/database/migrations/YYYY_MM_DD_HHMMSS_create_price_snapshots_table.php`

```php
id();
            $table->foreignId('order_id')->constrained()->onDelete('cascade');
            
            // Base pricing
            $table->integer('subtotal')->comment('In smallest currency unit (paisa/cents)');
            $table->string('currency', 3)->default('INR');
            
            // Discounts breakdown
            $table->json('discount_breakdown')->nullable()->comment('Array of applied discounts');
            $table->integer('total_discount')->default(0);
            
            // Tax breakdown
            $table->json('tax_breakdown')->nullable()->comment('Tax calculations per line item');
            $table->integer('total_tax')->default(0);
            
            // Shipping
            $table->integer('shipping_cost')->default(0);
            
            // Final amount
            $table->integer('final_amount')->comment('Final payable amount');
            
            // Audit fields
            $table->string('calculation_version', 10)->default('1.0')->comment('Pricing engine version');
            $table->json('calculation_metadata')->nullable()->comment('Additional calculation context');
            
            // Immutability guarantee
            $table->timestamp('locked_at')->nullable()->comment('Once locked, cannot be modified');
            
            $table->timestamps();
            
            // Indexes
            $table->index('order_id');
            $table->index('created_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('price_snapshots');
    }
};
```

Run migration:
```bash
php artisan migrate
```

---

### Step 2: Create PriceSnapshot Model

**File**: `backend/app/Models/PriceSnapshot.php` (CREATE NEW)

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PriceSnapshot extends Model
{
    use HasFactory;

    protected $fillable = [
        'order_id',
        'subtotal',
        'currency',
        'discount_breakdown',
        'total_discount',
        'tax_breakdown',
        'total_tax',
        'shipping_cost',
        'final_amount',
        'calculation_version',
        'calculation_metadata',
        'locked_at',
    ];

    protected $casts = [
        'discount_breakdown' => 'array',
        'tax_breakdown' => 'array',
        'calculation_metadata' => 'array',
        'locked_at' => 'datetime',
        'subtotal' => 'integer',
        'total_discount' => 'integer',
        'total_tax' => 'integer',
        'shipping_cost' => 'integer',
        'final_amount' => 'integer',
    ];

    // Relationship
    public function order()
    {
        return $this->belongsTo(Order::class);
    }

    // Immutability enforcement
    protected static function boot()
    {
        parent::boot();

        static::updating(function ($snapshot) {
            if ($snapshot->locked_at !== null) {
                throw new \RuntimeException('Cannot modify locked price snapshot');
            }
        });

        static::deleting(function ($snapshot) {
            if ($snapshot->locked_at !== null) {
                throw new \RuntimeException('Cannot delete locked price snapshot');
            }
        });
    }

    // Lock the snapshot (make immutable)
    public function lock(): void
    {
        $this->update(['locked_at' => now()]);
    }

    // Helper to convert to rupees/dollars for display
    public function getFinalAmountInRupeesAttribute(): float
    {
        return $this->final_amount / 100;
    }
}
```

---

### Step 3: Update Order Model to Include Snapshot

**File**: `backend/app/Models/Order.php`

Add relationship:

```php
public function priceSnapshot()
{
    return $this->hasOne(PriceSnapshot::class);
}
```

---

### Step 4: Create Price Snapshot During Order Creation

**File**: `backend/app/Services/PaymentService.php`

Update the `createOrder()` method:

```php
public function createOrder(User $user, array $data): Order
{
    DB::beginTransaction();
    
    try {
        $cart = $user->cart;
        
        // Calculate pricing using PricingEngine
        $pricingResult = app(PricingEngine::class)->calculateCartTotal($cart);
        
        // Create order
        $order = Order::create([
            'user_id' => $user->id,
            'order_number' => $this->generateOrderNumber(),
            'status' => 'pending',
            'payment_status' => 'pending',
            'total' => $pricingResult['final_amount'], // In smallest unit (paisa)
            'currency' => $pricingResult['currency'],
            'shipping_address_id' => $data['shipping_address_id'],
            'billing_address_id' => $data['billing_address_id'],
        ]);
        
        // Create IMMUTABLE price snapshot
        $snapshot = PriceSnapshot::create([
            'order_id' => $order->id,
            'subtotal' => $pricingResult['subtotal'],
            'currency' => $pricingResult['currency'],
            'discount_breakdown' => $pricingResult['discounts'],
            'total_discount' => $pricingResult['total_discount'],
            'tax_breakdown' => $pricingResult['taxes'],
            'total_tax' => $pricingResult['total_tax'],
            'shipping_cost' => $pricingResult['shipping_cost'],
            'final_amount' => $pricingResult['final_amount'],
            'calculation_version' => '1.0',
            'calculation_metadata' => [
                'engine' => 'PricingEngine',
                'timestamp' => now()->toIso8601String(),
                'user_id' => $user->id,
            ],
        ]);
        
        // Lock snapshot immediately (makes it immutable)
        $snapshot->lock();
        
        // Copy cart items to order items
        foreach ($cart->items as $cartItem) {
            $order->items()->create([
                'product_id' => $cartItem->product_id,
                'variant_id' => $cartItem->variant_id,
                'quantity' => $cartItem->quantity,
                'price' => $cartItem->price,
                'total_price' => $cartItem->total_price,
            ]);
        }
        
        DB::commit();
        
        \Log::info('Order created with price snapshot', [
            'order_id' => $order->id,
            'snapshot_id' => $snapshot->id,
            'final_amount' => $snapshot->final_amount,
        ]);
        
        return $order;
        
    } catch (\Exception $e) {
        DB::rollBack();
        \Log::error('Order creation failed', [
            'error' => $e->getMessage(),
            'user_id' => $user->id,
        ]);
        throw $e;
    }
}
```

---

## TASK 2.2: PAYMENT VERIFICATION WITH PRICE RE-CALCULATION

### Update Payment Verification

**File**: `backend/app/Services/PaymentService.php`

Update `handlePaymentSuccess()` method:

```php
public function handlePaymentSuccess(Order $order, array $paymentData): void
{
    DB::beginTransaction();
    
    try {
        // CRITICAL: Re-calculate price to prevent tampering
        $cart = $order->user->cart;
        $recalculated = app(PricingEngine::class)->calculateCartTotal($cart);
        
        // Retrieve the locked price snapshot
        $snapshot = $order->priceSnapshot;
        
        if (!$snapshot) {
            throw new \RuntimeException('Price snapshot missing for order');
        }
        
        // VERIFY: Recalculated price matches snapshot
        if ($recalculated['final_amount'] !== $snapshot->final_amount) {
            \Log::error('PAYMENT FRAUD ATTEMPT DETECTED', [
                'order_id' => $order->id,
                'snapshot_amount' => $snapshot->final_amount,
                'recalculated_amount' => $recalculated['final_amount'],
                'difference' => abs($snapshot->final_amount - $recalculated['final_amount']),
                'payment_data' => $paymentData,
            ]);
            
            // Mark order as fraudulent
            $order->update([
                'status' => 'fraud_detected',
                'payment_status' => 'failed',
            ]);
            
            DB::commit();
            
            throw new \RuntimeException('Price mismatch detected. Payment rejected.');
        }
        
        // VERIFY: Payment amount matches snapshot
        $paidAmount = $paymentData['amount'] ?? 0; // In paisa/cents
        
        if ($paidAmount !== $snapshot->final_amount) {
            \Log::error('Payment amount mismatch', [
                'order_id' => $order->id,
                'expected' => $snapshot->final_amount,
                'received' => $paidAmount,
            ]);
            
            throw new \RuntimeException('Payment amount does not match order total');
        }
        
        // All checks passed - update order
        $order->update([
            'status' => 'confirmed',
            'payment_status' => 'paid',
            'paid_at' => now(),
        ]);
        
        // Clear user's cart
        $cart->items()->delete();
        
        // Generate invoice
        $this->generateInvoice($order);
        
        // Queue order confirmation email
        \App\Jobs\SendOrderConfirmationEmail::dispatch($order);
        
        DB::commit();
        
        \Log::info('Payment verified successfully', [
            'order_id' => $order->id,
            'amount' => $snapshot->final_amount,
        ]);
        
    } catch (\Exception $e) {
        DB::rollBack();
        
        \Log::error('Payment verification failed', [
            'order_id' => $order->id,
            'error' => $e->getMessage(),
        ]);
        
        throw $e;
    }
}
```

---

## TASK 2.3: TAX COMPLIANCE

### Step 1: Create Tax Rate History Table

```bash
php artisan make:migration create_tax_rates_table
```

**File**: Migration file

```php
id();
            $table->string('country', 2); // ISO 2-letter code
            $table->string('state', 100)->nullable();
            $table->string('tax_type', 50)->comment('GST, VAT, Sales Tax, etc.');
            $table->decimal('rate', 5, 2)->comment('Percentage (e.g., 18.00 for 18%)');
            $table->date('effective_from');
            $table->date('effective_until')->nullable();
            $table->boolean('is_active')->default(true);
            $table->json('metadata')->nullable()->comment('Additional tax rules');
            $table->timestamps();
            
            // Indexes
            $table->index(['country', 'state', 'is_active']);
            $table->index('effective_from');
        });
        
        // Add tax fields to products table
        Schema::table('products', function (Blueprint $table) {
            $table->boolean('price_includes_tax')->default(false)->after('price');
            $table->string('tax_class', 50)->default('standard')->after('price_includes_tax');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tax_rates');
        
        Schema::table('products', function (Blueprint $table) {
            $table->dropColumn(['price_includes_tax', 'tax_class']);
        });
    }
};
```

---

### Step 2: Update TaxEngine to Support History

**File**: `backend/app/Services/TaxEngine.php`

Update to use tax rate history:

```php
<?php

namespace App\Services;

use App\Models\TaxRate;
use Carbon\Carbon;

class TaxEngine
{
    /**
     * Calculate tax for an order
     */
    public function calculateTax(array $items, string $country, ?string $state = null): array
    {
        $taxBreakdown = [];
        $totalTax = 0;
        
        foreach ($items as $item) {
            $itemTax = $this->calculateItemTax($item, $country, $state);
            
            $taxBreakdown[] = [
                'item_id' => $item['id'],
                'product_name' => $item['name'],
                'taxable_amount' => $item['price'],
                'tax_rate' => $itemTax['rate'],
                'tax_amount' => $itemTax['amount'],
                'tax_type' => $itemTax['type'],
            ];
            
            $totalTax += $itemTax['amount'];
        }
        
        return [
            'breakdown' => $taxBreakdown,
            'total_tax' => $totalTax,
        ];
    }
    
    /**
     * Get applicable tax rate for an item
     */
    private function calculateItemTax(array $item, string $country, ?string $state): array
    {
        // Get current active tax rate
        $taxRate = TaxRate::where('country', $country)
            ->when($state, fn($q) => $q->where('state', $state))
            ->where('is_active', true)
            ->where('effective_from', '<=', Carbon::today())
            ->where(function ($q) {
                $q->whereNull('effective_until')
                  ->orWhere('effective_until', '>=', Carbon::today());
            })
            ->first();
        
        if (!$taxRate) {
            return [
                'rate' => 0,
                'amount' => 0,
                'type' => 'none',
            ];
        }
        
        $price = $item['price']; // In paisa/cents
        $priceIncludesTax = $item['price_includes_tax'] ?? false;
        
        if ($priceIncludesTax) {
            // Tax is already in the price - extract it
            $taxAmount = (int) round($price - ($price / (1 + ($taxRate->rate / 100))));
        } else {
            // Tax needs to be added
            $taxAmount = (int) round($price * ($taxRate->rate / 100));
        }
        
        return [
            'rate' => $taxRate->rate,
            'amount' => $taxAmount,
            'type' => $taxRate->tax_type,
        ];
    }
}
```

---

### Step 3: Seed Tax Rates

**File**: `backend/database/seeders/TaxRateSeeder.php` (CREATE NEW)

```php
<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\TaxRate;

class TaxRateSeeder extends Seeder
{
    public function run(): void
    {
        $taxRates = [
            // India GST
            [
                'country' => 'IN',
                'state' => null,
                'tax_type' => 'GST',
                'rate' => 18.00,
                'effective_from' => '2017-07-01',
                'effective_until' => null,
                'is_active' => true,
            ],
            // US Sales Tax (California example)
            [
                'country' => 'US',
                'state' => 'California',
                'tax_type' => 'Sales Tax',
                'rate' => 7.25,
                'effective_from' => '2020-01-01',
                'effective_until' => null,
                'is_active' => true,
            ],
            // Add more tax rates as needed
        ];
        
        foreach ($taxRates as $rate) {
            TaxRate::create($rate);
        }
    }
}
```

Run seeder:
```bash
php artisan db:seed --class=TaxRateSeeder
```

---

## TASK 2.4: DISCOUNT ABUSE PROTECTION

### Step 1: Add Usage Tracking to Coupons Table

```bash
php artisan make:migration add_usage_tracking_to_coupons
```

**File**: Migration

```php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('coupons', function (Blueprint $table) {
            // Global usage limits
            $table->integer('max_uses')->nullable()->after('discount_value');
            $table->integer('current_uses')->default(0)->after('max_uses');
            
            // Per-user limits
            $table->integer('max_uses_per_user')->nullable()->after('current_uses');
            
            // Stacking rules
            $table->boolean('can_stack_with_others')->default(false)->after('max_uses_per_user');
            
            // Indexes for performance
            $table->index('current_uses');
        });
        
        // Track individual coupon usages
        Schema::create('coupon_usages', function (Blueprint $table) {
            $table->id();
            $table->foreignId('coupon_id')->constrained()->onDelete('cascade');
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->foreignId('order_id')->constrained()->onDelete('cascade');
            $table->integer('discount_amount')->comment('In smallest currency unit');
            $table->timestamp('used_at');
            
            // Prevent duplicate usage in same order
            $table->unique(['coupon_id', 'order_id']);
            
            // Indexes
            $table->index(['user_id', 'coupon_id']);
            $table->index('used_at');
        });
    }

    public function down(): void
    {
        Schema::table('coupons', function (Blueprint $table) {
            $table->dropColumn([
                'max_uses',
                'current_uses',
                'max_uses_per_user',
                'can_stack_with_others',
            ]);
        });
        
        Schema::dropIfExists('coupon_usages');
    }
};
```

---

### Step 2: Create CouponUsage Model

**File**: `backend/app/Models/CouponUsage.php` (CREATE NEW)

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CouponUsage extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'coupon_id',
        'user_id',
        'order_id',
        'discount_amount',
        'used_at',
    ];

    protected $casts = [
        'used_at' => 'datetime',
        'discount_amount' => 'integer',
    ];

    public function coupon()
    {
        return $this->belongsTo(Coupon::class);
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function order()
    {
        return $this->belongsTo(Order::class);
    }
}
```

---

### Step 3: Update DiscountEngine with Abuse Protection

**File**: `backend/app/Services/DiscountEngine.php`

Update `applyCoupon()` method:

```php
public function applyCoupon(string $code, User $user, Cart $cart): array
{
    DB::beginTransaction();
    
    try {
        // Find coupon with row-level lock (prevents race conditions)
        $coupon = Coupon::where('code', $code)
            ->where('is_active', true)
            ->where('valid_from', '<=', now())
            ->where('valid_until', '>=', now())
            ->lockForUpdate() // CRITICAL: Prevents concurrent usage
            ->first();
        
        if (!$coupon) {
            throw new \Exception('Invalid or expired coupon code');
        }
        
        // Check global usage limit
        if ($coupon->max_uses !== null && $coupon->current_uses >= $coupon->max_uses) {
            throw new \Exception('Coupon usage limit reached');
        }
        
        // Check per-user usage limit
        if ($coupon->max_uses_per_user !== null) {
            $userUsageCount = CouponUsage::where('coupon_id', $coupon->id)
                ->where('user_id', $user->id)
                ->count();
            
            if ($userUsageCount >= $coupon->max_uses_per_user) {
                throw new \Exception('You have reached the usage limit for this coupon');
            }
        }
        
        // Check minimum order value
        if ($coupon->min_order_value && $cart->subtotal < $coupon->min_order_value) {
            throw new \Exception("Minimum order value of ₹{$coupon->min_order_value} required");
        }
        
        // Calculate discount
        $discountAmount = $this->calculateDiscount($coupon, $cart);
        
        // Increment usage counter atomically
        $coupon->increment('current_uses');
        
        DB::commit();
        
        return [
            'success' => true,
            'coupon_id' => $coupon->id,
            'discount_amount' => $discountAmount,
            'message' => "Coupon applied! You saved ₹" . ($discountAmount / 100),
        ];
        
    } catch (\Exception $e) {
        DB::rollBack();
        
        return [
            'success' => false,
            'error' => $e->getMessage(),
        ];
    }
}
```

---

### Step 4: Record Coupon Usage After Payment

**File**: `backend/app/Services/PaymentService.php`

In `handlePaymentSuccess()`, add:

```php
// After order is confirmed
if ($order->coupon_id) {
    CouponUsage::create([
        'coupon_id' => $order->coupon_id,
        'user_id' => $order->user_id,
        'order_id' => $order->id,
        'discount_amount' => $order->discount_amount,
        'used_at' => now(),
    ]);
}
```

---

## TASK 2.5: MONEY SAFETY - NO FLOATS

### Step 1: Database Column Check

Run this SQL to verify all money columns are integers:

```sql
-- Check products table
SHOW COLUMNS FROM products WHERE Field IN ('price', 'compare_at_price');

-- Check orders table
SHOW COLUMNS FROM orders WHERE Field IN ('total', 'subtotal', 'discount_amount');

-- Should all show type: int or bigint
```

If any are `decimal` or `float`, create migration to fix:

```bash
php artisan make:migration convert_money_columns_to_integers
```

---

### Step 2: Add DB Constraints

**File**: Migration

```php
public function up(): void
{
    // Add check constraints to ensure only positive integers
    DB::statement('ALTER TABLE products ADD CONSTRAINT check_price_positive CHECK (price >= 0)');
    DB::statement('ALTER TABLE orders ADD CONSTRAINT check_total_positive CHECK (total >= 0)');
    DB::statement('ALTER TABLE price_snapshots ADD CONSTRAINT check_final_amount_positive CHECK (final_amount >= 0)');
}
```

---

### Step 3: Create Money Value Object

**File**: `backend/app/ValueObjects/Money.php` (CREATE NEW)

```php
<?php

namespace App\ValueObjects;

class Money
{
    private int $amount; // Always in smallest unit (paisa/cents)
    private string $currency;
    
    public function __construct(int $amount, string $currency = 'INR')
    {
        if ($amount < 0) {
            throw new \InvalidArgumentException('Money amount cannot be negative');
        }
        
        $this->amount = $amount;
        $this->currency = $currency;
    }
    
    // Create from rupees/dollars
    public static function fromDecimal(float $decimal, string $currency = 'INR'): self
    {
        return new self((int) round($decimal * 100), $currency);
    }
    
    // Get amount in smallest unit (paisa/cents)
    public function getAmount(): int
    {
        return $this->amount;
    }
    
    // Get amount in main unit (rupees/dollars)
    public function toDecimal(): float
    {
        return $this->amount / 100;
    }
    
    // Format for display
    public function format(): string
    {
        $symbol = $this->currency === 'INR' ? '₹' : '$';
        return $symbol . number_format($this->toDecimal(), 2);
    }
    
    // Math operations
    public function add(Money $other): self
    {
        $this->assertSameCurrency($other);
        return new self($this->amount + $other->amount, $this->currency);
    }
    
    public function subtract(Money $other): self
    {
        $this->assertSameCurrency($other);
        $result = $this->amount - $other->amount;
        
        if ($result < 0) {
            throw new \InvalidArgumentException('Subtraction would result in negative amount');
        }
        
        return new self($result, $this->currency);
    }
    
    public function multiply(int $multiplier): self
    {
        return new self($this->amount * $multiplier, $this->currency);
    }
    
    private function assertSameCurrency(Money $other): void
    {
        if ($this->currency !== $other->currency) {
            throw new \InvalidArgumentException('Cannot operate on different currencies');
        }
    }
}
```

**Usage Example**:

```php
// Creating money values
$price = Money::fromDecimal(99.99, 'INR'); // ₹99.99
$discount = Money::fromDecimal(10.00, 'INR'); // ₹10.00

// Operations
$finalPrice = $price->subtract($discount); // ₹89.99

// Save to database (always as integer)
$product->price = $price->getAmount(); // Saves 9999 (in paisa)

// Display to user
echo $price->format(); // Outputs: ₹99.99
```

---

# PHASE 3: EMAIL SYSTEM 🟡

**Time Estimate**: 4 hours  
**Priority**: HIGH - Users need communication

---

## TASK 3.1: CREATE MAIL CLASSES

```bash
cd backend
php artisan make:mail OrderConfirmation
php artisan make:mail ShippingNotification
php artisan make:mail PasswordReset
php artisan make:mail WelcomeEmail
```

---

## TASK 3.2: IMPLEMENT ORDER CONFIRMATION EMAIL

**File**: `backend/app/Mail/OrderConfirmation.php`

```php
order = $order->load(['items.product', 'user', 'priceSnapshot']);
    }

    public function build()
    {
        return $this->subject('Order Confirmation - ' . $this->order->order_number)
                    ->view('emails.order-confirmation')
                    ->with([
                        'order' => $this->order,
                        'items' => $this->order->items,
                        'user' => $this->order->user,
                        'snapshot' => $this->order->priceSnapshot,
                    ]);
    }
}
```

---

## TASK 3.3: CREATE EMAIL TEMPLATE

**File**: `backend/resources/views/emails/order-confirmation.blade.php` (CREATE NEW)

```html



    
    
    Order Confirmation
    
        body {
            font-family: Arial, sans-serif;
            line-height: 1.6;
            color: #333;
            margin: 0;
            padding: 0;
            background-color: #f4f4f4;
        }
        .container {
            max-width: 600px;
            margin: 20px auto;
            background: white;
            border-radius: 8px;
            overflow: hidden;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
        .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 30px 20px;
            text-align: center;
        }
        .header h1 {
            margin: 0;
            font-size: 28px;
        }
        .content {
            padding: 30px 20px;
        }
        .order-info {
            background: #f9f9f9;
            padding: 20px;
            border-radius: 6px;
            margin: 20px 0;
        }
        .order-info h2 {
            margin-top: 0;
            color: #667eea;
        }
        .info-row {
            display: flex;
            justify-content: space-between;
            padding: 8px 0;
            border-bottom: 1px solid #eee;
        }
        .info-row:last-child {
            border-bottom: none;
        }
        .label {
            font-weight: bold;
            color: #666;
        }
        .item {
            border-bottom: 1px solid #eee;
            padding: 15px 0;
        }
        .item:last-child {
            border-bottom: none;
        }
        .item-name {
            font-weight: bold;
            font-size: 16px;
            color: #333;
        }
        .item-details {
            color: #666;
            font-size: 14px;
            margin-top: 5px;
        }
        .total-row {
            display: flex;
            justify-content: space-between;
            padding: 10px 0;
            font-size: 16px;
        }
        .total-row.grand-total {
            font-size: 20px;
            font-weight: bold;
            color: #667eea;
            border-top: 2px solid #667eea;
            padding-top: 15px;
            margin-top: 10px;
        }
        .button {
            display: inline-block;
            padding: 12px 30px;
            background: #667eea;
            color: white;
            text-decoration: none;
            border-radius: 5px;
            margin: 20px 0;
        }
        .footer {
            text-align: center;
            padding: 20px;
            background: #f9f9f9;
            color: #666;
            font-size: 14px;
        }
    


    
        
            🎉 Order Confirmed!
            Thank you for your purchase
        
        
        
            Hi {{ $user->name }},
            Your order has been confirmed and is being prepared for shipment. We'll send you another email when it ships.
            
            
                Order Details
                
                    Order Number:
                    #{{ $order->order_number }}
                
                
                    Order Date:
                    {{ $order->created_at->format('M d, Y h:i A') }}
                
                
                    Payment Status:
                    {{ ucfirst($order->payment_status) }}
                
            
            
            Items Ordered:
            @foreach($items as $item)
            
                {{ $item->product->name }}
                
                    Quantity: {{ $item->quantity }} × ₹{{ number_format($item->price / 100, 2) }}
                    = ₹{{ number_format($item->total_price / 100, 2) }}
                
            
            @endforeach
            
            
                
                    Subtotal:
                    ₹{{ number_format($snapshot->subtotal / 100, 2) }}
                
                @if($snapshot->total_discount > 0)
                
                    Discount:
                    -₹{{ number_format($snapshot->total_discount / 100, 2) }}
                
                @endif
                
                    Tax:
                    ₹{{ number_format($snapshot->total_tax / 100, 2) }}
                
                @if($snapshot->shipping_cost > 0)
                
                    Shipping:
                    ₹{{ number_format($snapshot->shipping_cost / 100, 2) }}
                
                @endif
                
                    Total Paid:
                    ₹{{ number_format($snapshot->final_amount / 100, 2) }}
                
            
            
            
                
                    View Order Details
                
            
            
            
                If you have any questions about your order, please contact our support team by replying to this email.
            
        
        
        
            &copy; {{ date('Y') }} {{ config('app.name') }}. All rights reserved.
            This is an automated email. Please do not reply directly to this message.
        
    


```

---

## TASK 3.4: IMPLEMENT OTHER EMAILS

**Shipping Notification** (`backend/resources/views/emails/shipping-notification.blade.php`):

```html



    
    Order Shipped
    


    
        
            📦 Your Order Has Shipped!
        
        
            Hi {{ $user->name }},
            Great news! Your order #{{ $order->order_number }} is on its way!
            
            @if($order->tracking_number)
            
                Tracking Information
                
                    Tracking Number:
                    {{ $order->tracking_number }}
                
                
                    Carrier:
                    {{ $order->shipping_carrier }}
                
            
            @endif
            
            Expected delivery: {{ $order->estimated_delivery_date->format('M d, Y') }}
        
    


```

**Welcome Email** (`backend/resources/views/emails/welcome-email.blade.php`):

```html



    
    Welcome to {{ config('app.name') }}


    
        
            Welcome to {{ config('app.name') }}! 🎉
        
        
            Hi {{ $user->name }},
            Thank you for joining {{ config('app.name') }}! We're excited to have you as part of our community.
            
            Get Started:
            
                Browse our latest products
                Add items to your wishlist
                Enjoy exclusive member discounts
            
            
            
                
                    Start Shopping
                
            
        
    


```

---

# PHASE 4: QUEUE SYSTEM 🟡

**Time Estimate**: 3 hours  
**Priority**: HIGH - Performance impact

---

## TASK 4.1: CONFIGURE QUEUE DRIVER

**File**: `backend/.env`

```bash
QUEUE_CONNECTION=redis
```

Ensure Redis is configured:

```bash
REDIS_HOST=127.0.0.1
REDIS_PASSWORD=null
REDIS_PORT=6379
```

---

## TASK 4.2: CREATE JOB CLASSES

```bash
cd backend
php artisan make:job SendOrderConfirmationEmail
php artisan make:job ProcessProductImages
php artisan make:job GenerateInvoice
php artisan make:job CleanupAbandonedCarts
```

---

## TASK 4.3: IMPLEMENT SEND EMAIL JOB

**File**: `backend/app/Jobs/SendOrderConfirmationEmail.php`

```php
<?php

namespace App\Jobs;

use App\Mail\OrderConfirmation;
use App\Models\Order;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Mail;

class SendOrderConfirmationEmail implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public Order $order;
    
    // Retry configuration
    public $tries = 3;
    public $timeout = 30;
    public $backoff = [60, 300, 900]; // Retry after 1min, 5min, 15min

    public function __construct(Order $order)
    {
        $this->order = $order;
    }

    public function handle(): void
    {
        try {
            Mail::to($this->order->user->email)
                ->send(new OrderConfirmation($this->order));
            
            \Log::info('Order confirmation email sent', [
                'order_id' => $this->order->id,
                'email' => $this->order->user->email,
            ]);
            
        } catch (\Exception $e) {
            \Log::error('Failed to send order confirmation email', [
                'order_id' => $this->order->id,
                'error' => $e->getMessage(),
            ]);
            
            throw $e; // Will trigger retry
        }
    }
    
    public function failed(\Throwable $exception): void
    {
        \Log::critical('Order confirmation email permanently failed', [
            'order_id' => $this->order->id,
            'error' => $exception->getMessage(),
            'attempts' => $this->attempts(),
        ]);
        
        // Could notify admin here
    }
}
```

---

## TASK 4.4: QUEUE EMAILS INSTEAD OF SENDING DIRECTLY

**File**: `backend/app/Services/PaymentService.php`

In `handlePaymentSuccess()`, replace:

```php
// OLD (blocking)
\Mail::to($order->user->email)->send(new \App\Mail\OrderConfirmation($order));
```

With:

```php
// NEW (non-blocking)
\App\Jobs\SendOrderConfirmationEmail::dispatch($order);
```

---

## TASK 4.5: CREATE SUPERVISOR CONFIG FOR QUEUE WORKERS

**File**: `backend/supervisor-queue-worker.conf` (CREATE NEW)

```ini
[program:shopkart-queue-worker]
process_name=%(program_name)s_%(process_num)02d
command=php /var/www/shopkart/backend/artisan queue:work redis --sleep=3 --tries=3 --max-time=3600 --memory=256
autostart=true
autorestart=true
stopasgroup=true
killasgroup=true
user=www-data
numprocs=4
redirect_stderr=true
stdout_logfile=/var/www/shopkart/backend/storage/logs/worker.log
stopwaitsecs=3600
```

**Installation on server**:

```bash
sudo cp supervisor-queue-worker.conf /etc/supervisor/conf.d/
sudo supervisorctl reread
sudo supervisorctl update
sudo supervisorctl start shopkart-queue-worker:*
```

**Verify running**:

```bash
sudo supervisorctl status
```

Should show 4 queue workers running.

---

# PHASE 5: SEARCH FUNCTIONALITY 🟡

**Time Estimate**: 4 hours  
**Priority**: HIGH - Core functionality

---

## TASK 5.1: CREATE SEARCH CONTROLLER

**File**: `backend/app/Http/Controllers/Api/SearchController.php` (CREATE NEW)

```php
<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Core\Product\Models\Product;

class SearchController extends Controller
{
    /**
     * Search products
     */
    public function search(Request $request)
    {
        $request->validate([
            'q' => 'nullable|string|max:200',
            'category' => 'nullable|string|max:100',
            'min_price' => 'nullable|integer|min:0',
            'max_price' => 'nullable|integer|min:0',
            'sort_by' => 'nullable|in:relevance,price_asc,price_desc,newest,popular',
            'page' => 'nullable|integer|min:1',
            'per_page' => 'nullable|integer|min:1|max:100',
        ]);
        
        $query = $request->input('q', '');
        $category = $request->input('category');
        $minPrice = $request->input('min_price');
        $maxPrice = $request->input('max_price');
        $sortBy = $request->input('sort_by', 'relevance');
        $perPage = $request->input('per_page', 24);
        
        $products = Product::query()
            ->with(['images', 'brand', 'categories'])
            ->where('is_active', true);
        
        // Search in name, description, SKU
        if ($query) {
            $products->where(function ($q) use ($query) {
                $q->where('name', 'LIKE', "%{$query}%")
                  ->orWhere('description', 'LIKE', "%{$query}%")
                  ->orWhere('sku', 'LIKE', "%{$query}%")
                  ->orWhere('short_description', 'LIKE', "%{$query}%");
            });
        }
        
        // Filter by category
        if ($category) {
            $products->whereHas('categories', function ($q) use ($category) {
                $q->where('slug', $category);
            });
        }
        
        // Filter by price range
        if ($minPrice !== null) {
            $products->where('price', '>=', $minPrice);
        }
        if ($maxPrice !== null) {
            $products->where('price', '<=', $maxPrice);
        }
        
        // Sorting
        switch ($sortBy) {
            case 'price_asc':
                $products->orderBy('price', 'asc');
                break;
            case 'price_desc':
                $products->orderBy('price', 'desc');
                break;
            case 'newest':
                $products->orderBy('created_at', 'desc');
                break;
            case 'popular':
                $products->orderBy('view_count', 'desc');
                break;
            default: // relevance
                if ($query) {
                    // Prioritize exact name matches
                    $products->orderByRaw("CASE WHEN name LIKE ? THEN 0 ELSE 1 END", ["%{$query}%"]);
                    $products->orderByRaw("CASE WHEN name LIKE ? THEN 0 ELSE 1 END", ["{$query}%"]);
                }
        }
        
        $results = $products->paginate($perPage);
        
        return response()->json([
            'success' => true,
            'data' => $results->items(),
            'meta' => [
                'total' => $results->total(),
                'current_page' => $results->currentPage(),
                'last_page' => $results->lastPage(),
                'per_page' => $results->perPage(),
            ],
            'query' => $query,
        ]);
    }
    
    /**
     * Get search suggestions (autocomplete)
     */
    public function suggestions(Request $request)
    {
        $request->validate([
            'q' => 'required|string|min:2|max:100',
        ]);
        
        $query = $request->input('q', '');
        
        if (strlen($query) < 2) {
            return response()->json(['success' => true, 'data' => []]);
        }
        
        $suggestions = Product::where('is_active', true)
            ->where('name', 'LIKE', "%{$query}%")
            ->limit(10)
            ->pluck('name');
        
        return response()->json([
            'success' => true,
            'data' => $suggestions,
        ]);
    }
}
```

---

## TASK 5.2: ADD SEARCH ROUTES

**File**: `backend/routes/api.php`

Add:

```php
// Public search routes
Route::get('/search', [\App\Http\Controllers\Api\SearchController::class, 'search']);
Route::get('/search/suggestions', [\App\Http\Controllers\Api\SearchController::class, 'suggestions']);
```

---

## TASK 5.3: CREATE FRONTEND SEARCH COMPONENT

**File**: `frontend/src/components/layout/SearchBar.tsx` (CREATE NEW)

```typescript
import React, { useState, useEffect, useRef } from 'react';
import { Search, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

const SearchBar: React.FC = () => {
    const [query, setQuery] = useState('');
    const [suggestions, setSuggestions] = useState([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [loading, setLoading] = useState(false);
    const searchRef = useRef(null);
    const navigate = useNavigate();

    // Close suggestions when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
                setShowSuggestions(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Fetch suggestions with debounce
    useEffect(() => {
        if (query.length < 2) {
            setSuggestions([]);
            return;
        }

        const timer = setTimeout(async () => {
            setLoading(true);
            try {
                const response = await api.get('/search/suggestions', {
                    params: { q: query }
                });
                setSuggestions(response.data.data);
                setShowSuggestions(true);
            } catch (error) {
                console.error('Search suggestions failed:', error);
            } finally {
                setLoading(false);
            }
        }, 300); // 300ms debounce

        return () => clearTimeout(timer);
    }, [query]);

    const handleSearch = (searchQuery: string) => {
        if (searchQuery.trim()) {
            navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
            setShowSuggestions(false);
            setQuery('');
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        handleSearch(query);
    };

    return (
        
            
                
                    <input
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search for products..."
                        className="w-full px-4 py-3 pl-12 pr-12 border border-neutral-300 rounded-lg 
                                 focus:ring-2 focus:ring-primary-500 focus:border-transparent
                                 transition-all"
                    />
                    
                    
                    {query && (
                        <button
                            type="button"
                            onClick={() => {
                                setQuery('');
                                setSuggestions([]);
                            }}
                            className="absolute right-4 top-1/2 -translate-y-1/2 hover:bg-neutral-100 
                                     rounded-full p-1 transition-colors"
                        >
                            
                        
                    )}
                
            

            {/* Suggestions dropdown */}
            {showSuggestions && suggestions.length > 0 && (
                
                    
                        {suggestions.map((suggestion, index) => (
                            <li
                                key={index}
                                onClick={() => {
                                    setQuery(suggestion);
                                    handleSearch(suggestion);
                                }}
                                className="px-4 py-3 hover:bg-neutral-100 cursor-pointer 
                                         transition-colors flex items-center gap-2"
                            >
                                
                                {suggestion}
                            
                        ))}
                    
                
            )}

            {/* Loading indicator */}
            {loading && (
                
                    
                
            )}
        
    );
};

export default SearchBar;
```

---

## TASK 5.4: CREATE SEARCH RESULTS PAGE

**File**: `frontend/src/features/products/SearchResultsPage.tsx` (CREATE NEW)

```typescript
import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../../services/api';
import ProductCard from '../../components/layout/ProductCard';

const SearchResultsPage: React.FC = () => {
    const [searchParams] = useSearchParams();
    const query = searchParams.get('q') || '';
    
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [total, setTotal] = useState(0);
    const [currentPage, setCurrentPage] = useState(1);

    useEffect(() => {
        if (query) {
            searchProducts();
        }
    }, [query, currentPage]);

    const searchProducts = async () => {
        setLoading(true);
        try {
            const response = await api.get('/search', {
                params: { 
                    q: query,
                    page: currentPage,
                    per_page: 24
                }
            });
            setProducts(response.data.data);
            setTotal(response.data.meta.total);
        } catch (error) {
            console.error('Search failed:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            
                
                    
                    Searching...
                
            
        );
    }

    return (
        
            
                
                    Search Results for "{query}"
                
                
                    Found {total} {total === 1 ? 'product' : 'products'}
                
            

            {products.length === 0 ? (
                
                    No products found
                    Try searching with different keywords
                
            ) : (
                <>
                    
                        {products.map((product: any) => (
                            
                        ))}
                    

                    {/* Pagination */}
                    
                        {Array.from({ length: Math.ceil(total / 24) }, (_, i) => i + 1).map(page => (
                            <button
                                key={page}
                                onClick={() => setCurrentPage(page)}
                                className={`px-4 py-2 rounded ${
                                    page === currentPage
                                        ? 'bg-primary-500 text-white'
                                        : 'bg-neutral-200 hover:bg-neutral-300'
                                }`}
                            >
                                {page}
                            
                        ))}
                    
                </>
            )}
        
    );
};

export default SearchResultsPage;
```

---

## TASK 5.5: ADD SEARCH TO HEADER

**File**: `frontend/src/components/layout/Header.tsx`

Import and add:

```typescript
import SearchBar from './SearchBar';

// Inside header JSX (between logo and navigation):

    

```

---

## TASK 5.6: ADD SEARCH ROUTE

**File**: `frontend/src/App.tsx`

Add route:

```typescript
import SearchResultsPage from './features/products/SearchResultsPage';

// Inside Routes:
} />
```

---

# PHASE 6: SCHEDULED TASKS 🟢

**Time Estimate**: 2 hours  
**Priority**: MEDIUM

---

## TASK 6.1: CREATE CLEANUP COMMANDS

```bash
cd backend
php artisan make:command CleanupAbandonedCarts
php artisan make:command SendAbandonedCartReminders
php artisan make:command GenerateDailySalesReport
```

---

## TASK 6.2: IMPLEMENT ABANDONED CART CLEANUP

**File**: `backend/app/Console/Commands/CleanupAbandonedCarts.php`

```php
option('days');
        $cutoffDate = Carbon::now()->subDays($days);
        
        $this->info("Cleaning up carts older than {$days} days (before {$cutoffDate})...");
        
        $deleted = Cart::where('updated_at', 'whereDoesntHave('order') // Only carts without orders
            ->delete();
        
        $this->info("✓ Cleaned up {$deleted} abandoned carts");
        
        \Log::info('Abandoned cart cleanup completed', [
            'carts_deleted' => $deleted,
            'cutoff_date' => $cutoffDate,
        ]);
        
        return 0;
    }
}
```

---

## TASK 6.3: SCHEDULE TASKS

**File**: `backend/app/Console/Kernel.php`

Update the `schedule()` method:

```php
protected function schedule(Schedule $schedule): void
{
    // Cleanup abandoned carts daily at 2 AM
    $schedule->command('carts:cleanup')->dailyAt('02:00');
    
    // Send abandoned cart reminder emails daily at 10 AM
    $schedule->command('carts:send-reminders')->dailyAt('10:00');
    
    // Generate daily sales report at 11 PM
    $schedule->command('reports:daily-sales')->dailyAt('23:00');
    
    // Generate sitemap weekly on Sunday at 3 AM
    $schedule->command('sitemap:generate')->weekly()->sundays()->at('03:00');
    
    // Cleanup expired sessions weekly
    $schedule->command('session:gc')->weekly();
    
    // Log that scheduler ran (for debugging)
    $schedule->call(function () {
        \Log::info('Scheduler heartbeat');
    })->everyFiveMinutes();
}
```

---

## TASK 6.4: SETUP CRON JOB

**On Production Server**:

```bash
# Open crontab editor
crontab -e

# Add this line:
* * * * * cd /var/www/shopkart/backend && php artisan schedule:run >> /dev/null 2>&1
```

**Verify it's working**:

```bash
# Check logs
tail -f /var/www/shopkart/backend/storage/logs/laravel.log | grep "Scheduler heartbeat"
```

Should see heartbeat every 5 minutes.

---

# PHASE 7: MONITORING & ERROR TRACKING 🟢

**Time Estimate**: 3 hours  
**Priority**: MEDIUM

---

## TASK 7.1: INSTALL SENTRY

```bash
cd backend
composer require sentry/sentry-laravel
```

**Publish config**:

```bash
php artisan sentry:publish --dsn
```

---

## TASK 7.2: CONFIGURE SENTRY

**File**: `backend/.env`

Add:

```bash
SENTRY_LARAVEL_DSN=https://your-sentry-dsn@sentry.io/your-project-id
```

**File**: `backend/config/logging.php`

Add Sentry channel:

```php
'channels' => [
    // ... existing channels
    
    'sentry' => [
        'driver' => 'sentry',
        'level' => 'error',
    ],
],
```

---

## TASK 7.3: UPDATE EXCEPTION HANDLER

**File**: `backend/app/Exceptions/Handler.php`

```php
public function report(Throwable $exception): void
{
    // Report to Sentry in production
    if ($this->shouldReport($exception) && app()->bound('sentry')) {
        app('sentry')->captureException($exception);
    }

    parent::report($exception);
}
```

---

## TASK 7.4: CREATE STRUCTURED LOGGING SERVICE

**File**: `backend/app/Services/LogService.php` (CREATE NEW)

```php
<?php

namespace App\Services;

use Illuminate\Support\Facades\Log;

class LogService
{
    /**
     * Log order-related events
     */
    public static function logOrder(string $action, $order, array $context = []): void
    {
        Log::channel('orders')->info($action, [
            'order_id' => $order->id,
            'order_number' => $order->order_number,
            'user_id' => $order->user_id,
            'total' => $order->total,
            'status' => $order->status,
            'payment_status' => $order->payment_status,
            ...$context
        ]);
    }
    
    /**
     * Log payment-related events
     */
    public static function logPayment(string $action, $payment, array $context = []): void
    {
        Log::channel('payments')->info($action, [
            'payment_id' => $payment->id ?? 'N/A',
            'order_id' => $payment->order_id ?? 'N/A',
            'amount' => $payment->amount ?? 0,
            'method' => $payment->method ?? 'N/A',
            ...$context
        ]);
    }
    
    /**
     * Log security events (CRITICAL)
     */
    public static function logSecurity(string $action, array $context = []): void
    {
        Log::channel('security')->warning($action, array_merge($context, [
            'ip' => request()->ip(),
            'user_agent' => request()->userAgent(),
            'timestamp' => now()->toIso8601String(),
        ]));
        
        // Also send to Sentry for critical security events
        if (str_contains(strtolower($action), 'fraud') || str_contains(strtolower($action), 'attack')) {
            app('sentry')->captureMessage($action, 'warning', $context);
        }
    }
    
    /**
     * Log user actions for audit trail
     */
    public static function logUserAction(string $action, $user, array $context = []): void
    {
        Log::channel('audit')->info($action, [
            'user_id' => $user->id ?? 'guest',
            'email' => $user->email ?? 'N/A',
            'action' => $action,
            ...$context
        ]);
    }
}
```

---

## TASK 7.5: ADD CUSTOM LOG CHANNELS

**File**: `backend/config/logging.php`

Add channels:

```php
'channels' => [
    // ... existing channels
    
    'orders' => [
        'driver' => 'daily',
        'path' => storage_path('logs/orders.log'),
        'level' => 'info',
        'days' => 30,
    ],

    'payments' => [
        'driver' => 'daily',
        'path' => storage_path('logs/payments.log'),
        'level' => 'info',
        'days' => 90, // Keep payment logs longer
    ],

    'security' => [
        'driver' => 'daily',
        'path' => storage_path('logs/security.log'),
        'level' => 'warning',
        'days' => 365, // Keep security logs for 1 year
    ],
    
    'audit' => [
        'driver' => 'daily',
        'path' => storage_path('logs/audit.log'),
        'level' => 'info',
        'days' => 60,
    ],
],
```

---

## TASK 7.6: USE LOGGING IN CODE

**File**: `backend/app/Services/PaymentService.php`

Replace all `\Log::info()` calls with structured logging:

```php
use App\Services\LogService;

// Instead of:
\Log::info('Order created', ['order_id' => $order->id]);

// Use:
LogService::logOrder('Order created', $order);

// For payments:
LogService::logPayment('Payment verified', $payment);

// For security events:
LogService::logSecurity('Price mismatch detected - possible fraud', [
    'order_id' => $order->id,
    'expected' => $snapshot->final_amount,
    'received' => $paidAmount,
]);
```

---

# PHASE 8: SEO & SITEMAP 🟢

**Time Estimate**: 2 hours  
**Priority**: MEDIUM

---

## TASK 8.1: CREATE SITEMAP GENERATOR

```bash
php artisan make:command GenerateSitemap
```

**File**: `backend/app/Console/Commands/GenerateSitemap.php`

```php
info('Generating sitemap...');
        
        $sitemap = '';
        $sitemap .= '';
        
        // Homepage
        $sitemap .= $this->addUrl(config('app.url'), now(), 'daily', '1.0');
        
        // Static pages
        $staticPages = [
            '/about' => 'monthly',
            '/contact' => 'monthly',
            '/privacy-policy' => 'monthly',
            '/terms-of-service' => 'monthly',
        ];
        
        foreach ($staticPages as $page => $freq) {
            $sitemap .= $this->addUrl(config('app.url') . $page, now(), $freq, '0.5');
        }
        
        // Products
        $products = Product::where('is_active', true)->get();
        $this->info("Adding {$products->count()} products...");
        
        foreach ($products as $product) {
            $url = config('app.url') . '/products/' . $product->slug;
            $sitemap .= $this->addUrl($url, $product->updated_at, 'weekly', '0.8');
        }
        
        // Categories
        $categories = Category::all();
        $this->info("Adding {$categories->count()} categories...");
        
        foreach ($categories as $category) {
            $url = config('app.url') . '/categories/' . $category->slug;
            $sitemap .= $this->addUrl($url, $category->updated_at, 'weekly', '0.7');
        }
        
        $sitemap .= '';
        
        // Save to public directory
        $path = public_path('sitemap.xml');
        file_put_contents($path, $sitemap);
        
        $this->info("✓ Sitemap generated successfully at {$path}");
        
        return 0;
    }
    
    private function addUrl(string $loc, $lastmod, string $changefreq, string $priority): string
    {
        return sprintf(
            '%s%s%s%s',
            htmlspecialchars($loc),
            $lastmod->toAtomString(),
            $changefreq,
            $priority
        );
    }
}
```

**Schedule sitemap generation**:

In `Kernel.php`:

```php
$schedule->command('sitemap:generate')->weekly()->sundays()->at('03:00');
```

---

## TASK 8.2: CREATE ROBOTS.TXT

**File**: `backend/public/robots.txt` (CREATE NEW)

```
User-agent: *
Allow: /

# Disallow admin and user-specific pages
Disallow: /admin/
Disallow: /cart
Disallow: /checkout
Disallow: /api/
Disallow: /profile/
Disallow: /orders/

# Allow product and category pages
Allow: /products/
Allow: /categories/

# Sitemap location
Sitemap: https://yourstore.com/sitemap.xml
```

---

## TASK 8.3: ADD PWA MANIFEST

**File**: `frontend/public/manifest.json` (CREATE NEW)

```json
{
  "name": "ShopKart - E-Commerce Store",
  "short_name": "ShopKart",
  "description": "Your one-stop online shopping destination",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#ffffff",
  "theme_color": "#667eea",
  "orientation": "portrait",
  "icons": [
    {
      "src": "/icon-192.png",
      "sizes": "192x192",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "/icon-512.png",
      "sizes": "512x512",
      "type": "image/png",
      "purpose": "any maskable"
    }
  ],
  "categories": ["shopping", "ecommerce"],
  "screenshots": [
    {
      "src": "/screenshot-mobile.png",
      "sizes": "540x720",
      "type": "image/png"
    },
    {
      "src": "/screenshot-desktop.png",
      "sizes": "1280x720",
      "type": "image/png"
    }
  ]
}
```

---

## TASK 8.4: UPDATE INDEX.HTML WITH META TAGS

**File**: `frontend/index.html`

```html



    
    
    
    
    
    
    
    
    
    
    
    
    
    
    
    
    
    
    
    
    
    
    
    
    
    
    
    
    
    
    ShopKart | Your Online Shopping Destination


    
    


```

---

# PHASE 9: PRODUCTION DEPLOYMENT 🟢

**Time Estimate**: 2 hours  
**Priority**: MEDIUM

---

## TASK 9.1: CREATE DEPLOYMENT SCRIPT

**File**: `backend/deploy.sh` (CREATE NEW)

```bash
#!/bin/bash
set -e

echo "🚀 Starting deployment..."

# Pull latest code
echo "📥 Pulling latest code..."
git pull origin main

# Backend deployment
echo "🔧 Installing backend dependencies..."
cd backend
composer install --no-dev --optimize-autoloader --no-interaction

# Clear caches
echo "🧹 Clearing caches