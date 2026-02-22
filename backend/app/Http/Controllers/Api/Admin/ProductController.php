<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Product; // Assuming Product model exists
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

use App\Traits\StandardizesApiResponse;

class ProductController extends Controller
{
    use StandardizesApiResponse;

    /**
     * Display a listing of products.
     */
    public function index(Request $request): JsonResponse
    {
        $query = Product::with(['variants']); // Assuming variants relation

        if ($request->has('search')) {
            $search = $request->search;
            $query->where('name', 'like', "%{$search}%")
                  ->orWhere('description', 'like', "%{$search}%");
        }

        if ($request->has('low_stock')) {
            // Filter products where any variant has stock <= threshold (e.g., 5)
            // Or if simple product, check its stock
            $query->whereHas('variants', function ($q) {
                $q->where('stock', '<=', 5); 
            })->orWhere(function ($q) {
                $q->doesntHave('variants')->where('stock', '<=', 5);
            });
        }

        $products = $query->latest()->paginate($request->per_page ?? 15);

        return $this->paginatedSuccess($products, 'Products retrieved successfully');
    }

    /**
     * Display the specified product.
     */
    public function show($id): JsonResponse
    {
        $product = Product::with(['variants', 'images', 'attributes'])->find($id);

        if (!$product) {
            return $this->notFound('Product not found');
        }

        return $this->resourceSuccess($product, 'Product retrieved successfully');
    }

    /**
     * Update the specified product.
     */
    public function update(Request $request, $id): JsonResponse
    {
        $product = Product::find($id);

        if (!$product) {
            return $this->notFound('Product not found');
        }

        // Simplified update for stock/price/status
        $validated = $request->validate([
            'name' => 'sometimes|string|max:255',
            'price' => 'sometimes|numeric|min:0',
            'stock' => 'sometimes|integer|min:0',
            'is_active' => 'boolean'
        ]);

        $product->update($validated);

        return $this->success($product, 'Product updated successfully');
    }
    
    // Additional methods (store, destroy) can be added as needed
}
