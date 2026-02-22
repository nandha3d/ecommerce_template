# ECC Gap-Fill Instructions: Port All Missing WK_v2 Features into the E-Commerce Engine

**Purpose:** This document instructs a low-level coding agent to implement every feature present in WK_v2 (WaferKings) that is currently missing from the E-Commerce Engine (ECC). Each task is fully specified with file paths, contracts, data shapes, and integration points. The agent must not hardcode any business-specific values — all configurable items must read from config files, environment variables, or the database.

**Read this entire document before writing a single line of code.** Tasks are ordered by dependency (foundational first).

---

## Project Structure Reference

```
ECC Backend:  backend/
  app/
    Contracts/          ← interfaces live here
    Services/           ← service classes live here
    Services/Shipping/  ← carrier implementations live here
    Http/Controllers/Api/        ← storefront API controllers
    Http/Controllers/Api/Admin/  ← admin API controllers
    Models/             ← Eloquent models
    Mail/               ← Mailable classes
    Console/Commands/   ← artisan commands
  core/                 ← DDD domain layer (do not change architecture here)
  database/migrations/  ← all migrations
  routes/api.php        ← all API routes (prefixed /api/v1)
  config/               ← config files

ECC Frontend: frontend/
  src/
    features/storefront/pages/   ← storefront page components
    features/storefront/components/  ← storefront UI components
    features/admin/pages/        ← admin page components
    features/admin/components/   ← admin UI components
    services/            ← API service modules (api.ts, shopService.ts, adminService.ts)
    store/               ← Redux store (index.ts + slices)
    types/               ← TypeScript type definitions
    components/ui/       ← shared UI primitives
    components/layout/   ← layout components
```

