<?php
declare(strict_types=1);

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class UpdateVariantRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // Policed by controller
    }

    public function rules(): array
    {
        $id = $this->route('id');
        return [
            'sku' => 'sometimes|string|unique:product_variants,sku,' . $id,
            'name' => 'nullable|string',
            'price' => 'sometimes|numeric|min:0',
            'sale_price' => 'nullable|numeric|min:0',
            'cost_price' => 'nullable|numeric|min:0',
            'stock_quantity' => 'sometimes|integer|min:0',
            'attributes' => 'sometimes|array',
            'image' => 'nullable|string',
            'weight' => 'nullable|numeric|min:0',
            'is_active' => 'sometimes|boolean',
        ];
    }
}
