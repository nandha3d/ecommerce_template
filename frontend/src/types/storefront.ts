// ============================================================
// Storefront Public API Types
// ============================================================

// --- Product ---

export interface ProductImage {
    id: number;
    url: string;
    alt?: string;
    is_primary: boolean;
    sort_order?: number;
}

export interface ProductVariantAttribute {
    [key: string]: string;
}

export interface ProductVariant {
    id: number;
    product_id: number;
    sku: string;
    name?: string;
    price: number;
    sale_price?: number;
    stock_quantity: number;
    is_active: boolean;
    attributes: ProductVariantAttribute;
}

export interface StorefrontProduct {
    id: number;
    name: string;
    slug: string;
    sku: string;
    description?: string;
    short_description?: string;
    price: number;
    sale_price?: number;
    cost_price?: number;
    stock_quantity: number;
    is_active: boolean;
    is_featured: boolean;
    is_new?: boolean;
    average_rating?: number;
    reviews_count?: number;
    brand?: Brand;
    categories?: Category[];
    images?: ProductImage[];
    variants?: ProductVariant[];
    meta_title?: string;
    meta_description?: string;
    created_at: string;
    updated_at: string;
}

// --- Category ---

export interface Category {
    id: number;
    name: string;
    slug: string;
    description?: string;
    image?: string;
    parent_id?: number;
    is_active: boolean;
    products_count?: number;
    children?: Category[];
}

// --- Brand ---

export interface Brand {
    id: number;
    name: string;
    slug: string;
    logo?: string;
    is_active: boolean;
    products_count?: number;
}

// --- Pagination ---

export interface PaginationMeta {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
}

export interface PaginationLinks {
    first: string | null;
    last: string | null;
    prev: string | null;
    next: string | null;
}

export interface PaginatedResponse<T> {
    data: T[];
    meta: PaginationMeta;
    links: PaginationLinks;
}

// --- Filters ---

export interface ProductFilters {
    category?: string;
    brand?: string;
    min_price?: number;
    max_price?: number;
    rating?: number;
    in_stock?: boolean;
    search?: string;
    sort_by?: SortOption;
    page?: number;
    per_page?: number;
}

export type SortOption =
    | 'newest'
    | 'oldest'
    | 'price_low'
    | 'price_high'
    | 'best_selling'
    | 'top_rated'
    | 'name_asc'
    | 'name_desc';

export const SORT_OPTIONS: { value: SortOption; label: string }[] = [
    { value: 'newest', label: 'Newest First' },
    { value: 'price_low', label: 'Price: Low to High' },
    { value: 'price_high', label: 'Price: High to Low' },
    { value: 'best_selling', label: 'Best Selling' },
    { value: 'top_rated', label: 'Top Rated' },
    { value: 'name_asc', label: 'Name: A–Z' },
    { value: 'name_desc', label: 'Name: Z–A' },
];

// --- Theme ---

export interface ThemeConfig {
    preset_id: string;
    primary: string;
    secondary: string;
    accent: string;
    bg: string;
    surface: string;
    border: string;
    text: string;
    muted: string;
}

// --- Site Metadata ---

export interface SiteMetadata {
    name: string;
    logo: string | null;
    favicon: string | null;
    tagline: string;
}

// --- Context API Response ---

export interface ContextResponse {
    currency: {
        active_code: string;
        symbol: string;
        position: string;
        decimals: number;
        exchange_rate: number;
        available: Array<{
            code: string;
            symbol: string;
            name: string;
            is_default: boolean;
        }>;
    };
    timezone: {
        identifier: string;
        offset: string;
    };
    theme: ThemeConfig;
    site: SiteMetadata;
}
