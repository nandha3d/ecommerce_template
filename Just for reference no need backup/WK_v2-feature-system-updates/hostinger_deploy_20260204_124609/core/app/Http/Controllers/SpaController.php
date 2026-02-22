<?php

namespace App\Http\Controllers;

use App\Models\Product;
use Illuminate\Http\Request;

class SpaController extends Controller
{
    private const DEFAULT_TITLE = 'Pure Grains - Premium Black Rice Wafer Snacks';
    private const DEFAULT_DESCRIPTION = 'Discover premium black rice wafer snacks from Pure Grains. Healthy, delicious, and crafted with traditional recipes. Order online for doorstep delivery across India.';
    private const DEFAULT_OG_IMAGE = '/hero-product.png';

    /**
     * Get Site URL from config
     */
    private function getSiteUrl(): string
    {
        return config('app.url', 'https://puregrains.animazon.in');
    }

    /**
     * Get Site Name from config
     */
    private function getSiteName(): string
    {
        return config('app.name', 'Pure Grains');
    }

    /**
     * Serve the SPA with injected meta tags
     */
    public function spa(Request $request)
    {
        $path = trim($request->path(), '/');
        
        // Try multiple possible locations for the React index.html
        // Priority: spa/ (Hostinger) > build/ > public/app/ (dev)
        $possiblePaths = [
            base_path('../app/index.html'),      // Hostinger production
            base_path('../app/index.html'),    // Alternative production
            base_path('../app/index.html'),    // Local development
        ];
        
        $htmlPath = null;
        foreach ($possiblePaths as $tryPath) {
            if (file_exists($tryPath)) {
                $htmlPath = $tryPath;
                break;
            }
        }
        
        if (!$htmlPath) {
            return response('Frontend app not built. Run `npm run build` in the frontend directory.', 404)
                ->header('Content-Type', 'text/plain');
        }

        $html = file_get_contents($htmlPath);
        $meta = $this->resolveMetaForPath($path);

        foreach ($meta as $key => $value) {
            $html = str_replace("__{$key}__", $value, $html);
        }

        return response($html)->header('Content-Type', 'text/html');
    }

    /**
     * Resolve meta tags based on the current path
     */
    private function resolveMetaForPath(string $path): array
    {
        // Product detail page: /products/{slug}
        if (preg_match('#^products/([a-z0-9\-]+)$#', $path, $matches)) {
            return $this->getProductMeta($matches[1]);
        }

        // Products listing page
        if ($path === 'products') {
            return $this->getProductsListingMeta();
        }

        // Static pages with custom meta
        return $this->getDefaultMeta($path);
    }

    /**
     * Get meta tags for a specific product
     */
    private function getProductMeta(string $slug): array
    {
        $product = Product::where('slug', $slug)->where('is_active', true)->first();

        if (!$product) {
            return $this->getDefaultMeta('products/' . $slug);
        }

        $siteUrl = $this->getSiteUrl();
        $siteName = $this->getSiteName();

        $title = $product->name . ' | ' . $siteName;
        $description = $product->short_description ?: mb_substr(strip_tags($product->description ?? ''), 0, 160);
        $image = $product->image_url
            ? (str_starts_with($product->image_url, 'http') ? $product->image_url : $siteUrl . $product->image_url)
            : $siteUrl . self::DEFAULT_OG_IMAGE;
        $canonical = $siteUrl . '/products/' . $slug;

        // Calculate price valid until (1 year from now)
        $priceValidUntil = date('Y-m-d', strtotime('+1 year'));

        $jsonLd = json_encode([
            '@context' => 'https://schema.org',
            '@type' => 'Product',
            'name' => $product->name,
            'description' => $description,
            'image' => [$image], // Array format for images
            'sku' => $product->sku ?? '',
            'url' => $canonical,
            'brand' => [
                '@type' => 'Brand',
                'name' => $product->brand ?: $siteName,
            ],
            'offers' => [
                '@type' => 'Offer',
                'priceCurrency' => 'INR',
                'price' => number_format((float) $product->price, 2, '.', ''),
                'availability' => $product->stock > 0
                    ? 'https://schema.org/InStock'
                    : 'https://schema.org/OutOfStock',
                'url' => $canonical,
                'priceValidUntil' => $priceValidUntil,
                'seller' => [
                    '@type' => 'Organization',
                    'name' => $siteName,
                ],
            ],
        ], JSON_UNESCAPED_SLASHES);

        return [
            'TITLE' => htmlspecialchars($title, ENT_QUOTES, 'UTF-8'),
            'DESCRIPTION' => htmlspecialchars($description, ENT_QUOTES, 'UTF-8'),
            'CANONICAL' => $canonical,
            'OG_TITLE' => htmlspecialchars($title, ENT_QUOTES, 'UTF-8'),
            'OG_DESCRIPTION' => htmlspecialchars($description, ENT_QUOTES, 'UTF-8'),
            'OG_IMAGE' => $image,
            'JSON_LD' => $jsonLd,
        ];
    }

