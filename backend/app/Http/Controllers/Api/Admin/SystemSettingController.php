<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use App\Models\SystemSetting;

class SystemSettingController extends Controller
{
    /**
     * Get settings by group.
     */
    public function index(Request $request): JsonResponse
    {
        $query = SystemSetting::query();

        if ($request->has('group')) {
            $query->where('group', $request->group);
        }

        $settings = $query->get();

        return response()->json([
            'success' => true,
            'data' => $settings
        ]);
    }

    /**
     * Update settings in bulk.
     * Expected payload: { settings: { 'key': 'value', ... } }
     */
    public function update(Request $request): JsonResponse
    {
        $request->validate([
            'settings' => 'required|array',
        ]);

        try {
            DB::beginTransaction();

            $settings = $request->input('settings');
            
            \Log::info('Updating system settings', ['count' => count($settings), 'keys' => array_keys($settings)]);

            foreach ($settings as $key => $value) {
                // Ensure key is a string
                $key = (string)$key;
                
                // Determine a basic group if the setting doesn't exist yet
                $group = 'general';
                if (str_starts_with($key, 'site.')) $group = 'general';
                elseif (str_starts_with($key, 'store.')) $group = 'general';
                elseif (str_starts_with($key, 'inventory.')) $group = 'inventory';
                
                $setting = SystemSetting::where('key', $key)->first();
                if ($setting) {
                    $setting->update(['value' => $value]);
                } else {
                    SystemSetting::create([
                        'key' => $key,
                        'value' => $value,
                        'group' => $group
                    ]);
                }
            }

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Settings updated successfully'
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Failed to update settings: ' . $e->getMessage()
            ], 500);
        }
    }
}
