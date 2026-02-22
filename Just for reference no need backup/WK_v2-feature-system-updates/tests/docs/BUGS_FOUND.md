# Bug Report - WaferKings E-commerce Platform

Generated from automated test analysis on: 2026-02-05

## Executive Summary

| Severity | Count | Status |
|----------|-------|--------|
| Critical | 3 | 🔴 Needs Immediate Fix |
| High | 3 | 🟠 Fix Before Deployment |
| Medium | 4 | 🟡 Should Fix Soon |
| Low | 3 | 🟢 Can Fix Later |

---

## 🔴 CRITICAL BUGS (Found by Tests)

### BUG-CRIT-01: XSS Vulnerability in Registration

**Severity:** Critical 🔴  
**Test:** `SecurityTest::test_xss_prevention_in_registration`  
**Status:** FAILED

### Description
The registration endpoint stores XSS payloads directly without sanitization.

### Evidence
```
Expected: <script>alert("xss")</script>
Not to contain: <script>
```

### Impact
- Stored XSS attacks possible
- User session hijacking
- Admin account compromise

### Fix Required
Sanitize user input before storing:
```php
$validated['name'] = strip_tags($validated['name']);
// Or use HTML Purifier
```

---

### BUG-CRIT-02: Authentication Bypass on Protected Routes

**Severity:** Critical 🔴  
**Test:** `SecurityTest::test_protected_endpoints_require_auth`  
**Status:** FAILED

### Description
The `/api/user/profile` endpoint returns 200 instead of 401 for unauthenticated requests.

### Evidence
```
Endpoint /api/user/profile should require auth
Failed asserting that 200 matches expected 401.
```

### Impact
- Unauthenticated users can access profile endpoints
- PII data exposure

### Fix Required
Ensure JWT middleware is applied to all user routes.

---

### BUG-CRIT-03: Invalid JWT Token Accepted

**Severity:** Critical 🔴  
**Test:** `SecurityTest::test_invalid_token_rejected`  
**Status:** FAILED

### Description
Invalid/malformed JWT tokens are being accepted instead of rejected.

### Evidence
```
Expected response status code [401] but received 200.
Authorization: Bearer invalid_token_here
```

### Impact
- Authentication bypass
- Session impersonation

---

## 🟠 HIGH PRIORITY BUGS

### BUG-HIGH-01: Return Routes Point to Non-Existent Methods

