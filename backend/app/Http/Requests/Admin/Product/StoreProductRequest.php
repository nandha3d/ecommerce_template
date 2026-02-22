<?php

namespace App\Http\Requests\Admin\Product;

use Illuminate\Foundation\Http\FormRequest;

class StoreProductRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // Auth handled by middleware/controller
    }

    public function rules(): array
    {
        return [
            'name' => 'required|string|max:255',
            'slug' => 'nullable|string|unique:products,slug',
            'sku' => 'required|string|unique:products,sku',
            'description' => 'nullable|string',
            'short_description' => 'nullable|string|max:500',
            
            // Pricing
            'price' => 'required|numeric|min:0',
            'sale_price' => 'nullable|numeric|min:0|lt:price',
            'cost_price' => 'nullable|numeric|min:0',

            // Stock
            'stock_quantity' => 'required|integer|min:0',
            'stock_threshold' => 'nullable|integer|min:0',

            // Physical Attributes
            'weight' => 'nullable|numeric|min:0',
            'length' => 'nullable|numeric|min:0',
            'breadth' => 'nullable|numeric|min:0',
            'height' => 'nullable|numeric|min:0',

            'brand_id' => 'nullable|exists:brands,id',
            'category_ids' => 'nullable|array',
            'category_ids.*' => 'exists:categories,id',
            
            // Status
            'is_active' => 'boolean',
            'is_featured' => 'boolean',
            'is_new' => 'boolean',
            'is_bestseller' => 'boolean',
            
            // SEO & Content
            'seo_title' => 'nullable|string|max:255',
            'seo_description' => 'nullable|string|max:500',
            'nutrition_facts' => 'nullable|array',
            'ingredients' => 'nullable|string',
            'benefits' => 'nullable|array',
            'tags' => 'nullable|array',
            'tags.*' => 'string|max:50',

            // Digital
            'is_digital' => 'boolean',
            'is_downloadable' => 'boolean',
            'download_limit' => 'nullable|integer|min:1',
            'download_expiry_days' => 'nullable|integer|min:1',

            // Customization
            'has_customization' => 'boolean',
            'customization_fields' => 'nullable|array',
            'custom_tabs' => 'nullable|array',
            'custom_tabs.*.title' => 'required_with:custom_tabs|string|max:100',
            'custom_tabs.*.content' => 'required_with:custom_tabs|string',

            'image_layout' => 'nullable|in:horizontal,vertical',
            'addon_groups' => 'nullable|array',
            'addon_groups.*.name' => 'required_with:addon_groups|string|max:100',
            'addon_groups.*.options' => 'nullable|array', // Allow empty options on creation

            'specifications' => 'nullable|array',
            'specifications.*.section' => 'required_with:specifications|string|max:255',
            'specifications.*.properties' => 'nullable|array',
            'specifications.*.properties.*.key' => 'required|string|max:100',
            'specifications.*.properties.*.value' => 'required|string|max:255',

            'images' => 'nullable|array',
            'images.*' => 'string',
            'video_link' => 'nullable|string|max:255',

            // VARIANTS VALIDATION (Detailed)
            'variants' => 'nullable|array',
            'variants.*.id' => 'nullable|integer|exists:product_variants,id',
            'variants.*.sku' => 'required_with:variants|string|distinct|max:100',
            'variants.*.price' => 'required_with:variants|numeric|min:0',
            'variants.*.sale_price' => 'nullable|numeric|min:0',
            'variants.*.cost_price' => 'nullable|numeric|min:0',
            'variants.*.stock' => 'nullable|integer|min:0',
            'variants.*.is_active' => 'nullable|boolean',
            'variants.*.attributes' => 'nullable|array',
            'variants.*.image' => 'nullable|string',

            // Compliance
            'fssai_license' => 'nullable|string|max:255',
            'batch_no' => 'nullable|string|max:255',
            'manufacturing_date' => 'nullable|date',
            'expiry_date' => 'nullable|date|after_or_equal:manufacturing_date',
            'origin_country' => 'nullable|string|max:255',
            'hs_code' => 'nullable|string|max:255',
            'is_returnable' => 'boolean',
            'return_policy_days' => 'nullable|integer|min:0',
            
            // Social Media
            'og_title' => 'nullable|string|max:255',
            'og_description' => 'nullable|string|max:500',
            'og_image' => 'nullable|string|max:255',
            'twitter_title' => 'nullable|string|max:255',
            'twitter_description' => 'nullable|string|max:500',
            'twitter_image' => 'nullable|string|max:255',
            
            // Sitemap
            'include_in_sitemap' => 'boolean',
            'sitemap_priority' => 'nullable|numeric|min:0|max:1',
            'sitemap_change_frequency' => 'nullable|string|in:always,hourly,daily,weekly,monthly,yearly,never',
        ];
    }

    /**
     * Prepare data for validation
     */
    protected function prepareForValidation()
    {
        // Sanitize description HTML before validation
        if ($this->has('description')) {
            $this->merge([
                'description' => strip_tags(
                    $this->description,
                    '<p><br><strong><em><u><h1><h2><h3><ul><ol><li><a><blockquote><code><pre><div><span><table><thead><tbody><tr><th><td>'
                )
            ]);
        }

        // Sanitize custom tabs content
        if ($this->has('custom_tabs') && is_array($this->custom_tabs)) {
            $tabs = $this->custom_tabs;
            foreach ($tabs as &$tab) {
                if (isset($tab['content'])) {
                    $tab['content'] = strip_tags(
                        $tab['content'],
                        '<p><br><strong><em><u><h1><h2><h3><ul><ol><li><a><blockquote><code><pre><div><span><table><thead><tbody><tr><th><td>'
                    );
                }
            }
            $this->merge(['custom_tabs' => $tabs]);
        }
    }
}
