<?php
declare(strict_types=1);

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class StoreVariantRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // Policed by controller
    }

    public function rules(): array
    {
        return [
            'sku' => 'required|string|unique:product_variants,sku',
            'name' => 'nullable|string',
            'price' => 'required|numeric|min:0',
            'sale_price' => 'nullable|numeric|min:0',
            'cost_price' => 'nullable|numeric|min:0',
            'stock_quantity' => 'required|integer|min:0',
            'attributes' => 'required|array',
            'image' => 'nullable|string',
            'weight' => 'nullable|numeric|min:0',
        ];
    }
}
