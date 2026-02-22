<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Page;
use Illuminate\Http\JsonResponse;

class PageController extends Controller
{
    /**
     * Get page content by slug
     */
    public function show(string $slug): JsonResponse
    {
        $page = Page::active()->where('slug', $slug)->firstOrFail();
        return response()->json($page);
    }

    /**
     * Get all active public pages (for footer/nav)
     */
    public function index(): JsonResponse
    {
        $pages = Page::active()->orderBy('sort_order')->get(['title', 'slug', 'sort_order']);
        return response()->json($pages);
    }
}
