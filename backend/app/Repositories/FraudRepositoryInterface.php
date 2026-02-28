<?php
declare(strict_types=1);

namespace App\Repositories;

use App\Models\BlockedEntity;
use App\Models\FraudCheck;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Collection;

interface FraudRepositoryInterface
{
    public function getDashboardStats(): array;
    public function getChecks(array $filters, int $perPage = 20): LengthAwarePaginator;
    public function getBlockedEntities(array $filters, int $perPage = 20): LengthAwarePaginator;
    public function findBlockedEntity(int $id): ?BlockedEntity;
    public function getIpHistory(string $ip): array;
    public function getFailedPayments(array $filters, int $perPage = 20): LengthAwarePaginator;
    public function getAbandonedCarts(array $filters, int $perPage = 20): LengthAwarePaginator;
}
