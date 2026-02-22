import React, { createContext, useContext, useState, ReactNode } from 'react';
import type { Currency, Timezone } from '../types/globalization';

interface GlobalizationContextType {
    currency: Currency | null;
    timezone: Timezone | null;
    currencies: Currency[];
    timezones: Timezone[];
    switchCurrency: (code: string) => Promise<void>;
    switchTimezone: (id: number) => Promise<void>;
    formatPrice: (amount: number) => string;
    refreshCurrencies: () => Promise<void>;
}

const GlobalizationContext = createContext<GlobalizationContextType | undefined>(undefined);

// Mock Data
const MOCK_CURRENCY: Currency = {
    code: 'USD',
    symbol: '$',
    symbol_position: 'before',
    decimal_places: 2,
    name: 'US Dollar',
    id: 1,
    is_default: true,
    is_active: true,
    exchange_rate: 1
};

const MOCK_TIMEZONE: Timezone = {
    id: 1,
    name: 'UTC',
    identifier: 'UTC',
    offset: '+00:00',
    is_default: true,
    is_active: true
};

export const GlobalizationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [currency, setCurrency] = useState<Currency | null>(MOCK_CURRENCY);
    const [timezone, setTimezone] = useState<Timezone | null>(MOCK_TIMEZONE);
    const [currencies, setCurrencies] = useState<Currency[]>([MOCK_CURRENCY]);
    const [timezones, setTimezones] = useState<Timezone[]>([MOCK_TIMEZONE]);

    const switchCurrency = async (code: string) => {
        console.log('Mock switch currency:', code);
    };

    const switchTimezone = async (id: number) => {
        console.log('Mock switch timezone:', id);
    };

    const formatPrice = (amount: number): string => {
        // Simple mock formatter
        const formatted = (amount / 100).toFixed(2);
        return `$${formatted}`;
    };

    const refreshCurrencies = async () => {
        // Mock refresh
    };

    return (
        <GlobalizationContext.Provider
            value={{
                currency,
                timezone,
                currencies,
                timezones,
                switchCurrency,
                switchTimezone,
                formatPrice,
                refreshCurrencies,
            }}
        >
            {children}
        </GlobalizationContext.Provider>
    );
};

export const useGlobalization = () => {
    const context = useContext(GlobalizationContext);
    if (!context) {
        throw new Error('useGlobalization must be used within GlobalizationProvider');
    }
    return context;
};