**Severity:** High 🟠  
**Location:** [api.php](backend/routes/api.php#L211-L212)  
**Test Reference:** TC-RET-01, TC-RET-02

### Description
Routes define methods that don't exist:

| Route | Expected Method | Actual Method |
|-------|-----------------|---------------|
| `GET /returns` | `index()` | `myReturns()` |
| `POST /returns` | `store()` | `requestReturn()` |

### Impact
- Returns API will throw 500 errors
- Users cannot create or view returns

### Fix
```php
Route::get('/', [CustomerReturnController::class, 'myReturns']);
Route::post('/orders/{order}', [CustomerReturnController::class, 'requestReturn']);
```

---

### BUG-HIGH-02: Order Model Missing Required Fields

**Severity:** High 🟠  
**Test:** Multiple PaymentTest and ReturnTest failures

### Description
Order creation fails due to NOT NULL constraint on `gst_amount`:
```
SQLSTATE[23000]: Integrity constraint violation: 19 NOT NULL constraint 
failed: orders.gst_amount
```

### Impact
- Orders cannot be created manually
- Test data setup fails

---

### BUG-HIGH-03: Checkout Does Not Use Address Model

**Severity:** High 🟠  
**Test:** `ShippingTest` - All tests failed

### Description
Checkout endpoint requires manual shipping details instead of `address_id`:
```json
{
  "shipping_name": "required",
  "shipping_email": "required",
  "shipping_phone": "required",
  "shipping_address_line1": "required",
  "shipping_city": "required",
  "shipping_state": "required",
  "shipping_pincode": "required"
}
```

The Address model exists but isn't used by checkout.

### Impact
- Users must re-enter address every checkout
- Address book feature is disconnected from checkout

---

## Summary

After analyzing the codebase against the test suite in `ecommerce_test_suite_razorpay.md`, the following potential bugs and issues were identified:

---

## BUG-001: Payment verification returns wrong status code

**Severity:** Medium  
**Location:** [CheckoutController.php](backend/app/Http/Controllers/CheckoutController.php#L258-L263)  
**Test Reference:** TC-RZP-11

### Description
When payment signature verification fails, the endpoint returns HTTP 422 (Unprocessable Entity) but should return HTTP 400 (Bad Request) for security-related failures.

### Current Behavior
```php
return response()->json([
    'success' => false,
    'message' => 'Payment verification failed. Invalid signature.',
], 422);
```

### Expected Behavior
Should return HTTP 400 as this is a security violation (tampered data), not a validation error.

### Impact
- Inconsistent API response codes
- May affect frontend error handling

---

## BUG-002: Order access returns 404 instead of 403

**Severity:** Low  
**Location:** [OrderController.php](backend/app/Http/Controllers/OrderController.php#L42-L47)  
**Test Reference:** TC-OMS-05

### Description
When a user tries to access another user's order, the API returns 404 (Not Found) instead of 403 (Forbidden).

### Current Behavior
```php
if ($order->user_id !== auth()->id()) {
    return response()->json([
        'success' => false,
        'message' => 'Order not found',
    ], 404);
}
```

### Recommendation
This could be intentional for security (information hiding), but should be documented. Alternatively, return 403 for authenticated users trying to access resources they don't own.

---

## BUG-002A: Shipping threshold mismatch between code and spec

**Severity:** High  
**Location:** [shipping.php](backend/config/shipping.php#L50) and [CheckoutController.php](backend/app/Http/Controllers/CheckoutController.php#L318)  
**Test Reference:** TC-SHIP-01

### Description
There's a major mismatch between the test specification and the implemented shipping logic:

| Setting | Test Spec (ecommerce_test_suite_razorpay.md) | Actual Code |
|---------|----------------------------------------------|-------------|
| Free shipping threshold | ₹999 | ₹500 |
| Flat shipping rate | ₹49 | ₹50 |

### Code Evidence
**config/shipping.php:**
```php
'free_shipping_threshold' => env('FREE_SHIPPING_THRESHOLD', 500),
```

**CheckoutController.php:**
```php
$shipping = $subtotal >= 500 ? 0 : 50;
```

### Test Spec (ecommerce_test_suite_razorpay.md):
```
- Free shipping above ₹999
- Flat shipping ₹49 below ₹999
```

### Impact
- All shipping-related tests will fail
- Business logic doesn't match requirements
- Customer expectations may be incorrect

### Fix Required
Update CheckoutController to use config values:
```php
$freeThreshold = config('shipping.free_shipping_threshold', 999);
$flatRate = config('shipping.flat_rate', 49);
$shipping = $subtotal >= $freeThreshold ? 0 : $flatRate;
```

---

## BUG-003: Cart validate endpoint doesn't return shipping cost

**Severity:** Medium  
**Location:** [CartService.php](backend/app/Services/CartService.php#L387-L393)  
**Test Reference:** TC-TOTAL-01, TC-SHIP-01

### Description
The `validateForCheckout` method returns totals but doesn't include shipping cost calculation, which is only done in `CheckoutController::calculateShipping()`.

### Current Behavior
```php
'totals' => [
    'subtotal' => round($subtotal, 2),
    'gst' => round($totalGst, 2),
    'total' => round($subtotal + $totalGst, 2),  // Missing shipping
    'item_count' => ...,
],
```

### Expected Behavior
The validate endpoint should also return shipping cost so the frontend can display accurate totals before checkout.

### Recommendation
```php
$shipping = $subtotal >= 500 ? 0 : 50;
'totals' => [
    'subtotal' => round($subtotal, 2),
    'gst' => round($totalGst, 2),
    'shipping' => $shipping,
    'total' => round($subtotal + $totalGst + $shipping, 2),
    ...
],
```

---

## BUG-004: Missing `shipping` in cart format response

**Severity:** Medium  
**Location:** [CartController.php](backend/app/Http/Controllers/CartController.php#L241-L262)  
**Test Reference:** TC-TOTAL-03

### Description
The `formatCart` method in CartController doesn't include shipping calculation.

### Current Response
```php
return [
    'id' => $cart->id,
    'subtotal' => $cart->subtotal,
    'total_gst' => $cart->total_gst,
    'total' => $cart->total,  // Doesn't include shipping
    ...
];
```

### Expected
Should include `shipping` field for frontend display.

---

## BUG-005: Returns endpoint path inconsistency

**Severity:** Low  
**Location:** [api.php](backend/routes/api.php#L208-L215) vs [CustomerReturnController.php](backend/app/Http/Controllers/CustomerReturnController.php)  
**Test Reference:** TC-RET-01

### Description
The `store` method in CustomerReturnController expects `order_id` in request body, but the API design shows it could be passed as route parameter.

### Current Route
```php
Route::post('/', [CustomerReturnController::class, 'store']);
```

### Controller Method
The controller's `store` method doesn't exist - instead there's `requestReturn` which takes `Order $order` as route parameter.

### Recommendation
Verify the intended API design and ensure consistency between routes and controller methods.

---

## BUG-006: Potential race condition in stock deduction

**Severity:** High  
**Location:** [PaymentService.php](backend/app/Services/PaymentService.php) (suspected)  
**Test Reference:** P0-E2E-05

### Description
While there are stock checks during cart operations, there's potential for overselling if multiple users complete payment simultaneously for the same low-stock item.

### Recommendation
- Use database transactions with row-level locking
- Implement inventory reservation during checkout init
- Verify stock again during payment verification before decrementing

---

## BUG-007: Return routes point to non-existent controller methods

**Severity:** Critical  
**Location:** [api.php](backend/routes/api.php#L211-L212) vs [CustomerReturnController.php](backend/app/Http/Controllers/CustomerReturnController.php)  
**Test Reference:** TC-RET-01, TC-RET-02

### Description
The routes define methods that don't exist in the controller:

| Route Definition | Expected Method | Actual Method |
|------------------|-----------------|---------------|
| `Route::get('/', ...'index')` | `index()` | `myReturns()` |
| `Route::post('/', ...'store')` | `store()` | `requestReturn()` |

### Routes (api.php lines 211-212):
```php
Route::get('/', [CustomerReturnController::class, 'index']);
Route::post('/', [CustomerReturnController::class, 'store']);
```

### Controller (CustomerReturnController.php):
```php
public function requestReturn(Request $request, Order $order): JsonResponse  // Line 44
public function myReturns(Request $request): JsonResponse  // Line 100
```

### Impact
- **Critical:** Returns API endpoints will throw 500 errors (Method not found)
- Users cannot create returns
- Users cannot view their returns

### Fix Required
Either update routes:
```php
Route::get('/', [CustomerReturnController::class, 'myReturns']);
Route::post('/orders/{order}', [CustomerReturnController::class, 'requestReturn']);
```

Or rename controller methods to match routes.

---

## BUG-008: Webhook event ID collision potential

**Severity:** Low  
**Location:** [WebhookController.php](backend/app/Http/Controllers/WebhookController.php#L44-L47)  
**Test Reference:** TC-RZP-32

### Description
The unique event ID is constructed as `{$event}_{$eventId}`, but if `$eventId` is null (edge case), it uses `uniqid()` which could cause issues with idempotency checks.

### Current Code
```php
$eventId = $request->input('payload.payment.entity.id') 
    ?? $request->input('payload.order.entity.id')
    ?? $request->input('payload.refund.entity.id')
    ?? uniqid('webhook_');

$uniqueEventId = "{$event}_{$eventId}";
```

### Concern
Using `uniqid()` as fallback means retried webhooks with missing IDs won't be detected as duplicates.

---

## BUG-009: Address validation missing pincode length check in some requests

**Severity:** Low  
**Location:** Various request validators  
**Test Reference:** TC-ADDR (Address validation)

### Description
The pincode validation may not consistently enforce 6-digit format across all endpoints (checkout vs address management).

### Recommendation
Create a shared validation rule for pincode: `'pincode' => 'required|string|size:6|regex:/^[1-9][0-9]{5}$/'`

---

## BUG-010: Order pagination response structure inconsistency

**Severity:** Low  
**Location:** [OrderController.php](backend/app/Http/Controllers/OrderController.php#L13-L33)  
**Test Reference:** TC-HIST-01

### Description
Order list endpoint wraps orders in `data.orders` and pagination separately, but other list endpoints use Laravel's default `data.data` structure with embedded pagination.

### Current Response
```php
'data' => [
    'orders' => $orders->items(),
    'pagination' => [...],
],
```

### Other Endpoints
```php
'data' => $returns  // Uses paginate() directly
```

### Impact
Inconsistent API response structure requires different frontend handling.

---

## Test Coverage Gaps Identified

### Missing Tests (Backend)
1. ❌ Coupon/discount application tests (TC-CHK-04 to TC-CHK-07)
2. ❌ Refund processing via Razorpay (TC-RZP-50 to TC-RZP-52)
3. ❌ Newsletter subscription (TC-MKT-10)
4. ❌ CMS page management tests (TC-CMS-01 to TC-CMS-03)
5. ❌ Fraud detection edge cases

### Missing Tests (Frontend)
1. ❌ Accessibility tests (TC-A11Y-01, TC-A11Y-02)
2. ❌ Cross-browser compatibility tests (TC-COMP-01, TC-COMP-02)
3. ❌ Performance/load tests (TC-PERF-01 to TC-PERF-03)

---

## Recommendations

### High Priority
1. Add inventory locking mechanism for checkout (BUG-006)
2. Fix cart validation to include shipping (BUG-003)
3. Fix route/method naming inconsistency (BUG-007)

### Medium Priority
1. Standardize API response structures (BUG-010)
2. Add missing coupon/discount tests
3. Add shipping calculation to cart response (BUG-004)

### Low Priority
1. Review security-related status codes (BUG-001)
2. Document order access control behavior (BUG-002)
3. Improve webhook idempotency handling (BUG-008)

---

## Next Steps

1. Create fix branches for each high-priority bug
2. Add integration tests for identified gaps
3. Run full test suite after fixes
4. Conduct load testing before production deployment
