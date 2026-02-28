<?php
declare(strict_types=1);

namespace Core\Analytics\Services;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Schema;

class AnalyticsService
{
    /**
     * Get aggregate dashboard stats.
     */
    /**
     * Safely call a method, returning a default on any exception.
     */
    private function safeCall(callable $fn, mixed $default = 0): mixed
    {
        try {
            return $fn();
        } catch (\Exception $e) {
            Log::warning('AnalyticsService query failed: ' . $e->getMessage());
            return $default;
        }
    }

    public function getDashboardStats(?string $period = 'last_30_days', ?string $currency = 'USD'): array
    {
        $generatedAt = now()->toIso8601String();
        $period = $period ?? 'last_30_days';

        $totalRevenue = (int) $this->safeCall(fn() => $this->getTotalRevenue(), 0);
        $previousRevenue = (int) $this->safeCall(fn() => $this->getPreviousRevenue(), 0);
        $revenueGrowth = $this->getGrowthPercentage($totalRevenue, $previousRevenue);

        $totalOrders = (int) $this->safeCall(fn() => $this->getTotalOrders(), 0);
        $previousOrders = (int) $this->safeCall(fn() => $this->getPreviousOrders(), 0);
        $ordersGrowth = $this->getGrowthPercentage($totalOrders, $previousOrders);

        $totalCustomers = (int) $this->safeCall(fn() => $this->getTotalCustomers(), 0);
        $previousCustomers = (int) $this->safeCall(fn() => $this->getPreviousCustomers(), 0);
        $customersGrowth = $this->getGrowthPercentage($totalCustomers, $previousCustomers);

        $aov = $totalOrders > 0 ? (int) ($totalRevenue / $totalOrders) : 0;
        $previousAov = $previousOrders > 0 ? (int) ($previousRevenue / $previousOrders) : 0;
        
        $convRate = (float) $this->safeCall(fn() => $this->getConversionRate(), 0.0);
        $abandonRate = (float) $this->safeCall(fn() => $this->getAbandonmentRate(), 0.0);

        return [
            'revenue' => [
                'total' => $totalRevenue,
                'previous_period' => $previousRevenue,
                'change_percentage' => $revenueGrowth,
                'currency_code' => $currency ?? 'USD',
                'order_count' => $totalOrders
            ],
            'orders' => [
                'total' => $totalOrders,
                'previous_period' => $previousOrders,
                'change_percentage' => $ordersGrowth,
                'by_status' => $this->safeCall(fn() => $this->getOrdersByStatus(), []),
                'average_value' => $aov,
                'aov_growth' => $this->getGrowthPercentage($aov, $previousAov)
            ],
            'products' => $this->safeCall(fn() => $this->getInventoryStats(), ['total' => 0, 'active' => 0, 'inactive' => 0, 'low_stock' => 0, 'out_of_stock' => 0, 'new_in_period' => 0]),
            'customers' => [
                'total' => $totalCustomers,
                'new_in_period' => (int) $this->safeCall(fn() => $this->getNewCustomersInPeriod(), 0),
                'previous_period' => $previousCustomers,
                'change_percentage' => $customersGrowth,
                'active' => (int) $this->safeCall(fn() => $this->getActiveCustomers(), 0),
                'lifetime_value' => $totalCustomers > 0 ? (int)($totalRevenue / $totalCustomers) : 0
            ],
            'business_health' => [
                'conversion_rate' => $convRate,
                'abandonment_rate' => $abandonRate,
                'aov' => $aov,
                'clv' => $totalCustomers > 0 ? (int)($totalRevenue / $totalCustomers) : 0
            ],
            'revenue_chart' => $this->safeCall(fn() => $this->getRevenueChartData(), []),
            'orders_chart' => $this->safeCall(fn() => $this->getOrdersChartData(), []),
            'top_products' => $this->safeCall(fn() => $this->getTopSellingProducts(5), []),
            'recent_orders' => $this->safeCall(fn() => $this->getRecentOrders(10), []),
            'low_stock_products' => $this->safeCall(fn() => $this->getLowStockProducts(10), []),
            'sales_by_category' => $this->safeCall(fn() => $this->getSalesByCategory(), []),
            'action_required' => $this->safeCall(fn() => $this->getActionRequiredCounts(), ['pending_fulfillment' => 0, 'out_of_stock' => 0, 'refund_requests' => 0, 'pending_customizations' => 0]),
            'today_activity' => $this->safeCall(fn() => $this->getTodayActivity(), ['new_orders' => 0, 'new_customers' => 0, 'timeline' => []]),
            'retention_cohort' => $this->safeCall(fn() => $this->getRetentionCohort(), []),
            'customer_segmentation' => $this->safeCall(fn() => $this->getCustomerSegmentation(), ['champions' => 0, 'loyal' => 0, 'at_risk' => 0, 'lost' => 0]),
            'acquisition_sources' => $this->safeCall(fn() => $this->getAcquisitionSources(), []),
            'inventory_turnover' => (float) $this->safeCall(fn() => $this->getInventoryTurnover(), 0.0),
            'period' => $period,
            'period_start' => now()->subDays(30)->toIso8601String(),
            'period_end' => now()->toIso8601String(),
            'generated_at' => $generatedAt
        ];
    }

