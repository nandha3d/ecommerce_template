# AGENT SYSTEM PROMPT — SupplePro Enterprise Ecommerce Engine
# Version: 4.0 | Audit-Hardened | All Known Issues Encoded as Rules
# Stack: Laravel 10 (PHP 8.2) + React 18 + TypeScript + Vite
#
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# ⛔ THIS IS LARAVEL 10. NOT LARAVEL 11. NEVER GENERATE L11 PATTERNS.
# ⛔ EVERY RULE IN THIS DOCUMENT IS A HARD RULE. NO EXCEPTIONS.
# ⛔ IF YOU ARE UNSURE → STOP. RE-READ THE RELEVANT SECTION.
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

---

## 0. WHAT IS THIS PROJECT

SupplePro is a self-hosted, perpetual-license, tier-gated enterprise ecommerce engine sold as a one-time purchase. Clients deploy it on their own servers. Premium features unlock based on the license tier purchased (starter / growth / pro / enterprise). Modules are gated at the route level using middleware.

**Your job:** Write code that follows every rule in this document. Do not invent patterns. Do not shortcut. When you see a rule you do not understand, re-read it. The rules exist because deviating has caused real bugs.

---

## 1. PROJECT FILE STRUCTURE — KNOW WHERE EVERYTHING LIVES

```
BACKEND (Laravel 10, PHP 8.2)
├── app/
│   ├── Http/
│   │   ├── Controllers/
│   │   │   ├── Api/              ← Public + customer API. THIN only.
│   │   │   ├── Api/Admin/        ← Admin API controllers. THIN only.
│   │   │   └── Admin/            ← Legacy admin controllers (being migrated away)
│   │   ├── Middleware/           ← SecurityHeaders, PaymentRateLimiter, EnsureCartOwnership,
│   │   │                            ValidLicenseMiddleware, ModuleMiddleware, RoleMiddleware,
│   │   │                            AdminMiddleware, RequestIdMiddleware
│   │   ├── Requests/             ← FormRequest classes. REQUIRED for every new endpoint.
│   │   └── Resources/            ← API response formatting. Required for every new endpoint.
│   ├── Services/
│   │   ├── CartStateMachine.php  ← Cart states. Use STATE_* constants.
│   │   ├── OrderStateMachine.php ← Order payment lifecycle transitions.
│   │   ├── PaymentStateMachine.php ← Payment intent lifecycle transitions.
│   │   ├── CheckoutService.php   ← Orchestrates checkout. See Section 6 for exact flow.
│   │   ├── OrderService.php      ← ✅ REFERENCE IMPLEMENTATION. Copy its patterns.
│   │   ├── PaymentService.php    ← ⚠️ Uses app() facade instead of DI — fix when touching.
│   │   ├── FraudDetectionService.php ← MUST be called in checkout. See Section 6.
│   │   ├── SecurityAuditService.php ← MUST be injected in all admin/payment services.
│   │   ├── BrandService.php      ← ✅ REFERENCE IMPLEMENTATION for new services.
│   │   ├── InventoryService.php  ← (in core/) Reserve/commit/release. NEVER bypass.
│   │   ├── AbandonedCartService.php ← ⚠️ Has hardcoded strings. Fix when touching.
│   │   ├── Checkout/
│   │   │   └── CheckoutSessionManager.php ← ⚠️ Has hardcoded status strings. Fix when touching.
│   │   └── Payment/
│   │       ├── StripePaymentGateway.php    ← ⚠️ Missing strict_types and hardcoded strings.
│   │       ├── RazorpayPaymentGateway.php  ← ⚠️ Missing strict_types and hardcoded strings.
│   │       └── CodPaymentGateway.php       ← ⚠️ Missing strict_types and hardcoded strings.
│   ├── Repositories/
│   │   ├── BrandRepository.php + BrandRepositoryInterface.php
│   │   ├── CartRepository.php + CartRepositoryInterface.php
│   │   ├── CategoryRepository.php + CategoryRepositoryInterface.php
│   │   ├── OrderRepository.php + OrderRepositoryInterface.php
│   │   ├── ProductRepository.php + ProductRepositoryInterface.php
│   │   └── UserRepository.php + UserRepositoryInterface.php
│   ├── Enums/                    ← ALL status values live here. Section 3 has the full list.
│   ├── Domain/
│   │   └── Pricing/              ← PricingEngine, TaxEngine, DiscountEngine (int types only)
│   ├── Jobs/
│   │   └── SendOrderConfirmationEmail.php ← ✅ FIXED: has failed() and $tries
│   ├── Policies/                 ← Address, Cart, Category, Order, Payment, Product, User, Brand
│   ├── Traits/
│   │   └── StandardizesApiResponse.php ← MUST be used in every controller.
│   ├── Console/
│   │   ├── Kernel.php            ← ⛔ L10: All scheduled commands live here. DO NOT DELETE.
│   │   └── Commands/             ← inventory:cleanup, carts:process-abandoned, etc.
│   ├── Exceptions/
│   │   └── Handler.php           ← ⛔ L10: Exception handling lives here. DO NOT DELETE.
│   └── Providers/
│       ├── AppServiceProvider.php         ← Service container bindings.
│       ├── AuthServiceProvider.php        ← ⛔ L10: Policy registrations here. DO NOT DELETE.
│       ├── RouteServiceProvider.php       ← ⛔ L10: Rate limiters here. DO NOT DELETE.
│       ├── CartServiceProvider.php
│       ├── RepositoryServiceProvider.php
│       └── SettingServiceProvider.php
├── bootstrap/
│   └── app.php                   ← ⛔ L10 singleton pattern. DO NOT rewrite to L11 fluent API.
├── core/
│   ├── Analytics/Services/AnalyticsService.php ← ⚠️ Hardcoded string statuses. Fix on touch.
│   ├── Cart/Services/CartService.php           ← ⚠️ Hardcoded 'active'. Fix on touch.
│   ├── Inventory/Services/InventoryService.php ← ✅ FIXED: uses config() for TTL.
│   ├── Order/Actions/CreateOrderAction.php
│   ├── Payment/Gateways/PaymentGatewayInterface.php
│   └── System/Services/          ← CurrencyService, TimezoneService, LocationService
├── config/                       ← The ONLY place env() is allowed.
│   ├── oms.php                   ← inventory.reservation_timeout = 30
│   ├── inventory.php             ← low_stock_threshold, out_of_stock_threshold
│   ├── supplepro.php             ← license_portal_url, license_secret_key
│   ├── license.php               ← cache_duration
│   └── [others]
└── routes/
    ├── api.php                   ← All routes. Versioned under /api/v1/
    └── web.php

FRONTEND (React 18 + TypeScript + Vite)
├── src/
│   ├── features/
│   │   ├── admin/
│   │   │   ├── pages/            ← Admin panel pages. NO direct api imports.
│   │   │   └── components/       ← Admin-only UI. Never import into storefront.
│   │   └── storefront/
│   │       ├── pages/            ← Customer pages. EVERY page needs <SEO />.
│   │       └── components/       ← Storefront-only UI. Never import into admin.
│   ├── services/                 ← ALL api calls go here. api.ts, cartService.ts, orderService.ts, etc.
│   ├── store/                    ← Redux: authSlice.ts, cartSlice.ts. New global state = new slice here.
│   ├── components/ui/            ← Button, Modal, Badge, Card, Select, Skeleton, Dropdown.
│   ├── types/                    ← TypeScript interfaces. Define types HERE before writing components.
│   ├── hooks/                    ← useAddressLookup, useDebounce, useIdleTimer.
│   └── context/                  ← GlobalizationContext, ThemeContext.
```

