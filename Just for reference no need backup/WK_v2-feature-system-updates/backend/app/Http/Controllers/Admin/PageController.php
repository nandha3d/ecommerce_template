<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Page;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Str;

class PageController extends Controller
{
    /**
     * Get all pages
     * GET /api/admin/pages
     */
    public function index(Request $request): JsonResponse
    {
        $query = Page::with(['creator', 'updater']);

        // Filter by published status
        if ($request->has('published')) {
            $query->where('is_published', $request->boolean('published'));
        }

        // Search
        if ($search = $request->get('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('slug', 'like', "%{$search}%")
                    ->orWhere('content', 'like', "%{$search}%");
            });
        }

        $pages = $query->latest()->paginate($request->get('per_page', 20));

        return response()->json([
            'success' => true,
            'data' => $pages,
        ]);
    }

    /**
     * Get a single page
     * GET /api/admin/pages/{page}
     */
    public function show(Page $page): JsonResponse
    {
        $page->load(['creator', 'updater']);

        return response()->json([
            'success' => true,
            'data' => $page,
        ]);
    }

    /**
     * Create a new page
     * POST /api/admin/pages
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'slug' => 'nullable|string|max:255|unique:pages,slug',
            'content' => 'required|string',
            'meta_title' => 'nullable|string|max:255',
            'meta_description' => 'nullable|string|max:160',
            'meta_keywords' => 'nullable|string|max:255',
            'featured_image' => 'nullable|string|max:500',
            'template' => 'nullable|in:default,full-width,sidebar',
            'is_published' => 'nullable|boolean',
            'show_in_menu' => 'nullable|boolean',
            'menu_order' => 'nullable|integer|min:0',
        ]);

        // Generate slug if not provided
        if (empty($validated['slug'])) {
            $validated['slug'] = Str::slug($validated['title']);
        }

        // Ensure unique slug
        $baseSlug = $validated['slug'];
        $counter = 1;
        while (Page::where('slug', $validated['slug'])->exists()) {
            $validated['slug'] = $baseSlug . '-' . $counter++;
        }

        $validated['created_by'] = auth()->id();
        
        if ($validated['is_published'] ?? false) {
            $validated['published_at'] = now();
        }

        $page = Page::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Page created successfully',
            'data' => $page,
        ], 201);
    }

    /**
     * Update a page
     * PUT /api/admin/pages/{page}
     */
    public function update(Request $request, Page $page): JsonResponse
    {
        $validated = $request->validate([
            'title' => 'sometimes|string|max:255',
            'slug' => 'sometimes|string|max:255|unique:pages,slug,' . $page->id,
            'content' => 'sometimes|string',
            'meta_title' => 'nullable|string|max:255',
            'meta_description' => 'nullable|string|max:160',
            'meta_keywords' => 'nullable|string|max:255',
            'featured_image' => 'nullable|string|max:500',
            'template' => 'nullable|in:default,full-width,sidebar',
            'is_published' => 'nullable|boolean',
            'show_in_menu' => 'nullable|boolean',
            'menu_order' => 'nullable|integer|min:0',
        ]);

        $validated['updated_by'] = auth()->id();

        // Set published_at if publishing for first time
        if (($validated['is_published'] ?? false) && !$page->published_at) {
            $validated['published_at'] = now();
        }

        $page->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Page updated successfully',
            'data' => $page->fresh(),
        ]);
    }

    /**
     * Delete a page
     * DELETE /api/admin/pages/{page}
     */
    public function destroy(Page $page): JsonResponse
    {
        $page->delete();

        return response()->json([
            'success' => true,
            'message' => 'Page deleted successfully',
        ]);
    }

    /**
     * Publish a page
     * POST /api/admin/pages/{page}/publish
     */
    public function publish(Page $page): JsonResponse
    {
        $page->update([
            'is_published' => true,
            'published_at' => $page->published_at ?? now(),
            'updated_by' => auth()->id(),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Page published successfully',
            'data' => $page,
        ]);
    }

    /**
     * Unpublish a page
     * POST /api/admin/pages/{page}/unpublish
     */
    public function unpublish(Page $page): JsonResponse
    {
        $page->update([
            'is_published' => false,
            'updated_by' => auth()->id(),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Page unpublished successfully',
            'data' => $page,
        ]);
    }

    /**
     * Update menu order for multiple pages
     * POST /api/admin/pages/reorder
     */
    public function reorder(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'pages' => 'required|array',
            'pages.*.id' => 'required|exists:pages,id',
            'pages.*.menu_order' => 'required|integer|min:0',
        ]);

        foreach ($validated['pages'] as $pageData) {
            Page::where('id', $pageData['id'])
                ->update(['menu_order' => $pageData['menu_order']]);
        }

        return response()->json([
            'success' => true,
            'message' => 'Page order updated successfully',
        ]);
    }
}
