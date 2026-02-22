import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, Search, ChevronRight, Clock, CheckCircle, Truck, XCircle } from 'lucide-react';
import { useGlobalization } from '../../../context/GlobalizationContext';

const statusConfig: Record<string, { icon: React.ReactNode; color: string; label: string }> = {
    pending: { icon: <Clock size={16} />, color: 'var(--warning)', label: 'Pending' },
    confirmed: { icon: <CheckCircle size={16} />, color: 'var(--info)', label: 'Confirmed' },
    processing: { icon: <Package size={16} />, color: 'var(--info)', label: 'Processing' },
    shipped: { icon: <Truck size={16} />, color: 'var(--primary)', label: 'Shipped' },
    delivered: { icon: <CheckCircle size={16} />, color: 'var(--success)', label: 'Delivered' },
    cancelled: { icon: <XCircle size={16} />, color: 'var(--error)', label: 'Cancelled' },
};

const OrdersPage: React.FC = () => {
    const [filter, setFilter] = useState('all');
    const { formatPrice } = useGlobalization();

    // Mock orders for display
    const orders = [
        { id: 'ORD-2026-001', date: '2026-02-20', status: 'delivered', total: 2499, items: 3 },
        { id: 'ORD-2026-002', date: '2026-02-18', status: 'shipped', total: 1299, items: 1 },
        { id: 'ORD-2026-003', date: '2026-02-15', status: 'processing', total: 3599, items: 2 },
    ];

    return (
        <div style={{ maxWidth: '900px', margin: '0 auto', padding: 'var(--space-2xl) var(--space-xl)' }}>
            <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: 'var(--space-md)' }}>My Orders</h1>
            <p style={{ color: 'var(--text-dim)', marginBottom: 'var(--space-2xl)' }}>Track and manage your orders</p>

            {/* Filter tabs */}
            <div style={{ display: 'flex', gap: 'var(--space-sm)', marginBottom: 'var(--space-xl)', flexWrap: 'wrap' }}>
                {['all', 'processing', 'shipped', 'delivered', 'cancelled'].map((f) => (
                    <button key={f} onClick={() => setFilter(f)} className={filter === f ? 'btn btn-primary' : 'btn btn-ghost'} style={{ padding: 'var(--space-xs) var(--space-lg)', borderRadius: 'var(--radius-full)', fontSize: '0.85rem', textTransform: 'capitalize' }}>{f}</button>
                ))}
            </div>

            {/* Orders list */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
                {orders.filter(o => filter === 'all' || o.status === filter).map((order) => {
                    const sc = statusConfig[order.status] || statusConfig.pending;
                    return (
                        <Link key={order.id} to={`/track?order=${order.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                            <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 'var(--space-xl)', transition: 'var(--transition)' }}>
                                <div>
                                    <h3 style={{ fontWeight: 700, marginBottom: 'var(--space-xs)' }}>#{order.id}</h3>
                                    <p style={{ fontSize: '0.85rem', color: 'var(--text-dim)' }}>{new Date(order.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })} · {order.items} item(s)</p>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-xl)' }}>
                                    <span style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-xs)', color: sc.color, fontWeight: 600, fontSize: '0.9rem' }}>{sc.icon} {sc.label}</span>
                                    <span style={{ fontWeight: 700 }}>{formatPrice(order.total)}</span>
                                    <ChevronRight size={18} style={{ color: 'var(--text-dim)' }} />
                                </div>
                            </div>
                        </Link>
                    );
                })}
            </div>
        </div>
    );
};

export default OrdersPage;
