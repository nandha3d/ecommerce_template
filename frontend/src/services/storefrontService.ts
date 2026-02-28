import api from './api';
import type {
    StorefrontProduct,
    Category,
    Brand,
    PaginatedResponse,
    ProductFilters,
} from '../types/storefront';

/**
 * Dedicated service for all public storefront API calls.
 * All calls go through the typed `api` axios instance (never raw fetch/axios).
 */
export const storefrontService = {
    // ── Products ──────────────────────────────────────────────

    /** List products with filtering, sorting, and pagination */
    getProducts: (filters?: ProductFilters) =>
        api.get<PaginatedResponse<StorefrontProduct>>('/products', { params: filters }),

    /** Get single product by slug */
    getProductBySlug: (slug: string) =>
        api.get<{ data: StorefrontProduct }>(`/products/${slug}`),

    /** Get featured products (for home page) */
    getFeatured: () =>
        api.get<{ data: StorefrontProduct[] }>('/products/featured'),

    /** Get best-selling products (for home page) */
    getBestSellers: () =>
        api.get<{ data: StorefrontProduct[] }>('/products/best-sellers'),

    /** Get new arrivals (for home page) */
    getNewArrivals: () =>
        api.get<{ data: StorefrontProduct[] }>('/products/new-arrivals'),

    /** Get related products for a given product */
    getRelatedProducts: (productId: number) =>
        api.get<{ data: StorefrontProduct[] }>(`/products/${productId}/related`),

    // ── Categories ────────────────────────────────────────────

    /** Get all categories (with children tree and product counts) */
    getCategories: () =>
        api.get<{ data: Category[] }>('/products/categories'),

    // ── Brands ────────────────────────────────────────────────

    /** Get all brands */
    getBrands: () =>
        api.get<{ data: Brand[] }>('/products/brands'),

    // ── Search ────────────────────────────────────────────────

    /** Full-text search */
    search: (query: string) =>
        api.get<{ data: StorefrontProduct[] }>('/search', { params: { q: query } }),

    /** Search suggestions / autocomplete */
    getSuggestions: (query: string) =>
        api.get<{ data: string[] }>('/search/suggestions', { params: { q: query } }),

    // ── CMS Pages ─────────────────────────────────────────────

    /** Get a CMS page by slug */
    getPage: (slug: string) =>
        api.get(`/pages/${slug}`),

    // ── Reviews ───────────────────────────────────────────────

    /** Get reviews for a product */
    getProductReviews: (productId: number, params?: { page?: number }) =>
        api.get(`/products/${productId}/reviews`, { params }),

    /** Submit a new review for a product */
    submitReview: (productId: number, data: { rating: number; title: string; body: string }) =>
        api.post(`/products/${productId}/reviews`, data),
};
