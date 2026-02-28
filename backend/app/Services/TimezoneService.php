<?php
declare(strict_types=1);

namespace App\Services;

use App\Models\Timezone;
use App\Repositories\TimezoneRepositoryInterface;
use App\Services\SecurityAuditService;
use Illuminate\Support\Facades\Cache;

class TimezoneService
{
    public function __construct(
        private TimezoneRepositoryInterface $repository,
        private SecurityAuditService $auditService
    ) {}

    public function clearCache(): void
    {
        Cache::forget('timezone:default');
        Cache::forget('timezone:active_list');
    }

    public function create(array $data): Timezone
    {
        if (!in_array($data['identifier'], timezone_identifiers_list())) {
            throw new \InvalidArgumentException("Invalid timezone identifier.");
        }

        if (Timezone::count() === 0) {
            $data['is_default'] = true;
            $data['is_active'] = true;
        }

        if ($data['is_default'] ?? false) {
            $this->repository->resetDefaults();
        }

        $timezone = $this->repository->create($data);
        $this->clearCache();

        $this->auditService->log('timezone_create', $timezone, ['identifier' => $timezone->identifier]);

        return $timezone;
    }

    public function update(Timezone $timezone, array $data): Timezone
    {
        if ($timezone->is_default && isset($data['is_active']) && !$data['is_active']) {
            throw new \RuntimeException("Cannot deactivate default timezone.");
        }

        $updated = $this->repository->update($timezone, $data);
        $this->clearCache();

        $this->auditService->log('timezone_update', $updated, ['identifier' => $updated->identifier]);

        return $updated;
    }

    public function delete(Timezone $timezone): bool
    {
        if ($timezone->is_default) {
            throw new \RuntimeException("Cannot delete default timezone.");
        }

        $this->auditService->log('timezone_delete', $timezone, ['identifier' => $timezone->identifier]);

        $this->clearCache();
        return $this->repository->delete($timezone);
    }

    public function toggleActive(Timezone $timezone): Timezone
    {
        return $this->update($timezone, ['is_active' => !$timezone->is_active]);
    }

    public function setDefault(Timezone $timezone): Timezone
    {
        if (!$timezone->is_active) {
            throw new \RuntimeException("Cannot set inactive timezone as default.");
        }

        $this->repository->resetDefaults();
        return $this->update($timezone, ['is_default' => true]);
    }
}
