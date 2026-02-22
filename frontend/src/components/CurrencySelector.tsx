import React, { useState, useMemo } from 'react';
import { useGlobalization, CURRENCY_META } from '../context/GlobalizationContext';
import { Globe, Loader2, ChevronDown } from 'lucide-react';
import { Dropdown } from './ui/Dropdown';

interface CurrencySelectorProps {
    className?: string;
    compact?: boolean;
    /** When true, only show admin-enabled storefront currencies */
    storefrontMode?: boolean;
}

const CurrencySelector: React.FC<CurrencySelectorProps> = ({ className = '', compact = false, storefrontMode = false }) => {
    const {
        currency, setCurrency, availableCurrencies, enabledCurrencies,
        ratesLoading, exchangeRates
    } = useGlobalization();

    // Filter currencies based on mode
    const displayCurrencies = useMemo(() => {
        if (storefrontMode) {
            return enabledCurrencies;
        }
        return availableCurrencies;
    }, [storefrontMode, enabledCurrencies, availableCurrencies]);

    const handleSelect = (code: string) => {
        const meta = CURRENCY_META[code] || { symbol: code, decimals: 2 };
        const rate = exchangeRates[code] || 1;
        setCurrency({
            code,
            symbol: meta.symbol,
            rate,
            decimals: meta.decimals,
            position: 'left',
        });
    };

    const dropdownItems = displayCurrencies.map((code) => {
        const meta = CURRENCY_META[code];
        return {
            label: compact ? code : `${code} (${meta?.symbol || code})`,
            value: code,
            onClick: () => handleSelect(code)
        };
    });

    const trigger = (
        <div className={`flex items-center gap-2 px-3 py-1.5 bg-surface border border-border rounded-md hover:border-primary transition-colors ${compact ? 'text-xs' : 'text-sm'}`} style={{ cursor: 'pointer' }}>
            {!compact && (ratesLoading ? <Loader2 size={14} className="animate-spin text-muted" /> : <Globe size={14} className="text-muted" />)}
            <span className="font-medium text-text-main">{currency.code}</span>
            <ChevronDown size={14} className="text-muted" />
        </div>
    );

    return (
        <Dropdown
            className={className}
            trigger={trigger}
            items={dropdownItems}
            width={compact ? 100 : 180}
            align="right"
        />
    );
};

export default CurrencySelector;
