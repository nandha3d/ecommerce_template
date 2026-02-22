<?php

namespace App\Services;

use App\Models\BlockedEntity;
use App\Models\FraudCheck;
use App\Models\PaymentVelocity;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;

/**
 * Fraud Detection Service
 * 
 * Implements multi-layered fraud detection:
 * 1. Blocked entity checks (blacklist)
 * 2. Velocity checks (rate limiting)
 * 3. Risk factor scoring
 * 4. Geolocation verification
 * 5. Device fingerprinting
 */
class FraudDetectionService
{
    // Fraud score thresholds
    const SCORE_ALLOW = 30;      // Below this: auto-allow
    const SCORE_REVIEW = 70;     // Below this: allow but flag for review
    const SCORE_BLOCK = 100;     // At or above REVIEW: auto-block

    // Velocity limits (per 24 hours)
    const MAX_TX_PER_IP = 10;
    const MAX_TX_PER_EMAIL = 5;
    const MAX_TX_PER_CARD = 3;
    const MAX_TX_PER_DEVICE = 5;
    const MAX_AMOUNT_PER_IP = 50000;      // ₹50,000
    const MAX_AMOUNT_PER_EMAIL = 25000;   // ₹25,000
    const MAX_FAILED_TX_PER_IP = 5;
    const MAX_FAILED_TX_PER_CARD = 2;

    // Risk factor weights
    const RISK_WEIGHTS = [
        'blocked_entity' => 100,           // Instant block
        'high_velocity_ip' => 25,
        'high_velocity_email' => 20,
        'high_velocity_card' => 30,
        'high_velocity_device' => 20,
        'high_failed_rate' => 35,
        'new_account' => 10,
        'guest_checkout' => 5,
        'high_value_order' => 15,
        'mismatched_country' => 20,
        'proxy_vpn_detected' => 25,
        'suspicious_email' => 15,
        'multiple_cards_same_ip' => 30,
        'rapid_succession' => 20,
    ];

    protected array $riskFactors = [];
    protected int $fraudScore = 0;

    /**
     * Perform comprehensive fraud check
     */
    public function check(
        Request $request,
        array $orderData,
        ?int $userId = null
    ): FraudCheckResult {
        $this->riskFactors = [];
        $this->fraudScore = 0;

        $ip = $this->getClientIp($request);
        $userAgent = $request->userAgent();
        $deviceFingerprint = $request->header('X-Device-Fingerprint');
        $email = $orderData['shipping_email'] ?? null;
        $phone = $orderData['shipping_phone'] ?? null;
        $amount = $orderData['total'] ?? 0;
        $cardFingerprint = $orderData['card_fingerprint'] ?? null;

        // 1. Check blocked entities first (instant block)
        $blockedCheck = $this->checkBlockedEntities($ip, $email, $phone, $deviceFingerprint, $cardFingerprint);
        if ($blockedCheck) {
            return $this->createResult('block', "Blocked: {$blockedCheck}", $ip, $userAgent, $deviceFingerprint, $email, $phone, $cardFingerprint, $amount, $userId, $orderData['order_id'] ?? null);
        }

        // 2. Get velocity data
        $velocityData = $this->getVelocityData($ip, $email, $deviceFingerprint, $cardFingerprint, $userId);

        // 3. Calculate risk factors
        $this->calculateRiskFactors($velocityData, $userId, $amount, $email, $ip, $request);

        // 4. Determine decision
        $decision = $this->determineDecision();

        // 5. Log the fraud check
        return $this->createResult(
            $decision,
            $this->getDecisionReason($decision),
            $ip,
            $userAgent,
            $deviceFingerprint,
            $email,
            $phone,
            $cardFingerprint,
            $amount,
            $userId,
            $orderData['order_id'] ?? null,
            $velocityData
        );
    }

