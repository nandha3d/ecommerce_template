<?php

namespace App\Http\Controllers;

use App\Models\Address;
use App\Http\Requests\AddressRequest;
use Illuminate\Http\JsonResponse;

class AddressController extends Controller
{
    /**
     * Get user's addresses.
     */
    public function index(): JsonResponse
    {
        $addresses = auth()->user()->addresses()->orderBy('is_default', 'desc')->get();

        return response()->json([
            'success' => true,
            'data' => [
                'addresses' => $addresses,
            ],
        ]);
    }

    /**
     * Store a new address.
     */
    public function store(AddressRequest $request): JsonResponse
    {
        $user = auth()->user();

        // If this is the default address, unset other defaults
        if ($request->is_default) {
            $user->addresses()->update(['is_default' => false]);
        }

        // If this is the first address, make it default
        $isDefault = $request->is_default || $user->addresses()->count() === 0;

        $address = $user->addresses()->create([
            ...$request->validated(),
            'is_default' => $isDefault,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Address created successfully',
            'data' => [
                'address' => $address,
            ],
        ], 201);
    }

    /**
     * Get a specific address.
     */
    public function show(Address $address): JsonResponse
    {
        if ($address->user_id !== auth()->id()) {
            return response()->json([
                'success' => false,
                'message' => 'Address not found',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => [
                'address' => $address,
            ],
        ]);
    }

    /**
     * Update an address.
     */
    public function update(AddressRequest $request, Address $address): JsonResponse
    {
        if ($address->user_id !== auth()->id()) {
            return response()->json([
                'success' => false,
                'message' => 'Address not found',
            ], 404);
        }

        // If setting as default, unset other defaults
        if ($request->is_default && !$address->is_default) {
            auth()->user()->addresses()->update(['is_default' => false]);
        }

        $address->update($request->validated());

        return response()->json([
            'success' => true,
            'message' => 'Address updated successfully',
            'data' => [
                'address' => $address->fresh(),
            ],
        ]);
    }

    /**
     * Delete an address.
     */
    public function destroy(Address $address): JsonResponse
    {
        if ($address->user_id !== auth()->id()) {
            return response()->json([
                'success' => false,
                'message' => 'Address not found',
            ], 404);
        }

        $wasDefault = $address->is_default;
        $address->delete();

        // If deleted address was default, make another one default
        if ($wasDefault) {
            $newDefault = auth()->user()->addresses()->first();
            if ($newDefault) {
                $newDefault->update(['is_default' => true]);
            }
        }

        return response()->json([
            'success' => true,
            'message' => 'Address deleted successfully',
        ]);
    }

    /**
     * Set an address as the default.
     */
    public function setDefault(Address $address): JsonResponse
    {
        if ($address->user_id !== auth()->id()) {
            return response()->json([
                'success' => false,
                'message' => 'Address not found',
            ], 404);
        }

        // Unset other defaults
        auth()->user()->addresses()->update(['is_default' => false]);

        // Set this address as default
        $address->update(['is_default' => true]);

        return response()->json([
            'success' => true,
            'message' => 'Address set as default',
            'data' => [
                'address' => $address->fresh(),
            ],
        ]);
    }
}