    private function getGrowthPercentage($current, $previous): float
    {
        if ($previous == 0) {
            return $current > 0 ? 100.0 : 0.0;
        }
        return round((($current - $previous) / $previous) * 100, 1);
    }

    private function getConversionRate(): float
    {
        if (!Schema::hasTable('checkout_sessions')) return 0.0;
        $sessions = DB::table('checkout_sessions')
            ->where('created_at', '>=', now()->subDays(30))
            ->count();
        $orders = $this->getTotalOrders();
        
        if ($sessions == 0) return 0.0;
        return round(($orders / $sessions) * 100, 2);
    }

    private function getAbandonmentRate(): float
    {
        if (!Schema::hasTable('abandoned_carts')) return 0.0;
        $abandoned = DB::table('abandoned_carts')
            ->where('abandoned_at', '>=', now()->subDays(30))
            ->count();
        $orders = $this->getTotalOrders();
        
        $totalPotential = $orders + $abandoned;
        if ($totalPotential == 0) return 0.0;
        return round(($abandoned / $totalPotential) * 100, 2);
    }

    private function getPreviousRevenue(): int
    {
        return (int) DB::table('orders')
            ->join('users', 'orders.user_id', '=', 'users.id')
            ->where('users.role', \App\Enums\UserRole::CUSTOMER->value)
            ->where('orders.status', '!=', \App\Enums\OrderState::CANCELLED->value)
            ->whereBetween('orders.created_at', [now()->subDays(60), now()->subDays(30)])
            ->sum('orders.total');
    }

    private function getTotalRevenue(): int
    {
        return (int) DB::table('orders')
            ->join('users', 'orders.user_id', '=', 'users.id')
            ->where('users.role', \App\Enums\UserRole::CUSTOMER->value)
            ->where('orders.status', '!=', \App\Enums\OrderState::CANCELLED->value)
            ->where('orders.created_at', '>=', now()->subDays(30))
            ->sum('orders.total');
    }

    private function getTotalOrders(): int
    {
        return DB::table('orders')
            ->join('users', 'orders.user_id', '=', 'users.id')
            ->where('users.role', \App\Enums\UserRole::CUSTOMER->value)
            ->where('orders.created_at', '>=', now()->subDays(30))
            ->count();
    }

    private function getPreviousOrders(): int
    {
        return DB::table('orders')
            ->join('users', 'orders.user_id', '=', 'users.id')
            ->where('users.role', 'customer')
            ->whereBetween('orders.created_at', [now()->subDays(60), now()->subDays(30)])
            ->count();
    }

    private function getOrdersByStatus(): array
    {
        $stats = DB::table('orders')
            ->join('users', 'orders.user_id', '=', 'users.id')
            ->where('users.role', 'customer')
            ->select('orders.status', DB::raw('count(*) as count'))
            ->groupBy('orders.status')
            ->pluck('count', 'status')
            ->toArray();

        // Ensure common statuses exist with 0 if missing
        $defaults = [
            \App\Enums\OrderStatus::PENDING->value => 0,
            \App\Enums\OrderStatus::PROCESS->value => 0,
            \App\Enums\OrderStatus::SHIPPED->value => 0,
            \App\Enums\OrderStatus::DELIVERED->value => 0,
            \App\Enums\OrderStatus::CANCELLED->value => 0
        ];
        return array_merge($defaults, $stats);
    }

