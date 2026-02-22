<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\CartController;
use App\Http\Controllers\CheckoutController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\WebhookController;
use App\Http\Controllers\AdminController;
use App\Http\Controllers\Admin\RefundController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

// Health check
Route::get('/health', function () {
    return response()->json(['status' => 'ok', 'timestamp' => now()]);
});

// Public routes
Route::prefix('auth')->group(function () {
    Route::post('/register', [AuthController::class, 'register'])->middleware('throttle:register');
    Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:login');
    Route::post('/refresh', [AuthController::class, 'refresh']);
    Route::post('/logout', [AuthController::class, 'logout'])->middleware('jwt.auth');
    Route::get('/me', [AuthController::class, 'me'])->middleware('jwt.auth');
});

// Products (public)
Route::apiResource('products', ProductController::class)->only(['index', 'show']);

// Cart routes (guest or authenticated)
Route::prefix('cart')->group(function () {
    Route::get('/', [CartController::class, 'index']);
    Route::post('/items', [CartController::class, 'addItem']);
    Route::patch('/items/{productId}', [CartController::class, 'updateItem']);
    Route::delete('/items/{productId}', [CartController::class, 'removeItem']);
    Route::delete('/', [CartController::class, 'clear']);
    Route::post('/merge', [CartController::class, 'merge'])->middleware('jwt.auth');
    Route::post('/validate', [CartController::class, 'validateForCheckout']);
});

// Checkout
Route::prefix('checkout')->group(function () {
    Route::post('/init', [CheckoutController::class, 'init']);
    Route::post('/verify', [CheckoutController::class, 'verify']);
});

// Order tracking (public with order ID)
Route::get('/track/{orderId}', [OrderController::class, 'track']);

// Protected routes
Route::middleware('jwt.auth')->group(function () {
    // User orders
    Route::get('/orders', [OrderController::class, 'index']);
    Route::get('/orders/{order}', [OrderController::class, 'show']);
    
    // User profile
    Route::get('/profile', [AuthController::class, 'profile']);
    Route::put('/profile', [AuthController::class, 'updateProfile']);
    Route::put('/profile/password', [AuthController::class, 'updatePassword']);
    
    // Addresses
    Route::apiResource('addresses', \App\Http\Controllers\AddressController::class);
});

// Webhooks
Route::prefix('webhook')->group(function () {
    Route::post('/razorpay', [WebhookController::class, 'razorpay']);
});

// Admin routes
Route::prefix('admin')->middleware(['jwt.auth', 'admin'])->group(function () {
    // Dashboard
    Route::get('/dashboard', [AdminController::class, 'dashboard']);
    
    // Products management
    Route::get('/products', [AdminController::class, 'products']);
    Route::get('/products/trashed', [AdminController::class, 'trashedProducts']);
    Route::post('/products', [AdminController::class, 'storeProduct']);
    Route::get('/products/{product}', [AdminController::class, 'showProduct']);
    Route::put('/products/{product}', [AdminController::class, 'updateProduct']);
    Route::post('/products/{product}', [AdminController::class, 'updateProduct']); // For FormData with _method
    Route::delete('/products/{product}', [AdminController::class, 'deleteProduct']);
    Route::post('/products/{id}/restore', [AdminController::class, 'restoreProduct']);
    Route::delete('/products/{id}/force', [AdminController::class, 'forceDeleteProduct']);
    
    // Orders management
    Route::get('/orders', [AdminController::class, 'orders']);
    Route::get('/orders/{order}', [AdminController::class, 'showOrder']);
    Route::patch('/orders/{order}/status', [AdminController::class, 'updateOrderStatus']);
    
    // Refunds management
    Route::get('/refunds', [RefundController::class, 'index']);
    Route::get('/refunds/stats', [RefundController::class, 'stats']);
    Route::get('/refunds/{refund}', [RefundController::class, 'show']);
    Route::post('/refunds', [RefundController::class, 'store']);
    
    // Abandoned carts
    Route::get('/abandoned-carts', [AdminController::class, 'abandonedCarts']);
    
    // Users management
    Route::get('/users', [AdminController::class, 'users']);
});
