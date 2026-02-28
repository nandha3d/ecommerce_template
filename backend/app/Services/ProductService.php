<?php
declare(strict_types=1);

namespace App\Services;

use App\Repositories\ProductRepositoryInterface;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use App\Models\ProductImage;
use App\Models\ProductVariant;
use Core\Product\Models\Product;
use App\Services\SecurityAuditService;
use App\Services\MediaService;
use App\Validators\VariantValidator;

class ProductService
{
    protected ProductRepositoryInterface $productRepository;
    protected MediaService $mediaService;
    protected VariantValidator $variantValidator;
    protected SecurityAuditService $auditService;

    public function __construct(
        ProductRepositoryInterface $productRepository,
        MediaService $mediaService,
        VariantValidator $variantValidator,
        SecurityAuditService $auditService
    ) {
        $this->productRepository = $productRepository;
        $this->mediaService = $mediaService;
        $this->variantValidator = $variantValidator;
        $this->auditService = $auditService;
    }
    
    public function createProduct(array $data): Product
    {
        return DB::transaction(function () use ($data) {
            $productData = array_intersect_key($data, array_flip([
                'name', 'slug', 'sku', 'description', 'short_description',
                'price', 'sale_price', 'cost_price',
                'stock_quantity', 'stock_threshold',
                'brand_id',
                'is_active', 'is_featured', 'is_new', 'is_bestseller',
                'seo_title', 'seo_description', 'ingredients',
                'weight', 'length', 'breadth', 'height',
                'is_digital', 'is_downloadable', 'download_limit', 'download_expiry_days',
                'has_customization', 'customization_fields', 'custom_tabs',
                'image_layout', 'specifications',
                'fssai_license', 'batch_no', 'manufacturing_date', 'expiry_date',
                'origin_country', 'hs_code', 'is_returnable', 'return_policy_days',
                'nutrition_facts', 'benefits', 'tags',
                'video_link', 'og_title', 'og_description', 'og_image',
                'twitter_title', 'twitter_description', 'twitter_image',
                'include_in_sitemap', 'sitemap_priority', 'sitemap_change_frequency'
            ]));

            if (empty($productData['slug']) && isset($productData['name'])) {
                $productData['slug'] = Str::slug($productData['name']);
            }

            // Ensure dimensions are not null
            $productData['weight'] = $productData['weight'] ?? 0;
            $productData['length'] = $productData['length'] ?? 0;
            $productData['breadth'] = $productData['breadth'] ?? 0;
            $productData['height'] = $productData['height'] ?? 0;
            
            // Ensure unique slug
            $baseSlug = $productData['slug'] ?? Str::slug($productData['name'] ?? '');
            $slug = $baseSlug;
            $counter = 1;
            while (Product::where('slug', $slug)->exists()) {
                $slug = $baseSlug . '-' . $counter;
                $counter++;
            }
            $productData['slug'] = $slug;

            $product = Product::create($productData);

            if (isset($data['category_ids'])) {
                $product->categories()->sync($data['category_ids']);
            }

            if (isset($data['images']) && is_array($data['images'])) {
                $this->syncImages($product, $data['images']);
            }

            if (isset($data['variants']) && is_array($data['variants'])) {
                $this->upsertVariants($product, $data['variants']);
            }

            if (isset($data['addon_groups'])) {
                $this->createAddonGroups($product, $data['addon_groups']);
            }

            $this->auditService->log('product_create', $product, [
                'sku' => $product->sku,
                'name' => $product->name
            ]);

            return $product->load(['brand', 'categories', 'images', 'variants', 'addonGroups.options']);
        });
    }

