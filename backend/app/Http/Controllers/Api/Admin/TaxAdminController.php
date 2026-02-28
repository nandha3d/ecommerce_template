<?php
declare(strict_types=1);

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreTaxRequest;
use App\Http\Requests\Admin\UpdateTaxRequest;
use App\Models\TaxRate;
use App\Services\TaxService;
use App\Repositories\TaxRepositoryInterface;
use App\Traits\StandardizesApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use App\Services\SecurityAuditService;

class TaxAdminController extends Controller
{
    use StandardizesApiResponse;

    public function __construct(
        private TaxService $taxService,
        private TaxRepositoryInterface $taxRepository,
        private SecurityAuditService $auditService
    ) {}

    /**
     * Display a listing of tax rates.
     */
    public function index(Request $request): JsonResponse
    {
        $taxRates = $this->taxRepository->getAll();

        return $this->success($taxRates, 'Tax rates retrieved successfully');
    }

    /**
     * Store a newly created tax rate.
     */
    public function store(StoreTaxRequest $request): JsonResponse
    {
        $taxRate = $this->taxService->create($request->validated());

        return $this->success($taxRate, 'Tax rate created successfully', 201);
    }

    /**
     * Update the specified tax rate.
     */
    public function update(UpdateTaxRequest $request, int $id): JsonResponse
    {
        $taxRate = $this->taxRepository->find($id);

        if (!$taxRate) {
            return $this->error('Tax rate not found', 404);
        }

        $updated = $this->taxService->update($taxRate, $request->validated());

        return $this->success($updated, 'Tax rate updated successfully');
    }

    /**
     * Remove the specified tax rate.
     */
    public function destroy(int $id): JsonResponse
    {
        $taxRate = $this->taxRepository->find($id);

        if (!$taxRate) {
            return $this->error('Tax rate not found', 404);
        }

        $this->taxService->delete($taxRate);

        return $this->success([], 'Tax rate deleted successfully');
    }
}
