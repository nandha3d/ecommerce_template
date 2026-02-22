# WaferKings CMS & Content Management Workflow

## Overview
This document describes the Content Management System (CMS) used to manage dynamic pages (About, Terms, Privacy, Landing Pages) without code changes. It includes SEO optimization, publishing workflow, template support, and menu management.

---

## Architecture

### Components
- **Frontend**:
  - User: `DynamicPage.tsx` — Renders CMS pages by slug.
  - Static Pages: `AboutPage`, `TermsPage`, `PrivacyPolicyPage`, `RefundPolicyPage`, `ShippingPolicyPage`, `FAQPage`, `ContactPage`.
- **Backend**:
  - `PageController` (Public) — Serve published pages and menu.
  - `Admin\PageController` (Admin) — Full CRUD, publish/unpublish, reorder.
- **Database**: `pages` table.

---

## API Endpoints

### Public Routes
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/pages/menu` | Get published pages for navigation menu |
| GET | `/api/pages/{slug}` | Get page content by slug |

### Admin Routes (`jwt.auth` + `admin`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/pages` | List all pages (including drafts) |
| GET | `/api/admin/pages/{id}` | View page detail |
| POST | `/api/admin/pages` | Create new page |
| PUT | `/api/admin/pages/{id}` | Update page |
| DELETE | `/api/admin/pages/{id}` | Delete page |
| POST | `/api/admin/pages/{id}/publish` | Publish draft page |
| POST | `/api/admin/pages/{id}/unpublish` | Unpublish (revert to draft) |
| POST | `/api/admin/pages/reorder` | Reorder menu items |

---

## Detailed Workflows

### 1. Page Creation (`POST /api/admin/pages`)

**Input Fields:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `title` | string | Yes | Page title |
| `content` | longtext | Yes | Rich text/HTML content |
| `slug` | string | No | URL slug (auto-generated from title if omitted) |
| `template` | enum | No | Page template (default: `default`) |
| `is_published` | boolean | No | Publish immediately (default: false) |
| `show_in_menu` | boolean | No | Show in navigation menu |
| `menu_order` | integer | No | Menu display order |
| `meta_title` | string | No | SEO: Browser tab title |
| `meta_description` | text | No | SEO: Search engine description |
| `meta_keywords` | string | No | SEO: Keywords for legacy crawlers |
| `featured_image` | string | No | SEO: Image for social sharing (OG tags) |

### 2. Templates
Three layout templates available:
| Template | Use Case | Layout |
|----------|----------|--------|
| `default` | Standard pages (About, Terms) | Centered container with max-width |
| `full-width` | Landing pages, promotions | Edge-to-edge, no container constraints |
| `sidebar` | Documentation, guides | Main content area + navigation sidebar |

### 3. SEO Management
Every page supports detailed SEO configuration:
- **Meta Title**: Overrides page title in browser tab and search results.
- **Meta Description**: Summary displayed in search engine snippets.
- **Meta Keywords**: For legacy search engine scrapers.
- **Featured Image**: Used for Open Graph (OG) tags when sharing on social media.
- **Slug**: Clean URL format (`/pages/about-us`).

Frontend `DynamicPage.tsx` renders SEO tags via React Helmet or similar.

### 4. Publishing Workflow
- **Draft Mode**: Pages created with `is_published: false` are invisible to the public API.
- **Publish** (`POST /admin/pages/{id}/publish`): Sets `is_published: true` and records `published_at` timestamp.
- **Unpublish** (`POST /admin/pages/{id}/unpublish`): Reverts to draft. Page becomes invisible to public.
- **Public Serving** (`GET /pages/{slug}`):
  - Published pages → Returns full content with SEO fields.
  - Draft/unpublished pages → Returns 404.

### 5. Menu Management
- Pages can be toggled to appear in the main/footer navigation (`show_in_menu: true`).
- **Reorder** (`POST /admin/pages/reorder`): Admin submits ordered array of page IDs.
  - Backend updates `menu_order` field for each page.
- **Menu API** (`GET /pages/menu`): Returns published pages with `show_in_menu: true`, ordered by `menu_order`.

---

## Frontend Integration

| File | Purpose |
|------|---------|
| `src/pages/DynamicPage.tsx` | Renders CMS pages by slug from API |
| `src/pages/AboutPage.tsx` | Static about page (can be overridden by CMS) |
| `src/pages/TermsPage.tsx` | Terms of service |
| `src/pages/PrivacyPolicyPage.tsx` | Privacy policy |
| `src/pages/RefundPolicyPage.tsx` | Refund policy |
| `src/pages/ShippingPolicyPage.tsx` | Shipping policy |
| `src/pages/FAQPage.tsx` | Frequently asked questions |
| `src/pages/ContactPage.tsx` | Contact form |

---

## Database Schema (`pages`)
| Column | Type | Description |
|--------|------|-------------|
| `id` | bigint | Primary key |
| `title` | string | Page title |
| `slug` | string | URL slug (unique) |
| `content` | longtext | Rich text/HTML content |
| `template` | enum | default, full-width, sidebar |
| `is_published` | boolean | Published state |
| `published_at` | timestamp | When published |
| `show_in_menu` | boolean | Display in navigation |
| `menu_order` | integer | Menu display order |
| `meta_title` | string | SEO meta title |
| `meta_description` | text | SEO meta description |
| `meta_keywords` | string | SEO keywords |
| `featured_image` | string | OG image URL |
| `created_by` | bigint | FK to users (author) |
| `updated_by` | bigint | FK to users (last editor) |
| `created_at` | timestamp | Creation date |
| `updated_at` | timestamp | Last update date |
