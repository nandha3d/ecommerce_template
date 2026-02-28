<?php
declare(strict_types=1);

namespace App\Services;

use App\Models\TaxRate;
use App\Repositories\TaxRepositoryInterface;
use App\Services\SecurityAuditService;

class TaxService
{
    public function __construct(
        private TaxRepositoryInterface $repository,
        private SecurityAuditService $auditService
    ) {}

    public function create(array $data): TaxRate
    {
        $taxRate = $this->repository->create($data);
        
        $this->auditService->log('tax_rate_create', $taxRate, ['data' => $data]);

        return $taxRate;
    }

    public function update(TaxRate $taxRate, array $data): TaxRate
    {
        $updated = $this->repository->update($taxRate, $data);
        
        $this->auditService->log('tax_rate_update', $updated, ['data' => $data]);

        return $updated;
    }

    public function delete(TaxRate $taxRate): bool
    {
        $this->auditService->log('tax_rate_delete', $taxRate);
        
        return $this->repository->delete($taxRate);
    }
}
