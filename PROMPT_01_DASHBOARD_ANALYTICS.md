# PROMPT 01: DASHBOARD & ANALYTICS PAGE - COMPLETE IMPLEMENTATION
## Ultra-Detailed Instructions for AI Agent - Zero Hardcoding Policy

---

## 🎯 OBJECTIVE

Create a fully dynamic, data-driven Dashboard/Analytics page for the e-commerce admin panel. **CRITICAL:** This implementation must be 100% dynamic with ZERO hardcoded values. All data must come from API endpoints.

---

## 📋 STRICT REQUIREMENTS

### **ZERO HARDCODING POLICY**
```typescript
// ❌ FORBIDDEN - Never do this:
const totalRevenue = 45234;
const stats = { orders: 1247, products: 3456 };

// ✅ REQUIRED - Always do this:
const { data: stats } = useQuery({
  queryKey: ['dashboard-stats'],
  queryFn: () => api.get('/admin/analytics/dashboard')
});
```

### **MANDATORY PRINCIPLES**
1. ✅ All data fetched from backend API
2. ✅ Loading states for every data fetch
3. ✅ Error handling with user-friendly messages
4. ✅ Empty states when no data exists
5. ✅ Responsive design (mobile, tablet, desktop)
6. ✅ TypeScript strict mode with full type safety
7. ✅ Reusable components (no code duplication)
8. ✅ Accessibility (ARIA labels, keyboard navigation)
9. ✅ Performance optimized (code splitting, memoization)
10. ✅ Real-time currency formatting using globalization context

---

## 🗂️ FILE STRUCTURE

Create these EXACT files in this order:

```
src/
├── types/
│   └── analytics.ts                    # TypeScript types
├── lib/
│   └── api/
│       └── analytics.ts                # API service
├── components/
│   └── admin/
│       ├── dashboard/
│       │   ├── StatsCard.tsx           # Reusable stat card
│       │   ├── RevenueChart.tsx        # Revenue line chart
│       │   ├── TopProductsChart.tsx    # Top products bar chart
│       │   ├── RecentOrdersTable.tsx   # Recent orders table
│       │   └── LowStockAlerts.tsx      # Low stock alerts
│       └── charts/
│           ├── LineChart.tsx           # Reusable line chart
│           ├── BarChart.tsx            # Reusable bar chart
│           └── PieChart.tsx            # Reusable pie chart
└── features/
    └── admin/
        └── pages/
            └── Dashboard.tsx           # Main dashboard page
```

---

## 📝 STEP-BY-STEP IMPLEMENTATION

### **STEP 1: TypeScript Types**

Create `src/types/analytics.ts`:

```typescript
/**
 * Analytics Types - Complete type definitions for dashboard analytics
 * 
 * CRITICAL RULES:
 * 1. All monetary values are in CENTS (integer) - never use floats for money
 * 2. All dates must be ISO 8601 strings from backend
 * 3. All optional fields must be explicitly marked with ?
 * 4. Use specific enums, never generic strings
 */

export enum OrderStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  SHIPPED = 'shipped',
  DELIVERED = 'delivered',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
  REFUNDED = 'refunded',
}

export enum TimePeriod {
  TODAY = 'today',
  YESTERDAY = 'yesterday',
  LAST_7_DAYS = 'last_7_days',
  LAST_30_DAYS = 'last_30_days',
  THIS_MONTH = 'this_month',
  LAST_MONTH = 'last_month',
  THIS_YEAR = 'this_year',
  CUSTOM = 'custom',
}

/**
 * Revenue metric with comparison to previous period
 */
export interface RevenueMetric {
  /** Total revenue in cents */
  total: number;
  /** Revenue in previous period in cents */
  previous_period: number;
  /** Percentage change from previous period */
  change_percentage: number;
  /** Currency code (ISO 4217) */
  currency_code: string;
  /** Number of orders contributing to revenue */
  order_count: number;
}

/**
 * Orders metric with status breakdown
 */
export interface OrdersMetric {
  /** Total number of orders */
  total: number;
  /** Orders in previous period */
  previous_period: number;
  /** Percentage change from previous period */
  change_percentage: number;
  /** Breakdown by status */
  by_status: {
    [key in OrderStatus]?: number;
  };
  /** Average order value in cents */
  average_value: number;
}

/**
 * Products metric with stock information
 */
export interface ProductsMetric {
  /** Total number of products */
  total: number;
  /** Number of active products */
  active: number;
  /** Number of inactive products */
  inactive: number;
  /** Products with low stock */
  low_stock: number;
  /** Products out of stock */
  out_of_stock: number;
  /** Products added in current period */
  new_in_period: number;
}

/**
 * Customers metric
 */
export interface CustomersMetric {
  /** Total number of customers */
  total: number;
  /** New customers in current period */
  new_in_period: number;
  /** Customers in previous period */
  previous_period: number;
  /** Percentage change from previous period */
  change_percentage: number;
  /** Active customers (ordered in last 30 days) */
  active: number;
}

/**
 * Data point for revenue chart
 */
export interface RevenueChartDataPoint {
  /** Date in ISO 8601 format (YYYY-MM-DD) */
  date: string;
  /** Revenue in cents */
  revenue: number;
  /** Number of orders on this date */
  orders: number;
  /** Label for display (formatted date) */
  label?: string;
}

/**
 * Top selling product data
 */
export interface TopProduct {
  /** Product ID */
  id: number;
  /** Product name */
  name: string;
  /** Product SKU */
  sku: string;
  /** Total units sold in period */
  units_sold: number;
  /** Total revenue in cents */
  revenue: number;
  /** Average sale price in cents */
  average_price: number;
  /** Product image URL (optional) */
  image_url?: string;
  /** Category name (optional) */
  category?: string;
}

/**
 * Recent order for table display
 */
export interface RecentOrder {
  /** Order ID */
  id: number;
  /** Order number (display) */
  order_number: string;
  /** Customer name */
  customer_name: string;
  /** Customer email */
  customer_email: string;
  /** Total amount in cents */
  total: number;
  /** Order status */
  status: OrderStatus;
  /** Created timestamp (ISO 8601) */
  created_at: string;
  /** Number of items in order */
  items_count: number;
  /** Payment method */
  payment_method?: string;
}

/**
 * Low stock product alert
 */
export interface LowStockProduct {
  /** Product ID */
  id: number;
  /** Product name */
  name: string;
  /** SKU */
  sku: string;
  /** Current stock quantity */
  current_stock: number;
  /** Low stock threshold */
  threshold: number;
  /** Stock status severity */
  severity: 'critical' | 'warning' | 'low';
  /** Product image URL (optional) */
  image_url?: string;
  /** Variant information (if applicable) */
  variant_name?: string;
}

/**
 * Sales by category data
 */
export interface CategorySales {
  /** Category ID */
  category_id: number;
  /** Category name */
  category_name: string;
  /** Total sales in cents */
  total_sales: number;
  /** Number of orders */
  order_count: number;
  /** Percentage of total sales */
  percentage: number;
}

/**
 * Complete dashboard statistics response from API
 */
export interface DashboardStats {
  /** Revenue metrics */
  revenue: RevenueMetric;
  /** Orders metrics */
  orders: OrdersMetric;
  /** Products metrics */
  products: ProductsMetric;
  /** Customers metrics */
  customers: CustomersMetric;
  /** Revenue chart data (last 30 days) */
  revenue_chart: RevenueChartDataPoint[];
  /** Top selling products */
  top_products: TopProduct[];
  /** Recent orders */
  recent_orders: RecentOrder[];
  /** Low stock alerts */
  low_stock_products: LowStockProduct[];
  /** Sales by category */
  sales_by_category: CategorySales[];
  /** Period for which stats are calculated */
  period: TimePeriod;
  /** Start date of period (ISO 8601) */
  period_start: string;
  /** End date of period (ISO 8601) */
  period_end: string;
  /** Timestamp of data generation (ISO 8601) */
  generated_at: string;
}

/**
 * API request parameters for fetching dashboard stats
 */
export interface DashboardStatsParams {
  /** Time period filter */
  period?: TimePeriod;
  /** Custom start date (ISO 8601) - required if period is 'custom' */
  start_date?: string;
  /** Custom end date (ISO 8601) - required if period is 'custom' */
  end_date?: string;
  /** Currency code for revenue display */
  currency?: string;
}

/**
 * API response wrapper
 */
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  errors?: Record<string, string[]>;
}
```

