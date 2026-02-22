# Production eCommerce Testing Pack

This document consolidates the **current automated tests** in `/tests` and defines a **complete production testing pack** for the WaferKings eCommerce platform (React + Laravel + Razorpay + shipping webhooks). It is built to be runnable and practical for a startup team.

---

## 0) Current Test Inventory (Already Implemented)

### Backend Feature Tests (PHPUnit)
| File | Focus (from test docblocks / setup) |
| --- | --- |
| `tests/backend/Feature/AuthTest.php` | Auth flows: register, login, logout, protected route access, rate limiting. |
| `tests/backend/Feature/AddressTest.php` | Address CRUD + default handling. |
| `tests/backend/Feature/CartTest.php` | Cart add/update/remove/stock limits + guest/auth behaviors. |
| `tests/backend/Feature/CheckoutTest.php` | Checkout init/validation and order creation. |
| `tests/backend/Feature/PaymentTest.php` | Razorpay payment flows, verify signature, webhook-like behavior. |
| `tests/backend/Feature/OrderTest.php` | Orders list/detail and status transitions. |
| `tests/backend/Feature/ReturnTest.php` | Return eligibility and return request flows. |
| `tests/backend/Feature/RefundTest.php` | Refund initiation scenarios. |
| `tests/backend/Feature/ShippingTest.php` | Shipping rate calculations & tracking flows. |
| `tests/backend/Feature/AdminTest.php` | Admin access control + product management. |
| `tests/backend/Feature/SecurityTest.php` | Protected routes, SQLi/XSS resistance, rate limiting. |
| `tests/backend/Feature/APIValidationTest.php` | Response codes, pagination, validation behaviors. |
| `tests/backend/Feature/CMSTest.php` | CMS page presence + contact form validation. |
| `tests/backend/Feature/CouponTest.php` | Coupon flows (currently treated as not implemented / error responses). |
| `tests/backend/Feature/FullCheckoutFlowTest.php` | End-to-end checkout API flow with cart → checkout → payment. |

### Backend Unit Tests (PHPUnit)
| File | Focus |
| --- | --- |
| `tests/backend/Unit/CartCalculationTest.php` | Cart subtotal calculations. |
| `tests/backend/Unit/GSTCalculationTest.php` | GST calculation logic. |

### Frontend Tests
| File | Focus |
| --- | --- |
| `tests/frontend/Unit/authStore.test.ts` | Auth store unit tests (register/login behaviors). |
| `tests/frontend/Unit/cartStore.test.ts` | Cart store unit tests (add/update/quantity). |
| `tests/frontend/E2E/checkout.spec.ts` | Playwright E2E checkout flow. |

---

# A) Test Strategy

## 1. Scope (In / Out)
**In Scope**
- React SPA user flows (browse → cart → checkout → payment → order confirmation).
- API flows for catalog, cart, checkout, auth, orders, returns.
- Admin + OMS + IT endpoints, access control, and data integrity.
- Razorpay payment verification, webhook resilience, idempotency.
- Shipping webhooks (Delhivery, Shiprocket), shipment tracking.
- Security and performance for JWT and admin endpoints.

**Out of Scope (for now)**
- Native mobile apps (if any).
- Legacy systems not exposed via `/api`.
- Non-existent coupons/discounts (validate “not supported” responses only).
- Email/SMS provider vendor testing (only webhook receipt/format validation).

## 2. Test Types
- **Functional:** API contract + UI behavior.
- **Integration:** Payment + shipping webhook flows; DB state changes.
- **API:** Postman/Newman suites for all endpoints.
- **E2E:** Core user paths and critical admin/OMS workflows.
- **Security:** JWT abuse, access control, rate limiting, injection attacks.
- **Performance:** k6/JMeter throughput for catalog/cart/checkout/webhooks.
- **Compatibility:** Browser matrix (Chrome/Firefox/Safari latest).
- **Accessibility:** Basic a11y checks (forms, labels, keyboard focus).
- **UAT:** Business signoff for payments, shipping, and returns.

## 3. Environments
- **Local/Dev:** Fast feedback, mocked Razorpay + shipping webhooks.
- **Staging:** Full integrations with Razorpay/ship providers (test keys), production-like DB.
- **Production (Post-deploy):** P0 smoke + payment verification in limited scope.

## 4. Entry / Exit Criteria
**Entry Criteria**
- API routes available under `/api` and seeded data present.
- Test user accounts + admin roles created.
- Razorpay test keys configured.

