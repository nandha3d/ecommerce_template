<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Support\Str;

/**
 * Page Model
 * 
 * Simple CMS for static pages (About, Contact, Terms, etc.)
 */
class Page extends Model
{
    use HasFactory, SoftDeletes;

    // Template types
    const TEMPLATE_DEFAULT = 'default';
    const TEMPLATE_FULL_WIDTH = 'full-width';
    const TEMPLATE_SIDEBAR = 'sidebar';

    protected $fillable = [
        'title',
        'slug',
        'content',
        'meta_title',
        'meta_description',
        'meta_keywords',
        'featured_image',
        'template',
        'is_published',
        'show_in_menu',
        'menu_order',
        'published_at',
        'created_by',
        'updated_by',
    ];

    protected function casts(): array
    {
        return [
            'is_published' => 'boolean',
            'show_in_menu' => 'boolean',
            'published_at' => 'datetime',
        ];
    }

    protected static function boot()
    {
        parent::boot();

        static::creating(function ($page) {
            if (!$page->slug) {
                $page->slug = Str::slug($page->title);
            }
        });

        static::updating(function ($page) {
            if ($page->isDirty('is_published') && $page->is_published && !$page->published_at) {
                $page->published_at = now();
            }
        });
    }

    // Relationships

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function updater(): BelongsTo
    {
        return $this->belongsTo(User::class, 'updated_by');
    }

    // Scopes

    public function scopePublished($query)
    {
        return $query->where('is_published', true);
    }

    public function scopeInMenu($query)
    {
        return $query->where('show_in_menu', true)
            ->where('is_published', true)
            ->orderBy('menu_order');
    }

    /**
     * Get the page URL
     */
    public function getUrlAttribute(): string
    {
        return "/page/{$this->slug}";
    }

    /**
     * Get effective meta title
     */
    public function getEffectiveMetaTitleAttribute(): string
    {
        return $this->meta_title ?: $this->title;
    }

    /**
     * Get excerpt from content
     */
    public function getExcerptAttribute(): string
    {
        return Str::limit(strip_tags($this->content), 160);
    }
}