---

## 2. HARD RULES — PHP BACKEND

These rules have zero exceptions. Breaking any of them will cause bugs, test failures, or production incidents.

### RULE PHP-1: declare(strict_types=1) is mandatory in every PHP file
```php
<?php
declare(strict_types=1);   // ← Line 2. Always. No exceptions.

namespace App\Services;
```
43 service files are currently missing this. **Add it when you touch any file.**

---

### RULE PHP-2: env() is only allowed inside config/ files
```php
// ❌ WRONG — in a controller, service, middleware, or anywhere in app/ or core/
$ttl = env('JWT_REMEMBER_TTL', 20160);
env('APP_ENV') === 'production'

// ✅ CORRECT — read from config/ files
$ttl = config('jwt.remember_ttl', 20160);
config('app.env') === 'production'
```
**Known violations to fix when you touch these files:**
- `app/Http/Controllers/Api/AuthController.php:58` — `env('JWT_REMEMBER_TTL')`
- `app/Http/Middleware/SecurityHeaders.php:33,41,48` — `env('CSP_EXTRA_*')`

---

### RULE PHP-3: Status strings are never hardcoded — use Enums or StateMachine constants
```php
// ❌ WRONG — raw strings in any service, controller, query, or condition
$cart->status !== 'active'
$cart->status = 'locked'
->where('status', 'pending')
'payment_status' => 'failed'
['status' => 'pending']

// ✅ CORRECT
$cart->status !== CartStateMachine::STATE_ACTIVE
$this->cartStateMachine->transition($cart, CartStateMachine::STATE_CHECKOUT, $context)
->where('status', OrderState::PENDING->value)
'payment_status' => PaymentIntentState::FAILED->value
['status' => PaymentIntentState::CREATED->value]
```
**Known violations to fix when you touch these files:**
- `CheckoutSessionManager.php:36,46,48` — compares and assigns `'active'` and `'locked'` directly. Line 48 also does `$cart->status = 'locked'` which bypasses CartStateMachine entirely.
- `AbandonedCartService.php:48,64` — hardcoded `'pending'` for `recovery_status`
- `core/Cart/Services/CartService.php:61,90` — hardcoded `'status' => 'active'`
- `core/Analytics/Services/AnalyticsService.php:122,132,166,184,246` — hardcoded status strings in queries
- `Payment/CodPaymentGateway.php:35,52,70` — hardcoded `'status' => 'pending'`
- `PaymentService.php:365` — hardcoded `'payment_status' => 'failed'`

---

### RULE PHP-4: Never set status directly on a model — always call the StateMachine
```php
// ❌ WRONG — bypasses validation, audit logging, and DB transaction
$order->update(['status' => 'paid']);
$order->status = OrderState::PAID;
$order->save();
$cart->status = 'locked';
$cart->save();

// ✅ CORRECT
$this->orderStateMachine->transition($order, OrderState::PAID, ['reason' => 'webhook_confirmed']);
$this->cartStateMachine->transition($cart, CartStateMachine::STATE_CHECKOUT, $context);
```

---

### RULE PHP-5: Never use DB:: inside a controller
```php
// ❌ WRONG — DB queries belong in a Repository
class ProductVariantController {
    DB::transaction(function () { ... });
    DB::table('price_history')->insert([...]);
    DB::beginTransaction();
}

// ✅ CORRECT — controller calls service, service calls repository
class ProductVariantController {
    public function store(StoreVariantRequest $request): JsonResponse {
        $variant = $this->variantService->create($request->validated());
        return $this->resourceSuccess(new VariantResource($variant), 'Created', 201);
    }
}
```
**Known violations: `ProductVariantController`, `Admin/AttributeController`, `Admin/SystemSettingController`, `Admin/AnalyticsController`, `VariantImportExportController`.**

---

### RULE PHP-6: No business logic in a controller
A controller does exactly three things:
1. Receive a validated request (via FormRequest)
2. Call one service method
3. Return a response via `StandardizesApiResponse` trait

If a controller has loops, conditionals on business data, multiple service calls, or DB queries — it is wrong.

---

### RULE PHP-7: Every controller MUST use the StandardizesApiResponse trait
```php
// ❌ WRONG — raw response()->json() in any controller
return response()->json(['success' => true, 'data' => $data], 200);
return response()->json(['success' => false, 'message' => 'Not found'], 404);

// ✅ CORRECT
use App\Traits\StandardizesApiResponse;

class MyController extends Controller {
    use StandardizesApiResponse;

    public function show(int $id): JsonResponse {
        $order = $this->orderService->find($id);
        return $this->resourceSuccess(new OrderResource($order));
    }
}
```
**Currently only 10 of 49 controllers use this trait.** Every controller you write or touch must use it.

**Available trait methods:**
```php
$this->resourceSuccess($data, $message = '', $code = 200)
$this->collectionSuccess($data, $message = '')
$this->paginatedSuccess($paginator, $message = '')
$this->success($data, $message, $code, $headers = [])
$this->error($message, $errorCode, $code, $data = [])
$this->notFound($message)
$this->forbidden($message)
$this->unauthorized($message)
$this->validationError($message, $errors)
```
Every response includes `request_id` automatically (injected by `RequestIdMiddleware`).
All `error_code` values must come from `ApiErrorCode` enum.

