export interface TaxRate {
    id: number;
    name: string;
    rate: number;
    country: string;
    state?: string;
    city?: string;
    zip?: string;
    tax_jurisdiction_code?: string;
    is_active: boolean;
    created_at: string;
    updated_at: string;
}

export interface TaxRule {
    id: number;
    name: string;
    tax_rate_ids: number[];
    applicable_products: 'all' | 'specific' | 'categories';
    product_ids?: number[];
    category_ids?: number[];
    applicable_customers: 'all' | 'specific' | 'groups';
    customer_group_ids?: number[];
    priority: number;
    is_active: boolean;
}

export interface TaxCalculationRequest {
    amount: number;
    country: string;
    state?: string;
    city?: string;
    zip?: string;
    product_ids?: number[];
    customer_group_id?: number;
}

export interface TaxCalculationResult {
    subtotal: number;
    tax_amount: number;
    tax_breakdown: {
        tax_rate_id: number;
        tax_name: string;
        rate: number;
        amount: number;
    }[];
    total: number;
}
