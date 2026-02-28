<?php
declare(strict_types=1);

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ProductVariant;
use App\Services\ProductVariantService;
use App\Http\Requests\Admin\ImportVariantRequest;
use App\Traits\StandardizesApiResponse;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Symfony\Component\HttpFoundation\StreamedResponse;

class VariantImportExportController extends Controller
{
    use StandardizesApiResponse;

    public function __construct(
        private ProductVariantService $variantService
    ) {}

    /**
     * Export variants as CSV with optional filters.
     */
    public function export(Request $request): StreamedResponse
    {
        $query = ProductVariant::with('product:id,name');

        // Apply filters
        if ($request->filled('product_id')) {
            $query->where('product_id', $request->product_id);
        }
        if ($request->filled('low_stock')) {
            $query->whereColumn('stock_quantity', '<=', 'low_stock_threshold');
        }
        if ($request->filled('min_price')) {
            $query->where('price', '>=', (int)$request->min_price);
        }
        if ($request->filled('max_price')) {
            $query->where('price', '<=', (int)$request->max_price);
        }

        $variants = $query->orderBy('product_id')->orderBy('id')->get();

        $headers = [
            'Content-Type' => 'text/csv',
            'Content-Disposition' => 'attachment; filename="variants_export_' . now()->format('Y-m-d_His') . '.csv"',
        ];

        return response()->stream(function () use ($variants) {
            $handle = fopen('php://output', 'w');

            // Header row
            fputcsv($handle, [
                'id', 'product_id', 'product_name', 'sku', 'name',
                'price', 'sale_price', 'cost_price', 'stock_quantity',
                'low_stock_threshold', 'barcode', 'manufacturer_code',
                'weight', 'is_active', 'attributes',
            ]);

            foreach ($variants as $variant) {
                fputcsv($handle, [
                    $variant->id,
                    $variant->product_id,
                    $variant->product?->name ?? '',
                    $variant->sku,
                    $variant->name ?? '',
                    $variant->price,
                    $variant->sale_price ?? '',
                    $variant->cost_price ?? '',
                    $variant->stock_quantity,
                    $variant->low_stock_threshold ?? 10,
                    $variant->barcode ?? '',
                    $variant->manufacturer_code ?? '',
                    $variant->weight ?? '',
                    $variant->is_active ? '1' : '0',
                    json_encode($variant->attributes ?? []),
                ]);
            }

            fclose($handle);
        }, 200, $headers);
    }

    /**
     * Import variants from CSV.
     */
    public function import(ImportVariantRequest $request): JsonResponse
    {
        $preview = $request->boolean('preview', true);
        $file = $request->file('file');
        $handle = fopen($file->getRealPath(), 'r');

        if (!$handle) {
            return $this->error('Cannot read file.', 'FILE_READ_ERROR', 400);
        }

        $headers = fgetcsv($handle);
        if (!$headers) {
            fclose($handle);
            return $this->error('Empty CSV file.', 'EMPTY_FILE', 400);
        }

        // Normalise headers
        $headers = array_map(fn($h) => strtolower(trim($h)), $headers);
        $requiredHeaders = ['sku', 'price', 'stock_quantity'];
        $missing = array_diff($requiredHeaders, $headers);
        if (!empty($missing)) {
            fclose($handle);
            return $this->error('Missing required columns: ' . implode(', ', $missing), 'MISSING_HEADERS', 422);
        }

        $rows = [];
        $errors = [];
        $rowNumber = 1;

        while (($data = fgetcsv($handle)) !== false) {
            $rowNumber++;
            $row = array_combine($headers, $data);

            $validator = Validator::make($row, [
                'sku' => 'required|string|max:100',
                'price' => 'required|numeric|min:0',
                'stock_quantity' => 'required|integer|min:0',
                'product_id' => 'sometimes|exists:products,id',
                'sale_price' => 'nullable|numeric|min:0',
                'cost_price' => 'nullable|numeric|min:0',
                'name' => 'nullable|string|max:255',
            ]);

            if ($validator->fails()) {
                $errors[] = [
                    'row' => $rowNumber,
                    'sku' => $row['sku'] ?? 'unknown',
                    'errors' => $validator->errors()->toArray(),
                ];
                continue;
            }

            $rows[] = $row;
        }
        fclose($handle);

        if ($preview) {
            return $this->success([
                'total_rows' => count($rows) + count($errors),
                'valid_rows' => count($rows),
                'error_rows' => count($errors),
                'errors' => $errors,
                'preview' => array_slice($rows, 0, 20),
            ], 'Import preview generated');
        }

        $result = $this->variantService->processImport($rows, (int)auth()->id());

        return $this->success([
            'created' => $result['created'],
            'updated' => $result['updated'],
            'errors' => $errors,
        ], "Import complete: {$result['created']} created, {$result['updated']} updated.");
    }
}
