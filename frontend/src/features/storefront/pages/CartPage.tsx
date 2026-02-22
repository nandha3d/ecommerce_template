import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { Minus, Plus, Trash2, ArrowLeft, ShoppingBag, Tag } from 'lucide-react';
import { type RootState } from '../../../store';
import { removeFromCart, updateQuantity, clearCart } from '../../../store/cartSlice';
import { useGlobalization } from '../../../context/GlobalizationContext';

const CartPage: React.FC = () => {
    const { items } = useSelector((state: RootState) => state.cart);
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { formatPrice } = useGlobalization();

    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const shipping = subtotal > 500 ? 0 : 50;
    const total = subtotal + shipping;

    if (items.length === 0) {
        return (
            <div style={{ maxWidth: '800px', margin: '0 auto', padding: 'var(--space-3xl) var(--space-xl)', textAlign: 'center' }}>
                <ShoppingBag size={80} style={{ color: 'var(--text-dim)', marginBottom: 'var(--space-xl)' }} />
                <h2 style={{ fontSize: '1.8rem', marginBottom: 'var(--space-md)' }}>Your cart is empty</h2>
                <p style={{ color: 'var(--text-dim)', marginBottom: 'var(--space-xl)' }}>Looks like you haven't added anything yet.</p>
                <Link to="/products" className="btn btn-primary" style={{ padding: 'var(--space-md) var(--space-2xl)' }}>Browse Products</Link>
            </div>
        );
    }

    return (
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: 'var(--space-2xl) var(--space-xl)' }}>
            <button onClick={() => navigate(-1)} className="btn-ghost" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', marginBottom: 'var(--space-xl)' }}>
                <ArrowLeft size={18} /> Continue Shopping
            </button>
            <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: 'var(--space-2xl)' }}>Shopping Cart ({items.length})</h1>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 'var(--space-2xl)', alignItems: 'start' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' }}>
                    {items.map((item) => (
                        <div key={`${item.id}-${item.variant_id}`} className="card" style={{ display: 'flex', gap: 'var(--space-xl)', padding: 'var(--space-xl)', alignItems: 'center' }}>
                            <div style={{ width: 100, height: 100, borderRadius: 'var(--radius-md)', backgroundColor: 'var(--bg-card)', overflow: 'hidden', flexShrink: 0 }}>
                                {item.image && <img src={item.image} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
                            </div>
                            <div style={{ flex: 1 }}>
                                <h3 style={{ fontWeight: 600, marginBottom: 'var(--space-xs)' }}>{item.name}</h3>
                                {item.attributes && Object.entries(item.attributes).map(([key, val]) => (
                                    <span key={key} style={{ fontSize: '0.85rem', color: 'var(--text-dim)' }}>{key}: {val} </span>
                                ))}
                                <p style={{ fontWeight: 700, color: 'var(--primary)', marginTop: 'var(--space-sm)', fontSize: '1.1rem' }}>{formatPrice(item.price)}</p>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: 'var(--space-xs)' }}>
                                <button className="btn-ghost" onClick={() => dispatch(updateQuantity({ id: item.id, variant_id: item.variant_id, quantity: Math.max(1, item.quantity - 1) }))} style={{ padding: '4px' }}><Minus size={16} /></button>
                                <span style={{ minWidth: 30, textAlign: 'center', fontWeight: 600 }}>{item.quantity}</span>
                                <button className="btn-ghost" onClick={() => dispatch(updateQuantity({ id: item.id, variant_id: item.variant_id, quantity: item.quantity + 1 }))} style={{ padding: '4px' }}><Plus size={16} /></button>
                            </div>
                            <p style={{ fontWeight: 700, minWidth: 90, textAlign: 'right' }}>{formatPrice(item.price * item.quantity)}</p>
                            <button className="btn-ghost" onClick={() => dispatch(removeFromCart({ id: item.id, variant_id: item.variant_id }))} style={{ color: 'var(--error)', padding: '4px' }}><Trash2 size={18} /></button>
                        </div>
                    ))}
                </div>
                <div className="card" style={{ padding: 'var(--space-xl)', position: 'sticky', top: 100 }}>
                    <h3 style={{ fontWeight: 700, marginBottom: 'var(--space-xl)', fontSize: '1.2rem' }}>Order Summary</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-dim)' }}>Subtotal</span><span>{formatPrice(subtotal)}</span></div>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-dim)' }}>Shipping</span><span style={{ color: shipping === 0 ? 'var(--success)' : undefined }}>{shipping === 0 ? 'FREE' : formatPrice(shipping)}</span></div>
                        {shipping > 0 && <p style={{ fontSize: '0.8rem', color: 'var(--info)' }}>Free shipping on orders above {formatPrice(500)}</p>}
                        <div style={{ borderTop: '1px solid var(--border)', paddingTop: 'var(--space-md)', display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '1.2rem' }}><span>Total</span><span>{formatPrice(total)}</span></div>
                    </div>
                    <Link to="/checkout" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: 'var(--space-xl)', padding: 'var(--space-md)' }}>Proceed to Checkout</Link>
                    <button onClick={() => dispatch(clearCart())} className="btn-ghost" style={{ width: '100%', justifyContent: 'center', marginTop: 'var(--space-sm)', color: 'var(--error)', fontSize: '0.9rem' }}>Clear Cart</button>
                </div>
            </div>
            <style>{`@media(max-width:768px){[style*="grid-template-columns: 1fr 380px"]{grid-template-columns:1fr!important}}`}</style>
        </div>
    );
};

export default CartPage;
