# COMPLETE ADMIN PANEL UI/UX DESIGN SPECIFICATION
## Enterprise E-Commerce Platform

---

## EXECUTIVE SUMMARY

### Backend Capabilities Analysis

Your Laravel backend includes **51 models** and comprehensive modules:

**Core Domain Models:**
- **Products**: Product, ProductVariant, ProductImage, ProductAttribute, ProductAttributeOption
- **Bundles & Addons**: ProductBundle, ProductBundleItem, ProductAddon, ProductAddonGroup, ProductAddonOption
- **Categories & Brands**: Category, Brand
- **Pricing**: PriceOffer, PriceSnapshot, TierSetting, CartPricingRule
- **Inventory**: InventoryReservation
- **Orders**: Order, OrderItem, OrderTaxApplication, CheckoutSession, CheckoutSetting
- **Payments**: PaymentGateway, PaymentIntent, PaymentMethod, PaymentTransaction, PaymentVelocity, FailedPayment
- **Customers**: User, Address, Wishlist, Review
- **Cart**: Cart, CartItem
- **Coupons**: Coupon, CouponUsage
- **Refunds**: RefundRequest
- **Globalization**: Currency, CurrencyRate, Timezone, TaxRate, TaxRule
- **Downloads**: ProductDownload
- **Customization**: ProductCustomization
- **Fraud Detection**: FraudCheck, BlockedEntity, SecurityAuditLog
- **Abandoned Carts**: AbandonedCart
- **Shipping**: ShippingMethod
- **System**: Module, License, SystemSetting

### Complete API Endpoint Map

#### PUBLIC ENDPOINTS (No Auth Required)
```
Products
GET    /api/v1/products
GET    /api/v1/products/featured
GET    /api/v1/products/best-sellers
GET    /api/v1/products/new-arrivals
GET    /api/v1/products/{slug}
GET    /api/v1/products/{id}/related
GET    /api/v1/products/{productId}/variants
GET    /api/v1/products/{productId}/addons
GET    /api/v1/attributes

Cart
GET    /api/v1/cart
POST   /api/v1/cart/items
PUT    /api/v1/cart/items/{itemId}
DELETE /api/v1/cart/items/{itemId}
DELETE /api/v1/cart/clear
POST   /api/v1/cart/coupon
DELETE /api/v1/cart/coupon

Bundles & Offers
GET    /api/v1/bundles
GET    /api/v1/bundles/{id}
GET    /api/v1/offers
POST   /api/v1/offers/calculate

Globalization
GET    /api/v1/context
GET    /api/v1/settings/currencies
POST   /api/v1/settings/currency/switch
GET    /api/v1/settings/timezones
POST   /api/v1/settings/timezone/switch

System & License
GET    /api/v1/system/config
GET    /api/v1/modules/features
GET    /api/v1/license/status
POST   /api/v1/license/activate
GET    /api/v1/license/check/{module}

Search
GET    /api/v1/search
GET    /api/v1/search/suggestions
```

#### AUTHENTICATED ENDPOINTS (Customer)
```
Profile
GET    /api/v1/auth/me
PUT    /api/v1/auth/profile
PUT    /api/v1/auth/password
POST   /api/v1/auth/logout

Orders
GET    /api/v1/orders
POST   /api/v1/orders
POST   /api/v1/orders/validate
GET    /api/v1/orders/{id}
GET    /api/v1/orders/number/{orderNumber}
POST   /api/v1/orders/{id}/cancel

Addresses
GET    /api/v1/addresses
POST   /api/v1/addresses
GET    /api/v1/addresses/{id}
PUT    /api/v1/addresses/{id}
DELETE /api/v1/addresses/{id}
POST   /api/v1/addresses/{id}/default

Wishlist
GET    /api/v1/wishlist
POST   /api/v1/wishlist
DELETE /api/v1/wishlist/{productId}
GET    /api/v1/wishlist/check/{productId}

Customizations
GET    /api/v1/customizations
POST   /api/v1/customizations/upload
PUT    /api/v1/customizations/{id}
POST   /api/v1/customizations/{id}/submit
DELETE /api/v1/customizations/{id}
```

#### ADMIN ENDPOINTS (Admin Auth Required)
```
Dashboard & Analytics
GET    /api/v1/admin/analytics/dashboard

Products
GET    /api/v1/admin/products
POST   /api/v1/admin/products
GET    /api/v1/admin/products/{id}
PUT    /api/v1/admin/products/{id}
DELETE /api/v1/admin/products/{id}
POST   /api/v1/admin/products/bulk

Variants
POST   /api/v1/products/{productId}/variants
PUT    /api/v1/variants/{id}
DELETE /api/v1/variants/{id}
POST   /api/v1/variants/bulk-stock
POST   /api/v1/variants/generate-matrix

Attributes
GET    /api/v1/admin/attributes
GET    /api/v1/admin/attributes/types
POST   /api/v1/admin/attributes
GET    /api/v1/admin/attributes/{id}
PUT    /api/v1/admin/attributes/{id}
DELETE /api/v1/admin/attributes/{id}

Categories & Brands
GET    /api/v1/admin/categories
POST   /api/v1/admin/categories
PUT    /api/v1/admin/categories/{id}
DELETE /api/v1/admin/categories/{id}
GET    /api/v1/admin/brands

Images
POST   /api/v1/admin/upload/images
POST   /api/v1/admin/upload/image
DELETE /api/v1/admin/upload/image

Addons
GET    /api/v1/addons
POST   /api/v1/addons
PUT    /api/v1/addons/{id}
DELETE /api/v1/addons/{id}
POST   /api/v1/addons/{id}/attach

Bundles
GET    /api/v1/admin/bundles
POST   /api/v1/admin/bundles
PUT    /api/v1/admin/bundles/{id}
DELETE /api/v1/admin/bundles/{id}

Offers
GET    /api/v1/admin/offers
GET    /api/v1/admin/offers/{id}
POST   /api/v1/admin/offers
PUT    /api/v1/admin/offers/{id}
DELETE /api/v1/admin/offers/{id}

Modules
GET    /api/v1/modules
POST   /api/v1/modules/{slug}/toggle
PUT    /api/v1/modules/{slug}/config

Shipping (Shiprocket)
POST   /api/v1/modules/shipping/shiprocket/config
GET    /api/v1/modules/shipping/shiprocket/test
POST   /api/v1/modules/shipping/shiprocket/orders

License
GET    /api/v1/license/modules
POST   /api/v1/license/revalidate
POST   /api/v1/license/deactivate

Currencies
GET    /api/v1/admin/currencies
POST   /api/v1/admin/currencies
PUT    /api/v1/admin/currencies/{id}
DELETE /api/v1/admin/currencies/{id}
POST   /api/v1/admin/currencies/{id}/toggle
POST   /api/v1/admin/currencies/{id}/default

Timezones
GET    /api/v1/admin/timezones
GET    /api/v1/admin/timezones/identifiers
POST   /api/v1/admin/timezones
PUT    /api/v1/admin/timezones/{id}
DELETE /api/v1/admin/timezones/{id}
POST   /api/v1/admin/timezones/{id}/toggle
POST   /api/v1/admin/timezones/{id}/default

Payment Gateways
GET    /api/v1/admin/payment/gateways
PUT    /api/v1/admin/payment/gateways/{id}
GET    /api/v1/admin/payment/orders/{orderId}/transactions

Customization Approval
GET    /api/v1/admin/customizations
POST   /api/v1/admin/customizations/{id}/approve
POST   /api/v1/admin/customizations/{id}/reject

Fraud Detection
GET    /api/v1/admin/fraud/dashboard
GET    /api/v1/admin/fraud/checks
GET    /api/v1/admin/fraud/blocked
POST   /api/v1/admin/fraud/block
DELETE /api/v1/admin/fraud/unblock/{id}
GET    /api/v1/admin/fraud/ip/{ip}
GET    /api/v1/admin/fraud/failed-payments

Theme
GET    /api/v1/admin/theme
PUT    /api/v1/admin/theme
POST   /api/v1/admin/theme/reset
```

