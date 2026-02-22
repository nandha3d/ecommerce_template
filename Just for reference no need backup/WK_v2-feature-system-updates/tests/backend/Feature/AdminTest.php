<?php

namespace Tests\Feature;

use App\Models\Product;
use App\Models\User;
use App\Models\Category;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Admin Tests - Covers TC-ADM-01 through TC-ADM-04
 */
class AdminTest extends TestCase
{
    use RefreshDatabase;

    protected User $admin;
    protected User $regularUser;
    protected Product $product;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seedData();
    }

    private function seedData(): void
    {
        $this->admin = User::factory()->create([
            'is_admin' => true,
            'role' => 'admin',
        ]);

        $this->regularUser = User::factory()->create([
            'is_admin' => false,
            'role' => 'customer',
        ]);

        $this->product = Product::create([
            'name' => 'Admin Test Product',
            'slug' => 'admin-test-product',
            'price' => 150,
            'stock' => 50,
            'is_active' => true,
            'sku' => 'ADM-001',
            'description' => 'Test product for admin',
            'gst_rate' => 5.00,
        ]);
    }

    /** @test TC-ADM-01: Admin can access dashboard */
    public function test_admin_can_access_dashboard(): void
    {
        $response = $this->actingAs($this->admin)->getJson('/api/admin/dashboard');

        $response->assertStatus(200)
            ->assertJsonPath('success', true);
    }

    /** @test TC-ADM-01: Regular user cannot access admin dashboard */
    public function test_regular_user_cannot_access_admin_dashboard(): void
    {
        $response = $this->actingAs($this->regularUser)->getJson('/api/admin/dashboard');

        $response->assertStatus(403);
    }

    /** @test TC-ADM-01: Guest cannot access admin dashboard */
    public function test_guest_cannot_access_admin_dashboard(): void
    {
        $response = $this->getJson('/api/admin/dashboard');

        $response->assertStatus(401);
    }

    /** @test TC-ADM-02: Admin can list products */
    public function test_admin_can_list_products(): void
    {
        $response = $this->actingAs($this->admin)->getJson('/api/admin/products');

        $response->assertStatus(200)
            ->assertJsonPath('success', true);
    }

    /** @test TC-ADM-02: Admin can create product */
    public function test_admin_can_create_product(): void
    {
        $response = $this->actingAs($this->admin)->postJson('/api/admin/products', [
            'name' => 'New Product',
            'slug' => 'new-product',
            'price' => 299,
            'stock' => 100,
            'sku' => 'NEW-001',
            'description' => 'A new product',
            'gst_rate' => 5.00,
            'is_active' => true,
        ]);

        $response->assertStatus(201)
            ->assertJsonPath('success', true);

        $this->assertDatabaseHas('products', ['sku' => 'NEW-001']);
    }

    /** @test TC-ADM-02: Admin can update product */
    public function test_admin_can_update_product(): void
    {
        $response = $this->actingAs($this->admin)->putJson("/api/admin/products/{$this->product->id}", [
            'name' => 'Updated Product Name',
            'price' => 175,
        ]);

        $response->assertStatus(200);
        $this->assertDatabaseHas('products', [
            'id' => $this->product->id,
            'name' => 'Updated Product Name',
        ]);
    }

    /** @test TC-ADM-02: Admin can delete product */
    public function test_admin_can_delete_product(): void
    {
        $response = $this->actingAs($this->admin)->deleteJson("/api/admin/products/{$this->product->id}");

        $response->assertStatus(200);
        // Product should be soft deleted or removed
        $this->assertDatabaseMissing('products', [
            'id' => $this->product->id,
            'deleted_at' => null,
        ]);
    }

    /** @test TC-ADM-02: Regular user cannot create product */
    public function test_regular_user_cannot_create_product(): void
    {
        $response = $this->actingAs($this->regularUser)->postJson('/api/admin/products', [
            'name' => 'Hacker Product',
            'slug' => 'hacker-product',
            'price' => 1,
            'stock' => 1000,
            'sku' => 'HACK-001',
            'description' => 'Unauthorized',
            'gst_rate' => 0,
        ]);

        $response->assertStatus(403);
    }

    /** @test TC-ADM-03: Admin can view orders */
    public function test_admin_can_view_all_orders(): void
    {
        $response = $this->actingAs($this->admin)->getJson('/api/admin/orders');

        $response->assertStatus(200)
            ->assertJsonPath('success', true);
    }

    /** @test TC-ADM-04: Admin can view users */
    public function test_admin_can_view_users(): void
    {
        $response = $this->actingAs($this->admin)->getJson('/api/admin/users');

        $response->assertStatus(200)
            ->assertJsonPath('success', true);
    }

    /** @test Product validation - missing required fields */
    public function test_product_creation_validation(): void
    {
        $response = $this->actingAs($this->admin)->postJson('/api/admin/products', [
            'name' => 'Incomplete Product',
            // Missing price, stock, sku
        ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['price', 'stock', 'sku']);
    }

    /** @test Product validation - duplicate SKU */
    public function test_product_duplicate_sku(): void
    {
        $response = $this->actingAs($this->admin)->postJson('/api/admin/products', [
            'name' => 'Duplicate SKU Product',
            'slug' => 'duplicate-sku',
            'price' => 100,
            'stock' => 10,
            'sku' => 'ADM-001', // Same as existing product
            'description' => 'Test',
            'gst_rate' => 5.00,
        ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['sku']);
    }

    /** @test Admin can toggle product status */
    public function test_admin_can_toggle_product_status(): void
    {
        $response = $this->actingAs($this->admin)->patchJson("/api/admin/products/{$this->product->id}/toggle-status");

        $response->assertStatus(200);
        $this->product->refresh();
        $this->assertFalse($this->product->is_active);
    }

    /** @test Admin can update stock */
    public function test_admin_can_update_stock(): void
    {
        $response = $this->actingAs($this->admin)->patchJson("/api/admin/products/{$this->product->id}/stock", [
            'stock' => 200,
        ]);

        $response->assertStatus(200);
        $this->assertDatabaseHas('products', [
            'id' => $this->product->id,
            'stock' => 200,
        ]);
    }
}
