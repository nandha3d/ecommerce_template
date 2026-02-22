# WaferKings Shipping & Logistics Workflow

## Overview
This document covers the shipping and fulfillment process, including warehouse management, carrier integration (Delhivery, Shiprocket), rate calculation, shipment creation, real-time tracking via webhooks, label generation, and automated order status updates.

---

## Architecture

### Components
- **Frontend**: Admin Shipping Dashboard (via `omsService.ts`).
- **Backend**:
  - `Admin\ShippingController` — Warehouses, rates, serviceability, shipments, tracking, labels.
  - `ShippingWebhookController` — Carrier webhook handlers (Delhivery, Shiprocket).
  - `ShippingService` — Core shipping logic and carrier abstraction.
  - `Shipping\DelhiveryCarrier` — Delhivery API integration.
  - `Shipping\ShiprocketCarrier` — Shiprocket API integration.
- **Contracts**: `ShippingCarrierInterface` — Implemented by both carriers.
- **Database**: `warehouses`, `shipments`, `shipment_items`, `shipment_events`.

### Supported Carriers
| Carrier | Integration | Auth Mechanism |
|---------|------------|----------------|
| **Delhivery** | REST API | API Token (`X-Delhivery-Token`) |
| **Shiprocket** | REST API | HMAC SHA256 Signature (`X-Shiprocket-Signature`) |

---

## API Endpoints

### Admin Shipping Routes (`jwt.auth` + `admin`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/shipping/warehouses` | List warehouses |
| POST | `/api/admin/shipping/warehouses` | Create warehouse |
| PUT | `/api/admin/shipping/warehouses/{id}` | Update warehouse |
| DELETE | `/api/admin/shipping/warehouses/{id}` | Delete warehouse |
| POST | `/api/admin/shipping/rates` | Calculate shipping rates for order |
| GET | `/api/admin/shipping/serviceability` | Check carrier serviceability by pincode |
| POST | `/api/admin/shipping/shipments` | Create shipment with carrier |
| GET | `/api/admin/shipping/shipments/{id}/track` | Get real-time tracking info |
| POST | `/api/admin/shipping/shipments/{id}/cancel` | Cancel shipment |
| GET | `/api/admin/shipping/shipments/{id}/label` | Get/generate shipping label |

### Webhook Routes (Public, carrier-authenticated)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/webhook/shipping/delhivery` | Delhivery tracking webhook |
| POST | `/api/webhook/shipping/shiprocket` | Shiprocket tracking webhook |

---

## Detailed Workflows

### 1. Warehouse Management

#### CRUD Operations
- **Create Warehouse**: Name, code (unique), contact person, full address (line 1/2, city, state, pincode), phone, email.
- **Primary Warehouse**: One warehouse must be marked as `is_primary` — default pickup location for all shipments.
- **Constraints**: Cannot delete a warehouse if it has active (non-delivered/non-cancelled) shipments.
- **Nearest Warehouse**: `ShippingService::getNearestWarehouse()` selects the closest warehouse for a customer pincode.

### 2. Pre-Shipment Checks

#### A. Serviceability Check (`GET /admin/shipping/serviceability`)
- **Inputs**: Pincode, Carrier (optional — checks all if omitted).
- **Logic**: Calls carrier API to check if the destination pincode is serviceable.
- **Response**: Per-carrier serviceability status and expected delivery time.

#### B. Rate Calculation (`POST /admin/shipping/rates`)
- **Inputs**: Order ID (or weight + dimensions + destination pincode).
- **Logic**:
  - `ShippingService::calculateWeight()` — Computes total order weight.
  - `ShippingService::calculateDimensions()` — Computes package dimensions.
  - `ShippingService::calculateShippingRates()` — Gets rates from all available carriers.
  - `ShippingService::getBestRate()` — Returns cheapest option.
- **Response**: Array of rate options per carrier/service type.

### 3. Shipment Creation (`POST /admin/shipping/shipments`)

**Flow:**
1. **Validation**: Order must be in `confirmed`, `processing`, or `packed` status.
2. **Carrier Selection**: Admin selects Carrier (Delhivery/Shiprocket) and Service Type (Standard/Express).
3. **API Call**: `ShippingService::createShipment()` calls carrier API to book shipment.
4. **AWB Assignment**: Carrier returns AWB (Airway Bill) number.
5. **Record Creation**: Creates `Shipment` and `ShipmentItem` records.
6. **Order Update**: Updates order fulfillment status (`partial` / `fulfilled`).
7. **Event Logging**: Logs `SHIPMENT_CREATED` event in order timeline.
8. **Email**: Sends `OrderShippedMail` to customer with tracking details.

**Partial Fulfillment**: Multiple shipments can be created for a single order (e.g., items from different warehouses).

### 4. Tracking & Webhooks

