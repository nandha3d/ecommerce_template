<?php

namespace App\Services;

use App\Models\FraudCheck;
use App\Models\Order;
use App\Models\PaymentAttempt;
use App\Models\Refund;
use Illuminate\Support\Facades\DB;

/**
 * Payment Analytics Service
 * 
 * Provides comprehensive payment analytics including:
 * - Success/failure rates
 * - Fraud detection metrics
 * - Revenue tracking
 * - Refund analytics
 */
class PaymentAnalyticsService
{
    /**
     * Get comprehensive payment dashboard data
     */
    public function getDashboard(\DateTime $from = null, \DateTime $to = null): array
    {
        $from = $from ?? now()->startOfMonth();
        $to = $to ?? now();

        return [
            'summary' => $this->getSummary($from, $to),
            'success_rate' => $this->getSuccessRate($from, $to),
            'fraud_metrics' => $this->getFraudMetrics($from, $to),
            'refund_metrics' => $this->getRefundMetrics($from, $to),
            'daily_breakdown' => $this->getDailyBreakdown($from, $to),
            'payment_methods' => $this->getPaymentMethodBreakdown($from, $to),
            'top_failure_reasons' => $this->getTopFailureReasons($from, $to),
        ];
    }

    /**
     * Get summary metrics
     */
    public function getSummary(\DateTime $from, \DateTime $to): array
    {
        $orders = Order::whereBetween('created_at', [$from, $to]);
        $paidOrders = Order::whereBetween('paid_at', [$from, $to])
            ->where('payment_status', Order::PAYMENT_PAID);

        return [
            'total_orders' => (clone $orders)->count(),
            'successful_payments' => (clone $paidOrders)->count(),
            'total_revenue' => (clone $paidOrders)->sum('total'),
            'average_order_value' => (clone $paidOrders)->avg('total') ?? 0,
            'pending_payments' => (clone $orders)->where('payment_status', Order::PAYMENT_PENDING)->count(),
            'failed_payments' => (clone $orders)->where('payment_status', Order::PAYMENT_FAILED)->count(),
        ];
    }

    /**
     * Get payment success rate
     */
    public function getSuccessRate(\DateTime $from, \DateTime $to): array
    {
        $total = Order::whereBetween('created_at', [$from, $to])
            ->whereIn('payment_status', [
                Order::PAYMENT_PAID,
                Order::PAYMENT_FAILED,
                Order::PAYMENT_REFUNDED,
                Order::PAYMENT_PARTIALLY_REFUNDED,
            ])
            ->count();

        $successful = Order::whereBetween('created_at', [$from, $to])
            ->whereIn('payment_status', [
                Order::PAYMENT_PAID,
                Order::PAYMENT_REFUNDED,
                Order::PAYMENT_PARTIALLY_REFUNDED,
            ])
            ->count();

        $rate = $total > 0 ? round(($successful / $total) * 100, 2) : 0;

        // Get trend (compare to previous period)
        $periodDays = $from->diff($to)->days;
        $previousFrom = (clone $from)->subDays($periodDays);
        $previousTo = (clone $from)->subDay();

        $previousTotal = Order::whereBetween('created_at', [$previousFrom, $previousTo])
            ->whereIn('payment_status', [
                Order::PAYMENT_PAID,
                Order::PAYMENT_FAILED,
                Order::PAYMENT_REFUNDED,
                Order::PAYMENT_PARTIALLY_REFUNDED,
            ])
            ->count();

        $previousSuccessful = Order::whereBetween('created_at', [$previousFrom, $previousTo])
            ->whereIn('payment_status', [
                Order::PAYMENT_PAID,
                Order::PAYMENT_REFUNDED,
                Order::PAYMENT_PARTIALLY_REFUNDED,
            ])
            ->count();

        $previousRate = $previousTotal > 0 ? round(($previousSuccessful / $previousTotal) * 100, 2) : 0;
        $trend = $rate - $previousRate;

        return [
            'current_rate' => $rate,
            'previous_rate' => $previousRate,
            'trend' => $trend,
            'total_attempts' => $total,
            'successful' => $successful,
            'failed' => $total - $successful,
        ];
    }

