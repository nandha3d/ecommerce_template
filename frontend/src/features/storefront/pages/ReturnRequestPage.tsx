import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
    ChevronLeft,
    ArrowLeftRight,
    AlertCircle,
    CheckCircle2,
    Loader2,
    Image as ImageIcon
} from 'lucide-react';
import { useQuery, useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { orderService } from '../../../services/orderService';
import { Button } from '../../../components/ui/Button';
import { useGlobalization } from '../../../context/GlobalizationContext';

const ReturnRequestPage: React.FC = () => {
    const { orderNumber } = useParams<{ orderNumber: string }>();
    const navigate = useNavigate();
    const { formatPrice } = useGlobalization();

    const [selectedItems, setSelectedItems] = useState<Record<number, { quantity: number, reason: string }>>({});
    const [notes, setNotes] = useState('');

    // Fetch order details
    const { data: orderData, isLoading } = useQuery({
        queryKey: ['order', orderNumber],
        queryFn: () => orderService.getOrder(orderNumber!),
        enabled: !!orderNumber
    });

    const order = orderData?.data?.data;

    const returnMutation = useMutation({
        mutationFn: (data: any) => orderService.requestReturn(order.id, data),
        onSuccess: () => {
            toast.success('Return request submitted successfully');
            navigate('/account/orders');
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || 'Failed to submit return request');
        }
    });

    const handleItemToggle = (orderItemId: number, maxQty: number) => {
        if (selectedItems[orderItemId]) {
            const newItems = { ...selectedItems };
            delete newItems[orderItemId];
            setSelectedItems(newItems);
        } else {
            setSelectedItems({
                ...selectedItems,
                [orderItemId]: { quantity: 1, reason: 'Wrong item received' }
            });
        }
    };

    const handleQtyChange = (orderItemId: number, qty: number) => {
        setSelectedItems({
            ...selectedItems,
            [orderItemId]: { ...selectedItems[orderItemId], quantity: qty }
        });
    };

    const handleReasonChange = (orderItemId: number, reason: string) => {
        setSelectedItems({
            ...selectedItems,
            [orderItemId]: { ...selectedItems[orderItemId], reason: reason }
        });
    };

    const handleSubmit = () => {
        const items = Object.entries(selectedItems).map(([id, data]) => ({
            order_item_id: Number(id),
            quantity: data.quantity,
            reason: data.reason
        }));

        if (items.length === 0) {
            toast.error('Please select at least one item');
            return;
        }

        returnMutation.mutate({ items, notes });
    };

    if (isLoading) {
        return (
            <div className="flex-center" style={{ minHeight: '400px' }}>
                <Loader2 className="animate-spin" size={32} />
            </div>
        );
    }

    if (!order) {
        return (
            <div className="flex-center" style={{ minHeight: '400px', flexDirection: 'column', gap: 'var(--space-md)' }}>
                <AlertCircle size={48} color="var(--error)" />
                <h3>Order not found</h3>
                <Link to="/account/orders" className="btn btn-primary">Back to Orders</Link>
            </div>
        );
    }

    // Check if order is eligible for return (e.g. delivered)
    const isEligible = order.status === 'delivered';

    return (
        <div style={{ maxWidth: '900px', margin: '0 auto', padding: 'var(--space-xl)' }}>
            <button onClick={() => navigate(-1)} className="btn-ghost" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-xs)', marginBottom: 'var(--space-xl)' }}>
                <ChevronLeft size={18} /> Back
            </button>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 'var(--space-2xl)' }}>
                <div>
                    <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Request Return</h1>
                    <p style={{ color: 'var(--text-dim)' }}>Order #{order.order_number} · Placed on {new Date(order.created_at).toLocaleDateString()}</p>
                </div>
            </div>

            {!isEligible ? (
                <div className="card" style={{ padding: 'var(--space-xl)', display: 'flex', alignItems: 'center', gap: 'var(--space-lg)', borderLeft: '4px solid var(--warning)' }}>
                    <div style={{ color: 'var(--warning)' }}><AlertCircle size={32} /></div>
                    <div>
                        <h4 style={{ fontWeight: 700, marginBottom: 4 }}>Not Eligible for Return</h4>
                        <p style={{ fontSize: '0.9rem', color: 'var(--text-dim)' }}>Only delivered orders can be returned. Current status: <span style={{ textTransform: 'capitalize' }}>{order.status}</span></p>
                    </div>
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xl)' }}>
                    <div className="card" style={{ padding: 'var(--space-xl)' }}>
                        <h3 style={{ fontWeight: 700, marginBottom: 'var(--space-lg)', display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                            <ArrowLeftRight size={20} className="text-primary" />
                            Select Items to Return
                        </h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
                            {order.items.map((item: any) => (
                                <div
                                    key={item.id}
                                    className={`card ${selectedItems[item.id] ? 'border-primary' : ''}`}
                                    style={{
                                        padding: 'var(--space-lg)',
                                        display: 'flex',
                                        gap: 'var(--space-lg)',
                                        border: selectedItems[item.id] ? '2px solid var(--primary)' : '1px solid var(--border)'
                                    }}
                                >
                                    <div style={{ display: 'flex', alignItems: 'center' }}>
                                        <input
                                            type="checkbox"
                                            checked={!!selectedItems[item.id]}
                                            onChange={() => handleItemToggle(item.id, item.quantity)}
                                            style={{ width: 20, height: 20 }}
                                        />
                                    </div>
                                    <div style={{ width: 80, height: 80, backgroundColor: 'var(--bg-card)', borderRadius: 'var(--radius-sm)', overflow: 'hidden' }}>
                                        {item.product?.images?.[0] ? (
                                            <img src={item.product.images[0].url} alt={item.product_name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                        ) : (
                                            <div className="flex-center" style={{ height: '100%', color: 'var(--text-dim)' }}><ImageIcon size={24} /></div>
                                        )}
                                    </div>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ fontWeight: 700 }}>{item.product_name}</div>
                                        {item.variant_name && <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>{item.variant_name}</div>}
                                        <div style={{ fontWeight: 600, color: 'var(--primary)', marginTop: 4 }}>{formatPrice(item.price)}</div>
                                    </div>

                                    {selectedItems[item.id] && (
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)', minWidth: '200px' }}>
                                            <div>
                                                <label style={{ fontSize: '0.75rem', fontWeight: 600 }}>Quantity</label>
                                                <select
                                                    className="input"
                                                    value={selectedItems[item.id].quantity}
                                                    onChange={(e) => handleQtyChange(item.id, Number(e.target.value))}
                                                    style={{ width: '100%' }}
                                                >
                                                    {[...Array(item.quantity)].map((_, i) => (
                                                        <option key={i + 1} value={i + 1}>{i + 1}</option>
                                                    ))}
                                                </select>
                                            </div>
                                            <div>
                                                <label style={{ fontSize: '0.75rem', fontWeight: 600 }}>Reason</label>
                                                <select
                                                    className="input"
                                                    value={selectedItems[item.id].reason}
                                                    onChange={(e) => handleReasonChange(item.id, e.target.value)}
                                                    style={{ width: '100%' }}
                                                >
                                                    <option value="Wrong item received">Wrong item received</option>
                                                    <option value="Damaged product">Damaged product</option>
                                                    <option value="Not as described">Not as described</option>
                                                    <option value="Fit issues">Fit issues / Size mismatch</option>
                                                    <option value="Defective">Product is defective</option>
                                                    <option value="Better price elsewhere">Better price elsewhere</option>
                                                    <option value="No longer needed">No longer needed</option>
                                                </select>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="card" style={{ padding: 'var(--space-xl)' }}>
                        <h3 style={{ fontWeight: 700, marginBottom: 'var(--space-lg)' }}>Additional Details</h3>
                        <textarea
                            className="input"
                            style={{ width: '100%', minHeight: '100px', padding: 'var(--space-sm)' }}
                            placeholder="Please provide more details about the return reason..."
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                        />

                        <div style={{ marginTop: 'var(--space-xl)', display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-md)' }}>
                            <Button className="btn-ghost" onClick={() => navigate(-1)}>Cancel</Button>
                            <Button
                                className="btn-primary"
                                onClick={handleSubmit}
                                isLoading={returnMutation.isPending}
                                disabled={Object.keys(selectedItems).length === 0}
                            >
                                Submit Return Request
                            </Button>
                        </div>
                    </div>
                </div>
            )}

            <style>{`
                .border-primary { border-color: var(--primary) !important; }
                .text-primary { color: var(--primary) !important; }
            `}</style>
        </div>
    );
};

export default ReturnRequestPage;
