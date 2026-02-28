<?php
declare(strict_types=1);

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class UpdateThemeRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'preset_id' => 'nullable|string|max:50',
            'primary' => 'nullable|string|regex:/^#[0-9a-fA-F]{6}$/',
            'bg' => 'nullable|string|regex:/^#[0-9a-fA-F]{6}$/',
            'surface' => 'nullable|string|regex:/^#[0-9a-fA-F]{6}$/',
            'border' => 'nullable|string|regex:/^#[0-9a-fA-F]{6}$/',
            'text' => 'nullable|string|regex:/^#[0-9a-fA-F]{6}$/',
            'muted' => 'nullable|string|regex:/^#[0-9a-fA-F]{6}$/',
        ];
    }
}