    public function updateProduct(Product $product, array $data): Product
    {
        return DB::transaction(function () use ($product, $data) {
            // Update basic product details
            $productData = array_intersect_key($data, array_flip([
                'name', 'slug', 'sku', 'description', 'short_description',
                'price', 'sale_price', 'cost_price',
                'stock_quantity', 'stock_threshold',
                'brand_id',
                'is_active', 'is_featured', 'is_new', 'is_bestseller',
                'seo_title', 'seo_description', 'ingredients',
                'weight', 'length', 'breadth', 'height',
                'is_digital', 'is_downloadable', 'download_limit', 'download_expiry_days',
                'has_customization', 'customization_fields', 'custom_tabs',
                'image_layout', 'specifications',
                'fssai_license', 'batch_no', 'manufacturing_date', 'expiry_date',
                'origin_country', 'hs_code', 'is_returnable', 'return_policy_days',
                'nutrition_facts', 'benefits', 'tags',
                'video_link', 'og_title', 'og_description', 'og_image',
                'twitter_title', 'twitter_description', 'twitter_image',
                'include_in_sitemap', 'sitemap_priority', 'sitemap_change_frequency'
            ]));

            // Generate slug if name changed and slug not provided
            if (!isset($data['slug']) && isset($data['name']) && $data['name'] !== $product->name) {
                $productData['slug'] = Str::slug($data['name']);
            }

            // Ensure dimensions are not null
            $productData['weight'] = $productData['weight'] ?? 0;
            $productData['length'] = $productData['length'] ?? 0;
            $productData['breadth'] = $productData['breadth'] ?? 0;
            $productData['height'] = $productData['height'] ?? 0;

            $originalData = $product->getOriginal();
            $product->update($productData);

            // Sync categories (many-to-many relationship)
            if (isset($data['category_ids'])) {
                $product->categories()->sync($data['category_ids']);
            }

            // Handle Images
            if (isset($data['images']) && is_array($data['images'])) {
                $this->syncImages($product, $data['images']);
            }

            // Handle Variants
            if (isset($data['variants']) && is_array($data['variants'])) {
                if (empty($data['variants'])) {
                    throw new \RuntimeException("Product must have at least one variant.");
                }
                $this->upsertVariants($product, $data['variants']);
            }

            // Handle Addon Groups
            if (isset($data['addon_groups'])) {
                $product->addonGroups()->delete();
                if (!empty($data['addon_groups'])) {
                    $this->createAddonGroups($product, $data['addon_groups']);
                }
            }

            $this->auditService->log('product_update', $product, [
                'changes' => array_diff_assoc($product->getChanges(), $originalData),
            ]);

            return $product->load([
                'brand', 
                'categories', 
                'images', 
                'variants', 
                'addonGroups.options'
            ]);
        });
    }

    private function syncImages(Product $product, array $images): void
    {
        $existingIds = [];
        
        foreach ($images as $index => $imageData) {
            if (is_string($imageData)) {
                $image = ProductImage::create([
                    'product_id' => $product->id,
                    'url' => $imageData,
                    'alt_text' => null,
                    'is_primary' => $index === 0,
                    'sort_order' => $index,
                ]);
                $existingIds[] = $image->id;
            } elseif (is_array($imageData)) {
                if (isset($imageData['id'])) {
                    $image = ProductImage::find($imageData['id']);
                    if ($image && $image->product_id === $product->id) {
                        $image->update([
                            'url' => $imageData['url'],
                            'alt_text' => $imageData['alt_text'] ?? null,
                            'is_primary' => $imageData['is_primary'] ?? false,
                            'sort_order' => $index,
                        ]);
                        $existingIds[] = $image->id;
                    }
                } elseif (isset($imageData['url'])) {
                    $image = ProductImage::create([
                        'product_id' => $product->id,
                        'url' => $imageData['url'],
                        'alt_text' => $imageData['alt_text'] ?? null,
                        'is_primary' => $imageData['is_primary'] ?? false,
                        'sort_order' => $index,
                    ]);
                    $existingIds[] = $image->id;
                }
            }
        }
        
        $product->images()->whereNotIn('id', $existingIds)->delete();
    }

