<?php

namespace App\Http\Controllers;

use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;

class ProductController extends Controller
{
    /**
     * Allowed columns for sorting (whitelist to prevent SQL injection)
     */
    private const ALLOWED_SORT_COLUMNS = ['name', 'price', 'created_at', 'stock'];
    private const ALLOWED_SORT_DIRECTIONS = ['asc', 'desc'];

    /**
     * Display a listing of products.
     */
    public function index(Request $request): JsonResponse
    {
        $cacheKey = 'products_' . md5($request->fullUrl());

        $products = Cache::remember($cacheKey, 3600, function () use ($request) {
            $query = Product::query()->active();

            // Filter by category
            if ($request->has('category')) {
                $query->where('category', $request->category);
            }

            // Search
            if ($request->has('search')) {
                $search = $request->search;
                $query->where(function ($q) use ($search) {
                    $q->where('name', 'like', "%{$search}%")
                        ->orWhere('description', 'like', "%{$search}%");
                });
            }

            // Sort with whitelisted columns only (prevents SQL injection)
            $sortBy = $request->get('sort_by', 'created_at');
            $sortOrder = $request->get('sort_order', 'desc');

            // Validate sort column - default to created_at if invalid
            if (!in_array($sortBy, self::ALLOWED_SORT_COLUMNS, true)) {
                $sortBy = 'created_at';
            }

            // Validate sort direction - default to desc if invalid
            if (!in_array(strtolower($sortOrder), self::ALLOWED_SORT_DIRECTIONS, true)) {
                $sortOrder = 'desc';
            }

            $query->orderBy($sortBy, $sortOrder);

            // Include stock status
            if ($request->boolean('in_stock_only')) {
                $query->inStock();
            }

            return $query->get();
        });

        return response()->json([
            'success' => true,
            'data' => [
                'products' => $products,
            ],
        ]);
    }

    /**
     * Display the specified product.
     */
    public function show(string $id): JsonResponse
    {
        $product = Cache::remember("product_{$id}", 3600, function () use ($id) {
            // Fix: Group the OR condition before applying active() scope
            // This prevents exposing inactive products
            return Product::where(function ($query) use ($id) {
                $query->where('id', $id)
                    ->orWhere('slug', $id);
            })
                ->active()
                ->first();
        });

        if (!$product) {
            return response()->json([
                'success' => false,
                'message' => 'Product not found',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => [
                'product' => $product,
            ],
        ]);
    }
}
