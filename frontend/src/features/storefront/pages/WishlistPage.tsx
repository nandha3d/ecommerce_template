import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { addToCart } from '../../../store/cartSlice';
import AccountLayout from '../components/AccountLayout';
import { Heart, Trash2, Share2, Package } from 'lucide-react';
import { useGlobalization } from '../../../context/GlobalizationContext';
import { wishlistService } from '../../../services/wishlistService';
import { toast } from 'react-hot-toast';

const WishlistPage: React.FC = () => {
    const { formatPrice } = useGlobalization();
    const dispatch = useDispatch();
    const queryClient = useQueryClient();

    const { data: wishlistData, isLoading } = useQuery({
        queryKey: ['wishlist'],
        queryFn: () => wishlistService.getWishlist()
    });

    const items = wishlistData?.data || [];

    const removeMutation = useMutation({
        mutationFn: (productId: number) => wishlistService.removeFromWishlist(productId),
        onMutate: async (productId) => {
            await queryClient.cancelQueries({ queryKey: ['wishlist'] });
            const previousWishlist = queryClient.getQueryData(['wishlist']);
            queryClient.setQueryData(['wishlist'], (old: any) => ({
                ...old,
                data: (old?.data || []).filter((item: any) => item.product.id !== productId)
            }));
            return { previousWishlist };
        },
        onError: (err, newTodo, context: any) => {
            queryClient.setQueryData(['wishlist'], context.previousWishlist);
            toast.error('Failed to remove from wishlist');
        },
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: ['wishlist'] });
        },
        onSuccess: () => toast.success('Removed from wishlist')
    });

    const handleShare = () => {
        navigator.clipboard.writeText(window.location.href);
        toast.success('Wishlist link copied to clipboard!');
    };

    const handleAddToCart = (product: any) => {
        dispatch(addToCart({
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.thumbnail || product.images?.[0],
            quantity: 1,
            max_quantity: product.quantity
        }));
        toast.success('Added to cart');
    };

    return (
        <AccountLayout>
            <div style={{ padding: 'var(--space-md)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-2xl)', flexWrap: 'wrap', gap: 'var(--space-md)' }}>
                    <h2 style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--text-main)', margin: 0 }}>
                        My Wishlist ({items.length})
                    </h2>
                    {items.length > 0 && (
                        <button onClick={handleShare} className="btn btn-ghost" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                            <Share2 size={18} /> Share Wishlist
                        </button>
                    )}
                </div>

                {isLoading ? (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 'var(--space-lg)' }}>
                        {Array(6).fill(0).map((_, i) => <div key={i} className="skeleton-card" style={{ height: 400 }} />)}
                    </div>
                ) : items.length === 0 ? (
                    <div className="card" style={{ textAlign: 'center', padding: 'var(--space-4xl)' }}>
                        <Heart size={64} color="var(--text-muted)" style={{ margin: '0 auto var(--space-md) auto', opacity: 0.5 }} />
                        <h4 style={{ margin: '0 0 var(--space-sm) 0', fontSize: '1.2rem', color: 'var(--text-main)' }}>Your wishlist is empty</h4>
                        <p style={{ color: 'var(--text-muted)', marginBottom: 'var(--space-xl)' }}>Save items you love to review them later.</p>
                        <Link to="/products" className="btn btn-primary">Browse Products</Link>
                    </div>
                ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 'var(--space-lg)' }}>
                        {items.map((item: any) => {
                            const p = item.product;
                            const isOos = p.stock_status === 'out_of_stock' || p.quantity === 0;

                            return (
                                <div key={item.id} className="card" style={{ padding: 0, overflow: 'hidden', position: 'relative', display: 'flex', flexDirection: 'column' }}>

                                    {/* Image with OOS overlay */}
                                    <Link to={`/products/${p.id}`} style={{ display: 'block', height: 220, background: 'var(--bg-main)', position: 'relative', overflow: 'hidden' }}>
                                        {p.thumbnail ? (
                                            <img src={p.thumbnail} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                        ) : (
                                            <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                <Package size={48} color="var(--text-muted)" />
                                            </div>
                                        )}

                                        {isOos && (
                                            <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                <span className="badge" style={{ background: 'var(--error)', color: 'white', fontWeight: 800, padding: 'var(--space-sm) var(--space-md)', fontSize: '1rem', textTransform: 'uppercase' }}>
                                                    Out of Stock
                                                </span>
                                            </div>
                                        )}
                                    </Link>

                                    {/* Remove button */}
                                    <button
                                        onClick={(e) => { e.preventDefault(); removeMutation.mutate(p.id); }}
                                        style={{ position: 'absolute', top: 'var(--space-md)', right: 'var(--space-md)', width: 36, height: 36, borderRadius: '50%', background: 'white', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', zIndex: 10, boxShadow: 'var(--shadow-sm)', transition: 'all 0.2s', color: 'var(--text-muted)' }}
                                        onMouseEnter={e => e.currentTarget.style.color = 'var(--error)'}
                                        onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}
                                    >
                                        <Trash2 size={18} />
                                    </button>

                                    {/* Body */}
                                    <div style={{ padding: 'var(--space-lg)', display: 'flex', flexDirection: 'column', flex: 1 }}>
                                        {p.brand_name && <div style={{ color: 'var(--primary)', fontSize: '0.85rem', fontWeight: 800, textTransform: 'uppercase', marginBottom: 'var(--space-xs)' }}>{p.brand_name}</div>}
                                        <Link to={`/products/${p.id}`} style={{ fontWeight: 700, color: 'var(--text-main)', fontSize: '1.1rem', marginBottom: 'var(--space-xs)', textDecoration: 'none', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', flex: 1 }}>
                                            {p.name}
                                        </Link>
                                        <div style={{ fontWeight: 800, color: 'var(--primary)', fontSize: '1.2rem', marginBottom: 'var(--space-xs)' }}>
                                            {formatPrice(p.price)}
                                        </div>
                                        <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginBottom: 'var(--space-md)' }}>
                                            Added on {new Date(item.created_at).toLocaleDateString()}
                                        </div>

                                        <button
                                            onClick={() => handleAddToCart(p)}
                                            disabled={isOos}
                                            className="btn btn-primary"
                                            style={{ width: '100%', opacity: isOos ? 0.5 : 1 }}
                                        >
                                            Add to Cart
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </AccountLayout>
    );
};

export default WishlistPage;
