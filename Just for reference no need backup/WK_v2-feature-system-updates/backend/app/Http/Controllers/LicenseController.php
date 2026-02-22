<?php

namespace App\Http\Controllers;

use App\Models\ModuleLicense;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class LicenseController extends Controller
{
    /**
     * Get all module licenses (IT users only)
     */
    public function index(): JsonResponse
    {
        $licenses = ModuleLicense::with('activatedByUser:id,name,email')
            ->orderBy('module_name')
            ->get()
            ->map(function ($license) {
                return [
                    'id' => $license->id,
                    'module_key' => $license->module_key,
                    'module_name' => $license->module_name,
                    'description' => $license->description,
                    'is_active' => $license->is_active,
                    'is_valid' => $license->isValid(),
                    'license_key' => $license->license_key ? '****' . substr($license->license_key, -4) : null,
                    'activated_at' => $license->activated_at?->toIso8601String(),
                    'expires_at' => $license->expires_at?->toIso8601String(),
                    'activated_by' => $license->activatedByUser ? [
                        'id' => $license->activatedByUser->id,
                        'name' => $license->activatedByUser->name,
                    ] : null,
                    'created_at' => $license->created_at->toIso8601String(),
                    'updated_at' => $license->updated_at->toIso8601String(),
                ];
            });

        return response()->json([
            'success' => true,
            'data' => [
                'licenses' => $licenses,
            ],
        ]);
    }

    /**
     * Get a single module license
     */
    public function show(ModuleLicense $license): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => [
                'license' => [
                    'id' => $license->id,
                    'module_key' => $license->module_key,
                    'module_name' => $license->module_name,
                    'description' => $license->description,
                    'is_active' => $license->is_active,
                    'is_valid' => $license->isValid(),
                    'license_key' => $license->license_key ? '****' . substr($license->license_key, -4) : null,
                    'activated_at' => $license->activated_at?->toIso8601String(),
                    'expires_at' => $license->expires_at?->toIso8601String(),
                    'activated_by' => $license->activatedByUser ? [
                        'id' => $license->activatedByUser->id,
                        'name' => $license->activatedByUser->name,
                    ] : null,
                ],
            ],
        ]);
    }

    /**
     * Activate a module license
     */
    public function activate(Request $request, ModuleLicense $license): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'license_key' => 'nullable|string|max:255',
            'expires_at' => 'nullable|date|after:today',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors(),
            ], 422);
        }

        $license->update([
            'is_active' => true,
            'activated_at' => now(),
            'activated_by' => auth()->id(),
            'license_key' => $request->license_key,
            'expires_at' => $request->expires_at,
        ]);

        return response()->json([
            'success' => true,
            'message' => "Module '{$license->module_name}' has been activated successfully.",
            'data' => [
                'license' => [
                    'id' => $license->id,
                    'module_key' => $license->module_key,
                    'module_name' => $license->module_name,
                    'is_active' => $license->is_active,
                    'is_valid' => $license->isValid(),
                    'activated_at' => $license->activated_at?->toIso8601String(),
                ],
            ],
        ]);
    }

    /**
     * Deactivate a module license
     */
    public function deactivate(ModuleLicense $license): JsonResponse
    {
        $license->update([
            'is_active' => false,
        ]);

        return response()->json([
            'success' => true,
            'message' => "Module '{$license->module_name}' has been deactivated.",
            'data' => [
                'license' => [
                    'id' => $license->id,
                    'module_key' => $license->module_key,
                    'module_name' => $license->module_name,
                    'is_active' => $license->is_active,
                ],
            ],
        ]);
    }

    /**
     * Create a new module license (IT users only)
     */
    public function store(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'module_key' => 'required|string|max:100|unique:module_licenses,module_key',
            'module_name' => 'required|string|max:255',
            'description' => 'nullable|string|max:1000',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors(),
            ], 422);
        }

        $license = ModuleLicense::create([
            'module_key' => $request->module_key,
            'module_name' => $request->module_name,
            'description' => $request->description,
            'is_active' => false,
        ]);

        return response()->json([
            'success' => true,
            'message' => "Module '{$license->module_name}' has been created.",
            'data' => [
                'license' => $license,
            ],
        ], 201);
    }

    /**
     * Public endpoint to check if a module is licensed/active
     * This is used by the frontend to show/hide module features
     */
    public function checkModule(string $moduleKey): JsonResponse
    {
        $isActive = ModuleLicense::isModuleActive($moduleKey);
        
        return response()->json([
            'success' => true,
            'data' => [
                'module_key' => $moduleKey,
                'is_active' => $isActive,
            ],
        ]);
    }

    /**
     * Get all active modules status (public)
     * Used by frontend to determine which features to show
     */
    public function status(): JsonResponse
    {
        $modules = ModuleLicense::select('module_key', 'module_name', 'is_active', 'expires_at')
            ->get()
            ->mapWithKeys(function ($license) {
                return [
                    $license->module_key => [
                        'name' => $license->module_name,
                        'is_active' => $license->isValid(),
                    ],
                ];
            });

        return response()->json([
            'success' => true,
            'data' => [
                'modules' => $modules,
            ],
        ]);
    }
}