---

## ADMIN PANEL STRUCTURE

### Navigation Hierarchy

```
ADMIN PANEL
├── Dashboard
├── Products
│   ├── All Products
│   ├── Add New Product
│   ├── Categories
│   ├── Brands
│   ├── Attributes (Global Variant Attributes)
│   ├── Addons
│   └── Bundles
├── Orders
│   ├── All Orders
│   ├── Pending
│   ├── Processing
│   ├── Shipped
│   ├── Completed
│   ├── Cancelled
│   └── Refunds
├── Customers
│   ├── All Customers
│   ├── Customer Groups
│   └── Reviews
├── Inventory
│   ├── Stock Management
│   ├── Reservations
│   └── Low Stock Alerts
├── Pricing
│   ├── Price Management
│   ├── Tier Pricing
│   ├── Offers
│   └── Coupons/Discounts
├── Marketing
│   ├── Customizations (Approval Queue)
│   ├── Email Campaigns
│   └── Abandoned Carts
├── Globalization
│   ├── Currencies
│   ├── Timezones
│   └── Tax Management
├── Analytics
│   ├── Dashboard
│   ├── Sales Reports
│   ├── Product Performance
│   └── Customer Insights
├── Modules
│   ├── All Modules
│   ├── License Manager
│   └── Module Configuration
├── Security
│   ├── Fraud Detection
│   ├── Blocked Entities
│   ├── Failed Payments
│   └── Audit Logs
└── Settings
    ├── General
    ├── Payments
    ├── Shipping
    ├── Theme
    ├── SEO
    └── System
```

---

## DETAILED MODULE SPECIFICATIONS

### 1. DASHBOARD MODULE

**Purpose:** Real-time overview of business metrics

**Components:**
1. Stats Cards (4 columns)
   - Total Revenue (with % change)
   - Total Orders (with % change)
   - Total Products
   - Total Customers

2. Revenue Chart (Line/Area chart)
   - Last 30 days
   - Filterable by date range

3. Top Products Table
   - Product name
   - Units sold
   - Revenue
   - View link

4. Recent Orders Table
   - Order number
   - Customer
   - Total
   - Status
   - Actions

5. Low Stock Alerts
   - Product name
   - Current stock
   - Threshold
   - Quick restock button

**API Data Structure:**
```typescript
interface DashboardStats {
  revenue: {
    total: number;
    change_percentage: number;
    currency: string;
  };
  orders: {
    total: number;
    pending: number;
    change_percentage: number;
  };
  products: {
    total: number;
    active: number;
    low_stock: number;
  };
  customers: {
    total: number;
    new_this_month: number;
    change_percentage: number;
  };
  revenue_chart: {
    date: string;
    amount: number;
  }[];
  top_products: {
    id: number;
    name: string;
    units_sold: number;
    revenue: number;
  }[];
  recent_orders: Order[];
  low_stock_products: {
    id: number;
    name: string;
    stock: number;
    threshold: number;
  }[];
}
```

---

### 2. PRODUCTS MODULE

#### 2.1 Product List Page

**Features:**
- Table/Grid view toggle
- Pagination (10, 25, 50, 100 per page)
- Multi-select with bulk actions
- Search by name, SKU
- Filters:
  - Category (multi-select tree)
  - Brand (multi-select)
  - Price range (slider)
  - Stock status (in stock, low stock, out of stock)
  - Status (active, inactive)
  - Featured/Bestseller/New badges
- Sort by: Name, Price, Stock, Date Added, Sales
- Export to CSV/Excel

**Table Columns:**
- Checkbox (for bulk selection)
- Image (thumbnail)
- Name & SKU
- Category
- Brand
- Price (base currency)
- Stock Status
- Status (active/inactive toggle)
- Featured/Bestseller/New badges
- Actions dropdown

**Actions Menu:**
- Edit
- Quick View (modal)
- Duplicate
- Delete
- View on Store (opens frontend)

**Bulk Actions:**
- Activate
- Deactivate
- Mark as Featured
- Unmark as Featured
- Delete Selected

#### 2.2 Product Create/Edit Page

**Tab Structure:**

**TAB 1: BASIC INFORMATION**
- Product Name* (auto-generate slug)
- Slug (editable, unique)
- Short Description (textarea, max 160 chars)
- Description (Rich Text Editor - TipTap)
- Category* (tree select, multi-select)
- Brand (select)
- Tags (multi-input with autocomplete)
- Product Status (active/inactive)
- Featured Product (checkbox)
- Bestseller (checkbox)
- New Arrival (checkbox)

**TAB 2: IMAGES & MEDIA**
- Primary Image* (drag & drop)
- Gallery Images (drag & drop, sortable, up to 10 images)
- Image Layout (select):
  - Grid (2x2, 3x3)
  - Slider
  - Gallery (lightbox)
  - Stacked (vertical scroll)
- Video URL (YouTube/Vimeo embed)

**TAB 3: VARIANTS** (Variant-First Model)

*Option A: Use Attribute Matrix Generator*
1. Select Attributes (e.g., Color, Size)
2. Select Options for each attribute
3. Click "Generate Variants"
4. System creates all combinations
5. Bulk edit in spreadsheet-like view:
   - SKU
   - Price
   - Sale Price
   - Cost Price
   - Stock Quantity
   - Weight
   - Images

*Option B: Manual Variant Creation*
- Click "Add Variant"
- Select attribute values
- Enter SKU*, Price*, Stock*
- Upload variant-specific images
- Save

**Variant Fields:**
- SKU* (unique)
- Price* (in cents)
- Sale Price
- Cost Price
- Stock Quantity*
- Weight (with unit selector)
- Length, Width, Height (with unit selector)
- Variant Images (up to 5)
- Status (active/inactive)

**TAB 4: PRICING**
- Base Price* (primary currency)
- Sale Price
- Cost Price
- Tier Pricing:
  - Add Tier
  - Min Quantity
  - Price or % Discount
  - Customer Group (optional)
  - Date Range (optional)
- Price Offers (link to active offers)
- Price Preview (shows calculated price with all offers)

**TAB 5: INVENTORY**
- Stock Tracking (enable/disable)
- Stock Quantity*
- Stock Threshold (low stock alert)
- Stock Status (in stock, out of stock, backorder)
- Allow Backorders (checkbox)
- SKU* (if no variants)
- Barcode
- Shipping Dimensions:
  - Weight* (with unit: kg, g, lb, oz)
  - Length, Width, Height (with unit: cm, m, in, ft)
- Compliance Fields:
  - FSSAI License
  - Batch Number
  - Manufacturing Date
  - Expiry Date
  - Origin Country (select)
  - HS Code
- Return Settings:
  - Is Returnable (toggle)
  - Return Policy Days

**TAB 6: ADDONS**
- Available Addon Groups (list with checkbox)
- Attached Addons (drag to reorder)
- For each attached addon:
  - Required (toggle)
  - Display Order

**TAB 7: BUNDLES**
- Include in Bundles (multi-select)
- Quick "Create Bundle" button

**TAB 8: DOWNLOADS** (if digital product)
- Is Digital Product (toggle)
- Is Downloadable (toggle)
- Download Files:
  - Upload file
  - File name
  - File size (auto-filled)
  - Download limit (number or unlimited)
  - Expiry days (number or never)
  - [+ Add Another File]

**TAB 9: CUSTOMIZATION**
- Has Customization (toggle)
- Customization Fields (dynamic repeater):
  - Field Type (text, textarea, file upload, select, radio)
  - Field Label*
  - Placeholder
  - Required (toggle)
  - Max Length/Size
  - Allowed File Types (if file upload)
  - Options (if select/radio)
  - [+ Add Field]

