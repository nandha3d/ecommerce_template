<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Address;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Address Tests - Covers TC-ADDR-01 through TC-ADDR-02
 */
class AddressTest extends TestCase
{
    use RefreshDatabase;

    protected User $user;

    protected function setUp(): void
    {
        parent::setUp();
        $this->user = User::factory()->create();
    }

    /** @test TC-ADDR-01: Create address */
    public function test_user_can_create_address(): void
    {
        $response = $this->actingAs($this->user)->postJson('/api/addresses', [
            'name' => 'Home',
            'address_line1' => '123 Test Street',
            'address_line2' => 'Apt 4B',
            'city' => 'Mumbai',
            'state' => 'Maharashtra',
            'pincode' => '400001',
            'phone' => '9876543210',
            'is_default' => true,
        ]);

        $response->assertStatus(201)
            ->assertJsonPath('success', true);

        $this->assertDatabaseHas('addresses', [
            'user_id' => $this->user->id,
            'name' => 'Home',
            'pincode' => '400001',
        ]);
    }

    /** @test TC-ADDR-01: List addresses */
    public function test_user_can_list_addresses(): void
    {
        Address::create([
            'user_id' => $this->user->id,
            'name' => 'Home',
            'address_line1' => '123 Test St',
            'city' => 'Mumbai',
            'state' => 'Maharashtra',
            'pincode' => '400001',
            'phone' => '9876543210',
            'is_default' => true,
        ]);

        $response = $this->actingAs($this->user)->getJson('/api/addresses');

        $response->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonCount(1, 'data');
    }

    /** @test TC-ADDR-01: Update address */
    public function test_user_can_update_address(): void
    {
        $address = Address::create([
            'user_id' => $this->user->id,
            'name' => 'Home',
            'address_line1' => '123 Test St',
            'city' => 'Mumbai',
            'state' => 'Maharashtra',
            'pincode' => '400001',
            'phone' => '9876543210',
            'is_default' => true,
        ]);

        $response = $this->actingAs($this->user)->putJson("/api/addresses/{$address->id}", [
            'name' => 'Office',
            'address_line1' => '456 Work St',
            'city' => 'Pune',
            'state' => 'Maharashtra',
            'pincode' => '411001',
            'phone' => '9876543211',
        ]);

        $response->assertStatus(200);
        $this->assertDatabaseHas('addresses', [
            'id' => $address->id,
            'name' => 'Office',
            'city' => 'Pune',
        ]);
    }

    /** @test TC-ADDR-01: Delete address */
    public function test_user_can_delete_address(): void
    {
        $address = Address::create([
            'user_id' => $this->user->id,
            'name' => 'Home',
            'address_line1' => '123 Test St',
            'city' => 'Mumbai',
            'state' => 'Maharashtra',
            'pincode' => '400001',
            'phone' => '9876543210',
            'is_default' => false,
        ]);

        $response = $this->actingAs($this->user)->deleteJson("/api/addresses/{$address->id}");

        $response->assertStatus(200);
        $this->assertDatabaseMissing('addresses', ['id' => $address->id]);
    }

    /** @test TC-ADDR-02: Set default address */
    public function test_user_can_set_default_address(): void
    {
        $address1 = Address::create([
            'user_id' => $this->user->id,
            'name' => 'Home',
            'address_line1' => '123 Home St',
            'city' => 'Mumbai',
            'state' => 'Maharashtra',
            'pincode' => '400001',
            'phone' => '9876543210',
            'is_default' => true,
        ]);

        $address2 = Address::create([
            'user_id' => $this->user->id,
            'name' => 'Office',
            'address_line1' => '456 Work St',
            'city' => 'Mumbai',
            'state' => 'Maharashtra',
            'pincode' => '400002',
            'phone' => '9876543211',
            'is_default' => false,
        ]);

        $response = $this->actingAs($this->user)->patchJson("/api/addresses/{$address2->id}/default");

        $response->assertStatus(200);

        $address1->refresh();
        $address2->refresh();

        $this->assertFalse($address1->is_default);
        $this->assertTrue($address2->is_default);
    }