---

### **STEP 2: API Service**

Create `src/lib/api/analytics.ts`:

```typescript
/**
 * Analytics API Service
 * 
 * CRITICAL REQUIREMENTS:
 * 1. All functions must handle errors gracefully
 * 2. All responses must be typed
 * 3. All requests must include auth token from interceptor
 * 4. Use consistent error format
 */

import api from './client';
import type { DashboardStats, DashboardStatsParams, ApiResponse } from '@/types/analytics';

/**
 * Analytics Service - handles all analytics-related API calls
 */
export const analyticsService = {
  /**
   * Fetch dashboard statistics
   * 
   * @param params - Optional parameters for filtering
   * @returns Promise with dashboard statistics
   * 
   * @example
   * // Get stats for last 30 days
   * const stats = await analyticsService.getDashboardStats({ 
   *   period: TimePeriod.LAST_30_DAYS 
   * });
   * 
   * // Get stats for custom date range
   * const customStats = await analyticsService.getDashboardStats({
   *   period: TimePeriod.CUSTOM,
   *   start_date: '2024-01-01',
   *   end_date: '2024-01-31'
   * });
   */
  getDashboardStats: async (params?: DashboardStatsParams): Promise<DashboardStats> => {
    const response = await api.get<ApiResponse<DashboardStats>>(
      '/admin/analytics/dashboard',
      { params }
    );
    return response.data.data;
  },

  /**
   * Fetch revenue chart data for a specific period
   * 
   * @param params - Time period parameters
   * @returns Promise with revenue chart data points
   */
  getRevenueChart: async (params?: DashboardStatsParams) => {
    const response = await api.get<ApiResponse<any>>(
      '/admin/analytics/revenue-chart',
      { params }
    );
    return response.data.data;
  },

  /**
   * Fetch top selling products
   * 
   * @param limit - Number of products to fetch (default: 10)
   * @param period - Time period filter
   * @returns Promise with top products
   */
  getTopProducts: async (limit: number = 10, period?: TimePeriod) => {
    const response = await api.get<ApiResponse<any>>(
      '/admin/analytics/top-products',
      { params: { limit, period } }
    );
    return response.data.data;
  },

  /**
   * Fetch sales by category
   * 
   * @param period - Time period filter
   * @returns Promise with category sales data
   */
  getSalesByCategory: async (period?: TimePeriod) => {
    const response = await api.get<ApiResponse<any>>(
      '/admin/analytics/sales-by-category',
      { params: { period } }
    );
    return response.data.data;
  },

  /**
   * Export dashboard data to CSV
   * 
   * @param params - Filter parameters
   * @returns Promise with blob data
   */
  exportDashboard: async (params?: DashboardStatsParams): Promise<Blob> => {
    const response = await api.get(
      '/admin/analytics/export',
      { 
        params,
        responseType: 'blob'
      }
    );
    return response.data;
  },
};

export default analyticsService;
```

---

### **STEP 3: Reusable Stats Card Component**

Create `src/components/admin/dashboard/StatsCard.tsx`:

```typescript
/**
 * StatsCard Component - Reusable card for displaying metrics
 * 
 * DESIGN REQUIREMENTS:
 * - Must be fully responsive (mobile-first)
 * - Must show loading state
 * - Must handle very large numbers (1M+)
 * - Must show trend indicator (up/down)
 * - Must support custom icons
 * - Must be accessible (ARIA labels)
 */

import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { cn } from '@/lib/utils';

interface StatsCardProps {
  /** Card title */
  title: string;
  /** Main value to display */
  value: string | number;
  /** Optional subtitle or description */
  subtitle?: string;
  /** Percentage change from previous period */
  changePercentage?: number;
  /** Icon component (from lucide-react) */
  icon?: React.ElementType;
  /** Icon color class */
  iconColor?: string;
  /** Icon background color class */
  iconBgColor?: string;
  /** Loading state */
  isLoading?: boolean;
  /** Custom formatter for value */
  formatValue?: (value: string | number) => string;
  /** Click handler */
  onClick?: () => void;
  /** Additional CSS classes */
  className?: string;
}

export const StatsCard: React.FC<StatsCardProps> = ({
  title,
  value,
  subtitle,
  changePercentage,
  icon: Icon,
  iconColor = 'text-primary-600',
  iconBgColor = 'bg-primary-100',
  isLoading = false,
  formatValue,
  onClick,
  className,
}) => {
  // Format large numbers with commas
  const formatNumber = (num: string | number): string => {
    const numValue = typeof num === 'string' ? parseFloat(num) : num;
    if (isNaN(numValue)) return '0';
    
    return new Intl.NumberFormat('en-US', {
      maximumFractionDigits: 2,
    }).format(numValue);
  };

  // Determine trend direction
  const getTrendIcon = () => {
    if (changePercentage === undefined || changePercentage === 0) {
      return <Minus className="w-4 h-4" />;
    }
    return changePercentage > 0 ? (
      <TrendingUp className="w-4 h-4" />
    ) : (
      <TrendingDown className="w-4 h-4" />
    );
  };

  const getTrendColor = () => {
    if (changePercentage === undefined || changePercentage === 0) {
      return 'text-gray-500';
    }
    return changePercentage > 0 ? 'text-green-600' : 'text-red-600';
  };

  const displayValue = formatValue ? formatValue(value) : formatNumber(value);

  if (isLoading) {
    return (
      <Card className={cn('p-6', className)}>
        <div className="space-y-3">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-8 w-32" />
          <Skeleton className="h-3 w-20" />
        </div>
      </Card>
    );
  }

  return (
    <Card
      className={cn(
        'p-6 transition-shadow hover:shadow-md',
        onClick && 'cursor-pointer',
        className
      )}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => e.key === 'Enter' && onClick() : undefined}
    >
      <div className="flex items-start justify-between">
        {/* Left side - Text content */}
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-600 mb-1">
            {title}
          </p>
          <h3 className="text-2xl font-bold text-gray-900 mb-2">
            {displayValue}
          </h3>
          
          {/* Trend indicator */}
          {changePercentage !== undefined && (
            <div className={cn('flex items-center text-sm font-medium', getTrendColor())}>
              {getTrendIcon()}
              <span className="ml-1">
                {Math.abs(changePercentage).toFixed(1)}%
              </span>
              <span className="ml-1 text-gray-500 font-normal">
                vs last period
              </span>
            </div>
          )}
          
          {/* Subtitle */}
          {subtitle && (
            <p className="text-xs text-gray-500 mt-1">
              {subtitle}
            </p>
          )}
        </div>

        {/* Right side - Icon */}
        {Icon && (
          <div className={cn('p-3 rounded-lg', iconBgColor)}>
            <Icon className={cn('w-6 h-6', iconColor)} />
          </div>
        )}
      </div>
    </Card>
  );
};

export default StatsCard;
```

---

### **STEP 4: Revenue Chart Component**

Create `src/components/admin/dashboard/RevenueChart.tsx`:

