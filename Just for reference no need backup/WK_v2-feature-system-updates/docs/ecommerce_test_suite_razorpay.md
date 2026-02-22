# E‑commerce Website – Complete Test Suite (Razorpay)  
_Last updated: 2026-02-04_

This document is a **comprehensive test suite** for a typical eCommerce website covering:

- Cart & Checkout  
- Payment Integration (**Razorpay**)  
- Order Management System (OMS)  
- Shipping & Delivery  
- Returns & Refunds  
- Customer & Account  
- Admin & Security  
- Marketing & Growth  
- Content & CMS  
- API + Non‑functional testing (Performance, Security, Compatibility, Accessibility, Reliability)

---

## 0) How to use this suite

### Test case format
Each test case includes:
- **ID** (unique)
- **Priority**: P0 (must pass), P1 (high), P2 (medium), P3 (low)
- **Type**: Functional / Integration / Security / Performance / UX / Accessibility
- **Preconditions**
- **Steps**
- **Expected Result**

### Environments
- **Local/Stage**: Razorpay Test Mode
- **Production**: Razorpay Live Mode

### Test data (suggested)
- Products:
  - `WAF-001` (In Stock, price ₹199)
  - `WAF-002` (Low stock = 1, price ₹249)
  - `WAF-003` (Out of Stock, price ₹299)
  - `WAF-004` (Variant: 100g/200g)
- Coupons:
  - `FLAT50` (₹50 off, min cart ₹500)
  - `PCT10` (10% off, max discount ₹100)
  - `EXPIRED10` (expired)
- Shipping rules:
  - Free shipping above ₹999
  - Flat shipping ₹49 below ₹999
- Users:
  - `guest`
  - `user_a` (verified email/phone)
  - `admin_a` (full privileges)
- Payment methods:
  - COD enabled
  - Razorpay UPI/Card/NetBanking enabled

---

## 1) P0 Critical Path – End‑to‑End (must pass before release)

| ID | Scenario | Expected |
|---|---|---|
| P0-E2E-01 | Guest → Add to cart → Checkout → COD → Order placed | Correct totals + order created + status correct |
| P0-E2E-02 | Logged-in → Razorpay payment success → Order marked PAID (via callback/webhook) | Accurate PAID state + receipt shown |
| P0-E2E-03 | Razorpay payment failure → Order not marked paid | Status = FAILED / PAYMENT_FAILED |
| P0-E2E-04 | Payment success but user closes browser before redirect → webhook still marks PAID | Order becomes PAID eventually |
| P0-E2E-05 | Low-stock race: 2 users buy last item | No oversell; one succeeds; other gets clear error |
| P0-E2E-06 | Coupon apply/remove during checkout | Totals recalc correctly |
| P0-E2E-07 | Admin changes stock/price → storefront reflects | Accurate pricing/availability |
| P0-E2E-08 | Refund flow (admin triggers refund) | Refund created, status updated, user informed |
| P0-E2E-09 | Secure access: protected APIs blocked without auth | 401/403 correctly returned |
| P0-E2E-10 | Post-deploy smoke (prod-like) | Home, PLP, PDP, cart, checkout, admin login |

---

## 2) Cart & Checkout Test Cases

### 2.1 Cart actions
**TC-CART-01 (P0, Functional)**  
**Preconditions:** Product `WAF-001` in stock  
**Steps:** Open PDP → Add to cart → Open cart  
**Expected:** Item appears, qty=1, price correct, subtotal correct

**TC-CART-02 (P0, Functional)**  
**Steps:** Increase qty (e.g., 1→2)  
**Expected:** Subtotal updates; qty limits enforced

**TC-CART-03 (P1, Functional)**  
**Steps:** Decrease qty to 0 / click Remove  
**Expected:** Item removed; totals update; empty-cart UI displayed

**TC-CART-04 (P1, Functional)**  
**Steps:** Add multiple different products  
**Expected:** All items listed with correct line totals

**TC-CART-05 (P1, Functional)**  
**Steps:** Refresh page / reopen browser  
**Expected:** Cart persists as per design (local storage/session/db)

