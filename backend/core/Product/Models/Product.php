<?php
declare(strict_types=1);

namespace Core\Product\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\SoftDeletes;
use App\Models\Brand;
use App\Models\Category;
use App\Models\ProductImage;
use App\Models\ProductVariant;
use App\Models\Review;
use App\Models\ProductAddonGroup;
use App\Models\ProductDownload;
use App\Models\ProductAddon;
use App\Models\ProductBundle;
use App\Models\PriceOffer;
use App\Models\ProductCustomization;
use Database\Factories\ProductFactory;

class Product extends Model
{
    use HasFactory;

    /**
     * Create a new factory instance for the model.
     */
    protected static function newFactory()
    {
        return ProductFactory::new();
    }
    
    protected $appends = ['profit_margin'];

    protected $fillable = [
        'name',
        'slug',
        'description',
        'short_description',
        'price',
        'sale_price',
        'sku',
        'stock_quantity',
        'stock_status',
        'brand_id',
        'nutrition_facts',
        'ingredients',
        'benefits',
        'tags',
        'average_rating',
        'review_count',
        'is_featured',
        'is_bestseller',
        'is_new',
        'is_active',
        'seo_title',
        'seo_description',
        // Shipping Dimensions
        'weight',
        'length',
        'breadth',
        'height',
        // New fields
        'is_digital',
        'is_downloadable',
        'download_limit',
        'download_expiry_days',
        'has_customization',
        'customization_fields',
        'custom_tabs',
        'image_layout',
        'specifications',
        // Compliance
        'fssai_license',
        'batch_no',
        'manufacturing_date',
        'expiry_date',
        'origin_country',
        'hs_code',
        'is_returnable',
        'return_policy_days',
        'stock_threshold',
        'video_link',
        'og_title',
        'og_description',
        'og_image',
        'twitter_title',
        'twitter_description',
        'twitter_image',
        'include_in_sitemap',
        'sitemap_priority',
        'sitemap_change_frequency',
    ];

    protected $casts = [
        'price' => 'integer',
        'sale_price' => 'integer',
        'stock_quantity' => 'integer',
        'stock_threshold' => 'integer',
        'nutrition_facts' => 'array',
        'specifications' => 'array',
        'benefits' => 'array',
        'tags' => 'array',
        'average_rating' => 'decimal:2',
        'review_count' => 'integer',
        'is_featured' => 'boolean',
        'is_bestseller' => 'boolean',
        'is_new' => 'boolean',
        'is_active' => 'boolean',
        // Dimensions
        'price' => 'integer',
        'sale_price' => 'integer',
        'cost_price' => 'integer',
        'weight' => 'decimal:2',
        'length' => 'decimal:2',
        'breadth' => 'decimal:2',
        'height' => 'decimal:2',
        // Compliance
        'manufacturing_date' => 'date',
        'expiry_date' => 'date',
        'is_returnable' => 'boolean',
        'return_policy_days' => 'integer',
        // New casts
        'is_digital' => 'boolean',
        'is_downloadable' => 'boolean',
        'download_limit' => 'integer',
        'download_expiry_days' => 'integer',
        'has_customization' => 'boolean',
        'customization_fields' => 'array',
        'custom_tabs' => 'array',
        'include_in_sitemap' => 'boolean',
        'sitemap_priority' => 'decimal:1',
    ];

    /**
     * Get the brand that owns the product.
     */
    public function brand(): BelongsTo
    {
        return $this->belongsTo(Brand::class);
    }

    /**
     * The categories that belong to the product.
     */
    public function categories(): BelongsToMany
    {
        return $this->belongsToMany(Category::class);
    }

    /**
     * Get the images for the product.
     */
    public function images(): HasMany
    {
        return $this->hasMany(ProductImage::class)->orderBy('sort_order');
    }

    /**
     * Get the primary image for the product.
     */
    public function primaryImage(): HasOne
    {
        return $this->hasOne(ProductImage::class)->where('is_primary', true);
    }

    /**
     * Get the variants for the product.
     */
    public function variants(): HasMany
    {
        return $this->hasMany(ProductVariant::class);
    }

    /**
     * Get the reviews for the product.
     */
    public function reviews(): HasMany
    {
        return $this->hasMany(Review::class);
    }

    /**
     * Get addon groups for this product.
     */
    public function addonGroups(): HasMany
    {
        return $this->hasMany(ProductAddonGroup::class)->orderBy('sort_order');
    }

    /**
     * Get downloads for this product (digital products).
     */
    public function downloads(): HasMany
    {
        return $this->hasMany(ProductDownload::class)->orderBy('sort_order');
    }

    // ============================================
    // MODULAR RELATIONSHIPS
    // ============================================

    /**
     * Get the add-ons available for this product.
     */
    public function addons(): BelongsToMany
    {
        return $this->belongsToMany(ProductAddon::class, 'product_addon_product', 'product_id', 'addon_id')
            ->withPivot('sort_order')
            ->orderByPivot('sort_order');
    }

