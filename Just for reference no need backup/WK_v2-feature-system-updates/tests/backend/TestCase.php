<?php

namespace Tests;

use App\Models\User;
use Illuminate\Foundation\Testing\TestCase as BaseTestCase;
use Tymon\JWTAuth\Facades\JWTAuth;

abstract class TestCase extends BaseTestCase
{
    use CreatesApplication;

    /**
     * Override actingAs to use JWT token for API guard.
     */
    public function actingAs($user, $guard = null)
    {
        // For API/JWT auth, set the Authorization header with JWT token
        $token = JWTAuth::fromUser($user);
        $this->withHeader('Authorization', 'Bearer ' . $token);
        
        // Also call parent to set auth state
        return parent::actingAs($user, $guard ?? 'api');
    }
}