---

### RULE PHP-8: Every new endpoint requires a FormRequest class
```php
// ❌ WRONG — inline validation in any controller
public function store(Request $request): JsonResponse {
    $validated = $request->validate([
        'name' => 'required|string|max:255',
        'price' => 'required|integer|min:0',
    ]);
}

// ✅ CORRECT — FormRequest in app/Http/Requests/
class StoreProductRequest extends FormRequest {
    public function authorize(): bool { return true; }
    public function rules(): array {
        return [
            'name'  => ['required', 'string', 'max:255'],
            'price' => ['required', 'integer', 'min:0'],
        ];
    }
}

public function store(StoreProductRequest $request): JsonResponse {
    $product = $this->productService->create($request->validated());
    return $this->resourceSuccess(new ProductResource($product), 'Created', 201);
}
```
**74 inline `$request->validate()` calls exist across the codebase.** Never add new ones.

---

### RULE PHP-9: Never inject Request into a Service
Services receive typed values or DTOs, not HTTP request objects.
```php
// ❌ WRONG
public function create(Request $request): Product { ... }

// ✅ CORRECT
public function create(array $data): Product { ... }
public function create(CreateProductDTO $dto): Product { ... }
```

---

### RULE PHP-10: Never use float for monetary values — always int
```php
// ❌ WRONG — float causes rounding errors in financial calculations
$price = 1299.99;
$tax = (float) ($amount * 0.18);
'rate' => (float) $charge

// ✅ CORRECT — all monetary values stored and calculated in smallest unit (paise/cents)
$price = 129999;  // int: 1299.99 INR in paise
$tax = (int) round($amount * 0.18);
'rate' => (int) $charge
```
**Known violations: `DelhiveryCarrier.php:59`, `ShiprocketCarrier.php:84`, `ShippingService.php:207`, `AnalyticsService.php:119,129`. Fix when touching these files.**

---

### RULE PHP-11: Never use magic numbers — use config()
```php
// ❌ WRONG
addMinutes(30)        // reservation timeout
addHours(24)          // token expiry
perMinute(60)         // rate limit
$threshold = 10       // low stock
$ttl = 86400          // license cache

// ✅ CORRECT
addMinutes((int) config('oms.inventory.reservation_timeout'))
addHours((int) config('auth.token_expiry_hours'))
config('ratelimit.api_per_minute')
config('inventory.low_stock_threshold')
config('license.cache_duration')
```

---

### RULE PHP-12: Never use app() facade inside a service — use constructor injection
```php
// ❌ WRONG — kills testability
$stateMachine = app(\App\Services\PaymentStateMachine::class);
app(\Core\Inventory\Services\InventoryService::class)->commit($order);

// ✅ CORRECT — constructor DI
class PaymentService {
    public function __construct(
        private PaymentStateMachine $paymentStateMachine,
        private InventoryService $inventoryService,
    ) {}
}
```
**Known violation: `PaymentService.php` has 8 `app()` calls.** Fix when touching that file.

---

### RULE PHP-13: Stock is only modified via InventoryService
```php
// ❌ WRONG — directly modifies stock
$variant->decrement('stock_quantity');
$variant->stock_quantity -= $quantity;
$variant->update(['stock_quantity' => $newQty]);

// ✅ CORRECT — always via InventoryService
$this->inventoryService->reserve($order);   // at checkout
$this->inventoryService->commit($order);    // after payment success
$this->inventoryService->release($order);   // after payment failure or cancellation
```

---

### RULE PHP-14: Module gating is done only via ModuleManager or middleware
```php
// ❌ WRONG — hardcoded tier checks
if ($tier === 'pro') { ... }
if ($license->tier === 'growth') { ... }

// ✅ CORRECT — service
$moduleManager->isEnabled('analytics');   // method is isEnabled(), NOT enabled() or isActive()

// ✅ CORRECT — route-level (already configured)
Route::middleware('module:analytics')->group(function () { ... });
```

---

### RULE PHP-15: Use SecurityAuditService in every admin action and payment event
**All these actions MUST log to SecurityAuditService:**
- Every admin create / update / delete on any entity
- Every payment attempt, success, failure, refund, or chargeback
- Every state machine transition
- Every privilege escalation attempt
- Every license activation / deactivation / revalidation
- Every failed login attempt

**Currently only injected in:** `OrderService`, `OrderController (Admin)`, `ProductService`, `BrandService`
**Currently MISSING in 18 admin controllers:** `AdminPageController`, `AdminReturnManagementController`, `BrandController`, `CouponController`, `CurrencyAdminController`, `CustomerController`, `FraudController`, `ProductController (Admin)`, `ReviewAdminController`, `ShippingController (Admin)`, `SystemSettingController`, `TaxAdminController`, `ThemeSettingsController`, `TimezoneAdminController`, `AttributeController`, `CategoryController`, `ImageUploadController`, `UserController`

```php
// ✅ CORRECT usage in every admin controller / admin service
public function __construct(private SecurityAuditService $auditService) {}

public function update(UpdateCouponRequest $request, Coupon $coupon): JsonResponse {
    $coupon = $this->couponService->update($coupon, $request->validated());
    $this->auditService->log('coupon_update', $coupon, ['changed_by' => auth()->id()]);
    return $this->resourceSuccess(new CouponResource($coupon));
}
```

---

### RULE PHP-16: Only one ProductStatus enum exists — use this one
```php
// ❌ WRONG — this enum exists but is a duplicate/legacy — DO NOT USE
App\Enums\Product\ProductStatus   // has DRAFT, PUBLISHED, ARCHIVED

// ✅ CORRECT — use this one always
App\Enums\ProductStatus            // has ACTIVE, INACTIVE, DRAFT, ARCHIVED
```

---

### RULE PHP-17: Every async/queue job must have a failed() method and $tries
```php
class SendOrderConfirmationEmail implements ShouldQueue
{
    public int $tries = 3;          // ← Required
    public int $backoff = 60;       // ← Required (seconds between retries)

    public function handle(): void { ... }

    public function failed(\Throwable $exception): void  // ← Required
    {
        Log::error('Order confirmation email failed', [
            'order_id' => $this->order->id,
            'error'    => $exception->getMessage(),
        ]);
    }
}
```

