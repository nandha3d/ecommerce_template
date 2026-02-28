<?php
declare(strict_types=1);

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreTimezoneRequest;
use App\Http\Requests\Admin\UpdateTimezoneRequest;
use App\Models\Timezone;
use App\Services\TimezoneService;
use App\Repositories\TimezoneRepositoryInterface;
use App\Traits\StandardizesApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use App\Services\SecurityAuditService;

class TimezoneAdminController extends Controller
{
    use StandardizesApiResponse;

    public function __construct(
        private TimezoneService $timezoneService,
        private TimezoneRepositoryInterface $timezoneRepository,
        private SecurityAuditService $auditService
    ) {}

    /**
     * List all timezones (Admin).
     */
    public function index(): JsonResponse
    {
        $timezones = $this->timezoneRepository->getAll();
        return $this->success($timezones, 'Timezones retrieved successfully');
    }

    /**
     * Create a new timezone.
     */
    public function store(StoreTimezoneRequest $request): JsonResponse
    {
        try {
            $timezone = $this->timezoneService->create($request->validated());
            $this->auditService->log('timezone_create', $timezone, ['timezone' => $timezone->timezone]);
            return $this->success($timezone, 'Timezone created successfully', 201);
        } catch (\InvalidArgumentException $e) {
            return $this->error($e->getMessage(), 400);
        }
    }

    /**
     * Update a timezone.
     */
    public function update(UpdateTimezoneRequest $request, int $id): JsonResponse
    {
        $timezone = $this->timezoneRepository->find($id);

        if (!$timezone) {
            return $this->error('Timezone not found', 404);
        }

        try {
            $updated = $this->timezoneService->update($timezone, $request->validated());
            $this->auditService->log('timezone_update', $updated, ['timezone' => $updated->timezone]);
            return $this->success($updated, 'Timezone updated');
        } catch (\Exception $e) {
            return $this->error($e->getMessage(), 400);
        }
    }

    /**
     * Delete a timezone.
     */
    public function destroy(int $id): JsonResponse
    {
        $timezone = $this->timezoneRepository->find($id);

        if (!$timezone) {
            return $this->error('Timezone not found', 404);
        }

        try {
            $this->timezoneService->delete($timezone);
            $this->auditService->log('timezone_delete', $timezone, ['timezone' => $timezone->timezone]);
            return $this->success(null, 'Timezone deleted successfully');
        } catch (\Exception $e) {
            return $this->error($e->getMessage(), 400);
        }
    }

    /**
     * Toggle active status.
     */
    public function toggleActive(int $id): JsonResponse
    {
        $timezone = $this->timezoneRepository->find($id);

        if (!$timezone) {
            return $this->error('Timezone not found', 404);
        }

        try {
            $updated = $this->timezoneService->toggleActive($timezone);
            return $this->success($updated, 'Status updated');
        } catch (\Exception $e) {
            return $this->error($e->getMessage(), 400);
        }
    }

    /**
     * Set default timezone.
     */
    public function setDefault(int $id): JsonResponse
    {
        $timezone = $this->timezoneRepository->find($id);
        
        if (!$timezone) {
            return $this->error('Timezone not found', 404);
        }

        try {
            $updated = $this->timezoneService->setDefault($timezone);
            return $this->success($updated, 'Default timezone updated');
        } catch (\Exception $e) {
            return $this->error($e->getMessage(), 400);
        }
    }

    /**
     * Get list of valid IANA timezone identifiers.
     */
    public function validIdentifiers(): JsonResponse
    {
        return $this->success(timezone_identifiers_list());
    }
}
