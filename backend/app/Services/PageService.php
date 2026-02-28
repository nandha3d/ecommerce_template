<?php
declare(strict_types=1);

namespace App\Services;

use App\Models\Page;
use App\Repositories\PageRepositoryInterface;
use App\Services\SecurityAuditService;

class PageService
{
    public function __construct(
        private PageRepositoryInterface $repository,
        private SecurityAuditService $auditService
    ) {}

    public function create(array $data): Page
    {
        $page = $this->repository->create($data);
        
        $this->auditService->log('page_create', $page, ['title' => $page->title]);

        return $page;
    }

    public function update(Page $page, array $data): Page
    {
        $updated = $this->repository->update($page, $data);
        
        $this->auditService->log('page_update', $updated, ['title' => $updated->title]);

        return $updated;
    }

    public function delete(Page $page): bool
    {
        if ($page->is_system) {
            throw new \RuntimeException("System pages cannot be deleted.");
        }

        $this->auditService->log('page_delete', $page, ['title' => $page->title]);
        
        return $this->repository->delete($page);
    }
}