**TAB 10: ATTRIBUTES & SPECIFICATIONS**
- Nutrition Facts (key-value repeater)
  - Nutrient name
  - Value
  - Unit
  - [+ Add Row]
- Specifications (key-value repeater)
  - Spec name
  - Value
  - [+ Add Row]
- Benefits (bullet list)
  - Benefit text
  - [+ Add Benefit]
- Custom Tabs:
  - Tab Title
  - Tab Content (WYSIWYG)
  - [+ Add Tab]

**TAB 11: SEO**
- SEO Title (auto-generate from product name)
- SEO Description (max 160 chars)
- Focus Keyword
- URL Slug (auto-generate, editable)
- Open Graph Image (select from gallery or upload)
- Meta Keywords (comma-separated)

**Bottom Actions:**
- [Cancel] [Save as Draft] [Publish]

#### 2.3 Categories Page

**UI Layout:**
```
┌─────────────────────────────────────────────────────┐
│ Categories                         [+ Add Category]  │
├─────────────────────────────────────────────────────┤
│ Tree View (Left)        │ Category Details (Right)  │
│                         │                            │
│ ▼ Electronics           │ Name: Electronics          │
│   ├─ Laptops            │ Slug: electronics          │
│   ├─ Phones             │ Parent: None               │
│   └─ Tablets            │ Description: ...           │
│ ▼ Clothing              │ Image: [Upload]            │
│   ├─ Men                │ Display Order: 1           │
│   └─ Women              │ SEO Title: ...             │
│                         │ SEO Description: ...       │
│                         │ Status: Active             │
│                         │                            │
│                         │ [Save] [Delete]            │
└─────────────────────────────────────────────────────┘
```

**Features:**
- Drag & drop to reorder
- Nested categories (unlimited depth)
- Thumbnail image
- SEO fields
- Status toggle

#### 2.4 Brands Page

**Simple CRUD Table:**
- Name
- Slug
- Logo
- Website URL
- Status
- Actions

#### 2.5 Attributes Page (Global Variant Attributes)

**Purpose:** Create reusable attributes with swatches for product variants

