<?php
declare(strict_types=1);

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AttributeResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'slug' => $this->slug,
            'type' => $this->type,
            'swatch_type_display' => $this->swatch_type_display,
            'is_active' => (bool) $this->is_active,
            'show_price_diff' => (bool) ($this->show_price_diff ?? false),
            'sort_order' => (int) $this->sort_order,
            'options_count' => $this->options->count(),
            'options' => $this->options->map(fn($opt) => $opt->toSwatchArray()),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
