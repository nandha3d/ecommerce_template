<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class HealthTest extends TestCase
{
    use RefreshDatabase;

    /**
     * @test PUB-01: Health check endpoint
     */
    public function test_health_check_returns_ok(): void
    {
        $response = $this->getJson('/api/health');

        $response->assertStatus(200)
            ->assertJson([
                'status' => 'ok',
            ]);
    }

    /**
     * @test PUB-02: Module status endpoint
     */
    public function test_module_status_returns_list(): void
    {
        $response = $this->getJson('/api/modules/status');

        $response->assertStatus(200)
            ->assertJsonStructure([
                'success',
                'data' => [
                    'modules'
                ]
            ]);
    }

    /**
     * @test PUB-03: Check specific module status
     */
    public function test_check_specific_module_status(): void
    {
        // Seed a test module if not exists
        \App\Models\ModuleLicense::firstOrCreate(
            ['module_key' => 'track_order'],
            [
                'module_name' => 'Order Tracking',
                'is_active' => true,
            ]
        );

        // Check valid module
        $response = $this->getJson('/api/modules/track_order/check');
        $response->assertStatus(200)
            ->assertJsonStructure([
                'success',
                'data' => [
                    'module_key',
                    'is_active',
                ]
            ]);

        // Check invalid module (should return active=false, not 404 based on controller logic usually, but let's check controller)
        // Controller uses isModuleActive which returns false if not found.
        // It returns 200 with is_active: false usually. 
        // Wait, let me check the controller again.
        // public function checkModule(string $moduleKey): JsonResponse { ... return response()->json([... 'is_active' => $isActive ...]); }
        // It does NOT return 404. It returns 200 with is_active=false.

        $response = $this->getJson('/api/modules/invalid_module_key/check');
        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
                'data' => [
                    'is_active' => false,
                ]
            ]);
    }
}