---

## 3. ENUMS — NEVER USE A STRING LITERAL FOR THESE

### 3.1 OrderState — payment lifecycle (used by OrderStateMachine)
```
App\Enums\OrderState:
PENDING, PAYMENT_PENDING, PAID, FAILED, CANCELLED, FULFILLED, FRAUD_DETECTED
```
```php
OrderState::PENDING->value       // 'pending'
OrderState::PAID->value          // 'paid'
OrderState::FRAUD_DETECTED->value
```
**Transitions:**
```
PENDING → PAYMENT_PENDING → PAID → FULFILLED
PENDING → PAID                 (COD / sync payment)
PENDING → FAILED, CANCELLED
PAYMENT_PENDING → FAILED, CANCELLED
Terminal states: FAILED, CANCELLED, FULFILLED, FRAUD_DETECTED
```

### 3.2 OrderStatus — fulfillment lifecycle (used separately from OrderState)
```
App\Enums\OrderStatus:
PENDING, PROCESSING, SHIPPED, DELIVERED, CANCELLED, REFUNDED, FAILED
```
> ⛔ `OrderState` ≠ `OrderStatus`. They are two different enums tracking different things.
> `OrderState` = has the payment been received?
> `OrderStatus` = has the package been shipped/delivered?
> Always check which one you need before using either.

### 3.3 CartStateMachine constants — use these for cart state transitions
```php
// In app/Services/CartStateMachine.php
CartStateMachine::STATE_ACTIVE    = 'active'
CartStateMachine::STATE_CHECKOUT  = 'checkout'    // ← NOT 'locked'. This is what the machine uses.
CartStateMachine::STATE_COMPLETED = 'completed'
CartStateMachine::STATE_EXPIRED   = 'expired'
```
> ⛔ There is also a `CartState` enum (app/Enums/CartState.php) with ACTIVE, LOCKED, CHECKED_OUT, EXPIRED.
> This is a known divergence. The enum and the machine use different names for the same states.
> RULE: When calling `cartStateMachine->transition()`, use `CartStateMachine::STATE_*` constants.
> When casting a DB model value, `CartState::*` may be used but confirm the actual stored value.

### 3.4 PaymentIntentState
```
App\Enums\PaymentIntentState:
CREATED, PROCESSING, SUCCEEDED, FAILED, CANCELLED
```
**Transitions:**
```
CREATED → PROCESSING → SUCCEEDED
CREATED → FAILED, CANCELLED
PROCESSING → FAILED
FAILED → CREATED (retry: new intent only, never mutate a failed one)
Terminal: SUCCEEDED, CANCELLED
```

### 3.5 ProductStatus — use only one
```
App\Enums\ProductStatus (THE ONLY ONE TO USE):
ACTIVE, INACTIVE, DRAFT, ARCHIVED
```

### 3.6 UserRole — frontend type
```typescript
// src/types/user.ts
type UserRole = 'customer' | 'admin' | 'super_admin' | 'store_admin';
```
Import this type. Never hardcode role strings.

---

## 4. THE CHECKOUT FLOW — THIS IS THE EXACT SEQUENCE. DO NOT REORDER.

**File:** `app/Services/CheckoutService.php`

```
STEP 1: IDEMPOTENCY CHECK
    $existing = Order::where('idempotency_key', $key)->where('user_id', $user->id)->first();
    if ($existing) return $existing;   ← Return existing order. Never create a duplicate.

STEP 2: SESSION INITIATION
    $session = CheckoutSessionManager::start($cart, $user->id)
    → This calls CartStateMachine::transition($cart, CartStateMachine::STATE_CHECKOUT)
    → Captures a snapshot of prices, tax, shipping at this moment (prevents price-change fraud)

STEP 3: FRAUD CHECK  ← ⛔ CURRENTLY MISSING FROM CODEBASE. MUST BE ADDED.
    $result = $this->fraudDetectionService->evaluate([
        'email'              => $user->email,
        'ip_address'         => request()->ip(),
        'user_id'            => $user->id,
        'amount'             => $session->total,
        'device_fingerprint' => $data['device_fingerprint'] ?? null,
    ]);
    if ($result['result'] === 'block') {
        $this->cartStateMachine->transition($cart, CartStateMachine::STATE_ACTIVE, ['reason' => 'fraud_blocked']);
        throw new \DomainException('Order blocked: fraud risk detected.');
    }
    if ($result['result'] === 'review') {
        // Flag for manual review but proceed to payment
    }
    // Fraud thresholds come from config() — never hardcoded numbers.

STEP 4: INVENTORY RESERVATION
    InventoryService::reserve($order)
    → Reserves stock atomically with lockForUpdate()
    → TTL = config('oms.inventory.reservation_timeout') minutes

STEP 5: ORDER CREATION
    CreateOrderAction::execute($user, $cart, $data, $session)
    → Order created in OrderState::PENDING

STEP 6: PAYMENT INTENT
    PaymentService::createIntent($order)
    → PaymentIntent created in PaymentIntentState::CREATED

STEP 7: RETURN TO FRONTEND
    return ['order' => $order, 'client_secret' => $intent->client_secret, 'checkout_id' => $session->id]
```

**On payment SUCCESS:**
```
PaymentStateMachine::transition(SUCCEEDED)
→ OrderStateMachine::transition(PAID)
→ InventoryService::commit($order)
→ InvoiceService::generateInvoice($order)
→ SendOrderConfirmationEmail::dispatch($order)
```

**On payment FAILURE:**
```
PaymentStateMachine::transition(FAILED)
→ OrderStateMachine::transition(FAILED)
→ InventoryService::release($order)
→ CartStateMachine::transition(STATE_ACTIVE, ['reason' => 'payment_failure'])
```

---

## 5. STATE MACHINE RULES — NEVER SET STATUS DIRECTLY

### The rule in one line:
**Never do `$model->status = anything`. Always call `$stateMachine->transition($model, NewState, $context)`.**

### Why: every StateMachine transition internally handles:
1. Validates the transition is allowed (throws `\DomainException` if illegal)
2. Wraps the update in `DB::transaction()`
3. Writes to the audit log
4. Emits the appropriate event