**Backend namespace:** `App\` for everything in `app/`, `Core\` for everything in `core/`  
**Frontend stack:** React 19, TypeScript, Vite, Redux Toolkit, TanStack React Query v5, React Hook Form + Zod v4, Tailwind CSS, Axios  
**API prefix:** All ECC routes are under `/api/v1/`  
**Auth:** JWT token stored in `localStorage` as `auth_token`; sent as `Authorization: Bearer {token}` header  

---

## PART 1 — BACKEND TASKS

---

### TASK B-01: Add `ShippingCarrierInterface` Contract

**File:** `backend/app/Contracts/ShippingCarrierInterface.php`

Create this interface. ECC currently has `PaymentGatewayInterface` in the same directory — follow the same namespace and style.

The interface must declare the following methods with these exact signatures:

```php
public function getName(): string;
public function getCode(): string;
public function getRate(array $params): array;
public function createShipment(array $params): array;
public function track(string $awbNumber): array;
public function parseWebhook(array $payload): array;
public function cancelShipment(string $awbNumber): bool;
public function checkServiceability(string $pincode): array;
```

**`getRate()` param keys:** `weight` (float, kg), `dimensions` (array with `length`, `width`, `height` in cm), `pickup_pincode` (string), `delivery_pincode` (string), `payment_method` (`prepaid` or `cod`), `cod_amount` (float, optional).  
**`getRate()` return keys:** `carrier` (string), `carrier_name` (string), `service_type` (string), `rate` (float), `estimated_days` (int), `currency` (string), `breakdown` (array).

**`createShipment()` param keys:** `order_id` (string), `pickup_location` (Warehouse model or array), `delivery_address` (array), `items` (array), `payment_method` (string), `weight` (float), `dimensions` (array), `cod_amount` (float).  
**`createShipment()` return keys:** `awb` (string), `tracking_url` (string), `label_url` (string), `estimated_delivery_date` (string nullable), `status` (string), `raw_response` (array).

**`track()` return keys:** `awb` (string), `status` (string), `location` (string nullable), `timestamp` (string nullable), `scan_history` (array).

**`checkServiceability()` return keys:** `serviceable` (bool), `cod_available` (bool), `prepaid_available` (bool), `estimated_days` (int nullable).

---

### TASK B-02: Refactor `ShiprocketService` into `ShiprocketCarrier`

**Existing file:** `backend/app/Services/Shipping/ShiprocketService.php`  
**New file:** `backend/app/Services/Shipping/ShiprocketCarrier.php`

Rename the class to `ShiprocketCarrier`, change the namespace to `App\Services\Shipping`, and implement `ShippingCarrierInterface` (TASK B-01). Map existing methods to the interface contract:

- Implement `getName()` → return the string `'Shiprocket'`
- Implement `getCode()` → return the string `'shiprocket'`
- Implement `getRate()` using the existing rate-fetch logic
- Implement `createShipment()` using the existing order-create logic
- Implement `track()` using the existing tracking logic
- Implement `parseWebhook()` → normalize Shiprocket webhook payload to: `{ awb, status, location, timestamp, scan_history }`
- Implement `cancelShipment()` → call Shiprocket cancel endpoint, return bool
- Implement `checkServiceability()` → call Shiprocket serviceability endpoint

All credentials must be read from config: `config('services.shipping.shiprocket.email')` and `config('services.shipping.shiprocket.password')`. Never hardcode credentials.

The `baseUrl` must come from: `config('services.shipping.shiprocket.base_url', 'https://apiv2.shiprocket.in/v1/external')`.

---

### TASK B-03: Create `DelhiveryCarrier`

**File:** `backend/app/Services/Shipping/DelhiveryCarrier.php`

Create a new class implementing `ShippingCarrierInterface`. All config keys:

- API key: `config('services.shipping.delhivery.api_key', '')`
- Sandbox mode: `config('services.shipping.delhivery.sandbox', true)`
- Production base URL: `'https://track.delhivery.com'`
- Sandbox base URL: `'https://staging-express.delhivery.com'`

Implement each method:

**`getRate()`:** Call `GET {baseUrl}/api/kinko/v1/invoice/charges/.json` with query params: `ss=Delivered`, `md` (E for COD/Express, S for Surface prepaid), `cgm` (weight in grams = `$params['weight'] * 1000`), `o_pin`, `d_pin`, `pt` (COD or Pre-paid), `cod`. Auth header: `Authorization: Token {apiKey}`. Return normalised rate array.

**`createShipment()`:** Call `POST {baseUrl}/api/cmu/create.json` with waybill creation payload. Return AWB, tracking URL, label URL.

**`track()`:** Call `GET {baseUrl}/api/v1/packages/json/?waybill={awb}`. Parse scan history and return normalised tracking array.

**`parseWebhook()`:** Normalise Delhivery's webhook format into `{ awb, status, location, timestamp, scan_history }`.

**`cancelShipment()`:** Call `POST {baseUrl}/api/p/edit` to cancel. Return bool.

**`checkServiceability()`:** Call `GET {baseUrl}/c/api/pin-codes/json/?filter_codes={pincode}`. Return serviceability object.

**`getName()`** → `'Delhivery'`  
**`getCode()`** → `'delhivery'`

---

### TASK B-04: Create `Warehouse` Model and Migration

**Migration file:** `backend/database/migrations/{timestamp}_create_warehouses_table.php`

Schema for `warehouses` table:
- `id` (bigint primary)
- `name` (string)
- `code` (string, unique)
- `address` (string)
- `city` (string)
- `state` (string)
- `pincode` (string, length 6–10)
- `phone` (string, nullable)
- `email` (string, nullable)
- `contact_person` (string, nullable)
- `is_primary` (boolean, default false)
- `is_active` (boolean, default true)
- `serviceable_pincodes` (json, nullable) — array of pincodes this warehouse covers
- `latitude` (decimal 10,8, nullable)
- `longitude` (decimal 11,8, nullable)
- `timestamps()`

**Model file:** `backend/app/Models/Warehouse.php`

- `$fillable`: all columns above except `id` and timestamps
- `$casts`: `is_primary → boolean`, `is_active → boolean`, `serviceable_pincodes → array`, `latitude → decimal:8`, `longitude → decimal:8`
- Relationship: `shipments()` → `hasMany(Shipment::class)` (after TASK B-05)
- Scope `primary()` → `where('is_primary', true)`
- Scope `active()` → `where('is_active', true)`

---

### TASK B-05: Create `Shipment`, `ShipmentItem`, `ShipmentEvent` Models and Migration

**Migration file:** `backend/database/migrations/{timestamp}_create_shipments_table.php`

Schema for `shipments`:
- `id` bigint primary
- `order_id` bigint FK → `orders.id`
- `warehouse_id` bigint FK → `warehouses.id`, nullable
- `shipment_number` string, unique (auto-generated `SHP-{timestamp}-{random}`)
- `awb_number` string, nullable
- `courier_code` string, nullable
- `courier_name` string, nullable
- `service_type` string, nullable
- `status` string, default `pending`
- `weight_kg` decimal 8,3, nullable
- `length_cm`, `width_cm`, `height_cm` decimal 6,2, nullable
- `shipping_charge` integer, default 0 (store in smallest currency unit)
- `cod_charge` integer, default 0
- `tracking_url` string, nullable
- `label_url` string, nullable
- `estimated_delivery_date` date, nullable
- `actual_delivery_date` date, nullable
- `shipped_at`, `delivered_at` timestamp nullable
- `carrier_order_id` string, nullable
- `carrier_shipment_id` string, nullable
- `raw_response` json, nullable
- `notes` text, nullable
- `softDeletes()`, `timestamps()`

Schema for `shipment_items`:
- `id`, `shipment_id` FK, `order_item_id` FK, `quantity` int, `timestamps()`

Schema for `shipment_events`:
- `id`, `shipment_id` FK, `status` string, `location` string nullable, `description` text nullable, `carrier_timestamp` timestamp nullable, `raw_data` json nullable, `timestamps()`

**Models:**

`Shipment`:
- Status constants: `STATUS_PENDING`, `STATUS_MANIFESTED`, `STATUS_PICKED_UP`, `STATUS_IN_TRANSIT`, `STATUS_OUT_FOR_DELIVERY`, `STATUS_DELIVERED`, `STATUS_RTO_INITIATED`, `STATUS_RTO_IN_TRANSIT`, `STATUS_RTO_DELIVERED`, `STATUS_CANCELLED`, `STATUS_LOST`
- Courier constants: `COURIER_DELHIVERY = 'delhivery'`, `COURIER_SHIPROCKET = 'shiprocket'` (keep extensible)
- Relationships: `order()` belongsTo, `warehouse()` belongsTo, `items()` hasMany ShipmentItem, `events()` hasMany ShipmentEvent
- Boot: auto-generate `shipment_number` on creating if not set
- Casts: `shipped_at → datetime`, `delivered_at → datetime`, `raw_response → array`

`ShipmentItem`: `$fillable = ['shipment_id', 'order_item_id', 'quantity']`; relationships to Shipment and OrderItem.

`ShipmentEvent`: `$fillable` all columns; relationship to Shipment; cast `raw_data → array`, `carrier_timestamp → datetime`.

---

### TASK B-06: Create `ShippingService`

**File:** `backend/app/Services/ShippingService.php`

This is the unified shipping orchestrator. It must not be carrier-specific.

**Constructor:** Inject a configurable carriers array. Carriers must be loaded from `config('services.shipping.carriers', [])` which returns an associative array `['shiprocket' => ShiprocketCarrier::class, 'delhivery' => DelhiveryCarrier::class]`. Fall back to hardcoded class references if config is empty, but always use the interface type.

**Methods to implement:**

`getCarrier(string $code): ShippingCarrierInterface` — instantiate via `app($class)`, throw `\Exception("Unknown carrier: {$code}")` if not found.

`getAvailableCarriers(): array` — iterate carriers, instantiate each, return `[['code' => ..., 'name' => ...]]`. Log warning and skip if carrier fails to instantiate.

`calculateShippingRates(Order $order): array` — for each available carrier, call `getRate()` with weight, dimensions, pincodes from order. Return array of rate objects per carrier. If no warehouse found, return `getFallbackRates()` which reads flat rate from `config('services.shipping.fallback_rate', 0)` and free threshold from `config('services.shipping.free_threshold', 0)`.

`createShipment(Order $order, string $carrierCode, array $options = []): Shipment` — wrap in `DB::transaction`. Call carrier's `createShipment()`. Create and persist a `Shipment` model. Create `ShipmentEvent` for initial status. Update order with shipment reference.

`updateShipmentStatus(Shipment $shipment, array $trackingData): Shipment` — update shipment status, create ShipmentEvent, fire event if delivered.

`processShippingWebhook(string $carrierCode, array $payload): array` — call `carrier->parseWebhook()`, find shipment by AWB, call `updateShipmentStatus()`.

`calculateWeight(Order $order): float` — sum `product->weight_kg * quantity` for all items. Fall back to `config('services.shipping.default_weight_kg', 0.5)` per item.

`calculateDimensions(Order $order): array` — use product dimensions from order items if available. Fall back to `config('services.shipping.default_dimensions', ['length' => 20, 'width' => 15, 'height' => 10])`.

`getNearestWarehouse(Order $order): ?Warehouse` — find active warehouses, prefer primary. If `serviceable_pincodes` is set for a warehouse, check if order's delivery pincode is in that list.

---

### TASK B-07: Create `ShippingController` (Admin)

**File:** `backend/app/Http/Controllers/Api/Admin/ShippingController.php`

Methods:

- `warehouses(Request $request): JsonResponse` — list all warehouses with pagination
- `storeWarehouse(Request $request): JsonResponse` — validate and create warehouse
- `updateWarehouse(Request $request, Warehouse $warehouse): JsonResponse` — validate and update
- `deleteWarehouse(Request $request, Warehouse $warehouse): JsonResponse` — soft delete or deactivate
- `calculateRates(Request $request): JsonResponse` — accept `order_id`, call `ShippingService::calculateShippingRates()`
- `checkServiceability(Request $request): JsonResponse` — accept `pincode` and `carrier_code`, call carrier `checkServiceability()`
- `createShipment(Request $request): JsonResponse` — accept `order_id` and `carrier_code`, call `ShippingService::createShipment()`
- `trackShipment(Request $request, Shipment $shipment): JsonResponse` — call carrier `track()` with shipment's AWB
- `cancelShipment(Request $request, Shipment $shipment): JsonResponse` — call carrier `cancelShipment()`
- `getLabel(Request $request, Shipment $shipment): JsonResponse` — return `label_url` from shipment

---

### TASK B-08: Create `ShippingWebhookController`

**File:** `backend/app/Http/Controllers/Api/ShippingWebhookController.php`

Methods:
- `delhivery(Request $request): JsonResponse` — verify Delhivery signature if `config('services.shipping.delhivery.webhook_secret')` is set, then call `ShippingService::processShippingWebhook('delhivery', $request->all())`
- `shiprocket(Request $request): JsonResponse` — same pattern for Shiprocket

Both methods must return `200 OK` even on processing errors (to prevent carrier retries). Log any processing errors.

---

### TASK B-09: Create `AbandonedCartService`

**File:** `backend/app/Services/AbandonedCartService.php`

**Dependencies:** `Cart` model, `CartAbandonmentEmail` model (TASK B-10), `CartRecoveryToken` model (TASK B-10), `AbandonedCartMail` Mailable (TASK B-11).

**Config keys** (never hardcode defaults inline — always use `config()`):
- `config('cart.abandonment_sequence', [1 => 'first_reminder', 6 => 'second_reminder', 24 => 'final_offer'])` — hours → template name
- `config('cart.final_offer_discount', 50.00)` — discount amount for final email
- `config('cart.recovery_token_ttl_days', 7)` — token expiry

**Methods:**

`processAbandonedCarts(): array` — iterate `emailSequence`, call `getCartsForSequence()` for each, call `sendRecoveryEmail()` for each cart. Return `{ total_processed, emails_sent, skipped, errors[] }`.

`getCartsForSequence(int $hoursAfter, string $template): Collection` — query Cart model:
  - Has at least one CartItem
  - `updated_at` between `now()->subHours($hoursAfter + 1)` and `now()->subHours($hoursAfter)`
  - `recovered_at` is null
  - Has a user with an email OR has `guest_email` set
  - Does NOT already have a `CartAbandonmentEmail` record with this `template`
  - Eager load `user`, `items.product` (or `items.productVariant.product` depending on ECC's cart model)

`sendRecoveryEmail(Cart $cart, string $template, ?int $hoursAfter = null): void` — resolve email from `$cart->user?->email ?? $cart->guest_email`. Create `CartRecoveryToken`. If template is `final_offer`, update token with discount. Create `CartAbandonmentEmail` record. If first reminder and `abandoned_at` is null, set `abandoned_at = now()`. Queue `AbandonedCartMail` to the email address.

`createRecoveryToken(Cart $cart, string $template): CartRecoveryToken` — generate `Str::random(64)` as raw token, store `hash('sha256', $rawToken)` in DB. Set `discount_code` to `null` unless template is `final_offer` (then generate `COMEBACK-` prefix + 6 random uppercase chars). Set `expires_at = now()->addDays(config('cart.recovery_token_ttl_days', 7))`.

`recoverCart(string $rawToken): ?Cart` — hash input, find valid token with `whereNull('recovered_at')` and `expires_at > now()`. Mark token `recovered_at = now()`. Mark cart `recovered_at = now()`. Call `trackEmailClick()`. Return cart.

`trackEmailClick(Cart $cart): void` — find most recent `CartAbandonmentEmail` for cart that has no `clicked_at`, set `clicked_at = now()`.

`trackEmailOpen(int $emailId): void` — find `CartAbandonmentEmail` by id, set `opened_at = now()` if null.

`getStats(string $period = 'month'): array` — compute `abandoned_carts`, `recovered_carts`, `recovery_rate`, `emails_sent`, `open_rate`, `click_rate`, `recovered_revenue`, `by_template` breakdown. Period values: `week`, `month`, `quarter`.

---

### TASK B-10: Create Abandoned Cart Models and Migration

**Migration file:** `backend/database/migrations/{timestamp}_create_cart_recovery_tables.php`

**Check first:** ECC already has an `AbandonedCart` model. If the existing model tracks abandoned cart state directly on the Cart model (via `abandoned_at` and `recovered_at` columns), then add those columns to the existing `carts` table migration rather than creating a new model. Inspect `backend/app/Models/AbandonedCart.php` and the existing carts migration before deciding.

**Add to `carts` table** (via new migration if not already present):
- `guest_email` string nullable
- `abandoned_at` timestamp nullable
- `recovered_at` timestamp nullable

**Create `cart_abandonment_emails` table:**
- `id` bigint primary
- `cart_id` bigint FK → `carts.id`
- `template` string (e.g. `first_reminder`, `second_reminder`, `final_offer`)
- `email` string
- `sent_at` timestamp nullable
- `opened_at` timestamp nullable
- `clicked_at` timestamp nullable
- `timestamps()`

**Create `cart_recovery_tokens` table:**
- `id` bigint primary
- `cart_id` bigint FK → `carts.id`
- `token` string unique (SHA-256 hash)
- `discount_code` string nullable
- `discount_amount` decimal 10,2 nullable
- `expires_at` timestamp
- `recovered_at` timestamp nullable
- `timestamps()`

**Model `CartAbandonmentEmail`:**
- `$fillable`: `cart_id`, `template`, `email`, `sent_at`, `opened_at`, `clicked_at`
- Casts: all timestamp columns → `datetime`
- `markAsOpened()`: sets `opened_at = now()` if null
- `markAsClicked()`: sets `clicked_at = now()` if null
- `cart()` belongsTo

**Model `CartRecoveryToken`:**
- `$fillable`: `cart_id`, `token`, `discount_code`, `discount_amount`, `expires_at`, `recovered_at`
- Casts: `discount_amount → decimal:2`, `expires_at → datetime`, `recovered_at → datetime`
- `isValid(): bool` → `$this->expires_at > now() && $this->recovered_at === null`
- `markAsRecovered(): void` → `update(['recovered_at' => now()])` + `$this->cart->update(['recovered_at' => now()])`
- `scopeValid($query)` → `where('expires_at', '>', now())->whereNull('recovered_at')`
- `cart()` belongsTo

**Update `Cart` model:** Add `abandonmentEmails()` hasMany `CartAbandonmentEmail` and `recoveryTokens()` hasMany `CartRecoveryToken` relationships.

---

### TASK B-11: Create `AbandonedCartMail` Mailable

**File:** `backend/app/Mail/AbandonedCartMail.php`

Constructor accepts: `Cart $cart`, `CartRecoveryToken $token`, `string $template`.

`build()` method:
- Subject line: derive from template via `config('mail.abandoned_cart_subjects', ['first_reminder' => 'You left something behind!', 'second_reminder' => 'Still thinking it over?', 'final_offer' => 'Special offer for you'])`. Use `config()` so the subject is overridable per store.
- View: `emails.abandoned-cart` (create this Blade view)
- Pass to view: `$cart`, `$token`, `$template`, `$recoveryUrl` (constructed as `config('app.frontend_url') . '/recover-cart/' . $rawToken` — note: store the raw token in the Mailable temporarily for URL generation; the DB stores the hash)
- If template is `final_offer`, also pass `$discountCode` and `$discountAmount`

**Blade view:** `backend/resources/views/emails/abandoned-cart.blade.php`

The template must use only Blade templating — no hardcoded brand names. Use variables: `{{ config('app.name') }}` for the brand, `{{ $recoveryUrl }}` for the CTA button link. Show cart items (name, quantity, price). Show discount code prominently if it is the `final_offer` template.

---

### TASK B-12: Create `CartRecoveryController`

**File:** `backend/app/Http/Controllers/Api/CartRecoveryController.php`

Methods:

`recover(string $token): JsonResponse` — call `AbandonedCartService::recoverCart($token)`. Return 404 if null. Return cart summary on success: `{ cart_id, session_id, items_count, subtotal, total }`.

`trackOpen(int $emailId): Response` — call `AbandonedCartService::trackEmailOpen($emailId)`. Return a 1×1 transparent GIF pixel with `Content-Type: image/gif`, `Cache-Control: no-store`. Pixel bytes: `base64_decode('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7')`.

`stats(Request $request): JsonResponse` — admin-only. Accept `period` query param, call `AbandonedCartService::getStats()`.

---

### TASK B-13: Create `ReturnRequest`, `ReturnRequestItem`, `ReturnEvent` Models and Migration

**Migration file:** `backend/database/migrations/{timestamp}_create_return_requests_table.php`

**`return_requests` table:**
- `id`, `return_number` (string, unique, auto-generated `RET-{YYYYMMDD}-{5 random uppercase}`), `order_id` FK, `user_id` FK
- `type` enum: `return`, `exchange`, `refund`
- `reason` enum: `defective`, `wrong_item`, `not_as_described`, `changed_mind`, `size_issue`, `quality_issue`, `damaged_in_transit`, `other`
- `reason_details` text nullable
- `status` string default `pending`
- `refund_amount` integer default 0 (smallest currency unit)
- `refund_method` string nullable (`original`, `store_credit`, `bank_transfer`)
- `refund_transaction_id` string nullable
- `return_awb` string nullable
- `return_courier` string nullable
- `return_tracking_url` string nullable
- `pickup_address` json nullable
- `approved_by` bigint FK → `users.id`, nullable
- `admin_notes` text nullable
- `rejection_reason` text nullable
- `qc_notes` text nullable
- `qc_status` string nullable (`pending`, `passed`, `failed`, `partial`)
- `approved_at`, `rejected_at`, `completed_at` timestamp nullable
- `softDeletes()`, `timestamps()`

**`return_request_items` table:**
- `id`, `return_request_id` FK, `order_item_id` FK, `quantity` int, `condition` string nullable, `notes` text nullable, `timestamps()`

**`return_events` table:**
- `id`, `return_request_id` FK, `status` string, `comment` text nullable, `created_by` bigint FK → `users.id` nullable, `timestamps()`

**`ReturnRequest` model:**
- Status constants (as class constants): `STATUS_PENDING`, `STATUS_APPROVED`, `STATUS_REJECTED`, `STATUS_PICKUP_SCHEDULED`, `STATUS_PICKED_UP`, `STATUS_RECEIVED`, `STATUS_INSPECTED`, `STATUS_REFUND_INITIATED`, `STATUS_COMPLETED`, `STATUS_CANCELLED`
- Type constants: `TYPE_RETURN`, `TYPE_EXCHANGE`, `TYPE_REFUND`
- Reason constants: `REASON_DEFECTIVE`, `REASON_WRONG_ITEM`, `REASON_NOT_AS_DESCRIBED`, `REASON_CHANGED_MIND`, `REASON_SIZE_ISSUE`, `REASON_QUALITY_ISSUE`, `REASON_DAMAGED_IN_TRANSIT`, `REASON_OTHER`
- QC constants: `QC_PENDING`, `QC_PASSED`, `QC_FAILED`, `QC_PARTIAL`
- Relationships: `order()` belongsTo, `user()` belongsTo, `items()` hasMany ReturnRequestItem, `events()` hasMany ReturnEvent, `approvedBy()` belongsTo User
- Boot: auto-generate `return_number` on creating
- Casts: `pickup_address → array`, `approved_at → datetime`, `rejected_at → datetime`, `completed_at → datetime`

**`ReturnRequestItem` model:** fillable and relationships to ReturnRequest and OrderItem.

**`ReturnEvent` model:** fillable, relationship to ReturnRequest.

---

### TASK B-14: Create `ReturnService`

**File:** `backend/app/Services/ReturnService.php`

**Config keys:**
- `config('returns.window_days', 7)` — return eligibility window in days
- `config('returns.non_returnable_categories', [])` — array of category IDs or slugs that cannot be returned

**Methods:**

`checkEligibility(Order $order): array` — return `{ eligible: bool, reason?: string, partial?: bool, non_returnable_items?: array, returnable_items?: array, return_deadline?: string }`. Rules:
1. Order status must be `delivered` (use the Order model's status constant)
2. `delivered_at` must be within the configured return window
3. No existing active return request (statuses that block new: APPROVED, PICKUP_SCHEDULED, PICKED_UP, RECEIVED, INSPECTED, REFUND_INITIATED, COMPLETED)
4. Check product `is_returnable` flag if it exists on the Product model; handle partial return case

`createReturnRequest(Order $order, User $user, string $type, string $reason, array $items, ?string $reasonDetails = null, ?array $pickupAddress = null): ReturnRequest` — wrap in `DB::transaction`. Verify eligibility (throw `\Exception` if not eligible). Verify order belongs to user. Calculate refund amount by summing `orderItem->price * quantity`. Fall back to shipping address from order if no `pickupAddress` given. Create `ReturnRequest`. Create `ReturnRequestItem` for each item. Create initial `ReturnEvent` with status `pending`. Send `ReturnRequestConfirmationMail`. Return the loaded return request.

`approveReturn(ReturnRequest $return, User $admin, ?string $notes = null): ReturnRequest` — update status to `approved`. Set `approved_by`, `approved_at`. Create ReturnEvent. Send `ReturnApprovedMail`.

`rejectReturn(ReturnRequest $return, User $admin, string $reason, ?string $notes = null): ReturnRequest` — update status to `rejected`. Set `rejection_reason`, `rejected_at`. Create ReturnEvent. Send `ReturnRejectedMail`.

`receiveItems(ReturnRequest $return, User $admin, ?string $notes = null): ReturnRequest` — update status to `received`. Create ReturnEvent.

`processQC(ReturnRequest $return, User $admin, string $qcStatus, ?string $qcNotes = null): ReturnRequest` — update status to `inspected`. Set `qc_status`, `qc_notes`. Create ReturnEvent.

`completeReturn(ReturnRequest $return, User $admin, ?string $transactionId = null): ReturnRequest` — update status to `completed`. Set `refund_transaction_id`, `completed_at`. Create ReturnEvent.

`cancelReturn(ReturnRequest $return, ?string $reason = null): ReturnRequest` — update status to `cancelled`. Create ReturnEvent.

---

### TASK B-15: Create Return Mail Classes

Create three Mailable classes. Each reads the store name from `config('app.name')` and the frontend URL from `config('app.frontend_url')`.

**`backend/app/Mail/ReturnRequestConfirmationMail.php`** — accepts `ReturnRequest $return`. Subject from config: `config('mail.subjects.return_confirmation', 'Return Request Received')`. Blade view: `emails.return-confirmation`.

**`backend/app/Mail/ReturnApprovedMail.php`** — accepts `ReturnRequest $return`. Subject from config: `config('mail.subjects.return_approved', 'Your Return Request Has Been Approved')`. Blade view: `emails.return-approved`.

**`backend/app/Mail/ReturnRejectedMail.php`** — accepts `ReturnRequest $return`. Subject from config: `config('mail.subjects.return_rejected', 'Update on Your Return Request')`. Blade view: `emails.return-rejected`.

Create the three corresponding Blade views in `backend/resources/views/emails/`. Each view must use `{{ config('app.name') }}` for the brand and `{{ $return->return_number }}` for reference. No hardcoded brand names.

---

### TASK B-16: Create `CustomerReturnController` and `ReturnManagementController`

**`backend/app/Http/Controllers/Api/CustomerReturnController.php`** (storefront, auth-required):

- `index(Request $request): JsonResponse` — paginated list of authenticated user's return requests, ordered by `created_at` desc
- `store(Request $request, Order $order): JsonResponse` — validate inputs, verify `$order->user_id === auth()->id()`, call `ReturnService::createReturnRequest()`
- `show(Request $request, ReturnRequest $returnRequest): JsonResponse` — verify ownership, return with loaded `items.orderItem.product`
- `checkEligibility(Request $request, Order $order): JsonResponse` — verify ownership, call `ReturnService::checkEligibility()`
- `cancel(Request $request, ReturnRequest $returnRequest): JsonResponse` — verify ownership, only allow cancel if status is `pending`, call `ReturnService::cancelReturn()`

Validation rules for `store()`:
```
type: required|in:return,exchange,refund
reason: required|in:defective,wrong_item,not_as_described,changed_mind,size_issue,quality_issue,damaged_in_transit,other
reason_details: nullable|string|max:1000
items: required|array|min:1
items.*.order_item_id: required|exists:order_items,id
items.*.quantity: required|integer|min:1
items.*.condition: nullable|in:unopened,opened,used,damaged
items.*.notes: nullable|string|max:500
pickup_address: nullable|array
pickup_address.name: required_with:pickup_address|string
pickup_address.address_line1: required_with:pickup_address|string
pickup_address.city: required_with:pickup_address|string
pickup_address.state: required_with:pickup_address|string
pickup_address.pincode: required_with:pickup_address|string
pickup_address.phone: required_with:pickup_address|string
```

**`backend/app/Http/Controllers/Api/Admin/ReturnManagementController.php`** (admin-only):

- `index(Request $request): JsonResponse` — paginated with optional filters: `status`, `date_from`, `date_to`, `search` (by return number or order number)
- `stats(): JsonResponse` — total counts by status, total refund amount, average processing time
- `show(Request $request, ReturnRequest $returnRequest): JsonResponse` — load with order, user, items.orderItem.product
- `approve(Request $request, ReturnRequest $returnRequest): JsonResponse`
- `reject(Request $request, ReturnRequest $returnRequest): JsonResponse` — require `rejection_reason` in request
- `receiveItems(Request $request, ReturnRequest $returnRequest): JsonResponse`
- `processQC(Request $request, ReturnRequest $returnRequest): JsonResponse` — require `qc_status` in request
- `complete(Request $request, ReturnRequest $returnRequest): JsonResponse`
- `addNote(Request $request, ReturnRequest $returnRequest): JsonResponse` — append to `admin_notes`

---

### TASK B-17: Create `FailedPayment` Model and Migration

**Check first:** ECC already has a `FailedPayment` model at `backend/app/Models/FailedPayment.php`. Inspect it before creating a new migration. If the existing model is missing columns, add them via a new migration.

**Required columns:**
- `order_id` bigint FK, `user_id` bigint FK nullable
- `razorpay_payment_id` string nullable (or gateway-agnostic `gateway_payment_id` if the model uses an interface)
- `failure_reason` string nullable, `failure_code` string nullable
- `amount` integer (smallest currency unit)
- `retry_count` integer default 0
- `last_retry_at` timestamp nullable, `next_retry_at` timestamp nullable
- `recovery_email_sent` boolean default false
- `recovery_email_sent_at` timestamp nullable
- `is_recovered` boolean default false, `recovered_at` timestamp nullable

**Required on the model:**
- `RETRY_SCHEDULE` constant: array of hours between retries, loaded from `config('payment.retry_schedule', [1, 4, 24, 72])`
- `getNextRetryTime(): ?\DateTime`
- `markRecovered(): void`
- `recordRetryAttempt(): void`
- `scopeRecoverable($query)` — not recovered, retry count < max, `next_retry_at <= now()`
- `scopeNeedsRecoveryEmail($query)` — not recovered, not emailed, created within `config('payment.recovery_email_window_days', 3)` days
- `order()` belongsTo, `user()` belongsTo

---

### TASK B-18: Create `PaymentRecoveryService`

**File:** `backend/app/Services/PaymentRecoveryService.php`

**Methods:**

`recordFailedPayment(Order $order, ?string $gatewayPaymentId, ?string $failureReason, ?string $failureCode): FailedPayment` — `updateOrCreate` on `order_id`. Set `next_retry_at = now()->addHour()`.

`sendRecoveryEmail(FailedPayment $failedPayment): bool` — skip if `recovery_email_sent` or `is_recovered`. Resolve email from `$order->shipping_email` (or `$order->user->email`). Generate recovery URL. Send `PaymentRecoveryMail`. Update `recovery_email_sent = true`, `recovery_email_sent_at = now()`. Return bool.

`generateRecoveryUrl(Order $order): string` — HMAC-SHA256 using `config('app.key')` over `$order->id . $order->created_at`. Return first 32 chars of hash. URL: `config('app.frontend_url') . '/checkout/recover/' . $order->order_id . '?token=' . $shortToken`.

`verifyRecoveryToken(Order $order, string $token): bool` — regenerate expected token, use `hash_equals()`.

`processPendingRecoveryEmails(int $limit = 50, bool $dryRun = false): int` — query `FailedPayment::needsRecoveryEmail()`, call `sendRecoveryEmail()` for each. Add `usleep(100000)` between sends to avoid rate limiting. Return count sent.

`markAsRecovered(Order $order): void`

`getStats(?\DateTime $from = null, ?\DateTime $to = null): array` — default last 30 days. Return `{ total_failed, total_amount, recovered_count, recovered_amount, recovery_rate, emails_sent, pending_recovery }`.

---

### TASK B-19: Create `PaymentRecoveryMail` Mailable

**File:** `backend/app/Mail/PaymentRecoveryMail.php`

Constructor: `Order $order`, `string $recoveryUrl`.

Subject from config: `config('mail.subjects.payment_recovery', 'Complete your purchase')`.

Blade view: `backend/resources/views/emails/payment-recovery.blade.php`. Show order summary (items, total). Prominent CTA button pointing to `$recoveryUrl`. Use `{{ config('app.name') }}` for brand. No hardcoded store names.

---

### TASK B-20: Create `PaymentAnalyticsService`

**File:** `backend/app/Services/PaymentAnalyticsService.php`

**Dependencies:** `Order` model, `PaymentTransaction` model (use ECC's existing payment transaction model), `FraudCheck` model, `RefundRequest` model.

Inspect ECC's existing `Order` model for payment status constants. Map to: paid, failed, refunded, partially_refunded as appropriate.

**Methods:**

`getDashboard(?\DateTime $from = null, ?\DateTime $to = null): array` — default `from = startOfMonth`, `to = now()`. Return: `{ summary, success_rate, fraud_metrics, refund_metrics, daily_breakdown, payment_methods, top_failure_reasons }`.

`getSummary(\DateTime $from, \DateTime $to): array` — `{ total_orders, successful_payments, total_revenue, average_order_value, pending_payments, failed_payments }`.

`getSuccessRate(\DateTime $from, \DateTime $to): array` — compute rate, compare to previous period of same length, return `{ current_rate, previous_rate, trend, total_attempts, successful, failed }`.

`getFraudMetrics(\DateTime $from, \DateTime $to): array` — from `FraudCheck` model: `{ total_checks, blocked_count, review_count, allowed_count, block_rate }`.

`getRefundMetrics(\DateTime $from, \DateTime $to): array` — from `RefundRequest` model: `{ total_refunds, total_amount, pending_count, approved_count, rejected_count }`.

`getDailyBreakdown(\DateTime $from, \DateTime $to): array` — group orders by date, return array of `{ date, orders, revenue, success_rate }`.

`getPaymentMethodBreakdown(\DateTime $from, \DateTime $to): array` — group by payment method.

`getTopFailureReasons(\DateTime $from, \DateTime $to): array` — group `FailedPayment` by `failure_reason`, return top 10.

`getRecoveryStats(\DateTime $from = null, \DateTime $to = null): array` — delegate to `PaymentRecoveryService::getStats()`.

---

### TASK B-21: Create `PaymentAnalyticsController` (Admin)

**File:** `backend/app/Http/Controllers/Api/Admin/PaymentAnalyticsController.php`

All routes require admin middleware.

- `dashboard(Request $request): JsonResponse` — accept `from` and `to` query params (nullable), delegate to `PaymentAnalyticsService::getDashboard()`
- `realtime(): JsonResponse` — return last-hour payment counts from DB
- `successRate(Request $request): JsonResponse`
- `dailyBreakdown(Request $request): JsonResponse`
- `recoveryStats(Request $request): JsonResponse` — delegate to `PaymentRecoveryService::getStats()`
- `refundMetrics(Request $request): JsonResponse`
- `failureReasons(Request $request): JsonResponse`

---

### TASK B-22: Create `Page` Model and Migration

**Migration:** `backend/database/migrations/{timestamp}_create_pages_table.php`

Columns: `id`, `title` string, `slug` string unique, `content` longtext nullable, `meta_title` string nullable, `meta_description` text nullable, `meta_keywords` string nullable, `featured_image` string nullable, `template` string default `default`, `is_published` boolean default false, `show_in_menu` boolean default false, `menu_order` integer default 0, `published_at` timestamp nullable, `created_by` bigint FK nullable, `updated_by` bigint FK nullable, `softDeletes()`, `timestamps()`.

**Model:** `backend/app/Models/Page.php`

- Template constants: `TEMPLATE_DEFAULT = 'default'`, `TEMPLATE_FULL_WIDTH = 'full-width'`, `TEMPLATE_SIDEBAR = 'sidebar'`
- Boot: auto-generate `slug` from `Str::slug($title)` if not set on creating
- Accessor `getEffectiveMetaTitleAttribute()`: return `meta_title ?? $this->title`
- Scope `published()`: `where('is_published', true)->whereNotNull('published_at')->where('published_at', '<=', now())`
- Scope `inMenu()`: `published()->where('show_in_menu', true)->orderBy('menu_order')`
- `createdBy()` belongsTo User, `updatedBy()` belongsTo User

---

### TASK B-23: Create `PageController` (Public) and `AdminPageController` (Admin)

**`backend/app/Http/Controllers/Api/PageController.php`** (public):

- `menu(): JsonResponse` — return `Page::inMenu()->select(['id', 'title', 'slug', 'menu_order'])->get()`
- `show(string $slug): JsonResponse` — find by slug, `published()` scope, return page data including `effective_meta_title`

**`backend/app/Http/Controllers/Api/Admin/PageController.php`** (admin):

- `index(): JsonResponse` — all pages with pagination, include trashed if `withTrashed` param
- `store(Request $request): JsonResponse` — validate and create page, set `created_by = auth()->id()`
- `show(Page $page): JsonResponse`
- `update(Request $request, Page $page): JsonResponse` — set `updated_by = auth()->id()`
- `destroy(Page $page): JsonResponse` — soft delete
- `publish(Page $page): JsonResponse` — set `is_published = true`, `published_at = now()` if null
- `unpublish(Page $page): JsonResponse` — set `is_published = false`
- `reorder(Request $request): JsonResponse` — accept array of `{ id, order }`, bulk update `menu_order`

---

### TASK B-24: Create `InvoiceService` (PDF Generation)

**Check first:** ECC already has `backend/app/Services/InvoiceService.php`. Inspect it. If it does not currently generate PDFs via barryvdh/dompdf, update it to add that capability.

**Prerequisite:** Ensure `barryvdh/laravel-dompdf` is in `composer.json`. If it is not, add it. The package alias is `Barryvdh\DomPDF\Facade\Pdf`.

**Methods to add or ensure exist:**

`getOrGenerateInvoice(Order $order): string` — check if `Storage::disk('local')->exists("invoices/{$order->order_id}.pdf")`. If exists, return path. Otherwise call `generateInvoice()`.

`regenerateInvoice(Order $order): string` — delete if exists, regenerate.

`generateInvoice(Order $order): string` — load order with `items.product` (and variants if applicable). Prepare invoice data. Call `Pdf::loadView('invoices.invoice', $data)`, set A4 portrait, save to `storage/app/invoices/{order->order_id}.pdf`.

`getInvoiceNumber(Order $order): string` — return `'INV-' . $order->order_id`.

`prepareInvoiceData(Order $order): array` — collect order details, items, totals, store name from `config('app.name')`, store address from `config('app.address', [])`.

**Create Blade view:** `backend/resources/views/invoices/invoice.blade.php`

Must display: store name (`config('app.name')`), invoice number, order date, customer name and address, ordered items (name, quantity, unit price, line total), subtotals, taxes, total. No hardcoded brand names. Use `config('app.name')` throughout.

---

### TASK B-25: Create `InvoiceController`

**File:** `backend/app/Http/Controllers/Api/InvoiceController.php`

`downloadForUser(Order $order): BinaryFileResponse` — verify `$order->user_id === auth()->id()`, verify `canDownloadInvoice($order)`, call `InvoiceService::getOrGenerateInvoice()`, return `response()->download($path, $filename, ['Content-Type' => 'application/pdf'])`.

`downloadForGuest(Request $request, string $orderId): BinaryFileResponse` — find order by `order_id` string field. Require `token` query param. Verify via `Order::verifyAccessToken($token)` or equivalent. Verify `canDownloadInvoice($order)`. Return download response.

`canDownloadInvoice(Order $order): bool` — allow if `payment_status` is paid or cod. Deny if `status` is cancelled.

**Note on `verifyAccessToken`:** If ECC's Order model does not have this method, add it. Generate the expected token as `hash_hmac('sha256', $order->id . $order->created_at->toString(), config('app.key'))`, return first 32 chars. Verify with `hash_equals()`.

---

### TASK B-26: Create Scheduled Console Commands

Create the following commands. Each must be registered in `backend/app/Console/Kernel.php` (or the Laravel 11 equivalent `bootstrap/app.php` console schedule) with the appropriate schedule.

**`backend/app/Console/Commands/ProcessAbandonedCarts.php`**
- Signature: `abandoned-carts:process`
- Description: Process abandoned carts and send recovery emails
- Schedule: every 30 minutes (`->everyThirtyMinutes()`)
- Handle: call `AbandonedCartService::processAbandonedCarts()`, log results

**`backend/app/Console/Commands/ProcessPaymentRecovery.php`**
- Signature: `payments:recover {--limit=50} {--dry-run}`
- Description: Send payment recovery emails for failed payments
- Schedule: hourly
- Handle: call `PaymentRecoveryService::processPendingRecoveryEmails($limit, $dryRun)`, log count

**`backend/app/Console/Commands/CleanupPaymentData.php`**
- Signature: `payments:cleanup`
- Description: Clean up old payment recovery data
- Schedule: daily at 3 AM
- Handle: delete `FailedPayment` records older than `config('payment.cleanup_after_days', 90)` days that are recovered. Delete stale CartRecoveryToken records older than 30 days.

**`backend/app/Console/Commands/CheckPendingOrders.php`** (may already exist — inspect first)
- Signature: `orders:check-pending`
- Schedule: every 15 minutes
- Handle: find orders with `payment_status = pending` older than `config('payment.pending_timeout_minutes', 30)` minutes, mark them failed, trigger recovery.

---

### TASK B-27: Register All New Routes in `routes/api.php`

**Important:** ECC uses `/api/v1/` prefix. All new routes go inside the `Route::prefix('v1')->group(...)` block. Do not break existing routes.

Add the following route groups:

```
// Cart recovery (public, no auth)
GET  /v1/cart/recover/{token}            → CartRecoveryController@recover
GET  /v1/cart/email/track/{emailId}/open → CartRecoveryController@trackOpen

