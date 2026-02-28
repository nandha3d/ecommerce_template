import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Package, Star, Heart } from 'lucide-react';
import { useGlobalization } from '../../../context/GlobalizationContext';
import { useDispatch, useSelector } from 'react-redux';
import { addToCart } from '../../../store/cartSlice';
import type { RootState } from '../../../store';
import { toast } from 'react-hot-toast';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { wishlistService } from '../../../services/wishlistService';

const API_BASE = import.meta.env.VITE_API_URL?.replace('/api/v1', '') || 'http://localhost:8000';

function resolveImageUrl(url: string | undefined): string | null {
    if (!url) return null;
    if (url.startsWith('http://') || url.startsWith('https://')) return url;
    return `${API_BASE}${url.startsWith('/') ? '' : '/'}${url}`;
}

interface ProductCardProps {
    product: any;
    className?: string;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, className = '' }) => {
    const { formatPrice } = useGlobalization();
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const { token, user } = useSelector((state: RootState) => state.auth);

    const { data: wishlistData } = useQuery({
        queryKey: ['wishlist'],
        queryFn: () => wishlistService.getWishlist(),
        enabled: !!(token && user),
        staleTime: 5 * 60 * 1000,
    });

    const wishlistItems = wishlistData?.data || [];
    const isInWishlist = wishlistItems.some((item: any) => item.product?.id === product.id || item.product_id === product.id);

    const toggleWishlistMutation = useMutation({
        mutationFn: () => isInWishlist
            ? wishlistService.removeFromWishlist(product.id)
            : wishlistService.addToWishlist(product.id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['wishlist'] });
            toast.success(isInWishlist ? 'Removed from wishlist' : 'Added to wishlist');
        },
        onError: () => {
            toast.error('Failed to update wishlist');
        }
    });

    const handleWishlistClick = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (!token) {
            toast.error('Please login to use wishlist');
            navigate('/login');
            return;
        }
        toggleWishlistMutation.mutate();
    };

    const handleQuickAdd = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();

        if (product.variants?.length > 0) {
            navigate(`/products/${product.slug}`);
            return;
        }

        dispatch(addToCart({
            id: product.id,
            variant_id: null,
            name: product.name,
            price: product.sale_price ?? product.price,
            image: resolveImageUrl(product.images?.[0]?.url || product.images?.[0]),
            quantity: 1,
            attributes: null,
        }));
        toast.success(`${product.name} added to cart`);
    };

    const rating = product.average_rating || 0;
    const imageUrl = resolveImageUrl(product.images?.[0]?.url || product.images?.[0]);
    const hasSale = product.sale_price !== null && product.sale_price !== undefined && product.sale_price < product.price;

    return (
        <div className={`card product-card ${className}`} style={{ padding: 0, overflow: 'hidden', position: 'relative' }}>
            {/* Image Wrap */}
            <div className="product-image-wrap" style={{ aspectRatio: '1', backgroundColor: 'var(--bg-main)', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {imageUrl ? (
                    <img
                        src={imageUrl}
                        alt={product.name}
                        loading="lazy"
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
                    />
                ) : (
                    <Package size={48} color="var(--text-muted)" />
                )}

                {/* Badges */}
                <div style={{ position: 'absolute', top: 'var(--space-sm)', left: 'var(--space-sm)', display: 'flex', gap: 'var(--space-xs)', flexDirection: 'column' }}>
                    {hasSale && (
                        <span className="badge badge-error">Sale</span>
                    )}
                    {product.is_new && (
                        <span className="badge badge-info">New</span>
                    )}
                </div>

                {/* Wishlist Toggle */}
                <button
                    onClick={handleWishlistClick}
                    className="btn btn-ghost-alt sf-action-btn"
                    style={{
                        position: 'absolute', top: 'var(--space-sm)', right: 'var(--space-sm)',
                        background: 'var(--bg-surface)', borderRadius: '50%', width: '36px', height: '36px',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        boxShadow: 'var(--shadow-sm)'
                    }}
                    aria-label="Toggle Wishlist"
                >
                    <Heart size={18} fill={isInWishlist ? "var(--error)" : "none"} color={isInWishlist ? "var(--error)" : "var(--text-muted)"} />
                </button>

                {/* Hover Actions */}
                <div className="product-actions" style={{ position: 'absolute', bottom: 'var(--space-md)', left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: 0, transition: 'opacity 0.2s', padding: '0 var(--space-md)' }}>
                    {product.variants?.length > 0 ? (
                        <Link to={`/products/${product.slug}`} className="btn btn-primary" style={{ width: '100%' }}>
                            Select Options
                        </Link>
                    ) : (
                        <button onClick={handleQuickAdd} className="btn btn-primary" style={{ width: '100%', display: 'flex', gap: 'var(--space-sm)', alignItems: 'center', justifyContent: 'center' }}>
                            <ShoppingCart size={18} /> Quick Add
                        </button>
                    )}
                </div>
            </div>

            {/* Info */}
            <div style={{ padding: 'var(--space-md)' }}>
                {product.brand?.name && (
                    <div style={{ fontSize: '0.75rem', color: 'var(--primary)', textTransform: 'uppercase', marginBottom: 'var(--space-xs)' }}>
                        {product.brand.name}
                    </div>
                )}

                <Link to={`/products/${product.slug}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                    <h3 style={{
                        margin: '0 0 var(--space-xs) 0',
                        fontSize: '1rem',
                        fontWeight: 600,
                        color: 'var(--text-main)',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                        lineHeight: 1.4
                    }}>
                        {product.name}
                    </h3>
                </Link>

                {/* Rating */}
                <div className="star-rating" style={{ display: 'flex', alignItems: 'center', marginBottom: 'var(--space-xs)' }}>
                    {[...Array(5)].map((_, i) => (
                        <Star
                            key={i}
                            size={14}
                            fill={i < Math.round(rating) ? '#fbbf24' : 'none'}
                            color={i < Math.round(rating) ? '#fbbf24' : 'var(--text-muted)'}
                        />
                    ))}
                    {product.reviews_count > 0 && (
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginLeft: 'var(--space-xs)' }}>
                            ({product.reviews_count})
                        </span>
                    )}
                </div>

                {/* Price */}
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 'var(--space-sm)', marginTop: 'var(--space-xs)' }}>
                    <span style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--primary)' }}>
                        {formatPrice(product.sale_price ?? product.price)}
                    </span>
                    {hasSale && (
                        <span style={{ textDecoration: 'line-through', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                            {formatPrice(product.price)}
                        </span>
                    )}
                </div>
            </div>

            {/* In index.css product-card:hover .product-actions is made visible */}
            <style>{`
                .product-card:hover .product-actions {
                    opacity: 1 !important;
                }
            `}</style>
        </div>
    );
};

export default ProductCard;