    /**
     * Get fraud detection metrics
     */
    public function getFraudMetrics(\DateTime $from, \DateTime $to): array
    {
        $checks = FraudCheck::whereBetween('created_at', [$from, $to]);

        $total = (clone $checks)->count();
        $blocked = (clone $checks)->where('decision', 'block')->count();
        $review = (clone $checks)->where('decision', 'review')->count();
        $allowed = (clone $checks)->where('decision', 'allow')->count();

        $blockedAmount = (clone $checks)->where('decision', 'block')->sum('amount');
        $averageScore = (clone $checks)->avg('fraud_score') ?? 0;

        // Top risk factors
        $riskFactors = FraudCheck::whereBetween('created_at', [$from, $to])
            ->whereNotNull('risk_factors')
            ->get()
            ->pluck('risk_factors')
            ->flatten()
            ->countBy('factor')
            ->sortDesc()
            ->take(5)
            ->toArray();

        return [
            'total_checks' => $total,
            'blocked' => $blocked,
            'review' => $review,
            'allowed' => $allowed,
            'block_rate' => $total > 0 ? round(($blocked / $total) * 100, 2) : 0,
            'blocked_amount' => $blockedAmount,
            'average_score' => round($averageScore, 1),
            'top_risk_factors' => $riskFactors,
        ];
    }

    /**
     * Get refund metrics
     */
    public function getRefundMetrics(\DateTime $from, \DateTime $to): array
    {
        $refunds = Refund::whereBetween('created_at', [$from, $to]);

        $totalRevenue = Order::whereBetween('paid_at', [$from, $to])
            ->whereIn('payment_status', [
                Order::PAYMENT_PAID,
                Order::PAYMENT_REFUNDED,
                Order::PAYMENT_PARTIALLY_REFUNDED,
            ])
            ->sum('total');

        $totalRefunded = (clone $refunds)->where('status', Refund::STATUS_PROCESSED)->sum('amount');

        return [
            'total_refunds' => (clone $refunds)->count(),
            'total_amount' => $totalRefunded,
            'refund_rate' => $totalRevenue > 0 ? round(($totalRefunded / $totalRevenue) * 100, 2) : 0,
            'pending_refunds' => (clone $refunds)->where('status', Refund::STATUS_PENDING)->count(),
            'by_status' => (clone $refunds)
                ->selectRaw('status, COUNT(*) as count, SUM(amount) as total')
                ->groupBy('status')
                ->get()
                ->keyBy('status')
                ->toArray(),
        ];
    }

    /**
     * Get daily breakdown
     */
    public function getDailyBreakdown(\DateTime $from, \DateTime $to): array
    {
        return Order::whereBetween('created_at', [$from, $to])
            ->selectRaw('DATE(created_at) as date')
            ->selectRaw('COUNT(*) as total_orders')
            ->selectRaw('SUM(CASE WHEN payment_status = ? THEN 1 ELSE 0 END) as successful', [Order::PAYMENT_PAID])
            ->selectRaw('SUM(CASE WHEN payment_status = ? THEN 1 ELSE 0 END) as failed', [Order::PAYMENT_FAILED])
            ->selectRaw('SUM(CASE WHEN payment_status = ? THEN total ELSE 0 END) as revenue', [Order::PAYMENT_PAID])
            ->groupBy('date')
            ->orderBy('date')
            ->get()
            ->toArray();
    }

    /**
     * Get payment method breakdown
     */
    public function getPaymentMethodBreakdown(\DateTime $from, \DateTime $to): array
    {
        // Since we mainly use Razorpay, we can track by payment capture method if available
        // For now, return aggregate data
        return Order::whereBetween('created_at', [$from, $to])
            ->selectRaw('payment_method, COUNT(*) as count, SUM(total) as total_amount')
            ->groupBy('payment_method')
            ->get()
            ->toArray();
    }

    /**
     * Get top failure reasons
     */
    public function getTopFailureReasons(\DateTime $from, \DateTime $to): array
    {
        return PaymentAttempt::whereBetween('created_at', [$from, $to])
            ->where('status', 'failed')
            ->whereNotNull('error_code')
            ->selectRaw('error_code, error_description, COUNT(*) as count')
            ->groupBy('error_code', 'error_description')
            ->orderByDesc('count')
            ->limit(10)
            ->get()
            ->toArray();
    }

    /**
     * Get real-time metrics (last 24 hours, cached)
     */
    public function getRealTimeMetrics(): array
    {
        return cache()->remember('payment_realtime_metrics', 300, function () {
            $last24h = now()->subHours(24);

            return [
                'orders_24h' => Order::where('created_at', '>=', $last24h)->count(),
                'revenue_24h' => Order::where('paid_at', '>=', $last24h)
                    ->where('payment_status', Order::PAYMENT_PAID)
                    ->sum('total'),
                'success_rate_24h' => $this->getSuccessRate($last24h, now())['current_rate'],
                'fraud_blocks_24h' => FraudCheck::where('created_at', '>=', $last24h)
                    ->where('decision', 'block')
                    ->count(),
                'pending_orders' => Order::where('payment_status', Order::PAYMENT_PENDING)
                    ->where('created_at', '>=', now()->subHours(2))
                    ->count(),
            ];
        });
    }
}
