import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminService } from '../../../services/adminService';
import { useTheme } from '../../../context/ThemeContext';
import {
    Settings as SettingsIcon,
    Globe,
    DollarSign,
    Save,
    Loader2,
    Plus,
    Trash2,
    Edit2,
    Sun,
    Moon,
    Layers
} from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { useGlobalization, CURRENCY_META, POPULAR_CURRENCIES } from '../../../context/GlobalizationContext';
import toast from 'react-hot-toast';

const Settings: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'general' | 'localization' | 'taxes' | 'themes'>('general');
    const { theme, toggleTheme } = useTheme();

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xl)' }}>
            <div className="flex-between">
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
                    <div className="flex-center" style={{ width: '40px', height: '40px', backgroundColor: 'var(--primary)', color: 'var(--text-on-primary)', borderRadius: 'var(--radius-md)' }}>
                        <SettingsIcon size={20} />
                    </div>
                    <div>
                        <h1 style={{ margin: 0 }}>Settings</h1>
                        <p style={{ color: 'var(--text-secondary)', margin: 0 }}>Configure store settings and preferences.</p>
                    </div>
                </div>

                <div className="card" style={{ padding: 'var(--space-xs) var(--space-md)', borderRadius: 'var(--radius-full)', display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
                    <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                        Appearance: {theme.charAt(0).toUpperCase() + theme.slice(1)}
                    </span>
                    <button
                        onClick={toggleTheme}
                        className="flex-center"
                        style={{
                            background: 'var(--primary-light)',
                            border: '1px solid var(--primary)',
                            padding: '6px',
                            borderRadius: 'var(--radius-full)',
                            cursor: 'pointer',
                            color: 'var(--primary)',
                            transition: 'var(--transition)'
                        }}
                    >
                        {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
                    </button>
                </div>
            </div>

            <div className="tabs-nav">
                <button
                    className={`tab-btn ${activeTab === 'general' ? 'active' : ''}`}
                    onClick={() => setActiveTab('general')}
                >
                    <SettingsIcon size={18} />
                    General
                </button>
                <button
                    className={`tab-btn ${activeTab === 'localization' ? 'active' : ''}`}
                    onClick={() => setActiveTab('localization')}
                >
                    <Globe size={18} />
                    Localization
                </button>
                <button
                    className={`tab-btn ${activeTab === 'taxes' ? 'active' : ''}`}
                    onClick={() => setActiveTab('taxes')}
                >
                    <DollarSign size={18} />
                    Taxes
                </button>
                <button
                    className={`tab-btn ${activeTab === 'themes' ? 'active' : ''}`}
                    onClick={() => setActiveTab('themes')}
                >
                    <Layers size={18} />
                    Themes
                </button>
            </div>

            <div style={{ minHeight: '400px' }}>
                {activeTab === 'general' && <GeneralSettings />}
                {activeTab === 'localization' && <LocalizationSettings />}
                {activeTab === 'taxes' && <TaxSettings />}
                {activeTab === 'themes' && <ThemeSettings />}
            </div>
        </div>
    );
};

const GeneralSettings: React.FC = () => {
    const queryClient = useQueryClient();
    const [formData, setFormData] = useState<any>({});

    const { data, isLoading } = useQuery({
        queryKey: ['admin-settings-system', 'general'],
        queryFn: () => adminService.getSystemSettings('general'),
    });

    React.useEffect(() => {
        if (data?.data?.data) {
            const settings = data.data.data.reduce((acc: any, curr: any) => ({ ...acc, [curr.key]: curr.value }), {});
            setFormData(settings);
        }
    }, [data]);

    const mutation = useMutation({
        mutationFn: (settings: any) => adminService.updateSystemSettings(settings),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-settings-system'] });
            toast.success('Settings updated successfully');
        },
        onError: () => toast.error('Failed to update settings')
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        mutation.mutate(formData);
    };

    if (isLoading) return <div className="flex-center" style={{ height: '200px' }}><Loader2 className="animate-spin" /></div>;

    return (
        <form onSubmit={handleSubmit} className="card" style={{ maxWidth: '600px', display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' }}>
            <h3>General Information</h3>
            <div className="form-group flex-col" style={{ gap: 'var(--space-xs)' }}>
                <label style={{ fontSize: '0.9rem', fontWeight: 600 }}>Store Name</label>
                <input
                    type="text"
                    className="input"
                    value={formData['site.name'] || ''}
                    onChange={e => setFormData({ ...formData, 'site.name': e.target.value })}
                    placeholder="ShopKart"
                />
            </div>
            <div className="form-group flex-col" style={{ gap: 'var(--space-xs)' }}>
                <label style={{ fontSize: '0.9rem', fontWeight: 600 }}>Tagline</label>
                <input
                    type="text"
                    className="input"
                    value={formData['site.tagline'] || ''}
                    onChange={e => setFormData({ ...formData, 'site.tagline': e.target.value })}
                    placeholder="Premium Healthcare Supplements"
                />
            </div>
            <div className="form-group flex-col" style={{ gap: 'var(--space-xs)' }}>
                <label style={{ fontSize: '0.9rem', fontWeight: 600 }}>Store Logo (URL)</label>
                <input
                    type="text"
                    className="input"
                    value={formData['site.logo'] || ''}
                    onChange={e => setFormData({ ...formData, 'site.logo': e.target.value })}
                    placeholder="https://example.com/logo.png"
                />
            </div>
            <div className="form-group flex-col" style={{ gap: 'var(--space-xs)' }}>
                <label style={{ fontSize: '0.9rem', fontWeight: 600 }}>Favicon (URL)</label>
                <input
                    type="text"
                    className="input"
                    value={formData['site.favicon'] || ''}
                    onChange={e => setFormData({ ...formData, 'site.favicon': e.target.value })}
                    placeholder="https://example.com/favicon.ico"
                />
            </div>
            <div className="form-group flex-col" style={{ gap: 'var(--space-xs)' }}>
                <label style={{ fontSize: '0.9rem', fontWeight: 600 }}>Contact Email</label>
                <input
                    type="email"
                    className="input"
                    value={formData['site.email'] || ''}
                    onChange={e => setFormData({ ...formData, 'site.email': e.target.value })}
                    placeholder="support@shopkart.com"
                />
            </div>
            <div className="form-group flex-col" style={{ gap: 'var(--space-xs)' }}>
                <label style={{ fontSize: '0.9rem', fontWeight: 600 }}>Support Phone</label>
                <input
                    type="text"
                    className="input"
                    value={formData['site.phone'] || ''}
                    onChange={e => setFormData({ ...formData, 'site.phone': e.target.value })}
                    placeholder="+91 98765 43210"
                />
            </div>
            <Button type="submit" isLoading={mutation.isPending} style={{ marginTop: 'var(--space-md)' }} leftIcon={<Save size={18} />}>
                {mutation.isPending ? 'Saving...' : 'Save Changes'}
            </Button>
        </form>
    );
};

const LocalizationSettings: React.FC = () => {
    const {
        currency, setCurrency, baseCurrency, setBaseCurrency,
        exchangeRates, ratesLoading, ratesError, availableCurrencies,
        convertPrice, formatPrice, refreshContext,
        enabledCurrencies, addStorefrontCurrency, removeStorefrontCurrency
    } = useGlobalization();

    const [previewAmount, setPreviewAmount] = React.useState('100');
    const [currencySearch, setCurrencySearch] = React.useState('');
    const [showAddDropdown, setShowAddDropdown] = React.useState(false);

    const handleBaseCurrencyChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setBaseCurrency(e.target.value);
    };

    const handleDisplayCurrencyChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const code = e.target.value;
        const meta = CURRENCY_META[code] || { symbol: code, decimals: 2 };
        setCurrency({
            code,
            symbol: meta.symbol,
            rate: exchangeRates[code] || 1,
            decimals: meta.decimals,
            position: 'left',
        });
    };

    const converted = convertPrice(parseFloat(previewAmount) || 0);

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)', maxWidth: '700px' }}>
            {/* Base Currency */}
            <div className="card" style={{ padding: 'var(--space-lg)' }}>
                <h3 style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', marginBottom: 'var(--space-sm)' }}>
                    <DollarSign size={20} />
                    Base Currency
                </h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: 'var(--space-md)' }}>
                    The primary currency your store prices are stored in. All exchange rates are relative to this.
                </p>
                <select
                    value={baseCurrency}
                    onChange={handleBaseCurrencyChange}
                    className="form-input"
                    style={{ maxWidth: '300px' }}
                >
                    {POPULAR_CURRENCIES.map(code => {
                        const meta = CURRENCY_META[code];
                        return <option key={code} value={code}>{code} — {meta?.symbol || code}</option>;
                    })}
                </select>
            </div>

            {/* Display Currency */}
            <div className="card" style={{ padding: 'var(--space-lg)' }}>
                <h3 style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', marginBottom: 'var(--space-sm)' }}>
                    <Globe size={20} />
                    Display Currency
                </h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: 'var(--space-md)' }}>
                    Currency used to display prices across the admin panel. Exchange rates are fetched live.
                </p>
                <div style={{ display: 'flex', gap: 'var(--space-md)', alignItems: 'flex-end', flexWrap: 'wrap' }}>
                    <div style={{ flex: 1, minWidth: '200px' }}>
                        <label style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: '4px', display: 'block' }}>Currency</label>
                        <select
                            value={currency.code}
                            onChange={handleDisplayCurrencyChange}
                            className="form-input"
                        >
                            {availableCurrencies.map(code => {
                                const meta = CURRENCY_META[code];
                                return <option key={code} value={code}>{code}{meta ? ` (${meta.symbol})` : ''}</option>;
                            })}
                        </select>
                    </div>
                    <div style={{ minWidth: '120px' }}>
                        <label style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: '4px', display: 'block' }}>Live Rate</label>
                        <div style={{
                            padding: '10px 16px',
                            background: 'var(--bg-main)',
                            border: '1px solid var(--border)',
                            borderRadius: 'var(--radius-md)',
                            fontFamily: 'monospace',
                            fontSize: '1rem',
                            fontWeight: 700,
                            color: 'var(--primary)',
                        }}>
                            {ratesLoading ? '...' : (exchangeRates[currency.code]?.toFixed(4) || '—')}
                        </div>
                    </div>
                </div>
                {ratesError && (
                    <div style={{ marginTop: 'var(--space-sm)', padding: '8px 12px', background: 'hsla(0, 80%, 50%, 0.08)', borderRadius: 'var(--radius-sm)', color: 'var(--error)', fontSize: '0.82rem' }}>
                        ⚠ {ratesError}. Using cached or fallback rates.
                    </div>
                )}
                <Button
                    variant="ghost"
                    size="sm"
                    style={{ marginTop: 'var(--space-md)' }}
                    onClick={() => { localStorage.removeItem('exchange_rates_cache'); refreshContext(); }}
                    isLoading={ratesLoading}
                >
                    {ratesLoading ? 'Refreshing...' : 'Refresh Rates'}
                </Button>
            </div>

            {/* Storefront Currencies */}
            <div className="card" style={{ padding: 'var(--space-lg)' }}>
                <h3 style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', marginBottom: 'var(--space-sm)' }}>
                    <Layers size={20} />
                    Storefront Currencies
                </h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: 'var(--space-md)' }}>
                    Currencies available for customers to choose on the storefront. Add or remove currencies below.
                </p>

                {/* Add Currency */}
                <div style={{ position: 'relative', marginBottom: 'var(--space-md)' }}>
                    <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
                        <input
                            type="text"
                            placeholder="Search currency (e.g. JPY, AUD, CHF…)"
                            value={currencySearch}
                            onChange={(e) => { setCurrencySearch(e.target.value); setShowAddDropdown(true); }}
                            onFocus={() => setShowAddDropdown(true)}
                            className="form-input"
                            style={{ flex: 1 }}
                        />
                    </div>
                    {showAddDropdown && currencySearch.length > 0 && (
                        <div style={{
                            position: 'absolute',
                            top: '100%',
                            left: 0,
                            right: 0,
                            background: 'var(--bg-surface)',
                            border: '1px solid var(--border)',
                            borderRadius: 'var(--radius-md)',
                            maxHeight: '200px',
                            overflow: 'auto',
                            zIndex: 20,
                            boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
                        }}>
                            {availableCurrencies
                                .filter(c =>
                                    !enabledCurrencies.includes(c) &&
                                    c.toLowerCase().includes(currencySearch.toLowerCase())
                                )
                                .slice(0, 15)
                                .map(code => {
                                    const meta = CURRENCY_META[code];
                                    return (
                                        <div
                                            key={code}
                                            onClick={() => {
                                                addStorefrontCurrency(code);
                                                setCurrencySearch('');
                                                setShowAddDropdown(false);
                                            }}
                                            style={{
                                                padding: '8px 14px',
                                                cursor: 'pointer',
                                                display: 'flex',
                                                justifyContent: 'space-between',
                                                alignItems: 'center',
                                                fontSize: '0.88rem',
                                                transition: 'background 0.15s',
                                            }}
                                            onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--primary-light)')}
                                            onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                                        >
                                            <span><strong>{code}</strong>{meta ? ` — ${meta.symbol}` : ''}</span>
                                            <Plus size={14} style={{ color: 'var(--primary)' }} />
                                        </div>
                                    );
                                })}
                            {availableCurrencies
                                .filter(c =>
                                    !enabledCurrencies.includes(c) &&
                                    c.toLowerCase().includes(currencySearch.toLowerCase())
                                ).length === 0 && (
                                    <div style={{ padding: '12px 14px', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                                        No matching currencies found
                                    </div>
                                )}
                        </div>
                    )}
                </div>

                {/* Enabled Currencies List */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                    {enabledCurrencies.map((code, idx) => {
                        const meta = CURRENCY_META[code];
                        const rate = exchangeRates[code];
                        const isBas = code === baseCurrency;
                        return (
                            <div key={code} style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                padding: '10px 14px',
                                background: idx % 2 === 0 ? 'var(--bg-main)' : 'transparent',
                                borderRadius: 'var(--radius-sm)',
                            }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                                    <span style={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        width: '28px',
                                        height: '28px',
                                        borderRadius: 'var(--radius-full)',
                                        background: isBas ? 'var(--primary)' : 'var(--primary-light)',
                                        color: isBas ? 'var(--text-on-primary)' : 'var(--primary)',
                                        fontWeight: 700,
                                        fontSize: '0.75rem',
                                    }}>
                                        {meta?.symbol || code.slice(0, 2)}
                                    </span>
                                    <div>
                                        <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{code}</div>
                                        {isBas && <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Base</span>}
                                    </div>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
                                    <span style={{ fontFamily: 'monospace', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                                        {rate ? `1 ${baseCurrency} = ${rate.toFixed(4)} ${code}` : '—'}
                                    </span>
                                    {!isBas && (
                                        <button
                                            onClick={() => removeStorefrontCurrency(code)}
                                            style={{
                                                background: 'none',
                                                border: 'none',
                                                cursor: 'pointer',
                                                padding: '4px',
                                                borderRadius: 'var(--radius-sm)',
                                                color: 'var(--text-muted)',
                                                transition: 'var(--transition)',
                                            }}
                                            onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--error)')}
                                            onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-muted)')}
                                            title="Remove from storefront"
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
                {enabledCurrencies.length === 0 && (
                    <div style={{ padding: 'var(--space-lg)', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                        No storefront currencies enabled. Search and add currencies above.
                    </div>
                )}
            </div>

            {/* Live Preview */}
            <div className="card" style={{ padding: 'var(--space-lg)' }}>
                <h3 style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', marginBottom: 'var(--space-md)' }}>
                    Conversion Preview
                </h3>
                <div style={{ display: 'flex', gap: 'var(--space-md)', alignItems: 'center', flexWrap: 'wrap' }}>
                    <div>
                        <label style={{ fontSize: '0.82rem', fontWeight: 600, marginBottom: '4px', display: 'block' }}>Amount ({baseCurrency})</label>
                        <input
                            type="number"
                            value={previewAmount}
                            onChange={(e) => setPreviewAmount(e.target.value)}
                            className="form-input"
                            style={{ width: '140px' }}
                        />
                    </div>
                    <span style={{ fontSize: '1.4rem', color: 'var(--text-muted)', paddingTop: '18px' }}>→</span>
                    <div>
                        <label style={{ fontSize: '0.82rem', fontWeight: 600, marginBottom: '4px', display: 'block' }}>Converted ({currency.code})</label>
                        <div style={{
                            padding: '10px 16px',
                            background: 'color-mix(in srgb, var(--primary) 6%, transparent)',
                            border: '2px solid var(--primary)',
                            borderRadius: 'var(--radius-md)',
                            fontFamily: 'monospace',
                            fontSize: '1.1rem',
                            fontWeight: 700,
                            color: 'var(--primary)',
                            minWidth: '140px',
                        }}>
                            {formatPrice(converted)}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const TaxSettings: React.FC = () => {
    const [isAdding, setIsAdding] = useState(false);

    const { data, isLoading } = useQuery({
        queryKey: ['admin-taxes'],
        queryFn: adminService.getTaxRates,
    });

    const taxes = data?.data?.data || [];

    if (isLoading) return <div className="flex-center" style={{ height: '200px' }}><Loader2 className="animate-spin" /></div>;

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' }}>
            <div className="flex-between">
                <div>
                    <h3>Tax Rates</h3>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Manage global and region-specific tax rates.</p>
                </div>
                <Button onClick={() => setIsAdding(true)} leftIcon={<Plus size={18} />}>
                    Add Tax Rate
                </Button>
            </div>

            <div className="card" style={{ padding: 0, overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                        <tr style={{ borderBottom: '1px solid var(--border)', background: 'var(--bg-main)' }}>
                            <th style={{ padding: 'var(--space-md)' }}>Name</th>
                            <th style={{ padding: 'var(--space-md)' }}>Rate (%)</th>
                            <th style={{ padding: 'var(--space-md)' }}>Type</th>
                            <th style={{ padding: 'var(--space-md)', textAlign: 'right' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {taxes.map((tax: any) => (
                            <tr key={tax.id} style={{ borderBottom: '1px solid var(--border)' }}>
                                <td style={{ padding: 'var(--space-md)', fontWeight: 500 }}>{tax.name}</td>
                                <td style={{ padding: 'var(--space-md)' }}>{tax.rate}%</td>
                                <td style={{ padding: 'var(--space-md)' }}>
                                    <span style={{ padding: '2px 8px', borderRadius: 'var(--radius-full)', background: 'var(--bg-main)', fontSize: '0.8rem' }}>
                                        {tax.type}
                                    </span>
                                </td>
                                <td style={{ padding: 'var(--space-md)', textAlign: 'right' }}>
                                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                                        <Button variant="ghost" size="sm" style={{ padding: '6px' }}><Edit2 size={16} /></Button>
                                        <Button variant="ghost" size="sm" style={{ padding: '6px', color: 'var(--error)' }}><Trash2 size={16} /></Button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {isAdding && createPortal(
                <div style={{ position: 'fixed', inset: 0, zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}>
                    <div className="card" style={{ width: '400px' }}>
                        <h3>Add Tax Rate</h3>
                        {/* Placeholder form */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)', marginTop: 'var(--space-md)' }}>
                            <input type="text" className="input" placeholder="Tax Name (e.g. VAT)" />
                            <input type="number" className="input" placeholder="Rate (e.g. 20)" />
                            <div className="flex-between">
                                <Button variant="ghost" onClick={() => setIsAdding(false)}>Cancel</Button>
                                <Button onClick={() => setIsAdding(false)}>Add Rate</Button>
                            </div>
                        </div>
                    </div>
                </div>,
                document.body
            )}
        </div>
    );
};

const ThemeSettings: React.FC = () => {
    const { activePreset, setPreset, toggleGradientTarget, isGradientActive, presets } = useTheme();
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationFn: (settings: any) => adminService.updateSystemSettings(settings),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-settings-system'] });
            toast.success('Theme applied globally to storefront');
        },
        onError: () => toast.error('Failed to update theme')
    });

    const handleSaveTheme = () => {
        const payload: Record<string, any> = {
            'theme.id': activePreset.id || activePreset.preset_id,
            'theme.preset_id': activePreset.preset_id || activePreset.id,
            'theme.name': activePreset.name,
            'theme.primary': activePreset.primary,
            'theme.secondary': activePreset.secondary,
            'theme.accent': activePreset.accent,
            'theme.bg': activePreset.bg,
            'theme.surface': activePreset.surface,
            'theme.border': activePreset.border,
            'theme.text': activePreset.text,
        };
        if (activePreset.muted) payload['theme.muted'] = activePreset.muted;
        if (activePreset.neutral) payload['theme.neutral'] = activePreset.neutral;

        mutation.mutate(payload);
    };

    const options: { id: 'buttons' | 'backgrounds' | 'text' | 'all', label: string }[] = [
        { id: 'all', label: 'All Elements' },
        { id: 'buttons', label: 'Buttons' },
        { id: 'backgrounds', label: 'Backgrounds & Cards' },
        { id: 'text', label: 'Title Text' }
    ];

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xl)' }}>
            <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 'var(--space-lg)' }}>
                <div>
                    <h3>Granular Gradient Control</h3>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Choose exactly where luxury gradients are applied.</p>
                </div>
                <div style={{ display: 'flex', gap: 'var(--space-sm)', flexWrap: 'wrap' }}>
                    {options.map((opt) => (
                        <button
                            key={opt.id}
                            onClick={() => toggleGradientTarget(opt.id as any)}
                            style={{
                                padding: '6px 14px',
                                borderRadius: 'var(--radius-full)',
                                border: '1px solid var(--border)',
                                background: isGradientActive(opt.id as any) ? 'var(--primary)' : 'var(--bg-main)',
                                color: isGradientActive(opt.id as any) ? 'var(--text-on-primary)' : 'var(--text-secondary)',
                                fontSize: '0.85rem',
                                fontWeight: 600,
                                cursor: 'pointer',
                                transition: 'var(--transition)'
                            }}
                        >
                            {opt.label}
                        </button>
                    ))}
                </div>
            </div>

            <div className="card" style={{ padding: 'var(--space-md)' }}>
                <div style={{ marginBottom: 'var(--space-xs)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3 style={{ margin: 0, fontSize: '0.95rem' }}>Color Presets <span style={{ fontWeight: 400, fontSize: '0.78rem', color: 'var(--text-muted)' }}>({presets.length})</span></h3>
                    <span style={{ fontSize: '0.78rem', color: 'var(--primary)', fontWeight: 600 }}>{activePreset.name}</span>
                </div>

                <div className="theme-grid-compact">
                    {presets.map((preset) => (
                        <div
                            key={preset.id}
                            className={`theme-swatch-compact ${activePreset.id === preset.id ? 'active' : ''}`}
                            title={preset.name}
                            onClick={() => setPreset(preset.id)}
                        >
                            <div style={{ flex: 1, background: preset.primary }} />
                            <div style={{ flex: 1, background: preset.secondary }} />
                            <div style={{ flex: 1, background: preset.accent }} />
                            {preset.neutral && <div style={{ flex: 1, background: preset.neutral }} />}
                        </div>
                    ))}
                </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 'var(--space-md)' }}>
                <Button
                    onClick={handleSaveTheme}
                    isLoading={mutation.isPending}
                    leftIcon={<Save size={18} />}
                >
                    {mutation.isPending ? 'Saving...' : 'Apply Theme Globally'}
                </Button>
            </div>
        </div>
    );
};

export default Settings;
