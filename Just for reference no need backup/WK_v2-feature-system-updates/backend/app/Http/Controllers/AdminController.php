<?php

namespace App\Http\Controllers;

use App\Models\Cart;
use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use App\Http\Requests\ProductRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Str;

class AdminController extends Controller
{
    /**
     * Get dashboard statistics.
     */
    public function dashboard(): JsonResponse
    {
        $stats = Cache::remember('admin_dashboard_stats', 300, function () {
            $today = now()->startOfDay();
            $thisMonth = now()->startOfMonth();

            return [
                'orders' => [
                    'total' => Order::count(),
                    'today' => Order::where('created_at', '>=', $today)->count(),
                    'this_month' => Order::where('created_at', '>=', $thisMonth)->count(),
                    'pending' => Order::byStatus(Order::STATUS_PENDING)->count(),
                    'processing' => Order::byStatus(Order::STATUS_PROCESSING)->count(),
                ],
                'revenue' => [
                    'total' => Order::where('payment_status', Order::PAYMENT_PAID)->sum('total'),
                    'today' => Order::where('payment_status', Order::PAYMENT_PAID)
                        ->where('created_at', '>=', $today)->sum('total'),
                    'this_month' => Order::where('payment_status', Order::PAYMENT_PAID)
                        ->where('created_at', '>=', $thisMonth)->sum('total'),
                ],
                'products' => [
                    'total' => Product::count(),
                    'active' => Product::active()->count(),
                    'out_of_stock' => Product::where('stock', 0)->count(),
                ],
                'users' => [
                    'total' => User::count(),
                    'today' => User::where('created_at', '>=', $today)->count(),
                ],
                'carts' => [
                    'abandoned' => Cart::where('updated_at', '<', now()->subHours(24))
                        ->whereHas('items')->count(),
                ],
            ];
        });

        return response()->json([
            'success' => true,
            'data' => $stats,
        ]);
    }

    /**
     * Get all products with filters.
     */
    public function products(Request $request): JsonResponse
    {
        $query = Product::query();

        // Search by name or SKU
        if ($request->has('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('sku', 'like', "%{$search}%");
            });
        }

        // Filter by category
        if ($request->has('category')) {
            $query->where('category', $request->category);
        }

        // Filter by active status
        if ($request->has('is_active')) {
            $query->where('is_active', $request->boolean('is_active'));
        }

        $products = $query->orderBy('created_at', 'desc')
            ->paginate($request->get('per_page', 20));