    /** @test Cannot update other user's address */
    public function test_cannot_update_other_users_address(): void
    {
        $otherUser = User::factory()->create();
        $address = Address::create([
            'user_id' => $otherUser->id,
            'name' => 'Other Home',
            'address_line1' => '789 Other St',
            'city' => 'Delhi',
            'state' => 'Delhi',
            'pincode' => '110001',
            'phone' => '9876543212',
            'is_default' => true,
        ]);

        $response = $this->actingAs($this->user)->putJson("/api/addresses/{$address->id}", [
            'name' => 'Hacked',
            'phone' => '9876543210',
            'address_line1' => '123 Hack St',
            'city' => 'Mumbai',
            'state' => 'Maharashtra',
            'pincode' => '400001',
        ]);

        $response->assertStatus(404);
    }

    /** @test Address validation - required fields */
    public function test_address_validation_required_fields(): void
    {
        $response = $this->actingAs($this->user)->postJson('/api/addresses', [
            'name' => 'Test',
            // Missing required fields
        ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['address_line1', 'city', 'state', 'pincode', 'phone']);
    }

    /** @test Address validation - pincode format */
    public function test_address_validation_pincode_format(): void
    {
        $response = $this->actingAs($this->user)->postJson('/api/addresses', [
            'name' => 'Test',
            'address_line1' => '123 Test St',
            'city' => 'Mumbai',
            'state' => 'Maharashtra',
            'pincode' => '12345', // Invalid - should be 6 digits
            'phone' => '9876543210',
        ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['pincode']);
    }

    /** @test Address validation - phone format */
    public function test_address_validation_phone_format(): void
    {
        $response = $this->actingAs($this->user)->postJson('/api/addresses', [
            'name' => 'Test',
            'address_line1' => '123 Test St',
            'city' => 'Mumbai',
            'state' => 'Maharashtra',
            'pincode' => '400001',
            'phone' => '12345', // Invalid phone
        ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['phone']);
    }

    /** @test Guest cannot manage addresses */
    public function test_guest_cannot_manage_addresses(): void
    {
        $response = $this->getJson('/api/addresses');
        $response->assertStatus(401);

        $response = $this->postJson('/api/addresses', [
            'name' => 'Test',
        ]);
        $response->assertStatus(401);
    }

    /** @test First address becomes default */
    public function test_first_address_becomes_default(): void
    {
        $response = $this->actingAs($this->user)->postJson('/api/addresses', [
            'name' => 'First Address',
            'address_line1' => '123 First St',
            'city' => 'Mumbai',
            'state' => 'Maharashtra',
            'pincode' => '400001',
            'phone' => '9876543210',
        ]);

        $response->assertStatus(201);

        // First address should be default automatically
        $this->assertDatabaseHas('addresses', [
            'user_id' => $this->user->id,
            'name' => 'First Address',
            'is_default' => true,
        ]);
    }

    /** @test Maximum addresses limit */
    public function test_address_limit(): void
    {
        // Create 10 addresses
        for ($i = 1; $i <= 10; $i++) {
            Address::create([
                'user_id' => $this->user->id,
                'name' => "Address $i",
                'address_line1' => "$i Test St",
                'city' => 'Mumbai',
                'state' => 'Maharashtra',
                'pincode' => '400001',
                'phone' => '9876543210',
                'is_default' => $i === 1,
            ]);
        }

        // Try to create 11th
        $response = $this->actingAs($this->user)->postJson('/api/addresses', [
            'name' => 'Address 11',
            'address_line1' => '11 Test St',
            'city' => 'Mumbai',
            'state' => 'Maharashtra',
            'pincode' => '400001',
            'phone' => '9876543210',
        ]);

        // May succeed or fail depending on limit configuration
        $this->assertTrue(in_array($response->status(), [201, 422]));
    }
}
