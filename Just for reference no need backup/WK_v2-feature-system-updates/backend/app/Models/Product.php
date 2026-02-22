<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Facades\Storage;

class Product extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'name',
        'slug',
        'description',
        'short_description',
        'price',
        'compare_price',
        'gst_rate',
        'sku',
        'stock',
        'is_active',
        'image',
        'images',
        'category',
        'weight',
        'ingredients',
        'nutritional_info',
        'meta_title',
        'meta_description',
    ];

    /**
     * The accessors to append to the model's array form.
     */
    protected $appends = ['image_url'];

    protected function casts(): array
    {
        return [
            'price' => 'decimal:2',
            'compare_price' => 'decimal:2',
            'gst_rate' => 'decimal:2',
            'is_active' => 'boolean',
            'images' => 'array',
            'nutritional_info' => 'array',
        ];
    }

    /**
     * Get the full URL for the product image.
     * Handles both seeded images (starting with /) and uploaded images (storage paths).
     */
    public function getImageUrlAttribute(): ?string
    {
        if (!$this->image) {
            return null;
        }

        // If image starts with '/', it's a frontend public path (from seeder)
        // Return as-is since frontend will resolve it relative to its origin
        if (str_starts_with($this->image, '/')) {
            return $this->image;
        }

        // Otherwise, it's a storage path (from admin upload)
        // Return the full storage URL
        return Storage::disk('public')->url($this->image);
    }

    /**
     * Get the price with GST included.
     */
    public function getPriceWithGstAttribute(): float
    {
        return $this->price * (1 + $this->gst_rate / 100);
    }

    /**
     * Get the GST amount.
     */
    public function getGstAmountAttribute(): float
    {
        return $this->price * ($this->gst_rate / 100);
    }

    /**
     * Scope for active products.
     */
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    /**
     * Scope for in-stock products.
     */
    public function scopeInStock($query)
    {
        return $query->where('stock', '>', 0);
    }

    /**
     * Check if product is in stock.
     */
    public function isInStock(): bool
    {
        return $this->stock > 0;
    }
}