```typescript
/**
 * RevenueChart Component - Line chart for revenue over time
 * 
 * REQUIREMENTS:
 * - Must use Recharts library
 * - Must be responsive
 * - Must format currency using globalization context
 * - Must show tooltips with detailed information
 * - Must handle empty data gracefully
 */

import React, { useMemo } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { format, parseISO } from 'date-fns';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { useGlobalization } from '@/context/GlobalizationContext';
import type { RevenueChartDataPoint } from '@/types/analytics';

interface RevenueChartProps {
  /** Chart data points */
  data: RevenueChartDataPoint[];
  /** Loading state */
  isLoading?: boolean;
  /** Chart height in pixels */
  height?: number;
  /** Show legend */
  showLegend?: boolean;
}

export const RevenueChart: React.FC<RevenueChartProps> = ({
  data,
  isLoading = false,
  height = 300,
  showLegend = true,
}) => {
  const { formatPrice } = useGlobalization();

  // Format data for chart
  const chartData = useMemo(() => {
    return data.map((point) => ({
      ...point,
      // Format date for display
      displayDate: format(parseISO(point.date), 'MMM dd'),
      // Convert cents to currency format
      displayRevenue: point.revenue / 100,
    }));
  }, [data]);

  // Custom tooltip
  const CustomTooltip = ({ active, payload }: any) => {
    if (!active || !payload || !payload.length) return null;

    const data = payload[0].payload;

    return (
      <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
        <p className="font-semibold text-gray-900 mb-2">
          {format(parseISO(data.date), 'MMMM dd, yyyy')}
        </p>
        <div className="space-y-1">
          <p className="text-sm text-gray-600">
            Revenue: <span className="font-semibold text-gray-900">
              {formatPrice(data.revenue)}
            </span>
          </p>
          <p className="text-sm text-gray-600">
            Orders: <span className="font-semibold text-gray-900">
              {data.orders}
            </span>
          </p>
        </div>
      </div>
    );
  };

  // Custom Y-axis tick formatter
  const formatYAxis = (value: number) => {
    if (value >= 1000000) {
      return `$${(value / 1000000).toFixed(1)}M`;
    }
    if (value >= 1000) {
      return `$${(value / 1000).toFixed(1)}K`;
    }
    return `$${value}`;
  };

  if (isLoading) {
    return (
      <Card title="Revenue Over Time" className="p-6">
        <Skeleton className="w-full" style={{ height: `${height}px` }} />
      </Card>
    );
  }

  if (!data || data.length === 0) {
    return (
      <Card title="Revenue Over Time" className="p-6">
        <div 
          className="flex items-center justify-center text-gray-500"
          style={{ height: `${height}px` }}
        >
          <div className="text-center">
            <p className="text-lg font-medium">No revenue data available</p>
            <p className="text-sm mt-1">Data will appear once orders are placed</p>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card title="Revenue Over Time" className="p-6">
      <ResponsiveContainer width="100%" height={height}>
        <LineChart
          data={chartData}
          margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis
            dataKey="displayDate"
            stroke="#9ca3af"
            style={{ fontSize: '12px' }}
          />
          <YAxis
            stroke="#9ca3af"
            style={{ fontSize: '12px' }}
            tickFormatter={formatYAxis}
          />
          <Tooltip content={<CustomTooltip />} />
          {showLegend && <Legend />}
          <Line
            type="monotone"
            dataKey="displayRevenue"
            stroke="#0ea5e9"
            strokeWidth={2}
            dot={{ fill: '#0ea5e9', r: 4 }}
            activeDot={{ r: 6 }}
            name="Revenue"
          />
        </LineChart>
      </ResponsiveContainer>
    </Card>
  );
};

export default RevenueChart;
```

---

### **STEP 5: Recent Orders Table Component**

Create `src/components/admin/dashboard/RecentOrdersTable.tsx`:

```typescript
/**
 * RecentOrdersTable Component - Table displaying recent orders
 * 
 * REQUIREMENTS:
 * - Must show latest 5-10 orders
 * - Must format currency properly
 * - Must show order status with color coding
 * - Must link to order detail page
 * - Must be responsive (stack on mobile)
 */

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { format, parseISO } from 'date-fns';
import { ExternalLink } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Skeleton } from '@/components/ui/Skeleton';
import { useGlobalization } from '@/context/GlobalizationContext';
import { OrderStatus, type RecentOrder } from '@/types/analytics';

interface RecentOrdersTableProps {
  /** Orders to display */
  orders: RecentOrder[];
  /** Loading state */
  isLoading?: boolean;
  /** Maximum number of orders to show */
  limit?: number;
}

export const RecentOrdersTable: React.FC<RecentOrdersTableProps> = ({
  orders,
  isLoading = false,
  limit = 10,
}) => {
  const navigate = useNavigate();
  const { formatPrice } = useGlobalization();

  // Status color mapping
  const getStatusColor = (status: OrderStatus): 'success' | 'warning' | 'error' | 'info' | 'default' => {
    const statusMap: Record<OrderStatus, 'success' | 'warning' | 'error' | 'info' | 'default'> = {
      [OrderStatus.COMPLETED]: 'success',
      [OrderStatus.DELIVERED]: 'success',
      [OrderStatus.SHIPPED]: 'info',
      [OrderStatus.PROCESSING]: 'warning',
      [OrderStatus.PENDING]: 'warning',
      [OrderStatus.CANCELLED]: 'error',
      [OrderStatus.REFUNDED]: 'error',
    };
    return statusMap[status] || 'default';
  };

  // Format status for display
  const formatStatus = (status: OrderStatus): string => {
    return status.charAt(0).toUpperCase() + status.slice(1).replace('_', ' ');
  };

  // Navigate to order detail
  const handleOrderClick = (orderId: number) => {
    navigate(`/admin/orders/${orderId}`);
  };

  if (isLoading) {
    return (
      <Card title="Recent Orders" className="p-6">
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      </Card>
    );
  }

  if (!orders || orders.length === 0) {
    return (
      <Card title="Recent Orders" className="p-6">
        <div className="text-center py-8 text-gray-500">
          <p className="text-lg font-medium">No orders yet</p>
          <p className="text-sm mt-1">Orders will appear here once placed</p>
        </div>
      </Card>
    );
  }

  const displayOrders = orders.slice(0, limit);

  return (
    <Card 
      title="Recent Orders" 
      actions={
        <button
          onClick={() => navigate('/admin/orders')}
          className="text-sm text-primary-600 hover:text-primary-700 font-medium"
        >
          View All
        </button>
      }
      className="p-6"
    >
      {/* Desktop table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">
                Order
              </th>
              <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">
                Customer
              </th>
              <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">
                Date
              </th>
              <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">
                Total
              </th>
              <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">
                Status
              </th>
              <th className="text-right py-3 px-4 text-sm font-medium text-gray-700">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {displayOrders.map((order) => (
              <tr
                key={order.id}
                className="border-b border-gray-100 hover:bg-gray-50 transition-colors cursor-pointer"
                onClick={() => handleOrderClick(order.id)}
              >
                <td className="py-3 px-4">
                  <div>
                    <p className="font-medium text-gray-900">
                      {order.order_number}
                    </p>
                    <p className="text-xs text-gray-500">
                      {order.items_count} item{order.items_count !== 1 ? 's' : ''}
                    </p>
                  </div>
                </td>
                <td className="py-3 px-4">
                  <div>
                    <p className="text-sm text-gray-900">{order.customer_name}</p>
                    <p className="text-xs text-gray-500">{order.customer_email}</p>
                  </div>
                </td>
                <td className="py-3 px-4 text-sm text-gray-600">
                  {format(parseISO(order.created_at), 'MMM dd, yyyy')}
                </td>
                <td className="py-3 px-4">
                  <span className="font-semibold text-gray-900">
                    {formatPrice(order.total)}
                  </span>
                </td>
                <td className="py-3 px-4">
                  <Badge variant={getStatusColor(order.status)}>
                    {formatStatus(order.status)}
                  </Badge>
                </td>
                <td className="py-3 px-4 text-right">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleOrderClick(order.id);
                    }}
                    className="text-primary-600 hover:text-primary-700"
                    aria-label="View order details"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <div className="md:hidden space-y-3">
        {displayOrders.map((order) => (
          <div
            key={order.id}
            onClick={() => handleOrderClick(order.id)}
            className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
          >
            <div className="flex items-start justify-between mb-2">
              <div>
                <p className="font-semibold text-gray-900">{order.order_number}</p>
                <p className="text-sm text-gray-600">{order.customer_name}</p>
              </div>
              <Badge variant={getStatusColor(order.status)}>
                {formatStatus(order.status)}
              </Badge>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-500">
                {format(parseISO(order.created_at), 'MMM dd, yyyy')}
              </span>
              <span className="font-semibold text-gray-900">
                {formatPrice(order.total)}
              </span>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
};

export default RecentOrdersTable;
```

---

### **STEP 6: Main Dashboard Page**

Create `src/features/admin/pages/Dashboard.tsx`:

```typescript
/**
 * Dashboard Page - Main admin dashboard with analytics
 * 
 * CRITICAL REQUIREMENTS:
 * - Must fetch ALL data from API (zero hardcoding)
 * - Must handle loading states for all sections
 * - Must handle errors gracefully
 * - Must be fully responsive
 * - Must support date range filtering
 * - Must use React Query for caching
 * - Must format all currency using globalization context
 */

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { 
  DollarSign, 
  ShoppingCart, 
  Package, 
  Users,
  Download,
  Calendar,
} from 'lucide-react';
import StatsCard from '@/components/admin/dashboard/StatsCard';
import RevenueChart from '@/components/admin/dashboard/RevenueChart';
import RecentOrdersTable from '@/components/admin/dashboard/RecentOrdersTable';
import { Button } from '@/components/ui/Button';
import { useGlobalization } from '@/context/GlobalizationContext';
import { analyticsService } from '@/lib/api/analytics';
import { TimePeriod } from '@/types/analytics';

export const Dashboard: React.FC = () => {
  const { formatPrice, currency } = useGlobalization();
  const [selectedPeriod, setSelectedPeriod] = useState<TimePeriod>(TimePeriod.LAST_30_DAYS);

  // Fetch dashboard stats
  const {
    data: stats,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['dashboard-stats', selectedPeriod, currency?.code],
    queryFn: () => analyticsService.getDashboardStats({
      period: selectedPeriod,
      currency: currency?.code,
    }),
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: true,
  });

  // Handle export
  const handleExport = async () => {
    try {
      const blob = await analyticsService.exportDashboard({
        period: selectedPeriod,
        currency: currency?.code,
      });
      
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `dashboard-${selectedPeriod}-${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Export failed:', error);
      alert('Failed to export dashboard data');
    }
  };

  // Error state
  if (isError) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
          <p className="text-red-800 font-semibold mb-2">Failed to load dashboard</p>
          <p className="text-red-600 text-sm mb-4">
            {error instanceof Error ? error.message : 'An error occurred'}
          </p>
          <Button onClick={() => refetch()}>
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-1">
            Overview of your e-commerce performance
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Period selector */}
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value as TimePeriod)}
            className="px-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <option value={TimePeriod.TODAY}>Today</option>
            <option value={TimePeriod.YESTERDAY}>Yesterday</option>
            <option value={TimePeriod.LAST_7_DAYS}>Last 7 Days</option>
            <option value={TimePeriod.LAST_30_DAYS}>Last 30 Days</option>
            <option value={TimePeriod.THIS_MONTH}>This Month</option>
            <option value={TimePeriod.LAST_MONTH}>Last Month</option>
            <option value={TimePeriod.THIS_YEAR}>This Year</option>
          </select>

          {/* Export button */}
          <Button
            variant="secondary"
            size="sm"
            onClick={handleExport}
            disabled={isLoading}
          >
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Stats cards grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Total Revenue"
          value={stats?.revenue.total || 0}
          formatValue={(val) => formatPrice(Number(val))}
          changePercentage={stats?.revenue.change_percentage}
          icon={DollarSign}
          iconColor="text-green-600"
          iconBgColor="bg-green-100"
          subtitle={`${stats?.revenue.order_count || 0} orders`}
          isLoading={isLoading}
        />

        <StatsCard
          title="Total Orders"
          value={stats?.orders.total || 0}
          changePercentage={stats?.orders.change_percentage}
          icon={ShoppingCart}
          iconColor="text-blue-600"
          iconBgColor="bg-blue-100"
          subtitle={`Avg: ${formatPrice(stats?.orders.average_value || 0)}`}
          isLoading={isLoading}
        />

        <StatsCard
          title="Products"
          value={stats?.products.total || 0}
          icon={Package}
          iconColor="text-purple-600"
          iconBgColor="bg-purple-100"
          subtitle={`${stats?.products.active || 0} active`}
          isLoading={isLoading}
        />

        <StatsCard
          title="Customers"
          value={stats?.customers.total || 0}
          changePercentage={stats?.customers.change_percentage}
          icon={Users}
          iconColor="text-orange-600"
          iconBgColor="bg-orange-100"
          subtitle={`${stats?.customers.new_in_period || 0} new`}
          isLoading={isLoading}
        />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RevenueChart
          data={stats?.revenue_chart || []}
          isLoading={isLoading}
        />

        {/* Top products chart can go here */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-semibold mb-4">Top Products</h3>
          {/* TODO: Implement TopProductsChart component */}
        </div>
      </div>

      {/* Recent orders table */}
      <RecentOrdersTable
        orders={stats?.recent_orders || []}
        isLoading={isLoading}
        limit={10}
      />
    </div>
  );
};

