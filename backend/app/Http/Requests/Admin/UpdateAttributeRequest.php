<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class UpdateAttributeRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return false;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'name' => 'sometimes|string|max:255',
            'type' => 'sometimes|in:text,color,image,select,button,radio',
            'is_active' => 'boolean',
            'show_price_diff' => 'boolean',
            'sort_order' => 'integer',
            'options' => 'nullable|array',
            'options.*.id' => 'nullable|integer',
            'options.*.value' => 'required_with:options|string|max:255',
            'options.*.label' => 'nullable|string|max:255',
            'options.*.color_code' => 'nullable|string|max:50',
            'options.*.image' => 'nullable|string|max:500',
            'options.*.price_modifier' => 'nullable|numeric',
        ];
    }
}
