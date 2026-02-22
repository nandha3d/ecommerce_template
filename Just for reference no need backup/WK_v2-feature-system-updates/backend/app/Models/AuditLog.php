<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\MorphTo;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Crypt;

class AuditLog extends Model
{
    // PII fields that should be detected/protected
    const PII_FIELDS = [
        'email', 'phone', 'mobile', 'address', 'shipping_address',
        'billing_address', 'name', 'first_name', 'last_name',
        'shipping_name', 'shipping_email', 'shipping_phone',
        'shipping_address_line1', 'shipping_address_line2',
        'pincode', 'pan', 'aadhaar', 'gstin', 'password',
        'card_number', 'cvv', 'credit_card', 'bank_account',
    ];

    // Log categories
    const CATEGORY_GENERAL = 'general';
    const CATEGORY_ORDER = 'order';
    const CATEGORY_PAYMENT = 'payment';
    const CATEGORY_USER = 'user';
    const CATEGORY_PRODUCT = 'product';
    const CATEGORY_SYSTEM = 'system';
    const CATEGORY_SECURITY = 'security';
    const CATEGORY_AUTH = 'auth';

    // Severity levels
    const SEVERITY_INFO = 'info';
    const SEVERITY_WARNING = 'warning';
    const SEVERITY_CRITICAL = 'critical';

    protected $fillable = [
        'user_id',
        'action',
        'category',
        'severity',
        'auditable_type',
        'auditable_id',
        'old_values',
        'new_values',
        'encrypted_old_values',
        'encrypted_new_values',
        'is_encrypted',
        'ip_address',
        'user_agent',
        'session_id',
        'contains_pii',
        'pii_fields',
        'pii_accessed',
        'expires_at',
        'is_archived',
        'requires_approval',
        'approved_by',
        'approved_at',
    ];

    protected function casts(): array
    {
        return [
            'old_values' => 'array',
            'new_values' => 'array',
            'pii_fields' => 'array',
            'contains_pii' => 'boolean',
            'pii_accessed' => 'boolean',
            'is_encrypted' => 'boolean',
            'is_archived' => 'boolean',
            'requires_approval' => 'boolean',
            'expires_at' => 'datetime',
            'approved_at' => 'datetime',
        ];
    }

    /**
     * Get the user who performed the action.
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get the auditable model.
     */
    public function auditable(): MorphTo
    {
        return $this->morphTo();
    }

    /**
     * Get the user who approved this action (if applicable).
     */
    public function approver(): BelongsTo
    {
        return $this->belongsTo(User::class, 'approved_by');
    }

    /**
     * Detect PII fields in data array
     */
    public static function detectPII(array $data): array
    {
        $piiFound = [];
        
        foreach ($data as $key => $value) {
            $keyLower = strtolower($key);
            foreach (self::PII_FIELDS as $piiField) {
                if (str_contains($keyLower, $piiField)) {
                    $piiFound[] = $key;
                    break;
                }
            }
        }

        return $piiFound;
    }

    /**
     * Mask PII data for display
     */
    public static function maskPII(array $data, array $piiFields): array
    {
        foreach ($piiFields as $field) {
            if (isset($data[$field])) {
                $value = $data[$field];
                if (is_string($value) && strlen($value) > 4) {
                    $data[$field] = substr($value, 0, 2) . str_repeat('*', max(0, strlen($value) - 4)) . substr($value, -2);
                } else {
                    $data[$field] = '***';
                }
            }
        }
        return $data;
    }

    /**
     * Encrypt sensitive data
     */
    public static function encryptData(array $data): string
    {
        return Crypt::encryptString(json_encode($data));
    }

    /**
     * Decrypt sensitive data
     */
    public static function decryptData(string $encrypted): array
    {
        try {
            return json_decode(Crypt::decryptString($encrypted), true) ?? [];
        } catch (\Exception $e) {
            return [];
        }
    }

