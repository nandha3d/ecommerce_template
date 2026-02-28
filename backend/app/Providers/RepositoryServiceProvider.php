<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;

class RepositoryServiceProvider extends ServiceProvider
{
    /**
     * Register services.
     */
    public function register(): void
    {
        $this->app->bind(
            \App\Repositories\ProductRepositoryInterface::class,
            \App\Repositories\ProductRepository::class
        );
        $this->app->bind(
            \App\Repositories\CategoryRepositoryInterface::class,
            \App\Repositories\CategoryRepository::class
        );
        $this->app->bind(
            \App\Repositories\CartRepositoryInterface::class,
            \App\Repositories\CartRepository::class
        );
        $this->app->bind(
            \App\Repositories\OrderRepositoryInterface::class,
            \App\Repositories\OrderRepository::class
        );
        $this->app->bind(
            \App\Repositories\BrandRepositoryInterface::class,
            \App\Repositories\BrandRepository::class
        );
        $this->app->bind(
            \App\Repositories\UserRepositoryInterface::class,
            \App\Repositories\UserRepository::class
        );
        $this->app->bind(
            \App\Repositories\CouponRepositoryInterface::class,
            \App\Repositories\CouponRepository::class
        );
        $this->app->bind(
            \App\Repositories\AttributeRepositoryInterface::class,
            \App\Repositories\AttributeRepository::class
        );
        $this->app->bind(
            \App\Repositories\RefundRepositoryInterface::class,
            \App\Repositories\RefundRepository::class
        );
        $this->app->bind(
            \App\Repositories\TaxRepositoryInterface::class,
            \App\Repositories\TaxRepository::class
        );
        $this->app->bind(
            \App\Repositories\PageRepositoryInterface::class,
            \App\Repositories\PageRepository::class
        );
        $this->app->bind(
            \App\Repositories\ReviewRepositoryInterface::class,
            \App\Repositories\ReviewRepository::class
        );
        $this->app->bind(
            \App\Repositories\CurrencyRepositoryInterface::class,
            \App\Repositories\CurrencyRepository::class
        );
        $this->app->bind(
            \App\Repositories\TimezoneRepositoryInterface::class,
            \App\Repositories\TimezoneRepository::class
        );
        $this->app->bind(
            \App\Repositories\WarehouseRepositoryInterface::class,
            \App\Repositories\WarehouseRepository::class
        );
        $this->app->bind(
            \App\Repositories\FraudRepositoryInterface::class,
            \App\Repositories\FraudRepository::class
        );
        $this->app->bind(
            \App\Repositories\ThemeRepositoryInterface::class,
            \App\Repositories\ThemeRepository::class
        );
        $this->app->bind(
            \App\Repositories\ProductVariantRepositoryInterface::class,
            \App\Repositories\ProductVariantRepository::class
        );
    }

    /**
     * Bootstrap services.
     */
    public function boot(): void
    {
        //
    }
}
