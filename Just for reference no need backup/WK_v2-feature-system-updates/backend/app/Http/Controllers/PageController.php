<?php

namespace App\Http\Controllers;

use App\Models\Page;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class PageController extends Controller
{
    /**
     * Get all pages for menu
     * GET /api/pages/menu
     */
    public function menu(): JsonResponse
    {
        $pages = Page::inMenu()
            ->select(['id', 'title', 'slug', 'menu_order'])
            ->get();

        return response()->json([
            'success' => true,
            'data' => $pages,
        ]);
    }

    /**
     * Get a single page by slug
     * GET /api/pages/{slug}
     */
    public function show(string $slug): JsonResponse
    {
        $page = Page::where('slug', $slug)
            ->published()
            ->first();

        if (!$page) {
            return response()->json([
                'success' => false,
                'message' => 'Page not found',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => [
                'id' => $page->id,
                'title' => $page->title,
                'slug' => $page->slug,
                'content' => $page->content,
                'meta_title' => $page->effective_meta_title,
                'meta_description' => $page->meta_description,
                'meta_keywords' => $page->meta_keywords,
                'featured_image' => $page->featured_image,
                'template' => $page->template,
                'published_at' => $page->published_at,
            ],
        ]);
    }
}
