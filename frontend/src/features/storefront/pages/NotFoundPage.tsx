import React from 'react';
import { Link } from 'react-router-dom';
import { Home, ArrowLeft, SearchX } from 'lucide-react';

const NotFoundPage: React.FC = () => (
    <div style={{ minHeight: '70vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 'var(--space-2xl)', textAlign: 'center' }}>
        <div>
            <SearchX size={80} style={{ color: 'var(--text-dim)', marginBottom: 'var(--space-xl)' }} />
            <h1 style={{ fontSize: '6rem', fontWeight: 900, color: 'var(--primary)', lineHeight: 1, marginBottom: 'var(--space-md)' }}>404</h1>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: 'var(--space-md)' }}>Page Not Found</h2>
            <p style={{ color: 'var(--text-dim)', marginBottom: 'var(--space-2xl)', maxWidth: 400, margin: '0 auto var(--space-2xl)' }}>The page you're looking for doesn't exist or has been moved.</p>
            <div style={{ display: 'flex', gap: 'var(--space-md)', justifyContent: 'center' }}>
                <Link to="/" className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-xs)' }}><Home size={18} /> Home</Link>
                <Link to="/products" className="btn btn-ghost" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-xs)' }}><ArrowLeft size={18} /> Browse Products</Link>
            </div>
        </div>
    </div>
);

export default NotFoundPage;
