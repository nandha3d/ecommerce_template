<?php

namespace App\Http\Controllers;

use App\Http\Requests\LoginRequest;
use App\Http\Requests\RegisterRequest;
use App\Http\Requests\UpdatePasswordRequest;
use App\Http\Requests\UpdateProfileRequest;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Tymon\JWTAuth\Facades\JWTAuth;
use Tymon\JWTAuth\Exceptions\JWTException;

class AuthController extends Controller
{
    /**
     * Register a new user.
     */
    public function register(RegisterRequest $request): JsonResponse
    {
        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'phone' => $request->phone,
            'password' => Hash::make($request->password),
        ]);

        $token = JWTAuth::fromUser($user);

        return $this->respondWithToken($token, $user, 'Registration successful', 201);
    }

    /**
     * Login user and return JWT token.
     */
    public function login(LoginRequest $request): JsonResponse
    {
        $credentials = $request->only('email', 'password');

        if (!$token = JWTAuth::attempt($credentials)) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid credentials',
            ], 401);
        }

        $user = auth()->user();

        return $this->respondWithToken($token, $user, 'Login successful');
    }

    /**
     * Refresh the JWT token.
     */
    public function refresh(Request $request): JsonResponse
    {
        try {
            // Get refresh token from httpOnly cookie
            $refreshToken = $request->cookie('refresh_token');

            if (!$refreshToken) {
                return response()->json([
                    'success' => false,
                    'message' => 'Refresh token not found',
                ], 401);
            }

            $token = JWTAuth::setToken($refreshToken)->refresh();
            $user = JWTAuth::setToken($token)->toUser();

            return $this->respondWithToken($token, $user, 'Token refreshed');
        } catch (JWTException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Could not refresh token',
            ], 401);
        }
    }

    /**
     * Logout user (invalidate token).
     */
    public function logout(): JsonResponse
    {
        try {
            JWTAuth::invalidate(JWTAuth::getToken());

            $cookie = cookie()->forget('refresh_token');

            return response()->json([
                'success' => true,
                'message' => 'Successfully logged out',
            ])->withCookie($cookie);
        } catch (JWTException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to logout',
            ], 500);
        }
    }

    /**
     * Get the authenticated user.
     */
    public function me(): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => [
                'user' => auth()->user(),
            ],
        ]);
    }

    /**
     * Get user profile with additional data.
     */
    public function profile(): JsonResponse
    {
        $user = auth()->user();
        $user->load([
            'addresses',
            'orders' => function ($query) {
                $query->latest()->limit(5);
            }
        ]);

        return response()->json([
            'success' => true,
            'data' => [
                'user' => $user,
            ],
        ]);
    }

    /**
     * Update user profile.
     */
    public function updateProfile(UpdateProfileRequest $request): JsonResponse
    {
        $user = auth()->user();

        // Security Check: If email or phone is changing, require current_password
        if (
            ($request->has('email') && $request->email !== $user->email) ||
            ($request->has('phone') && $request->phone !== $user->phone)
        ) {
            if (!$request->has('current_password') || !Hash::check($request->current_password, $user->password)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Current password is required to update sensitive information',
                ], 423); // 423 Locked (Custom usage for Re-Auth required) or 403
            }
        }

        $user->update($request->only(['name', 'phone', 'email']));

        return response()->json([
            'success' => true,
            'message' => 'Profile updated successfully',
            'data' => [
                'user' => $user->fresh(),
            ],
        ]);
    }

    /**
     * Update user password.
     */
    public function updatePassword(UpdatePasswordRequest $request): JsonResponse
    {
        $user = auth()->user();

        if (!Hash::check($request->current_password, $user->password)) {
            return response()->json([
                'success' => false,
                'message' => 'Current password is incorrect',
            ], 422);
        }

        $user->update([
            'password' => Hash::make($request->new_password),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Password updated successfully',
        ]);
    }

    /**
     * Return response with token.
     */
    protected function respondWithToken(string $token, User $user, string $message, int $status = 200): JsonResponse
    {
        $ttl = (int) config('jwt.ttl');
        $refreshTtl = (int) config('jwt.refresh_ttl');

        // Use the same token as refresh token stored in cookie
        // The cookie will have a longer expiry, and refresh endpoint will handle re-issuing
        $isProduction = app()->environment('production');

        $cookie = cookie(
            'refresh_token',
            $token,
            $refreshTtl, // cookie expiry in minutes
            '/',
            null,
            $isProduction, // Secure: true in production (HTTPS required)
            true, // httpOnly
            false,
            $isProduction ? 'Strict' : 'Lax' // Strict in production, Lax in dev
        );

        return response()->json([
            'success' => true,
            'message' => $message,
            'data' => [
                'user' => $user,
                'access_token' => $token,
                'token_type' => 'bearer',
                'expires_in' => $ttl * 60, // seconds
            ],
        ], $status)->withCookie($cookie);
    }
}
