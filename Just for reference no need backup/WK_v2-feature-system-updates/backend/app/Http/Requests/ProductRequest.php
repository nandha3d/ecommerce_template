<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ProductRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $rules = [
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'short_description' => 'nullable|string|max:500',
            'price' => 'required|numeric|min:0',
            'compare_price' => 'nullable|numeric|min:0',
            'gst_rate' => 'required|numeric|min:0|max:100',
            'sku' => 'required|string|max:50|unique:products,sku',
            'stock' => 'required|integer|min:0',
            'is_active' => 'boolean',
            'image' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:2048',
            'images' => 'nullable|array',
            'images.*' => 'image|mimes:jpeg,png,jpg,webp|max:2048',
            'category' => 'nullable|string|max:100',
            'weight' => 'nullable|string|max:50',
            'ingredients' => 'nullable|string',
            'nutritional_info' => 'nullable|array',
            'meta_title' => 'nullable|string|max:255',
            'meta_description' => 'nullable|string|max:500',
        ];

        // Make some fields optional on update
        if ($this->isMethod('PUT') || $this->isMethod('PATCH')) {
            $rules['name'] = 'sometimes|required|string|max:255';
            $rules['price'] = 'sometimes|required|numeric|min:0';
            $rules['gst_rate'] = 'sometimes|required|numeric|min:0|max:100';
            $rules['stock'] = 'sometimes|required|integer|min:0';
            // SKU is optional on update, exclude current product from unique check
            $productId = $this->route('product')?->id ?? $this->route('product');
            $rules['sku'] = 'sometimes|string|max:50|unique:products,sku,' . $productId;
        }

        return $rules;
    }
}
