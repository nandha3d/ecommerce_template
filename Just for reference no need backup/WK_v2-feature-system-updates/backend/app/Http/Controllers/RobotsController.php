<?php

namespace App\Http\Controllers;

use Illuminate\Http\Response;

class RobotsController extends Controller
{
    private const SITE_URL = 'https://waferking.com';

    /**
     * Serve robots.txt dynamically
     * This allows environment-specific configuration
     */
    public function index(): Response
    {
        $content = <<<ROBOTS
User-agent: *
Disallow: /cart
Disallow: /checkout
Disallow: /profile
Disallow: /orders
Disallow: /admin
Disallow: /api/

# Allow CSS, JS, and images for proper rendering
Allow: /assets/
Allow: /*.css
Allow: /*.js
Allow: /*.jpg
Allow: /*.jpeg
Allow: /*.png
Allow: /*.gif
Allow: /*.webp
Allow: /*.svg

# Crawl delay (optional, helps with shared hosting)
Crawl-delay: 1

# Sitemap location
Sitemap: {$this->getSitemapUrl()}
ROBOTS;

        return response($content, 200)
            ->header('Content-Type', 'text/plain');
    }

    /**
     * Get the sitemap URL
     */
    private function getSitemapUrl(): string
    {
        return self::SITE_URL . '/sitemap.xml';
    }
}
