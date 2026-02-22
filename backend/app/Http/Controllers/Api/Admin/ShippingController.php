<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Shipment;
use App\Models\Warehouse;
use App\Services\ShippingService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ShippingController extends Controller
{
    protected ShippingService $shippingService;

    public function __construct(ShippingService $shippingService)
    {
        $this->shippingService = $shippingService;
    }

    public function warehouses(Request $request): JsonResponse
    {
        $warehouses = Warehouse::paginate($request->get('limit', 15));
        return response()->json($warehouses);
    }

    public function storeWarehouse(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string',
            'code' => 'required|string|unique:warehouses,code',
            'address' => 'required|string',
            'city' => 'required|string',
            'state' => 'required|string',
            'pincode' => 'required|string|min:6|max:10',
            'phone' => 'nullable|string',
            'email' => 'nullable|email',
            'contact_person' => 'nullable|string',
            'is_primary' => 'boolean',
            'is_active' => 'boolean',
            'serviceable_pincodes' => 'nullable|array',
        ]);

        $warehouse = Warehouse::create($validated);
        return response()->json($warehouse, 201);
    }

    public function updateWarehouse(Request $request, Warehouse $warehouse): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'sometimes|required|string',
            'code' => 'sometimes|required|string|unique:warehouses,code,' . $warehouse->id,
            'address' => 'sometimes|required|string',
            'city' => 'sometimes|required|string',
            'state' => 'sometimes|required|string',
            'pincode' => 'sometimes|required|string|min:6|max:10',
            'phone' => 'nullable|string',
            'email' => 'nullable|email',
            'contact_person' => 'nullable|string',
            'is_primary' => 'boolean',
            'is_active' => 'boolean',
            'serviceable_pincodes' => 'nullable|array',
        ]);

        $warehouse->update($validated);
        return response()->json($warehouse);
    }

    public function deleteWarehouse(Warehouse $warehouse): JsonResponse
    {
        $warehouse->delete();
        return response()->json(['message' => 'Warehouse deleted successfully']);
    }

    public function calculateRates(Request $request): JsonResponse
    {
        $request->validate(['order_id' => 'required|exists:orders,id']);
        $order = Order::with('shippingAddress', 'items.product', 'items.variant')->findOrFail($request->order_id);
        
        $rates = $this->shippingService->calculateShippingRates($order);
        return response()->json($rates);
    }

    public function checkServiceability(Request $request): JsonResponse
    {
        $request->validate([
            'pincode' => 'required|string',
            'carrier_code' => 'required|string'
        ]);

        $carrier = $this->shippingService->getCarrier($request->carrier_code);
        $result = $carrier->checkServiceability($request->pincode);
        
        return response()->json($result);
    }

    public function createShipment(Request $request): JsonResponse
    {
        $request->validate([
            'order_id' => 'required|exists:orders,id',
            'carrier_code' => 'required|string'
        ]);

        $order = Order::with('shippingAddress', 'items.product', 'items.variant')->findOrFail($request->order_id);
        
        try {
            $shipment = $this->shippingService->createShipment($order, $request->carrier_code);
            return response()->json($shipment, 201);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 400);
        }
    }

    public function trackShipment(Shipment $shipment): JsonResponse
    {
        $carrier = $this->shippingService->getCarrier($shipment->courier_code);
        $tracking = $carrier->track($shipment->awb_number);
        
        return response()->json($tracking);
    }

    public function cancelShipment(Shipment $shipment): JsonResponse
    {
        $carrier = $this->shippingService->getCarrier($shipment->courier_code);
        $cancelled = $carrier->cancelShipment($shipment->awb_number);
        
        if ($cancelled) {
            $shipment->update(['status' => Shipment::STATUS_CANCELLED]);
            return response()->json(['message' => 'Shipment cancelled successfully']);
        }

        return response()->json(['error' => 'Failed to cancel shipment with carrier'], 400);
    }

    public function getLabel(Shipment $shipment): JsonResponse
    {
        return response()->json(['label_url' => $shipment->label_url]);
    }
}
