import React from 'react';
import { useSearchParams, Link, Navigate } from 'react-router-dom';
import { CheckCircle2, Lock } from 'lucide-react';
import { useSelector } from 'react-redux';
import { type RootState } from '../../../store';
import { useGlobalization } from '../../../context/GlobalizationContext';

const OrderSuccessPage: React.FC = () => {
    const { site } = useGlobalization();
    const [searchParams] = useSearchParams();
    const orderNumber = searchParams.get('order');
    const { token } = useSelector((state: RootState) => state.auth);

    if (!token) return <Navigate to="/login" replace />;
    if (!orderNumber) return <Navigate to="/" replace />; // Handle missing order param gracefully

    return (
        <div style={{ background: 'var(--bg-main)', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>

            {/* Distraction Free Header */}
            <header style={{ background: 'var(--bg-surface)', borderBottom: '1px solid var(--border)', padding: 'var(--space-md) var(--space-2xl)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Link to="/" style={{ fontSize: '1.5rem', fontWeight: 900, color: 'var(--text-main)', textDecoration: 'none' }}>
                    {site.name}
                </Link>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', color: 'var(--text-muted)' }}>
                    <Lock size={18} />
                    <span style={{ fontWeight: 600 }}>Secure Checkout</span>
                </div>
            </header>

            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyItems: 'center', padding: 'var(--space-4xl) var(--space-2xl)' }}>
                <div className="card" style={{ maxWidth: 600, width: '100%', margin: '0 auto', textAlign: 'center', padding: 'var(--space-4xl) var(--space-2xl)' }}>
                    <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'var(--success-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto var(--space-xl) auto' }}>
                        <CheckCircle2 size={48} color="var(--success)" />
                    </div>

                    <h1 style={{ fontSize: '2.5rem', fontWeight: 900, color: 'var(--text-main)', margin: '0 0 var(--space-md) 0' }}>Order Confirmed!</h1>

                    <p style={{ fontSize: '1.2rem', color: 'var(--text-main)', marginBottom: 'var(--space-xs)' }}>
                        Thank you for your purchase.
                    </p>
                    <p style={{ fontSize: '1.2rem', color: 'var(--text-main)', marginBottom: 'var(--space-xl)' }}>
                        Your order number is <strong style={{ color: 'var(--primary)' }}>{orderNumber}</strong>.
                    </p>

                    <p style={{ color: 'var(--text-muted)', marginBottom: 'var(--space-3xl)', lineHeight: 1.6 }}>
                        We've received your order and will contact you as soon as your package is shipped. You can find your purchase information in your account.
                    </p>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
                        <Link to="/" className="btn btn-primary btn-lg" style={{ width: '100%' }}>
                            Continue Shopping
                        </Link>
                        <Link to="/account/orders" className="btn btn-outline btn-lg" style={{ width: '100%' }}>
                            View My Orders
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default OrderSuccessPage;
