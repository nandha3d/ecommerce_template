<?php
declare(strict_types=1);

namespace App\Services;

use Core\System\Models\SiteSetting;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use App\Services\SecurityAuditService;

class SystemSettingService
{
    public function __construct(
        private SecurityAuditService $auditService
    ) {}
    protected const CACHE_KEY = 'system_settings.all';
    protected const PUBLIC_CACHE_KEY = 'system_settings.public';

    /**
     * Get a setting value by key, with default fallback
     */
    public function get(string $key, $default = null)
    {
        $settings = $this->getAllCached();
        return $settings[$key] ?? $default;
    }

    /**
     * Set a setting value
     */
    public function set(string $key, $value): void
    {
        $setting = SiteSetting::where('key', $key)->first();
        
        if ($setting) {
            $setting->value = $value;
            $setting->save();
        } else {
            // Determine type from value if possible, or default to string
            $type = 'string';
            if (is_int($value)) $type = 'integer';
            if (is_bool($value)) $type = 'boolean';
            if (is_array($value)) $type = 'json';
            
            $setting = SiteSetting::create([
                'key' => $key,
                'value' => $value,
                'group' => 'general', // Default group
            ]);
        }

        $this->auditService->log('system_setting_update', $setting, ['new_value' => $value]);
        $this->clearCache();
    }

    /**
     * Update settings in bulk
     */
    public function bulkUpdate(array $settings): void
    {
        DB::transaction(function () use ($settings) {
            foreach ($settings as $key => $value) {
                $this->set((string)$key, $value);
            }
        });
        
        $this->auditService->log('system_settings_bulk_update', null, ['count' => count($settings)]);
    }

    /**
     * Get all public settings (safe for frontend)
     */
    public function getPublicSettings(): array
    {
        return Cache::rememberForever(self::PUBLIC_CACHE_KEY, function () {
            return SiteSetting::where('is_public', true)
                ->get()
                ->mapWithKeys(function ($item) {
                    return [$item->key => $item->value];
                })
                ->toArray();
        });
    }

    /**
     * Get all settings from cache or DB
     */
    protected function getAllCached(): array
    {
        return Cache::rememberForever(self::CACHE_KEY, function () {
            return SiteSetting::all()
                ->mapWithKeys(function ($item) {
                    return [$item->key => $item->value];
                })
                ->toArray();
        });
    }

    /**
     * Clear settings cache
     */
    public function clearCache(): void
    {
        Cache::forget(self::CACHE_KEY);
        Cache::forget(self::PUBLIC_CACHE_KEY);
    }
}