    /**
     * Get bundles that include this product.
     */
    public function bundles(): BelongsToMany
    {
        return $this->belongsToMany(ProductBundle::class, 'product_bundle_items', 'product_id', 'bundle_id')
            ->withPivot(['variant_id', 'quantity', 'sort_order']);
    }

    /**
     * Get active price offers for this product.
     */
    public function offers(): BelongsToMany
    {
        return $this->belongsToMany(PriceOffer::class, 'price_offer_products', 'product_id', 'offer_id');
    }

    /**
     * Get active offers (currently valid date range).
     */
    public function activeOffers(): BelongsToMany
    {
        return $this->offers()
            ->where('is_active', true)
            ->where(function ($query) {
                $query->whereNull('starts_at')->orWhere('starts_at', '<=', now());
            })
            ->where(function ($query) {
                $query->whereNull('ends_at')->orWhere('ends_at', '>=', now());
            });
    }

    /**
     * Get customizations for this product.
     */
    public function customizations(): HasMany
    {
        return $this->hasMany(ProductCustomization::class);
    }

    // ============================================
    // SCOPES
    // ============================================

    /**
     * Scope for featured products.
     */
    public function scopeFeatured($query)
    {
        return $query->where('is_featured', true)->where('is_active', true);
    }

    /**
     * Scope for bestseller products.
     */
    public function scopeBestSellers($query)
    {
        return $query->where('is_bestseller', true)->where('is_active', true);
    }

    /**
     * Scope for new products.
     */
    public function scopeNew($query)
    {
        return $query->where('is_new', true)->where('is_active', true);
    }

    /**
     * Scope for active products.
     */
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    /**
     * Scope for search.
     */
    public function scopeSearch($query, string $term)
    {
        return $query->where(function ($q) use ($term) {
            $q->where('name', 'like', "%{$term}%")
              ->orWhere('description', 'like', "%{$term}%")
              ->orWhere('sku', 'like', "%{$term}%");
        });
    }

    // ============================================
    // ACCESSORS
    // ============================================

    public function getPriceAttribute($value)
    {
        return $value / 100;
    }

    public function setPriceAttribute($value)
    {
        $this->attributes['price'] = (int) round($value * 100);
    }

    public function getSalePriceAttribute($value)
    {
        return $value ? ($value / 100) : null;
    }

    public function setSalePriceAttribute($value)
    {
        $this->attributes['sale_price'] = $value ? (int) round($value * 100) : null;
    }

    public function getCostPriceAttribute($value)
    {
        return $value ? ($value / 100) : null;
    }

    public function setCostPriceAttribute($value)
    {
        $this->attributes['cost_price'] = $value ? (int) round($value * 100) : null;
    }

    /**
     * Get the current price (sale price if available).
     * @deprecated Use variant pricing.
     */
    public function getCurrentPriceAttribute(): float
    {
        // For backwards compatibility during migration, try variant first
        $variant = $this->variants->first();
        if ($variant) {
            return $variant->sale_price ?? $variant->price;
        }
        
        // SAFE FALLBACK: If no variants (should be rare), return 0 to prevent crash
        // This allows admin panel to load even if product is "broken"
        return 0.0;
    }

    /**
     * Get the discount percentage.
     */
    public function getDiscountPercentageAttribute(): int
    {
        $variant = $this->variants->first();
        if (!$variant) return 0;

        $price = $variant->price;
        $salePrice = $variant->sale_price;

        if (!$salePrice || $salePrice >= $price) {
            return 0;
        }
        return (int) round((($price - $salePrice) / $price) * 100);
    }

    /**
     * Check if product is in stock.
     */
    public function getIsInStockAttribute(): bool
    {
        // Check if ANY variant is in stock and active
        return $this->variants->where('stock_quantity', '>', 0)->where('is_active', true)->count() > 0;
    }

    /**
     * Get best available offer discount.
     */
    public function getBestOfferAttribute(): ?PriceOffer
    {
        return $this->activeOffers()->orderByDesc('discount_value')->first();
    }

    // ============================================
    // METHODS
    // ============================================

    /**
     * Update stock status based on quantity.
     * @deprecated Stock is managed at variant level.
     */
    public function updateStockStatus(): void
    {
        // no-op or delegate
    }

    /**
     * Calculate and update average rating.
     */
    public function updateRating(): void
    {
        $this->average_rating = $this->reviews()->where('is_approved', true)->avg('rating') ?? 0;
        $this->review_count = $this->reviews()->where('is_approved', true)->count();
        $this->save();
    }

    /**
     * Calculate final price with offers applied.
     * @deprecated Use ProductVariant::getEffectivePrice()
     */
    public function getFinalPrice(int $quantity = 1): float
    {
        \Log::warning("Deprecated method Product::getFinalPrice() called. Use ProductVariant.", [
            'product_id' => $this->id,
            'trace' => debug_backtrace(DEBUG_BACKTRACE_IGNORE_ARGS, 3)
        ]);
        throw new \LogicException("Product is not sellable directly. Please use a specific ProductVariant.");
    }

    public function getProfitMarginAttribute()
    {
        return $this->variants->first()?->profit_margin ?? 0;
    }
}
