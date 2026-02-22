<?php

namespace App\Http\Controllers;

use App\Services\AbandonedCartService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class CartRecoveryController extends Controller
{
    public function __construct(
        private AbandonedCartService $abandonedCartService
    ) {}

    /**
     * Recover a cart using token
     * GET /api/cart/recover/{token}
     */
    public function recover(string $token): JsonResponse
    {
        $cart = $this->abandonedCartService->recoverCart($token);

        if (!$cart) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid or expired recovery link',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'Cart recovered successfully',
            'data' => [
                'cart_id' => $cart->id,
                'session_id' => $cart->session_id,
                'items_count' => $cart->items->count(),
                'subtotal' => $cart->subtotal,
                'total' => $cart->total,
            ],
        ]);
    }

    /**
     * Track email open (via tracking pixel)
     * GET /api/cart/email/track/{emailId}/open
     */
    public function trackOpen(int $emailId): \Illuminate\Http\Response
    {
        $this->abandonedCartService->trackEmailOpen($emailId);

        // Return 1x1 transparent GIF
        $gif = base64_decode('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7');
        
        return response($gif, 200, [
            'Content-Type' => 'image/gif',
            'Content-Length' => strlen($gif),
            'Cache-Control' => 'no-store, no-cache, must-revalidate',
        ]);
    }

    /**
     * Get abandoned cart recovery stats (admin)
     * GET /api/admin/abandoned-carts/stats
     */
    public function stats(Request $request): JsonResponse
    {
        $period = $request->get('period', 'month');
        $stats = $this->abandonedCartService->getStats($period);

        return response()->json([
            'success' => true,
            'data' => $stats,
        ]);
    }
}
