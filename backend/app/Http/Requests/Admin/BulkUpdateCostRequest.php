<?php
declare(strict_types=1);

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class BulkUpdateCostRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'variants' => 'required|array',
            'variants.*.id' => 'required|exists:product_variants,id',
            'variants.*.cost_price' => 'required|integer|min:0',
            'variants.*.cogs' => 'nullable|integer|min:0',
            'variants.*.shipping_cost' => 'nullable|integer|min:0',
            'variants.*.platform_fees' => 'nullable|integer|min:0',
            'variants.*.tax_amount' => 'nullable|integer|min:0',
        ];
    }
}