// CMS Pages (public)
GET  /v1/pages/menu   → PageController@menu
GET  /v1/pages/{slug} → PageController@show

// Customer Returns (auth required)
middleware: auth:api
GET    /v1/returns                                   → CustomerReturnController@index
POST   /v1/orders/{order}/returns                    → CustomerReturnController@store
GET    /v1/orders/{order}/return-eligibility         → CustomerReturnController@checkEligibility
GET    /v1/returns/{returnRequest}                   → CustomerReturnController@show
POST   /v1/returns/{returnRequest}/cancel            → CustomerReturnController@cancel

// Invoice downloads
middleware: auth:api
GET  /v1/orders/{order}/invoice → InvoiceController@downloadForUser
// Guest invoice (public, token-protected)
GET  /v1/track/{orderId}/invoice → InvoiceController@downloadForGuest
// Throttle guest invoice: 10 per minute

// Admin: Shipping & Warehouses
middleware: auth:api + admin
GET    /v1/admin/shipping/warehouses                       → ShippingController@warehouses
POST   /v1/admin/shipping/warehouses                       → ShippingController@storeWarehouse
PUT    /v1/admin/shipping/warehouses/{warehouse}           → ShippingController@updateWarehouse
DELETE /v1/admin/shipping/warehouses/{warehouse}           → ShippingController@deleteWarehouse
POST   /v1/admin/shipping/rates                            → ShippingController@calculateRates
GET    /v1/admin/shipping/serviceability                   → ShippingController@checkServiceability
POST   /v1/admin/shipping/shipments                        → ShippingController@createShipment
GET    /v1/admin/shipping/shipments/{shipment}/track       → ShippingController@trackShipment
POST   /v1/admin/shipping/shipments/{shipment}/cancel      → ShippingController@cancelShipment
GET    /v1/admin/shipping/shipments/{shipment}/label       → ShippingController@getLabel

