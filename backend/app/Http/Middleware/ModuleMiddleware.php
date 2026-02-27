<?php

declare(strict_types=1);

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class ModuleMiddleware
{
    /**
     * Handle an incoming request.
     *
     * @param  \Illuminate\Http\Request  $request
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     * @param  string  $module
     * @return \Symfony\Component\HttpFoundation\Response
     */
    public function handle(Request $request, Closure $next, ...$modules): Response
    {
        $user = auth('api')->user();

        \Log::info('ModuleMiddleware Check', [
            'user_id' => $user?->id,
            'role' => $user?->role,
            'user_modules' => $user?->modules,
            'required_modules' => $modules,
            'path' => $request->path()
        ]);

        if (!$user) {
            return response()->json(['message' => 'Unauthorized'], 401);
        }

        // Super Admin has access to all modules
        if ($user->role === 'super_admin') {
            return $next($request);
        }

        // Check if the user has a specific modules list defined
        if (is_array($user->modules) && !empty($user->modules)) {
            $hasAccess = false;
            
            foreach ($modules as $module) {
                if (in_array(trim($module), $user->modules)) {
                    $hasAccess = true;
                    break;
                }
            }

            if (!$hasAccess) {
                return response()->json([
                    'message' => 'Forbidden: This module is disabled for your account.',
                    'required_one_of' => implode(', ', $modules)
                ], 403);
            }
        }

        // Note: For users without a 'modules' override, we rely on the RoleMiddleware 
        // which should be applied in conjunction or previously.
        // This middleware specifically enforces the 'modules' column override.

        return $next($request);
    }
}
