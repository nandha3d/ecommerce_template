import React, { useState, useEffect } from 'react';
import { adminService } from '../../../services/adminService';
import { Button } from '../../../components/ui/Button';
import { Select } from '../../../components/ui/Select';
import { Shield, Loader2, Plus, AlertTriangle } from 'lucide-react';
import SEO from '../../../components/seo/SEO';
import { toast } from 'react-hot-toast';

interface FraudCheck {
    id: number;
    type: string;
    value: string;
    score: number;
    result: string;
    risk_factors: string[];
    created_at: string;
    order_id?: number;
    user_id?: number;
}

interface BlockedEntity {
    id: number;
    type: string;
    value: string;
    reason: string;
    created_at: string;
}

interface FraudStats {
    total_checks: number;
    blocked_count: number;
    review_count: number;
    allowed_count: number;
    blocked_entities: number;
    recent_failed_payments: number;
}

const SecurityPage: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'dashboard' | 'checks' | 'blocked' | 'failed-payments'>('dashboard');
    const [stats, setStats] = useState<FraudStats | null>(null);
    const [fraudChecks, setFraudChecks] = useState<FraudCheck[]>([]);
    const [blockedEntities, setBlockedEntities] = useState<BlockedEntity[]>([]);
    const [loading, setLoading] = useState(true);
    const [blockType, setBlockType] = useState('ip');
    const [blockValue, setBlockValue] = useState('');
    const [blockReason, setBlockReason] = useState('');
    const [showBlockForm, setShowBlockForm] = useState(false);

    useEffect(() => { fetchData(); }, [activeTab]);

    const fetchData = async () => {
        setLoading(true);
        try {
            if (activeTab === 'dashboard') {
                const res = await adminService.getFraudDashboard();
                setStats(res.data?.data ?? null);
            } else if (activeTab === 'checks') {
                const res = await adminService.getFraudChecks();
                setFraudChecks(res.data?.data ?? []);
            } else if (activeTab === 'blocked') {
                const res = await adminService.getBlockedEntities();
                setBlockedEntities(res.data?.data ?? []);
            } else if (activeTab === 'failed-payments') {
                const res = await adminService.getFailedPayments();
                setFraudChecks(res.data?.data ?? []);
            }
        } catch (err) {
            console.error('Failed to load security data', err);
        } finally {
            setLoading(false);
        }
    };

    const handleBlock = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await adminService.blockEntity({ type: blockType, value: blockValue, reason: blockReason });
            setShowBlockForm(false);
            setBlockValue(''); setBlockReason('');
            fetchData();
            toast.success('Entity blocked');
        } catch {
            toast.error('Failed to block entity');
        }
    };

    const handleUnblock = async (id: number) => {
        if (!window.confirm('Unblock this entity?')) return;
        try {
            await adminService.unblockEntity(id);
            fetchData();
            toast.success('Entity unblocked');
        } catch {
            toast.error('Failed to unblock');
        }
    };

    const resultBadgeClass = (result: string): string => {
        const map: Record<string, string> = {
            allow: 'success',
            review: 'warning',
            block: 'error',
        };
        return map[result] ?? 'neutral';
    };

    const scoreColor = (score: number): string => {
        if (score >= 70) return 'var(--error)';
        if (score >= 40) return 'var(--warning)';
        return 'var(--success)';
    };

    return (
        <div className="section-gap">
            <SEO title="Security & Fraud | Admin" description="Monitor fraud signals and manage blocked entities" />

            {/* Header */}
            <div className="page-header">
                <div>
                    <h1><Shield size={22} style={{ display: 'inline', marginRight: '8px', verticalAlign: 'text-bottom' }} />Security & Fraud</h1>
                    <p>Monitor fraud signals, manage blocked entities, and review failed payments</p>
                </div>
                {activeTab === 'blocked' && (
                    <Button
                        variant={showBlockForm ? 'outline' : 'primary'}
                        onClick={() => setShowBlockForm(!showBlockForm)}
                        leftIcon={showBlockForm ? undefined : <Plus size={16} />}
                        style={!showBlockForm ? { background: 'var(--error)', borderColor: 'var(--error)' } : undefined}
                    >
                        {showBlockForm ? 'Cancel' : 'Block Entity'}
                    </Button>
                )}
            </div>

            {/* Block Form */}
            {showBlockForm && activeTab === 'blocked' && (
                <form onSubmit={handleBlock} className="card" style={{ borderColor: 'var(--error-light)' }}>
                    <div className="form-grid-3">
                        <div className="form-group" style={{ zIndex: 10 }}>
                            <Select
                                label="Type"
                                value={blockType}
                                onChange={(value) => setBlockType(value)}
                                options={[
                                    { value: 'ip', label: 'IP Address' },
                                    { value: 'email', label: 'Email' },
                                    { value: 'user', label: 'User ID' }
                                ]}
                            />
                        </div>
                        <div className="form-group">
                            <label className="label">Value</label>
                            <input className="form-input" type="text" required value={blockValue} onChange={e => setBlockValue(e.target.value)} placeholder="192.168.1.1 or user@example.com" />
                        </div>
                        <div className="form-group">
                            <label className="label">Reason</label>
                            <input className="form-input" type="text" value={blockReason} onChange={e => setBlockReason(e.target.value)} placeholder="Fraudulent activity" />
                        </div>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 'var(--space-md)' }}>
                        <Button type="submit" style={{ background: 'var(--error)', borderColor: 'var(--error)' }}>
                            <AlertTriangle size={14} /> Block Now
                        </Button>
                    </div>
                </form>
            )}

            {/* Tabs */}
            <div className="tabs-nav">
                {[
                    { key: 'dashboard', label: 'Overview' },
                    { key: 'checks', label: 'Fraud Checks' },
                    { key: 'blocked', label: 'Blocked Entities' },
                    { key: 'failed-payments', label: 'Failed Payments' },
                ].map(({ key, label }) => (
                    <button
                        key={key}
                        className={`tab-btn ${activeTab === key ? 'active' : ''}`}
                        onClick={() => setActiveTab(key as typeof activeTab)}
                    >
                        {label}
                    </button>
                ))}
            </div>

            {loading ? (
                <div className="flex-center" style={{ height: '192px' }}>
                    <Loader2 className="animate-spin" size={32} color="var(--primary)" />
                </div>
            ) : (
                <>
                    {/* DASHBOARD TAB */}
                    {activeTab === 'dashboard' && stats && (
                        <div className="form-grid-3">
                            {[
                                { label: 'Total Checks', value: stats.total_checks, variant: 'info' },
                                { label: 'Allowed', value: stats.allowed_count, variant: 'success' },
                                { label: 'Under Review', value: stats.review_count, variant: 'warning' },
                                { label: 'Blocked Checks', value: stats.blocked_count, variant: 'error' },
                                { label: 'Blocked Entities', value: stats.blocked_entities, variant: 'error' },
                                { label: 'Failed Payments', value: stats.recent_failed_payments, variant: 'warning' },
                            ].map(({ label, value, variant }) => (
                                <div key={label} className="stat-card">
                                    <div className="stat-label">{label}</div>
                                    <div className="stat-value" style={{ color: `var(--${variant})` }}>{value}</div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* FRAUD CHECKS TAB */}
                    {(activeTab === 'checks' || activeTab === 'failed-payments') && (
                        <div className="table-card">
                            <table className="admin-table">
                                <thead>
                                    <tr>
                                        {['ID', 'Type', 'Value', 'Score', 'Result', 'Risk Factors', 'Date'].map(h => (
                                            <th key={h}>{h}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {fraudChecks.length === 0 ? (
                                        <tr><td colSpan={7} style={{ textAlign: 'center', padding: 'var(--space-xl)', color: 'var(--text-muted)' }}>No data found.</td></tr>
                                    ) : fraudChecks.map((check) => (
                                        <tr key={check.id}>
                                            <td className="mono">#{check.id}</td>
                                            <td style={{ textTransform: 'capitalize' }}>{check.type}</td>
                                            <td className="mono">{check.value}</td>
                                            <td>
                                                <span style={{ fontWeight: 600, color: scoreColor(check.score) }}>{check.score}</span>
                                            </td>
                                            <td>
                                                <span className={`status-badge ${resultBadgeClass(check.result)}`}>
                                                    {check.result}
                                                </span>
                                            </td>
                                            <td className="muted" style={{ fontSize: '0.8rem' }}>{(check.risk_factors ?? []).join(', ') || '—'}</td>
                                            <td className="muted" style={{ fontSize: '0.8rem' }}>{new Date(check.created_at).toLocaleDateString()}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {/* BLOCKED ENTITIES TAB */}
                    {activeTab === 'blocked' && (
                        <div className="table-card">
                            <table className="admin-table">
                                <thead>
                                    <tr>
                                        {['Type', 'Value', 'Reason', 'Blocked On', 'Actions'].map(h => (
                                            <th key={h}>{h}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {blockedEntities.length === 0 ? (
                                        <tr><td colSpan={5} style={{ textAlign: 'center', padding: 'var(--space-xl)', color: 'var(--text-muted)' }}>No blocked entities.</td></tr>
                                    ) : blockedEntities.map((entity) => (
                                        <tr key={entity.id}>
                                            <td>
                                                <span className="status-badge error" style={{ textTransform: 'capitalize' }}>{entity.type}</span>
                                            </td>
                                            <td className="mono">{entity.value}</td>
                                            <td className="muted">{entity.reason || '—'}</td>
                                            <td className="muted" style={{ fontSize: '0.8rem' }}>{new Date(entity.created_at).toLocaleDateString()}</td>
                                            <td className="actions">
                                                <button className="action-link" onClick={() => handleUnblock(entity.id)}>Unblock</button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default SecurityPage;
