<?php
declare(strict_types=1);

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StorePageRequest;
use App\Http\Requests\Admin\UpdatePageRequest;
use App\Models\Page;
use App\Services\PageService;
use App\Services\SecurityAuditService;
use App\Repositories\PageRepositoryInterface;
use App\Traits\StandardizesApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminPageController extends Controller
{
    use StandardizesApiResponse;

    public function __construct(
        private PageService $pageService,
        private PageRepositoryInterface $pageRepository,
        private SecurityAuditService $auditService
    ) {}

    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): JsonResponse
    {
        $perPage = (int) $request->get('limit', 15);
        $pages = $this->pageRepository->getAll($perPage);

        return $this->success($pages, 'Pages retrieved successfully');
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StorePageRequest $request): JsonResponse
    {
        $page = $this->pageService->create($request->validated());

        return $this->success($page, 'Page created successfully', 201);
    }

    /**
     * Display the specified resource.
     */
    public function show($idOrPage): JsonResponse
    {
        if ($idOrPage instanceof Page) {
            $page = $idOrPage;
        } else {
            $page = $this->pageRepository->find((int)$idOrPage);
        }

        if (!$page) {
            return $this->error('Page not found', 404);
        }

        return $this->success($page);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdatePageRequest $request, $idOrPage): JsonResponse
    {
        if ($idOrPage instanceof Page) {
            $page = $idOrPage;
        } else {
            $page = $this->pageRepository->find((int)$idOrPage);
        }

        if (!$page) {
            return $this->error('Page not found', 404);
        }

        $updated = $this->pageService->update($page, $request->validated());

        return $this->success($updated, 'Page updated successfully');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy($idOrPage): JsonResponse
    {
        if ($idOrPage instanceof Page) {
            $page = $idOrPage;
        } else {
            $page = $this->pageRepository->find((int)$idOrPage);
        }

        if (!$page) {
            return $this->error('Page not found', 404);
        }

        try {
            $this->pageService->delete($page);
            $this->auditService->log('page_delete', $page, ['deleted_by' => auth()->id()]);
            return $this->success([], 'Page deleted successfully');
        } catch (\RuntimeException $e) {
            return $this->error($e->getMessage(), 403);
        }
    }
}
