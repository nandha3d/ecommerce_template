<?php

namespace App\Repositories;

use App\Models\Order;
use App\Models\User;
use Illuminate\Pagination\LengthAwarePaginator;

class OrderRepository implements OrderRepositoryInterface
{
    public function create(array $data): Order
    {
        return Order::create($data);
    }

    public function findById(int $id): ?Order
    {
        return Order::find($id);
    }

    public function findByOrderNumber(string $orderNumber): ?Order
    {
        return Order::where('order_number', $orderNumber)->first();
    }

    public function findByUser(User $user, int $perPage = 10): LengthAwarePaginator
    {
        return Order::where('user_id', $user->id)
                    ->orderBy('created_at', 'desc')
                    ->paginate($perPage);
    }

    public function findByIdempotencyKey(string $key): ?Order
    {
        return Order::where('idempotency_key', $key)->first();
    }

    public function update(Order $order, array $data): bool
    {
        return $order->update($data);
    }

    public function delete(Order $order): bool
    {
        return $order->delete();
    }

    public function getAllWithFilters(array $filters, int $perPage = 20): LengthAwarePaginator
    {
        $query = Order::with(['user', 'billingAddress', 'shippingAddress']);

        if (isset($filters['search'])) {
            $search = $filters['search'];
            $query->where('order_number', 'like', "%{$search}%");
        }

        if (isset($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        if (isset($filters['payment_status'])) {
            $query->where('payment_status', $filters['payment_status']);
        }

        if (isset($filters['user_id'])) {
            $query->where('user_id', $filters['user_id']);
        }

        if (isset($filters['date_from'])) {
            $query->whereDate('created_at', '>=', $filters['date_from']);
        }
        
        if (isset($filters['date_to'])) {
            $query->whereDate('created_at', '<=', $filters['date_to']);
        }

        return $query->latest()->paginate($perPage);
    }

    public function getAdminStats(): array
    {
        $totalOrders = Order::count();
        $totalRevenue = Order::where('status', '!=', \App\Enums\OrderState::CANCELLED)
                             ->where('status', '!=', \App\Enums\OrderState::FAILED)
                             ->sum('total');

        $pendingCount = Order::where('status', \App\Enums\OrderState::PENDING)->count();
        $completedCount = Order::where('status', \App\Enums\OrderState::COMPLETED)->count();
        $shippedCount = Order::where('status', \App\Enums\OrderState::SHIPPED)->count();

        return [
            'total_orders' => $totalOrders,
            'total_revenue' => $totalRevenue / 100, // Convert cents to whole
            'pending_orders' => $pendingCount,
            'completed_orders' => $completedCount,
            'shipped_orders' => $shippedCount,
        ];
    }
}