**TC-CART-06 (P0, Functional)**  
**Preconditions:** `WAF-003` out of stock  
**Steps:** Try adding `WAF-003` to cart  
**Expected:** Blocked with clear message; no cart item created

**TC-CART-07 (P0, Functional)**  
**Preconditions:** `WAF-002` stock=1  
**Steps:** Add qty=2  
**Expected:** Blocked; max qty = available stock (or policy limit)

### 2.2 Checkout validations
**TC-CHK-01 (P0, Functional)**  
**Steps:** Proceed to checkout with empty cart  
**Expected:** Redirect to cart; error shown

**TC-CHK-02 (P0, Functional)**  
**Steps:** Enter address with missing mandatory fields  
**Expected:** Inline validation; cannot place order

**TC-CHK-03 (P1, UX)**  
**Steps:** Invalid phone/email format  
**Expected:** Validation error; cannot proceed

**TC-CHK-04 (P0, Functional)**  
**Steps:** Apply `FLAT50` below min cart  
**Expected:** Rejected with reason; totals unchanged

**TC-CHK-05 (P0, Functional)**  
**Steps:** Apply `FLAT50` above min cart  
**Expected:** Discount applied; totals correct

**TC-CHK-06 (P1, Functional)**  
**Steps:** Apply `EXPIRED10`  
**Expected:** Rejected (expired)

**TC-CHK-07 (P1, Functional)**  
**Steps:** Remove coupon  
**Expected:** Totals revert correctly

**TC-CHK-08 (P0, Integration)**  
**Steps:** At checkout, change shipping address to non-serviceable pincode  
**Expected:** Checkout blocked with message

### 2.3 Totals correctness
**TC-TOTAL-01 (P0, Functional)**  
**Steps:** Validate subtotal, shipping, discount, tax, grand total  
**Expected:** Correct arithmetic, rounding, currency formatting

**TC-TOTAL-02 (P1, Functional)**  
**Steps:** Add/remove items and verify totals recalculated each time  
**Expected:** Accurate and consistent

**TC-TOTAL-03 (P1, Functional)**  
**Steps:** Free shipping threshold boundary test (₹998/₹999/₹1000)  
**Expected:** Shipping charge toggles correctly per rules

---

## 3) Razorpay Payment Integration – Test Suite

### Notes for Razorpay testing
- Ensure **server creates Razorpay Order** (order_id) and returns it to frontend.
- Ensure **signature verification** on success callback.
- Ensure **webhook verification** with secret and retries.
- Ensure **idempotency**: retries must not create duplicate orders/paid records.

### 3.1 Payment initiation & UI
**TC-RZP-01 (P0, Integration)**  
**Steps:** Choose Razorpay payment → click Pay  
**Expected:** Razorpay checkout opens with correct amount, currency, order_id

**TC-RZP-02 (P1, UX)**  
**Steps:** Verify prefill (name/email/phone) if provided  
**Expected:** Prefill correct; user can edit where allowed

**TC-RZP-03 (P2, UX)**  
**Steps:** Try multiple payment methods (UPI/Card/NetBanking)  
**Expected:** All enabled methods work; correct status returned

### 3.2 Success flow (callback)
**TC-RZP-10 (P0, Integration/Security)**  
**Steps:** Complete payment successfully → return to site  
**Expected:** Backend verifies signature; order marked **PAID**; receipt/thank-you page shows correct order id

**TC-RZP-11 (P0, Security)**  
**Steps:** Tamper callback payload (payment_id/order_id/signature) and submit  
**Expected:** Verification fails; order not marked paid; security event logged

**TC-RZP-12 (P1, Reliability)**  
**Steps:** Success callback received twice (duplicate)  
**Expected:** Idempotent handling; no duplicate payment records

### 3.3 Failure / cancel / timeout flows
**TC-RZP-20 (P0, Integration)**  
**Steps:** Payment fails  
**Expected:** Order status = PAYMENT_FAILED (or equivalent); user sees actionable message

**TC-RZP-21 (P0, Integration)**  
**Steps:** User closes Razorpay modal (cancel)  
**Expected:** No paid status; allow retry; status remains pending/failed per design

