<?php
declare(strict_types=1);

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Services\OrderService;
use App\Services\SecurityAuditService;
use App\Repositories\OrderRepositoryInterface;
use App\Http\Resources\OrderResource;
use App\Enums\OrderState;
use App\Enums\ApiErrorCode;
use App\Traits\StandardizesApiResponse;
use App\Http\Requests\Admin\UpdateOrderStatusRequest;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class OrderController extends Controller
{
    use StandardizesApiResponse;

    public function __construct(
        private OrderService $orderService,
        private OrderRepositoryInterface $orderRepository,
        private SecurityAuditService $auditService
    ) {}

    /**
     * List all orders (admin view — all users).
     */
    public function index(Request $request): JsonResponse
    {
        $this->authorize('viewAny', Order::class);

        $perPage = min((int) $request->input('per_page', 20), 100);
        $filters = $request->only(['status', 'payment_status', 'search', 'date_from', 'date_to', 'user_id']);

        $orders = $this->orderRepository->getAllWithFilters($filters, $perPage);

        return $this->paginatedSuccess($orders, 'Orders retrieved successfully');
    }

    /**
     * Show a single order (admin view — any user's order).
     */
    public function show(int $id): JsonResponse
    {
        $order = $this->orderRepository->findById($id);

        if (!$order) {
            return $this->notFound('Order not found');
        }

        $this->authorize('view', $order);

        return $this->resourceSuccess(
            new OrderResource($order->load(['items.product', 'user', 'billingAddress', 'shippingAddress', 'coupon'])),
            'Order retrieved successfully'
        );
    }

    /**
     * Update order status via admin (uses OrderStateMachine).
     */
    public function updateStatus(UpdateOrderStatusRequest $request, int $id): JsonResponse
    {
        $this->authorize('update', Order::class);

        $validated = $request->validated();

        $order = $this->orderRepository->findById($id);

        if (!$order) {
            return $this->notFound('Order not found');
        }

        try {
            $stateEnum = OrderState::from($validated['status']);
            $this->orderService->transitionOrderStatus($order, $stateEnum, $validated['reason'] ?? 'Admin update');

            $this->auditService->log('admin_order_status_change', $order, [
                'new_status' => $validated['status'],
                'reason' => $validated['reason'] ?? null,
            ]);

            return $this->success(
                new OrderResource($order->fresh()),
                'Order status updated successfully'
            );
        } catch (\ValueError $e) {
            return $this->error('Invalid order status: ' . $validated['status'], ApiErrorCode::VALIDATION_ERROR->value, 422);
        } catch (\DomainException $e) {
            return $this->error($e->getMessage(), ApiErrorCode::VALIDATION_ERROR->value, 422);
        }
    }

    /**
     * Admin cancel order.
     */
    public function cancel(int $id): JsonResponse
    {
        $order = $this->orderRepository->findById($id);

        if (!$order) {
            return $this->notFound('Order not found');
        }

        $this->authorize('cancel', $order);

        try {
            $cancelled = $this->orderService->cancelOrder($order);

            $this->auditService->log('admin_order_cancel', $order, [
                'order_number' => $order->order_number,
            ]);

            return $this->success(new OrderResource($cancelled), 'Order cancelled successfully');
        } catch (\Exception $e) {
            return $this->error($e->getMessage(), ApiErrorCode::INTERNAL_ERROR->value, 400);
        }
    }

    /**
     * Get order statistics for admin dashboard.
     */
    public function stats(): JsonResponse
    {
        $this->authorize('viewAny', Order::class);

        $stats = $this->orderRepository->getAdminStats();

        return $this->success($stats, 'Order stats retrieved');
    }
}