    /**
     * Log an action with PII detection and optional encryption.
     */
    public static function log(
        string $action,
        Model $model,
        ?array $oldValues = null,
        ?array $newValues = null,
        ?Request $request = null,
        array $options = []
    ): self {
        $request = $request ?? request();

        // Detect PII
        $piiOld = $oldValues ? self::detectPII($oldValues) : [];
        $piiNew = $newValues ? self::detectPII($newValues) : [];
        $piiFields = array_unique(array_merge($piiOld, $piiNew));
        $containsPII = !empty($piiFields);

        // Prepare data
        $encryptedOld = null;
        $encryptedNew = null;
        $isEncrypted = $options['encrypt'] ?? $containsPII;

        if ($isEncrypted) {
            // Store encrypted and mask plaintext
            if ($oldValues) {
                $encryptedOld = self::encryptData($oldValues);
                $oldValues = self::maskPII($oldValues, $piiFields);
            }
            if ($newValues) {
                $encryptedNew = self::encryptData($newValues);
                $newValues = self::maskPII($newValues, $piiFields);
            }
        }

        // Determine category
        $category = $options['category'] ?? self::detectCategory($action, $model);
        $severity = $options['severity'] ?? self::SEVERITY_INFO;

        // Calculate expiry (default 90 days for PII, 365 for others)
        $expiryDays = $containsPII ? 90 : 365;
        $expiresAt = $options['expires_at'] ?? now()->addDays($expiryDays);

        return self::create([
            'user_id' => auth()->id(),
            'action' => $action,
            'category' => $category,
            'severity' => $severity,
            'auditable_type' => get_class($model),
            'auditable_id' => $model->getKey(),
            'old_values' => $oldValues,
            'new_values' => $newValues,
            'encrypted_old_values' => $encryptedOld,
            'encrypted_new_values' => $encryptedNew,
            'is_encrypted' => $isEncrypted,
            'ip_address' => $request->ip(),
            'user_agent' => $request->userAgent(),
            'session_id' => session()->getId(),
            'contains_pii' => $containsPII,
            'pii_fields' => $piiFields,
            'expires_at' => $expiresAt,
            'requires_approval' => $options['requires_approval'] ?? false,
        ]);
    }

    /**
     * Auto-detect category based on action and model
     */
    protected static function detectCategory(string $action, Model $model): string
    {
        $modelClass = get_class($model);
        
        if (str_contains($modelClass, 'Order')) {
            return self::CATEGORY_ORDER;
        }
        if (str_contains($modelClass, 'Payment') || str_contains($action, 'payment')) {
            return self::CATEGORY_PAYMENT;
        }
        if (str_contains($modelClass, 'User')) {
            return self::CATEGORY_USER;
        }
        if (str_contains($modelClass, 'Product')) {
            return self::CATEGORY_PRODUCT;
        }
        if (str_contains($action, 'login') || str_contains($action, 'logout') || str_contains($action, 'auth')) {
            return self::CATEGORY_AUTH;
        }
        if (str_contains($action, 'security') || str_contains($action, 'permission')) {
            return self::CATEGORY_SECURITY;
        }

        return self::CATEGORY_GENERAL;
    }

    /**
     * Get decrypted values (requires permission check)
     */
    public function getDecryptedOldValues(bool $checkPermission = true): array
    {
        if ($checkPermission && !auth()->user()?->hasPermission('audit.view_pii')) {
            return $this->old_values ?? [];
        }

        if ($this->is_encrypted && $this->encrypted_old_values) {
            // Mark as accessed
            $this->update(['pii_accessed' => true]);
            return self::decryptData($this->encrypted_old_values);
        }

        return $this->old_values ?? [];
    }

    /**
     * Get decrypted values (requires permission check)
     */
    public function getDecryptedNewValues(bool $checkPermission = true): array
    {
        if ($checkPermission && !auth()->user()?->hasPermission('audit.view_pii')) {
            return $this->new_values ?? [];
        }

        if ($this->is_encrypted && $this->encrypted_new_values) {
            // Mark as accessed
            $this->update(['pii_accessed' => true]);
            return self::decryptData($this->encrypted_new_values);
        }

        return $this->new_values ?? [];
    }

    /**
     * Log a product change.
     */
    public static function logProductChange(Product $product, string $action, array $oldValues, array $newValues): self
    {
        return self::log(
            "product.{$action}",
            $product,
            $oldValues,
            $newValues,
            null,
            ['category' => self::CATEGORY_PRODUCT]
        );
    }

    /**
     * Log an order status change.
     */
    public static function logOrderStatusChange(Order $order, string $oldStatus, string $newStatus): self
    {
        return self::log(
            'order.status_change',
            $order,
            ['status' => $oldStatus],
            ['status' => $newStatus],
            null,
            ['category' => self::CATEGORY_ORDER]
        );
    }

    /**
     * Log a security event
     */
    public static function logSecurityEvent(
        string $action,
        ?Model $model = null,
        array $data = [],
        string $severity = self::SEVERITY_WARNING
    ): self {
        $model = $model ?? new User(['id' => auth()->id() ?? 0]);
        
        return self::log(
            $action,
            $model,
            null,
            $data,
            null,
            [
                'category' => self::CATEGORY_SECURITY,
                'severity' => $severity,
            ]
        );
    }

    // Scopes
    public function scopeContainsPii($query)
    {
        return $query->where('contains_pii', true);
    }

    public function scopeBySeverity($query, string $severity)
    {
        return $query->where('severity', $severity);
    }

    public function scopeByCategory($query, string $category)
    {
        return $query->where('category', $category);
    }

    public function scopeExpired($query)
    {
        return $query->where('expires_at', '<', now());
    }

    public function scopeNotArchived($query)
    {
        return $query->where('is_archived', false);
    }

    public function scopePendingApproval($query)
    {
        return $query->where('requires_approval', true)
                     ->whereNull('approved_at');
    }
}
