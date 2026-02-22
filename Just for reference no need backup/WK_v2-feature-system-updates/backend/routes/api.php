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
use App\Http\Controllers\Admin\FraudController;
use App\Http\Controllers\Admin\PaymentAnalyticsController;
use App\Http\Controllers\OMSController;
use App\Http\Controllers\CartRecoveryController;
use App\Http\Controllers\CustomerReturnController;
use App\Http\Controllers\PageController;
use App\Http\Controllers\CouponController;
use App\Http\Controllers\Admin\AdminCouponController;
use App\Http\Controllers\Admin\PageController as AdminPageController;
use App\Http\Controllers\Admin\ReturnManagementController;
use App\Http\Controllers\Admin\ShippingController;
use App\Http\Controllers\InvoiceController;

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

    // Coupon routes (requires coupons module license)
    Route::post('/coupon', [CouponController::class, 'apply'])->middleware('license:coupons');
    Route::delete('/coupon', [CouponController::class, 'remove'])->middleware('license:coupons');
});

// Checkout - with rate limiting
Route::prefix('checkout')->middleware('throttle:payment')->group(function () {
    Route::post('/init', [CheckoutController::class, 'init']);
    Route::post('/verify', [CheckoutController::class, 'verify']);
});

// Module license status (public - for frontend to check which modules are active)
Route::get('/modules/status', [App\Http\Controllers\LicenseController::class, 'status']);
Route::get('/modules/{moduleKey}/check', [App\Http\Controllers\LicenseController::class, 'checkModule']);

// Order tracking (public with order ID) - Protected by license middleware
Route::get('/track/{orderId}', [OrderController::class, 'track'])->middleware('license:track_order');

// Invoice download for guests (token-protected)
Route::get('/track/{orderId}/invoice', [InvoiceController::class, 'downloadForGuest'])
    ->middleware('throttle:10,1'); // 10 requests per minute

// Protected routes
Route::middleware('jwt.auth')->group(function () {
    // User orders
    Route::get('/orders', [OrderController::class, 'index']);

    // Invoice download for authenticated users
    Route::get('/orders/{order}/invoice', [InvoiceController::class, 'downloadForUser']);
    Route::get('/orders/{order}', [OrderController::class, 'show']);

    // User profile
    Route::get('/profile', [AuthController::class, 'profile']);
    Route::put('/profile', [AuthController::class, 'updateProfile']);
    Route::put('/profile/password', [AuthController::class, 'updatePassword']);

    // Addresses
    Route::apiResource('addresses', \App\Http\Controllers\AddressController::class);
    Route::patch('/addresses/{address}/default', [\App\Http\Controllers\AddressController::class, 'setDefault']);
});

// Webhooks
Route::prefix('webhook')->group(function () {
    Route::post('/razorpay', [WebhookController::class, 'razorpay']);
    Route::post('/courier/{provider}', [WebhookController::class, 'courier']);
});

