import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import AccountLayout from '../components/AccountLayout';
import { useGlobalization } from '../../../context/GlobalizationContext';
import { CheckCircle2, XCircle, Download, ChevronLeft, Package, Clock } from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '../../../services/api';

const TIMELINE_STEPS = ['placed', 'confirmed', 'processing', 'shipped', 'delivered'];

const OrderDetailPage: React.FC = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { formatPrice } = useGlobalization();
    const queryClient = useQueryClient();

    const { data: orderData, isLoading } = useQuery({
        queryKey: ['order', id],
        queryFn: () => api.get(`/orders/${id}`)
    });

    const order = orderData?.data?.data;

    const cancelMutation = useMutation({
        mutationFn: () => api.post(`/orders/${id}/cancel`),
        onSuccess: () => {
            toast.success('Order cancelled successfully');
            queryClient.invalidateQueries({ queryKey: ['order', id] });
        },
        onError: (err: any) => toast.error(err.response?.data?.message || 'Failed to cancel order')
    });

    const handleDownloadInvoice = async () => {
        try {
            const res = await api.get(`/orders/${id}/invoice`, { responseType: 'blob' });
            const url = window.URL.createObjectURL(new Blob([res.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `invoice-${order?.order_number}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (error) {
            toast.error('Failed to download invoice');
        }
    };

    if (isLoading) {
        return (
            <AccountLayout>
                <div style={{ padding: 'var(--space-md)' }}>
                    <div className="skeleton-card" style={{ height: 200, marginBottom: 'var(--space-xl)' }} />
                    <div className="skeleton-card" style={{ height: 400 }} />
                </div>
            </AccountLayout>
        );
    }

    if (!order) {
        return (
            <AccountLayout>
                <div style={{ padding: 'var(--space-md)', textAlign: 'center' }}>
                    <h2 style={{ fontSize: '2rem', color: 'var(--text-main)' }}>Order Not Found</h2>
                    <button onClick={() => navigate('/account/orders')} className="btn btn-primary">Back to Orders</button>
                </div>
            </AccountLayout>
        );
    }

    const currentStepIndex = TIMELINE_STEPS.indexOf(order.status);
    const isCancelled = order.status === 'cancelled';

    return (
        <AccountLayout>
            <div style={{ padding: 'var(--space-md)' }}>
                <Link to="/account/orders" className="btn btn-ghost" style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--space-xs)', marginBottom: 'var(--space-lg)', padding: '0', color: 'var(--text-main)' }}>
                    <ChevronLeft size={20} /> Back to Orders
                </Link>

                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 'var(--space-md)', marginBottom: 'var(--space-3xl)' }}>
                    <div>
                        <h1 style={{ fontSize: '2.5rem', fontWeight: 900, color: 'var(--text-main)', margin: '0 0 var(--space-xs) 0', display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
                            #{order.order_number}
                            <span className="badge" style={{
                                background: `var(--status-${order.status}-bg, var(--neutral))`,
                                color: `var(--status-${order.status}-color, var(--text-main))`,
                                fontSize: '1rem', padding: 'var(--space-xs) var(--space-sm)'
                            }}>
                                {order.status.toUpperCase()}
                            </span>
                        </h1>
                        <div style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>
                            Placed on {new Date(order.created_at).toLocaleString()}
                        </div>
                    </div>
                    {(order.status === 'delivered' || order.status === 'shipped') && (
                        <button onClick={handleDownloadInvoice} className="btn btn-ghost" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', border: '1px solid var(--border)' }}>
                            <Download size={18} /> Download Invoice
                        </button>
                    )}
                </div>

                {/* Timeline */}
                <div className="card" style={{ marginBottom: 'var(--space-3xl)', padding: 'var(--space-2xl)', overflowX: 'auto' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', position: 'relative', minWidth: 600 }}>
                        {/* Background Line */}
                        <div style={{ position: 'absolute', top: 20, left: 40, right: 40, height: 4, background: 'var(--border-strong)', zIndex: 0 }} />

                        {/* Fill Line */}
                        {!isCancelled && currentStepIndex > 0 && (
                            <div style={{ position: 'absolute', top: 20, left: 40, width: `calc(${(currentStepIndex / (TIMELINE_STEPS.length - 1)) * 100}% - 40px)`, height: 4, background: 'var(--primary)', zIndex: 1, transition: 'width 0.5s ease' }} />
                        )}

                        {isCancelled ? (
                            <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 2 }}>
                                <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'var(--error-light)', color: 'var(--error)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '4px solid var(--bg-surface)' }}>
                                    <XCircle size={24} />
                                </div>
                                <div style={{ marginTop: 'var(--space-sm)', fontWeight: 700, color: 'var(--error)' }}>Cancelled</div>
                            </div>
                        ) : (
                            TIMELINE_STEPS.map((step, idx) => {
                                const isCompleted = idx <= currentStepIndex;
                                const isCurrent = idx === currentStepIndex;
                                return (
                                    <div key={step} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 2, flex: 1 }}>
                                        <div style={{
                                            width: 44, height: 44, borderRadius: '50%',
                                            background: isCompleted ? 'var(--primary)' : 'var(--bg-surface)',
                                            color: isCompleted ? 'white' : 'var(--text-muted)',
                                            border: isCompleted ? '4px solid var(--bg-surface)' : '2px solid var(--border-strong)',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            boxShadow: isCurrent ? '0 0 0 6px var(--primary-glow)' : 'none',
                                            transition: 'all 0.3s ease'
                                        }}>
                                            {isCompleted ? <CheckCircle2 size={24} /> : (idx + 1)}
                                        </div>
                                        <div style={{ marginTop: 'var(--space-sm)', fontWeight: isCompleted ? 700 : 500, color: isCompleted ? 'var(--text-main)' : 'var(--text-muted)', textTransform: 'capitalize' }}>
                                            {step}
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>

                {/* Items Table */}
                <div className="card" style={{ marginBottom: 'var(--space-3xl)', padding: 0, overflow: 'hidden' }}>
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                            <thead style={{ background: 'var(--bg-surface)', borderBottom: '1px solid var(--border-strong)' }}>
                                <tr>
                                    <th style={{ padding: 'var(--space-lg)', color: 'var(--text-muted)', fontSize: '0.85rem', textTransform: 'uppercase', fontWeight: 700 }}>Product</th>
                                    <th style={{ padding: 'var(--space-lg)', color: 'var(--text-muted)', fontSize: '0.85rem', textTransform: 'uppercase', fontWeight: 700 }}>Price</th>
                                    <th style={{ padding: 'var(--space-lg)', color: 'var(--text-muted)', fontSize: '0.85rem', textTransform: 'uppercase', fontWeight: 700 }}>Qty</th>
                                    <th style={{ padding: 'var(--space-lg)', color: 'var(--text-muted)', fontSize: '0.85rem', textTransform: 'uppercase', fontWeight: 700, textAlign: 'right' }}>Total</th>
                                </tr>
                            </thead>
                            <tbody>
                                {order.items.map((item: any) => (
                                    <tr key={item.id} style={{ borderBottom: '1px solid var(--border)' }}>
                                        <td style={{ padding: 'var(--space-lg)' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
                                                <div style={{ width: 60, height: 60, borderRadius: 'var(--radius-sm)', background: 'var(--bg-main)', overflow: 'hidden', border: '1px solid var(--border)', flexShrink: 0 }}>
                                                    {item.thumbnail ? <img src={item.thumbnail} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <Package size={24} color="var(--text-muted)" style={{ margin: 18 }} />}
                                                </div>
                                                <div>
                                                    <div style={{ fontWeight: 600, color: 'var(--text-main)', marginBottom: '4px' }}>{item.product_name}</div>
                                                    {item.variant_name && <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{item.variant_name}</div>}
                                                </div>
                                            </div>
                                        </td>
                                        <td style={{ padding: 'var(--space-lg)', fontWeight: 600, color: 'var(--text-main)' }}>{formatPrice(item.unit_price)}</td>
                                        <td style={{ padding: 'var(--space-lg)', color: 'var(--text-main)' }}>{item.quantity}</td>
                                        <td style={{ padding: 'var(--space-lg)', fontWeight: 700, color: 'var(--primary)', textAlign: 'right' }}>{formatPrice(item.total)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div style={{ padding: 'var(--space-xl)', background: 'var(--bg-surface)', borderTop: '1px solid var(--border)', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 'var(--space-sm)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', width: 300, color: 'var(--text-muted)' }}>
                            <span>Subtotal</span>
                            <span style={{ color: 'var(--text-main)', fontWeight: 600 }}>{formatPrice(order.subtotal)}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', width: 300, color: 'var(--text-muted)' }}>
                            <span>Shipping</span>
                            <span style={{ color: 'var(--text-main)', fontWeight: 600 }}>{formatPrice(order.shipping_cost || 0)}</span>
                        </div>
                        {(order.discount || 0) > 0 && (
                            <div style={{ display: 'flex', justifyContent: 'space-between', width: 300, color: 'var(--success)' }}>
                                <span>Discount</span>
                                <span>-{formatPrice(order.discount)}</span>
                            </div>
                        )}
                        <div style={{ display: 'flex', justifyContent: 'space-between', width: 300, color: 'var(--text-muted)' }}>
                            <span>Tax</span>
                            <span style={{ color: 'var(--text-main)', fontWeight: 600 }}>{formatPrice(order.tax || 0)}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', width: 300, borderTop: '1px solid var(--border-strong)', paddingTop: 'var(--space-md)', marginTop: 'var(--space-xs)' }}>
                            <span style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-main)' }}>Total</span>
                            <span style={{ fontSize: '1.4rem', fontWeight: 900, color: 'var(--primary)' }}>{formatPrice(order.total)}</span>
                        </div>
                    </div>
                </div>

                {/* Info Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 'var(--space-xl)', marginBottom: 'var(--space-3xl)' }}>
                    {/* Shipping Address */}
                    {order.shipping_address && (
                        <div className="card">
                            <h3 style={{ margin: '0 0 var(--space-md) 0', fontSize: '1.2rem', fontWeight: 800 }}>Shipping Address</h3>
                            <div style={{ color: 'var(--text-muted)', lineHeight: 1.6 }}>
                                <strong style={{ color: 'var(--text-main)' }}>{order.shipping_address.first_name} {order.shipping_address.last_name}</strong><br />
                                {order.shipping_address.address_line_1}<br />
                                {order.shipping_address.address_line_2 && <>{order.shipping_address.address_line_2}<br /></>}
                                {order.shipping_address.city}, {order.shipping_address.state} {order.shipping_address.pincode}<br />
                                {order.shipping_address.country}<br />
                                📞 {order.shipping_address.phone}
                            </div>
                        </div>
                    )}

                    {/* Billing Address */}
                    {order.billing_address && (
                        <div className="card">
                            <h3 style={{ margin: '0 0 var(--space-md) 0', fontSize: '1.2rem', fontWeight: 800 }}>Billing Address</h3>
                            {JSON.stringify(order.shipping_address) === JSON.stringify(order.billing_address) ? (
                                <div style={{ color: 'var(--text-muted)' }}>Same as shipping address</div>
                            ) : (
                                <div style={{ color: 'var(--text-muted)', lineHeight: 1.6 }}>
                                    <strong style={{ color: 'var(--text-main)' }}>{order.billing_address.first_name} {order.billing_address.last_name}</strong><br />
                                    {order.billing_address.address_line_1}<br />
                                    {order.billing_address.address_line_2 && <>{order.billing_address.address_line_2}<br /></>}
                                    {order.billing_address.city}, {order.billing_address.state} {order.billing_address.pincode}<br />
                                    {order.billing_address.country}<br />
                                    📞 {order.billing_address.phone}
                                </div>
                            )}
                        </div>
                    )}

                    {/* Payment Info */}
                    <div className="card">
                        <h3 style={{ margin: '0 0 var(--space-md) 0', fontSize: '1.2rem', fontWeight: 800 }}>Payment Method</h3>
                        <div style={{ fontWeight: 600, color: 'var(--text-main)', textTransform: 'capitalize' }}>
                            {order.payment_method || 'N/A'}
                        </div>
                        {order.payment_status && (
                            <div style={{ marginTop: 'var(--space-xs)' }}>
                                <span className="badge" style={{ background: order.payment_status === 'paid' ? 'var(--success-light)' : 'var(--warning-light)', color: order.payment_status === 'paid' ? 'var(--success)' : 'var(--warning)' }}>
                                    {order.payment_status.toUpperCase()}
                                </span>
                            </div>
                        )}
                    </div>
                </div>

                {/* Notes */}
                {order.notes && (
                    <div style={{ borderLeft: '4px solid var(--primary)', background: 'var(--primary-light)', borderRadius: 'var(--radius-md)', padding: 'var(--space-md)', marginBottom: 'var(--space-3xl)', color: 'var(--text-main)' }}>
                        <strong>Order Notes:</strong> {order.notes}
                    </div>
                )}

                {/* Actions */}
                <div style={{ display: 'flex', gap: 'var(--space-md)', justifyContent: 'flex-end', borderTop: '1px solid var(--border)', paddingTop: 'var(--space-xl)' }}>
                    {order.status === 'delivered' && (
                        <Link to={`/orders/${order.order_number}/return`} className="btn btn-outline" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-xs)' }}>
                            <Package size={18} /> Request Return
                        </Link>
                    )}

                    {(order.status === 'pending' || order.status === 'confirmed') && (
                        <button
                            onClick={() => { if (window.confirm('Are you sure you want to cancel this order?')) cancelMutation.mutate(); }}
                            disabled={cancelMutation.isPending}
                            className="btn btn-danger"
                            style={{ background: 'var(--error)', color: 'white', border: 'none' }}
                        >
                            {cancelMutation.isPending ? 'Cancelling...' : 'Cancel Order'}
                        </button>
                    )}
                </div>
            </div>
        </AccountLayout>
    );
};

export default OrderDetailPage;