**Exit Criteria**
- P0 suite passes (all critical flows).
- No open Critical/High defects for payment, checkout, auth, or orders.
- Known issues documented with business signoff.

## 5. Risk-based Priorities (P0/P1/P2)
- **P0:** Payments + checkout + auth + order creation + shipping calculations.
- **P1:** Returns, admin workflows, refunds, OMS, webhooks.
- **P2:** CMS, analytics dashboards, IT admin.

## 6. Defect Severity / Priority Matrix
| Severity | Definition | Priority Guidance |
| --- | --- | --- |
| S1 Critical | Checkout/payment blocked, data loss, security breach | P0 (block release) |
| S2 High | Core flow degraded, incorrect totals/orders | P0/P1 |
| S3 Medium | Non-critical feature failing, limited workaround | P1/P2 |
| S4 Low | Cosmetic or minor UI issues | P2 |

---

# B) Requirements-to-Test Traceability

**Legend:** Module → API endpoints → Key test objectives

| Module | Endpoints | Key Test Objectives |
| --- | --- | --- |
| Health/Status | `GET /api/health`, `GET /api/modules/status`, `GET /api/modules/{moduleKey}/check` | Verify service health, module readiness, correct status codes. |
| Catalog | `GET /api/products`, `GET /api/products/{id}` | Pagination, filters, product detail integrity, 404s. |
| CMS/Pages | `GET /api/pages/menu`, `GET /api/pages/{slug}` | Menu ordering, published/unpublished behavior, 404 for missing. |
| Auth | `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/refresh`, `POST /api/auth/logout`, `GET /api/auth/me` | JWT issuance, refresh, logout invalidation, profile retrieval. |
| Cart | `GET /api/cart`, `POST /api/cart/items`, `PATCH /api/cart/items/{productId}`, `DELETE /api/cart/items/{productId}`, `DELETE /api/cart`, `POST /api/cart/merge`, `POST /api/cart/validate`, `GET /api/cart/recover/{token}` | Add/update/remove, guest cart, merge, validation errors, cart recovery token. |
| Checkout | `POST /api/checkout/init`, `POST /api/checkout/verify` | Shipping calculation, order creation, Razorpay signature verification. |
| Orders/User | `GET /api/orders`, `GET /api/orders/{order}` | User order list/detail, access control. |
| Profile/Address | `GET/PUT /api/profile`, `PUT /api/profile/password`, `GET/POST/PUT/PATCH/DELETE /api/addresses` | CRUD, default address, password validation. |
| Returns (User) | `GET /api/returns`, `POST /api/returns`, `GET /api/returns/check-eligibility/{order}`, `GET /api/returns/{returnRequest}`, `POST /api/returns/{returnRequest}/cancel` | Eligibility window, product returnable, no duplicate returns. |
| Admin Products | `GET /api/admin/products`, `POST /api/admin/products`, `PUT/PATCH/DELETE` | CRUD, status toggles, stock updates. |
| Admin Orders/Refunds | `GET /api/admin/orders`, `PATCH /api/admin/orders/{order}/status`, `GET/POST /api/admin/refunds` | Status transitions, refund initiation. |
| Admin Returns | `GET /api/admin/returns`, `POST /api/admin/returns/{returnRequest}/approve/reject/receive/qc/complete` | Workflow transitions, note logging. |
| Admin CMS/Shipping | `GET/POST/PUT/DELETE /api/admin/pages`, `POST /api/admin/pages/reorder`, shipping endpoints | Content lifecycle, shipping rate config, shipment tracking. |
| Fraud & Analytics | `GET /api/admin/fraud/*`, `GET /api/admin/analytics/payments/*` | Access control, data shape, pagination filters. |
| OMS | `GET/PATCH/POST /api/oms/orders*`, `PATCH /api/oms/shipments/{shipment}/status` | Operational status updates, timeline. |
| IT | `GET/POST /api/it/licenses*`, `GET /api/it/dashboard` | Access control, license state transitions. |
| Webhooks | `POST /api/webhook/razorpay`, `POST /api/webhook/shipping/delhivery`, `POST /api/webhook/shipping/shiprocket` | Signature verification, idempotency, retries. |

---

# C) Full Test Case Suite (Detailed)

> **Format:** ID | Priority | Type | Endpoint/UI area | Preconditions | Steps | Expected Result

