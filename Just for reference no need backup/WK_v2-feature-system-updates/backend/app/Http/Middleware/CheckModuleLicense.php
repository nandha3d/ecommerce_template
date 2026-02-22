<?php

namespace App\Http\Middleware;

use App\Models\ModuleLicense;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CheckModuleLicense
{
    /**
     * Handle an incoming request.
     * Checks if the specified module is licensed and active.
     */
    public function handle(Request $request, Closure $next, string $moduleKey): Response
    {
        if (!ModuleLicense::isModuleActive($moduleKey)) {
            return response()->json([
                'success' => false,
                'message' => 'This feature is not available. Module license is inactive.',
                'module' => $moduleKey,
                'licensed' => false,
            ], 403);
        }

        return $next($request);
    }
}
