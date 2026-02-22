import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle, Package, ArrowRight, Home } from 'lucide-react';

const OrderSuccessPage: React.FC = () => {
    const [params] = useSearchParams();
    const orderNumber = params.get('order') || 'N/A';

    return (
        <div style={{ maxWidth: '600px', margin: '0 auto', padding: 'var(--space-3xl) var(--space-xl)', textAlign: 'center' }}>
            <div style={{ width: 100, height: 100, borderRadius: '50%', backgroundColor: 'var(--success-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto var(--space-xl)' }}>
                <CheckCircle size={50} style={{ color: 'var(--success)' }} />
            </div>
            <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: 'var(--space-md)' }}>Order Placed Successfully!</h1>
            <p style={{ color: 'var(--text-dim)', fontSize: '1.1rem', marginBottom: 'var(--space-xl)' }}>Thank you for your purchase. Your order has been confirmed.</p>
            <div className="card" style={{ padding: 'var(--space-xl)', textAlign: 'left', marginBottom: 'var(--space-2xl)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--space-md)' }}><span style={{ color: 'var(--text-dim)' }}>Order Number</span><span style={{ fontWeight: 700, color: 'var(--primary)' }}>#{orderNumber}</span></div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-dim)' }}>Status</span><span className="badge badge-success">Confirmed</span></div>
            </div>
            <p style={{ color: 'var(--text-dim)', marginBottom: 'var(--space-xl)' }}>A confirmation email has been sent to your registered email address.</p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 'var(--space-md)', flexWrap: 'wrap' }}>
                <Link to={`/track?order=${orderNumber}`} className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}><Package size={18} /> Track Order</Link>
                <Link to="/" className="btn btn-ghost" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}><Home size={18} /> Continue Shopping</Link>
            </div>
        </div>
    );
};

export default OrderSuccessPage;
