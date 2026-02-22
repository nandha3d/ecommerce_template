<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Symfony\Component\HttpFoundation\Response;

/**
 * Rate limiting middleware specifically for payment endpoints.
 * More aggressive than default rate limiting to prevent abuse.
 */
class PaymentRateLimiter
{
    /**
     * Handle an incoming request.
     */
    public function handle(Request $request, Closure $next, string $type = 'checkout'): Response
    {
        $key = $this->resolveRequestKey($request, $type);
        $limits = $this->getLimits($type);

        if (RateLimiter::tooManyAttempts($key, $limits['max_attempts'])) {
            $seconds = RateLimiter::availableIn($key);
            
            return response()->json([
                'success' => false,
                'message' => 'Too many payment attempts. Please try again later.',
                'retry_after' => $seconds,
                'error_code' => 'RATE_LIMITED',
            ], 429)->header('Retry-After', $seconds);
        }

        RateLimiter::hit($key, $limits['decay_seconds']);

        $response = $next($request);

        // Add rate limit headers
        $response->headers->set('X-RateLimit-Limit', $limits['max_attempts']);
        $response->headers->set('X-RateLimit-Remaining', RateLimiter::remaining($key, $limits['max_attempts']));

        return $response;
    }

    /**
     * Generate unique key for rate limiting
     */
    protected function resolveRequestKey(Request $request, string $type): string
    {
        // Combine IP + user ID (if authenticated) + endpoint type
        $ip = $request->ip();
        $userId = auth()->id() ?? 'guest';
        $deviceFingerprint = $request->header('X-Device-Fingerprint', 'unknown');

        return "payment_rate:{$type}:{$ip}:{$userId}:{$deviceFingerprint}";
    }

    /**
     * Get rate limits for different endpoint types
     */
    protected function getLimits(string $type): array
    {
        return match ($type) {
            'checkout_init' => [
                'max_attempts' => 5,      // 5 checkout initiations
                'decay_seconds' => 300,   // per 5 minutes
            ],
            'checkout_verify' => [
                'max_attempts' => 10,     // 10 verification attempts
                'decay_seconds' => 300,   // per 5 minutes
            ],
            'refund' => [
                'max_attempts' => 3,      // 3 refund requests
                'decay_seconds' => 3600,  // per hour
            ],
            default => [
                'max_attempts' => 20,
                'decay_seconds' => 60,
            ],
        };
    }
}