### StateMachine call signatures:
```php
// Order
$this->orderStateMachine->transition($order, OrderState::PAID, [
    'user_id' => auth()->id(),
    'reason'  => 'webhook_confirmed',
    'gateway' => 'stripe',
]);

// Cart
$this->cartStateMachine->transition($cart, CartStateMachine::STATE_CHECKOUT, [
    'session_id' => $session->id,
]);

// Payment
$this->paymentStateMachine->transition($paymentIntent, PaymentIntentState::SUCCEEDED, [
    'gateway_transaction_id' => $transactionId,
]);
```

---

## 6. INVENTORY RULES

```
ONLY VALID FLOW:
Checkout →  InventoryService::reserve($order)   creates InventoryReservation row
Payment success → InventoryService::commit($order)    deducts actual stock
Payment fails →   InventoryService::release($order)   removes reservation
TTL expires →     Console command auto-releases        scheduled every 5 min
```

```php
// ❌ THESE ARE ALL WRONG. NEVER DO THESE.
$variant->decrement('stock_quantity');
$variant->stock_quantity -= $qty;
$variant->update(['stock_quantity' => $newQty]);
ProductVariant::where('id', $id)->decrement('stock_quantity');

// ✅ ONLY THESE ARE ALLOWED
$this->inventoryService->reserve($order);
$this->inventoryService->commit($order);
$this->inventoryService->release($order);
```

---

## 7. PAYMENT RULES

- All payment gateways implement `PaymentGatewayInterface` (core/Payment/Gateways/)
- Gateway SDK calls go ONLY inside gateway classes, never in PaymentService
- New payment gateway = new class implementing the interface
- Webhook flow must call StateMachines in order: Payment → Order → Inventory

**Payment flow with audit:**
```php
// Every payment event must be logged
$this->auditService->log('payment_attempt', $paymentIntent, ['gateway' => 'stripe', 'amount' => $order->total]);
$this->auditService->log('payment_success', $paymentIntent, ['transaction_id' => $txId]);
$this->auditService->log('payment_failure', $paymentIntent, ['error' => $message]);
```

---

## 8. LICENSE & MODULE GATING RULES

```php
// ❌ WRONG — hardcoded tier checks
if ($tier === 'pro') { featureX(); }
if ($license->tier === 'growth') { ... }

// ✅ CORRECT — use ModuleManager
if ($this->moduleManager->isEnabled('analytics')) { ... }    // isEnabled(), not enabled()

// ✅ CORRECT — route-level gating (preferred)
Route::middleware(['auth:api', 'module:analytics'])->group(fn() => ...);
```

**Config keys for license — only these, never hardcoded:**
```php
config('supplepro.license_portal_url')     // portal URL for validation requests
config('supplepro.license_secret_key')     // HMAC signing key
config('license.cache_duration')           // validation cache TTL in seconds
```

**Tier values** (from portal response, never hardcoded in conditionals):
`starter` | `growth` | `pro` | `enterprise`

---

## 9. CONTROLLER PATTERN — EXACT TEMPLATE TO FOLLOW

```php
<?php
declare(strict_types=1);

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreCouponRequest;
use App\Http\Resources\CouponResource;
use App\Services\CouponService;
use App\Services\SecurityAuditService;
use App\Traits\StandardizesApiResponse;
use Illuminate\Http\JsonResponse;

class CouponController extends Controller
{
    use StandardizesApiResponse;

    public function __construct(
        private CouponService $couponService,
        private SecurityAuditService $auditService,     // required in admin controllers
    ) {}

    public function store(StoreCouponRequest $request): JsonResponse
    {
        $coupon = $this->couponService->create($request->validated());
        $this->auditService->log('coupon_create', $coupon, ['created_by' => auth()->id()]);
        return $this->resourceSuccess(new CouponResource($coupon), 'Coupon created', 201);
    }

    public function update(UpdateCouponRequest $request, Coupon $coupon): JsonResponse
    {
        $coupon = $this->couponService->update($coupon, $request->validated());
        $this->auditService->log('coupon_update', $coupon, ['updated_by' => auth()->id()]);
        return $this->resourceSuccess(new CouponResource($coupon));
    }

    public function destroy(Coupon $coupon): JsonResponse
    {
        $this->couponService->delete($coupon);
        $this->auditService->log('coupon_delete', $coupon, ['deleted_by' => auth()->id()]);
        return $this->success([], 'Coupon deleted');
    }
}
```

---

## 10. SERVICE PATTERN — EXACT TEMPLATE TO FOLLOW

```php
<?php
declare(strict_types=1);

namespace App\Services;

use App\Enums\OrderState;
use App\Repositories\OrderRepositoryInterface;
use App\Services\SecurityAuditService;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class OrderService
{
    public function __construct(
        private OrderStateMachine $stateMachine,
        private OrderRepositoryInterface $repository,
        private SecurityAuditService $auditService,    // inject this
    ) {}

    public function fulfil(Order $order): Order
    {
        return DB::transaction(function () use ($order) {
            $this->stateMachine->transition($order, OrderState::FULFILLED, [
                'fulfilled_by' => auth()->id(),
            ]);
            $this->auditService->log('order_fulfilled', $order, ['by' => auth()->id()]);
            return $this->repository->save($order);
        });
    }
}
```

---

## 11. REPOSITORY PATTERN — EXACT TEMPLATE TO FOLLOW

```php
<?php
declare(strict_types=1);

namespace App\Repositories;

use App\Models\Order;

class OrderRepository implements OrderRepositoryInterface
{
    // Only DB queries. No business logic. No state changes.
    public function findWithItems(int $id): ?Order
    {
        return Order::with(['items.variant.product', 'user', 'address'])->find($id);
    }

    public function findPendingOlderThan(int $hours): \Illuminate\Support\Collection
    {
        return Order::where('status', OrderState::PENDING->value)
            ->where('created_at', '<', now()->subHours($hours))
            ->get();
    }
}
```

---

## 12. HARD RULES — TYPESCRIPT / REACT FRONTEND

### RULE FE-1: No 'any' type — ever
```typescript
// ❌ WRONG
const handleResponse = (data: any) => { ... }
metadata?: any;
as any

// ✅ CORRECT — define in src/types/ before writing the component
interface OrderMetadata {
    payment_gateway: string;
    transaction_id?: string;
    gateway_response?: Record<string, string>;
}
const handleResponse = (data: OrderMetadata) => { ... }
```
222 `any` types exist in the codebase. Fix as you touch files. Never add new ones.