**TC-RZP-22 (P1, Reliability)**  
**Steps:** Network drops after payment success (no redirect)  
**Expected:** Webhook still updates order to PAID; user can see status in Orders

### 3.4 Webhooks (server-to-server confirmation)
**TC-RZP-30 (P0, Security/Integration)**  
**Steps:** Receive payment.captured webhook  
**Expected:** Verify webhook signature; update payment + order status to PAID

**TC-RZP-31 (P0, Reliability)**  
**Steps:** Webhook arrives late (minutes later)  
**Expected:** Order transitions to PAID when webhook processed

**TC-RZP-32 (P0, Reliability)**  
**Steps:** Razorpay retries webhook (same event multiple times)  
**Expected:** Idempotent processing; no duplicates

**TC-RZP-33 (P0, Security)**  
**Steps:** Send webhook with wrong signature/secret  
**Expected:** Rejected; no state changes

**TC-RZP-34 (P1, Reliability)**  
**Steps:** Webhook endpoint temporarily down  
**Expected:** After recovery, retries succeed; order state reconciled

### 3.5 Order creation, amounts & currency safety
**TC-RZP-40 (P0, Integration/Security)**  
**Steps:** Validate amount sent to Razorpay equals server-side computed grand total  
**Expected:** Amount mismatch blocked; never trust client totals

**TC-RZP-41 (P1, Functional)**  
**Steps:** Coupon changes amount after Razorpay order created  
**Expected:** Old Razorpay order invalidated or new order created with correct amount

### 3.6 Refunds
**TC-RZP-50 (P0, Integration)**  
**Steps:** Trigger refund from admin (full)  
**Expected:** Refund created in Razorpay; order updated to REFUNDED; user notified

**TC-RZP-51 (P1, Integration)**  
**Steps:** Partial refund  
**Expected:** Correct refund amount; order/payment records reflect partial refund

**TC-RZP-52 (P1, Security)**  
**Steps:** Attempt refund on unpaid order  
**Expected:** Blocked with error; no refund created

---

## 4) OMS (Order Management System)

**TC-OMS-01 (P0, Functional)**  
**Steps:** Place order → verify order record has correct items, totals, address, payment mode  
**Expected:** Data complete and accurate

**TC-OMS-02 (P0, Functional)**  
**Steps:** Verify order status transitions (Placed→Packed→Shipped→Delivered)  
**Expected:** Only valid transitions allowed; timestamps stored

**TC-OMS-03 (P1, Functional)**  
**Steps:** Cancel order before shipping  
**Expected:** Order cancelled; payment handling correct (refund if prepaid)

**TC-OMS-04 (P1, Functional)**  
**Steps:** Customer views order detail page  
**Expected:** Shows items, totals, shipment info, status history

**TC-OMS-05 (P1, Security)**  
**Steps:** User tries to access another user’s order id  
**Expected:** 403/404; access denied

**TC-OMS-06 (P2, Functional)**  
**Steps:** Admin export orders (if feature exists)  
**Expected:** Correct rows; filtered data; safe download

---

## 5) Shipping & Delivery

**TC-SHIP-01 (P0, Functional)**  
**Steps:** Shipping cost applied based on threshold/zone rules  
**Expected:** Correct shipping charge

**TC-SHIP-02 (P1, Functional)**  
**Steps:** Mark order shipped; add tracking/AWB  
**Expected:** Customer can view tracking; status updates

**TC-SHIP-03 (P1, Reliability)**  
**Steps:** Update shipment status (manual)  
**Expected:** Status reflected; customer notified if enabled

**TC-SHIP-04 (P2, UX)**  
**Steps:** Incorrect/invalid tracking number format  
**Expected:** Validation prevents saving or warns admin

---

## 6) Returns & Refunds

> Note: For food items, returns may be restricted. If returns are disabled, ensure UI/API reflects that.

**TC-RET-01 (P0, Functional)**  
**Steps:** Create return request within allowed window  
**Expected:** Request created; status = REQUESTED

**TC-RET-02 (P1, Functional)**  
**Steps:** Return request after window expiry  
**Expected:** Blocked with clear message

**TC-RET-03 (P1, Functional)**  
**Steps:** Admin approves return  
**Expected:** Status = APPROVED; instructions generated

