<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class ITMiddleware
{
    /**
     * Handle an incoming request.
     * Only allows IT users to access the route.
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = auth()->user();

        if (!$user || $user->role !== 'it') {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized. IT access required.',
            ], 403);
        }

        return $next($request);
    }
}
