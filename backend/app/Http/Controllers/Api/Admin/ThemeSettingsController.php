<?php
declare(strict_types=1);

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateThemeRequest;
use App\Services\ThemeService;
use App\Repositories\ThemeRepositoryInterface;
use App\Traits\StandardizesApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use App\Services\SecurityAuditService;

class ThemeSettingsController extends Controller
{
    use StandardizesApiResponse;

    /**
     * Theme keys that can be stored and are public
     */
    protected array $themeKeys = [
        'theme.preset_id',
        'theme.primary',
        'theme.bg',
        'theme.surface',
        'theme.border',
        'theme.text',
        'theme.muted',
    ];

    /**
     * Default theme (Rose Quartz preset)
     */
    protected array $defaults = [
        'theme.preset_id' => 'rose',
        'theme.primary' => '#e11d7c',
        'theme.bg' => '#fff7fb',
        'theme.surface' => '#ffffff',
        'theme.border' => '#f1dbe8',
        'theme.text' => '#2a0f1d',
        'theme.muted' => '#6e4a5a',
    ];

    public function __construct(
        private ThemeService $themeService,
        private ThemeRepositoryInterface $themeRepository,
        private SecurityAuditService $auditService
    ) {}

    /**
     * Get current theme settings
     */
    public function index(): JsonResponse
    {
        $settings = $this->themeRepository->getSettings($this->themeKeys);

        // Merge with defaults for any missing keys
        $theme = array_merge($this->defaults, $settings->toArray());

        return $this->success($theme, 'Theme settings retrieved successfully');
    }

    /**
     * Update theme settings
     */
    public function update(UpdateThemeRequest $request): JsonResponse
    {
        $themeSettings = [];
        foreach ($request->validated() as $key => $value) {
            if ($value !== null) {
                $themeSettings['theme.' . $key] = $value;
            }
        }

        if (empty($themeSettings)) {
            return $this->error('No settings provided to update', 422);
        }

        $updated = $this->themeService->updateTheme($themeSettings);

        return $this->success($updated, 'Theme settings updated successfully');
    }

    /**
     * Reset theme to defaults
     */
    public function reset(): JsonResponse
    {
        $this->themeService->resetTheme($this->defaults);

        return $this->success($this->defaults, 'Theme reset to defaults successfully');
    }
}
