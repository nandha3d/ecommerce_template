<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ModuleLicense extends Model
{
    use HasFactory;

    protected $fillable = [
        'module_key',
        'module_name',
        'description',
        'is_active',
        'license_key',
        'activated_at',
        'expires_at',
        'activated_by',
    ];

    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
            'activated_at' => 'datetime',
            'expires_at' => 'datetime',
        ];
    }

    /**
     * The user who activated this license
     */
    public function activatedByUser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'activated_by');
    }

    /**
     * Check if the module license is currently valid
     */
    public function isValid(): bool
    {
        if (!$this->is_active) {
            return false;
        }

        // Check if license has expired
        if ($this->expires_at && $this->expires_at->isPast()) {
            return false;
        }

        return true;
    }

    /**
     * Activate the module license
     */
    public function activate(?int $userId = null, ?string $licenseKey = null): void
    {
        $this->update([
            'is_active' => true,
            'activated_at' => now(),
            'activated_by' => $userId,
            'license_key' => $licenseKey,
        ]);
    }

    /**
     * Deactivate the module license
     */
    public function deactivate(): void
    {
        $this->update([
            'is_active' => false,
        ]);
    }

    /**
     * Check if a specific module is licensed and active
     */
    public static function isModuleActive(string $moduleKey): bool
    {
        $license = self::where('module_key', $moduleKey)->first();
        
        return $license && $license->isValid();
    }
}
