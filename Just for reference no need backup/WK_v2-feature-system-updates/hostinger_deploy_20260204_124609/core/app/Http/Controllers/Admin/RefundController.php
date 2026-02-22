<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Refund;
use App\Services\PaymentService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class RefundController extends Controller
{
    public function __construct(
        protected PaymentService $paymentService
    ) {
    }

    /**
     * List refunds with optional filtering.
     */
    public function index(Request $request): JsonResponse
    {
        $query = Refund::with(['order:id,order_id,shipping_name,shipping_email,total'])
            ->orderBy('created_at', 'desc');

        // Filter by status
        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        // Filter by order
        if ($request->has('order_id')) {
            $query->where('order_id', $request->order_id);
        }

        // Date range filter
        if ($request->has('from_date')) {
            $query->whereDate('created_at', '>=', $request->from_date);
        }
        if ($request->has('to_date')) {
            $query->whereDate('created_at', '<=', $request->to_date);
        }

        $refunds = $query->paginate($request->per_page ?? 20);

        return response()->json([
            'success' => true,
            'data' => $refunds,
        ]);
    }

    /**
     * Get a specific refund.
     */
    public function show(Refund $refund): JsonResponse
    {
        $refund->load(['order']);

        return response()->json([
            'success' => true,
            'data' => $refund,
        ]);
    }

    /**
     * Initiate a refund for an order.
     */
    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'order_id' => 'required|exists:orders,id',
            'amount' => 'required|numeric|min:1',
            'reason' => 'required|string|max:500',
        ]);

        $order = Order::findOrFail($request->order_id);

        // Validate order can be refunded
        if (!$order->razorpay_payment_id) {
            return response()->json([
                'success' => false,
                'message' => 'Order has no payment to refund',
            ], 422);
        }

        if (!in_array($order->payment_status, [
            Order::PAYMENT_PAID,
            Order::PAYMENT_PARTIALLY_REFUNDED,
        ])) {
            return response()->json([
                'success' => false,
                'message' => 'Order payment status does not allow refunds',
            ], 422);
        }

        // Calculate maximum refundable amount
        $maxRefundable = $order->total - ($order->refunded_amount ?? 0);
        if ($request->amount > $maxRefundable) {
            return response()->json([
                'success' => false,
                'message' => "Maximum refundable amount is ₹" . number_format($maxRefundable, 2),
            ], 422);
        }

        try {
            $amountInPaise = (int)($request->amount * 100);
            $initiatedBy = auth()->user()->email ?? 'admin';

            $refundResponse = $this->paymentService->processRefund(
                $order,
                $amountInPaise,
                $request->reason,
                $initiatedBy
            );

            // Reload order to get updated status
            $order->refresh();

            return response()->json([
                'success' => true,
                'message' => 'Refund initiated successfully',
                'data' => [
                    'refund_id' => $refundResponse['id'],
                    'amount' => $request->amount,
                    'status' => $refundResponse['status'],
                    'order_payment_status' => $order->payment_status,
                    'total_refunded' => $order->refunded_amount,
                ],
            ]);
        } catch (\Exception $e) {
            Log::error('Admin refund initiation failed', [
                'order_id' => $order->id,
                'error' => $e->getMessage(),
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Failed to process refund: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Get refund statistics.
     */
    public function stats(Request $request): JsonResponse
    {
        $fromDate = $request->from_date ?? now()->startOfMonth();
        $toDate = $request->to_date ?? now();

        $stats = [
            'total_refunds' => Refund::whereBetween('created_at', [$fromDate, $toDate])->count(),
            'total_amount' => Refund::whereBetween('created_at', [$fromDate, $toDate])
                ->where('status', Refund::STATUS_PROCESSED)
                ->sum('amount'),
            'pending_count' => Refund::where('status', Refund::STATUS_PENDING)->count(),
            'pending_amount' => Refund::where('status', Refund::STATUS_PENDING)->sum('amount'),
            'by_status' => Refund::selectRaw('status, COUNT(*) as count, SUM(amount) as total')
                ->whereBetween('created_at', [$fromDate, $toDate])
                ->groupBy('status')
                ->get(),
        ];

        return response()->json([
            'success' => true,
            'data' => $stats,
        ]);
    }
}
