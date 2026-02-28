<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class StoreTimezoneRequest extends FormRequest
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
            'identifier' => 'required|string|max:100|unique:timezones,identifier',
            'label' => 'required|string|max:100',
            'offset' => 'required|string|max:10|regex:/^[+-]\d{2}:\d{2}$/',
            'is_default' => 'boolean',
            'is_active' => 'boolean',
        ];
    }
}