#### Real-Time Tracking (`GET /admin/shipping/shipments/{id}/track`)
- Calls carrier API for latest tracking status.
- Returns: current status, location, timestamp, full tracking history.

#### Webhook Processing
Both carriers send real-time status updates via webhooks:

**Delhivery Webhook** (`POST /webhook/shipping/delhivery`):
- Auth: Validates `X-Delhivery-Token` header.
- Status mapping: `In Transit`, `Reached Hub`, `Out for Delivery`, `Delivered`, `RTO`.

**Shiprocket Webhook** (`POST /webhook/shipping/shiprocket`):
- Auth: Validates `X-Shiprocket-Signature` (HMAC SHA256).
- Status mapping: `Pickup Scheduled`, `In Transit`, `Delivered`, `RTO Initiated`.

#### Automatic Status Transitions
| Carrier Status | Shipment Status | Order Action |
|----------------|----------------|--------------|
| Pickup complete | `picked_up` | Order remains `shipped` |
| In transit | `in_transit` | — |
| Out for delivery | `out_for_delivery` | — |
| Delivered | `delivered` | If ALL shipments delivered → Order `delivered` |
| RTO initiated | `rto` | Flag for admin review |

#### Customer Notifications
Emails sent automatically on shipment status changes:
- `ShipmentStatusMail` — On pickup, out for delivery.
- `OrderShippedMail` — When order first ships.
- Delivery confirmation included in order status email.

### 5. Shipment Cancellation (`POST /admin/shipping/shipments/{id}/cancel`)
- Calls carrier API to cancel shipment.
- Updates shipment status to `cancelled`.
- If order was `shipped` and all shipments cancelled, order reverts to `packed`.

### 6. Label Generation (`GET /admin/shipping/shipments/{id}/label`)
- Returns or generates the shipping label PDF/URL.
- Label includes: AWB barcode, sender/receiver details, weight, dimensions.

---

## Configuration

### Environment Variables
```env
# Delhivery
DELHIVERY_API_URL=https://track.delhivery.com
DELHIVERY_API_TOKEN=your_token
DELHIVERY_WEBHOOK_TOKEN=your_webhook_token

# Shiprocket
SHIPROCKET_API_URL=https://apiv2.shiprocket.in
SHIPROCKET_EMAIL=your_email
SHIPROCKET_PASSWORD=your_password
SHIPROCKET_WEBHOOK_SECRET=your_secret
```

### Shipping Config (`config/shipping.php`)
```php
return [
    'default_carrier' => env('DEFAULT_SHIPPING_CARRIER', 'delhivery'),
    'free_shipping_threshold' => env('FREE_SHIPPING_THRESHOLD', 999),
    'default_shipping_charge' => env('DEFAULT_SHIPPING_CHARGE', 49),
    'carriers' => ['delhivery', 'shiprocket'],
];
```

---

## Database Schema

### `warehouses`
| Column | Type | Description |
|--------|------|-------------|
| `id` | bigint | Primary key |
| `name` | string | Warehouse name |
| `code` | string | Unique warehouse code |
| `contact_person` | string | Contact name |
| `address_line_1/2` | string | Street address |
| `city` | string | City |
| `state` | string | State |
| `pincode` | string | PIN code |
| `phone` | string | Contact phone |
| `email` | string | Contact email |
| `is_primary` | boolean | Primary warehouse flag |
| `is_active` | boolean | Active status |

### `shipments`
| Column | Type | Description |
|--------|------|-------------|
| `id` | bigint | Primary key |
| `order_id` | bigint | FK to orders |
| `warehouse_id` | bigint | FK to warehouses |
| `carrier` | enum | delhivery, shiprocket |
| `service_type` | string | Standard, Express, etc. |
| `awb_number` | string | Airway Bill number (unique) |
| `tracking_url` | string | Carrier tracking URL |
| `status` | enum | pending, picked_up, in_transit, out_for_delivery, delivered, rto, cancelled |
| `weight_kg` | decimal | Package weight |
| `dimensions` | JSON | {length, width, height} |
| `shipping_label_url` | string | Label PDF URL |
| `estimated_delivery` | date | Estimated delivery date |
| `shipped_at` | timestamp | When handed to courier |
| `delivered_at` | timestamp | When delivered |

### `shipment_items`
| Column | Type | Description |
|--------|------|-------------|
| `id` | bigint | Primary key |
| `shipment_id` | bigint | FK to shipments |
| `order_item_id` | bigint | FK to order_items |
| `quantity` | integer | Quantity in this shipment |

### `shipment_events`
| Column | Type | Description |
|--------|------|-------------|
| `id` | bigint | Primary key |
| `shipment_id` | bigint | FK to shipments |
| `status` | string | Event status |
| `location` | string | Location at time of event |
| `description` | text | Event description |
| `raw_data` | JSON | Full carrier webhook payload |
| `occurred_at` | timestamp | When event occurred |