    private function getInventoryStats(): array
    {
        $total = DB::table('products')->count();
        $active = DB::table('products')->where('is_active', true)->count();
        $outOfStock = DB::table('product_variants')->where('stock_quantity', '<=', 0)->count();
        
        // Assuming 10 as a general low stock threshold
        $lowStock = DB::table('product_variants')
            ->where('stock_quantity', '>', 0)
            ->where('stock_quantity', '<=', 10)
            ->count();

        return [
            'total' => $total,
            'active' => $active,
            'inactive' => $total - $active,
            'low_stock' => $lowStock,
            'out_of_stock' => $outOfStock,
            'new_in_period' => DB::table('products')->where('created_at', '>=', now()->subDays(30))->count()
        ];
    }

    private function getTotalCustomers(): int
    {
        return DB::table('users')
            ->where('role', 'customer')
            ->whereExists(function ($query) {
                $query->select(DB::raw(1))
                    ->from('orders')
                    ->whereColumn('orders.user_id', 'users.id');
            })
            ->count();
    }

    private function getPreviousCustomers(): int
    {
        return DB::table('users')
            ->where('role', 'customer')
            ->whereBetween('created_at', [now()->subDays(60), now()->subDays(30)])
            ->whereExists(function ($query) {
                $query->select(DB::raw(1))
                    ->from('orders')
                    ->whereColumn('orders.user_id', 'users.id');
            })
            ->count();
    }

    private function getNewCustomersInPeriod(): int
    {
        return DB::table('users')
            ->where('role', 'customer')
            ->where('created_at', '>=', now()->subDays(30))
            ->whereExists(function ($query) {
                $query->select(DB::raw(1))
                    ->from('orders')
                    ->whereColumn('orders.user_id', 'users.id');
            })
            ->count();
    }

    private function getActiveCustomers(): int
    {
        // Customers with at least one order in last 30 days
        return DB::table('orders')
            ->join('users', 'orders.user_id', '=', 'users.id')
            ->where('users.role', 'customer')
            ->where('orders.created_at', '>=', now()->subDays(30))
            ->distinct('orders.user_id')
            ->count('orders.user_id');
    }

    private function getRevenueChartData(): array
    {
        $rawData = DB::table('orders')
            ->join('users', 'orders.user_id', '=', 'users.id')
            ->where('users.role', \App\Enums\UserRole::CUSTOMER->value)
            ->where('orders.status', '!=', \App\Enums\OrderState::CANCELLED->value)
            ->where('orders.created_at', '>=', now()->subDays(30))
            ->select(
                DB::raw('DATE(orders.created_at) as date'),
                DB::raw('SUM(orders.total) as revenue'),
                DB::raw('COUNT(*) as orders')
            )
            ->groupBy('date')
            ->get()
            ->keyBy('date');

        $data = [];
        for ($i = 29; $i >= 0; $i--) {
            $date = now()->subDays($i)->format('Y-m-d');
            $dayData = $rawData->get($date);
            
            $data[] = [
                'date' => $date,
                'revenue' => $dayData ? (int) $dayData->revenue : 0,
                'orders' => $dayData ? (int) $dayData->orders : 0,
                'label' => now()->subDays($i)->format('M d')
            ];
        }
        return $data;
    }

    private function getOrdersChartData(): array
    {
        $rawData = DB::table('orders')
            ->join('users', 'orders.user_id', '=', 'users.id')
            ->where('users.role', 'customer')
            ->where('orders.created_at', '>=', now()->subDays(30))
            ->select(
                DB::raw('DATE(orders.created_at) as date'),
                DB::raw('COUNT(*) as count')
            )
            ->groupBy('date')
            ->get()
            ->keyBy('date');

        $data = [];
        for ($i = 29; $i >= 0; $i--) {
            $date = now()->subDays($i)->format('Y-m-d');
            $dayData = $rawData->get($date);
            
            $data[] = [
                'date' => $date,
                'value' => $dayData ? (int) $dayData->count : 0,
                'label' => now()->subDays($i)->format('M d')
            ];
        }
        return $data;
    }

