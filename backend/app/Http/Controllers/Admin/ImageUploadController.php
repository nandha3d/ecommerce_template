<?php
declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Services\MediaService;
use App\Traits\StandardizesApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ImageUploadController extends Controller
{
    use StandardizesApiResponse;

    public function __construct(
        private MediaService $mediaService
    ) {}

    /**
     * Upload single or multiple images.
     */
    public function upload(Request $request): JsonResponse
    {
        $request->validate([
            'images' => 'required|array|max:10',
            'images.*' => 'required|image|mimes:jpeg,png,jpg,gif,webp|max:5120',
            'folder' => 'nullable|string|max:100',
        ]);

        $folder = 'uploads/' . $request->input('folder', 'products');
        $uploadedImages = [];

        foreach ($request->file('images') as $image) {
            $url = $this->mediaService->upload($image, $folder);
            
            $uploadedImages[] = [
                'url' => $url,
                'original_name' => $image->getClientOriginalName(),
                'size' => $image->getSize(),
            ];
        }

        return $this->success($uploadedImages, count($uploadedImages) . ' image(s) uploaded successfully');
    }

    /**
     * Upload single image (for variants, etc).
     */
    public function uploadSingle(Request $request): JsonResponse
    {
        $request->validate([
            'image' => 'required|image|mimes:jpeg,png,jpg,gif,webp|max:5120',
            'folder' => 'nullable|string|max:100',
        ]);

        $folder = 'uploads/' . $request->input('folder', 'products');
        $url = $this->mediaService->upload($request->file('image'), $folder);

        return $this->success(['url' => $url], 'Image uploaded successfully');
    }

    /**
     * Delete an uploaded image.
     */
    public function delete(Request $request): JsonResponse
    {
        $request->validate([
            'path' => 'required|string',
        ]);

        $path = $request->input('path');
        
        // Security check - only allow deletion from uploads folder
        if (!str_contains($path, 'uploads/')) {
            return $this->error('Invalid path for deletion', 403);
        }

        if ($this->mediaService->delete($path)) {
            return $this->success(null, 'Image deleted successfully');
        }

        return $this->error('Image not found or could not be deleted', 404);
    }
}