// IT routes - License management (IT users only)
Route::prefix('it')->middleware(['jwt.auth', 'it'])->group(function () {
    // License management
    Route::get('/licenses', [App\Http\Controllers\LicenseController::class, 'index']);
    Route::get('/licenses/{license}', [App\Http\Controllers\LicenseController::class, 'show']);
    Route::post('/licenses', [App\Http\Controllers\LicenseController::class, 'store']);
    Route::post('/licenses/{license}/activate', [App\Http\Controllers\LicenseController::class, 'activate']);
    Route::post('/licenses/{license}/deactivate', [App\Http\Controllers\LicenseController::class, 'deactivate']);

    // IT Dashboard (simple stats)
    Route::get('/dashboard', function () {
        $licenses = \App\Models\ModuleLicense::all();
        return response()->json([
            'success' => true,
            'data' => [
                'total_modules' => $licenses->count(),
                'active_modules' => $licenses->where('is_active', true)->count(),
                'inactive_modules' => $licenses->where('is_active', false)->count(),
            ],
        ]);
    });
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
    Route::patch('/products/{product}/toggle-status', [AdminController::class, 'toggleProductStatus']);
    Route::patch('/products/{product}/stock', [AdminController::class, 'updateProductStock']);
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

    // Fraud detection & management
    Route::prefix('fraud')->group(function () {
        Route::get('/dashboard', [FraudController::class, 'dashboard']);
        Route::get('/checks', [FraudController::class, 'checks']);
        Route::get('/checks/{fraudCheck}', [FraudController::class, 'showCheck']);
        Route::get('/blocked', [FraudController::class, 'blockedEntities']);
        Route::post('/block', [FraudController::class, 'blockEntity']);
        Route::delete('/blocked/{blockedEntity}', [FraudController::class, 'unblockEntity']);
        Route::get('/ip-history', [FraudController::class, 'ipHistory']);
    });

    // Payment analytics
    Route::prefix('analytics/payments')->group(function () {
        Route::get('/dashboard', [PaymentAnalyticsController::class, 'dashboard']);
        Route::get('/realtime', [PaymentAnalyticsController::class, 'realtime']);
        Route::get('/success-rate', [PaymentAnalyticsController::class, 'successRate']);
        Route::get('/daily', [PaymentAnalyticsController::class, 'dailyBreakdown']);
        Route::get('/recovery', [PaymentAnalyticsController::class, 'recoveryStats']);
        Route::get('/refunds', [PaymentAnalyticsController::class, 'refundMetrics']);
        Route::get('/failures', [PaymentAnalyticsController::class, 'failureReasons']);
    });

    // Abandoned carts
    Route::get('/abandoned-carts', [AdminController::class, 'abandonedCarts']);

    // Coupons management (requires coupons module license)
    Route::prefix('coupons')->middleware('license:coupons')->group(function () {
        Route::get('/stats', [AdminCouponController::class, 'stats']);
        Route::get('/', [AdminCouponController::class, 'index']);
        Route::post('/', [AdminCouponController::class, 'store']);
        Route::get('/{id}', [AdminCouponController::class, 'show']);
        Route::put('/{id}', [AdminCouponController::class, 'update']);
        Route::delete('/{id}', [AdminCouponController::class, 'destroy']);
    });

    // Users management
    Route::get('/users', [AdminController::class, 'users']);
});

// OMS (Order Management System) routes - Admin with specific permissions
Route::prefix('oms')->middleware(['jwt.auth', 'admin'])->group(function () {
    // OMS Dashboard
    Route::get('/dashboard', [OMSController::class, 'dashboard']);

    // Barcode scanning
    Route::post('/scan', [OMSController::class, 'scanOrder']);

    // Batch actions
    Route::post('/batch/status', [OMSController::class, 'batchUpdateStatus']);
    Route::post('/batch/pick-list', [OMSController::class, 'batchPickList']);
    Route::get('/batch/pick-list/print', [OMSController::class, 'printBatchPickList']);

    // Orders management
    Route::get('/orders', [OMSController::class, 'orders']);
    Route::patch('/orders/{order}/status', [OMSController::class, 'updateStatus']);
    Route::patch('/orders/{order}/priority', [OMSController::class, 'updatePriority']);
    Route::post('/orders/{order}/cancel', [OMSController::class, 'cancelOrder']);
    Route::post('/orders/{order}/note', [OMSController::class, 'addNote']);
    Route::get('/orders/{order}/timeline', [OMSController::class, 'timeline']);
    Route::get('/orders/{order}/unfulfilled-items', [OMSController::class, 'unfulfilledItems']);
    Route::get('/orders/{order}/pick-list', [OMSController::class, 'printPickList']);

    // Shipment management
    Route::post('/orders/{order}/shipments', [OMSController::class, 'createShipment']);
    Route::patch('/shipments/{shipment}/status', [OMSController::class, 'updateShipmentStatus']);

    // Couriers
    Route::get('/couriers', [OMSController::class, 'couriers']);
});

// ============================================================================
// CART RECOVERY ROUTES
// ============================================================================

// Public cart recovery (token-based)
Route::get('/cart/recover/{token}', [CartRecoveryController::class, 'recover'])->name('cart.recover');

// ============================================================================
// CMS PAGES ROUTES (Public)
// ============================================================================

Route::prefix('pages')->group(function () {
    Route::get('/menu', [PageController::class, 'menu']);
    Route::get('/{slug}', [PageController::class, 'show']);
});

