import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import AccountLayout from '../components/AccountLayout';
import { Package } from 'lucide-react';
import { useGlobalization } from '../../../context/GlobalizationContext';
import api from '../../../services/api';

const TABS = ['All', 'Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

const OrdersPage: React.FC = () => {
    const { formatPrice } = useGlobalization();
    const [activeTab, setActiveTab] = useState('All');
    const [page, setPage] = useState(1);

    const { data: ordersData, isLoading } = useQuery({
        queryKey: ['orders', activeTab, page],
        queryFn: () => api.get('/orders', {
            params: {
                status: activeTab === 'All' ? undefined : activeTab.toLowerCase(),
                page
            }
        }),
        keepPreviousData: true
    });

    const orders = ordersData?.data?.data || [];
    const meta = ordersData?.data?.meta;

    return (
        <AccountLayout>
            <div style={{ padding: 'var(--space-md)' }}>
                <h2 style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--text-main)', margin: '0 0 var(--space-2xl) 0' }}>My Orders</h2>

                {/* Filter Tabs */}
                <div style={{ display: 'flex', gap: 'var(--space-md)', overflowX: 'auto', marginBottom: 'var(--space-2xl)', paddingBottom: 'var(--space-xs)' }}>
                    {TABS.map(tab => (
                        <button
                            key={tab}
                            onClick={() => { setActiveTab(tab); setPage(1); }}
                            className={`tab-btn ${activeTab === tab ? 'active' : ''}`}
                            style={{
                                padding: 'var(--space-sm) var(--space-lg)', border: 'none', background: 'none',
                                fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap',
                                color: activeTab === tab ? 'var(--primary)' : 'var(--text-muted)',
                                borderBottom: activeTab === tab ? '2px solid var(--primary)' : '2px solid transparent'
                            }}
                        >
                            {tab}
                        </button>
                    ))}
                </div>

                {isLoading ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
                        {Array(3).fill(0).map((_, i) => <div key={i} className="skeleton-card" style={{ height: 100 }} />)}
                    </div>
                ) : orders.length === 0 ? (
                    <div className="card" style={{ textAlign: 'center', padding: 'var(--space-4xl)' }}>
                        <Package size={64} color="var(--text-muted)" style={{ margin: '0 auto var(--space-md) auto', opacity: 0.5 }} />
                        <h4 style={{ margin: '0 0 var(--space-sm) 0', fontSize: '1.2rem', color: 'var(--text-main)' }}>No orders found</h4>
                        <p style={{ color: 'var(--text-muted)', marginBottom: 'var(--space-xl)' }}>
                            {activeTab === 'All' ? "You haven't placed any orders yet." : `No ${activeTab.toLowerCase()} orders found.`}
                        </p>
                        <Link to="/products" className="btn btn-primary">Shop Now</Link>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
                        {orders.map((order: any) => (
                            <div key={order.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 'var(--space-xl)', flexWrap: 'wrap', gap: 'var(--space-xl)' }}>
                                {/* Left */}
                                <div style={{ flex: 1, minWidth: 250 }}>
                                    <Link to={`/account/orders/${order.id}`} style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-main)', textDecoration: 'none', marginBottom: 'var(--space-xs)', display: 'block' }}>
                                        #{order.order_number}
                                    </Link>
                                    <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: 'var(--space-md)' }}>
                                        {new Date(order.created_at).toLocaleDateString()}
                                    </div>
                                    <div style={{ display: 'flex', gap: 'var(--space-md)', alignItems: 'center' }}>
                                        <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontWeight: 600 }}>{order.items_count} item(s)</span>
                                        <div style={{ display: 'flex', gap: 'var(--space-xs)' }}>
                                            {order.items?.slice(0, 3).map((item: any, i: number) => (
                                                <div key={i} style={{ width: 40, height: 40, borderRadius: 'var(--radius-sm)', background: 'var(--bg-main)', overflow: 'hidden', border: '1px solid var(--border)' }}>
                                                    {item.thumbnail ? <img src={item.thumbnail} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <Package size={20} color="var(--text-muted)" style={{ margin: 10 }} />}
                                                </div>
                                            ))}
                                            {order.items_count > 3 && (
                                                <div style={{ width: 40, height: 40, borderRadius: 'var(--radius-sm)', background: 'var(--bg-surface)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-muted)' }}>
                                                    +{order.items_count - 3}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Right */}
                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 'var(--space-md)' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-lg)' }}>
                                        <span className={`badge`} style={{
                                            background: `var(--status-${order.status}-bg, var(--neutral))`,
                                            color: `var(--status-${order.status}-color, var(--text-main))`,
                                            textTransform: 'uppercase',
                                            padding: 'var(--space-xs) var(--space-md)',
                                            fontSize: '0.8rem',
                                            fontWeight: 700
                                        }}>
                                            {order.status}
                                        </span>
                                        <span style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-main)' }}>
                                            {formatPrice(order.total)}
                                        </span>
                                    </div>

                                    <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
                                        {order.status !== 'pending' && order.status !== 'cancelled' && (
                                            <Link to={`/track?order=${order.order_number}`} className="btn btn-ghost btn-sm">Track</Link>
                                        )}
                                        <Link to={`/account/orders/${order.id}`} className="btn btn-outline btn-sm">View Details</Link>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Pagination */}
                {meta && meta.last_page > 1 && (
                    <div style={{ display: 'flex', justifyContent: 'center', gap: 'var(--space-sm)', marginTop: 'var(--space-3xl)' }}>
                        <button
                            onClick={() => setPage(page - 1)}
                            disabled={page === 1}
                            className="btn btn-ghost"
                            style={{ color: page === 1 ? 'var(--text-muted)' : 'var(--text-main)' }}
                        >
                            Prev
                        </button>
                        {[...Array(meta.last_page)].map((_, i) => {
                            const p = i + 1;
                            if (p === 1 || p === meta.last_page || Math.abs(p - page) <= 1) {
                                return (
                                    <button
                                        key={p}
                                        onClick={() => setPage(p)}
                                        className={p === page ? "btn btn-primary" : "btn btn-ghost"}
                                        style={{ width: 40, height: 40, padding: 0, borderRadius: 'var(--radius-sm)' }}
                                    >
                                        {p}
                                    </button>
                                );
                            }
                            if (Math.abs(p - page) === 2) return <span key={p} style={{ display: 'flex', alignItems: 'center', color: 'var(--text-muted)' }}>...</span>;
                            return null;
                        })}
                        <button
                            onClick={() => setPage(page + 1)}
                            disabled={page === meta.last_page}
                            className="btn btn-ghost"
                            style={{ color: page === meta.last_page ? 'var(--text-muted)' : 'var(--text-main)' }}
                        >
                            Next
                        </button>
                    </div>
                )}
            </div>
        </AccountLayout>
    );
};

export default OrdersPage;