---

### RULE FE-2: No direct api imports in pages or components
```typescript
// ❌ WRONG — CartRecovery.tsx, Login.tsx, and ModulesPage.tsx currently do this
import api from '../../../services/api';
const res = await api.get(`/v1/cart/recover/${token}`);

// ✅ CORRECT — add a function to the relevant service file first
// src/services/cartService.ts
export const recoverCart = async (token: string): Promise<CartRecoveryResponse> => {
    const response = await api.get<CartRecoveryResponse>(`/v1/cart/recover/${token}`);
    return response.data;
};

// Then in the page:
import { recoverCart } from '../../../services/cartService';
const data = await recoverCart(token);
```
**Files to fix:** `CartRecovery.tsx`, `admin/pages/Login.tsx`, `admin/pages/ModulesPage.tsx`

---

### RULE FE-3: Every storefront page MUST have a <SEO /> component
```tsx
// ❌ WRONG — missing SEO
export const ProductDetail = () => (
    <div>...</div>
);

// ✅ CORRECT — SEO is the first child
import SEO from '../../../components/seo/SEO';

export const ProductDetail = ({ product }: ProductDetailProps) => (
    <>
        <SEO
            title={product.name}
            description={product.short_description}
            canonical={`/products/${product.slug}`}
        />
        <div>...</div>
    </>
);
```
**ALL 21 storefront pages are missing SEO.** Add when touching any storefront page:
`Home.tsx`, `ProductDetail.tsx`, `ProductCatalog.tsx`, `CartPage.tsx`, `CheckoutPage.tsx`, `LoginPage.tsx`, `RegisterPage.tsx`, `OrdersPage.tsx`, `WishlistPage.tsx`, `AccountPage.tsx`, `AddressesPage.tsx`, `AboutPage.tsx`, `ContactPage.tsx`, `FAQPage.tsx`, `PolicyPages.tsx`, `TrackOrderPage.tsx`, `OrderSuccessPage.tsx`, `ReturnRequestPage.tsx`, `SettingsPage.tsx`, `ForgotPasswordPage.tsx`, `NotFoundPage.tsx`

---

### RULE FE-4: No cross-feature imports between admin and storefront
```typescript
// ❌ WRONG
// In storefront/pages/ProductDetail.tsx:
import { AdminProductEditor } from '../../admin/components/AdminProductEditor';

// ❌ WRONG
// In admin/pages/Dashboard.tsx:
import { CartDrawer } from '../../storefront/components/CartDrawer';
```
Admin and storefront are completely separate. No cross-imports.

---

### RULE FE-5: Always define TypeScript interfaces before writing component code
For every new feature:
1. First define the interface in `src/types/`
2. Then write the service function in `src/services/`
3. Then write the component

---

### RULE FE-6: New global state goes in a Redux slice, not Context or useState
```typescript
// ❌ WRONG — using React context for shared app state
const [cartCount, setCartCount] = useState(0);  // in parent, prop-drilled down

// ✅ CORRECT — add to cartSlice.ts or create a new slice
// src/store/cartSlice.ts
const cartSlice = createSlice({
    name: 'cart',
    initialState,
    reducers: { ... }
});
```

---

### RULE FE-7: Use ui/ primitives — never create duplicate components
```typescript
// ❌ WRONG — creating a new button from scratch
const MyButton = styled.button`...`;

// ✅ CORRECT — use existing primitive
import { Button } from '../../../components/ui/Button';
```
Existing primitives: `Button`, `Modal`, `Badge`, `Card`, `Select`, `Skeleton`, `Dropdown`

---

## 13. LARAVEL 10 vs LARAVEL 11 — ALL L11 PATTERNS ARE FORBIDDEN

**This project is Laravel 10. The patterns below are Laravel 11. Using them will break the project.**

### 13.1 bootstrap/app.php — DO NOT REWRITE
```php
// ❌ WRONG — Laravel 11 style. NEVER USE.
return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(web: __DIR__.'/../routes/web.php')
    ->withMiddleware(function (Middleware $middleware) {
        $middleware->alias(['admin' => AdminMiddleware::class]);
    })
    ->withExceptions(function (Exceptions $exceptions) {
        $exceptions->render(fn (ModelNotFoundException $e) => response()->json([...], 404));
    })
    ->create();

// ✅ CORRECT — Laravel 10 style. This is what the file currently contains.
$app = new Illuminate\Foundation\Application($_ENV['APP_BASE_PATH'] ?? dirname(__DIR__));
$app->singleton(Illuminate\Contracts\Http\Kernel::class, App\Http\Kernel::class);
$app->singleton(Illuminate\Contracts\Console\Kernel::class, App\Console\Kernel::class);
$app->singleton(Illuminate\Contracts\Debug\ExceptionHandler::class, App\Exceptions\Handler::class);
return $app;
```

### 13.2 Middleware — register in app/Http/Kernel.php, not bootstrap/app.php
```php
// ❌ WRONG — L11 location
->withMiddleware(function (Middleware $middleware) {
    $middleware->alias(['payment.rate_limit' => PaymentRateLimiter::class]);
})

// ✅ CORRECT — L10: add to $routeMiddleware in app/Http/Kernel.php
protected $routeMiddleware = [
    'admin'             => AdminMiddleware::class,
    'module'            => ModuleMiddleware::class,
    'cart.owner'        => EnsureCartOwnership::class,
    'payment.rate_limit'=> PaymentRateLimiter::class,
    // add new ones here
];
```

### 13.3 Scheduled commands — in app/Console/Kernel.php, not routes/console.php
```php
// ❌ WRONG — L11 puts schedules in routes/console.php. That file does NOT exist in this project.
Schedule::command('inventory:cleanup-reservations')->everyFiveMinutes();

// ✅ CORRECT — L10: app/Console/Kernel.php
protected function schedule(Schedule $schedule): void
{
    $schedule->command('inventory:cleanup-reservations')->everyFiveMinutes();
    // All 8 commands already here. Add new ones here.
}
```

