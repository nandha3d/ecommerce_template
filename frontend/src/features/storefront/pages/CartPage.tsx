import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../../../store';
import { updateQuantity, removeFromCart, applyCoupon, removeCoupon } from '../../../store/cartSlice';
import { ShoppingBag, Package, Trash2, CheckCircle2, Lock, Minus, Plus, Loader2 } from 'lucide-react';
import { useGlobalization } from '../../../context/GlobalizationContext';
import api from '../../../services/api';
import { toast } from 'react-hot-toast';

const CartPage: React.FC = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { formatPrice } = useGlobalization();

    const { items, coupon } = useSelector((state: RootState) => state.cart);
    const [couponCode, setCouponCode] = useState('');
    const [isApplyingCoupon, setIsApplyingCoupon] = useState(false);
    const [couponError, setCouponError] = useState<string | null>(null);

    const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    // basic discount calc (just for UI preview, real one happens on checkout validation)
    const discountAmount = coupon ? (coupon.type === 'percentage' ? (subtotal * coupon.value / 100) : coupon.value) : 0;
    const total = subtotal - discountAmount;

    const handleApplyCoupon = async () => {
        if (!couponCode) return;
        setIsApplyingCoupon(true);
        setCouponError(null);
        try {
            const response = await api.post('/cart/coupon', { code: couponCode });
            dispatch(applyCoupon(response.data.data));
            toast.success('Coupon applied successfully');
            setCouponCode('');
        } catch (error: any) {
            setCouponError(error.response?.data?.message || 'Invalid coupon code');
        } finally {
            setIsApplyingCoupon(false);
        }
    };

    const handleRemoveCoupon = () => {
        dispatch(removeCoupon());
        toast.success('Coupon removed');
    };

    if (items.length === 0) {
        return (
            <div className="flex-center" style={{ flexDirection: 'column', minHeight: '60vh', gap: 'var(--space-lg)' }}>
                <ShoppingBag size={80} color="var(--text-muted)" />
                <h2 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>Your cart is empty</h2>
                <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', margin: 0 }}>Looks like you haven't added anything to your cart yet.</p>
                <Link to="/products" className="btn btn-primary btn-lg" style={{ marginTop: 'var(--space-md)' }}>Browse Products</Link>
            </div>
        );
    }

    return (
        <div style={{ padding: 'var(--space-3xl) var(--space-2xl)', maxWidth: 1200, margin: '0 auto' }}>
            <div style={{ display: 'grid', gap: 'var(--space-3xl)' }} className="cart-layout">
                <style>{`
                    .cart-layout { grid-template-columns: 1fr; }
                    @media (min-width: 1024px) {
                        .cart-layout { grid-template-columns: 1fr 380px; }
                    }
                `}</style>

                {/* ITEMS COLUMN */}
                <div>
                    <button onClick={() => navigate(-1)} className="btn btn-ghost" style={{ marginBottom: 'var(--space-xl)', color: 'var(--text-main)' }}>
                        ← Continue Shopping
                    </button>
                    <h1 style={{ fontSize: '2.5rem', fontWeight: 900, marginBottom: 'var(--space-2xl)', color: 'var(--text-main)' }}>
                        Shopping Cart ({items.length})
                    </h1>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' }}>
                        {items.map(item => (
                            <div key={`${item.id}-${item.variant_id}`} className="card" style={{ display: 'flex', gap: 'var(--space-xl)', padding: 'var(--space-xl)', alignItems: 'center' }}>
                                {/* Thumbnail */}
                                <div style={{ width: 100, height: 100, borderRadius: 'var(--radius-md)', background: 'var(--bg-main)', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                                    {item.image ? (
                                        <img src={item.image} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                    ) : (
                                        <Package size={40} color="var(--text-muted)" />
                                    )}
                                </div>

                                {/* Info */}
                                <div style={{ flex: 1 }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 'var(--space-xs)' }}>
                                        <Link to={`/products/${item.id}`} style={{ fontWeight: 600, color: 'var(--text-main)', fontSize: '1.1rem', textDecoration: 'none' }}>{item.name}</Link>
                                        <div style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '1.2rem' }}>{formatPrice(item.price)}</div>
                                    </div>

                                    {item.attributes && Object.keys(item.attributes).length > 0 && (
                                        <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: 'var(--space-sm)' }}>
                                            {Object.entries(item.attributes).map(([k, v]) => `${v}`).join(' / ')}
                                        </div>
                                    )}

                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: 'var(--space-md)' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', border: '1px solid var(--border-strong)', borderRadius: 'var(--radius-md)', background: 'var(--bg-surface)' }}>
                                            <button
                                                onClick={() => dispatch(updateQuantity({ cartItemId: item.id, variantId: item.variant_id ?? undefined, quantity: Math.max(1, item.quantity - 1) }))}
                                                style={{ padding: '8px 12px', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-main)' }}
                                            ><Minus size={16} /></button>
                                            <div style={{ width: '30px', textAlign: 'center', fontWeight: 600, fontSize: '0.95rem' }}>{item.quantity}</div>
                                            <button
                                                onClick={() => dispatch(updateQuantity({ cartItemId: item.id, variantId: item.variant_id ?? undefined, quantity: item.quantity + 1 }))}
                                                style={{ padding: '8px 12px', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-main)' }}
                                            ><Plus size={16} /></button>
                                        </div>

                                        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-xl)' }}>
                                            <span style={{ fontWeight: 700, color: 'var(--text-main)' }}>{formatPrice(item.price * item.quantity)}</span>
                                            <button
                                                onClick={() => dispatch(removeFromCart({ cartItemId: item.id, variantId: item.variant_id ?? undefined }))}
                                                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex', padding: 'var(--space-xs)' }}
                                                onMouseEnter={e => e.currentTarget.style.color = 'var(--error)'}
                                                onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}
                                            >
                                                <Trash2 size={20} />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* SIDEBAR */}
                <div>
                    <div className="card" style={{ position: 'sticky', top: 'calc(var(--header-height) + var(--space-xl))' }}>
                        <h3 style={{ margin: '0 0 var(--space-xl) 0', fontSize: '1.4rem', fontWeight: 800 }}>Order Summary</h3>

                        {/* Coupon Row */}
                        <div style={{ marginBottom: 'var(--space-xl)' }}>
                            {coupon ? (
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 'var(--space-md)', background: 'var(--success-light)', border: '1px solid var(--success)', borderRadius: 'var(--radius-md)' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', color: 'var(--success)', fontWeight: 600 }}>
                                        <CheckCircle2 size={18} />
                                        <span>{coupon.code} applied</span>
                                    </div>
                                    <button onClick={handleRemoveCoupon} style={{ background: 'none', border: 'none', color: 'var(--error)', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer' }}>Remove</button>
                                </div>
                            ) : (
                                <div>
                                    <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
                                        <input
                                            type="text"
                                            className="input"
                                            placeholder="Promo code"
                                            value={couponCode}
                                            onChange={e => setCouponCode(e.target.value)}
                                            style={{ flex: 1, textTransform: 'uppercase' }}
                                        />
                                        <button onClick={handleApplyCoupon} disabled={!couponCode || isApplyingCoupon} className="btn btn-outline btn-sm" style={{ padding: '0 var(--space-lg)' }}>
                                            {isApplyingCoupon ? <Loader2 size={16} className="animate-spin" /> : 'Apply'}
                                        </button>
                                    </div>
                                    {couponError && <div style={{ color: 'var(--error)', fontSize: '0.85rem', marginTop: 'var(--space-xs)' }}>{couponError}</div>}
                                </div>
                            )}
                        </div>

                        {/* Lines */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)', marginBottom: 'var(--space-xl)' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-main)', fontSize: '1.1rem' }}>
                                <span>Subtotal</span>
                                <span style={{ fontWeight: 600 }}>{formatPrice(subtotal)}</span>
                            </div>
                            {coupon && (
                                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--success)' }}>
                                    <span>Discount ({coupon.code})</span>
                                    <span>-{formatPrice(discountAmount)}</span>
                                </div>
                            )}
                            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
                                <span>Shipping</span>
                                <span>Calculated at checkout</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
                                <span>Tax</span>
                                <span>Calculated at checkout</span>
                            </div>
                        </div>

                        <div style={{ borderTop: '1px solid var(--border)', paddingTop: 'var(--space-lg)', marginBottom: 'var(--space-xl)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ fontSize: '1.2rem', fontWeight: 600 }}>Total</span>
                            <span style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--primary)' }}>{formatPrice(total)}</span>
                        </div>

                        <Link to="/checkout" className="btn btn-primary btn-lg" style={{ width: '100%', marginBottom: 'var(--space-md)' }}>
                            Proceed to Checkout
                        </Link>

                        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 'var(--space-xs)', color: 'var(--text-muted)' }}>
                            <Lock size={14} />
                            <span style={{ fontSize: '0.8rem' }}>Secure Checkout</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CartPage;