        return response()->json([
            'success' => true,
            'data' => [
                'products' => $products->items(),
                'pagination' => [
                    'current_page' => $products->currentPage(),
                    'last_page' => $products->lastPage(),
                    'per_page' => $products->perPage(),
                    'total' => $products->total(),
                ],
            ],
        ]);
    }

    /**
     * Get single product details.
     */
    public function showProduct(Product $product): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => [
                'product' => $product,
            ],
        ]);
    }

    /**
     * Get all orders with filters.
     */
    public function orders(Request $request): JsonResponse
    {
        $query = Order::with(['user', 'items.product']);

        // Filter by status
        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        // Filter by payment status
        if ($request->has('payment_status')) {
            $query->where('payment_status', $request->payment_status);
        }

        // Filter by date range
        if ($request->has('from_date')) {
            $query->where('created_at', '>=', $request->from_date);
        }
        if ($request->has('to_date')) {
            $query->where('created_at', '<=', $request->to_date);
        }

        // Search by order ID or customer email
        if ($request->has('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('order_id', 'like', "%{$search}%")
                    ->orWhere('shipping_email', 'like', "%{$search}%")
                    ->orWhere('shipping_name', 'like', "%{$search}%");
            });
        }

        $orders = $query->orderBy('created_at', 'desc')
            ->paginate($request->get('per_page', 20));

        return response()->json([
            'success' => true,
            'data' => [
                'orders' => $orders->items(),
                'pagination' => [
                    'current_page' => $orders->currentPage(),
                    'last_page' => $orders->lastPage(),
                    'per_page' => $orders->perPage(),
                    'total' => $orders->total(),
                ],
            ],
        ]);
    }

    /**
     * Get single order details.
     */
    public function showOrder(Order $order): JsonResponse
    {
        $order->load(['user', 'items.product']);

        return response()->json([
            'success' => true,
            'data' => [
                'order' => $order,
            ],
        ]);
    }

    /**
     * Update order status.
     */
    public function updateOrderStatus(Request $request, Order $order): JsonResponse
    {
        $request->validate([
            'status' => 'required|in:pending,confirmed,processing,packed,shipped,delivered,cancelled,refunded',
            'notes' => 'nullable|string|max:500',
        ]);

        $updates = ['status' => $request->status];

        // Set timestamps based on status
        if ($request->status === Order::STATUS_SHIPPED && !$order->shipped_at) {
            $updates['shipped_at'] = now();
        }
        if ($request->status === Order::STATUS_DELIVERED && !$order->delivered_at) {
            $updates['delivered_at'] = now();
        }

        if ($request->notes) {
            $updates['notes'] = ($order->notes ? $order->notes . "\n" : '') .
                "[" . now()->format('Y-m-d H:i') . "] " . $request->notes;
        }

        $order->update($updates);

        // Clear dashboard cache
        Cache::forget('admin_dashboard_stats');

        return response()->json([
            'success' => true,
            'message' => 'Order status updated',
            'data' => [
                'order' => $order->fresh(['items.product']),
            ],
        ]);
    }

    /**
     * Store a new product.
     */
    public function storeProduct(ProductRequest $request): JsonResponse
    {
        $data = $request->validated();
        $data['slug'] = Str::slug($data['name']);

        // Handle image upload if present
        if ($request->hasFile('image')) {
            $data['image'] = $request->file('image')->store('products', 'public');
        }

        $product = Product::create($data);

        // Clear products cache
        Cache::flush();

        return response()->json([
            'success' => true,
            'message' => 'Product created successfully',
            'data' => [
                'product' => $product,
            ],
        ], 201);
    }

    /**
     * Update a product.
     */
    public function updateProduct(ProductRequest $request, Product $product): JsonResponse
    {
        $data = $request->validated();

        if (isset($data['name']) && $data['name'] !== $product->name) {
            $data['slug'] = Str::slug($data['name']);
        }

        // Handle image upload if present
        if ($request->hasFile('image')) {
            $data['image'] = $request->file('image')->store('products', 'public');
        }

        $product->update($data);

        // Clear products cache
        Cache::flush();

        return response()->json([
            'success' => true,
            'message' => 'Product updated successfully',
            'data' => [
                'product' => $product->fresh(),
            ],
        ]);
    }

    /**
     * Delete a product (soft delete).
     */
    public function deleteProduct(Product $product): JsonResponse
    {
        $product->delete();

        // Clear products cache
        Cache::flush();

        return response()->json([
            'success' => true,
            'message' => 'Product deleted successfully',
        ]);
    }

    /**
     * Toggle product active status.
     */
    public function toggleProductStatus(Product $product): JsonResponse
    {
        $product->update([
            'is_active' => !$product->is_active,
        ]);

        Cache::flush();

        return response()->json([
            'success' => true,
            'message' => 'Product status toggled successfully',
            'data' => [
                'product' => $product->fresh(),
            ],
        ]);
    }

    /**
     * Update product stock.
     */
    public function updateProductStock(Request $request, Product $product): JsonResponse
    {
        $request->validate([
            'stock' => 'required|integer|min:0',
        ]);

        $product->update([
            'stock' => $request->stock,
        ]);

        Cache::flush();

        return response()->json([
            'success' => true,
            'message' => 'Product stock updated successfully',
            'data' => [
                'product' => $product->fresh(),
            ],
        ]);
    }

    /**
     * Get trashed/deleted products.
     */
    public function trashedProducts(Request $request): JsonResponse
    {
        $query = Product::onlyTrashed();

        if ($request->has('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('sku', 'like', "%{$search}%");
            });
        }

        $products = $query->orderBy('deleted_at', 'desc')
            ->paginate($request->get('per_page', 20));

        return response()->json([
            'success' => true,
            'data' => [
                'products' => $products->items(),
                'pagination' => [
                    'current_page' => $products->currentPage(),
                    'last_page' => $products->lastPage(),
                    'per_page' => $products->perPage(),
                    'total' => $products->total(),
                ],
            ],
        ]);
    }

    /**
     * Restore a deleted product.
     */
    public function restoreProduct(int $id): JsonResponse
    {
        $product = Product::onlyTrashed()->findOrFail($id);
        $product->restore();

        // Clear products cache
        Cache::flush();

        return response()->json([
            'success' => true,
            'message' => 'Product restored successfully',
            'data' => [
                'product' => $product,
            ],
        ]);
    }

    /**
     * Permanently delete a product.
     */
    public function forceDeleteProduct(int $id): JsonResponse
    {
        $product = Product::onlyTrashed()->findOrFail($id);
        $product->forceDelete();

        // Clear products cache
        Cache::flush();

        return response()->json([
            'success' => true,
            'message' => 'Product permanently deleted',
        ]);
    }

    /**
     * Get abandoned carts.
     */
    public function abandonedCarts(Request $request): JsonResponse
    {
        $carts = Cart::with(['user', 'items.product'])
            ->where('updated_at', '<', now()->subHours(24))
            ->whereHas('items')
            ->orderBy('updated_at', 'desc')
            ->paginate($request->get('per_page', 20));

        return response()->json([
            'success' => true,
            'data' => [
                'carts' => $carts->items(),
                'pagination' => [
                    'current_page' => $carts->currentPage(),
                    'last_page' => $carts->lastPage(),
                    'per_page' => $carts->perPage(),
                    'total' => $carts->total(),
                ],
            ],
        ]);
    }

    /**
     * Get all users.
     */
    public function users(Request $request): JsonResponse
    {
        $query = User::withCount('orders');

        if ($request->has('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%");
            });
        }

        $users = $query->orderBy('created_at', 'desc')
            ->paginate($request->get('per_page', 20));

        return response()->json([
            'success' => true,
            'data' => [
                'users' => $users->items(),
                'pagination' => [
                    'current_page' => $users->currentPage(),
                    'last_page' => $users->lastPage(),
                    'per_page' => $users->perPage(),
                    'total' => $users->total(),
                ],
            ],
        ]);
    }
}
