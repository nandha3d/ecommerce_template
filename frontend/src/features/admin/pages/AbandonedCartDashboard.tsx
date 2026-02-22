import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminService } from '../../../services/adminService';
import {
    ShoppingBag,
    Send,
    TrendingUp,
    Clock,
    User,
    Loader2,
    ChevronLeft,
    ChevronRight,
    AlertCircle,
    CheckCircle2,
    Mail
} from 'lucide-react';
import toast from 'react-hot-toast';
import { Button } from '../../../components/ui/Button';
import { useGlobalization } from '../../../context/GlobalizationContext';

const AbandonedCartDashboard: React.FC = () => {
    const queryClient = useQueryClient();
    const [page, setPage] = useState(1);
    const { formatPrice } = useGlobalization();

    const { data: cartsData, isLoading } = useQuery({
        queryKey: ['admin-abandoned-carts', page],
        queryFn: () => adminService.getAbandonedCarts({ page, per_page: 10 }),
    });

    const nudgeMutation = useMutation({
        mutationFn: (id: number) => adminService.nudgeAbandonedCart(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-abandoned-carts'] });
            toast.success('Recovery nudge sent successfully');
        },
        onError: () => toast.error('Failed to send nudge')
    });

    const carts = cartsData?.data?.data?.data || [];
    const meta = cartsData?.data?.data;

    // Derived stats (mocked/simulated or from backend if available)
    const stats = [
        { label: 'Abandoned Carts', value: meta?.total || 0, icon: ShoppingBag, color: 'var(--text-dim)' },
        { label: 'Nudges Sent', value: carts.filter((c: any) => c.reminder_status !== 'pending').length, icon: Send, color: 'var(--primary)' },
        { label: 'Recovery Rate', value: '12.4%', icon: TrendingUp, color: 'var(--success)' },
        { label: 'Avg. Cart Value', value: formatPrice(125000), icon: Clock, color: 'var(--warning)' }
    ];

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xl)' }}>
            <div className="flex-between">
                <div>
                    <h1>Abandoned Cart Recovery</h1>
                    <p style={{ color: 'var(--text-secondary)' }}>Track and recover lost revenue from abandoned shopping sessions.</p>
                </div>
                <div style={{ display: 'flex', gap: 'var(--space-md)' }}>
                    <Button variant="secondary" onClick={() => toast('Recovery sequence is automated based on system settings.')}>
                        Manage Automation
                    </Button>
                </div>
            </div>

            {/* Funnel Stats */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 'var(--space-md)' }}>
                {stats.map((s, i) => (
                    <div key={i} className="card" style={{ padding: 'var(--space-lg)', display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
                        <div style={{ padding: 'var(--space-sm)', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)' }}>
                            <s.icon size={24} style={{ color: s.color }} />
                        </div>
                        <div>
                            <p style={{ fontSize: '0.8rem', color: 'var(--text-dim)', marginBottom: 2 }}>{s.label}</p>
                            <h3 style={{ fontWeight: 800 }}>{s.value}</h3>
                        </div>
                    </div>
                ))}
            </div>

            <div className="card" style={{ padding: 0, overflowX: 'auto' }}>
                <div style={{ padding: 'var(--space-lg)', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3 style={{ fontWeight: 700 }}>Recently Abandoned Carts</h3>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-dim)' }}>
                        Carts are considered abandoned after 2 hours of inactivity.
                    </div>
                </div>

                {isLoading ? (
                    <div className="flex-center" style={{ padding: 'var(--space-2xl)' }}>
                        <Loader2 className="animate-spin" size={40} color="var(--primary)" />
                    </div>
                ) : (
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '900px' }}>
                        <thead>
                            <tr style={{ backgroundColor: 'var(--table-header-bg)', borderBottom: '1px solid var(--border)' }}>
                                <th style={{ padding: 'var(--space-lg)' }}>User / Session</th>
                                <th>Abandoned At</th>
                                <th>Items Count</th>
                                <th>Value</th>
                                <th>Nudge Status</th>
                                <th style={{ padding: 'var(--space-lg)', textAlign: 'right' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {carts.length > 0 ? carts.map((cart: any) => (
                                <tr key={cart.id} style={{ borderBottom: '1px solid var(--border)', transition: 'var(--transition)' }}>
                                    <td style={{ padding: 'var(--space-lg)' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                                            <div style={{ width: 32, height: 32, borderRadius: '50%', backgroundColor: cart.user_id ? 'var(--primary-light)' : 'var(--bg-card)', color: cart.user_id ? 'var(--primary)' : 'var(--text-dim)' }} className="flex-center">
                                                <User size={16} />
                                            </div>
                                            <div>
                                                <div style={{ fontWeight: 600 }}>{cart.user?.name || 'Guest User'}</div>
                                                <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>{cart.user?.email || `Sess: ${cart.session_id.substring(0, 8)}...`}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td style={{ color: 'var(--text-secondary)' }}>
                                        {new Date(cart.abandoned_at || cart.updated_at).toLocaleString()}
                                    </td>
                                    <td style={{ fontWeight: 600 }}>
                                        {cart.items_count || (cart.items?.length) || 0}
                                    </td>
                                    <td style={{ fontWeight: 700 }}>
                                        {formatPrice(cart.total || 0)}
                                    </td>
                                    <td>
                                        <span className={`badge badge-${cart.reminder_status === 'sent' ? 'success' : cart.reminder_status === 'failed' ? 'error' : 'warning'}`} style={{ textTransform: 'capitalize' }}>
                                            <Mail size={12} style={{ marginRight: 4 }} />
                                            {cart.reminder_status || 'pending'}
                                        </span>
                                    </td>
                                    <td style={{ padding: 'var(--space-lg)', textAlign: 'right' }}>
                                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-sm)' }}>
                                            <Button
                                                variant="secondary"
                                                size="sm"
                                                onClick={() => nudgeMutation.mutate(cart.id)}
                                                isLoading={nudgeMutation.isPending && nudgeMutation.variables === cart.id}
                                                disabled={!cart.user_id}
                                            >
                                                Send Nudge
                                            </Button>
                                        </div>
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan={6} style={{ padding: 'var(--space-2xl)', textAlign: 'center', color: 'var(--text-muted)' }}>
                                        <div className="flex-center" style={{ flexDirection: 'column', gap: 'var(--space-md)' }}>
                                            <AlertCircle size={32} color="var(--text-muted)" />
                                            No abandoned carts found in the current period.
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                )}

                {meta && (
                    <div className="flex-between" style={{ padding: 'var(--space-lg)', borderTop: '1px solid var(--border)' }}>
                        <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                            Showing {carts.length} records
                        </p>
                        <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
                            <button className="btn-ghost" disabled={page === 1} onClick={() => setPage(p => p - 1)}>
                                <ChevronLeft size={20} />
                            </button>
                            <span className="flex-center" style={{ width: '32px', height: '32px', backgroundColor: 'var(--primary)', color: 'white', borderRadius: 'var(--radius-sm)', fontWeight: 600 }}>
                                {page}
                            </span>
                            <button className="btn-ghost" disabled={page === meta.last_page} onClick={() => setPage(p => p + 1)}>
                                <ChevronRight size={20} />
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AbandonedCartDashboard;
