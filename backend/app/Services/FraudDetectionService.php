<?php
declare(strict_types=1);

namespace App\Services;

use App\Models\BlockedEntity;
use App\Models\FraudCheck;
use App\Models\PaymentVelocity;
use App\Services\SecurityAuditService;
use Illuminate\Support\Facades\Log;

class FraudDetectionService
{
    public function __construct(
        private ConfigurationService $config,
        private SecurityAuditService $auditService
    ) {}

    /**
     * Evaluate a transaction for fraud
     */
    public function evaluate(array $data): array
    {
        $score = 0;
        $riskFactors = [];
        
        $email = $data['email'] ?? null;
        $ip = $data['ip_address'] ?? null;
        $userId = $data['user_id'] ?? null;
        $amount = (int) ($data['amount'] ?? 0); // Money as integer
        $deviceFingerprint = $data['device_fingerprint'] ?? null;
        $cardLast4 = $data['card_last4'] ?? null;
        
        // 1. Check blocked entities
        if ($this->isBlocked($email, $ip, $deviceFingerprint, $cardLast4)) {
            return $this->createFraudCheck($data, 100, 'block', ['blocked_entity']);
        }
        
        // 2. Check velocity limits
        $velocityResult = $this->checkVelocity($email, $ip, $userId, $amount);
        $score += $velocityResult['score'];
        if (!empty($velocityResult['factors'])) {
            $riskFactors = array_merge($riskFactors, $velocityResult['factors']);
        }
        
        // 3. Check for new user
        if ($this->isNewUser($userId)) {
            $score += $this->config->getInt('fraud.score.new_account', 10);
            $riskFactors[] = 'new_account';
        }
        
        // 4. High value transaction
        $highThreshold = (int) $this->config->get('fraud.amount.high_threshold', 10000);
        if ($amount >= $highThreshold) {
            $score += $this->config->getInt('fraud.score.high_amount', 15);
            $riskFactors[] = 'high_value_transaction';
        }
        
        // 5. Suspicious email
        if ($email && $this->isSuspiciousEmail($email)) {
            $score += $this->config->getInt('fraud.score.suspicious_email', 15);
            $riskFactors[] = 'suspicious_email';
        }
        
        $score = min(100, $score);
        $result = $this->determineResult($score);
        
        return $this->createFraudCheck($data, $score, $result, $riskFactors);
    }

    public function blockEntity(array $data): BlockedEntity
    {
        $entity = BlockedEntity::blockEntity(
            $data['type'],
            $data['value'],
            $data['reason'] ?? null,
            auth()->id(),
            isset($data['expires_at']) ? new \DateTime($data['expires_at']) : null
        );

        $this->auditService->log('fraud_entity_blocked', $entity, [
            'type' => $entity->type,
            'value' => $entity->value,
            'reason' => $entity->reason
        ]);

        return $entity;
    }

    public function unblockEntity(BlockedEntity $entity): void
    {
        $entity->update(['is_active' => false]);
        $this->auditService->log('fraud_entity_unblocked', $entity, [
            'type' => $entity->type,
            'value' => $entity->value
        ]);
    }

    private function isBlocked(?string $email, ?string $ip, ?string $deviceFingerprint, ?string $cardLast4): bool
    {
        if ($email && BlockedEntity::isBlocked('email', $email)) return true;
        if ($ip && BlockedEntity::isBlocked('ip', $ip)) return true;
        if ($deviceFingerprint && BlockedEntity::isBlocked('device', $deviceFingerprint)) return true;
        if ($cardLast4 && BlockedEntity::isBlocked('card', $cardLast4)) return true;
        return false;
    }

    private function checkVelocity(?string $email, ?string $ip, ?int $userId, int $amount): array
    {
        $score = 0;
        $factors = [];
        $exceededScore = $this->config->getInt('fraud.score.velocity_exceeded', 25);
        
        if ($ip) {
            PaymentVelocity::recordAttempt('ip', $ip, $amount);
            if (PaymentVelocity::isVelocityExceeded('ip', $ip)) {
                $score += $exceededScore;
                $factors[] = 'ip_velocity_exceeded';
            }
        }
        
        if ($email) {
            PaymentVelocity::recordAttempt('email', $email, $amount);
            if (PaymentVelocity::isVelocityExceeded('email', $email)) {
                $score += $exceededScore;
                $factors[] = 'email_velocity_exceeded';
            }
        }
        
        return ['score' => $score, 'factors' => $factors];
    }

    private function isNewUser(?int $userId): bool
    {
        if (!$userId) return true;
        $user = \App\Models\User::find($userId);
        $threshold = $this->config->getInt('fraud.new_account_hours', 24);
        return $user && $user->created_at->diffInHours(now()) < $threshold;
    }

    private function isSuspiciousEmail(string $email): bool
    {
        $disposableDomains = $this->config->getArray('fraud.disposable_email_domains', [
            'tempmail.com', 'throwaway.email', 'guerrillamail.com'
        ]);
        $domain = strtolower(substr(strrchr($email, '@'), 1));
        return in_array($domain, $disposableDomains);
    }

    private function determineResult(int $score): string
    {
        if ($score >= $this->config->getInt('fraud.threshold.block', 70)) return 'block';
        if ($score >= $this->config->getInt('fraud.threshold.allow', 30)) return 'review';
        return 'allow';
    }

    private function createFraudCheck(array $data, int $score, string $result, array $riskFactors): array
    {
        $fraudCheck = FraudCheck::create([
            'order_id' => $data['order_id'] ?? null,
            'user_id' => $data['user_id'] ?? null,
            'email' => $data['email'] ?? null,
            'ip_address' => $data['ip_address'] ?? null,
            'device_fingerprint' => $data['device_fingerprint'] ?? null,
            'score' => $score,
            'result' => $result,
            'risk_factors' => $riskFactors,
            'metadata' => [
                'amount' => $data['amount'] ?? null,
                'user_agent' => $data['user_agent'] ?? null,
            ],
        ]);
        
        if ($result === 'block') {
            Log::warning('Fraud detected: Transaction blocked', [
                'fraud_check_id' => $fraudCheck->id,
                'score' => $score
            ]);
        }
        
        return [
            'fraud_check_id' => $fraudCheck->id,
            'score' => $score,
            'result' => $result,
            'risk_factors' => $riskFactors,
            'allowed' => $result !== 'block',
        ];
    }
}
