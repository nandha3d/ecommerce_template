<?php
declare(strict_types=1);

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateSystemSettingsRequest;
use App\Services\SystemSettingService;
use App\Traits\StandardizesApiResponse;
use Core\System\Models\SiteSetting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use App\Services\SecurityAuditService;

class SystemSettingController extends Controller
{
    use StandardizesApiResponse;

    public function __construct(
        private SystemSettingService $settingService,
        private SecurityAuditService $auditService
    ) {}

    /**
     * Get settings by group.
     */
    public function index(Request $request): JsonResponse
    {
        $query = SiteSetting::query();

        if ($request->has('group')) {
            $query->where('group', $request->group);
        }

        $settings = $query->orderBy('group')->orderBy('key')->get();

        return $this->success($settings, 'Settings retrieved successfully');
    }

    /**
     * Update settings in bulk.
     * Expected payload: { settings: { 'key': 'value', ... } }
     */
    public function update(UpdateSystemSettingsRequest $request): JsonResponse
    {
        try {
            $this->settingService->bulkUpdate($request->validated()['settings']);

            return $this->success(null, 'Settings updated successfully');
        } catch (\Exception $e) {
            return $this->error('Failed to update settings: ' . $e->getMessage(), 500);
        }
    }

    /**
     * Clear settings cache.
     */
    public function clearCache(): JsonResponse
    {
        $this->settingService->clearCache();
        return $this->success(null, 'Settings cache cleared successfully');
    }
}