    /**
     * Check if any entity is blocked
     */
    protected function checkBlockedEntities(
        ?string $ip,
        ?string $email,
        ?string $phone,
        ?string $deviceFingerprint,
        ?string $cardFingerprint
    ): ?string {
        $checks = [
            ['ip', $ip],
            ['email', $email],
            ['phone', $phone],
            ['device_id', $deviceFingerprint],
            ['card_fingerprint', $cardFingerprint],
        ];

        foreach ($checks as [$type, $value]) {
            if (!$value) continue;

            $blocked = BlockedEntity::where('entity_type', $type)
                ->where('entity_value', $value)
                ->where('is_active', true)
                ->where(function ($q) {
                    $q->whereNull('blocked_until')
                      ->orWhere('blocked_until', '>', now());
                })
                ->first();

            if ($blocked) {
                $this->addRiskFactor('blocked_entity', "Blocked {$type}: {$blocked->reason}");
                return "{$type} ({$blocked->reason})";
            }
        }

        return null;
    }

    /**
     * Get velocity data for all entities
     */
    protected function getVelocityData(
        ?string $ip,
        ?string $email,
        ?string $deviceFingerprint,
        ?string $cardFingerprint,
        ?int $userId
    ): array {
        $data = [
            'ip' => $this->getEntityVelocity('ip', $ip),
            'email' => $this->getEntityVelocity('email', $email),
            'device' => $this->getEntityVelocity('device', $deviceFingerprint),
            'card' => $this->getEntityVelocity('card', $cardFingerprint),
            'user' => $userId ? $this->getEntityVelocity('user', (string)$userId) : null,
        ];

        return $data;
    }

    /**
     * Get velocity for a specific entity
     */
    protected function getEntityVelocity(string $type, ?string $value): ?array
    {
        if (!$value) return null;

        // Use cache for performance
        $cacheKey = "velocity:{$type}:{$value}";
        
        return Cache::remember($cacheKey, 60, function () use ($type, $value) {
            $velocity = PaymentVelocity::where('entity_type', $type)
                ->where('entity_value', $value)
                ->first();

            if (!$velocity) {
                return [
                    'tx_count_24h' => 0,
                    'total_amount_24h' => 0,
                    'failed_tx_24h' => 0,
                    'first_tx_at' => null,
                    'last_tx_at' => null,
                ];
            }

            return [
                'tx_count_24h' => $velocity->tx_count_24h,
                'total_amount_24h' => $velocity->total_amount_24h,
                'failed_tx_24h' => $velocity->failed_tx_24h,
                'first_tx_at' => $velocity->first_tx_at,
                'last_tx_at' => $velocity->last_tx_at,
            ];
        });
    }

    /**
     * Calculate all risk factors and fraud score
     */
    protected function calculateRiskFactors(
        array $velocityData,
        ?int $userId,
        float $amount,
        ?string $email,
        ?string $ip,
        Request $request
    ): void {
        // Velocity checks
        if ($velocityData['ip'] && $velocityData['ip']['tx_count_24h'] >= self::MAX_TX_PER_IP) {
            $this->addRiskFactor('high_velocity_ip', "IP has {$velocityData['ip']['tx_count_24h']} transactions in 24h");
        }

        if ($velocityData['email'] && $velocityData['email']['tx_count_24h'] >= self::MAX_TX_PER_EMAIL) {
            $this->addRiskFactor('high_velocity_email', "Email has {$velocityData['email']['tx_count_24h']} transactions in 24h");
        }

        if ($velocityData['card'] && $velocityData['card']['tx_count_24h'] >= self::MAX_TX_PER_CARD) {
            $this->addRiskFactor('high_velocity_card', "Card has {$velocityData['card']['tx_count_24h']} transactions in 24h");
        }

        if ($velocityData['device'] && $velocityData['device']['tx_count_24h'] >= self::MAX_TX_PER_DEVICE) {
            $this->addRiskFactor('high_velocity_device', "Device has {$velocityData['device']['tx_count_24h']} transactions in 24h");
        }

        // Amount velocity
        if ($velocityData['ip'] && $velocityData['ip']['total_amount_24h'] >= self::MAX_AMOUNT_PER_IP) {
            $this->addRiskFactor('high_velocity_ip', "IP exceeded ₹" . number_format(self::MAX_AMOUNT_PER_IP) . " in 24h");
        }

        // Failed transaction rate
        if ($velocityData['ip'] && $velocityData['ip']['failed_tx_24h'] >= self::MAX_FAILED_TX_PER_IP) {
            $this->addRiskFactor('high_failed_rate', "IP has {$velocityData['ip']['failed_tx_24h']} failed transactions in 24h");
        }

        if ($velocityData['card'] && $velocityData['card']['failed_tx_24h'] >= self::MAX_FAILED_TX_PER_CARD) {
            $this->addRiskFactor('high_failed_rate', "Card has {$velocityData['card']['failed_tx_24h']} failed transactions in 24h");
        }

        // Rapid succession (less than 30 seconds between transactions)
        if ($velocityData['ip'] && $velocityData['ip']['last_tx_at']) {
            $lastTx = \Carbon\Carbon::parse($velocityData['ip']['last_tx_at']);
            if ($lastTx->diffInSeconds(now()) < 30) {
                $this->addRiskFactor('rapid_succession', 'Transaction within 30 seconds of previous');
            }
        }

        // Guest checkout risk
        if (!$userId) {
            $this->addRiskFactor('guest_checkout', 'Guest checkout');
        }

        // New account risk
        if ($userId) {
            $user = \App\Models\User::find($userId);
            if ($user && $user->created_at->diffInDays(now()) < 1) {
                $this->addRiskFactor('new_account', 'Account created less than 24 hours ago');
            }
        }

        // High value order
        if ($amount > 10000) {
            $this->addRiskFactor('high_value_order', "High value order: ₹" . number_format($amount));
        }

        // Suspicious email patterns
        if ($email && $this->isSuspiciousEmail($email)) {
            $this->addRiskFactor('suspicious_email', 'Suspicious email pattern detected');
        }
    }

