import React, { createContext, useContext, useState, useMemo, useEffect, useCallback } from 'react';
import type { ThemeConfig } from '../types/storefront';
import axios from 'axios';
import api from '../services/api';

interface Currency {
    code: string;
    symbol: string;
    rate: number;
    decimals?: number;
    position?: 'left' | 'right';
}

interface ExchangeRates {
    [code: string]: number;
}

interface GlobalizationContextType {
    currency: Currency;
    setCurrency: (currency: Currency) => void;
    formatPrice: (amount: number) => string;
    locale: string;
    setLocale: (locale: string) => void;
    refreshContext: () => Promise<void>;
    exchangeRates: ExchangeRates;
    ratesLoading: boolean;
    ratesError: string | null;
    baseCurrency: string;
    setBaseCurrency: (code: string) => void;
    availableCurrencies: string[];
    convertPrice: (amount: number, fromCode?: string, toCode?: string) => number;
    // Multi-currency storefront
    enabledCurrencies: string[];
    addStorefrontCurrency: (code: string) => void;
    removeStorefrontCurrency: (code: string) => void;
    isStorefrontCurrency: (code: string) => boolean;
    site: {
        name: string;
        logo: string | null;
        favicon: string | null;
        tagline: string;
    };
    theme: ThemeConfig | null;
    isContextLoading: boolean;
}

// Well-known currency metadata — symbols and decimals
const CURRENCY_META: Record<string, { symbol: string; decimals: number }> = {
    USD: { symbol: '$', decimals: 2 },
    EUR: { symbol: '€', decimals: 2 },
    GBP: { symbol: '£', decimals: 2 },
    INR: { symbol: '₹', decimals: 2 },
    JPY: { symbol: '¥', decimals: 0 },
    CAD: { symbol: 'C$', decimals: 2 },
    AUD: { symbol: 'A$', decimals: 2 },
    CHF: { symbol: 'CHF', decimals: 2 },
    CNY: { symbol: '¥', decimals: 2 },
    SGD: { symbol: 'S$', decimals: 2 },
    HKD: { symbol: 'HK$', decimals: 2 },
    KRW: { symbol: '₩', decimals: 0 },
    MXN: { symbol: 'MX$', decimals: 2 },
    BRL: { symbol: 'R$', decimals: 2 },
    SEK: { symbol: 'kr', decimals: 2 },
    NOK: { symbol: 'kr', decimals: 2 },
    DKK: { symbol: 'kr', decimals: 2 },
    NZD: { symbol: 'NZ$', decimals: 2 },
    ZAR: { symbol: 'R', decimals: 2 },
    AED: { symbol: 'د.إ', decimals: 2 },
    THB: { symbol: '฿', decimals: 2 },
    MYR: { symbol: 'RM', decimals: 2 },
    PHP: { symbol: '₱', decimals: 2 },
    IDR: { symbol: 'Rp', decimals: 0 },
    TRY: { symbol: '₺', decimals: 2 },
    RUB: { symbol: '₽', decimals: 2 },
    PLN: { symbol: 'zł', decimals: 2 },
    CZK: { symbol: 'Kč', decimals: 2 },
    TWD: { symbol: 'NT$', decimals: 0 },
    SAR: { symbol: '﷼', decimals: 2 },
};

// Frequently used currencies to show first
const POPULAR_CURRENCIES = ['USD', 'EUR', 'GBP', 'INR', 'JPY', 'CAD', 'AUD', 'CHF', 'SGD', 'AED'];

const STOREFRONT_CURRENCIES_KEY = 'storefront_currencies';
const DEFAULT_STOREFRONT_CURRENCIES = ['USD', 'EUR', 'GBP', 'INR'];

function getStoredStorefrontCurrencies(): string[] {
    try {
        const raw = localStorage.getItem(STOREFRONT_CURRENCIES_KEY);
        if (raw) return JSON.parse(raw);
    } catch { }
    return DEFAULT_STOREFRONT_CURRENCIES;
}

