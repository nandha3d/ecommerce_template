export interface Product {
    id: number;
    name: string;
    slug: string;
    short_description?: string;
    description?: string;
    category_id?: number;
    brand_id?: number;
    base_price: number;
    sale_price?: number;
    status: 'active' | 'inactive';
    is_featured: boolean;
    is_bestseller: boolean;
    is_new_arrival: boolean;
    primary_image?: string;
    variants_count: number;
    stock_quantity: number;
    created_at: string;
}

export interface ProductVariant {
    id: number;
    product_id: number;
    sku: string;
    price: number;
    sale_price?: number;
    stock_quantity: number;
    attributes: {
        attribute_id: number;
        option_id: number;
        name: string;
        value: string;
    }[];
}

export interface Category {
    id: number;
    name: string;
    slug: string;
    parent_id?: number;
    image?: string;
    status: 'active' | 'inactive';
}

export interface Brand {
    id: number;
    name: string;
    slug: string;
    logo?: string;
    status: 'active' | 'inactive';
}