**TC-RET-04 (P1, Integration)**  
**Steps:** Return approved → refund initiated  
**Expected:** Refund created; order updated; customer informed

**TC-RET-05 (P2, Functional)**  
**Steps:** Reject return  
**Expected:** Status = REJECTED with reason

---

## 7) Customer & Account

### Auth & Profile
**TC-AUTH-01 (P0, Security)**  
**Steps:** Register with valid details  
**Expected:** User created; token issued (or per design)

**TC-AUTH-02 (P0, Security)**  
**Steps:** Login with valid credentials  
**Expected:** Access granted; JWT issued; refresh token handled per design

**TC-AUTH-03 (P1, Security)**  
**Steps:** Login with wrong password repeatedly  
**Expected:** Rate limiting / lockout after threshold; proper errors

**TC-AUTH-04 (P1, Functional)**  
**Steps:** Logout  
**Expected:** Token invalidated/blacklisted if implemented; refresh token cleared

**TC-AUTH-05 (P1, Security)**  
**Steps:** Use expired access token  
**Expected:** 401; frontend refreshes token or redirects to login

### Addresses
**TC-ADDR-01 (P0, Functional)**  
**Steps:** Add/edit/delete address  
**Expected:** Saved correctly; default address handled

**TC-ADDR-02 (P1, Functional)**  
**Steps:** Checkout with saved address  
**Expected:** Address auto-selected; can change

### Order history
**TC-HIST-01 (P0, Functional)**  
**Steps:** View order history list  
**Expected:** Only user’s orders; correct paging/sorting

---

## 8) Admin & Security

### RBAC / Admin protections
**TC-ADM-01 (P0, Security)**  
**Steps:** Access admin routes without admin role  
**Expected:** 403 (or redirect) – blocked

**TC-ADM-02 (P0, Functional)**  
**Steps:** Admin creates product with images  
**Expected:** Product visible on storefront; images stored safely

**TC-ADM-03 (P1, Security)**  
**Steps:** Upload non-image file as product image  
**Expected:** Rejected; safe validation

**TC-ADM-04 (P1, Functional)**  
**Steps:** Admin updates stock to 0  
**Expected:** Storefront shows Out of Stock; checkout blocked

### API security
**TC-SEC-01 (P0, Security)**  
**Steps:** Call protected API without token  
**Expected:** 401

**TC-SEC-02 (P0, Security)**  
**Steps:** Try SQL injection/XSS payloads in search/review/contact fields  
**Expected:** Sanitized/blocked; no DB damage; no script execution

**TC-SEC-03 (P1, Security)**  
**Steps:** CORS policy check (only allowed origins)  
**Expected:** Disallowed origins blocked

**TC-SEC-04 (P1, Security)**  
**Steps:** Check sensitive endpoints are rate-limited (login, otp, refresh)  
**Expected:** 429 after threshold

---

## 9) Marketing & Growth

### Coupons / Promotions
**TC-MKT-01 (P0, Functional)**  
**Steps:** Apply coupon with min cart satisfied  
**Expected:** Correct discount; respects max discount and limits

**TC-MKT-02 (P1, Functional)**  
**Steps:** Coupon usage limit reached  
**Expected:** Rejected with message

**TC-MKT-03 (P2, Functional)**  
**Steps:** Coupon stack attempt (two coupons)  
**Expected:** Blocked or combined per business rule

### Newsletter / Lead capture
**TC-MKT-10 (P2, Functional)**  
**Steps:** Subscribe with valid email  
**Expected:** Stored; duplicate handling; consent if required

---

## 10) Content & CMS

**TC-CMS-01 (P1, Functional)**  
**Steps:** Verify About/Contact/Policies pages render  
**Expected:** Correct content; no broken layout

**TC-CMS-02 (P2, UX)**  
**Steps:** Validate contact form (if exists)  
**Expected:** Validations + submission stored/sent

**TC-CMS-03 (P1, SEO)**  
**Steps:** Check page titles/meta descriptions  
**Expected:** Correct per page; no duplicates for key pages

---

## 11) API Testing (Contract + Validation)