// ============================================================================
// CUSTOMER RETURNS ROUTES (Authenticated)
// ============================================================================

Route::prefix('returns')->middleware('jwt.auth')->group(function () {
    Route::get('/', [CustomerReturnController::class, 'index']);
    Route::post('/', [CustomerReturnController::class, 'store']);
    Route::get('/check-eligibility/{order}', [CustomerReturnController::class, 'checkEligibility']);
    Route::get('/{returnRequest}', [CustomerReturnController::class, 'show']);
    Route::post('/{returnRequest}/cancel', [CustomerReturnController::class, 'cancel']);
});

// ============================================================================
// ADMIN ROUTES EXTENSION
// ============================================================================

Route::prefix('admin')->middleware(['jwt.auth', 'admin'])->group(function () {
    // Returns Management
    Route::prefix('returns')->group(function () {
        Route::get('/', [ReturnManagementController::class, 'index']);
        Route::get('/stats', [ReturnManagementController::class, 'stats']);
        Route::get('/{returnRequest}', [ReturnManagementController::class, 'show']);
        Route::post('/{returnRequest}/approve', [ReturnManagementController::class, 'approve']);
        Route::post('/{returnRequest}/reject', [ReturnManagementController::class, 'reject']);
        Route::post('/{returnRequest}/receive', [ReturnManagementController::class, 'receiveItems']);
        Route::post('/{returnRequest}/qc', [ReturnManagementController::class, 'processQC']);
        Route::post('/{returnRequest}/complete', [ReturnManagementController::class, 'complete']);
        Route::post('/{returnRequest}/note', [ReturnManagementController::class, 'addNote']);
    });

    // CMS Pages Management
    Route::prefix('pages')->group(function () {
        Route::get('/', [AdminPageController::class, 'index']);
        Route::post('/', [AdminPageController::class, 'store']);
        Route::get('/{page}', [AdminPageController::class, 'show']);
        Route::put('/{page}', [AdminPageController::class, 'update']);
        Route::delete('/{page}', [AdminPageController::class, 'destroy']);
        Route::post('/{page}/publish', [AdminPageController::class, 'publish']);
        Route::post('/{page}/unpublish', [AdminPageController::class, 'unpublish']);
        Route::post('/reorder', [AdminPageController::class, 'reorder']);
    });

    // Shipping & Warehouses Management
    Route::prefix('shipping')->group(function () {
        // Warehouses
        Route::get('/warehouses', [ShippingController::class, 'warehouses']);
        Route::post('/warehouses', [ShippingController::class, 'storeWarehouse']);
        Route::put('/warehouses/{warehouse}', [ShippingController::class, 'updateWarehouse']);
        Route::delete('/warehouses/{warehouse}', [ShippingController::class, 'deleteWarehouse']);

        // Shipping rates
        Route::post('/rates', [ShippingController::class, 'calculateRates']);
        Route::get('/serviceability', [ShippingController::class, 'checkServiceability']);

        // Shipments
        Route::post('/shipments', [ShippingController::class, 'createShipment']);
        Route::get('/shipments/{shipment}/track', [ShippingController::class, 'trackShipment']);
        Route::post('/shipments/{shipment}/cancel', [ShippingController::class, 'cancelShipment']);
        Route::get('/shipments/{shipment}/label', [ShippingController::class, 'getLabel']);
    });

    // Abandoned Cart Management
    Route::prefix('abandoned-carts')->group(function () {
        Route::get('/', [AdminController::class, 'abandonedCarts']);
        Route::get('/stats', [AdminController::class, 'abandonedCartStats']);
        Route::post('/{cart}/send-recovery', [AdminController::class, 'sendRecoveryEmail']);
    });
});

// ============================================================================
// SHIPPING WEBHOOKS (Public - secured by carrier signature)
// ============================================================================

Route::prefix('webhook/shipping')->group(function () {
    Route::post('/delhivery', [App\Http\Controllers\ShippingWebhookController::class, 'delhivery']);
    Route::post('/shiprocket', [App\Http\Controllers\ShippingWebhookController::class, 'shiprocket']);
});