    private function getRecentOrders(int $limit): array
    {
        return DB::table('orders')
            ->join('users', 'orders.user_id', '=', 'users.id')
            ->where('users.role', 'customer')
            ->select(
                'orders.id', 
                'orders.order_number', 
                'orders.total', 
                'orders.status', 
                'orders.created_at',
                'users.name as customer_name',
                'users.email as customer_email'
            )
            ->orderBy('orders.created_at', 'desc')
            ->limit($limit)
            ->get()
            ->map(fn($o) => (array)$o)
            ->toArray();
    }

    private function getTopSellingProducts(int $limit): array
    {
        if (!Schema::hasTable('order_items')) return [];

        return DB::table('order_items as oi')
            ->join('products as p', 'oi.product_id', '=', 'p.id')
            ->join('orders as o', 'oi.order_id', '=', 'o.id')
            ->join('users as u', 'o.user_id', '=', 'u.id')
            ->where('u.role', 'customer')
            ->select(
                'p.id',
                'p.name', 
                'p.sku',
                DB::raw('SUM(oi.quantity) as units_sold'), 
                DB::raw('SUM(oi.total_price) as revenue')
            )
            ->groupBy('p.id', 'p.name', 'p.sku')
            ->orderByDesc('units_sold')
            ->limit($limit)
            ->get()
            ->map(fn($p) => (array)$p)
            ->toArray();
    }

    private function getLowStockProducts(int $limit): array
    {
        return DB::table('product_variants as pv')
            ->join('products as p', 'pv.product_id', '=', 'p.id')
            ->where('pv.stock_quantity', '<=', 10)
            ->select('p.id', 'p.name', 'pv.sku', 'pv.stock_quantity')
            ->orderBy('pv.stock_quantity', 'asc')
            ->limit($limit)
            ->get()
            ->map(fn($p) => (array)$p)
            ->toArray();
    }

    private function getSalesByCategory(): array
    {
        if (!Schema::hasTable('product_category')) return [];

        return DB::table('order_items as oi')
            ->join('products as p', 'oi.product_id', '=', 'p.id')
            ->join('product_category as pc', 'p.id', '=', 'pc.product_id')
            ->join('categories as c', 'pc.category_id', '=', 'c.id')
            ->join('orders as o', 'oi.order_id', '=', 'o.id')
            ->join('users as u', 'o.user_id', '=', 'u.id')
            ->where('u.role', 'customer')
            ->select('c.name', DB::raw('SUM(oi.total_price) as value'))
            ->groupBy('c.id', 'c.name')
            ->orderByDesc('value')
            ->limit(5)
            ->get()
            ->map(fn($c) => (array)$c)
            ->toArray();
    }

    private function getActionRequiredCounts(): array
    {
        return [
            'pending_fulfillment' => Schema::hasTable('orders') ? DB::table('orders')->where('status', \App\Enums\OrderStatus::PROCESS->value)->count() : 0,
            'out_of_stock' => Schema::hasTable('product_variants') ? DB::table('product_variants')->where('stock_quantity', '<=', 0)->count() : 0,
            'refund_requests' => Schema::hasTable('orders') ? DB::table('orders')->where('status', 'refund_requested')->count() : 0,
            'pending_customizations' => 0
        ];
    }

    private function getTodayActivity(): array
    {
        $orders = DB::table('orders')
            ->where('created_at', '>=', now()->startOfDay())
            ->count();
        $customers = DB::table('users')
            ->where('role', 'customer')
            ->where('created_at', '>=', now()->startOfDay())
            ->count();
        
        return [
            'new_orders' => $orders,
            'new_customers' => $customers,
            'timeline' => [] // Detailed activity log could go here
        ];
    }

