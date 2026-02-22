import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const ForgotPasswordPage: React.FC = () => {
    const [email, setEmail] = useState('');
    const [sent, setSent] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setSent(true);
        toast.success('Reset link sent!');
    };

    if (sent) {
        return (
            <div style={{ minHeight: '70vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 'var(--space-2xl)' }}>
                <div className="card" style={{ maxWidth: 440, padding: 'var(--space-3xl)', textAlign: 'center' }}>
                    <CheckCircle size={48} style={{ color: 'var(--success)', marginBottom: 'var(--space-lg)' }} />
                    <h2 style={{ fontWeight: 700, marginBottom: 'var(--space-md)' }}>Check Your Email</h2>
                    <p style={{ color: 'var(--text-dim)', marginBottom: 'var(--space-xl)' }}>We sent a password reset link to <strong>{email}</strong></p>
                    <Link to="/login" className="btn btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--space-xs)' }}><ArrowLeft size={16} /> Back to Login</Link>
                </div>
            </div>
        );
    }

    return (
        <div style={{ minHeight: '70vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 'var(--space-2xl)' }}>
            <div className="card" style={{ width: '100%', maxWidth: 440, padding: 'var(--space-3xl)' }}>
                <h1 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: 'var(--space-xs)', textAlign: 'center' }}>Forgot Password?</h1>
                <p style={{ color: 'var(--text-dim)', textAlign: 'center', marginBottom: 'var(--space-2xl)' }}>Enter your email and we'll send you a reset link</p>
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' }}>
                    <div style={{ position: 'relative' }}>
                        <Mail size={18} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-dim)' }} />
                        <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" style={{ width: '100%', paddingLeft: 40 }} required />
                    </div>
                    <button className="btn btn-primary" type="submit" style={{ width: '100%', justifyContent: 'center', padding: 'var(--space-md)' }}>Send Reset Link</button>
                </form>
                <Link to="/login" style={{ display: 'block', marginTop: 'var(--space-xl)', textAlign: 'center', color: 'var(--text-dim)', fontSize: '0.9rem' }}><ArrowLeft size={14} style={{ verticalAlign: 'middle' }} /> Back to Login</Link>
            </div>
        </div>
    );
};

export default ForgotPasswordPage;
