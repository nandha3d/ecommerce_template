<?php

namespace App\Traits;

use App\Enums\ApiErrorCode;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Http\JsonResponse;

trait StandardizesApiResponse
{
    /**
     * Send a standardized success response for a single resource.
     */
    protected function resourceSuccess(mixed $data, string $message = 'Resource retrieved successfully', int $code = 200): JsonResponse
    {
        return $this->success($data, $message, $code);
    }

    /**
     * Send a standardized success response for a collection.
     */
    protected function collectionSuccess(mixed $data, string $message = 'Collection retrieved successfully', int $code = 200): JsonResponse
    {
        return $this->success($data, $message, $code);
    }

    /**
     * Send a standardized success response for a paginated resource.
     */
    protected function paginatedSuccess(LengthAwarePaginator $paginator, string $message = 'Resources retrieved successfully'): JsonResponse
    {
        return response()->json([
            'success' => true,
            'request_id' => request()->attributes->get('request_id'),
            'message' => $message,
            'data' => $paginator->items(),
            'meta' => [
                'current_page' => $paginator->currentPage(),
                'last_page' => $paginator->lastPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
            ],
            'links' => [
                'first' => $paginator->url(1),
                'last' => $paginator->url($paginator->lastPage()),
                'prev' => $paginator->previousPageUrl(),
                'next' => $paginator->nextPageUrl(),
            ],
        ]);
    }

    /**
     * Send a standardized success response.
     */
    protected function success(mixed $data = null, string $message = 'Success', int $code = 200, array $headers = []): JsonResponse
    {
        return response()->json([
            'success' => true,
            'request_id' => request()->attributes->get('request_id'),
            'message' => $message,
            'data' => $data,
        ], $code, $headers);
    }

    /**
     * Send a standardized error response.
     *
     * Supports two calling conventions:
     *   error('msg', 'ERROR_CODE', 400)  — explicit error code
     *   error('msg', 400)               — shorthand (errorCode = null, httpCode = 400)
     */
    protected function error(string $message = 'Error', string|int|null $errorCode = null, int $code = 400, mixed $data = null): JsonResponse
    {
        // Backward-compat: if $errorCode is an int, treat it as the HTTP status code
        if (is_int($errorCode)) {
            $code = $errorCode;
            $errorCode = null;
        }

        $response = [
            'success' => false,
            'request_id' => request()->attributes->get('request_id'),
            'error_code' => $errorCode,
            'message' => $message,
        ];

        if ($data !== null && config('app.debug')) {
            $response['debug'] = $data;
        }

        return response()->json($response, $code);
    }

    /**
     * Send an unauthorized error response.
     */
    protected function unauthorized(string $message = 'Unauthorized'): JsonResponse
    {
        return $this->error($message, ApiErrorCode::UNAUTHORIZED->value, 401);
    }

    /**
     * Send a forbidden error response.
     */
    protected function forbidden(string $message = 'Access denied'): JsonResponse
    {
        return $this->error($message, ApiErrorCode::FORBIDDEN->value, 403);
    }

    /**
     * Send a not found error response.
     */
    protected function notFound(string $message = 'Resource not found'): JsonResponse
    {
        return $this->error($message, ApiErrorCode::NOT_FOUND->value, 404);
    }

    /**
     * Send a validation error response.
     */
    protected function validationError(string $message = 'Validation failed', mixed $errors = null): JsonResponse
    {
        return $this->error($message, ApiErrorCode::VALIDATION_ERROR->value, 422, $errors);
    }
}