**Attribute Types:**
1. **Color** - with color picker swatch (#FF0000)
2. **Size** - text-based (S, M, L, XL)
3. **Material** - text-based (Cotton, Polyester)
4. **Style** - text-based (Casual, Formal)
5. **Custom** - any type

**Form:**
```
Attribute Name*: [Color]
Type*: [Color ▼]
Display Type: [Swatch ▼]  (Dropdown | Radio | Swatch)

Options:
┌─────────────────────────────────────────────────────┐
│ Option Name*  | Value/Swatch    | Sort Order | [✕]  │
├─────────────────────────────────────────────────────┤
│ Red           | [🎨 #FF0000]    |     1      | [✕]  │
│ Blue          | [🎨 #0000FF]    |     2      | [✕]  │
│ Green         | [🎨 #00FF00]    |     3      | [✕]  │
└─────────────────────────────────────────────────────┘
[+ Add Option]

For Image Swatches:
- Upload swatch image (50x50px)
```

**Features:**
- Drag & drop to reorder options
- Bulk import options (CSV)
- Preview swatch display
- Used count (shows how many products use this attribute)

#### 2.6 Addons Page

**Addon Structure:**
```
Addon Group Name*: [Gift Wrapping]
Type: [Radio ▼]  (Radio | Checkbox | Dropdown)
Required: [☐]

Options:
┌─────────────────────────────────────────────────────┐
│ Option Name*  | Price Modifier | Stock | Image | [✕]│
├─────────────────────────────────────────────────────┤
│ Red Ribbon    | +$5.00         |  100  | [📁]  | [✕]│
│ Blue Ribbon   | +$5.00         |  100  | [📁]  | [✕]│
│ No Wrapping   | $0.00          |  -    |   -   | [✕]│
└─────────────────────────────────────────────────────┘
[+ Add Option]

Attach to Products:
[Search products...] [Select Multiple ▼]
[Apply to Selected]
```

#### 2.7 Bundles Page

**Bundle Types:**

**Type 1: Fixed Bundle**
```
Bundle Name*: [Weekend Warrior Pack]
Type: [Fixed ▼]

Products in Bundle:
┌─────────────────────────────────────────────────────┐
│ Product           | Variant      | Qty | Price      │
├─────────────────────────────────────────────────────┤
│ Laptop            | 16GB RAM     |  1  | $1,200     │
│ Mouse             | Wireless     |  1  | $50        │
│ Laptop Bag        | Black        |  1  | $80        │
├─────────────────────────────────────────────────────┤
│ Subtotal:                                  $1,330   │
│ Bundle Discount: [20%]                     -$266    │
│ Final Price:                               $1,064   │
└─────────────────────────────────────────────────────┘
```

**Type 2: Flexible Bundle**
```
Bundle Name*: [Build Your Own Gaming PC]
Type: [Flexible ▼]

Product Pool:
- Select from: Graphics Cards category
- Customer must choose: 1 item
- Discount: 10%

- Select from: Processors category
- Customer must choose: 1 item
- Discount: 10%

- Select from: RAM category
- Customer must choose: 1-2 items
- Discount: 5%

[+ Add Product Group]
```

**Common Fields:**
- Start Date/Time
- End Date/Time
- Active Status
- Featured (show on homepage)

---

### 3. ORDERS MODULE

#### 3.1 Order List Page

**Status Tabs:**
- All
- Pending (payment pending)
- Processing (paid, awaiting shipment)
- Shipped
- Completed
- Cancelled
- Refunded

**Table Columns:**
```
[✓] | Order # | Date | Customer | Items | Total | Payment | Fraud Risk | Status | Actions
```

**Filters Sidebar:**
- Date Range (picker)
- Status (multi-select)
- Payment Status (multi-select)
- Payment Method (multi-select)
- Fraud Risk (low, medium, high)
- Customer (search)
- Amount Range (slider)
- Shipping Method
- Country

**Bulk Actions:**
- Update Status
- Export Selected
- Print Invoices
- Send Notifications

**Order Row Actions:**
- View Details
- Edit
- Print Invoice
- Send Email
- Cancel Order
- Refund

#### 3.2 Order Detail Page

**Layout:**
```
┌──────────────────────────────────────────────────────┐
│ Order #ORD-12345                 [Print] [Email ▼]   │
│ Placed: Jan 10, 2026 3:45 PM    [Refund] [Cancel]   │
│                                                       │
│ ┌──────────────────┬─────────────────────────────┐   │
│ │ Order Items      │ Order Summary               │   │
│ │ ┌──────────────┐ │ Subtotal:        $120.00   │   │
│ │ │[Img] Product │ │ Discount (SAVE10): -$12.00 │   │
│ │ │Name          │ │ Tax (CA Tax 8%):  $8.64    │   │
│ │ │Red, Large    │ │ Shipping:         $10.00   │   │
│ │ │Qty: 2×$50.00 │ │ ─────────────────────────  │   │
│ │ └──────────────┘ │ Total:           $126.64   │   │
│ └──────────────────┴─────────────────────────────┘   │
│                                                       │
│ ┌──────────────────┬─────────────────────────────┐   │
│ │ Customer Info    │ Payment Info                │   │
│ │ John Doe         │ Method: Stripe              │   │
│ │ john@example.com │ Status: ✅ Paid             │   │
│ │ +1 234 567 8900  │ Trans: txn_abc123           │   │
│ │                  │ Date: Jan 10, 2026          │   │
│ └──────────────────┴─────────────────────────────┘   │
│                                                       │
│ ┌──────────────────┬─────────────────────────────┐   │
│ │ Shipping Address │ Billing Address             │   │
│ │ 123 Main St      │ Same as shipping            │   │
│ │ New York, NY     │                             │   │
│ │ 10001            │                             │   │
│ └──────────────────┴─────────────────────────────┘   │
│                                                       │
│ ┌──────────────────────────────────────────────────┐ │
│ │ Order Timeline                                   │ │
│ │ ● Order Placed - Jan 10, 2026 3:45 PM          │ │
│ │ ● Payment Confirmed - Jan 10, 2026 3:46 PM     │ │
│ │ ● Processing - Jan 10, 2026 4:00 PM            │ │
│ │ ○ Shipped - Pending                             │ │
│ │ ○ Delivered - Pending                           │ │
│ └──────────────────────────────────────────────────┘ │
│                                                       │
│ ┌──────────────────────────────────────────────────┐ │
│ │ Fraud Check Results                              │ │
│ │ Risk Level: 🟢 Low                               │ │
│ │ Velocity Check: ✅ Passed                        │ │
│ │ IP Check: ✅ Passed (192.168.1.1)               │ │
│ │ Email Check: ✅ Passed                           │ │
│ │ Card Check: ✅ Passed                            │ │
│ └──────────────────────────────────────────────────┘ │
│                                                       │
│ ┌──────────────────────────────────────────────────┐ │
│ │ Admin Notes (Internal)                           │ │
│ │ [Add note...]                                    │ │
│ │                                                  │ │
│ │ • Customer requested express shipping - JD       │ │
│ │   Jan 10, 2026 4:05 PM                          │ │
│ └──────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────┘
```

**Status Update Dropdown:**
```
Current Status: Processing

Update to:
○ Shipped (triggers shipping notification)
○ Completed
○ Cancelled
○ Refunded (opens refund modal)

[Update Status]
```

---

### 4. GLOBALIZATION MODULE

#### 4.1 Currencies Page

**Table View:**
```
┌─────────────────────────────────────────────────────────────────┐
│ Currencies                             [+ Add Currency] [Update]│
├──────────────────────────────────────────────────────────────────┤
│ Currency   │ Code│Symbol│Exchange│Decimal│Active│Default│Actions│
│            │     │      │  Rate  │Places │      │       │       │
├──────────────────────────────────────────────────────────────────┤
│ US Dollar  │ USD │  $   │  1.00  │   2   │  ✅  │  ⭐   │ [⚙][✕]│
│ Euro       │ EUR │  €   │  0.85  │   2   │  ✅  │       │ [⚙][✕]│
│ Pound      │ GBP │  £   │  0.73  │   2   │  ✅  │       │ [⚙][✕]│
│ Indian Rup │ INR │  ₹   │ 83.00  │   2   │  ✅  │       │ [⚙][✕]│
│ Japanese Y │ JPY │  ¥   │ 110.00 │   0   │  ❌  │       │ [⚙][✕]│
└──────────────────────────────────────────────────────────────────┘
```

**Add/Edit Currency Modal:**
```
Currency Name*: [US Dollar]
Currency Code*: [USD] (3 letters)
Symbol*: [$]
Symbol Position: [● Before Amount  ○ After Amount]
Decimal Places: [2 ▼] (0-4)
Exchange Rate*: [1.00] (relative to base currency USD)
Active: [✅]

[Cancel] [Save]
```

**Auto-Update Rates:**
```
Update Frequency: [Daily ▼]
API Source: [OpenExchangeRates ▼]
API Key: [****************************]
Last Updated: Jan 10, 2026 12:00 PM
[Update Now]
```

#### 4.2 Timezones Page

**Table View:**
```
┌────────────────────────────────────────────────────────────┐
│ Timezones                           [+ Add Timezone]       │
├────────────────────────────────────────────────────────────┤
│ Display Name     │ Identifier           │Active│Default│⚙│
├────────────────────────────────────────────────────────────┤
│ Eastern Time     │ America/New_York     │ ✅   │  ⭐   │⚙│
│ Pacific Time     │ America/Los_Angeles  │ ✅   │       │⚙│
│ Central European │ Europe/Paris         │ ✅   │       │⚙│
│ Indian Standard  │ Asia/Kolkata         │ ✅   │       │⚙│
│ Japan Standard   │ Asia/Tokyo           │ ❌   │       │⚙│
└────────────────────────────────────────────────────────────┘
```

#### 4.3 Tax Management Page

**Two Sections:**

**Section 1: Tax Rates**
```
┌─────────────────────────────────────────────────────────────┐
│ Tax Rates                [Import CSV][Export][+ Add Rate]   │
├─────────────────────────────────────────────────────────────┤
│ [Search...] [Country: All ▼]                                │
├─────────────────────────────────────────────────────────────┤
│ Tax Name   │Rate│Country│State │City  │ZIP   │Active│⚙│✕│
├─────────────────────────────────────────────────────────────┤
│ CA Sales   │7.5%│  US   │  CA  │  -   │  -   │ ✅  │⚙│✕│
│ NY Sales   │4.0%│  US   │  NY  │  -   │  -   │ ✅  │⚙│✕│
│ UK VAT     │20% │  UK   │  -   │  -   │  -   │ ✅  │⚙│✕│
│ GST India  │18% │  IN   │  -   │  -   │  -   │ ✅  │⚙│✕│
└─────────────────────────────────────────────────────────────┘
```

**Add/Edit Tax Rate Modal:**
```
Tax Name*: [California Sales Tax]
Tax Rate (%)*: [7.5]

Geographic Scope:
Country*: [US ▼]
State/Province: [CA ▼] (optional)
City: [___________] (optional)
ZIP/Postal Code: [_________] (optional)

Tax Jurisdiction Code: [_________] (optional)
Active: [✅]

[Cancel] [Save]
```

**Section 2: Tax Rules**
```
┌─────────────────────────────────────────────────────────────┐
│ Tax Rules                                 [+ Add Rule]       │
├─────────────────────────────────────────────────────────────┤
│ Rule Name     │ Tax Rates  │ Products  │ Customers│Active│⚙│
├─────────────────────────────────────────────────────────────┤
│ CA Standard   │ CA Sales   │ All       │ All      │ ✅  │⚙│
│ Digital EU    │ EU VAT     │ Digital   │ EU       │ ✅  │⚙│
│ Food Exempt   │ None       │ Food Cat  │ All      │ ✅  │⚙│
└─────────────────────────────────────────────────────────────┘
```

---

### 5. PRICING MODULE

#### 5.1 Price Management Page

**Centralized Price Overview:**
```
┌───────────────────────────────────────────────────────────────┐
│ Price Management       [Bulk Update][Export][Currency: USD ▼] │
├───────────────────────────────────────────────────────────────┤
│ [Search...] [Category ▼][Brand ▼][Price Range: $__ - $__]    │
├───────────────────────────────────────────────────────────────┤
│[✓]│Product    │Variant│Base  │Sale │Cost │Margin│Updated │⚙│
│   │           │       │Price │Price│Price│  %   │        │ │
├───────────────────────────────────────────────────────────────┤
│ ☐ │Laptop Pro │16GB   │$1200 │$1100│$800 │ 37.5%│2d ago  │⚙│
│ ☐ │Laptop Pro │32GB   │$1500 │$1400│$1000│ 40.0%│2d ago  │⚙│
│ ☐ │Mouse Wire │Black  │ $50  │ $45 │ $20 │125.0%│1w ago  │⚙│
└───────────────────────────────────────────────────────────────┘

Bulk Update Modal:
Selected: 23 products
Update Type:
○ Set Fixed Price
● Increase by: [10] [% ▼]  (or $ Amount)
○ Decrease by: [__] [% ▼]

Apply to:
☑ Base Price
☑ Sale Price
☐ Cost Price

Preview:
Product A: $100 → $110 (+10%)
Product B: $200 → $220 (+10%)
...

[Cancel] [Apply Changes]
```

#### 5.2 Tier Pricing Page

**Create Tier Pricing:**
```
Product/Variant*: [Search and select...]
Selected: Laptop Pro (16GB RAM)

Tier Rules:
┌─────────────────────────────────────────────────────────┐
│ Min Qty│ Max Qty│ Price  │ Discount │ Customer Group │✕│
├─────────────────────────────────────────────────────────┤
│   1    │   10   │ $1200  │    0%    │ All            │✕│
│   11   │   50   │ $1100  │   8.3%   │ All            │✕│
│   51   │   -    │ $1000  │  16.7%   │ All            │✕│
└─────────────────────────────────────────────────────────┘
[+ Add Tier]

Customer Group: [All ▼] (or Wholesale, VIP, etc.)
Date Range:
  Start: [Jan 1, 2026 ▼]
  End: [Dec 31, 2026 ▼] (or [No End Date])

[Cancel] [Save Tier Pricing]
```

#### 5.3 Offers Page

**Offer Types:**
- Percentage Discount
- Fixed Amount Discount
- Buy X Get Y
- Bundle Deal
- Flash Sale

**Create Offer Form:**
```
Offer Name*: [Spring Sale]
Offer Type*: [Percentage Discount ▼]
Discount Value*: [20] %

Applicable To:
● All Products
○ Specific Products: [Search...]
○ Categories: [Select ▼]
○ Brands: [Select ▼]

Conditions:
Minimum Order Amount: [$100]
Maximum Discount: [$50] (for percentage)

Customer Eligibility:
● All Customers
○ Specific Customers
○ Customer Groups: [Wholesale ▼]

Usage Limits:
Total Uses: [1000] (or unlimited)
Uses Per Customer: [1]

Schedule:
Start: [Jan 1, 2026 00:00 ▼]
End: [Jan 31, 2026 23:59 ▼]

Priority: [10] (higher = applied first)
Stackable: [☐] (can combine with other offers)
Active: [✅]

[Cancel] [Save Offer]
```

#### 5.4 Coupons Page

**Coupon Table:**
```
┌──────────────────────────────────────────────────────────────┐
│ Coupons                                    [+ Create Coupon]  │
├──────────────────────────────────────────────────────────────┤
│ Code    │Type │Value│Min  │Used│Limit│Valid    │Active│⚙│✕│
│         │     │     │Order│    │     │         │      │ │ │
├──────────────────────────────────────────────────────────────┤
│WELCOME10│ %   │ 10% │ $50 │ 45 │ 100 │Forever  │ ✅  │⚙│✕│
│SAVE20   │ $   │ $20 │$100 │123 │ 500 │30d left │ ✅  │⚙│✕│
│FREESHIP │Ship │Free │ $75 │ 67 │ 200 │Expired  │ ❌  │⚙│✕│
└──────────────────────────────────────────────────────────────┘
```

**Create Coupon Modal:**
```
Coupon Code*: [SAVE20] [Generate Random]
Type*: [● Percentage  ○ Fixed Amount  ○ Free Shipping]
Value*: [20] (% or $)

Restrictions:
Minimum Order Amount: [$100]
Maximum Discount: [$50] (for percentage)

Applicable Products:
● All Products
○ Specific Products
○ Categories
○ Exclude Products: [Search...]

Customer Eligibility:
● All Customers
○ Specific Email Addresses: [user@example.com,...]
○ Customer Groups

Usage Limits:
Total Uses: [500]
Uses Per Customer: [1]

Schedule:
Start Date: [Jan 1, 2026 ▼]
End Date: [Jan 31, 2026 ▼] (or No End Date)

Active: [✅]

[Cancel] [Create Coupon]
```

---

### 6. INVENTORY MODULE

#### 6.1 Stock Management Page

**Features:**
- Real-time stock levels
- Low stock highlighting
- Bulk stock update
- CSV import/export
- Stock adjustment history

**Table:**
```
┌──────────────────────────────────────────────────────────────────┐
│ Stock Management         [Bulk Update][Import][Export]           │
├──────────────────────────────────────────────────────────────────┤
│[✓]│Product   │Variant│SKU    │Stock│Reserved│Available│Thresh│⚙│
├──────────────────────────────────────────────────────────────────┤
│ ☐ │Laptop Pro│16GB   │LP16GB │ 150 │   10   │   140   │  20  │⚙│
│ ☐ │Laptop Pro│32GB   │LP32GB │  15 │    5   │    10   │  20  │⚙│ ⚠️
│ ☐ │Mouse Wire│Black  │MW-BLK │   0 │    0   │     0   │  10  │⚙│ 🔴
└──────────────────────────────────────────────────────────────────┘

Legend: ⚠️ Low Stock  🔴 Out of Stock

Quick Stock Update Modal (click row):
Product: Laptop Pro (32GB)
SKU: LP32GB
Current Stock: 15
Reserved: 5
Available: 10

Adjustment:
○ Set to: [___]
● Add: [100]
○ Subtract: [__]

Reason: [Restocked from supplier ▼]
Notes: [_________________]

[Cancel] [Update Stock]
```

**Bulk CSV Import:**
```
Upload CSV:
[Drag & Drop or Click to Upload]

CSV Format:
SKU, Quantity, Adjustment_Type, Reason
LP16GB, 100, add, "Restocked"
LP32GB, 50, add, "Restocked"
MW-BLK, 200, set, "Initial stock"

[Download Sample CSV]

Preview (first 5 rows):
SKU      Quantity  Type  Reason
LP16GB   100       add   Restocked
LP32GB   50        add   Restocked
...

[Cancel] [Import Stock]
```

#### 6.2 Inventory Reservations Page

**Purpose:** View and manage temporary stock reservations from carts/orders

**Table:**
```
┌──────────────────────────────────────────────────────────────┐
│ Inventory Reservations                                       │
├──────────────────────────────────────────────────────────────┤
│ ID   │Product  │Variant│Qty│Reserved At│Expires│Order│Status│
├──────────────────────────────────────────────────────────────┤
│ 1234 │Laptop   │16GB   │ 1 │2m ago     │28m    │#123 │Active│
│ 1235 │Mouse    │Black  │ 2 │5m ago     │25m    │-    │Active│
│ 1236 │Laptop   │32GB   │ 1 │35m ago    │Expird │-    │Expird│
└──────────────────────────────────────────────────────────────┘

Actions:
- Release Reservation (manual)
- Extend Expiry (admin override)
- View Cart/Order
```

#### 6.3 Low Stock Alerts

**Dashboard:**
```
┌──────────────────────────────────────────────────────────────┐
│ Low Stock Alerts                              [Mark All Read]│
├──────────────────────────────────────────────────────────────┤
│ 🔴 Critical (Out of Stock): 3 products                       │
│ ⚠️ Low Stock (Below Threshold): 12 products                  │
├──────────────────────────────────────────────────────────────┤
│ Priority│Product     │Variant│Stock│Threshold│Action        │
├──────────────────────────────────────────────────────────────┤
│ 🔴     │Mouse Wire  │Black  │  0  │   10    │[Restock][⚙]│
│ 🔴     │Keyboard    │White  │  0  │   15    │[Restock][⚙]│
│ ⚠️     │Laptop Pro  │32GB   │  10 │   20    │[Restock][⚙]│
│ ⚠️     │Tablet      │64GB   │   8 │   25    │[Restock][⚙]│
└──────────────────────────────────────────────────────────────┘

Action Buttons:
- Restock: Opens quick stock update
- ⚙: Edit product/Update threshold/Disable product
- Email Supplier (if configured)
```

---

### 7. MARKETING MODULE

#### 7.1 Customizations (Approval Queue)

**Purpose:** Review and approve customer product customizations

**Workflow States:**
- Pending (needs review)
- Approved
- Rejected
- Changes Requested

**Table:**
```
┌──────────────────────────────────────────────────────────────┐
│ Customizations                    [Pending: 5][All][Approved]│
├──────────────────────────────────────────────────────────────┤
│ ID │Product     │Customer│Submitted│Files│Status  │Actions  │
├──────────────────────────────────────────────────────────────┤
│123 │T-Shirt     │John D  │2h ago   │ 2   │Pending │[View]   │
│124 │Mug Custom  │Jane S  │5h ago   │ 1   │Pending │[View]   │
│125 │Poster      │Mike R  │1d ago   │ 3   │Approved│[View]   │
└──────────────────────────────────────────────────────────────┘

Detail View Modal:
┌──────────────────────────────────────────────────────────────┐
│ Customization #123                            [Approve][Reject]│
├──────────────────────────────────────────────────────────────┤
│ Product: Custom T-Shirt (Size: L, Color: Blue)               │
│ Customer: John Doe (john@example.com)                        │
│ Order: #ORD-12345                                            │
│ Submitted: Jan 10, 2026 3:00 PM                             │
│                                                              │
│ Uploaded Files:                                              │
│ ┌────────────────────────────────────┐                       │
│ │ [📄 design-front.png] [Download]   │                       │
│ │ Preview: [Image Preview]           │                       │
│ │                                     │                       │
│ │ [📄 design-back.png] [Download]    │                       │
│ │ Preview: [Image Preview]           │                       │
│ └────────────────────────────────────┘                       │
│                                                              │
│ Customer Notes:                                              │
│ "Please use vibrant colors and center the logo"             │
│                                                              │
│ Admin Action:                                                │
│ ○ Approve                                                    │
│ ○ Reject                                                     │
│ ○ Request Changes                                            │
│                                                              │
│ Admin Notes (optional):                                      │
│ [____________________________________]                       │
│                                                              │
│ [Cancel] [Submit]                                            │
└──────────────────────────────────────────────────────────────┘
```

#### 7.2 Abandoned Carts

**Purpose:** Recover lost sales

**Table:**
```
┌──────────────────────────────────────────────────────────────┐
│ Abandoned Carts                    [Send Reminder: Selected] │
├──────────────────────────────────────────────────────────────┤
│[✓]│Cart ID│Customer │Email      │Items│Value │Abandoned│Sent│
├──────────────────────────────────────────────────────────────┤
│ ☐ │ 1234  │John Doe │john@ex.com│  3  │$250  │2h ago   │ -  │
│ ☐ │ 1235  │Guest    │jane@ex.com│  1  │$120  │1d ago   │1x  │
│ ☐ │ 1236  │Mike R   │mike@ex.com│  2  │$180  │3d ago   │2x  │
└──────────────────────────────────────────────────────────────┘

Cart Detail Modal:
┌────────────────────────────────────────────────────────┐
│ Cart #1234                      [Send Reminder][Convert]│
├────────────────────────────────────────────────────────┤
│ Customer: John Doe (john@example.com)                  │
│ Abandoned: 2 hours ago                                 │
│ Reminders Sent: 0                                      │
│                                                        │
│ Cart Items:                                            │
│ - Laptop Pro (16GB) × 1 = $1,200                      │
│ - Mouse Wireless × 2 = $100                           │
│ ────────────────────────────                          │
│ Subtotal: $1,300                                      │
│ Applied Coupon: SAVE10 (-$130)                        │
│ Total: $1,170                                         │
│                                                        │
│ Recovery Actions:                                      │
│ [Send Email Reminder]                                 │
│ [Offer Additional Discount]                           │
│ [Convert to Order (Manual)]                           │
└────────────────────────────────────────────────────────┘

Email Reminder Template:
Subject: You left items in your cart!
Hey John,
You left 3 items in your cart worth $1,170.
[View Cart Button]
Use code COMEBACK10 for an extra 10% off!
```

---

### 8. ANALYTICS MODULE

#### 8.1 Analytics Dashboard

**Key Metrics Cards:**
```
┌─────────────────────────────────────────────────────────────┐
│ [Today][Last 7 Days][Last 30 Days][This Month][Custom Range]│
├──────────────┬──────────────┬──────────────┬───────────────┤
│ Total Revenue│ Total Orders │ Avg Order    │ Conversion    │
│              │              │ Value        │ Rate          │
│ $45,234      │ 1,247        │ $36.28       │ 3.2%          │
│ +12.3% ↑     │ +8.1% ↑      │ +4.2% ↑      │ +0.5% ↑       │
└──────────────┴──────────────┴──────────────┴───────────────┘
```

**Revenue Over Time Chart:**
```
┌────────────────────────────────────────────────────────────┐
│ Revenue Trend                          [Line][Bar][Area]   │
├────────────────────────────────────────────────────────────┤
│ $50k ┤                                             ●       │
│      │                                        ●   /        │
│ $40k ┤                                   ●   /   /         │
│      │                              ●   /   /   /          │
│ $30k ┤                         ●   /   /   /   /           │
│      │                    ●   /   /   /   /   /            │
│ $20k ┤               ●   /   /   /   /   /   /             │
│      │          ●   /   /   /   /   /   /   /              │
│ $10k ┤     ●   /   /   /   /   /   /   /   /               │
│      └───────────────────────────────────────────          │
│       Jan Feb Mar Apr May Jun Jul Aug Sep Oct              │
└────────────────────────────────────────────────────────────┘
```

**Top Products (Bar Chart):**
```
┌────────────────────────────────────────────────────────────┐
│ Top 10 Products by Revenue                                 │
├────────────────────────────────────────────────────────────┤
│ Laptop Pro      ████████████████████████████ $45,200      │
│ Mouse Wireless  ██████████████ $22,100                     │
│ Keyboard Mech   ████████████ $18,400                       │
│ Monitor 27"     ██████████ $15,200                         │
│ Webcam HD       ████████ $12,100                           │
│ ...                                                        │
└────────────────────────────────────────────────────────────┘
```

**Sales by Category (Pie Chart):**
```
┌────────────────────────────────────────┐
│ Sales Distribution by Category        │
├────────────────────────────────────────┤
│        ╭─────────╮                     │
│       ╱ 45% Elec │ Electronics: 45%   │
│      │  tronics  │                     │
│      │           ╰──╮ Clothing: 30%   │
│       ╲  30%     30%│                  │
│        ╲ Clothing ╱ │                  │
│         ╲        ╱  │                  │
│          ╲ 15%  ╱   │ Home: 15%       │
│           ╲Home╱    │                  │
│            ╲  ╱     │ Other: 10%      │
│             ╲╱      │                  │
│             10%     │                  │
│             Other   │                  │
└────────────────────────────────────────┘
```

**Recent Orders Table:**
```
┌────────────────────────────────────────────────────────────┐
│ Recent Orders                               [View All]     │
├────────────────────────────────────────────────────────────┤
│ Order #    │ Customer  │ Date      │ Total  │ Status      │
├────────────────────────────────────────────────────────────┤
│ ORD-12345  │ John Doe  │ 2h ago    │ $250   │ Processing  │
│ ORD-12344  │ Jane Smith│ 3h ago    │ $180   │ Shipped     │
│ ORD-12343  │ Mike Ross │ 5h ago    │ $420   │ Completed   │
└────────────────────────────────────────────────────────────┘
```

#### 8.2 Sales Reports

**Report Builder:**
```
┌────────────────────────────────────────────────────────────┐
│ Sales Report Generator                                     │
├────────────────────────────────────────────────────────────┤
│ Report Type: [Sales by Product ▼]                         │
│ Date Range: [Jan 1, 2026] to [Jan 31, 2026]              │
│                                                            │
│ Filters:                                                   │
│ Category: [All ▼]                                         │
│ Brand: [All ▼]                                            │
│ Payment Method: [All ▼]                                   │
│ Customer Group: [All ▼]                                   │
│ Country: [All ▼]                                          │
│                                                            │
│ Group By: [● Product  ○ Category  ○ Day  ○ Month]         │
│ Sort By: [Revenue (High to Low) ▼]                       │
│                                                            │
│ [Generate Report] [Export CSV] [Export Excel] [Export PDF]│
└────────────────────────────────────────────────────────────┘

Report Results:
┌────────────────────────────────────────────────────────────┐
│ Product         │ Units Sold│ Revenue  │ Avg Price│ % Total│
├────────────────────────────────────────────────────────────┤
│ Laptop Pro      │ 45        │ $54,000  │ $1,200   │ 42.3%  │
│ Mouse Wireless  │ 220       │ $11,000  │ $50      │ 8.6%   │
│ Keyboard Mech   │ 92        │ $9,200   │ $100     │ 7.2%   │
│ ...                                                        │
├────────────────────────────────────────────────────────────┤
│ TOTAL           │ 1,247     │ $127,500 │ $102.24  │ 100%   │
└────────────────────────────────────────────────────────────┘
```

---

### 9. MODULES MODULE

#### 9.1 Modules List Page

**Module Cards Grid:**
```
┌─────────────────────────────────────────────────────────────┐
│ Modules                                     [Refresh License]│
├─────────────────────────────────────────────────────────────┤
│ ┌───────────────────┐ ┌───────────────────┐                │
│ │ [📦] Shiprocket   │ │ [💳] Stripe       │                │
│ │ Shipping Integ.   │ │ Payment Gateway   │                │
│ │ ─────────────     │ │ ─────────────     │                │
│ │ ✅ Active         │ │ ✅ Active         │                │
│ │ ✅ Licensed       │ │ ✅ Licensed       │                │
│ │ [Configure][Doc]  │ │ [Configure][Doc]  │                │
│ │ [Toggle Off]      │ │ [Toggle Off]      │                │
│ └───────────────────┘ └───────────────────┘                │
│ ┌───────────────────┐ ┌───────────────────┐                │
│ │ [💳] Razorpay     │ │ [📧] Email Market │                │
│ │ Payment Gateway   │ │ Marketing Tool    │                │
│ │ ─────────────     │ │ ─────────────     │                │
│ │ ❌ Inactive       │ │ ❌ Inactive       │                │
│ │ ❌ Not Licensed   │ │ ✅ Licensed       │                │
│ │ [Activate License]│ │ [Toggle On][Doc]  │                │
│ └───────────────────┘ └───────────────────┘                │
└─────────────────────────────────────────────────────────────┘
```

**Module Configuration Modal (Example: Shiprocket):**
```
┌────────────────────────────────────────────────────────────┐
│ Shiprocket Configuration                          [Test ✓] │
├────────────────────────────────────────────────────────────┤
│ API Email*: [your-email@example.com]                      │
│ API Password*: [**********]                               │
│                                                            │
│ Pickup Location ID*: [12345]                              │
│                                                            │
│ Auto-create Shipment: [✅]                                │
│ (Create shipment automatically when order is marked shipped)│
│                                                            │
│ Default Weight Unit: [kg ▼]                               │
│ Default Dimensions Unit: [cm ▼]                           │
│                                                            │
│ [Test Connection]                                         │
│ Status: ✅ Connected successfully                         │
│                                                            │
│ [Cancel] [Save Configuration]                             │
└────────────────────────────────────────────────────────────┘
```

#### 9.2 License Manager

**License Activation:**
```
┌────────────────────────────────────────────────────────────┐
│ License Manager                                            │
├────────────────────────────────────────────────────────────┤
│ License Status: ✅ Active                                  │
│ Plan: Professional                                         │
│ Domain: yourdomain.com                                     │
│ Activated: Jan 1, 2026                                     │
│ Expires: Dec 31, 2026 (345 days remaining)                │
│                                                            │
│ ┌────────────────────────────────────────────────────────┐│
│ │ Activate New License                                   ││
│ │ License Key: [____-____-____-____]                     ││
│ │ [Activate]                                             ││
│ └────────────────────────────────────────────────────────┘│
│                                                            │
│ Licensed Modules:                                          │
│ ┌────────────────────────────────────────────────────────┐│
│ │ Module        │ Status  │ Expiry        │ [Revalidate] ││
│ ├────────────────────────────────────────────────────────┤│
│ │ Shiprocket    │ ✅ Active│ Dec 31, 2026  │ [Revalidate] ││
│ │ Stripe        │ ✅ Active│ Dec 31, 2026  │ [Revalidate] ││
│ │ Razorpay      │ ❌ Invalid│ -             │ [Activate]   ││
│ │ Email Market  │ ✅ Active│ Dec 31, 2026  │ [Revalidate] ││
│ └────────────────────────────────────────────────────────┘│
│                                                            │
│ [Deactivate License]                                      │
└────────────────────────────────────────────────────────────┘
```

---

### 10. SECURITY MODULE

#### 10.1 Fraud Detection Dashboard

**Overview:**
```
┌────────────────────────────────────────────────────────────┐
│ Fraud Detection                         [Today][7d][30d]   │
├──────────────┬──────────────┬──────────────┬──────────────┤
│ Total Checks │ High Risk    │ Blocked      │ Failed       │
│              │ Transactions │ Entities     │ Payments     │
│ 1,234        │ 23           │ 12           │ 45           │
│ +15% ↑       │ -5% ↓        │ +2           │ +8% ↑        │
└──────────────┴──────────────┴──────────────┴──────────────┘

Risk Distribution (Pie Chart):
┌────────────────────────────────┐
│ Low Risk: 87% (1,072)          │
│ Medium Risk: 11% (139)         │
│ High Risk: 2% (23)             │
└────────────────────────────────┘
```

**Recent Fraud Checks:**
```
┌────────────────────────────────────────────────────────────┐
│ Fraud Checks                        [Filter: High Risk ▼]  │
├────────────────────────────────────────────────────────────┤
│ Check│Order  │Customer│Risk  │Triggers           │Date │⚙│
├────────────────────────────────────────────────────────────┤
│ #123 │ORD123 │John D  │🔴High│Velocity, IP       │1h  │⚙│
│ #122 │ORD122 │Jane S  │🟡Med │Mismatched Address │2h  │⚙│
│ #121 │ORD121 │Mike R  │🟢Low │None               │3h  │⚙│
└────────────────────────────────────────────────────────────┘

Fraud Check Detail Modal:
┌────────────────────────────────────────────────────────────┐
│ Fraud Check #123                         [Block Customer]  │
├────────────────────────────────────────────────────────────┤
│ Order: #ORD-12345                                          │
│ Customer: John Doe (john@example.com)                      │
│ IP Address: 192.168.1.1                                    │
│ Risk Level: 🔴 High                                        │
│ Date: Jan 10, 2026 3:45 PM                                │
│                                                            │
│ Fraud Triggers:                                            │
│ ❌ Velocity Check Failed                                   │
│    - 5 orders in 10 minutes from same IP                  │
│ ❌ Suspicious IP Address                                   │
│    - IP flagged in fraud database                         │
│ ✅ Email Check Passed                                      │
│ ✅ Card Check Passed                                       │
│ ⚠️ Mismatched Billing/Shipping                            │
│    - Billing: New York, Shipping: California              │
│                                                            │
│ Admin Actions:                                             │
│ [Block Customer] [Block IP] [Block Card] [Allow Order]    │
└────────────────────────────────────────────────────────────┘
```

#### 10.2 Blocked Entities Page

**Table:**
```
┌────────────────────────────────────────────────────────────┐
│ Blocked Entities                        [+ Block Entity]   │
├────────────────────────────────────────────────────────────┤
│ Type │ Value           │ Reason        │ Blocked  │Unblock│
├────────────────────────────────────────────────────────────┤
│ IP   │ 192.168.1.1     │ Fraud attempt │ 2h ago   │ [🔓]  │
│ Email│ spam@bad.com    │ Spam          │ 1d ago   │ [🔓]  │
│ Card │ ****1234        │ Chargeback    │ 3d ago   │ [🔓]  │
│ User │ #12345          │ TOS violation │ 1w ago   │ [🔓]  │
└────────────────────────────────────────────────────────────┘

Block Entity Modal:
┌────────────────────────────────────────────────────────────┐
│ Block Entity                                               │
├────────────────────────────────────────────────────────────┤
│ Entity Type*: [IP Address ▼]                              │
│               (IP, Email, Card Hash, Customer ID)          │
│                                                            │
│ Entity Value*: [192.168.1.1]                              │
│                                                            │
│ Reason*: [Fraud attempt ▼]                                │
│          (Fraud, Spam, Chargeback, TOS Violation, Other)  │
│                                                            │
│ Permanent: [☐]                                            │
│ Expiry Date: [Jan 31, 2026 ▼] (if not permanent)         │
│                                                            │
│ Notes: [_______________________________]                   │
│                                                            │
│ [Cancel] [Block Entity]                                   │
└────────────────────────────────────────────────────────────┘
```

#### 10.3 Audit Logs

**Table:**
```
┌────────────────────────────────────────────────────────────┐
│ Security Audit Logs              [Export][Filter ▼]        │
├────────────────────────────────────────────────────────────┤
│ Event     │ User    │ Action    │ Resource  │ IP      │Date│
├────────────────────────────────────────────────────────────┤
│ Login     │ Admin   │ Login     │ -         │192.168.1│1h │
│ Product   │ Admin   │ Updated   │ Product#12│192.168.1│2h │
│ Order     │ Admin   │ Cancelled │ Order#123 │192.168.1│3h │
│ Config    │ Admin   │ Changed   │ Tax Rate  │192.168.1│5h │
│ Module    │ Admin   │ Activated │ Shiprocket│192.168.1│1d │
└────────────────────────────────────────────────────────────┘

Filters:
- Event Type (login, product, order, config, module, etc.)
- User (dropdown)
- Date Range
- IP Address
- Action (created, updated, deleted, etc.)
```

---

### 11. SETTINGS MODULE

#### 11.1 General Settings

**Tabs:** General | Payments | Shipping | Theme | SEO | System

**General Tab:**
```
┌────────────────────────────────────────────────────────────┐
│ General Settings                                    [Save] │
├────────────────────────────────────────────────────────────┤
│ Store Information:                                         │
│ Store Name*: [My E-Commerce Store]                        │
│ Store Email*: [admin@mystore.com]                         │
│ Store Phone: [+1 234 567 8900]                            │
│ Store Address: [123 Main St, New York, NY 10001]          │
│                                                            │
│ Store Logo: [Upload] [Current: logo.png]                  │
│ Favicon: [Upload] [Current: favicon.ico]                  │
│                                                            │
│ Localization:                                              │
│ Default Timezone*: [America/New_York ▼]                   │
│ Default Currency*: [USD ▼]                                │
│ Default Language: [English ▼]                             │
│ Date Format: [MM/DD/YYYY ▼]                               │
│ Time Format: [12-hour ▼]                                  │
│ First Day of Week: [Sunday ▼]                             │
│                                                            │
│ Email Configuration:                                       │
│ Sender Name: [My Store]                                   │
│ Sender Email: [noreply@mystore.com]                       │
│                                                            │
│ SMTP Settings:                                             │
│ Host: [smtp.gmail.com]                                    │
│ Port: [587]                                               │
│ Username: [your-email@gmail.com]                          │
│ Password: [**********]                                    │
│ Encryption: [TLS ▼]                                       │
│ [Test Email Connection]                                   │
│                                                            │
│ Order Settings:                                            │
│ Order Number Prefix: [ORD-]                               │
│ Starting Order Number: [10000]                            │
│ Auto-complete Orders After: [30] days                     │
│ Enable Guest Checkout: [✅]                               │
│                                                            │
│ [Cancel] [Save Changes]                                   │
└────────────────────────────────────────────────────────────┘
```

#### 11.2 Payment Settings

**Payment Gateways:**
```
┌────────────────────────────────────────────────────────────┐
│ Payment Gateways                                           │
├────────────────────────────────────────────────────────────┤
│ ┌──────────────────────────────────────────────────────┐  │
│ │ [💳] Stripe                             [✅ Active]  │  │
│ │ ─────────────────────────────────────────────────    │  │
│ │ Public Key: [pk_test_************************]       │  │
│ │ Secret Key: [sk_test_************************]       │  │
│ │ Webhook Secret: [whsec_********************]         │  │
│ │ Test Mode: [✅]                                      │  │
│ │ [Test Connection] [Configure]                        │  │
│ └──────────────────────────────────────────────────────┘  │
│                                                            │
│ ┌──────────────────────────────────────────────────────┐  │
│ │ [💳] Razorpay                          [❌ Inactive] │  │
│ │ ─────────────────────────────────────────────────    │  │
│ │ Key ID: [rzp_test_*******************]               │  │
│ │ Key Secret: [***************************]            │  │
│ │ [Activate] [Configure]                               │  │
│ └──────────────────────────────────────────────────────┘  │
│                                                            │
│ ┌──────────────────────────────────────────────────────┐  │
│ │ [💵] Cash on Delivery (COD)            [✅ Active]   │  │
│ │ ─────────────────────────────────────────────────    │  │
│ │ Instructions: [Pay cash when you receive the item]  │  │
│ │ [Configure]                                          │  │
│ └──────────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────────┘
```

---

## DESIGN SYSTEM

### Color Palette
```css
Primary Colors:
--primary-50: #f0f9ff;
--primary-100: #e0f2fe;
--primary-500: #0ea5e9;  /* Main */
--primary-600: #0284c7;
--primary-700: #0369a1;

Neutral:
--gray-50: #f9fafb;
--gray-100: #f3f4f6;
--gray-500: #6b7280;
--gray-700: #374151;
--gray-900: #111827;

Status:
--success: #10b981;
--warning: #f59e0b;
--error: #ef4444;
--info: #3b82f6;
```

### Typography
```
Headings:
h1: 2.25rem (36px), 700 weight
h2: 1.875rem (30px), 600 weight
h3: 1.5rem (24px), 600 weight
h4: 1.25rem (20px), 600 weight

Body:
Base: 0.875rem (14px), 400 weight
Small: 0.75rem (12px), 400 weight
```

### Components
- Rounded corners: 0.5rem (8px)
- Shadows: sm, md, lg
- Button height: 40px (md), 32px (sm), 48px (lg)
- Input height: 40px
- Table row height: 48px

---

## SUCCESS METRICS

After implementation, the admin panel should provide:

1. **Complete CRUD** for all 51 backend models
2. **Real-time updates** via API polling or WebSockets
3. **Multi-currency support** with dynamic conversion
4. **Centralized tax management** by jurisdiction
5. **Variant-first product model** with matrix generator
6. **Fraud detection integration** with risk assessment
7. **License-based module system** activation
8. **Comprehensive analytics** with charts and reports
9. **Mobile-responsive** design for tablets
10. **Fast performance** (<3s page loads)

---

## CONCLUSION

This specification provides a complete blueprint for building an enterprise-grade admin panel that fully utilizes your sophisticated Laravel backend. The design is clean, professional, and follows modern UI/UX best practices while maintaining complete feature parity with your backend API.

The modular structure allows for incremental development, and the detailed component specifications ensure consistency across the entire application.
