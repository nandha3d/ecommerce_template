<?php
declare(strict_types=1);

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreCurrencyRequest;
use App\Http\Requests\Admin\UpdateCurrencyRequest;
use App\Models\Currency;
use Core\System\Services\CurrencyService;
use App\Repositories\CurrencyRepositoryInterface;
use App\Traits\StandardizesApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use App\Services\SecurityAuditService;

class CurrencyAdminController extends Controller
{
    use StandardizesApiResponse;

    public function __construct(
        private CurrencyService $currencyService,
        private CurrencyRepositoryInterface $currencyRepository,
        private SecurityAuditService $auditService
    ) {}

    /**
     * List all currencies (Admin).
     */
    public function index(): JsonResponse
    {
        $currencies = $this->currencyRepository->getAll();
        return $this->collectionSuccess($currencies);
    }

    /**
     * Create a new currency.
     */
    public function store(StoreCurrencyRequest $request): JsonResponse
    {
        try {
            $currency = $this->currencyService->create($request->validated());
            $this->auditService->log('currency_create', $currency, ['code' => $currency->code]);
            return $this->success($currency, 'Currency created successfully', 201);
        } catch (\Exception $e) {
            return $this->error($e->getMessage(), 400);
        }
    }

    /**
     * Update a currency.
     */
    public function update(UpdateCurrencyRequest $request, int $id): JsonResponse
    {
        $currency = $this->currencyRepository->find($id);

        if (!$currency) {
            return $this->error('Currency not found', 404);
        }

        try {
            $updated = $this->currencyService->update($currency, $request->validated());
            $this->auditService->log('currency_update', $updated, ['code' => $updated->code]);
            return $this->success($updated, 'Currency updated');
        } catch (\Exception $e) {
            return $this->error($e->getMessage(), 400);
        }
    }

    /**
     * Delete a currency.
     */
    public function destroy(int $id): JsonResponse
    {
        $currency = $this->currencyRepository->find($id);

        if (!$currency) {
            return $this->error('Currency not found', 404);
        }

        try {
            $this->currencyService->delete($currency);
            $this->auditService->log('currency_delete', $currency, ['code' => $currency->code]);
            return $this->success(null, 'Currency deleted successfully');
        } catch (\Exception $e) {
            return $this->error($e->getMessage(), 400);
        }
    }

    /**
     * Toggle active status.
     */
    public function toggleActive(int $id): JsonResponse
    {
        $currency = $this->currencyRepository->find($id);

        if (!$currency) {
            return $this->error('Currency not found', 404);
        }

        try {
            $updated = $this->currencyService->toggleActive($currency);
            return $this->success($updated, 'Status updated');
        } catch (\Exception $e) {
            return $this->error($e->getMessage(), 400);
        }
    }

    /**
     * Set System Default (Display).
     */
    public function setDefault(int $id): JsonResponse
    {
        $currency = $this->currencyRepository->find($id);
        
        if (!$currency) {
            return $this->error('Currency not found', 404);
        }

        try {
            $updated = $this->currencyService->setDefault($currency);
            return $this->success($updated, 'Default currency updated');
        } catch (\Exception $e) {
            return $this->error($e->getMessage(), 400);
        }
    }
}