    private function getRetentionCohort(): array
    {
        if (!Schema::hasTable('orders')) return [];

        // Use a simpler, DB-agnostic approach via Carbon
        $orders = DB::table('orders')
            ->join('users', 'orders.user_id', '=', 'users.id')
            ->where('users.role', \App\Enums\UserRole::CUSTOMER->value)
            ->select('orders.user_id', 'orders.created_at')
            ->orderBy('orders.created_at')
            ->get();

        // Group first-order month per user
        $userFirstMonth = [];
        foreach ($orders as $order) {
            $uid = $order->user_id;
            $date = \Carbon\Carbon::parse($order->created_at);
            if (!isset($userFirstMonth[$uid])) {
                $userFirstMonth[$uid] = $date->format('Y-m-01');
            }
        }

        // Build cohort data
        $cohortData = [];
        foreach ($orders as $order) {
            $uid = $order->user_id;
            $cohortMonth = $userFirstMonth[$uid];
            $orderMonth = \Carbon\Carbon::parse($order->created_at);
            $cohortDate = \Carbon\Carbon::parse($cohortMonth);
            $monthDiff = (int) $cohortDate->diffInMonths($orderMonth);

            $cohortData[$cohortMonth][$monthDiff][$uid] = true;
        }

        $result = [];
        foreach ($cohortData as $month => $monthBuckets) {
            $baseCount = count($monthBuckets[0] ?? []) ?: 1;
            $months = [];
            for ($i = 1; $i <= 6; $i++) {
                $months["month" . $i] = isset($monthBuckets[$i])
                    ? round((count($monthBuckets[$i]) / $baseCount) * 100, 1)
                    : 0;
            }
            $result[$month] = $months;
        }

        return $result;
    }

    private function getCustomerSegmentation(): array
    {
        // Simplified RFM
        $stats = DB::table('orders')
            ->join('users', 'orders.user_id', '=', 'users.id')
            ->where('users.role', 'customer')
            ->select(
                'user_id',
                DB::raw('COUNT(*) as frequency'),
                DB::raw('SUM(total) as monetary'),
                DB::raw('DATEDIFF(NOW(), MAX(orders.created_at)) as recency')
            )
            ->groupBy('user_id')
            ->get();

        $segments = [
            'champions' => 0,
            'loyal' => 0,
            'at_risk' => 0,
            'lost' => 0
        ];

        foreach ($stats as $s) {
            if ($s->recency <= 30 && $s->frequency >= 5) $segments['champions']++;
            elseif ($s->frequency >= 3) $segments['loyal']++;
            elseif ($s->recency > 90) $segments['lost']++;
            else $segments['at_risk']++;
        }

        return $segments;
    }

    private function getAcquisitionSources(): array
    {
        // Since we don't have a source column, let's proxy with payment method or something available
        // In a real app, this would come from an attribution table or UTM tags
        return DB::table('orders')
            ->select('payment_method as source', DB::raw('COUNT(*) as count'))
            ->groupBy('payment_method')
            ->get()
            ->map(function ($row) {
                return [
                    'source' => ucfirst($row->source),
                    'count' => $row->count,
                    'percentage' => 0 // Calculated later if needed
                ];
            })->toArray();
    }

    public function getInventoryTurnover(): float
    {
        $sold = DB::table('order_items')->sum('quantity');
        $stock = DB::table('product_variants')->sum('stock_quantity');
        
        if ($stock == 0) return 0.0;
        return round($sold / ($sold + $stock), 2);
    }

    public function getVariantPerformance(): array
    {
        return DB::table('order_items')
            ->select(
                'variant_id',
                DB::raw('SUM(quantity) as total_sold'),
                DB::raw('SUM(subtotal) as revenue')
            )
            ->groupBy('variant_id')
            ->orderByDesc('total_sold')
            ->take(10)
            ->get()
            ->map(function ($item) {
                $variant = \App\Models\ProductVariant::with('product')->find($item->variant_id);
                $cost = $variant?->cost_price ?? 0;
                $profit = $item->revenue - ($cost * $item->total_sold);
                
                return [
                    'sku' => $variant->sku ?? 'Unknown',
                    'product_name' => $variant->product->name ?? 'Unknown',
                    'sold' => (int)$item->total_sold,
                    'revenue' => (int)$item->revenue,
                    'profit' => (int)$profit,
                ];
            })->toArray();
    }

    public function getAttributeAnalysis(): array
    {
        $items = \App\Models\OrderItem::with('variant:id,attributes')->get();
        $attributeCounts = [];

        foreach ($items as $item) {
            if (!$item->variant || empty($item->variant->attributes)) continue;
            
            foreach ($item->variant->attributes as $key => $value) {
                $key = ucfirst($key);
                if (!isset($attributeCounts[$key])) {
                    $attributeCounts[$key] = [];
                }
                if (!isset($attributeCounts[$key][$value])) {
                    $attributeCounts[$key][$value] = 0;
                }
                $attributeCounts[$key][$value] += $item->quantity;
            }
        }

        return $attributeCounts;
    }
}
