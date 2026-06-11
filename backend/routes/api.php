<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\SettingController;
use App\Http\Controllers\AIController;
use App\Http\Controllers\AdminController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

// --- Public Endpoints ---
Route::post('/auth/register', [AuthController::class, 'register']);
Route::post('/auth/login', [AuthController::class, 'login']);
Route::post('/auth/verify-2fa', [AuthController::class, 'verify2FA']);

Route::get('/settings', [SettingController::class, 'index']);

Route::get('/categories', [ProductController::class, 'getCategories']);
Route::get('/products', [ProductController::class, 'index']);
Route::get('/products/{slug}', [ProductController::class, 'show']);
Route::get('/orders/track/{orderNumber}', [OrderController::class, 'trackOrder']);

// AI Shopping Assistant chatbot (Public but session can be passed)
Route::get('/ai/status', [AIController::class, 'status']);
Route::post('/ai/chat', [AIController::class, 'chat']);


// --- Protected Endpoints (JWT Authenticated Customers) ---
Route::middleware('auth.jwt')->group(function () {
    
    // Auth profile
    Route::get('/auth/profile', [AuthController::class, 'profile']);
    Route::post('/auth/logout', [AuthController::class, 'logout']);

    // Wishlist
    Route::get('/wishlist', [ProductController::class, 'getWishlist']);
    Route::post('/wishlist/toggle/{productId}', [ProductController::class, 'toggleWishlist']);

    // Reviews
    Route::post('/products/{productId}/reviews', [ProductController::class, 'addReview']);

    // Orders & Checkout
    Route::post('/orders/checkout', [OrderController::class, 'checkout']);
    Route::post('/orders/upload-payment/{orderId}', [OrderController::class, 'uploadPaymentProof']);
    Route::get('/orders/my-orders', [OrderController::class, 'myOrders']);
});


// --- Admin Endpoints (Admin role only) ---
Route::middleware(['auth.jwt', 'role:admin'])->group(function () {
    
    // Dashboard analytics
    Route::get('/admin/stats', [AdminController::class, 'getStats']);

    // Order status modifications
    Route::post('/admin/orders/{orderId}/status', [AdminController::class, 'updateOrderStatus']);
    
    // Bank transfer reviews
    Route::post('/admin/payments/{paymentId}/review', [AdminController::class, 'reviewPayment']);
    
    // Review approvals
    Route::post('/admin/reviews/{reviewId}/approve', [AdminController::class, 'approveReview']);

    // Settings modifications
    Route::post('/settings/update', [SettingController::class, 'update']);
    Route::post('/settings/social/update', [SettingController::class, 'updateSocialLinks']);
});