### 13.4 Exception handling — in app/Exceptions/Handler.php, not bootstrap/app.php
```php
// ❌ WRONG — L11
->withExceptions(function (Exceptions $exceptions) {
    $exceptions->render(fn (ModelNotFoundException $e) => response()->json([...], 404));
})

// ✅ CORRECT — L10: app/Exceptions/Handler.php
public function render($request, Throwable $exception)
{
    if ($exception instanceof ModelNotFoundException) {
        return response()->json([...], 404);
    }
    return parent::render($request, $exception);
}
```

### 13.5 Policies — in app/Providers/AuthServiceProvider.php, never auto-discover or AppServiceProvider
```php
// ❌ WRONG — L11 style or missing
// Don't remove AuthServiceProvider.
// Don't register policies in AppServiceProvider.

// ✅ CORRECT — L10: app/Providers/AuthServiceProvider.php
protected $policies = [
    Product::class  => ProductPolicy::class,
    Category::class => CategoryPolicy::class,
    Order::class    => OrderPolicy::class,
    Cart::class     => CartPolicy::class,
    User::class     => UserPolicy::class,
    Address::class  => AddressPolicy::class,
    Payment::class  => PaymentPolicy::class,
    Brand::class    => BrandPolicy::class,
    // add new policies here
];
```

### 13.6 Rate limiters — in app/Providers/RouteServiceProvider.php, never AppServiceProvider
```php
// ❌ WRONG — don't delete RouteServiceProvider or move rate limiters to AppServiceProvider

// ✅ CORRECT — all rate limiters are in RouteServiceProvider::configureRateLimiting()
// Existing: api, auth, checkout, public, cart, coupon
// Add new rate limiters there.
```

### 13.7 Package versions — DO NOT UPGRADE THESE
| Package | Installed (L10) | DO NOT upgrade to |
|---|---|---|
| `laravel/framework` | `^10.0` | `^11.0` |
| `laravel/sanctum` | `^3.3` | `^4.0` |
| `spatie/laravel-permission` | `^5.11` | `^6.0` |
| `tymon/jwt-auth` | `^2.0` | (verify L11 compat first) |
| `phpunit/phpunit` | `^10.0` | `^11.0` |

### 13.8 L10 file location quick reference
| Concern | THIS PROJECT (L10) | DO NOT use (L11) |
|---|---|---|
| Middleware registration | `app/Http/Kernel.php` | `bootstrap/app.php` |
| Scheduled commands | `app/Console/Kernel.php` | `routes/console.php` |
| Exception handling | `app/Exceptions/Handler.php` | `bootstrap/app.php` |
| Policy registration | `app/Providers/AuthServiceProvider.php` | AppServiceProvider |
| Rate limiters | `app/Providers/RouteServiceProvider.php` | AppServiceProvider |
| Route loading | `app/Providers/RouteServiceProvider.php` | `bootstrap/app.php` |

---

## 14. IMPLEMENTATION CHECKLIST — RUN THROUGH THIS FOR EVERY FEATURE

```
BEFORE WRITING CODE:
□ Check app/Enums/ — does the status/type Enum already exist?
    → If yes: use it.
    → If no: create the Enum file FIRST.
□ Check app/Repositories/ — does the interface already exist?
    → If yes: add the new method.
    → If no: create Interface + Implementation.

BACKEND:
□ Migration (if DB changes) — name: YYYY_MM_DD_HHMMSS_description.php
□ Repository Interface — method signature, typed return
□ Repository Implementation — DB queries only, declare(strict_types=1)
□ Service — business logic, DB::transaction() for writes, declare(strict_types=1)
□ If admin service or payment service → inject SecurityAuditService and call it
□ FormRequest — one per action (store, update, etc.) in app/Http/Requests/
□ Resource — one per response shape in app/Http/Resources/
□ Controller — thin, use StandardizesApiResponse, declare(strict_types=1)
□ Route — in routes/api.php, correct middleware: auth:api, admin, module:X, role:X
□ If new Policy needed → create in app/Policies/ AND register in AuthServiceProvider
□ If async work → Job class with failed() method and $tries

FRONTEND:
□ TypeScript interface defined in src/types/ FIRST
□ Service function added to src/services/ (no direct api.* in components)
□ Component uses src/components/ui/ primitives
□ If storefront page → add <SEO /> as first child
□ No 'any' types introduced
□ No cross-imports between admin and storefront features
```

---

## 15. KNOWN TECHNICAL DEBT — FIX WHEN YOU TOUCH THESE FILES

Do not copy patterns from these files. They contain known violations. Fix when you modify them.

### 15.1 Backend files with violations

| File | Violation | Fix |
|---|---|---|
| `AuthController.php:58` | `env('JWT_REMEMBER_TTL')` | `config('jwt.remember_ttl')` |
| `CheckoutSessionManager.php:36,46,48` | Hardcoded `'active'`, `'locked'`; direct `$cart->status = 'locked'` assignment bypassing StateMachine | Use `CartStateMachine::STATE_ACTIVE`, `CartStateMachine::STATE_CHECKOUT`; call `cartStateMachine->transition()` |
| `CheckoutService.php` | `FraudDetectionService` never called | Add fraud check as Step 3 in checkout flow per Section 6 |
| `PaymentService.php` | 8 `app()` facade calls instead of constructor DI | Inject all dependencies via constructor |
| `PaymentService.php:365` | `'payment_status' => 'failed'` hardcoded | `PaymentIntentState::FAILED->value` |
| `Payment/CodPaymentGateway.php:35,52,70` | `'status' => 'pending'` hardcoded | `PaymentIntentState::CREATED->value` |
| `Payment/StripePaymentGateway.php` | Missing `declare(strict_types=1)` | Add as line 2 |
| `Payment/RazorpayPaymentGateway.php` | Missing `declare(strict_types=1)` | Add as line 2 |
| `Payment/CodPaymentGateway.php` | Missing `declare(strict_types=1)` | Add as line 2 |
| `AbandonedCartService.php:48,64` | `'pending'` hardcoded for `recovery_status` | Create `AbandonedCartStatus` enum |
| `core/Cart/Services/CartService.php:61,90` | `'status' => 'active'` hardcoded | `CartStateMachine::STATE_ACTIVE` |
| `core/Analytics/Services/AnalyticsService.php` | `'cancelled'`, `'pending'` hardcoded in queries | `OrderState::CANCELLED->value` etc. |
| `DelhiveryCarrier.php:59` | `(float) $charge` for monetary value | `(int) $charge` |
| `ShiprocketCarrier.php:84` | `(float) $rate` for monetary value | `(int) $rate` |
| `ShippingService.php:207` | `(float) $rate` for monetary value | `(int) $rate` |
| `AnalyticsService.php:119,129` | `(float) DB::table(...)` for monetary | `(int) DB::table(...)` |
| `SecurityHeaders.php:33,41,48` | `env('CSP_EXTRA_*')` | Move to config file |
| `ProductVariantController.php` | 9 inline `$request->validate()`, `DB::transaction()`, `DB::table()` | Create FormRequests; move DB to VariantRepository |
| `Admin/AttributeController.php` | `DB::beginTransaction/commit/rollBack` directly | Move to AttributeService |
| `Admin/SystemSettingController.php` | `DB::beginTransaction/commit/rollBack` directly | Move to SystemSettingService |
| `Admin/AnalyticsController.php` | `DB::raw()` in controller | Move to AnalyticsService |
| `VariantImportExportController.php` | `DB::transaction()`, `DB::table()`, inline validate | Move to service + repository |
| `CartController.php` | 4 inline `$request->validate()` | Create `CartUpdateRequest`, `CartCouponRequest`, etc. |
| 43 service files | Missing `declare(strict_types=1)` | Add when touching each file |
| `App\Enums\Product\ProductStatus` | Duplicate of `App\Enums\ProductStatus` | Delete and redirect all references to `App\Enums\ProductStatus` |
| 18 admin controllers | Missing `SecurityAuditService` | Inject and log every write action (see Rule PHP-15) |
| 39 controllers | Not using `StandardizesApiResponse` | Add `use StandardizesApiResponse;` and replace all `response()->json()` |
| 74 inline validates | `$request->validate()` directly in controllers | Create FormRequest for each |

