# WaferKings Feature Workflows

This directory contains detailed technical documentation for all major features of the WaferKings e-commerce platform. Each document outlines the architecture, data flow, API endpoints, database schema, and implementation details for that specific module.

---

## Core Commerce
- **[Authentication & User Management](AUTH_WORKFLOW.md)**
  Registration, Login, JWT Token management, Profile updates, Password changes, Address CRUD, RBAC.
- **[Product Catalog](PRODUCT_CATALOG_WORKFLOW.md)**
  Listing, Searching, Filtering, Caching strategy, Product detail (ID/slug).
- **[Cart & Checkout](CART_CHECKOUT_WORKFLOW.md)**
  Cart lifecycle, Guest/Auth carts, Merging on login, Coupon integration, Stock validation, Checkout initialization.
- **[Payment Integration](PAYMENT_WORKFLOW.md)**
  Razorpay integration, Fraud detection scoring, Webhook processing, Payment recovery emails, Analytics & reporting.

## Order Fulfillment
- **[Order Management (OMS)](ORDER_MANAGEMENT_WORKFLOW.md)**
  Order lifecycle, State machine, OMS dashboard, Status transitions, Priority & SLA, Shipment creation, Inventory reservations, Audit timeline.
- **[Shipping & Logistics](SHIPPING_WORKFLOW.md)**
  Warehouses, Rate calculation, Carrier integration (Delhivery/Shiprocket), Tracking webhooks, Label generation.
- **[Returns & Refunds](RETURNS_REFUNDS_WORKFLOW.md)**
  RMA process, Eligibility check, Admin approval workflows, QC process, Refund modes, Direct admin refunds.

## Marketing & Engagement
- **[Coupon & Discount System](COUPON_DISCOUNT_WORKFLOW.md)**
  Coupon CRUD, Percentage/fixed discounts, Usage limits, Min order requirements, Checkout integration, License-gated feature.
- **[Abandoned Cart Recovery](ABANDONED_CART_RECOVERY_WORKFLOW.md)**
  Cart abandonment detection, Multi-step email campaigns, Recovery tokens, Open/click tracking, Admin manual recovery.

## Administration
- **[Admin Dashboard](ADMIN_DASHBOARD_WORKFLOW.md)**
  Dashboard analytics, Product CRUD, Order management, User management, Coupon management, Abandoned carts, Fraud detection, Payment analytics.
- **[CMS (Content Management)](CMS_WORKFLOW.md)**
  Dynamic pages, Rich text editor, SEO fields, Templates, Publishing workflow, Menu management.
- **[IT & Module Licensing](IT_LICENSE_WORKFLOW.md)**
  Feature flagging, Module activation/deactivation, Backend middleware gating, Frontend useModuleLicense hook.

---

## Quick Reference: User Roles
| Role | Access Level |
|------|-------------|
| **Guest** | Browse products, Add to cart (session-based), Track orders (public) |
| **User** | Place orders, Track orders, Manage addresses, Request returns |
| **Admin** | Manage products/orders/refunds/returns, CMS, Shipping, Coupons, Users, Analytics |
| **IT** | Module license management, System configuration |

## Quick Reference: Key Integrations
| Integration | Purpose |
|-------------|---------|
| **Razorpay** | Payment gateway (orders, verification, webhooks, refunds) |
| **Delhivery** | Shipping carrier (shipments, tracking, webhooks) |
| **Shiprocket** | Shipping carrier (shipments, tracking, webhooks) |
| **Laravel Mail** | Transactional emails (order confirmation, shipping, recovery, returns) |