// Admin: Returns
middleware: auth:api + admin
GET    /v1/admin/returns                             → Admin\ReturnManagementController@index
GET    /v1/admin/returns/stats                       → Admin\ReturnManagementController@stats
GET    /v1/admin/returns/{returnRequest}             → Admin\ReturnManagementController@show
POST   /v1/admin/returns/{returnRequest}/approve     → Admin\ReturnManagementController@approve
POST   /v1/admin/returns/{returnRequest}/reject      → Admin\ReturnManagementController@reject
POST   /v1/admin/returns/{returnRequest}/receive     → Admin\ReturnManagementController@receiveItems
POST   /v1/admin/returns/{returnRequest}/qc          → Admin\ReturnManagementController@processQC
POST   /v1/admin/returns/{returnRequest}/complete    → Admin\ReturnManagementController@complete
POST   /v1/admin/returns/{returnRequest}/note        → Admin\ReturnManagementController@addNote

// Admin: Payment Analytics
middleware: auth:api + admin
GET  /v1/admin/analytics/payments/dashboard  → Admin\PaymentAnalyticsController@dashboard
GET  /v1/admin/analytics/payments/realtime   → Admin\PaymentAnalyticsController@realtime
GET  /v1/admin/analytics/payments/success-rate → Admin\PaymentAnalyticsController@successRate
GET  /v1/admin/analytics/payments/daily      → Admin\PaymentAnalyticsController@dailyBreakdown
GET  /v1/admin/analytics/payments/recovery   → Admin\PaymentAnalyticsController@recoveryStats
GET  /v1/admin/analytics/payments/refunds    → Admin\PaymentAnalyticsController@refundMetrics
GET  /v1/admin/analytics/payments/failures   → Admin\PaymentAnalyticsController@failureReasons

