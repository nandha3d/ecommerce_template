<?php
declare(strict_types=1);

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\SecurityAuditService;
use App\Traits\StandardizesApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Tymon\JWTAuth\Facades\JWTAuth;

use App\Http\Requests\Auth\RegisterRequest;
use App\Http\Requests\Auth\LoginRequest;

class AuthController extends Controller
{
    use StandardizesApiResponse;

    public function __construct(
        private SecurityAuditService $auditService
    ) {}

    /**
     * Register a new user.
     */
    public function register(RegisterRequest $request): JsonResponse
    {
        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'role' => 'customer',
        ]);

        $token = JWTAuth::fromUser($user);
        $refreshToken = JWTAuth::claims(['refresh' => true])->fromUser($user);

        $this->auditService->log('user_registered', $user, [
            'email' => $user->email,
            'ip' => request()->ip()
        ]);

        return $this->success([
            'user' => $user,
            'tokens' => [
                'access_token' => $token,
                'refresh_token' => $refreshToken,
                'token_type' => 'Bearer',
                'expires_in' => config('jwt.ttl') * 60,
            ],
        ], 'User registered successfully', 201);
    }

    /**
     * Login user.
     */
    public function login(LoginRequest $request): JsonResponse
    {
        $credentials = $request->only(['email', 'password']);
        $remember = $request->boolean('remember');
        
        // Handle Remember Me TTL persistence
        $guard = auth('api');
        if ($remember) {
            $ttl = (int) config('jwt.remember_ttl', 20160);
            $guard->setTTL($ttl);
        } else {
            $ttl = (int) config('jwt.ttl', 60);
            $guard->setTTL($ttl);
        }

        if (!$token = $guard->attempt($credentials)) {
            $this->auditService->log('login_failed', null, [
                'email' => $credentials['email'] ?? 'unknown',
                'ip' => $request->ip()
            ]);
            return $this->error('Invalid credentials', 401);
        }

        $user = auth()->user();
        $refreshToken = JWTAuth::claims(['refresh' => true])->fromUser($user);

        $this->auditService->log('login_success', $user, [
            'remember' => $remember,
            'ip' => $request->ip()
        ]);

        return $this->success([
            'user' => $user,
            'tokens' => [
                'access_token' => $token,
                'refresh_token' => $refreshToken,
                'token_type' => 'Bearer',
                'expires_in' => $guard->factory()->getTTL() * 60,
            ],
        ], 'Login successful');
    }

    /**
     * Logout user.
     */
    public function logout(): JsonResponse
    {
        try {
            $user = auth()->user();
            JWTAuth::invalidate(JWTAuth::getToken());
            
            if ($user) {
                $this->auditService->log('logout_success', $user, [
                    'ip' => request()->ip()
                ]);
            }

            return $this->success(null, 'Successfully logged out');
        } catch (\Exception $e) {
            return $this->error('Failed to logout: ' . $e->getMessage(), 500);
        }
    }

    /**
     * Refresh token.
     */
    public function refresh(): JsonResponse
    {
        try {
            $token = JWTAuth::refresh(JWTAuth::getToken());
            $user = auth()->user();
            $refreshToken = JWTAuth::claims(['refresh' => true])->fromUser($user);

            return $this->success([
                'tokens' => [
                    'access_token' => $token,
                    'refresh_token' => $refreshToken,
                    'token_type' => 'Bearer',
                    'expires_in' => config('jwt.ttl') * 60,
                ],
            ], 'Token refreshed successfully');
        } catch (\Exception $e) {
            return $this->error('Token refresh failed', 401);
        }
    }

    /**
     * Get authenticated user.
     */
    public function me(): JsonResponse
    {
        return $this->success(auth()->user(), 'User profile retrieved');
    }

    /**
     * Update profile.
     */
    public function updateProfile(Request $request): JsonResponse
    {
        $user = auth()->user();
        if (!$user) return $this->error('Unauthorized', 401);

        $validated = $request->validate([
            'name' => 'sometimes|string|max:255',
            'phone' => 'sometimes|string|max:20',
        ]);

        $user->update($validated);

        $this->auditService->log('profile_updated', $user, [
            'updated_fields' => array_keys($validated)
        ]);

        return $this->success($user, 'Profile updated successfully');
    }

    /**
     * Change password.
     */
    public function changePassword(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'current_password' => 'required',
            'password' => 'required|min:8|confirmed',
        ]);

        $user = auth()->user();
        if (!$user) return $this->error('Unauthorized', 401);

        if (!Hash::check($validated['current_password'], $user->password)) {
            return $this->error('Current password is incorrect', 400);
        }

        $user->update([
            'password' => Hash::make($validated['password']),
            'password_changed_at' => now(),
        ]);

        $this->auditService->log('password_changed', $user);

        return $this->success(null, 'Password changed successfully');
    }
}
