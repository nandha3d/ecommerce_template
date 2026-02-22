<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * CheckPermission Middleware
 * 
 * Checks if the authenticated user has the required permission(s).
 * Usage in routes: ->middleware('permission:orders.view')
 *                  ->middleware('permission:orders.view,orders.edit')  // Any of these
 *                  ->middleware('permission:orders.view&orders.edit')  // All of these
 */
class CheckPermission
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next, string ...$permissions): Response
    {
        $user = auth()->user();

        if (!$user) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthenticated',
            ], 401);
        }

        // Parse permissions - if any permission contains '&', user needs ALL of them
        // If multiple permissions separated by comma, user needs ANY of them
        foreach ($permissions as $permission) {
            if (str_contains($permission, '&')) {
                // User needs ALL permissions
                $requiredAll = explode('&', $permission);
                if ($user->hasAllPermissions($requiredAll)) {
                    return $next($request);
                }
            } else {
                // User needs this ONE permission
                if ($user->hasPermission($permission)) {
                    return $next($request);
                }
            }
        }

        return response()->json([
            'success' => false,
            'message' => 'Access denied. You do not have the required permissions.',
            'required_permissions' => $permissions,
        ], 403);
    }
}