// Admin: CMS Pages
middleware: auth:api + admin
GET    /v1/admin/pages          → Admin\PageController@index
POST   /v1/admin/pages          → Admin\PageController@store
GET    /v1/admin/pages/{page}   → Admin\PageController@show
PUT    /v1/admin/pages/{page}   → Admin\PageController@update
DELETE /v1/admin/pages/{page}   → Admin\PageController@destroy
POST   /v1/admin/pages/{page}/publish   → Admin\PageController@publish
POST   /v1/admin/pages/{page}/unpublish → Admin\PageController@unpublish
POST   /v1/admin/pages/reorder          → Admin\PageController@reorder

// Admin: Abandoned Carts
middleware: auth:api + admin
GET  /v1/admin/abandoned-carts        → AbandonedCartsController@index (or AdminController@abandonedCarts)
GET  /v1/admin/abandoned-carts/stats  → AdminController@abandonedCartStats
POST /v1/admin/abandoned-carts/{cart}/send-recovery → AdminController@sendRecoveryEmail

// Shipping webhooks (public, signature-verified)
POST /v1/webhook/shipping/delhivery   → ShippingWebhookController@delhivery
POST /v1/webhook/shipping/shiprocket  → ShippingWebhookController@shiprocket
```

---

### TASK B-28: Secure the JWT Auth Token Storage

**File:** `backend/frontend/src/services/api.ts` — this is the **frontend** api.ts (see PART 2 for frontend path).

**Backend task:** Ensure the `AuthController` sets the refresh token in an `httpOnly` cookie. Check the existing `login()` and `refresh()` methods in `backend/app/Http/Controllers/Api/AuthController.php`.

If the current implementation only returns both tokens in the JSON body, update it to:
1. Return the `access_token` in the JSON response body (short-lived, e.g. 15 minutes — read from `config('jwt.ttl', 15)`)
2. Set the `refresh_token` in an `httpOnly`, `SameSite=Lax`, `Secure` (in production) cookie. Cookie name from `config('jwt.refresh_cookie_name', 'refresh_token')`. Cookie expiry from `config('jwt.refresh_ttl', 20160)` minutes.
3. In the `refresh()` endpoint, read the refresh token from the cookie (not from the request body).

This change means the refresh token is never accessible to JavaScript and cannot be stolen via XSS.

---

## PART 2 — FRONTEND TASKS

---

### TASK F-01: Upgrade `api.ts` to Use `failedQueue` Token Refresh Pattern

**File:** `frontend/src/services/api.ts`

The current implementation redirects to `/admin/login` on 401. This is inadequate for storefront sessions and race conditions.

Replace the response interceptor with the `failedQueue` pattern:

1. Declare `let isRefreshing = false` and `let failedQueue: Array<{resolve, reject}> = []` at module scope.
2. In the 401 handler: if `error.response.data.code === 'TOKEN_EXPIRED'` and `!originalRequest._retry`:
   - If `isRefreshing`, push to `failedQueue` (queue will be flushed with the new token when refresh completes)
   - Else set `isRefreshing = true`, set `originalRequest._retry = true`
   - Call `POST /auth/refresh` — **read refresh token from cookie** (sent automatically because `withCredentials: true` must be set on the axios instance)
   - On success: call `processQueue(null, newToken)`, update stored token, retry original request
   - On failure: call `processQueue(error, null)`, clear stored token, redirect to login
3. For other 401s (invalid token, not expired): clear stored token, redirect.

**Auth token storage:** The access token should be stored in memory (a module-level variable, not `localStorage`) to prevent XSS. Update all references to token storage accordingly. If `localStorage` is required for persistence across page reloads, store only the access token (not the refresh token) in `localStorage`. The refresh token must only exist in the `httpOnly` cookie.

**Add `withCredentials: true`** to the axios instance creation so cookies are sent cross-origin.

---

### TASK F-02: Add `authSlice` to Redux Store

**File:** `frontend/src/store/authSlice.ts` (new file)

State shape:
```typescript
interface AuthState {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}
```

Async thunks:
- `checkAuth()` — call `GET /auth/me`. On success set user and `isAuthenticated: true`. On 401 clear state.
- `loginUser(credentials)` — call `POST /auth/login`. On success set `accessToken` and `user`.
- `logoutUser()` — call `POST /auth/logout`. Clear state regardless of response.

Reducers: `setAccessToken(state, action)` — updates just the token (used by refresh interceptor).

**Update `frontend/src/store/index.ts`:** Add `auth: authReducer` to the root reducer.

---

### TASK F-03: Add `ordersSlice` to Redux Store

**File:** `frontend/src/store/ordersSlice.ts` (new file)

State shape: `{ orders: Order[], currentOrder: Order | null, isLoading: boolean, error: string | null }`

Async thunks: `fetchOrders()` → `GET /orders`, `fetchOrder(orderId)` → `GET /orders/{id}`.

Add `orders: ordersReducer` to store root reducer.

---

### TASK F-04: Add `licenseSlice` to Redux Store

**File:** `frontend/src/store/licenseSlice.ts` (new file)

State shape:
```typescript
interface LicenseState {
  modules: Record<string, ModuleStatus>;
  isLoading: boolean;
  isLoaded: boolean;
  error: string | null;
  lastFetched: number | null;
}
```

Cache duration: read from a constant `CACHE_DURATION_MS`, set to `5 * 60 * 1000` (5 minutes).

Thunks:
- `fetchModulesStatus(force: boolean = false)` — skip if cache is valid and `!force`. Call `GET /v1/modules/status`. On success, set `modules` and `lastFetched = Date.now()`.
- `forceRefreshModulesStatus()` — always fetch, update state.

Reducers: `clearLicenseState()`, `invalidateLicenseCache()`.

Add `license: licenseReducer` to store root reducer.

**Type definition** `ModuleStatus` (add to `frontend/src/types/index.ts` or a new `frontend/src/types/license.ts`):
```typescript
interface ModuleStatus {
  module_key: string;
  module_name: string;
  is_active: boolean;
  description?: string;
}
```

---

### TASK F-05: Create `licenseService`

**File:** `frontend/src/services/licenseService.ts`

```typescript
// Public — no auth
getModulesStatus(): api.get('/v1/modules/status')
checkModule(moduleKey: string): api.get(`/v1/modules/${moduleKey}/check`)

