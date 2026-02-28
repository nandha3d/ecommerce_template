<?php
declare(strict_types=1);

namespace App\Services;

use App\Models\Brand;
use App\Repositories\BrandRepositoryInterface;
use App\Services\SecurityAuditService;
use Illuminate\Support\Str;

class BrandService
{
    public function __construct(
        private BrandRepositoryInterface $brandRepository,
        private SecurityAuditService $auditService
    ) {}

    public function createBrand(array $data): Brand
    {
        if (empty($data['slug'])) {
            $data['slug'] = Str::slug($data['name']);
        }

        $brand = $this->brandRepository->create($data);

        $this->auditService->log('brand_create', $brand, ['name' => $brand->name]);

        return $brand;
    }

    public function updateBrand(Brand $brand, array $data): Brand
    {
        if (isset($data['name']) && empty($data['slug'])) {
            $data['slug'] = Str::slug($data['name']);
        }

        $updated = $this->brandRepository->update($brand, $data);

        $this->auditService->log('brand_update', $updated, ['changes' => $updated->getChanges()]);

        return $updated;
    }

    public function deleteBrand(Brand $brand): bool
    {
        $this->auditService->log('brand_delete', $brand, ['name' => $brand->name]);

        return $this->brandRepository->delete($brand);
    }
}
