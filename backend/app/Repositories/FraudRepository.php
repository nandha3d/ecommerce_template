<?php
declare(strict_types=1);

namespace App\Repositories;

use App\Models\BlockedEntity;
use App\Models\FraudCheck;
use App\Models\PaymentVelocity;
use App\Models\FailedPayment;
use App\Models\AbandonedCart;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Collection;

class FraudRepository implements FraudRepositoryInterface
{
    public function getDashboardStats(): array
    {
        $now = now();
        $last24h = $now->copy()->subHours(24);
        $last7d = $now->copy()->subDays(7);
        $last30d = $now->copy()->subDays(30);

        return [
            'total_checks' => [
                'last_24h' => FraudCheck::where('created_at', '>=', $last24h)->count(),
                'last_7d' => FraudCheck::where('created_at', '>=', $last7d)->count(),
                'last_30d' => FraudCheck::where('created_at', '>=', $last30d)->count(),
            ],
            'blocked' => [
                'last_24h' => FraudCheck::where('result', 'block')->where('created_at', '>=', $last24h)->count(),
                'last_7d' => FraudCheck::where('result', 'block')->where('created_at', '>=', $last7d)->count(),
                'last_30d' => FraudCheck::where('result', 'block')->where('created_at', '>=', $last30d)->count(),
            ],
            'active_blocked_entities' => BlockedEntity::active()->count(),
            'avg_score_24h' => round(FraudCheck::where('created_at', '>=', $last24h)->avg('score') ?? 0, 1),
        ];
    }

    public function getChecks(array $filters, int $perPage = 20): LengthAwarePaginator
    {
        $query = FraudCheck::with(['order', 'user'])
            ->orderBy('created_at', 'desc');

        if (isset($filters['result'])) {
            $query->where('result', $filters['result']);
        }

        if (isset($filters['min_score'])) {
            $query->where('score', '>=', $filters['min_score']);
        }

        if (isset($filters['email'])) {
            $query->where('email', 'like', '%' . $filters['email'] . '%');
        }

        if (isset($filters['ip'])) {
            $query->where('ip_address', $filters['ip']);
        }

        return $query->paginate($perPage);
    }

    public function getBlockedEntities(array $filters, int $perPage = 20): LengthAwarePaginator
    {
        $query = BlockedEntity::with('blockedByUser')
            ->orderBy('created_at', 'desc');

        if ($filters['active_only'] ?? true) {
            $query->active();
        }

        if (isset($filters['type'])) {
            $query->ofType($filters['type']);
        }

        return $query->paginate($perPage);
    }

    public function findBlockedEntity(int $id): ?BlockedEntity
    {
        return BlockedEntity::find($id);
    }

    public function getIpHistory(string $ip): array
    {
        $checks = FraudCheck::where('ip_address', $ip)
            ->orderBy('created_at', 'desc')
            ->limit(100)
            ->get();

        $velocity = PaymentVelocity::where('type', 'ip')
            ->where('value', $ip)
            ->first();

        return [
            'ip' => $ip,
            'is_blocked' => BlockedEntity::isBlocked('ip', $ip),
            'total_checks' => $checks->count(),
            'blocked_count' => $checks->where('result', 'block')->count(),
            'avg_score' => round($checks->avg('score') ?? 0, 1),
            'velocity' => $velocity,
            'recent_checks' => $checks->take(20),
        ];
    }

    public function getFailedPayments(array $filters, int $perPage = 20): LengthAwarePaginator
    {
        $query = FailedPayment::with(['order', 'user'])
            ->orderBy('created_at', 'desc');

        if (isset($filters['status'])) {
            $query->where('recovery_status', $filters['status']);
        }

        return $query->paginate($perPage);
    }

    public function getAbandonedCarts(array $filters, int $perPage = 20): LengthAwarePaginator
    {
        $query = AbandonedCart::with(['cart.items.product', 'cart.items.variant', 'cart.user'])
            ->orderBy('created_at', 'desc');

        if (isset($filters['status'])) {
            $query->where('recovery_status', $filters['status']);
        }

        return $query->paginate($perPage);
    }
}