## 1. Public + Health
| ID | Priority | Type | Endpoint/UI | Preconditions | Steps | Expected Result |
| --- | --- | --- | --- | --- | --- | --- |
| PUB-01 | P1 | API | `GET /api/health` | None | Call endpoint | **200**, JSON `{status: "ok"}` or equivalent health payload. |
| PUB-02 | P1 | API | `GET /api/modules/status` | None | Call endpoint | **200** with module list + statuses. |
| PUB-03 | P1 | API | `GET /api/modules/{moduleKey}/check` | None | Call valid + invalid moduleKey | **200** for valid, **404** for invalid. |

## 2. Catalog / CMS
| ID | Priority | Type | Endpoint/UI | Preconditions | Steps | Expected Result |
| --- | --- | --- | --- | --- | --- | --- |
| CAT-01 | P1 | API | `GET /api/products` | Seed products | Call list | **200**, array of products, pagination fields if supported. |
| CAT-02 | P1 | API | `GET /api/products/{id}` | Valid product | Call detail | **200**, product fields present (id, name, price, stock). |
| CAT-03 | P1 | API | `GET /api/products/{id}` | Invalid id | Call detail | **404** not found. |
| CMS-01 | P2 | API | `GET /api/pages/menu` | Pages exist | Call endpoint | **200**, ordered menu items. |
| CMS-02 | P2 | API | `GET /api/pages/{slug}` | Page exists | Call valid slug | **200**, content present. |
| CMS-03 | P2 | API | `GET /api/pages/{slug}` | Page missing | Call invalid slug | **404**. |

## 3. Auth / JWT
| ID | Priority | Type | Endpoint/UI | Preconditions | Steps | Expected Result |
| --- | --- | --- | --- | --- | --- | --- |
| AUTH-01 | P0 | API | `POST /api/auth/register` | None | Register valid user | **201**, JSON includes `data.user` and `access_token`. |
| AUTH-02 | P1 | API | `POST /api/auth/register` | Existing email | Submit duplicate email | **422**, validation errors. |
| AUTH-03 | P0 | API | `POST /api/auth/login` | Existing user | Login valid | **200**, JWT token returned. |
| AUTH-04 | P1 | API | `POST /api/auth/login` | None | Wrong password | **401**, error message. |
| AUTH-05 | P0 | API | `POST /api/auth/refresh` | Valid JWT | Refresh token | **200**, new JWT, old invalidated (if rotating). |
| AUTH-06 | P0 | API | `POST /api/auth/logout` | Authenticated | Logout | **200**, token invalidated. |
| AUTH-07 | P0 | API | `GET /api/auth/me` | Authenticated | Fetch profile | **200**, user payload. |
| AUTH-08 | P1 | API | `GET /api/auth/me` | No token | Call endpoint | **401** unauthorized. |

## 4. Cart
| ID | Priority | Type | Endpoint/UI | Preconditions | Steps | Expected Result |
| --- | --- | --- | --- | --- | --- | --- |
| CART-01 | P0 | API | `POST /api/cart/items` | In-stock product | Add product | **200/201**, cart updated, item qty set. |
| CART-02 | P0 | API | `PATCH /api/cart/items/{productId}` | Item in cart | Update qty | **200**, updated qty + totals. |
| CART-03 | P0 | API | `DELETE /api/cart/items/{productId}` | Item in cart | Remove item | **200/204**, item removed. |
| CART-04 | P1 | API | `POST /api/cart/items` | Out-of-stock product | Add product | **409** or **422** with stock error. |
| CART-05 | P1 | API | `POST /api/cart/validate` | Cart items | Validate cart | **200**, returns validation details. |
| CART-06 | P0 | API | `GET /api/cart/recover/{token}` | Valid recovery token | Fetch cart | **200**, recovered cart items. |
| CART-07 | P1 | API | `GET /api/cart/recover/{token}` | Invalid token | Fetch cart | **404** or **410** (expired). |
| CART-08 | P0 | API | `POST /api/cart/merge` | Guest cart + logged-in user | Merge carts | **200**, items merged, qty summed. |