// Admin only
getAllLicenses(): api.get('/v1/license/modules')
activateLicense(data): api.post('/v1/license/activate', data)
deactivateLicense(): api.post('/v1/license/deactivate')
```

Export as `licenseService` object. Add it to the existing `services/index.ts` export barrel if one exists.

---

### TASK F-06: Create `returnService`

**File:** `frontend/src/services/returnService.ts`

```typescript
// Storefront (auth required)
checkEligibility(orderId: number): api.get(`/v1/orders/${orderId}/return-eligibility`)
getMyReturns(): api.get('/v1/returns')
getReturn(returnId: number): api.get(`/v1/returns/${returnId}`)
createReturn(orderId: number, data: CreateReturnPayload): api.post(`/v1/orders/${orderId}/returns`, data)
cancelReturn(returnId: number): api.post(`/v1/returns/${returnId}/cancel`)

// Admin
getAdminReturns(params): api.get('/v1/admin/returns', { params })
getReturnStats(): api.get('/v1/admin/returns/stats')
approveReturn(id): api.post(`/v1/admin/returns/${id}/approve`)
rejectReturn(id, data): api.post(`/v1/admin/returns/${id}/reject`, data)
receiveItems(id): api.post(`/v1/admin/returns/${id}/receive`)
processQC(id, data): api.post(`/v1/admin/returns/${id}/qc`, data)
completeReturn(id, data): api.post(`/v1/admin/returns/${id}/complete`, data)
```

Add TypeScript interfaces for `CreateReturnPayload`, `ReturnRequest`, `ReturnItem` to `frontend/src/types/`.

---

### TASK F-07: Create `SEO` Component

**File:** `frontend/src/components/seo/SEO.tsx`

Install dependency: `react-helmet-async`. Add `<HelmetProvider>` wrapper in `main.tsx` around the app.

Props interface:
```typescript
interface SEOProps {
  title?: string;
  description?: string;
  canonicalUrl?: string;
  ogImage?: string;
  ogType?: 'website' | 'article' | 'product';
  twitterCard?: 'summary' | 'summary_large_image';
  noIndex?: boolean;
  structuredData?: Record<string, unknown> | Record<string, unknown>[];
}
```

- Default title, description, og image, site name, site URL must all come from **environment variables** (`import.meta.env.VITE_SITE_NAME`, `import.meta.env.VITE_SITE_URL`, `import.meta.env.VITE_DEFAULT_OG_IMAGE`). Never hardcode brand names.
- Full title format: `{title} | {VITE_SITE_NAME}` or just `{VITE_SITE_NAME}` if no title prop.
- Render all Open Graph, Twitter Card, canonical, robots, and JSON-LD `<script>` tags.

Also export helper functions (no brand-specific defaults):
- `generateProductSchema(product: ProductSchemaInput): object`
- `generateBreadcrumbSchema(items: {name: string, url: string}[]): object`
- `generateItemListSchema(products: ProductListItem[], listName: string): object`
- `generateOrganizationSchema(): object` — uses `VITE_SITE_NAME` and `VITE_SITE_URL`
- `generateWebSiteSchema(): object`
- `generateHomePageSchema(): object[]` — returns `[organizationSchema, websiteSchema]`

---

### TASK F-08: Create `LazyImage` Component

**File:** `frontend/src/components/ui/LazyImage.tsx`

Props: `src`, `alt`, `width?`, `height?`, `placeholder?` (default base64 gray SVG), `className?` (wrapper), `imgClassName?` (img tag), `style?` (img tag).

Behaviour:
- Use `loading="lazy"` and `decoding="async"` natively
- IntersectionObserver fallback for browsers without native lazy loading: `'loading' in HTMLImageElement.prototype` check
- Show blurred placeholder while the real image loads
- Fade in image on load (opacity 0 → 1, 300ms transition)
- On load/error both call the same handler that marks as loaded
- Wrapper `div` sets `position: relative`, `overflow: hidden`

Also export helper: `getOptimizedImageUrl(url: string): string` — prepends `/storage/` if not already a full URL or starts with `/images`.

---

### TASK F-09: Create `CheckoutIdleWarning` Component

**File:** `frontend/src/components/checkout/CheckoutIdleWarning.tsx`

Props: `timeout?: number` — defaults to `config value` which should be `import.meta.env.VITE_CHECKOUT_IDLE_TIMEOUT_MS` parsed as int, falling back to `5 * 60 * 1000`.

Requires a `useIdleTimer` hook. Create it at `frontend/src/hooks/useIdleTimer.ts`:
```typescript
interface UseIdleTimerOptions {
  timeout: number;
  onIdle: () => void;
  onActive?: () => void;
}
```
The hook sets up `mousemove`, `mousedown`, `keypress`, `scroll`, `touchstart` event listeners. Resets a `setTimeout` on any activity. Calls `onIdle` when the timer fires. Returns `{ resetTimer }`.

The component renders a modal overlay when idle is detected. The modal shows a message and a single "I'm still here" button. On click: set `showWarning = false`, call `resetTimer()`. The modal must use Tailwind CSS classes consistent with ECC's existing design system (inspect `frontend/src/styles/` or existing components).

---

### TASK F-10: Create `ReAuthModal` Component

**File:** `frontend/src/components/auth/ReAuthModal.tsx`

Props:
```typescript
interface ReAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (password: string) => Promise<void>;
  title?: string;
  description?: string;
  isLoading?: boolean;
}
```

Implementation:
- Use React Hook Form + Zod v4 for the password field validation
- Backdrop click calls `onClose()` and resets form
- On submit call `onConfirm(password)`, catch errors and display them inline
- Use `lucide-react` `Lock` and `X` icons
- Style with Tailwind CSS consistent with ECC's design tokens
- Auto-focus the password input when modal opens

---

### TASK F-11: Create Storefront Cart Recovery Page

**File:** `frontend/src/features/storefront/pages/CartRecovery.tsx`

This page is reached via `/recover-cart/:token`.

On mount, extract `token` from URL params, call `GET /v1/cart/recover/{token}`. On success: store the returned `session_id` in `localStorage` as `cart_session_id` (so subsequent cart API calls include it in the `X-Cart-Session` header), dispatch Redux action to refresh cart, redirect to `/cart`. On failure: show a user-facing error message and a link back to the home page.

---

### TASK F-12: Create Storefront Return Pages

Create these three pages inside `frontend/src/features/storefront/pages/`:

**`MyReturns.tsx`:**
- Auth-required page (redirect to login if not authenticated)
- Fetch returns via `returnService.getMyReturns()`
- Show list of returns with: return number, order number, status badge, type, created date
- Each row links to `/returns/{id}`
- Show "No return requests yet" empty state
- Add `<SEO title="My Returns" />` component

**`ReturnDetail.tsx`:**
- Auth-required
- Fetch return by ID via `returnService.getReturn(returnId)` — `returnId` from URL param
- Show full detail: return number, order info, items, reason, status timeline (events), refund amount, tracking if available
- If status is `pending`, show a Cancel button that calls `returnService.cancelReturn()`
- Add `<SEO title="Return #{returnRequest.return_number}" />`

**`RequestReturn.tsx`:**
- Auth-required. Receives `orderId` from URL param.
- On mount: fetch order detail + call `returnService.checkEligibility(orderId)`
- If not eligible: display reason and back button
- If eligible: show form with:
  - Checklist of returnable items with quantity selectors
  - Return type selector: Return, Exchange, or Refund
  - Return reason dropdown (values: `defective`, `wrong_item`, `not_as_described`, `changed_mind`, `size_issue`, `quality_issue`, `damaged_in_transit`, `other`)
  - Optional description textarea
  - Optional pickup address form (pre-fill from order's shipping address)
- On submit: call `returnService.createReturn()`, on success navigate to `/returns/{newReturnId}`
- Add `<SEO title="Request Return" />`

---

### TASK F-13: Create Storefront Dynamic CMS Page

**File:** `frontend/src/features/storefront/pages/DynamicPage.tsx`

Route: `/page/:slug`

On mount, fetch `GET /v1/pages/{slug}`. Show 404 message if not found. Render `page.content` as HTML using `dangerouslySetInnerHTML`. Apply the appropriate layout based on `page.template` (`default`, `full-width`, `sidebar`). Add `<SEO title={page.meta_title ?? page.title} description={page.meta_description} />`.

---

### TASK F-14: Create Admin Returns Management Page

**File:** `frontend/src/features/admin/pages/ReturnManagement.tsx`

Layout: Use existing `AdminLayout`. Style consistently with other admin pages (e.g. `OrderList.tsx`).

Features:
- Table of all return requests with columns: Return #, Order #, Customer, Type, Reason, Status, Refund Amount, Created At
- Status badge with colour coding (pending=yellow, approved=green, rejected=red, completed=blue)
- Filter bar: status dropdown, date range pickers
- Click row to expand detail or navigate to detail view
- Per-row action buttons based on status:
  - `pending`: Approve, Reject
  - `approved`: Mark Received
  - `received`: Process QC (shows QC status selector)
  - `inspected`: Complete
- Stats cards at top: Total, Pending, Approved, Completed, Total Refund Amount

---

### TASK F-15: Create Admin Payment Analytics Page

**File:** `frontend/src/features/admin/pages/PaymentAnalyticsPage.tsx`

**Note:** ECC already has `AnalyticsPage.tsx`. Inspect it. If it does not yet include payment-specific analytics, create a new page or add a "Payments" tab to the existing analytics page.

Sections:
1. **Summary Cards:** Total orders, Successful payments, Total revenue, Average order value, Failed payments, Pending payments — data from `GET /v1/admin/analytics/payments/dashboard`
2. **Success Rate:** Current rate percentage, trend vs previous period, visual indicator
3. **Daily Breakdown:** Line chart (use `recharts` which is already in ECC's dependencies) showing orders and revenue by date
4. **Payment Methods:** Pie chart breakdown
5. **Top Failure Reasons:** Horizontal bar chart or ranked list
6. **Recovery Metrics:** Cards showing failed payment recovery rate, recovery revenue, pending recovery count — data from `GET /v1/admin/analytics/payments/recovery`
7. **Fraud Metrics:** Block rate, review rate — from dashboard data

Date range picker: default to current month. On change, refetch all sections.

---

### TASK F-16: Create Admin Abandoned Carts Page

**File:** `frontend/src/features/admin/pages/AbandonedCarts.tsx`

Sections:
- Stats bar: Abandoned today, Recovery rate (%), Emails sent, Revenue recovered — from `GET /v1/admin/abandoned-carts/stats`
- Table: Cart session or user email, Items count, Cart value, Abandoned at, Emails sent count, Status (abandoned/recovered)
- Per-row action: "Send Recovery Email" button → `POST /v1/admin/abandoned-carts/{cart}/send-recovery`
- Filter by: date range, status (abandoned / recovered)

---

### TASK F-17: Create Admin Shipping Management Page

**File:** `frontend/src/features/admin/pages/ShippingManagement.tsx`

Tabs:
1. **Warehouses:** List all warehouses. Create/Edit modal with all warehouse fields. Toggle active/inactive. Mark as primary.
2. **Shipments:** List recent shipments with AWB, carrier, status, order number, created at. Track button opens tracking info modal.
3. **Rate Calculator:** Form to enter weight, dimensions, pincodes. On submit calls `POST /v1/admin/shipping/rates`, displays rates per carrier.

---

### TASK F-18: Create Admin CMS Pages Manager

**File:** `frontend/src/features/admin/pages/CMSPages.tsx`

Features:
- List all pages with: Title, Slug, Status (published/draft), Show in menu, Order, Actions
- Create page: opens a form with title, slug (auto-generated but editable), rich text content area (use a `<textarea>` with Markdown support or a simple HTML editor using a `contenteditable` div), meta title, meta description, template selector, show in menu toggle, menu order input
- Edit page: same form pre-filled
- Publish/Unpublish toggle button per row
- Delete (soft) per row
- Drag-to-reorder if `show_in_menu` pages (calls `/v1/admin/pages/reorder`)

---

### TASK F-19: Register All New Routes in the Frontend Router

**File:** `frontend/src/App.tsx`

**Add `React.lazy()` imports** for every new page (maintain the existing lazy-loading pattern).

**Add storefront routes** (inside the `StorefrontLayout` route group):
```
/recover-cart/:token   → CartRecovery
/returns               → MyReturns        (auth required)
/returns/:returnId     → ReturnDetail     (auth required)
/orders/:orderId/return → RequestReturn   (auth required)
/page/:slug            → DynamicPage
```

**Add admin routes** (inside the `AdminLayout` route group):
```
/admin/returns          → ReturnManagement
/admin/shipping         → ShippingManagement
/admin/pages            → CMSPages
/admin/payment-analytics → PaymentAnalyticsPage (or tab on existing AnalyticsPage)
/admin/abandoned-carts  → AbandonedCarts
```

**Protected route wrapper for storefront auth:** Create `frontend/src/components/auth/ProtectedRoute.tsx` if it does not exist. Checks `store.getState().auth.isAuthenticated`. If not authenticated, redirects to `/login` with `state: { from: location }`.

---

### TASK F-20: Update `App.tsx` Initialisation

**File:** `frontend/src/App.tsx`

In the root `App` component's `useEffect` (or on store initialisation), dispatch:
1. `dispatch(checkAuth())` — verify existing token is still valid on app load
2. `dispatch(fetchModulesStatus(false))` — load module license state with cache

This ensures the app knows auth state and which features are licensed before rendering.

---

### TASK F-21: Update Navigation to Include New Pages

**File:** `frontend/src/features/storefront/StorefrontLayout.tsx` and/or the Header component

Add to the authenticated user menu:
- "My Returns" → `/returns`

**File:** `frontend/src/features/admin/AdminLayout.tsx`

Add to the admin sidebar navigation:
- "Returns" (with a return icon) → `/admin/returns`
- "Shipping" → `/admin/shipping`
- "CMS Pages" → `/admin/pages`
- "Abandoned Carts" → `/admin/abandoned-carts`
- "Payment Analytics" → `/admin/payment-analytics` (or link to existing analytics with payments tab active)

---

## PART 3 — CONFIGURATION TASKS

---

### TASK C-01: Add Shipping Config

**File:** `backend/config/services.php` or create `backend/config/shipping.php`

Add shipping-specific config block:
```php
'shipping' => [
    'carriers' => [
        'shiprocket' => \App\Services\Shipping\ShiprocketCarrier::class,
        'delhivery'  => \App\Services\Shipping\DelhiveryCarrier::class,
    ],
    'default_carrier' => env('SHIPPING_DEFAULT_CARRIER', 'shiprocket'),
    'free_threshold' => env('SHIPPING_FREE_THRESHOLD', 0),   // 0 = disabled
    'fallback_rate'  => env('SHIPPING_FALLBACK_RATE', 0),
    'default_weight_kg' => env('SHIPPING_DEFAULT_WEIGHT', 0.5),
    'default_dimensions' => [
        'length' => env('SHIPPING_DEFAULT_LENGTH', 20),
        'width'  => env('SHIPPING_DEFAULT_WIDTH', 15),
        'height' => env('SHIPPING_DEFAULT_HEIGHT', 10),
    ],
    'shiprocket' => [
        'email'    => env('SHIPROCKET_EMAIL'),
        'password' => env('SHIPROCKET_PASSWORD'),
        'base_url' => env('SHIPROCKET_BASE_URL', 'https://apiv2.shiprocket.in/v1/external'),
    ],
    'delhivery' => [
        'api_key'        => env('DELHIVERY_API_KEY'),
        'sandbox'        => env('DELHIVERY_SANDBOX', true),
        'webhook_secret' => env('DELHIVERY_WEBHOOK_SECRET'),
    ],
],
```

---

### TASK C-02: Add Cart and Returns Config

**File:** `backend/config/cart.php` (create if not exists)

```php
return [
    'abandonment_sequence' => [
        1  => 'first_reminder',
        6  => 'second_reminder',
        24 => 'final_offer',
    ],
    'final_offer_discount'  => env('CART_FINAL_OFFER_DISCOUNT', 50.00),
    'recovery_token_ttl_days' => env('CART_RECOVERY_TOKEN_TTL', 7),
];
```

**File:** `backend/config/returns.php` (create if not exists)

```php
return [
    'window_days'              => env('RETURNS_WINDOW_DAYS', 7),
    'non_returnable_categories' => [],
];
```

---

### TASK C-03: Add Payment Config

**File:** `backend/config/payment.php` — add or update:

```php
'retry_schedule'          => [1, 4, 24, 72],
'recovery_email_window_days' => env('PAYMENT_RECOVERY_WINDOW_DAYS', 3),
'cleanup_after_days'      => env('PAYMENT_CLEANUP_AFTER_DAYS', 90),
'pending_timeout_minutes' => env('PAYMENT_PENDING_TIMEOUT', 30),
'refresh_cookie_name'     => env('JWT_REFRESH_COOKIE', 'refresh_token'),
```

---

### TASK C-04: Add `.env.example` Entries

Append these to `backend/.env.example` (do not set actual values — use empty or descriptive placeholder strings):

```
# Shipping
SHIPPING_DEFAULT_CARRIER=shiprocket
SHIPPING_FREE_THRESHOLD=0
SHIPPING_FALLBACK_RATE=0
SHIPROCKET_EMAIL=
SHIPROCKET_PASSWORD=
SHIPROCKET_BASE_URL=https://apiv2.shiprocket.in/v1/external
DELHIVERY_API_KEY=
DELHIVERY_SANDBOX=true
DELHIVERY_WEBHOOK_SECRET=

