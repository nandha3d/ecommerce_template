<?php
declare(strict_types=1);

namespace App\Services;

use App\Repositories\ThemeRepositoryInterface;
use App\Services\SecurityAuditService;

class ThemeService
{
    public function __construct(
        private ThemeRepositoryInterface $themeRepository,
        private SecurityAuditService $auditService
    ) {}

    public function updateTheme(array $settings): array
    {
        $this->themeRepository->updateBulk($settings);
        $this->auditService->log('theme_settings_update', null, [
            'theme' => 'Theme',
            'updated_keys' => array_keys($settings)
        ]);

        return $settings;
    }

    public function resetTheme(array $defaults): void
    {
        $this->themeRepository->updateBulk($defaults);
        $this->auditService->log('theme_settings_reset', null, [
            'theme' => 'Theme',
            'keys' => array_keys($defaults)
        ]);
    }
}
