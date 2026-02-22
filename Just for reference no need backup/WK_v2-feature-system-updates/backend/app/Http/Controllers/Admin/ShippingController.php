<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Warehouse;
use App\Models\Shipment;
use App\Models\Order;
use App\Services\ShippingService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class ShippingController extends Controller
{
    protected ShippingService $shippingService;

    public function __construct(ShippingService $shippingService)
    {
        $this->shippingService = $shippingService;
    }

    // ========================================================================
    // WAREHOUSE MANAGEMENT
    // ========================================================================

    /**
     * Get all warehouses
     * GET /api/admin/shipping/warehouses
     */
    public function warehouses(Request $request): JsonResponse
    {
        $query = Warehouse::query();

        if ($request->has('active')) {
            $query->where('is_active', $request->boolean('active'));
        }

        $warehouses = $query->orderBy('is_primary', 'desc')
            ->orderBy('name')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $warehouses,
        ]);
    }

    /**
     * Create a warehouse
     * POST /api/admin/shipping/warehouses
     */
    public function storeWarehouse(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'code' => 'required|string|max:50|unique:warehouses,code',
            'address' => 'required|string',
            'city' => 'required|string|max:100',
            'state' => 'required|string|max:100',
            'pincode' => 'required|string|size:6',
            'phone' => 'required|string|max:15',
            'contact_person' => 'nullable|string|max:255',
            'email' => 'nullable|email|max:255',
            'is_primary' => 'nullable|boolean',
            'is_active' => 'nullable|boolean',
        ]);

        // If setting as primary, unset other primaries
        if ($validated['is_primary'] ?? false) {
            Warehouse::where('is_primary', true)->update(['is_primary' => false]);
        }

        $warehouse = Warehouse::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Warehouse created successfully',
            'data' => $warehouse,
        ], 201);
    }

    /**
     * Update a warehouse
     * PUT /api/admin/shipping/warehouses/{warehouse}
     */
    public function updateWarehouse(Request $request, Warehouse $warehouse): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'sometimes|string|max:255',
            'code' => 'sometimes|string|max:50|unique:warehouses,code,' . $warehouse->id,
            'address' => 'sometimes|string',
            'city' => 'sometimes|string|max:100',
            'state' => 'sometimes|string|max:100',
            'pincode' => 'sometimes|string|size:6',
            'phone' => 'sometimes|string|max:15',
            'contact_person' => 'nullable|string|max:255',
            'email' => 'nullable|email|max:255',
            'is_primary' => 'nullable|boolean',
            'is_active' => 'nullable|boolean',
        ]);

        // If setting as primary, unset other primaries
        if ($validated['is_primary'] ?? false) {
            Warehouse::where('is_primary', true)
                ->where('id', '!=', $warehouse->id)
                ->update(['is_primary' => false]);
        }

        $warehouse->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Warehouse updated successfully',
            'data' => $warehouse->fresh(),
        ]);
    }

    /**
     * Delete a warehouse
     * DELETE /api/admin/shipping/warehouses/{warehouse}
     */
    public function deleteWarehouse(Warehouse $warehouse): JsonResponse
    {
        // Check if warehouse has pending shipments
        if ($warehouse->shipments()->whereNotIn('status', ['delivered', 'cancelled', 'returned'])->exists()) {
            return response()->json([
                'success' => false,
                'message' => 'Cannot delete warehouse with pending shipments',
            ], 422);
        }

        $warehouse->delete();

        return response()->json([
            'success' => true,
            'message' => 'Warehouse deleted successfully',
        ]);
    }

    // ========================================================================
    // SHIPPING RATES & SERVICEABILITY
    // ========================================================================

    /**
     * Calculate shipping rates for an order
     * POST /api/admin/shipping/rates
     */
    public function calculateRates(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'order_id' => 'required|exists:orders,id',
        ]);

        $order = Order::with('items.product')->findOrFail($validated['order_id']);

        try {
            $rates = $this->shippingService->calculateRates($order);

            return response()->json([
                'success' => true,
                'data' => $rates,
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to calculate shipping rates: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Check serviceability for a pincode
     * GET /api/admin/shipping/serviceability
     */
    public function checkServiceability(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'pincode' => 'required|string|size:6',
            'carrier' => 'nullable|string|in:delhivery,shiprocket',
        ]);

        try {
            $result = $this->shippingService->checkServiceability(
                $validated['pincode'],
                $validated['carrier'] ?? null
            );

            return response()->json([
                'success' => true,
                'data' => $result,
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Serviceability check failed: ' . $e->getMessage(),
            ], 500);
        }
    }

    // ========================================================================
    // SHIPMENT MANAGEMENT
    // ========================================================================

    /**
     * Create a shipment for an order
     * POST /api/admin/shipping/shipments
     */
    public function createShipment(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'order_id' => 'required|exists:orders,id',
            'carrier' => 'required|string|in:delhivery,shiprocket',
            'service_type' => 'nullable|string',
            'warehouse_id' => 'nullable|exists:warehouses,id',
        ]);

        $order = Order::with(['items.product', 'user'])->findOrFail($validated['order_id']);

        // Check order status
        if (!in_array($order->status, ['confirmed', 'processing', 'ready_to_ship'])) {
            return response()->json([
                'success' => false,
                'message' => 'Order is not ready for shipment',
            ], 422);
        }

        try {
            $shipment = $this->shippingService->createShipment(
                $order,
                $validated['carrier'],
                $validated['service_type'] ?? 'standard',
                $validated['warehouse_id'] ?? null
            );

            return response()->json([
                'success' => true,
                'message' => 'Shipment created successfully',
                'data' => $shipment,
            ], 201);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to create shipment: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Track a shipment
     * GET /api/admin/shipping/shipments/{shipment}/track
     */
    public function trackShipment(Shipment $shipment): JsonResponse
    {
        try {
            $tracking = $this->shippingService->trackShipment($shipment);

            return response()->json([
                'success' => true,
                'data' => $tracking,
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to track shipment: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Cancel a shipment
     * POST /api/admin/shipping/shipments/{shipment}/cancel
     */
    public function cancelShipment(Request $request, Shipment $shipment): JsonResponse
    {
        $validated = $request->validate([
            'reason' => 'nullable|string|max:500',
        ]);

        // Check if cancellable
        if (in_array($shipment->status, ['delivered', 'cancelled', 'returned'])) {
            return response()->json([
                'success' => false,
                'message' => 'Shipment cannot be cancelled in current status',
            ], 422);
        }

        try {
            $result = $this->shippingService->cancelShipment(
                $shipment,
                $validated['reason'] ?? null
            );

            if ($result) {
                return response()->json([
                    'success' => true,
                    'message' => 'Shipment cancelled successfully',
                ]);
            }

            return response()->json([
                'success' => false,
                'message' => 'Failed to cancel shipment with carrier',
            ], 500);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to cancel shipment: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Get shipping label for a shipment
     * GET /api/admin/shipping/shipments/{shipment}/label
     */
    public function getLabel(Shipment $shipment): JsonResponse
    {
        try {
            $label = $this->shippingService->getShippingLabel($shipment);

            return response()->json([
                'success' => true,
                'data' => [
                    'label_url' => $label['url'] ?? null,
                    'label_content' => $label['content'] ?? null,
                    'format' => $label['format'] ?? 'pdf',
                ],
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to get shipping label: ' . $e->getMessage(),
            ], 500);
        }
    }
}
