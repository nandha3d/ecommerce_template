<?php
declare(strict_types=1);

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class MergeCartRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'guest_cart_id' => [
                'required',
                'string',
                'regex:/^(cart_|guest_)[a-zA-Z0-9]{20,64}$/',
                'max:100'
            ],
        ];
    }
}
