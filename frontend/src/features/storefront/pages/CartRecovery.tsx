import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../../../services/api';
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
                const response = await api.get(`/v1/cart/recover/${token}`);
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
        <div className="min-h-[60vh] flex items-center justify-center p-4">
            <SEO title="Recovering Your Cart" noIndex />

            <div className="bg-card w-full max-w-lg rounded-3xl border border-border shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-500">
                <div className="p-12 text-center h-full flex flex-col items-center justify-center gap-8">
                    {isLoading ? (
                        <>
                            <div className="relative">
                                <div className="absolute inset-0 bg-primary/20 blur-2xl rounded-full scale-150 animate-pulse"></div>
                                <div className="relative w-24 h-24 bg-primary/10 rounded-3xl flex items-center justify-center text-primary animate-bounce">
                                    <ShoppingCart size={48} />
                                </div>
                            </div>
                            <div className="space-y-4">
                                <h2 className="text-3xl font-extrabold text-foreground">Recovering Your Items...</h2>
                                <p className="text-text-dim max-w-sm mx-auto">
                                    Please wait while we restore your shopping cart. We're getting everything ready for you.
                                </p>
                            </div>
                            <Loader2 className="animate-spin text-primary" size={32} />
                        </>
                    ) : error ? (
                        <>
                            <div className="w-24 h-24 bg-error/10 rounded-3xl flex items-center justify-center text-error mb-4">
                                <AlertCircle size={48} />
                            </div>
                            <div className="space-y-4">
                                <h2 className="text-3xl font-extrabold text-foreground">Recovery Failed</h2>
                                <p className="text-error font-medium bg-error/5 py-3 px-6 rounded-2xl border border-error/10">
                                    {error}
                                </p>
                                <p className="text-text-dim text-sm">
                                    Recovery links are valid for a limited time. If yours has expired, you can start a new cart.
                                </p>
                            </div>
                            <div className="flex flex-col w-full gap-4 pt-4">
                                <Link
                                    to="/products"
                                    className="btn btn-primary w-full py-5 text-lg font-bold flex items-center justify-center gap-3 group"
                                >
                                    Start Fresh Shopping
                                    <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                                </Link>
                                <Link
                                    to="/"
                                    className="text-text-dim hover:text-foreground text-sm font-bold transition-colors"
                                >
                                    Back to Home
                                </Link>
                            </div>
                        </>
                    ) : (
                        <>
                            <div className="w-24 h-24 bg-success/10 rounded-3xl flex items-center justify-center text-success mb-4 scale-110 animate-pulse">
                                <ShoppingCart size={48} />
                            </div>
                            <div className="space-y-2">
                                <h2 className="text-3xl font-extrabold text-foreground">Cart Restored!</h2>
                                <p className="text-text-secondary">
                                    Welcome back. Redirecting you to your cart...
                                </p>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default CartRecovery;
