export interface Product {
    id: number;
    name: string;
    sku: string;
    description?: string;
    price: number;
    sale_price?: number;
    cost_price?: number;
    stock_quantity: number;
    is_active: boolean;
    category_id: number;
    brand_id: number;
    images?: ProductImage[];
    variants?: ProductVariant[];
}

export interface ProductImage {
    id: number;
    url: string;
    is_primary: boolean;
}

export interface ProductVariant {
    id: number;
    product_id: number;
    sku: string;
    name?: string;
    price: number;
    sale_price?: number;
    cost_price?: number;
    stock_quantity: number;
    attributes: Record<string, any>;
}

export interface Category {
    id: number;
    name: string;
    slug: string;
    parent_id?: number;
    is_active: boolean;
    image?: string;
}

export interface Brand {
    id: number;
    name: string;
    slug: string;
    is_active: boolean;
    logo?: string;
}

export interface Order {
    id: number;
    order_number: string;
    user_id: number;
    status: string;
    total_amount: number;
    payment_status: string;
    payment_method: string;
    shipping_address: any;
    billing_address: any;
    items: OrderItem[];
    created_at: string;
}

export interface OrderItem {
    id: number;
    product_id: number;
    variant_id?: number;
    product_name: string;
    product_sku: string;
    quantity: number;
    price: number;
    total: number;
}

export interface Coupon {
    id: number;
    code: string;
    type: 'fixed' | 'percentage';
    value: number;
    min_order_amount?: number;
    max_discount_amount?: number;
    usage_limit?: number;
    used_count: number;
    expires_at?: string;
    is_active: boolean;
}

export interface User {
    id: number;
    name: string;
    email: string;
    role: string;
    is_active: boolean;
    created_at: string;
}

export interface SystemSetting {
    id: number;
    key: string;
    value: string;
    group: string;
}
