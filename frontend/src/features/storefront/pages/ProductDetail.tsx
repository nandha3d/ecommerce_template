import React, { useState, useMemo, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { storefrontService } from '../../../services/storefrontService';
import { wishlistService } from '../../../services/wishlistService';
import { useGlobalization } from '../../../context/GlobalizationContext';
import { useDispatch, useSelector } from 'react-redux';
import { addToCart } from '../../../store/cartSlice';
import type { RootState } from '../../../store';
import { Package, Star, ShieldCheck, Truck, RefreshCw, Heart, Minus, Plus, ChevronRight } from 'lucide-react';
import { toast } from 'react-hot-toast';
import ProductCard from '../components/ProductCard';
import ReviewsTab from '../components/ReviewsTab';

const API_BASE = import.meta.env.VITE_API_URL?.replace('/api/v1', '') || 'http://localhost:8000';

function resolveImageUrl(url: string | undefined): string | null {
    if (!url) return null;
    if (url.startsWith('http')) return url;
    return `${API_BASE}${url.startsWith('/') ? '' : '/'}${url}`;
}

const ProductDetail: React.FC = () => {
    const { slug } = useParams<{ slug: string }>();
    const { formatPrice } = useGlobalization();
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const { token, user } = useSelector((state: RootState) => state.auth);

    // active states
    const [selectedImageIndex, setSelectedImageIndex] = useState(0);
    const [selectedAttributes, setSelectedAttributes] = useState<Record<string, string>>({});
    const [quantity, setQuantity] = useState(1);
    const [activeTab, setActiveTab] = useState<'description' | 'specifications' | 'reviews'>('description');

    // reset selected image and attributes on slug change
    useEffect(() => {
        setSelectedImageIndex(0);
        setSelectedAttributes({});
        setQuantity(1);
        setActiveTab('description');
        window.scrollTo(0, 0);
    }, [slug]);

    // Product fetches
    const { data: productData, isLoading: isProductLoading, isError } = useQuery({
        queryKey: ['shop-product', slug],
        queryFn: () => storefrontService.getProductBySlug(slug!),
        enabled: !!slug
    });

    const product = productData?.data?.data;

    const { data: relatedData } = useQuery({
        queryKey: ['related', product?.id],
        queryFn: () => storefrontService.getRelatedProducts(product?.id as number),
        enabled: !!product?.id
    });
    const relatedProducts = relatedData?.data?.data || [];

    // Wishlist fetching
    const { data: wishlistData } = useQuery({
        queryKey: ['wishlist'],
        queryFn: () => wishlistService.getWishlist(),
        enabled: !!(token && user),
        staleTime: 5 * 60 * 1000,
    });

    const wishlistItems = wishlistData?.data || [];
    const isInWishlist = product && wishlistItems.some((item: any) => item.product?.id === product.id || item.product_id === product.id);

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

    // Variants and Attributes Logic
    const variantAttributes = useMemo(() => {
        if (!product?.variants || !Array.isArray(product.variants)) return null;
        const keys = new Set<string>();
        product.variants.forEach((v: any) => {
            if (v.attributes) {
                Object.keys(v.attributes).forEach(k => keys.add(k));
            }
        });

        const attrs: Record<string, Set<string>> = {};
        keys.forEach(k => attrs[k] = new Set());

        product.variants.forEach((v: any) => {
            if (v.attributes) {
                Object.entries(v.attributes).forEach(([k, val]) => {
                    attrs[k].add(String(val));
                });
            }
        });

        const result: Record<string, string[]> = {};
        Object.keys(attrs).forEach(k => result[k] = Array.from(attrs[k]));
        return result;
    }, [product?.variants]);

    const selectedVariant = useMemo(() => {
        if (!product?.variants) return null;
        if (Object.keys(selectedAttributes).length === 0) return null;

        return product.variants.find((v: any) => {
            if (!v.attributes) return false;
            return Object.entries(selectedAttributes).every(([k, val]) => {
                return String(v.attributes[k]) === String(val);
            });
        });
    }, [product?.variants, selectedAttributes]);

    useEffect(() => {
        // Defaults attributes to first available combination
        if (product?.variants && product.variants.length > 0 && Object.keys(selectedAttributes).length === 0) {
            setSelectedAttributes(product.variants[0].attributes || {});
        }
    }, [product?.variants, selectedAttributes]);

    if (isProductLoading) {
        return (
            <div style={{ maxWidth: 1440, margin: '0 auto', padding: 'var(--space-3xl) var(--space-2xl)', display: 'grid', gridTemplateColumns: '55% 45%', gap: 'var(--space-2xl)' }}>
                <div className="skeleton-card" style={{ height: 600 }} />
                <div className="skeleton-card" style={{ height: 600 }} />
            </div>
        );
    }

    if (isError || !product) {
        return (
            <div className="flex-center" style={{ minHeight: '50vh', flexDirection: 'column', gap: 'var(--space-md)' }}>
                <Package size={64} color="var(--text-muted)" />
                <h2 style={{ color: 'var(--text-main)' }}>Product not found</h2>
                <Link to="/products" className="btn btn-primary">Browse Products</Link>
            </div>
        );
    }

    const currentPrice = selectedVariant ? (selectedVariant.sale_price ?? selectedVariant.price) : (product.sale_price ?? product.price);
    const originalPrice = selectedVariant ? selectedVariant.price : product.price;
    const hasSale = currentPrice < originalPrice;

    // Fallback logic for save text/percent if there's a discount
    const savePercent = hasSale ? Math.round(((originalPrice - currentPrice) / originalPrice) * 100) : 0;
    const stockQuantity = selectedVariant ? selectedVariant.stock_quantity : product.stock_quantity;
    const isOutOfStock = stockQuantity === 0 || !product.is_active;

    const handleAddToCart = () => {
        if (!product.is_active) {
            return toast.error("Product is currently inactive");
        }
        if (product.variants?.length > 0 && !selectedVariant) {
            return toast.error("Please select all options");
        }
        if (stockQuantity === 0) {
            return toast.error("Selected item is out of stock");
        }

        const finalImage = selectedVariant?.images?.[0] || product.images?.[0];

        dispatch(addToCart({
            id: product.id,
            variant_id: selectedVariant?.id || null,
            name: product.name,
            price: currentPrice,
            image: resolveImageUrl(finalImage?.url || finalImage),
            quantity,
            attributes: selectedAttributes,
        }));
        toast.success(`${quantity} × ${product.name} added to cart`);
    };

    const handleWishlistClick = () => {
        if (!token) {
            toast.error('Please login to use wishlist');
            navigate(`/login?redirect=/products/${product.slug}`);
            return;
        }
        toggleWishlistMutation.mutate();
    };

    const images = (product.images || []).map((img: any) => resolveImageUrl(img.url || img)).filter(Boolean);
    const mainImageUrl = images[selectedImageIndex] || null;

    return (
        <div style={{ padding: 'var(--space-2xl) var(--space-2xl)', maxWidth: '1440px', margin: '0 auto' }}>

            {/* Breadcrumb */}
            <div className="breadcrumbs" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-xs)', marginBottom: 'var(--space-2xl)', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                <Link to="/" style={{ color: 'inherit', textDecoration: 'none' }}>Home</Link>
                <ChevronRight size={14} />
                {product.categories?.[0] && (
                    <>
                        <Link to={`/products?category=${product.categories[0].slug}`} style={{ color: 'inherit', textDecoration: 'none' }}>{product.categories[0].name}</Link>
                        <ChevronRight size={14} />
                    </>
                )}
                <span style={{ color: 'var(--text-main)', fontWeight: 600 }}>{product.name}</span>
            </div>

            {/* Top Layout */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 'var(--space-2xl)', marginBottom: 'var(--space-4xl)' }} className="product-detail-layout">
                <style>{`
                    @media (min-width: 1024px) {
                        .product-detail-layout {
                            grid-template-columns: 55% minmax(0, 1fr) !important;
                        }
                    }
                `}</style>

                {/* LEFT - Images */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
                    <div style={{
                        borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)', background: 'var(--bg-surface)',
                        aspectRatio: '1', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden'
                    }}>
                        {mainImageUrl ? (
                            <img src={mainImageUrl} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                        ) : (
                            <Package size={120} color="var(--text-muted)" opacity={0.3} />
                        )}
                    </div>
                    {images.length > 1 && (
                        <div style={{ display: 'flex', gap: 'var(--space-sm)', overflowX: 'auto', paddingBottom: 'var(--space-xs)' }}>
                            {images.map((img: string, i: number) => (
                                <button
                                    key={i}
                                    onClick={() => setSelectedImageIndex(i)}
                                    style={{
                                        width: 72, height: 72, flexShrink: 0, padding: 0,
                                        borderRadius: 'var(--radius-sm)', border: i === selectedImageIndex ? '2px solid var(--primary)' : '2px solid transparent',
                                        boxShadow: i === selectedImageIndex ? '0 0 0 2px var(--primary-glow)' : 'none',
                                        background: 'var(--bg-surface)', cursor: 'pointer', overflow: 'hidden'
                                    }}
                                >
                                    <img src={img} alt={`${product.name} thumbnail ${i}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* RIGHT - Info */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' }}>
                    {/* Header Block */}
                    <div>
                        {product.brand?.name && (
                            <div style={{ color: 'var(--primary)', fontSize: '0.85rem', fontWeight: 700, textTransform: 'uppercase', marginBottom: 'var(--space-sm)', letterSpacing: '1px' }}>
                                {product.brand.name}
                            </div>
                        )}
                        <h1 style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--text-main)', margin: '0 0 var(--space-sm) 0', lineHeight: 1.2 }}>
                            {product.name}
                        </h1>

                        {product.average_rating > 0 && product.reviews_count > 0 && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                                <div className="star-rating" style={{ display: 'flex', gap: '2px' }}>
                                    {[...Array(5)].map((_, i) => (
                                        <Star key={i} size={16} fill={i < Math.round(product.average_rating) ? '#fbbf24' : 'none'} color={i < Math.round(product.average_rating) ? '#fbbf24' : 'var(--text-muted)'} />
                                    ))}
                                </div>
                                <a href="#reviews" style={{ color: 'var(--text-muted)', fontSize: '0.9rem', textDecoration: 'underline' }}>
                                    ({product.reviews_count} reviews)
                                </a>
                            </div>
                        )}
                    </div>

                    {/* Price Block */}
                    <div style={{ display: 'flex', alignItems: 'end', gap: 'var(--space-md)' }}>
                        {hasSale ? (
                            <>
                                <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--primary)', lineHeight: 1 }}>{formatPrice(currentPrice)}</div>
                                <div style={{ textDecoration: 'line-through', color: 'var(--text-muted)', fontSize: '1.2rem', marginBottom: '4px' }}>{formatPrice(originalPrice)}</div>
                                <div className="badge badge-success" style={{ marginBottom: '8px' }}>Save {savePercent}%</div>
                            </>
                        ) : (
                            <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-main)', lineHeight: 1 }}>{formatPrice(currentPrice)}</div>
                        )}
                    </div>

                    {/* Variant Selectors */}
                    {variantAttributes && Object.keys(variantAttributes).length > 0 && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)', padding: 'var(--space-lg) 0' }}>
                            {Object.entries(variantAttributes).map(([attrKey, attrValues]) => (
                                <div key={attrKey}>
                                    <div style={{ fontWeight: 600, color: 'var(--text-main)', marginBottom: 'var(--space-sm)', textTransform: 'capitalize' }}>
                                        {attrKey}: <span style={{ color: 'var(--primary)', fontWeight: 700 }}>{selectedAttributes[attrKey] || 'Select'}</span>
                                    </div>
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-sm)' }}>
                                        {attrValues.map(val => {
                                            const isSelected = selectedAttributes[attrKey] === String(val);
                                            // Check if this particular value would lead to a valid variant given other selected attrs
                                            // Simple check: we don't disable for now unless we do complex comb matching, 
                                            // but product variations should ideally exist for displayed pills.

                                            return (
                                                <button
                                                    key={val}
                                                    onClick={() => setSelectedAttributes(prev => ({ ...prev, [attrKey]: String(val) }))}
                                                    style={{
                                                        padding: 'var(--space-sm) var(--space-xl)',
                                                        borderRadius: 'var(--radius-full)',
                                                        background: isSelected ? 'var(--primary)' : 'var(--bg-surface)',
                                                        color: isSelected ? 'var(--text-on-primary)' : 'var(--text-main)',
                                                        border: isSelected ? '1px solid var(--primary)' : '1px solid var(--border-strong)',
                                                        fontWeight: 600,
                                                        cursor: 'pointer',
                                                        transition: 'all 0.2s'
                                                    }}
                                                >
                                                    {val}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Action Block */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
                            {/* Stock Badge */}
                            {stockQuantity > 5 ? (
                                <span className="badge badge-success">In Stock</span>
                            ) : stockQuantity > 0 ? (
                                <span className="badge badge-warning">Only {stockQuantity} left</span>
                            ) : (
                                <span className="badge badge-error">Out of Stock</span>
                            )}
                        </div>

                        <div style={{ display: 'flex', gap: 'var(--space-md)', flexWrap: 'wrap' }}>
                            {/* Quantity */}
                            <div style={{ display: 'flex', alignItems: 'center', border: '1px solid var(--border-strong)', borderRadius: 'var(--radius-md)' }}>
                                <button
                                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                    disabled={quantity <= 1 || isOutOfStock}
                                    style={{ padding: 'var(--space-md)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-main)' }}
                                ><Minus size={18} /></button>
                                <div style={{ width: '40px', textAlign: 'center', fontWeight: 600 }}>{quantity}</div>
                                <button
                                    onClick={() => setQuantity(Math.min(stockQuantity, quantity + 1))}
                                    disabled={quantity >= stockQuantity || isOutOfStock}
                                    style={{ padding: 'var(--space-md)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-main)' }}
                                ><Plus size={18} /></button>
                            </div>

                            {/* Add to Cart */}
                            <button
                                onClick={handleAddToCart}
                                disabled={isOutOfStock}
                                className="btn btn-primary"
                                style={{ flex: 1, height: 'auto', padding: '0 var(--space-2xl)', fontSize: '1.1rem', fontWeight: 700, opacity: isOutOfStock ? 0.5 : 1 }}
                            >
                                {isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
                            </button>

                            {/* Wishlist */}
                            <button
                                onClick={handleWishlistClick}
                                className="btn btn-ghost"
                                style={{ padding: '0 var(--space-md)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)' }}
                                aria-label="Add to Wishlist"
                            >
                                <Heart size={24} fill={isInWishlist ? 'var(--error)' : 'none'} color={isInWishlist ? 'var(--error)' : 'var(--text-main)'} />
                            </button>
                        </div>
                    </div>

                    {/* Trust Block */}
                    <div style={{ display: 'flex', gap: 'var(--space-lg)', borderTop: '1px solid var(--border)', paddingTop: 'var(--space-lg)', marginTop: 'auto' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', color: 'var(--text-secondary)' }}>
                            <ShieldCheck size={20} color="var(--primary)" />
                            <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Secure Payment</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', color: 'var(--text-secondary)' }}>
                            <Truck size={20} color="var(--primary)" />
                            <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Fast Delivery</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', color: 'var(--text-secondary)' }}>
                            <RefreshCw size={20} color="var(--primary)" />
                            <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Easy Returns</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* TABS */}
            <div id="reviews" style={{ marginBottom: 'var(--space-4xl)' }}>
                <div style={{ display: 'flex', borderBottom: '1px solid var(--border)', gap: 'var(--space-lg)', overflowX: 'auto' }}>
                    <button
                        className={`tab-btn ${activeTab === 'description' ? 'active' : ''}`}
                        onClick={() => setActiveTab('description')}
                        style={{ padding: 'var(--space-md) 0', border: 'none', background: 'none', fontWeight: 700, cursor: 'pointer', color: activeTab === 'description' ? 'var(--primary)' : 'var(--text-muted)', borderBottom: activeTab === 'description' ? '2px solid var(--primary)' : '2px solid transparent', fontSize: '1.1rem' }}
                    >Description</button>
                    {(product.attributes && Object.keys(product.attributes).length > 0) && (
                        <button
                            className={`tab-btn ${activeTab === 'specifications' ? 'active' : ''}`}
                            onClick={() => setActiveTab('specifications')}
                            style={{ padding: 'var(--space-md) 0', border: 'none', background: 'none', fontWeight: 700, cursor: 'pointer', color: activeTab === 'specifications' ? 'var(--primary)' : 'var(--text-muted)', borderBottom: activeTab === 'specifications' ? '2px solid var(--primary)' : '2px solid transparent', fontSize: '1.1rem' }}
                        >Specifications</button>
                    )}
                    <button
                        className={`tab-btn ${activeTab === 'reviews' ? 'active' : ''}`}
                        onClick={() => setActiveTab('reviews')}
                        style={{ padding: 'var(--space-md) 0', border: 'none', background: 'none', fontWeight: 700, cursor: 'pointer', color: activeTab === 'reviews' ? 'var(--primary)' : 'var(--text-muted)', borderBottom: activeTab === 'reviews' ? '2px solid var(--primary)' : '2px solid transparent', fontSize: '1.1rem' }}
                    >Reviews ({product.reviews_count || 0})</button>
                </div>

                <div style={{ padding: 'var(--space-2xl) 0' }}>
                    {activeTab === 'description' && (
                        <div
                            style={{ color: 'var(--text-secondary)', lineHeight: 1.8, fontSize: '1.05rem', maxWidth: 800 }}
                            dangerouslySetInnerHTML={{ __html: product.description || 'No description provided.' }}
                        />
                    )}

                    {activeTab === 'specifications' && (
                        <div style={{ maxWidth: 800 }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid var(--border)' }}>
                                <tbody>
                                    {Object.entries(product.attributes || {}).map(([key, value], index) => (
                                        <tr key={key} style={{ background: index % 2 === 0 ? 'hsla(var(--primary-h), var(--primary-s), var(--primary-l), 0.03)' : 'transparent' }}>
                                            <td style={{ padding: 'var(--space-md)', fontWeight: 600, color: 'var(--text-main)', borderBottom: '1px solid var(--border)', width: '30%', textTransform: 'capitalize' }}>{key}</td>
                                            <td style={{ padding: 'var(--space-md)', color: 'var(--text-secondary)', borderBottom: '1px solid var(--border)' }}>{String(value)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {activeTab === 'reviews' && (
                        <ReviewsTab productId={product.id} averageRating={product.average_rating || 0} reviewsCount={product.reviews_count || 0} />
                    )}
                </div>
            </div>

            {/* RELATED PRODUCTS */}
            {relatedProducts.length > 0 && (
                <div>
                    <h2 style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: 'var(--space-2xl)', borderBottom: '1px solid var(--border)', paddingBottom: 'var(--space-md)' }}>You may also like</h2>
                    <div className="product-scroll-row" style={{ display: 'flex', gap: 'var(--space-2xl)', overflowX: 'auto', paddingBottom: 'var(--space-md)', snapType: 'x mandatory' }}>
                        {relatedProducts.map((p: any) => (
                            <div key={p.id} style={{ width: 280, flexShrink: 0, scrollSnapAlign: 'start' }}>
                                <ProductCard product={p} />
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default ProductDetail;
