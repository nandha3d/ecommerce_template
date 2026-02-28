<?php
declare(strict_types=1);

namespace App\Services;

use App\Services\SecurityAuditService;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class MediaService
{
    public function __construct(
        private SecurityAuditService $auditService
    ) {}

    /**
     * Upload a file to the specified disk and folder.
     */
    public function upload(UploadedFile $file, string $folder = 'uploads', string $disk = 'public'): string
    {
        $filename = Str::uuid() . '.' . $file->getClientOriginalExtension();
        $path = $file->storeAs($folder, $filename, $disk);

        $url = ($disk === 'public') ? '/storage/' . $path : $path;

        $this->auditService->log('file_upload', null, [
            'folder' => $folder,
            'filename' => $filename,
            'disk' => $disk,
            'uploaded_by' => auth()->id()
        ]);

        return $url;
    }

    /**
     * Delete a file from storage.
     */
    public function delete(string $path, string $disk = 'public'): bool
    {
        // Remove /storage/ prefix if present for public disk
        $storagePath = $path;
        if ($disk === 'public') {
            $storagePath = str_replace('/storage/', '', $path);
        }

        if (Storage::disk($disk)->exists($storagePath)) {
            $deleted = Storage::disk($disk)->delete($storagePath);
            if ($deleted) {
                $this->auditService->log('file_delete', null, [
                    'path' => $path,
                    'disk' => $disk,
                    'deleted_by' => auth()->id()
                ]);
            }
            return $deleted;
        }

        return false;
    }
}
