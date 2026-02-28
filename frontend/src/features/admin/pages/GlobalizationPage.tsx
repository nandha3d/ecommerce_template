import React, { useState, useEffect } from 'react';
import { adminService } from '../../../services/adminService';
import { Button } from '../../../components/ui/Button';
import { Modal } from '../../../components/ui/Modal';
import { Loader2, Globe, Plus } from 'lucide-react';
import SEO from '../../../components/seo/SEO';
import { toast } from 'react-hot-toast';

interface Currency {
    id: number;
    code: string;
    name: string;
    symbol: string;
    exchange_rate: number;
    is_active: boolean;
    is_default: boolean;
}

interface Timezone {
    id: number;
    identifier: string;
    label: string;
    offset: string;
    is_active: boolean;
    is_default: boolean;
}

const GlobalizationPage: React.FC = () => {
    const [currencies, setCurrencies] = useState<Currency[]>([]);
    const [timezones, setTimezones] = useState<Timezone[]>([]);
    const [activeTab, setActiveTab] = useState<'currencies' | 'timezones'>('currencies');
    const [loading, setLoading] = useState(true);
    const [showAddCurrency, setShowAddCurrency] = useState(false);
    const [newCurrencyCode, setNewCurrencyCode] = useState('');
    const [newCurrencyName, setNewCurrencyName] = useState('');
    const [newCurrencySymbol, setNewCurrencySymbol] = useState('');
    const [newExchangeRate, setNewExchangeRate] = useState('1.00');

    useEffect(() => { fetchData(); }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [currRes, tzRes] = await Promise.all([
                adminService.getCurrencies(),
                adminService.getTimezones(),
            ]);
            setCurrencies(currRes.data?.data ?? []);
            setTimezones(tzRes.data?.data ?? []);
        } catch (err) {
            console.error('Failed to load globalization data', err);
        } finally {
            setLoading(false);
        }
    };

    const toggleCurrency = async (id: number) => {
        try { await adminService.toggleCurrency(id); fetchData(); }
        catch { toast.error('Failed to toggle currency'); }
    };

    const setDefaultCurrency = async (id: number) => {
        try { await adminService.setDefaultCurrency(id); fetchData(); }
        catch { toast.error('Failed to set default'); }
    };

    const deleteCurrency = async (id: number) => {
        if (!window.confirm('Delete this currency?')) return;
        try { await adminService.deleteCurrency(id); fetchData(); toast.success('Currency deleted'); }
        catch { toast.error('Failed to delete'); }
    };

    const toggleTimezone = async (id: number) => {
        try { await adminService.toggleTimezone(id); fetchData(); }
        catch { toast.error('Failed to toggle timezone'); }
    };

    const setDefaultTimezone = async (id: number) => {
        try { await adminService.setDefaultTimezone(id); fetchData(); }
        catch { toast.error('Failed to set default'); }
    };

    const addCurrency = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await adminService.createCurrency({
                code: newCurrencyCode.toUpperCase(),
                name: newCurrencyName,
                symbol: newCurrencySymbol,
                exchange_rate: parseFloat(newExchangeRate),
            });
            setShowAddCurrency(false);
            setNewCurrencyCode(''); setNewCurrencyName('');
            setNewCurrencySymbol(''); setNewExchangeRate('1.00');
            fetchData();
            toast.success('Currency added');
        } catch {
            toast.error('Failed to add currency');
        }
    };

    if (loading) {
        return (
            <div className="flex-center" style={{ height: '256px' }}>
                <Loader2 className="animate-spin" size={32} color="var(--primary)" />
            </div>
        );
    }

    return (
        <div className="section-gap">
            <SEO title="Globalization | Admin" description="Manage currencies and regional settings" />

            {/* Header */}
            <div className="page-header">
                <div>
                    <h1><Globe size={22} style={{ display: 'inline', marginRight: '8px', verticalAlign: 'text-bottom' }} />Globalization</h1>
                    <p>Manage currencies and timezones for your store</p>
                </div>
            </div>

            {/* Tabs */}
            <div className="tabs-nav">
                {(['currencies', 'timezones'] as const).map((tab) => (
                    <button
                        key={tab}
                        className={`tab-btn ${activeTab === tab ? 'active' : ''}`}
                        onClick={() => setActiveTab(tab)}
                        style={{ textTransform: 'capitalize' }}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            {/* CURRENCIES TAB */}
            {activeTab === 'currencies' && (
                <div className="section-gap-sm">
                    <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <Button
                            onClick={() => setShowAddCurrency(!showAddCurrency)}
                            leftIcon={<Plus size={16} />}
                            variant={showAddCurrency ? 'outline' : 'primary'}
                        >
                            {showAddCurrency ? 'Cancel' : 'Add Currency'}
                        </Button>
                    </div>

                    {/* Add Currency Form */}
                    {showAddCurrency && (
                        <form onSubmit={addCurrency} className="card">
                            <div className="form-grid-2">
                                <div className="form-group">
                                    <label className="label">Code (e.g. EUR)</label>
                                    <input className="form-input" type="text" required maxLength={3} value={newCurrencyCode} onChange={e => setNewCurrencyCode(e.target.value)} placeholder="USD" />
                                </div>
                                <div className="form-group">
                                    <label className="label">Name</label>
                                    <input className="form-input" type="text" required value={newCurrencyName} onChange={e => setNewCurrencyName(e.target.value)} placeholder="US Dollar" />
                                </div>
                                <div className="form-group">
                                    <label className="label">Symbol</label>
                                    <input className="form-input" type="text" required value={newCurrencySymbol} onChange={e => setNewCurrencySymbol(e.target.value)} placeholder="$" />
                                </div>
                                <div className="form-group">
                                    <label className="label">Exchange Rate (vs default)</label>
                                    <input className="form-input" type="number" step="0.0001" required value={newExchangeRate} onChange={e => setNewExchangeRate(e.target.value)} />
                                </div>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 'var(--space-md)' }}>
                                <Button type="submit">Save Currency</Button>
                            </div>
                        </form>
                    )}

                    {/* Currencies Table */}
                    <div className="table-card">
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    {['Code', 'Name', 'Symbol', 'Exchange Rate', 'Default', 'Active', 'Actions'].map(h => (
                                        <th key={h}>{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {currencies.map((c) => (
                                    <tr key={c.id}>
                                        <td className="mono" style={{ fontWeight: 600 }}>{c.code}</td>
                                        <td>{c.name}</td>
                                        <td>{c.symbol}</td>
                                        <td className="mono">{c.exchange_rate}</td>
                                        <td>
                                            {c.is_default ? (
                                                <span className="status-badge success">Default</span>
                                            ) : (
                                                <button className="action-link" onClick={() => setDefaultCurrency(c.id)}>Set Default</button>
                                            )}
                                        </td>
                                        <td>
                                            <button
                                                className={`status-badge ${c.is_active ? 'success' : 'neutral'}`}
                                                onClick={() => toggleCurrency(c.id)}
                                                style={{ cursor: 'pointer' }}
                                            >
                                                {c.is_active ? 'Active' : 'Inactive'}
                                            </button>
                                        </td>
                                        <td className="actions">
                                            {!c.is_default && (
                                                <button className="action-link danger" onClick={() => deleteCurrency(c.id)}>Delete</button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* TIMEZONES TAB */}
            {activeTab === 'timezones' && (
                <div className="table-card">
                    <table className="admin-table">
                        <thead>
                            <tr>
                                {['Timezone', 'Offset', 'Default', 'Active'].map(h => (
                                    <th key={h}>{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {timezones.map((tz) => (
                                <tr key={tz.id}>
                                    <td>
                                        <div style={{ fontWeight: 500 }}>{tz.label}</div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{tz.identifier}</div>
                                    </td>
                                    <td className="mono">{tz.offset}</td>
                                    <td>
                                        {tz.is_default ? (
                                            <span className="status-badge success">Default</span>
                                        ) : (
                                            <button className="action-link" onClick={() => setDefaultTimezone(tz.id)}>Set Default</button>
                                        )}
                                    </td>
                                    <td>
                                        <button
                                            className={`status-badge ${tz.is_active ? 'success' : 'neutral'}`}
                                            onClick={() => toggleTimezone(tz.id)}
                                            style={{ cursor: 'pointer' }}
                                        >
                                            {tz.is_active ? 'Active' : 'Inactive'}
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default GlobalizationPage;