## 5. Checkout + Shipping Rules
| ID | Priority | Type | Endpoint/UI | Preconditions | Steps | Expected Result |
| --- | --- | --- | --- | --- | --- | --- |
| CHK-01 | P0 | API | `POST /api/checkout/init` | Valid cart + address | Init checkout | **200**, order + Razorpay order id + amount. |
| CHK-02 | P0 | API | `POST /api/checkout/verify` | Valid Razorpay signature | Verify payment | **200**, payment status updated to paid. |
| CHK-03 | P1 | API | `POST /api/checkout/verify` | Invalid signature | Verify payment | **400/422**, payment remains pending. |
| SHIP-01 | P0 | API | `POST /api/checkout/init` | Cart subtotal ₹499 | Init checkout | **200**, shipping = ₹50. |
| SHIP-02 | P0 | API | `POST /api/checkout/init` | Cart subtotal ₹500 | Init checkout | **200**, shipping = ₹0. |
| SHIP-03 | P0 | API | `POST /api/checkout/init` | Cart subtotal ₹501 | Init checkout | **200**, shipping = ₹0. |

## 6. Razorpay Payment + Webhooks
| ID | Priority | Type | Endpoint/UI | Preconditions | Steps | Expected Result |
| --- | --- | --- | --- | --- | --- | --- |
| RZP-01 | P0 | API | `POST /api/checkout/init` | Valid cart | Create payment order | **200**, `data.razorpay.order_id`, amount in paise. |
| RZP-02 | P0 | API | `POST /api/checkout/verify` | Payment success | Verify signature | **200**, order marked paid, payment_status `paid`. |
| RZP-03 | P0 | API | `POST /api/checkout/verify` | Payment failed/cancelled | Use invalid payment id | **400/422**, payment_status remains `pending` or `failed`. |
| RZP-04 | P1 | API | `POST /api/webhook/razorpay` | Valid webhook signature | Send `payment.captured` | **200**, idempotent update applied once. |
| RZP-05 | P1 | API | `POST /api/webhook/razorpay` | Duplicate webhook | Send same event twice | **200**, no duplicate state transitions. |
| RZP-06 | P1 | API | `POST /api/webhook/razorpay` | Invalid signature | Send bad signature | **401/403**, ignored. |
| RZP-07 | P1 | UI | Payment button | Simulate double-click | **200**, only one order/payment created (idempotency). |

## 7. Orders + State Machine
| ID | Priority | Type | Endpoint/UI | Preconditions | Steps | Expected Result |
| --- | --- | --- | --- | --- | --- | --- |
| ORD-01 | P0 | API | `GET /api/orders` | Auth user | Fetch list | **200**, only user’s orders. |
| ORD-02 | P0 | API | `GET /api/orders/{order}` | Auth user | Fetch order | **200**, order details + items. |
| ORD-03 | P1 | API | `PATCH /api/admin/orders/{order}/status` | Admin | Transition `pending → processing → authorized → paid` | **200**, valid transitions allowed. |
| ORD-04 | P1 | API | `PATCH /api/admin/orders/{order}/status` | Admin | Try invalid `failed → paid` | **409/422**, transition blocked. |
| ORD-05 | P1 | API | `PATCH /api/admin/orders/{order}/status` | Admin | Create new payment attempt after failed | **200**, new payment link allowed. |

## 8. Returns (User)
| ID | Priority | Type | Endpoint/UI | Preconditions | Steps | Expected Result |
| --- | --- | --- | --- | --- | --- | --- |
| RET-01 | P1 | API | `GET /api/returns/check-eligibility/{order}` | Delivered order within 7 days | Call endpoint | **200**, `eligible: true`. |
| RET-02 | P1 | API | `GET /api/returns/check-eligibility/{order}` | Delivered order > 7 days | Call endpoint | **200**, `eligible: false`, reason window expired. |
| RET-03 | P1 | API | `POST /api/returns` | Order not delivered | Create return | **409/422**, not eligible. |
| RET-04 | P1 | API | `POST /api/returns` | Product `is_returnable=false` | Create return | **409/422**, not eligible. |
| RET-05 | P1 | API | `POST /api/returns` | Existing active return | Create return again | **409**, duplicate return blocked. |