# Cart Recovery
CART_FINAL_OFFER_DISCOUNT=50.00
CART_RECOVERY_TOKEN_TTL=7

# Returns
RETURNS_WINDOW_DAYS=7

# Payment Recovery
PAYMENT_RECOVERY_WINDOW_DAYS=3
PAYMENT_CLEANUP_AFTER_DAYS=90
PAYMENT_PENDING_TIMEOUT=30

# JWT
JWT_REFRESH_COOKIE=refresh_token

# Frontend URL (used in email links)
FRONTEND_URL=http://localhost:5173
```

Append to `frontend/.env.example`:

```
VITE_SITE_NAME=
VITE_SITE_URL=
VITE_DEFAULT_OG_IMAGE=/og-default.png
VITE_CHECKOUT_IDLE_TIMEOUT_MS=300000
```

---

## PART 4 — TESTING TASKS

---

### TASK T-01: Create Backend Feature Tests

Create test files in `backend/tests/Feature/` (or wherever ECC's test suite lives — inspect `phpunit.xml` first).

**`ReturnTest.php`:**
- Test: authenticated user can check eligibility for a delivered order
- Test: authenticated user cannot check eligibility for someone else's order (403)
- Test: user can create a return request for a delivered order within the window
- Test: return request is rejected if order is not delivered
- Test: return request is rejected if outside the return window
- Test: admin can approve a return request
- Test: admin can reject a return request with a reason

**`ShippingTest.php`:**
- Test: admin can list warehouses
- Test: admin can create a warehouse
- Test: admin can calculate shipping rates (mock carrier HTTP calls)
- Test: shipping webhook updates shipment status

**`AbandonedCartTest.php`:**
- Test: cart recovery token can be generated
- Test: valid token recovers the cart
- Test: expired token returns 404
- Test: already-used token returns 404
- Test: `processAbandonedCarts` sends emails only to carts in the correct time window

**`InvoiceTest.php`:**
- Test: authenticated user can download invoice for their own paid order
- Test: authenticated user cannot download invoice for another user's order (403)
- Test: guest can download invoice with valid token
- Test: guest cannot download invoice with invalid token (401)

**`PaymentAnalyticsTest.php`:**
- Test: admin can access payment dashboard
- Test: non-admin cannot access payment dashboard (403)

---

### TASK T-02: Create Frontend Unit Tests

If ECC does not yet have a testing setup, install Vitest: `npm install --save-dev vitest @testing-library/react @testing-library/jest-dom jsdom`.

**`authSlice.test.ts`:**
- Test: initial state is unauthenticated
- Test: `loginUser` thunk sets user and token on success
- Test: `logoutUser` thunk clears state
- Test: `setAccessToken` updates token only

**`licenseSlice.test.ts`:**
- Test: `fetchModulesStatus` with valid cache does not make a new API call
- Test: `fetchModulesStatus(true)` (force) always fetches

**`returnService.test.ts`:**
- Test: `checkEligibility` calls correct endpoint
- Test: `createReturn` sends correct payload shape

---

## PART 5 — EXECUTION ORDER

Run tasks in this order to avoid dependency errors:

1. **C-01, C-02, C-03, C-04** — config files first
2. **B-01** — interface before implementations
3. **B-02, B-03** — carrier implementations
4. **B-04** — Warehouse model/migration
5. **B-05** — Shipment models/migration
6. **B-06** — ShippingService
7. **B-07, B-08** — Shipping controllers
8. **B-10** — Abandoned cart migrations/models
9. **B-11** — AbandonedCartMail
10. **B-09** — AbandonedCartService (depends on models + mail)
11. **B-12** — CartRecoveryController
12. **B-13** — Return models/migration
13. **B-15** — Return mail classes
14. **B-14** — ReturnService (depends on models + mail)
15. **B-16** — Return controllers
16. **B-17** — FailedPayment model/migration
17. **B-19** — PaymentRecoveryMail
18. **B-18** — PaymentRecoveryService
19. **B-20** — PaymentAnalyticsService
20. **B-21** — PaymentAnalyticsController
21. **B-22** — Page model/migration
22. **B-23** — Page controllers
23. **B-24** — InvoiceService (update existing)
24. **B-25** — InvoiceController
25. **B-26** — Console commands
26. **B-27** — Register all routes
27. **B-28** — Secure JWT auth
28. **F-01 through F-21** — all frontend tasks in order
29. **T-01, T-02** — tests last

After each migration, run `php artisan migrate` to verify it runs without error before moving to the next task.

---

## PART 6 — RULES THE AGENT MUST FOLLOW

1. **Never hardcode brand names, store names, phone numbers, or email addresses.** Every such value must come from `config('app.name')`, environment variables, or a database setting.

2. **Never hardcode API credentials.** All keys, passwords, secrets must come from `config()` backed by `.env` variables.

3. **Never hardcode thresholds or timeouts as magic numbers in business logic.** All such values (return window days, abandonment hours, retry intervals, rate limits) must be read from `config()` with a sensible default.

4. **Preserve ECC's existing architecture.** New services in `app/Services/` follow the flat service pattern. Do not add new files to `core/` unless the feature belongs to a domain that already exists there.

5. **Follow ECC's existing code style.** Inspect adjacent files before writing. Match indentation, docblock style, return type conventions, and response wrapper patterns (ECC uses `['success' => true, 'data' => ...]`).

6. **All API responses must be JSON** with the shape `{ "success": bool, "data": any, "message": string? }`. On validation error return `422`. On auth error return `401` or `403`. On not found return `404`.

7. **All frontend components must use Tailwind CSS** utility classes. Do not add inline styles except where dynamic values are required (e.g., `style={{ width: someVariable }}`).

8. **Frontend API calls must go through the central `api.ts` Axios instance** — never create separate `axios.create()` instances in individual service files.

9. **TypeScript strict mode is on.** Do not use `any` types. Define interfaces for all API response shapes in `frontend/src/types/`.

10. **Run `php artisan migrate:fresh --seed` and `npm run build` after completing all tasks** to verify there are no migration conflicts or TypeScript compilation errors.