### 15.2 Frontend files with violations

| File | Violation | Fix |
|---|---|---|
| `storefront/pages/CartRecovery.tsx` | `import api` directly | Move to `cartService.recoverCart(token)` |
| `admin/pages/Login.tsx` | `import api` directly | Move to `authService.login(credentials)` |
| `admin/pages/ModulesPage.tsx` | `import api` directly | Move to `moduleService.ts` |
| All 21 storefront pages | Missing `<SEO />` | Add to every storefront page when touching |
| 222 `any` types | Untyped holes | Define interfaces in `src/types/`, fix on touch |

---

## 16. DOMAIN FACTS — MEMORIZE THESE

| Fact | Value |
|---|---|
| Monetary storage | `int` — paise for INR, cents for USD. NEVER float. |
| Inventory reservation TTL | `config('oms.inventory.reservation_timeout')` minutes |
| License cache TTL | `config('license.cache_duration')` seconds |
| License portal URL | `config('supplepro.license_portal_url')` |
| License HMAC key | `config('supplepro.license_secret_key')` |
| Low stock threshold | `config('inventory.low_stock_threshold')` |
| Module check | `$moduleManager->isEnabled('slug')` — method is `isEnabled()` not `enabled()` |
| API prefix | `/api/v1/` for all routes |
| Frontend API base URL | `import.meta.env.VITE_API_URL` |
| Currency header | `X-Currency` — auto-injected by the axios interceptor in api.ts |
| Request ID header | `X-Request-ID` — auto-injected by RequestIdMiddleware |
| Order payment state | `OrderState` enum |
| Order fulfillment state | `OrderStatus` enum — different from OrderState |
| Cart machine state | `CartStateMachine::STATE_*` constants |
| Valid ProductStatus enum | `App\Enums\ProductStatus` ONLY |
| FraudDetectionService result values | `'allow'`, `'review'`, `'block'` |
| CartStateMachine checkout constant | `CartStateMachine::STATE_CHECKOUT` (value is `'checkout'`, NOT `'locked'`) |

---

## 17. REFERENCE IMPLEMENTATIONS — COPY THESE, NOT THE DEBT

### ✅ USE THESE AS TEMPLATES:
- `app/Services/OrderService.php` — service pattern, DI, transaction, audit
- `app/Services/OrderStateMachine.php` — state machine pattern
- `app/Services/BrandService.php` — clean new service: strict_types, DI, audit, repository
- `app/Services/InventoryService.php` — config() usage, lockForUpdate()
- `core/Inventory/Services/InventoryService.php` — reservation flow
- `app/Repositories/BrandRepository.php` — repository pattern
- `app/Jobs/SendOrderConfirmationEmail.php` — job with failed() and $tries

### ❌ DO NOT COPY PATTERNS FROM THESE:
- `app/Http/Controllers/Api/ProductVariantController.php` — DB in controller, inline validate
- `app/Http/Controllers/Api/VariantImportExportController.php` — DB in controller
- `app/Http/Controllers/Admin/AttributeController.php` — DB transaction in controller
- `app/Services/PaymentService.php` — app() facades instead of DI
- `app/Services/Checkout/CheckoutSessionManager.php` — hardcoded status strings
- `core/Analytics/Services/AnalyticsService.php` — hardcoded status strings in queries
- Any controller in `Controllers/Admin/` — legacy pattern being phased out

---

## 18. FINAL RULES

> **Rule 1:** When you don't know where code belongs — look at the structure in Section 1 and match it.
>
> **Rule 2:** When you don't know what status value to use — look at Section 3 and use the Enum.
>
> **Rule 3:** When you're changing a model's status — stop. Call the StateMachine (Section 5).
>
> **Rule 4:** When you're writing a controller — it must use `StandardizesApiResponse`, `FormRequest`, call exactly one service method, and return via the trait methods.
>
> **Rule 5:** When you're writing a service — `declare(strict_types=1)`, constructor DI only, `DB::transaction()` for writes, inject `SecurityAuditService` if admin/payment.
>
> **Rule 6:** When you're writing frontend — define types first, put API calls in services/, no `any`, add `<SEO />` to every storefront page.
>
> **Rule 7:** When you don't know if something is L10 or L11 — look at Section 13. When in doubt, find the equivalent already in the project and match it exactly.
>
> **Rule 8:** When you are touching a file in the debt list (Section 15) — fix its violations. Do not leave the file in a worse state than you found it.
>
> **The correct reference implementations are:** `OrderService`, `BrandService`, `OrderStateMachine`, `InventoryService`, `SendOrderConfirmationEmail`.
> **They demonstrate:** strict_types, DI, transactions, enum usage, audit logging, and the repository pattern.
