<?php
declare(strict_types=1);

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreWarehouseRequest;
use App\Http\Requests\Admin\UpdateWarehouseRequest;
use App\Models\Order;
use App\Models\Shipment;
use App\Models\Warehouse;
use App\Services\ShippingService;
use App\Repositories\WarehouseRepositoryInterface;
use App\Traits\StandardizesApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use App\Services\SecurityAuditService;

class ShippingController extends Controller
{
    use StandardizesApiResponse;

    public function __construct(
        private ShippingService $shippingService,
        private WarehouseRepositoryInterface $warehouseRepository,
        private SecurityAuditService $auditService
    ) {}

    /**
     * List all warehouses
     */
    public function warehouses(Request $request): JsonResponse
    {
        $perPage = (int) $request->get('limit', 15);
        $warehouses = $this->warehouseRepository->getAll($perPage);

        return $this->success($warehouses, 'Warehouses retrieved successfully');
    }

    /**
     * Store a new warehouse
     */
    public function storeWarehouse(StoreWarehouseRequest $request): JsonResponse
    {
        $warehouse = $this->shippingService->createWarehouse($request->validated());

        return $this->success($warehouse, 'Warehouse created successfully', 201);
    }

    /**
     * Update warehouse
     */
    public function updateWarehouse(UpdateWarehouseRequest $request, int $id): JsonResponse
    {
        $warehouse = $this->warehouseRepository->find($id);

        if (!$warehouse) {
            return $this->error('Warehouse not found', 404);
        }

        $updated = $this->shippingService->updateWarehouse($warehouse, $request->validated());

        return $this->success($updated, 'Warehouse updated successfully');
    }

    /**
     * Delete warehouse
     */
    public function deleteWarehouse(int $id): JsonResponse
    {
        $warehouse = $this->warehouseRepository->find($id);

        if (!$warehouse) {
            return $this->error('Warehouse not found', 404);
        }

        $this->shippingService->deleteWarehouse($warehouse);

        return $this->success(null, 'Warehouse deleted successfully');
    }

    /**
     * Calculate rates for an order
     */
    public function calculateRates(Request $request): JsonResponse
    {
        $request->validate(['order_id' => 'required|exists:orders,id']);
        $order = Order::with('shippingAddress', 'items.product', 'items.variant')->findOrFail($request->order_id);
        
        $rates = $this->shippingService->calculateShippingRates($order);

        return $this->success($rates, 'Shipping rates calculated successfully');
    }

    /**
     * Create a shipment
     */
    public function createShipment(Request $request): JsonResponse
    {
        $request->validate([
            'order_id' => 'required|exists:orders,id',
            'carrier_code' => 'required|string'
        ]);

        $order = Order::with('shippingAddress', 'items.product', 'items.variant')->findOrFail($request->order_id);
        
        try {
            $shipment = $this->shippingService->createShipment($order, $request->carrier_code);
            $this->auditService->log('shipment_create', $shipment, ['order_id' => $order->id]);
            return $this->success($shipment, 'Shipment created successfully', 201);
        } catch (\Exception $e) {
            return $this->error($e->getMessage(), 400);
        }
    }

    /**
     * Cancel shipment
     */
    public function cancelShipment(int $id): JsonResponse
    {
        $shipment = Shipment::find($id);

        if (!$shipment) {
            return $this->error('Shipment not found', 404);
        }

        if ($this->shippingService->cancelShipment($shipment)) {
            return $this->success(null, 'Shipment cancelled successfully');
        }

        return $this->error('Failed to cancel shipment with carrier', 400);
    }

    /**
     * Get shipment label
     */
    public function getLabel(int $id): JsonResponse
    {
        $shipment = Shipment::find($id);

        if (!$shipment) {
            return $this->error('Shipment not found', 404);
        }

        return $this->success(['label_url' => $shipment->label_url]);
    }
}
