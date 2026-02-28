<?php
declare(strict_types=1);

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Module;
use App\Services\ModuleManager;
use App\Services\SecurityAuditService;
use App\Traits\StandardizesApiResponse;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class ModuleController extends Controller
{
    use StandardizesApiResponse;

    public function __construct(
        private ModuleManager $moduleManager,
        private SecurityAuditService $auditService
    ) {}

    /**
     * Get all modules
     */
    public function index(): JsonResponse
    {
        $modules = $this->moduleManager->all();

        return $this->success([
            'modules' => $modules,
            'features' => $this->moduleManager->getFeatureFlags(),
        ], 'Modules retrieved successfully');
    }

    /**
     * Get feature flags (for frontend)
     */
    public function features(): JsonResponse
    {
        return $this->success($this->moduleManager->getFeatureFlags(), 'Features retrieved successfully');
    }

    /**
     * Toggle module active state
     */
    public function toggle(string $slug): JsonResponse
    {
        try {
            $result = $this->moduleManager->toggle($slug);
            $module = Module::where('slug', $slug)->first();

            if ($result['success'] ?? false) {
                $this->auditService->log('module_toggle', $module, [
                    'slug' => $slug,
                    'is_active' => $result['is_active'],
                    'updated_by' => auth()->id()
                ]);
                return $this->success($module, $result['message']);
            }

            return $this->error($result['message'] ?? 'Failed to toggle module', 400);
        } catch (\Exception $e) {
            return $this->error($e->getMessage(), 400);
        }
    }

    /**
     * Update module configuration
     */
    public function updateConfig(Request $request, string $slug): JsonResponse
    {
        $validated = $request->validate([
            'config' => 'required|array',
        ]);

        try {
            $this->moduleManager->updateConfig($slug, $validated['config']);
            $module = Module::where('slug', $slug)->first();

            $this->auditService->log('module_config_updated', $module, [
                'slug' => $slug,
                'updated_fields' => array_keys($validated['config']),
                'updated_by' => auth()->id()
            ]);

            return $this->success($module, 'Configuration updated successfully');
        } catch (\Exception $e) {
            return $this->error($e->getMessage(), 400);
        }
    }
}
