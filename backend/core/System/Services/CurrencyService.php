<?php
declare(strict_types=1);

namespace Core\System\Services;

use App\Models\Currency;
use Illuminate\Support\Facades\Cache;

use App\Repositories\CurrencyRepositoryInterface;
use App\Services\SecurityAuditService;

class CurrencyService
{
    private const CACHE_TTL = 3600; // 1 hour

    public function __construct(
        private CurrencyRepositoryInterface $repository,
        private SecurityAuditService $auditService
    ) {}

    /**
     * Get the System Base Currency (Strict).
     * This is the ONLY currency allowed for database storage.
     */
    public function getBaseCurrency(): Currency
    {
        return Cache::remember('currency:base', self::CACHE_TTL, function () {
            // STRICT: Must exist and be unique.
            return Currency::where('is_base', true)->firstOrFail();
        });
    }

    /**
     * Get the active display currency.
     * Logic: User Setting > Cookie > System Default (Base usually).
     * 
     * @param string|null $requestedCode From request/cookie
     */
    public function getDisplayCurrency(?string $requestedCode = null): Currency
    {
        // 1. If explicit code requested and valid, use it.
        if ($requestedCode) {
            $currency = $this->getCurrencyByCode($requestedCode);
            if ($currency && $currency->is_active) {
                return $currency;
            }
        }

        // 2. Check Authenticated User preference (TODO: Add to User model)
        // if (auth()->check() && auth()->user()->currency) { ... }

        // 3. Fallback to System Default (Display Default, distinct from Base)
        return Cache::remember('currency:default', self::CACHE_TTL, function () {
            return Currency::where('is_default', true)->first() 
                ?? $this->getBaseCurrency();
        });
    }

    /**
     * Get all active currencies for switcher.
     */
    public function getActiveCurrencies()
    {
        return Cache::remember('currency:active_list', self::CACHE_TTL, function () {
            return Currency::where('is_active', true)->get();
        });
    }

    /**
     * Validate and retrieve currency by code.
     */
    public function getCurrencyByCode(string $code): ?Currency
    {
        return Cache::remember("currency:code:{$code}", self::CACHE_TTL, function () use ($code) {
            return Currency::where('code', strtoupper($code))->first();
        });
    }

    /**
     * Clear currency caches (Admin use).
     */
    public function clearCache(): void
    {
        Cache::forget('currency:base');
        Cache::forget('currency:default');
        Cache::forget('currency:active_list');
    }

    public function create(array $data): Currency
    {
        if (($data['is_base'] ?? false) && Currency::where('is_base', true)->exists()) {
            throw new \RuntimeException("A base currency already exists.");
        }

        if (Currency::count() === 0) {
            $data['is_base'] = true;
            $data['is_default'] = true;
            $data['exchange_rate'] = 1.0;
        }

        if ($data['is_default'] ?? false) {
            $this->repository->resetDefaults();
        }

        $currency = $this->repository->create($data);
        $this->clearCache();
        
        $this->auditService->log('currency_create', $currency, ['code' => $currency->code]);

        return $currency;
    }

    public function update(Currency $currency, array $data): Currency
    {
        if ($currency->is_base && isset($data['exchange_rate']) && $data['exchange_rate'] != 1) {
            throw new \RuntimeException("Base currency exchange rate must always be 1.");
        }

        if ($currency->is_base && isset($data['is_active']) && !$data['is_active']) {
            throw new \RuntimeException("Cannot deactivate base currency.");
        }

        $updated = $this->repository->update($currency, $data);
        $this->clearCache();
        
        $this->auditService->log('currency_update', $updated, ['code' => $updated->code]);

        return $updated;
    }

    public function delete(Currency $currency): bool
    {
        if ($currency->is_base) {
            throw new \RuntimeException("Cannot delete base currency.");
        }

        if ($currency->is_default) {
            throw new \RuntimeException("Cannot delete default currency.");
        }

        $this->auditService->log('currency_delete', $currency, ['code' => $currency->code]);
        
        $this->clearCache();
        return $this->repository->delete($currency);
    }

    public function toggleActive(Currency $currency): Currency
    {
        return $this->update($currency, ['is_active' => !$currency->is_active]);
    }

    public function setDefault(Currency $currency): Currency
    {
        if (!$currency->is_active) {
            throw new \RuntimeException("Cannot set inactive currency as default.");
        }

        $this->repository->resetDefaults();
        return $this->update($currency, ['is_default' => true]);
    }
}