## 9. Admin + Role-Based Access
| ID | Priority | Type | Endpoint/UI | Preconditions | Steps | Expected Result |
| --- | --- | --- | --- | --- | --- | --- |
| RBAC-01 | P0 | API | Admin endpoints | Login as user (non-admin) | Call `/api/admin/*` | **403** forbidden. |
| RBAC-02 | P0 | API | OMS endpoints | Login as user | Call `/api/oms/*` | **403** forbidden. |
| RBAC-03 | P0 | API | IT endpoints | Login as user | Call `/api/it/*` | **403** forbidden. |
| ADM-01 | P1 | API | `GET /api/admin/dashboard` | Admin | Call endpoint | **200**, dashboard data. |
| ADM-02 | P1 | API | `POST /api/admin/products` | Admin | Create product | **201**, product created. |
| ADM-03 | P1 | API | `PATCH /api/admin/products/{product}/stock` | Admin | Update stock | **200**, stock updated. |

## 10. Fraud & Analytics (Admin)
| ID | Priority | Type | Endpoint/UI | Preconditions | Steps | Expected Result |
| --- | --- | --- | --- | --- | --- | --- |
| FRD-01 | P1 | API | `GET /api/admin/fraud/dashboard` | Admin | Call endpoint | **200**, fraud metrics. |
| FRD-02 | P1 | API | `POST /api/admin/fraud/block` | Admin | Block entity with invalid payload | **422**, validation errors. |
| FRD-03 | P1 | API | `DELETE /api/admin/fraud/blocked/{blockedEntity}` | Admin | Remove block | **200/204**, block removed. |
| ANL-01 | P2 | API | `GET /api/admin/analytics/payments/dashboard` | Admin | Call endpoint | **200**, analytics payload. |

## 11. Shipping Webhooks + Tracking
| ID | Priority | Type | Endpoint/UI | Preconditions | Steps | Expected Result |
| --- | --- | --- | --- | --- | --- | --- |
| SHIP-04 | P1 | API | `POST /api/webhook/shipping/delhivery` | Valid webhook | Send shipment update | **200**, order shipment status updated. |
| SHIP-05 | P1 | API | `POST /api/webhook/shipping/shiprocket` | Valid webhook | Send shipment update | **200**, order shipment status updated. |
| SHIP-06 | P1 | API | `GET /api/track/{orderId}` | Order with shipment | Track order | **200**, tracking status. |
| SHIP-07 | P1 | API | `POST /api/admin/shipping/shipments/{shipment}/cancel` | Admin | Cancel shipment | **200**, status updated. |

## 12. Coupons (Not Implemented)
| ID | Priority | Type | Endpoint/UI | Preconditions | Steps | Expected Result |
| --- | --- | --- | --- | --- | --- | --- |
| CPN-01 | P1 | API | `POST /api/checkout/apply-coupon` | Any cart | Apply coupon | **404/405**, coupons not supported. |
| CPN-02 | P1 | API | `POST /api/checkout/remove-coupon` | Any cart | Remove coupon | **404/405**, coupons not supported. |
| CPN-03 | P2 | UI | Cart/Checkout UI | None | Open cart/checkout UI | Coupon input is **not present** or shows **“Coming soon”**. |

---

# D) P0 Release Suite (Minimal, Pre-Deploy)

**Run only these before every deploy:**
1. AUTH-01, AUTH-03, AUTH-06, AUTH-07
2. CART-01, CART-02, CART-03
3. CHK-01, SHIP-01, SHIP-02
4. RZP-01, RZP-02, RZP-04 (happy path webhook)
5. ORD-01, ORD-02
6. RBAC-01
7. PUB-01

---

# E) API Test Pack (Postman/Newman)

## Suggested Postman Collection Structure
```
WaferKings API
├── 00_Health
├── 01_Public
├── 02_Auth
├── 03_Catalog
├── 04_Cart
├── 05_Checkout
├── 06_Orders
├── 07_Returns
├── 08_Admin
├── 09_OMS
├── 10_IT
├── 11_Webhooks
└── 12_Analytics_Fraud
```

## Sample Requests + Assertions (Examples)
**Auth: Login**
- **Request:** `POST /api/auth/login`
- **Body:** `{ "email": "user@test.com", "password": "Password123!" }`
- **Assertions:**
  - Status **200**
  - `data.access_token` exists
  - `data.user.email` matches

**Cart: Add Item**
- **Request:** `POST /api/cart/items`
- **Body:** `{ "product_id": 1, "quantity": 2 }`
- **Assertions:**
  - Status **200/201**
  - `data.cart.items[0].quantity == 2`

**Checkout: Verify Payment**
- **Request:** `POST /api/checkout/verify`
- **Body:** `{ "razorpay_order_id": "...", "razorpay_payment_id": "...", "razorpay_signature": "..." }`
- **Assertions:**
  - Status **200**
  - `data.order.payment_status == "paid"`