**TC-API-01 (P0, Functional)**  
**Steps:** Validate status codes for common endpoints  
**Expected:** 200/201 for success, 400/422 for validation, 401/403 for auth, 404 for not found

**TC-API-02 (P1, Functional)**  
**Steps:** Pagination and filtering on product list  
**Expected:** Stable ordering; correct total count; no duplicates across pages

**TC-API-03 (P1, Security)**  
**Steps:** Ensure server ignores client-supplied price/discount totals  
**Expected:** Server recalculates and returns authoritative totals

---

## 12) Non‑Functional Testing (Professional Readiness)

### 12.1 Performance
**TC-PERF-01 (P0, Performance)**  
Measure: Home, PLP, PDP, Checkout load times  
**Expected:** Acceptable performance on mid-range mobile networks

**TC-PERF-02 (P1, Performance)**  
Run: 50–200 concurrent users browsing PLP/PDP  
**Expected:** No crashes; response times within acceptable limits

**TC-PERF-03 (P1, Performance)**  
Run: DB slow query scan  
**Expected:** Critical queries indexed; no N+1 loops

### 12.2 Reliability / Recovery
**TC-REL-01 (P0, Reliability)**  
Simulate: payment success without redirect  
**Expected:** Webhook completes order state

**TC-REL-02 (P1, Reliability)**  
Simulate: webhook duplicate delivery  
**Expected:** Idempotent processing

**TC-REL-03 (P2, Reliability)**  
Simulate: server restart during checkout  
**Expected:** Cart and pending orders behave per design; no corruption

### 12.3 Security
**TC-SEC-10 (P0, Security)**  
Verify: TLS/HTTPS enforced, secure headers (CSP/Frame options where applicable)  
**Expected:** No mixed content; safe headers present

**TC-SEC-11 (P1, Security)**  
Verify: secrets not exposed in frontend bundle (.env leakage)  
**Expected:** No keys/tokens visible in JS bundle

### 12.4 Compatibility
**TC-COMP-01 (P1, Compatibility)**  
Browsers: Chrome/Edge/Firefox/Safari  
**Expected:** No major layout/function breaks

**TC-COMP-02 (P1, Compatibility)**  
Devices: Android + iOS common sizes  
**Expected:** Responsive UI; checkout usable

### 12.5 Accessibility (baseline)
**TC-A11Y-01 (P2, Accessibility)**  
Keyboard navigation for forms and modals  
**Expected:** Focus visible; tab order correct

**TC-A11Y-02 (P2, Accessibility)**  
Labels/aria for inputs, buttons  
**Expected:** Screen-reader friendly basics

---

## 13) Release Checklist (Go/No-Go)

### Pre-release
- All **P0** passed on Stage
- Payment success/failure and webhook flows validated in Razorpay Test Mode
- DB migrations reviewed; rollback plan ready
- Backup plan and environment variables verified

### Post-deploy smoke (15 minutes)
- Home → PLP → PDP → Add to cart → Checkout
- Razorpay test payment (if possible on prod-like)
- Admin login and view orders
- Verify cron jobs (scheduler + queue)

---

## Appendix A) Suggested Status Codes & States

### Order states (example)
- `CREATED` / `PLACED`
- `PAYMENT_PENDING`
- `PAID`
- `PACKED`
- `SHIPPED`
- `DELIVERED`
- `CANCELLED`
- `PAYMENT_FAILED`
- `REFUND_PENDING`
- `REFUNDED`

### Payment states (example)
- `INITIATED`
- `CAPTURED`
- `FAILED`
- `REFUNDED` / `PARTIALLY_REFUNDED`

---

## Appendix B) Quick Smoke Test Script (copy/paste)

1. Open home page, verify banners and featured products  
2. Search a product, open PDP  
3. Add to cart, adjust qty  
4. Apply coupon (valid + invalid)  
5. Checkout with COD → verify order in “My Orders” and in Admin  
6. Checkout with Razorpay success → verify PAID status  
7. Simulate Razorpay failure/cancel → verify no PAID status  
8. Admin update status to Shipped → user sees tracking/status  
9. Verify protected endpoints require auth (logout then access orders)  