    /**
     * Get meta tags for the products listing page
     */
    private function getProductsListingMeta(): array
    {
        $siteUrl = $this->getSiteUrl();
        $siteName = $this->getSiteName();

        $title = 'Shop Premium Black Rice Wafers | ' . $siteName;
        $description = 'Browse our collection of premium black rice wafer snacks. Traditional herbs, healthy ingredients, and delicious flavors. Order online for doorstep delivery.';
        $canonical = $siteUrl . '/products';

        // Get active products for ItemList schema
        $products = Product::where('is_active', true)
            ->select('id', 'name', 'slug', 'image', 'price')
            ->get();

        // Build ItemList schema
        $itemListElement = [];
        foreach ($products as $index => $product) {
            $productImage = $product->image_url
                ? (str_starts_with($product->image_url, 'http') ? $product->image_url : $siteUrl . $product->image_url)
                : $siteUrl . self::DEFAULT_OG_IMAGE;

            $itemListElement[] = [
                '@type' => 'ListItem',
                'position' => $index + 1,
                'name' => $product->name,
                'url' => $siteUrl . '/products/' . $product->slug,
                'image' => $productImage,
            ];
        }

        $jsonLd = json_encode([
            [
                '@context' => 'https://schema.org',
                '@type' => 'BreadcrumbList',
                'itemListElement' => [
                    [
                        '@type' => 'ListItem',
                        'position' => 1,
                        'name' => 'Home',
                        'item' => $siteUrl,
                    ],
                    [
                        '@type' => 'ListItem',
                        'position' => 2,
                        'name' => 'Products',
                        'item' => $canonical,
                    ],
                ],
            ],
            [
                '@context' => 'https://schema.org',
                '@type' => 'ItemList',
                'name' => 'Wafer King Products',
                'numberOfItems' => count($products),
                'itemListElement' => $itemListElement,
            ],
        ], JSON_UNESCAPED_SLASHES);

        return [
            'TITLE' => htmlspecialchars($title, ENT_QUOTES, 'UTF-8'),
            'DESCRIPTION' => htmlspecialchars($description, ENT_QUOTES, 'UTF-8'),
            'CANONICAL' => $canonical,
            'OG_TITLE' => htmlspecialchars($title, ENT_QUOTES, 'UTF-8'),
            'OG_DESCRIPTION' => htmlspecialchars($description, ENT_QUOTES, 'UTF-8'),
            'OG_IMAGE' => $siteUrl . self::DEFAULT_OG_IMAGE,
            'JSON_LD' => $jsonLd,
        ];
    }

    /**
     * Get default meta tags for static pages
     */
    private function getDefaultMeta(string $path): array
    {
        $siteUrl = $this->getSiteUrl();
        $siteName = $this->getSiteName();

        // Page-specific defaults
        $pageMeta = [
            '' => [
                'title' => self::DEFAULT_TITLE,
                'description' => self::DEFAULT_DESCRIPTION,
            ],
            'about' => [
                'title' => 'About Us | ' . $siteName,
                'description' => 'Learn about Wafer King - our story, mission, and commitment to creating premium black rice wafer snacks.',
            ],
            'contact' => [
                'title' => 'Contact Us | ' . $siteName,
                'description' => 'Get in touch with Wafer King. We\'d love to hear from you!',
            ],
            'faq' => [
                'title' => 'FAQ | ' . $siteName,
                'description' => 'Frequently asked questions about Wafer King products, ordering, and shipping.',
            ],
            'privacy-policy' => [
                'title' => 'Privacy Policy | ' . $siteName,
                'description' => 'Read the Wafer King privacy policy to understand how we handle your data.',
            ],
            'terms' => [
                'title' => 'Terms & Conditions | ' . $siteName,
                'description' => 'Terms and conditions for using the Wafer King website and our services.',
            ],
            'shipping-policy' => [
                'title' => 'Shipping Policy | ' . $siteName,
                'description' => 'Learn about Wafer King shipping policies, delivery times, and shipping charges.',
            ],
            'refund-policy' => [
                'title' => 'Refund Policy | ' . $siteName,
                'description' => 'Our refund and return policy for Wafer King products.',
            ],
        ];

        $meta = $pageMeta[$path] ?? [
            'title' => self::DEFAULT_TITLE,
            'description' => self::DEFAULT_DESCRIPTION,
        ];

        $canonical = $siteUrl . ($path ? '/' . $path : '');

        // Default Organization JSON-LD for home page
        $jsonLd = $path === '' ? json_encode([
            '@context' => 'https://schema.org',
            '@type' => 'Organization',
            'name' => $siteName,
            'url' => $siteUrl,
            'logo' => $siteUrl . '/images/waferkings-logo.png',
        ], JSON_UNESCAPED_SLASHES) : '{}';

        return [
            'TITLE' => htmlspecialchars($meta['title'], ENT_QUOTES, 'UTF-8'),
            'DESCRIPTION' => htmlspecialchars($meta['description'], ENT_QUOTES, 'UTF-8'),
            'CANONICAL' => $canonical,
            'OG_TITLE' => htmlspecialchars($meta['title'], ENT_QUOTES, 'UTF-8'),
            'OG_DESCRIPTION' => htmlspecialchars($meta['description'], ENT_QUOTES, 'UTF-8'),
            'OG_IMAGE' => $siteUrl . self::DEFAULT_OG_IMAGE,
            'JSON_LD' => $jsonLd,
        ];
    }
}

