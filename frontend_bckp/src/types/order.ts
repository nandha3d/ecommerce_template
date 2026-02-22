export interface Order {
    id: number;
    order_number: string;
    customer_id: number;
    status: 'pending' | 'processing' | 'shipped' | 'completed' | 'cancelled' | 'refunded';
    total_amount: number;
    currency: string;
    payment_status: 'unpaid' | 'paid' | 'partially_refunded' | 'refunded';
    payment_method: string;
    shipping_method?: string;
    fraud_risk_score?: number;
    created_at: string;
    items: OrderItem[];
}

export interface OrderItem {
    id: number;
    order_id: number;
    product_id: number;
    variant_id?: number;
    product_name: string;
    variant_name?: string;
    sku: string;
    quantity: number;
    unit_price: number;
    total_price: number;
}

export interface RefundRequest {
    id: number;
    order_id: number;
    amount: number;
    reason: string;
    status: 'pending' | 'approved' | 'rejected';
    created_at: string;
}