    private function upsertVariants(Product $product, array $variants): void
    {
        $existingIds = [];
        
        if (empty($variants) && $product->variants()->count() > 0) {
             throw new \RuntimeException("Cannot remove all variants. A product must have at least one sellable variant.");
        }

        foreach ($variants as $index => $variantData) {
            // Nested transactions are handled as savepoints in Laravel
            DB::transaction(function () use ($product, $variantData, $index, &$existingIds) {
                $this->variantValidator->validate($variantData);

                $skuQuery = ProductVariant::where('sku', $variantData['sku']);
                if (isset($variantData['id'])) {
                    $skuQuery->where('id', '!=', $variantData['id']);
                }
                if ($skuQuery->exists()) {
                    throw new \InvalidArgumentException("SKU '{$variantData['sku']}' already exists.");
                }

                if (isset($variantData['id'])) {
                    $variant = ProductVariant::find($variantData['id']);
                    if ($variant && $variant->product_id === $product->id) {
                        $variant->update(array_intersect_key($variantData, array_flip([
                            'sku', 'name', 'price', 'sale_price', 'cost_price', 
                            'image', 'is_active', 'manufacturer_code', 'barcode'
                        ])) + [
                            'weight' => $variantData['weight'] ?? 0,
                            'length' => $variantData['length'] ?? 0,
                            'breadth' => $variantData['breadth'] ?? 0,
                            'height' => $variantData['height'] ?? 0,
                            'stock_quantity' => $variantData['stock'] ?? $variantData['stock_quantity'] ?? 0,
                            'low_stock_threshold' => $variantData['stock_threshold'] ?? $variantData['low_stock_threshold'] ?? 10,
                        ]);
                        $existingIds[] = $variant->id;
                    }
                } else {
                    $variant = ProductVariant::create([
                        'product_id' => $product->id,
                        'sku' => $variantData['sku'],
                        'name' => $variantData['name'] ?? null,
                        'price' => $variantData['price'],
                        'sale_price' => $variantData['sale_price'] ?? null,
                        'cost_price' => $variantData['cost_price'] ?? null,
                        'stock_quantity' => $variantData['stock'] ?? $variantData['stock_quantity'] ?? 0,
                        'low_stock_threshold' => $variantData['stock_threshold'] ?? $variantData['low_stock_threshold'] ?? 10,
                        'attributes' => $variantData['attributes'] ?? [],
                        'image' => $variantData['image'] ?? null,
                        'weight' => $variantData['weight'] ?? 0,
                        'length' => $variantData['length'] ?? 0,
                        'breadth' => $variantData['breadth'] ?? 0,
                        'height' => $variantData['height'] ?? 0,
                        'is_active' => $variantData['is_active'] ?? true,
                        'manufacturer_code' => $variantData['manufacturer_code'] ?? null,
                        'barcode' => $variantData['barcode'] ?? null,
                    ]);
                    $existingIds[] = $variant->id;
                }
            });
        }

        if (empty($existingIds)) {
             throw new \RuntimeException("Operation failed: Product would have 0 variants.");
        }

        $product->variants()->whereNotIn('id', $existingIds)->delete();
    }

    private function createAddonGroups(Product $product, array $groups): void
    {
        foreach ($groups as $groupIndex => $groupData) {
            $group = \App\Models\ProductAddonGroup::create([
                'product_id' => $product->id,
                'name' => $groupData['name'],
                'selection_type' => $groupData['selection_type'] ?? 'multiple',
                'is_required' => $groupData['is_required'] ?? false,
                'min_selections' => $groupData['min_selections'] ?? 0,
                'max_selections' => $groupData['max_selections'] ?? null,
                'sort_order' => $groupIndex,
            ]);

            if (!empty($groupData['options'])) {
                foreach ($groupData['options'] as $optIndex => $optData) {
                    \App\Models\ProductAddonOption::create([
                        'addon_group_id' => $group->id,
                        'name' => $optData['name'],
                        'price' => $optData['price'] ?? 0,
                        'is_default' => $optData['is_default'] ?? false,
                        'sort_order' => $optIndex,
                    ]);
                }
            }
        }
    }
    public function bulkDelete(array $ids): int
    {
        return DB::transaction(function () use ($ids) {
            $count = 0;
            foreach ($ids as $id) {
                $product = Product::find($id);
                if ($product) {
                    $this->auditService->log('product_bulk_delete', $product, ['sku' => $product->sku]);
                    $this->productRepository->delete($product);
                    $count++;
                }
            }
            return $count;
        });
    }

    public function bulkUpdateStatus(array $ids, bool $status): int
    {
        return DB::transaction(function () use ($ids, $status) {
            $count = 0;
            foreach ($ids as $id) {
                $product = Product::find($id);
                if ($product) {
                    $this->auditService->log('product_bulk_status_update', $product, ['new_status' => $status]);
                    $this->productRepository->updateStatus($product, $status);
                    $count++;
                }
            }
            return $count;
        });
    }

    public function bulkUpdateFeature(array $ids, bool $featured): int
    {
        return DB::transaction(function () use ($ids, $featured) {
            $count = 0;
            foreach ($ids as $id) {
                $product = Product::find($id);
                if ($product) {
                    $this->auditService->log('product_bulk_feature_update', $product, ['is_featured' => $featured]);
                    $this->productRepository->updateFeature($product, $featured);
                    $count++;
                }
            }
            return $count;
        });
    }
}
