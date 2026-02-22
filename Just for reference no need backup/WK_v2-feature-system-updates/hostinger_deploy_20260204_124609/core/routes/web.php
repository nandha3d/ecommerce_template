<?php

use App\Http\Controllers\RobotsController;
use App\Http\Controllers\SitemapController;
use App\Http\Controllers\SpaController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Web Routes
|--------------------------------------------------------------------------
|
| These routes serve the SPA (Single Page Application) frontend.
| All non-API routes are handled by the SpaController which injects
| SEO meta tags server-side before sending the HTML to the client.
|
*/

// SEO routes - must be before the catch-all
Route::get('/robots.txt', [RobotsController::class, 'index']);
Route::get('/sitemap.xml', [SitemapController::class, 'index']);

// Serve SPA for all non-API routes
// This catch-all route must be defined last
Route::get('/{any}', [SpaController::class, 'spa'])->where('any', '.*');
