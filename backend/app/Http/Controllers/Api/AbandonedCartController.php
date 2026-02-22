<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\AbandonedCartService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AbandonedCartController extends Controller
{
    protected AbandonedCartService $abandonedCartService;

    public function __construct(AbandonedCartService $abandonedCartService)
    {
        $this->abandonedCartService = $abandonedCartService;
    }

    /**
     * Recover a cart using a recovery token.
     */
    public function recover(Request $request): JsonResponse
    {
        $token = $request->query('token');
        \Log::info("Cart recovery attempt", ['token' => $token]);

        if (!$token) {
            return $this->validationError('Recovery token is required.');
        }

        $cart = $this->abandonedCartService->recoverByToken($token);

        if (!$cart) {
            \Log::warning("Cart recovery failed: Token not found or invalid", ['token' => $token]);
            return $this->notFound('Invalid or expired recovery token.');
        }

        \Log::info("Cart recovered successfully", ['cart_id' => $cart->id, 'token' => $token]);
        
        return $this->success([
            'cart_id' => $cart->id,
            'session_id' => $cart->session_id,
        ], 'Cart recovered successfully.');
    }
}
