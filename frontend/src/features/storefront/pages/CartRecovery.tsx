import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import cartService from '../../../services/cartService';
import { useAppDispatch } from '../../../store/hooks';
import { fetchCart } from '../../../store/cartSlice';
import SEO from '../../../components/seo/SEO';
import { Loader2, ShoppingCart, AlertCircle, ArrowRight } from 'lucide-react';
import { toast } from 'react-hot-toast';

const CartRecovery: React.FC = () => {
    const { token } = useParams<{ token: string }>();
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const recoverCart = async () => {
            if (!token) return;

            try {
                const response = await cartService.recoverCart(token);
                const { success, data } = response.data;

                if (success && data.session_id) {
                    // Update the cart session in localStorage
                    localStorage.setItem('cart_session_id', data.session_id);

                    // Refresh the cart in Redux
                    await dispatch(fetchCart());

                    toast.success('Your cart has been recovered!', { icon: '🛒' });

                    // Small delay to allow user to see the success state
                    setTimeout(() => {
                        navigate('/cart');
                    }, 1500);
                } else {
                    setError('Invalid or expired recovery link.');
                    setIsLoading(false);
                }
            } catch (err: any) {
                console.error('Cart recovery error:', err);
                setError(err.response?.data?.message || 'Failed to recover cart. The link may be expired.');
                setIsLoading(false);
            }
        };

        recoverCart();
    }, [token, navigate, dispatch]);

    return (
        <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 'var(--space-md)' }}>
            <SEO title="Recovering Your Cart" noIndex />

            <div className="card" style={{ width: '100%', maxWidth: '500px', borderRadius: '1.5rem', overflow: 'hidden', padding: 0, boxShadow: 'var(--shadow-xl)' }}>
                <div style={{ padding: 'var(--space-3xl)', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 'var(--space-2xl)' }}>
                    {isLoading ? (
                        <>
                            <div style={{ position: 'relative' }}>
                                <div style={{ position: 'absolute', inset: 0, background: 'var(--primary-glow)', filter: 'blur(24px)', borderRadius: '50%', transform: 'scale(1.5)', opacity: 0.5 }}></div>
                                <div style={{ position: 'relative', width: 96, height: 96, background: 'var(--primary-light)', borderRadius: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)', animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite' }}>
                                    <ShoppingCart size={48} />
                                </div>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
                                <h2 style={{ fontSize: '1.875rem', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>Recovering Your Items...</h2>
                                <p style={{ color: 'var(--text-muted)', maxWidth: '300px', margin: '0 auto', lineHeight: 1.6 }}>
                                    Please wait while we restore your shopping cart. We're getting everything ready for you.
                                </p>
                            </div>
                            <Loader2 style={{ color: 'var(--primary)', animation: 'spin 1s linear infinite' }} size={32} />
                        </>
                    ) : error ? (
                        <>
                            <div style={{ width: 96, height: 96, background: 'var(--error-light)', borderRadius: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--error)', marginBottom: 'var(--space-md)' }}>
                                <AlertCircle size={48} />
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)', width: '100%' }}>
                                <h2 style={{ fontSize: '1.875rem', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>Recovery Failed</h2>
                                <p style={{ color: 'var(--error)', fontWeight: 600, background: 'var(--error-light)', padding: 'var(--space-md) var(--space-xl)', borderRadius: '1rem', border: '1px solid rgba(239, 68, 68, 0.2)', margin: 0 }}>
                                    {error}
                                </p>
                                <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', margin: 0 }}>
                                    Recovery links are valid for a limited time. If yours has expired, you can start a new cart.
                                </p>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', width: '100%', gap: 'var(--space-md)', paddingTop: 'var(--space-md)' }}>
                                <Link
                                    to="/products"
                                    className="btn btn-primary"
                                    style={{ width: '100%', padding: 'var(--space-lg)', fontSize: '1.125rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 'var(--space-sm)' }}
                                >
                                    Start Fresh Shopping
                                    <ArrowRight size={20} />
                                </Link>
                                <Link
                                    to="/"
                                    style={{ color: 'var(--text-muted)', fontSize: '0.875rem', fontWeight: 700, textDecoration: 'none' }}
                                >
                                    Back to Home
                                </Link>
                            </div>
                        </>
                    ) : (
                        <>
                            <div style={{ width: 96, height: 96, background: 'var(--success-light)', borderRadius: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--success)', marginBottom: 'var(--space-md)' }}>
                                <ShoppingCart size={48} />
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
                                <h2 style={{ fontSize: '1.875rem', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>Cart Restored!</h2>
                                <p style={{ color: 'var(--text-secondary)', margin: 0 }}>
                                    Welcome back. Redirecting you to your cart...
                                </p>
                            </div>
                        </>
                    )}
                </div>
            </div>

            <style>{`
                @keyframes pulse {
                    0%, 100% { transform: scale(1); }
                    50% { transform: scale(1.05); }
                }
                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
            `}</style>
        </div>
    );
};

export default CartRecovery;

