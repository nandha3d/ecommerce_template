export interface DashboardStats {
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
    recent_orders: any[]; // Use Order type when defined
    low_stock_products: {
        id: number;
        name: string;
        stock: number;
        threshold: number;
    }[];
}

export interface AnalyticsReport {
    period: string;
    total_sales: number;
    total_orders: number;
    average_order_value: number;
    conversion_rate: number;
    data_points: {
        timestamp: string;
        value: number;
    }[];
}