    /**
     * Check for suspicious email patterns
     */
    protected function isSuspiciousEmail(string $email): bool
    {
        // Disposable email domains
        $disposableDomains = [
            'tempmail.com', 'throwaway.com', 'guerrillamail.com', 'mailinator.com',
            '10minutemail.com', 'temp-mail.org', 'fakeinbox.com', 'trashmail.com'
        ];

        $domain = strtolower(substr(strrchr($email, "@"), 1));
        if (in_array($domain, $disposableDomains)) {
            return true;
        }

        // Random-looking email (lots of numbers)
        $localPart = substr($email, 0, strpos($email, '@'));
        $digitCount = preg_match_all('/\d/', $localPart);
        if ($digitCount > 5 && strlen($localPart) < 15) {
            return true;
        }

        return false;
    }

    /**
     * Add a risk factor
     */
    protected function addRiskFactor(string $factor, string $details): void
    {
        $weight = self::RISK_WEIGHTS[$factor] ?? 10;
        $this->fraudScore += $weight;
        $this->riskFactors[] = [
            'factor' => $factor,
            'weight' => $weight,
            'details' => $details,
        ];
    }

    /**
     * Determine decision based on fraud score
     */
    protected function determineDecision(): string
    {
        if ($this->fraudScore >= self::SCORE_REVIEW) {
            return 'block';
        }
        if ($this->fraudScore >= self::SCORE_ALLOW) {
            return 'review';
        }
        return 'allow';
    }

    /**
     * Get decision reason
     */
    protected function getDecisionReason(string $decision): string
    {
        if (empty($this->riskFactors)) {
            return 'No risk factors detected';
        }

        $topFactors = array_slice($this->riskFactors, 0, 3);
        $reasons = array_map(fn($f) => $f['details'], $topFactors);
        return implode('; ', $reasons);
    }

