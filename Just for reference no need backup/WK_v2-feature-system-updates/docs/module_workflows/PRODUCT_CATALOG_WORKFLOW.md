# WaferKings Product Catalog Workflow

## Overview
This document describes how products are listed, searched, filtered, and displayed to users. The catalog is the main entry point for customers and relies heavily on caching for performance.

---

## Architecture

### Components
- **Frontend**: React (`ProductsPage`, `ProductDetailPage`, `ProductCard`).
- **Backend**: Laravel (`ProductController`).
- **Database**: MySQL (`products` table).
- **Cache**: File-based cache (1 hour TTL).

### Flow Diagram

```mermaid
sequenceDiagram
    participant User
    participant React as Frontend
    participant API as Backend
    participant Cache as Cache Layer
    participant DB as Database

    %% Listing
    User->>React: View Products Page
    React->>API: GET /api/products?category=x&search=y
    API->>Cache: Check Key (products_md5_url)
    alt Cache Hit
        Cache-->>API: Return Cached Products
    else Cache Miss
        API->>DB: Query Products (Active, Filters, Sort)
        DB-->>API: Return Results
        API->>Cache: Store Result (TTL: 3600s)
    end
    API-->>React: Return JSON Response
    React-->>User: Render Product Grid

    %% Detail
    User->>React: Click Product
    React->>API: GET /api/products/{id_or_slug}
    API->>Cache: Check Key (product_{id})
    alt Cache Hit
        Cache-->>API: Return Cached Product
    else Cache Miss
        API->>DB: Find by ID or Slug (Active Only)
        DB-->>API: Return Product
        API->>Cache: Store Product
    end
    API-->>React: Return Product Details
```

---

## API Endpoints

| Method | Endpoint | Middleware | Description |
|--------|----------|------------|-------------|
| GET | `/api/products` | — | List products with filters & pagination |
| GET | `/api/products/{id}` | — | Get product detail by ID or slug |

---

## Technical Details

### 1. Product Listing (`GET /api/products`)

**Query Parameters:**
| Param | Type | Default | Description |
|-------|------|---------|-------------|
| `category` | string | — | Filter by category slug |
| `search` | string | — | Search in `name` or `description` |
| `sort_by` | string | `created_at` | Sort column: `name`, `price`, `created_at`, `stock` |
| `sort_order` | string | `desc` | Sort direction: `asc`, `desc` |
| `in_stock_only` | boolean | false | Only show in-stock products |
| `page` | int | 1 | Pagination page |
| `per_page` | int | 12 | Items per page |

**Security & Optimization:**
- **Caching**: Full response cached for 1 hour based on URL hash (`products_` + MD5 of query string).
- **SQL Injection Prevention**: Sort columns are whitelisted (only allowed: `name`, `price`, `created_at`, `stock`).
- **Scope**: Only `active()` products returned (soft-deleted and inactive filtered out).

### 2. Product Detail (`GET /api/products/{id}`)

**Logic:**
- Accepts `id` (integer) or `slug` (string) — auto-detected.
- Checks `active()` status (inactive products return 404).
- Cached for 1 hour per product.

**Response:**
```json
{
  "success": true,
  "data": {
    "product": {
      "id": 1,
      "name": "Classic Wafer Roll",
      "slug": "classic-wafer-roll",
      "description": "Premium wafer roll...",
      "price": 299,
      "sale_price": 249,
      "stock_quantity": 50,
      "is_active": true,
      "images": ["url1.jpg", "url2.jpg"],
      "category": "wafer-rolls",
      "created_at": "2026-01-15T10:00:00Z"
    }
  }
}
```

---

## Frontend Integration

| File | Purpose |
|------|---------|
| `src/pages/ProductsPage.tsx` | Product listing with filters, search, sorting, pagination |
| `src/pages/ProductDetailPage.tsx` | Single product view with images, pricing, add-to-cart |
| `src/components/products/ProductCard.tsx` | Reusable product card component |
| `src/store/slices/productSlice.ts` | Redux state for products (list, detail, loading) |
| `src/services/productService.ts` | API calls: `getProducts()`, `getProduct(slugOrId)` |

---

## Admin Product Management

Admin CRUD is covered in the **[Admin Dashboard Workflow](ADMIN_DASHBOARD_WORKFLOW.md)**, including:
- Create/Update products with image uploads
- Soft delete, restore, and force delete
- Toggle product active/inactive status
- Stock quantity management
- Cache invalidation on changes

---

## Database Schema (`products`)
| Column | Type | Description |
|--------|------|-------------|
| `id` | bigint | Primary key |
| `name` | string | Product name |
| `slug` | string | URL-friendly slug (unique) |
| `description` | text | Full product description |
| `price` | decimal(10,2) | Regular price |
| `sale_price` | decimal(10,2) | Sale/discounted price (nullable) |
| `stock_quantity` | integer | Current stock count |
| `is_active` | boolean | Active/visible flag |
| `images` | JSON | Array of image URLs |
| `category` | string | Category slug |
| `deleted_at` | timestamp | Soft delete timestamp |
| `created_at` | timestamp | Creation date |
| `updated_at` | timestamp | Last update date |
