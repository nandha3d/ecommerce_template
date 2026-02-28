<?php
declare(strict_types=1);

namespace App\Repositories;

use App\Models\Page;
use Illuminate\Pagination\LengthAwarePaginator;

class PageRepository implements PageRepositoryInterface
{
    public function getAll(int $perPage = 15): LengthAwarePaginator
    {
        return Page::orderBy('sort_order')->paginate($perPage);
    }

    public function find(int $id): ?Page
    {
        return Page::find($id);
    }

    public function findBySlug(string $slug): ?Page
    {
        return Page::where('slug', $slug)->first();
    }

    public function create(array $data): Page
    {
        return Page::create($data);
    }

    public function update(Page $page, array $data): Page
    {
        $page->update($data);
        return $page;
    }

    public function delete(Page $page): bool
    {
        return $page->delete();
    }
}