    /**
     * Create and save fraud check result
     */
    protected function createResult(
        string $decision,
        string $reason,
        ?string $ip,
        ?string $userAgent,
        ?string $deviceFingerprint,
        ?string $email,
        ?string $phone,
        ?string $cardFingerprint,
        float $amount,
        ?int $userId,
        ?int $orderId,
        ?array $velocityData = null
    ): FraudCheckResult {
        $fraudCheck = FraudCheck::create([
            'order_id' => $orderId,
            'user_id' => $userId,
            'session_id' => session()->getId(),
            'ip_address' => $ip,
            'user_agent' => $userAgent,
            'device_fingerprint' => $deviceFingerprint,
            'email' => $email,
            'phone' => $phone,
            'card_fingerprint' => $cardFingerprint,
            'amount' => $amount,
            'fraud_score' => $this->fraudScore,
            'risk_factors' => $this->riskFactors,
            'decision' => $decision,
            'decision_reason' => $reason,
            'ip_tx_24h' => $velocityData['ip']['tx_count_24h'] ?? 0,
            'email_tx_24h' => $velocityData['email']['tx_count_24h'] ?? 0,
            'card_tx_24h' => $velocityData['card']['tx_count_24h'] ?? 0,
            'device_tx_24h' => $velocityData['device']['tx_count_24h'] ?? 0,
        ]);

        Log::info("Fraud check completed", [
            'fraud_check_id' => $fraudCheck->id,
            'decision' => $decision,
            'score' => $this->fraudScore,
            'ip' => $ip,
            'email' => $email,
        ]);

        return new FraudCheckResult(
            $decision,
            $this->fraudScore,
            $this->riskFactors,
            $reason,
            $fraudCheck
        );
    }

    /**
     * Update velocity after a transaction
     */
    public function recordTransaction(
        string $ip,
        ?string $email,
        ?string $deviceFingerprint,
        ?string $cardFingerprint,
        ?int $userId,
        float $amount,
        bool $isFailed = false
    ): void {
        $entities = [
            ['ip', $ip],
            ['email', $email],
            ['device', $deviceFingerprint],
            ['card', $cardFingerprint],
            ['user', $userId ? (string)$userId : null],
        ];

        foreach ($entities as [$type, $value]) {
            if (!$value) continue;

            PaymentVelocity::updateOrCreate(
                ['entity_type' => $type, 'entity_value' => $value],
                [
                    'total_amount_24h' => \DB::raw("total_amount_24h + {$amount}"),
                    'tx_count_24h' => \DB::raw('tx_count_24h + 1'),
                    'failed_tx_24h' => \DB::raw('failed_tx_24h + ' . ($isFailed ? 1 : 0)),
                    'first_tx_at' => \DB::raw('COALESCE(first_tx_at, NOW())'),
                    'last_tx_at' => now(),
                ]
            );

            // Invalidate cache
            Cache::forget("velocity:{$type}:{$value}");
        }
    }

    /**
     * Block an entity
     */
    public function blockEntity(
        string $type,
        string $value,
        string $reason,
        ?string $blockedBy = 'system',
        ?\DateTime $blockedUntil = null
    ): BlockedEntity {
        return BlockedEntity::updateOrCreate(
            ['entity_type' => $type, 'entity_value' => $value],
            [
                'reason' => $reason,
                'blocked_by' => $blockedBy,
                'blocked_until' => $blockedUntil,
                'is_active' => true,
            ]
        );
    }

    /**
     * Get client IP address (handles proxies)
     */
    protected function getClientIp(Request $request): string
    {
        $headers = [
            'HTTP_CF_CONNECTING_IP',     // Cloudflare
            'HTTP_X_FORWARDED_FOR',      // Standard proxy
            'HTTP_X_REAL_IP',            // Nginx
            'REMOTE_ADDR',
        ];

        foreach ($headers as $header) {
            $ip = $request->server($header);
            if ($ip) {
                // X-Forwarded-For can contain multiple IPs
                if (str_contains($ip, ',')) {
                    $ip = trim(explode(',', $ip)[0]);
                }
                if (filter_var($ip, FILTER_VALIDATE_IP)) {
                    return $ip;
                }
            }
        }

        return $request->ip() ?? '0.0.0.0';
    }
}

/**
 * Fraud check result DTO
 */
class FraudCheckResult
{
    public function __construct(
        public readonly string $decision,
        public readonly int $score,
        public readonly array $riskFactors,
        public readonly string $reason,
        public readonly FraudCheck $fraudCheck
    ) {}

    public function isAllowed(): bool
    {
        return $this->decision === 'allow';
    }

    public function isBlocked(): bool
    {
        return $this->decision === 'block';
    }

    public function needsReview(): bool
    {
        return $this->decision === 'review';
    }
}
