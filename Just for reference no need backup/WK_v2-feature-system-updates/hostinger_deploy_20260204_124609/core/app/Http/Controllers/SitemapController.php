<?php

namespace App\Http\Controllers;

use App\Models\Product;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Cache;

class SitemapController extends Controller
{
    private const SITE_URL = 'https://waferking.com';
    private const CACHE_HOURS = 6;

    /**
     * Generate dynamic XML sitemap
     * Cached for 6 hours to reduce database load
     */
    public function index(): Response
    {
        $xml = Cache::remember('sitemap_xml', now()->addHours(self::CACHE_HOURS), function () {
            return $this->generateSitemap();
        });

        return response($xml, 200)
            ->header('Content-Type', 'application/xml');
    }

    /**
     * Generate the sitemap XML content
     */
    private function generateSitemap(): string
    {
        $urls = [];

        // Static pages
        $staticPages = [
            ['loc' => '/', 'priority' => '1.0', 'changefreq' => 'daily'],
            ['loc' => '/products', 'priority' => '0.9', 'changefreq' => 'daily'],
            ['loc' => '/about', 'priority' => '0.7', 'changefreq' => 'monthly'],
            ['loc' => '/contact', 'priority' => '0.7', 'changefreq' => 'monthly'],
            ['loc' => '/faq', 'priority' => '0.6', 'changefreq' => 'monthly'],
            ['loc' => '/privacy-policy', 'priority' => '0.3', 'changefreq' => 'yearly'],
            ['loc' => '/terms', 'priority' => '0.3', 'changefreq' => 'yearly'],
            ['loc' => '/shipping-policy', 'priority' => '0.4', 'changefreq' => 'monthly'],
            ['loc' => '/refund-policy', 'priority' => '0.4', 'changefreq' => 'monthly'],
        ];

        foreach ($staticPages as $page) {
            $urls[] = [
                'loc' => self::SITE_URL . $page['loc'],
                'lastmod' => now()->toW3cString(),
                'changefreq' => $page['changefreq'],
                'priority' => $page['priority'],
            ];
        }

        // Dynamic product pages - only active products
        $products = Product::where('is_active', true)
            ->select('slug', 'updated_at')
            ->get();

        foreach ($products as $product) {
            $urls[] = [
                'loc' => self::SITE_URL . '/products/' . $product->slug,
                'lastmod' => $product->updated_at->toW3cString(),
                'changefreq' => 'weekly',
                'priority' => '0.8',
            ];
        }

        return $this->buildXml($urls);
    }

    /**
     * Build the XML string from URL array
     */
    private function buildXml(array $urls): string
    {
        $xml = '<?xml version="1.0" encoding="UTF-8"?>' . PHP_EOL;
        $xml .= '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' . PHP_EOL;

        foreach ($urls as $url) {
            $xml .= '  <url>' . PHP_EOL;
            $xml .= '    <loc>' . htmlspecialchars($url['loc']) . '</loc>' . PHP_EOL;
            $xml .= '    <lastmod>' . $url['lastmod'] . '</lastmod>' . PHP_EOL;
            $xml .= '    <changefreq>' . $url['changefreq'] . '</changefreq>' . PHP_EOL;
            $xml .= '    <priority>' . $url['priority'] . '</priority>' . PHP_EOL;
            $xml .= '  </url>' . PHP_EOL;
        }

        $xml .= '</urlset>';

        return $xml;
    }

    /**
     * Clear sitemap cache (call when products are updated)
     */
    public static function clearCache(): void
    {
        Cache::forget('sitemap_xml');
    }
}
