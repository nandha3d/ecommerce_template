import React, { useState } from 'react';
import {
    Search,
    Package,
    Truck,
    CheckCircle,
    Clock,
    MapPin,
    Download,
    AlertCircle,
    Loader2,
    ExternalLink
} from 'lucide-react';
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { useSelector } from 'react-redux';
import { orderService } from '../../../services/orderService';
import { type RootState } from '../../../store';
import { useGlobalization } from '../../../context/GlobalizationContext';

const TrackOrderPage: React.FC = () => {
    const [orderNumber, setOrderNumber] = useState('');
    const { isAuthenticated } = useSelector((state: RootState) => state.auth);
    const { formatPrice } = useGlobalization();

    const trackMutation = useMutation({
        mutationFn: (num: string) => orderService.trackOrder(num),
        onError: (error: any) => {
            toast.error(error.response?.data?.message || 'Order not found');
        }
    });

    const downloadMutation = useMutation({
        mutationFn: (id: number) => orderService.downloadInvoice(id.toString()),
        onSuccess: (response) => {
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `invoice-${orderNumber}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        },
        onError: () => {
            toast.error('Failed to download invoice');
        }
    });

    const handleSearch = () => {
        if (!orderNumber.trim()) return;
        trackMutation.mutate(orderNumber);
    };

    const tracking = trackMutation.data?.data?.data;

    // Map status to progress (0-3)
    const getStatusStep = (status: string) => {
        const states: Record<string, number> = {
            'pending': 0,
            'confirmed': 0,
            'processing': 1,
            'shipped': 2,
            'out_for_delivery': 2,
            'delivered': 3,
            'returned': -1,
            'cancelled': -1
        };
        return states[status] ?? 0;
    };

    const currentStep = tracking ? getStatusStep(tracking.status) : 0;

    return (
        <div style={{ maxWidth: '800px', margin: '0 auto', padding: 'var(--space-3xl) var(--space-xl)' }}>
            <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: 'var(--space-md)', textAlign: 'center' }}>Track Your Order</h1>
            <p style={{ color: 'var(--text-dim)', textAlign: 'center', marginBottom: 'var(--space-2xl)' }}>Enter your order number to see real-time tracking updates</p>

            <div style={{ display: 'flex', gap: 'var(--space-sm)', maxWidth: 500, margin: '0 auto var(--space-3xl)' }}>
                <input
                    className="input"
                    value={orderNumber}
                    onChange={(e) => setOrderNumber(e.target.value)}
                    placeholder="Enter order number (e.g., ORD-2026-001)"
                    style={{ flex: 1 }}
                    onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                />
                <button
                    className="btn btn-primary"
                    onClick={handleSearch}
                    disabled={trackMutation.isPending}
                >
                    {trackMutation.isPending ? <Loader2 className="animate-spin" size={18} /> : <Search size={18} />}
                    <span style={{ marginLeft: 8 }}>{trackMutation.isPending ? 'Searching...' : 'Track'}</span>
                </button>
            </div>

            {tracking && (
                <div className="animate-fade-in">
                    <div className="card" style={{ padding: 'var(--space-2xl)', marginBottom: 'var(--space-xl)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 'var(--space-2xl)' }}>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: 'var(--space-xl)', flex: 1 }}>
                                <div><p style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>Order Status</p>
                                    <p style={{ fontWeight: 700, textTransform: 'capitalize' }}>
                                        {tracking.status.replace('_', ' ')}
                                    </p>
                                </div>
                                {tracking.tracking && (
                                    <>
                                        <div><p style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>Carrier</p><p style={{ fontWeight: 700 }}>{tracking.tracking.carrier}</p></div>
                                        <div><p style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>AWB Number</p><p style={{ fontWeight: 700 }}>{tracking.tracking.awb}</p></div>
                                    </>
                                )}
                                <div><p style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>Placed On</p><p style={{ fontWeight: 700 }}>{new Date(tracking.placed_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p></div>
                            </div>

                            {isAuthenticated && (
                                <button
                                    className="btn btn-ghost btn-sm"
                                    onClick={() => downloadMutation.mutate(tracking.id)}
                                    disabled={downloadMutation.isPending}
                                >
                                    {downloadMutation.isPending ? <Loader2 className="animate-spin" size={14} /> : <Download size={14} />}
                                    <span style={{ marginLeft: 6 }}>Invoice</span>
                                </button>
                            )}
                        </div>

                        {/* Progress bar */}
                        {currentStep >= 0 && (
                            <div style={{ display: 'flex', justifyContent: 'space-between', position: 'relative', marginBottom: 'var(--space-2xl)', marginTop: 'var(--space-xl)' }}>
                                <div style={{ position: 'absolute', top: 15, left: '5%', right: '5%', height: 3, backgroundColor: 'var(--border)' }}>
                                    <div style={{
                                        width: `${(currentStep / 3) * 100}%`,
                                        height: '100%',
                                        backgroundColor: 'var(--primary)',
                                        borderRadius: 2,
                                        transition: 'width 0.5s ease-in-out'
                                    }} />
                                </div>
                                {[
                                    { icon: <Package />, label: 'Confirmed' },
                                    { icon: <Truck />, label: 'Processing' },
                                    { icon: <MapPin />, label: 'Shipped' },
                                    { icon: <CheckCircle />, label: 'Delivered' }
                                ].map((s, i) => (
                                    <div key={i} style={{ textAlign: 'center', position: 'relative', zIndex: 1 }}>
                                        <div style={{
                                            width: 32,
                                            height: 32,
                                            borderRadius: '50%',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            backgroundColor: i <= currentStep ? 'var(--primary)' : 'var(--bg-card)',
                                            color: i <= currentStep ? 'white' : 'var(--text-dim)',
                                            margin: '0 auto var(--space-xs)',
                                            border: i > currentStep ? '1px solid var(--border)' : 'none'
                                        }}>
                                            {React.cloneElement(s.icon as React.ReactElement<any>, { size: 16 })}
                                        </div>
                                        <span style={{ fontSize: '0.7rem', fontWeight: 600, color: i <= currentStep ? 'var(--text)' : 'var(--text-dim)' }}>{s.label}</span>
                                    </div>
                                ))}
                            </div>
                        )}

                        {tracking.status === 'cancelled' && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', padding: 'var(--space-md)', backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', borderRadius: 'var(--radius-md)' }}>
                                <AlertCircle size={20} />
                                <span style={{ fontWeight: 600 }}>This order has been cancelled.</span>
                            </div>
                        )}
                    </div>

                    {/* Timeline */}
                    {tracking.tracking?.events && tracking.tracking.events.length > 0 && (
                        <div className="card" style={{ padding: 'var(--space-2xl)' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-xl)' }}>
                                <h3 style={{ fontWeight: 700 }}>Tracking History</h3>
                                {tracking.tracking.tracking_url && (
                                    <a href={tracking.tracking.tracking_url} target="_blank" rel="noreferrer" className="btn-link" style={{ fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: 4 }}>
                                        Carrier Portal <ExternalLink size={12} />
                                    </a>
                                )}
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                                {tracking.tracking.events.map((event: any, i: number) => (
                                    <div key={i} style={{ display: 'flex', gap: 'var(--space-lg)', paddingBottom: 'var(--space-xl)', position: 'relative' }}>
                                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                            <div style={{
                                                width: 12,
                                                height: 12,
                                                borderRadius: '50%',
                                                backgroundColor: i === 0 ? 'var(--primary)' : 'var(--border)',
                                                flexShrink: 0,
                                                boxShadow: i === 0 ? '0 0 0 4px rgba(37, 99, 235, 0.2)' : 'none'
                                            }} />
                                            {i < tracking.tracking.events.length - 1 && <div style={{ width: 2, flex: 1, backgroundColor: 'var(--border)' }} />}
                                        </div>
                                        <div style={{ flex: 1 }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                                <p style={{ fontWeight: 600, fontSize: '0.95rem' }}>{event.status}</p>
                                                <p style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>
                                                    {new Date(event.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} {new Date(event.date).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                                                </p>
                                            </div>
                                            <p style={{ fontSize: '0.85rem', color: 'var(--text-dim)', marginTop: 2 }}>
                                                {event.description}
                                                {event.location && ` · ${event.location}`}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default TrackOrderPage;