export default Dashboard;
```

---

## 🔍 TESTING CHECKLIST

Before submitting, verify ALL of these:

### **Functionality Tests**
- [ ] Dashboard loads without errors
- [ ] All API calls use correct endpoints
- [ ] Loading states show while fetching data
- [ ] Error states display user-friendly messages
- [ ] Empty states show when no data exists
- [ ] Period selector changes data correctly
- [ ] Export button downloads CSV file
- [ ] Currency formatting uses globalization context
- [ ] All numbers format with proper separators
- [ ] Percentages display with 1 decimal place
- [ ] Dates format correctly (relative and absolute)

### **Responsive Design Tests**
- [ ] Desktop (1920px) - all cards in 4 columns
- [ ] Laptop (1366px) - all cards visible
- [ ] Tablet (768px) - 2 column grid
- [ ] Mobile (375px) - single column, stacked layout
- [ ] Orders table switches to card view on mobile
- [ ] Charts resize properly on all screens

### **Accessibility Tests**
- [ ] All interactive elements keyboard accessible
- [ ] Focus indicators visible on tab navigation
- [ ] ARIA labels present on icon buttons
- [ ] Color contrast meets WCAG AA standards
- [ ] Screen reader announces stats correctly
- [ ] Error messages are announced

### **Performance Tests**
- [ ] Initial page load < 2 seconds
- [ ] Data refetch uses cached data when possible
- [ ] No unnecessary re-renders
- [ ] Images lazy load
- [ ] Bundle size < 200KB for this page

### **Type Safety Tests**
- [ ] No TypeScript errors in console
- [ ] All props properly typed
- [ ] API responses match type definitions
- [ ] No usage of `any` type
- [ ] Enums used instead of string literals

---

## 🚨 COMMON MISTAKES TO AVOID

### **NEVER DO THIS:**
```typescript
// ❌ Hardcoded values
const revenue = 45234;

// ❌ Inline styles
<div style={{ color: 'red' }}>

// ❌ Using any type
const data: any = response.data;

// ❌ Ignoring loading states
{stats.revenue.total}

// ❌ Not handling empty data
{stats.orders.map(...)}

// ❌ Direct date formatting
{order.created_at}

// ❌ Hardcoded currency symbols
{"$" + price}
```

### **ALWAYS DO THIS:**
```typescript
// ✅ API-driven data
const { data: stats } = useQuery(...)

// ✅ Tailwind classes
<div className="text-red-600">

// ✅ Proper typing
const data: DashboardStats = response.data;

// ✅ Loading states
{isLoading ? <Skeleton /> : stats.revenue.total}

// ✅ Safe data access
{stats?.orders?.map(...) || []}

// ✅ Date library
{format(parseISO(order.created_at), 'MMM dd')}

// ✅ Context-based formatting
{formatPrice(price)}
```

---

## ✅ COMPLETION CRITERIA

This prompt is complete when:

1. ✅ All files created with EXACT names and locations
2. ✅ All TypeScript types defined with full JSDoc comments
3. ✅ All components are reusable and properly typed
4. ✅ All data comes from API (ZERO hardcoding)
5. ✅ Loading, error, and empty states implemented
6. ✅ Responsive design works on all screen sizes
7. ✅ Accessibility requirements met (WCAG AA)
8. ✅ All currency uses globalization context
9. ✅ All tests pass from checklist
10. ✅ Code follows existing project patterns

---

## 📚 NEXT STEPS

After Dashboard is complete and tested:
1. Create similar prompts for remaining pages
2. Extract common patterns into reusable hooks
3. Add unit tests for components
4. Add integration tests for API calls
5. Document any new patterns discovered

---

**REMEMBER: This is the foundation. Make it perfect, because all other pages will follow this pattern!**