## Newman CI Guidance
```bash
newman run WaferKings.postman_collection.json \
  --environment staging.postman_environment.json \
  --reporters cli,junit \
  --reporter-junit-export newman-results.xml
```

---

# F) E2E Automation Plan

**Recommendation:** Playwright (already used) for React SPA.

## P0 E2E Pseudo-tests
1. **Guest checkout (COD / Razorpay mock)**
   - Browse products → add to cart → checkout → complete payment → order confirmation.
2. **Auth + Cart merge**
   - Guest add items → login/register → cart merge → verify quantities.
3. **Payment failure handling**
   - Simulate Razorpay failure → verify error message + retry option.
4. **Returns eligibility**
   - Login → view orders → initiate return for delivered order within 7 days.

## Razorpay Strategy
- Mock Razorpay SDK responses in test environment.
- Use a test-mode webhook replay with deterministic payloads.
- Avoid real payment interactions in CI.

---

# G) Performance + Security Checklists

## Performance (k6/JMeter Ideas)
- **Products list:** 500 RPS for `GET /api/products`.
- **Cart add/update:** 200 RPS mixed operations.
- **Checkout init:** 50 RPS with DB order creation.
- **Webhook ingestion:** burst test with duplicate events (idempotency).

## Security (OWASP-Relevant)
- **JWT abuse:** expired token, tampered token, replayed refresh.
- **Access control:** verify RBAC for admin/OMS/IT endpoints.
- **Injection:** SQLi through `search`, `filter`, address fields.
- **XSS:** script payloads in registration/profile updates.
- **Rate limits:** login + checkout initiation.
- **Webhook signature verification:** invalid signature must return **401/403**.

---

# Notes & Constraints
- **Coupons are NOT implemented:** tests should expect **404/405** or relevant error.
- **Shipping rule:** free shipping if subtotal ≥ ₹500, else ₹50.
- **Returns:** 7-day window from `delivered_at`, order must be delivered, product must be returnable, and no active return requests.
- **Order payment state machine:** valid transitions only; no `failed → paid` without new attempt.

---

# H) Execution Plan (Required Order)

> **Order:** P0 Release Suite → full backend PHPUnit → frontend unit → Playwright E2E → Postman/Newman → security/performance checklists.

## Step 1: P0 Release Suite
- **Prerequisites:** API + DB up, test Razorpay keys configured, seed products (₹100–₹600), test user and admin accounts exist.
- **Exact tests to run:** AUTH-01, AUTH-03, AUTH-06, AUTH-07; CART-01, CART-02, CART-03; CHK-01, SHIP-01, SHIP-02; RZP-01, RZP-02, RZP-04; ORD-01, ORD-02; RBAC-01; PUB-01.
- **Required test data:** 2 products (₹199, ₹600), user account, admin account, valid address.
- **Pass criteria:** 100% pass; no S1/S2 defects; payment and checkout totals correct; shipping boundary behavior correct.

## Step 2: Full Backend PHPUnit
- **Prerequisites:** PHP/Laravel test DB, `php artisan test` ready; seeded users/products/orders; storage/mail fakes allowed.
- **Exact tests to run:** All backend suites matching IDs listed in this pack (AUTH-*, CART-*, CHK-*, RZP-*, ORD-*, RET-*, SHIP-*, ADM-*, RBAC-*, SEC-*, API-*, CMS-*).
- **Required test data:** Factories in tests (users, products, orders), admin user, delivered order for returns.
- **Pass criteria:** 100% pass; only known, documented skips allowed with explicit owner + ETA.

## Step 3: Frontend Unit (Vitest)
- **Prerequisites:** Node deps installed; API mocks configured.
- **Exact tests to run:** AUTH-01/02/03 unit equivalents; CART-01/02/03 unit equivalents (from frontend tests).
- **Required test data:** Mocked auth responses; mocked cart payloads.
- **Pass criteria:** 100% pass; no regressions in auth/cart state handling.

## Step 4: Playwright E2E
- **Prerequisites:** Frontend + backend running; seeded products; stable test selectors.
- **Exact tests to run:** P0 E2E (Guest checkout, Auth + Cart merge, Payment failure handling, Returns eligibility).
- **Required test data:** Product catalog, valid address, test user.
- **Pass criteria:** 100% pass; checkout completion and order confirmation verified.