const RATES_CACHE_KEY = 'exchange_rates_cache';
const RATES_CACHE_EXPIRY = 60 * 60 * 1000; // 1 hour

function getCachedRates(): { rates: ExchangeRates; base: string; timestamp: number } | null {
    try {
        const raw = localStorage.getItem(RATES_CACHE_KEY);
        if (!raw) return null;
        const cached = JSON.parse(raw);
        if (Date.now() - cached.timestamp < RATES_CACHE_EXPIRY) {
            return cached;
        }
        return null;
    } catch {
        return null;
    }
}

function setCachedRates(rates: ExchangeRates, base: string) {
    localStorage.setItem(RATES_CACHE_KEY, JSON.stringify({ rates, base, timestamp: Date.now() }));
}

const GlobalizationContext = createContext<GlobalizationContextType | undefined>(undefined);

export const GlobalizationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [baseCurrency, setBaseCurrencyState] = useState(() => localStorage.getItem('base_currency') || 'USD');
    const [currency, setCurrency] = useState<Currency>(() => {
        const savedCode = localStorage.getItem('currency') || 'USD';
        const meta = CURRENCY_META[savedCode] || { symbol: savedCode, decimals: 2 };
        return { code: savedCode, symbol: meta.symbol, rate: 1.0, decimals: meta.decimals, position: 'left' };
    });

    const [exchangeRates, setExchangeRates] = useState<ExchangeRates>({});
    const [ratesLoading, setRatesLoading] = useState(false);
    const [ratesError, setRatesError] = useState<string | null>(null);
    const [locale, setLocale] = useState(() => navigator.language || 'en-US');
    const [enabledCurrencies, setEnabledCurrencies] = useState<string[]>(getStoredStorefrontCurrencies);
    const [site, setSite] = useState({
        name: '',
        logo: null,
        favicon: null,
        tagline: '',
    });
    const [theme, setTheme] = useState<ThemeConfig | null>(null);
    const [isContextLoading, setIsContextLoading] = useState(true);

    // Fetch exchange rates from free API
    const fetchRates = useCallback(async (base: string = baseCurrency) => {
        // Check cache first
        const cached = getCachedRates();
        if (cached && cached.base === base) {
            setExchangeRates(cached.rates);
            return cached.rates;
        }

        setRatesLoading(true);
        setRatesError(null);
        try {
            const response = await axios.get(`https://open.er-api.com/v6/latest/${base}`);
            if (response.data?.result === 'success' && response.data.rates) {
                const rates = response.data.rates as ExchangeRates;
                setExchangeRates(rates);
                setCachedRates(rates, base);
                return rates;
            }
            throw new Error('Invalid response from exchange rate API');
        } catch (error: any) {
            console.error('Failed to fetch exchange rates:', error);
            setRatesError('Unable to fetch live exchange rates');
            // Fallback: keep USD = 1
            return { USD: 1 };
        } finally {
            setRatesLoading(false);
        }
    }, [baseCurrency]);

    // Fetch rates on mount and when base changes
    useEffect(() => {
        refreshContext();
    }, []);

    // Update currency rate when rates or selected currency changes
    useEffect(() => {
        if (exchangeRates[currency.code]) {
            setCurrency(prev => ({
                ...prev,
                rate: exchangeRates[prev.code] || 1.0,
            }));
        }
    }, [exchangeRates, currency.code]);


    // Try to also get server context (if backend exists)
    const refreshContext = async () => {
        setIsContextLoading(true);
        try {
            const response = await api.get('/context', {
                headers: {
                    'X-Currency': localStorage.getItem('currency') || 'USD',
                    'X-Timezone': Intl.DateTimeFormat().resolvedOptions().timeZone
                }
            });
            const data = response.data.data || response.data;
            if (data?.currency) {
                setCurrency(prev => ({
                    ...prev,
                    code: data.currency.active_code || prev.code,
                    symbol: data.currency.symbol || prev.symbol,
                    rate: data.currency.exchange_rate || prev.rate,
                    decimals: data.currency.decimals ?? prev.decimals,
                    position: data.currency.position || prev.position,
                }));
            }
            if (data?.site) {
                setSite(prev => ({
                    ...prev,
                    ...data.site
                }));
            }
            if (data?.theme) {
                setTheme(data.theme);
            }
        } catch {
            // Backend unavailable — use client-side rates (already loaded)
        }
        // Re-fetch client-side rates too
        await fetchRates();
        setIsContextLoading(false);
    };

    const setBaseCurrency = (code: string) => {
        localStorage.setItem('base_currency', code);
        setBaseCurrencyState(code);
        // Clear cache to force re-fetch with new base
        localStorage.removeItem(RATES_CACHE_KEY);
    };

    // Storefront currency management
    const addStorefrontCurrency = useCallback((code: string) => {
        setEnabledCurrencies(prev => {
            if (prev.includes(code)) return prev;
            const next = [...prev, code];
            localStorage.setItem(STOREFRONT_CURRENCIES_KEY, JSON.stringify(next));
            return next;
        });
    }, []);

    const removeStorefrontCurrency = useCallback((code: string) => {
        setEnabledCurrencies(prev => {
            const next = prev.filter(c => c !== code);
            localStorage.setItem(STOREFRONT_CURRENCIES_KEY, JSON.stringify(next));
            return next;
        });
    }, []);

    const isStorefrontCurrency = useCallback((code: string) => {
        return enabledCurrencies.includes(code);
    }, [enabledCurrencies]);

    const handleSetCurrency = (c: Currency) => {
        localStorage.setItem('currency', c.code);
        setCurrency(c);
    };

    // Convert between currencies using live rates
    const convertPrice = useCallback((amount: number, fromCode?: string, toCode?: string): number => {
        const from = fromCode || baseCurrency;
        const to = toCode || currency.code;
        if (from === to) return amount;

        const fromRate = exchangeRates[from] || 1;
        const toRate = exchangeRates[to] || 1;
        // Convert: amount in fromCode → base → toCode
        return (amount / fromRate) * toRate;
    }, [exchangeRates, baseCurrency, currency.code]);

    // Format price in the currently selected display currency
    const formatPrice = useMemo(() => (amount: number) => {
        try {
            return new Intl.NumberFormat(locale, {
                style: 'currency',
                currency: currency.code,
                minimumFractionDigits: currency.decimals ?? 2,
                maximumFractionDigits: currency.decimals ?? 2,
            }).format(amount);
        } catch {
            return `${currency.symbol}${amount.toFixed(currency.decimals ?? 2)}`;
        }
    }, [currency, locale]);

    // Derive available currencies from rates + meta
    const availableCurrencies = useMemo(() => {
        const rateKeys = Object.keys(exchangeRates);
        if (rateKeys.length === 0) return POPULAR_CURRENCIES;
        // Put popular ones first, then the rest alphabetically
        const popular = POPULAR_CURRENCIES.filter(c => rateKeys.includes(c));
        const rest = rateKeys.filter(c => !POPULAR_CURRENCIES.includes(c)).sort();
        return [...popular, ...rest];
    }, [exchangeRates]);

    return (
        <GlobalizationContext.Provider value={{
            currency,
            setCurrency: handleSetCurrency,
            formatPrice,
            locale,
            setLocale,
            refreshContext,
            exchangeRates,
            ratesLoading,
            ratesError,
            baseCurrency,
            setBaseCurrency,
            availableCurrencies,
            convertPrice,
            enabledCurrencies,
            addStorefrontCurrency,
            removeStorefrontCurrency,
            isStorefrontCurrency,
            site,
            theme,
            isContextLoading,
        }}>
            {children}
        </GlobalizationContext.Provider>
    );
};

export const useGlobalization = () => {
    const context = useContext(GlobalizationContext);
    if (context === undefined) {
        throw new Error('useGlobalization must be used within a GlobalizationProvider');
    }
    return context;
};

export { CURRENCY_META, POPULAR_CURRENCIES };