## Step 5: Postman/Newman
- **Prerequisites:** Postman collection + environment; API base URL; test tokens/keys.
- **Exact tests to run:** Health, Auth, Catalog, Cart, Checkout, Orders, Returns, Admin, OMS, IT, Webhooks.
- **Required test data:** User/admin/OMS/IT accounts, products, orders.
- **Pass criteria:** 100% pass on critical collections; no contract breakage.

## Step 6: Security/Performance Checklists
- **Prerequisites:** Test/staging environment; rate limits configured; webhook signing secrets available.
- **Exact tests to run:** OWASP checks listed in section G + performance baselines.
- **Required test data:** Access tokens; webhook payload samples; load test scripts.
- **Pass criteria:** No critical security gaps; performance baseline not worse than last release.

---

# I) Production Readiness Gaps + Additional Tests

## Identified Gaps
1. **Cron/Queue verification** on Hostinger/shared hosting (delayed jobs and webhook processing).
2. **Webhook replay + out-of-order events** (idempotency + late delivery handling).
3. **Concurrency/stock race conditions** (two users buying last stock).
4. **Double payment attempt handling** at API level (duplicate verify + duplicate webhook).
5. **UI clarity for coupons not implemented** (hide coupon input or show “Coming soon”).

## Additional Test Cases (New IDs)
| ID | Priority | Type | Endpoint/UI | Preconditions | Steps | Expected Result |
| --- | --- | --- | --- | --- | --- | --- |
| ASYNC-01 | P0 | Integration | Queue/Cron | Cron/queue enabled | Place order → trigger delayed webhook | Order status updates correctly after delay. |
| ASYNC-02 | P1 | Integration | Webhooks | Valid webhook payload | Send out-of-order events | Final order state consistent; no regression. |
| CONC-01 | P0 | API | Checkout | Stock=1 product | Two users checkout simultaneously | Only one order succeeds; other gets **409/422**. |
| PAY-RETRY-01 | P0 | API | `/api/checkout/verify` | Same payload twice | Send duplicate verify | First success; second is idempotent (no double charge). |
| PAY-RETRY-02 | P0 | API | `/api/webhook/razorpay` | Same webhook twice | Duplicate webhook | Idempotent processing; no double status transitions. |
| UI-CPN-01 | P2 | UI | Cart/Checkout | None | Validate UI | Coupon input hidden or “Coming soon” message displayed. |

---

# J) Go/No-Go Checklist

## Go/No-Go
- ✅ P0 suite pass rate = 100% (Step 1).
- ✅ No open S1/S2 defects; S3/S4 have owner + ETA.
- ✅ Razorpay payment verification + webhook idempotency verified.
- ✅ Shipping boundary (₹499/₹500/₹501) verified.
- ✅ Returns eligibility (7-day window) verified.
- ✅ Cron/queue checks for delayed events completed.

---

# K) Daily Execution Plan

## Day 1
1. Run **P0 Release Suite** (Step 1).
2. Run **Backend PHPUnit** (Step 2).
3. Triage defects + re-run failed subsets.

## Day 2
1. Run **Frontend Unit** + **Playwright E2E** (Steps 3–4).
2. Run **Postman/Newman** (Step 5).
3. Run **Security/Performance checklists** (Step 6).

---

# L) Defect Triage Rules (S1–S4)
- **S1 Critical:** Payment/checkout blocked, security breach, data loss → stop release.
- **S2 High:** Incorrect totals, order status errors, webhook failure → block unless hotfix ready.
- **S3 Medium:** Non-critical feature broken with workaround → release with signoff.
- **S4 Low:** Cosmetic/UI text issues → backlog.

---

# M) Minimal Post-Deploy Smoke Checklist
1. **Health:** `GET /api/health` returns **200**.
2. **Login:** user can login and access `/api/auth/me`.
3. **Checkout:** place a small order (₹1 test payment in staging).
4. **Tracking:** `GET /api/track/{orderId}` returns **200**.
5. **Admin dashboard:** `GET /api/admin/dashboard` returns **200**.

---

# N) Small Improvements Before “Production-Ready Testing”
- Add **cron/queue verification** for delayed/out-of-order events.
- Add **explicit production smoke checklist** (now included in section M).
- Expand **concurrency tests** for last-stock checkout and duplicate payments.
- Verify **coupons not implemented** on UI (hide field or “Coming soon”).
