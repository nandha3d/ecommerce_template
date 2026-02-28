import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { storefrontService } from '../../../services/storefrontService';
import { useGlobalization } from '../../../context/GlobalizationContext';
import ProductCard from '../components/ProductCard';
import { ShieldCheck, Truck, Lock, RefreshCw, Folder, Loader2 } from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '../../../services/api';

const Home: React.FC = () => {
    const { site } = useGlobalization();
    const [newsletterEmail, setNewsletterEmail] = useState('');
    const [isSubscribing, setIsSubscribing] = useState(false);

    const { data: featuredData, isLoading: featuredLoading } = useQuery({
        queryKey: ['featured-products'],
        queryFn: storefrontService.getFeatured
    });

    const { data: bestSellersData, isLoading: bestSellersLoading } = useQuery({
        queryKey: ['best-sellers'],
        queryFn: storefrontService.getBestSellers
    });

    const { data: newArrivalsData, isLoading: newArrivalsLoading } = useQuery({
        queryKey: ['new-arrivals'],
        queryFn: storefrontService.getNewArrivals
    });

    const { data: categoriesData, isLoading: categoriesLoading } = useQuery({
        queryKey: ['storefront-categories'],
        queryFn: storefrontService.getCategories
    });

    const featured = featuredData?.data?.data || [];
    const bestSellers = bestSellersData?.data?.data || [];
    const newArrivals = newArrivalsData?.data?.data || [];
    const categories = categoriesData?.data?.data || [];

    const handleNewsletterSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newsletterEmail) return;
        setIsSubscribing(true);
        try {
            await api.post('/newsletter/subscribe', { email: newsletterEmail });
            toast.success('Successfully subscribed to newsletter!');
            setNewsletterEmail('');
        } catch (err: any) {
            toast.error(err.response?.data?.message || 'Failed to subscribe');
        } finally {
            setIsSubscribing(false);
        }
    };

    return (
        <div className="storefront-home">
            {/* HERO */}
            <section className="storefront-hero" style={{ background: 'linear-gradient(135deg, var(--secondary) 0%, hsl(var(--primary-h), 20%, 8%) 100%)', position: 'relative', overflow: 'hidden' }}>
                <div className="hero-glow" />
                <div className="hero-content" style={{ position: 'relative', zIndex: 1, padding: 'var(--space-4xl) var(--space-2xl)', textAlign: 'center', maxWidth: 800, margin: '0 auto' }}>
                    <div style={{ color: 'var(--primary)', fontWeight: 800, letterSpacing: '4px', textTransform: 'uppercase', marginBottom: 'var(--space-lg)' }}>
                        {site.tagline}
                    </div>
                    <h1 style={{ fontSize: '4.5rem', fontWeight: 900, color: 'white', lineHeight: 1.1, marginBottom: 'var(--space-xl)' }}>
                        Welcome to <span style={{ color: 'var(--primary)' }}>{site.name}</span>
                    </h1>
                    <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '1.2rem', marginBottom: 'var(--space-2xl)', lineHeight: 1.6 }}>
                        Discover our curated collection of premium products. Quality meets innovation in every item we offer.
                    </p>
                    <div>
                        <Link to="/products" className="btn btn-primary btn-lg">Shop All Products</Link>
                    </div>
                </div>
            </section>

            {/* TRUST STRIP */}
            <section className="trust-strip" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 'var(--space-xl)', padding: 'var(--space-2xl)', background: 'var(--bg-surface)', borderBottom: '1px solid var(--border)' }}>
                <div className="trust-item" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 'var(--space-sm)' }}>
                    <ShieldCheck className="trust-icon" color="var(--primary)" size={32} />
                    <span style={{ fontWeight: 700, color: 'var(--text-main)' }}>Premium Quality</span>
                </div>
                <div className="trust-item" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 'var(--space-sm)' }}>
                    <Truck className="trust-icon" color="var(--primary)" size={32} />
                    <span style={{ fontWeight: 700, color: 'var(--text-main)' }}>Fast Shipping</span>
                </div>
                <div className="trust-item" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 'var(--space-sm)' }}>
                    <Lock className="trust-icon" color="var(--primary)" size={32} />
                    <span style={{ fontWeight: 700, color: 'var(--text-main)' }}>Secure Checkout</span>
                </div>
                <div className="trust-item" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 'var(--space-sm)' }}>
                    <RefreshCw className="trust-icon" color="var(--primary)" size={32} />
                    <span style={{ fontWeight: 700, color: 'var(--text-main)' }}>Easy Returns</span>
                </div>
            </section>

            {/* CATEGORIES SECTION */}
            {(categories.length > 0 || categoriesLoading) && (
                <section style={{ padding: 'var(--space-3xl) var(--space-2xl)' }}>
                    <div className="section-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 'var(--space-2xl)' }}>
                        <div>
                            <h2 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-main)', margin: '0 0 var(--space-xs) 0' }}>Shop by Category</h2>
                            <p className="section-subtitle" style={{ color: 'var(--text-muted)', margin: 0 }}>Browse our curated collections</p>
                        </div>
                        <Link to="/products" className="section-link" style={{ color: 'var(--primary)', fontWeight: 600, textDecoration: 'none' }}>View All →</Link>
                    </div>
                    <div className="category-carousel" style={{ display: 'flex', gap: 'var(--space-lg)', overflowX: 'auto', paddingBottom: 'var(--space-md)', snapType: 'x mandatory' }}>
                        {categoriesLoading ? (
                            Array(6).fill(0).map((_, i) => <div key={i} className="skeleton-card" style={{ width: 200, height: 240, flexShrink: 0, borderRadius: 'var(--radius-lg)' }} />)
                        ) : (
                            categories.map((cat: any) => (
                                <Link
                                    key={cat.id}
                                    to={`/products?category=${cat.slug}`}
                                    className="category-card card"
                                    style={{ width: 200, flexShrink: 0, padding: 0, borderRadius: 'var(--radius-lg)', overflow: 'hidden', textDecoration: 'none', scrollSnapAlign: 'start', border: '1px solid var(--border)' }}
                                >
                                    <div style={{ height: 160, background: 'var(--bg-main)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        {cat.image ? (
                                            <img src={cat.image} className="cat-image" alt={cat.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                        ) : (
                                            <Folder className="cat-image" size={48} color="var(--text-muted)" />
                                        )}
                                    </div>
                                    <div style={{ padding: 'var(--space-md)', textAlign: 'center' }}>
                                        <div className="cat-name" style={{ fontWeight: 700, color: 'var(--text-main)', marginBottom: 'var(--space-xs)' }}>{cat.name}</div>
                                        {cat.products_count !== undefined && (
                                            <div className="cat-count" style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{cat.products_count} products</div>
                                        )}
                                    </div>
                                </Link>
                            ))
                        )}
                    </div>
                </section>
            )}

            {/* FEATURED PRODUCTS */}
            {(featured.length > 0 || featuredLoading) && (
                <section style={{ padding: 'var(--space-3xl) var(--space-2xl)', background: 'var(--bg-surface)' }}>
                    <div className="section-header" style={{ marginBottom: 'var(--space-2xl)', textAlign: 'center' }}>
                        <h2 style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--text-main)', margin: '0 0 var(--space-xs) 0' }}>Featured Products</h2>
                        <div style={{ width: 60, height: 4, background: 'var(--primary)', margin: '0 auto' }}></div>
                    </div>
                    <div className="product-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 'var(--space-2xl)' }}>
                        {featuredLoading ? (
                            Array(4).fill(0).map((_, i) => <div key={i} className="skeleton-card" style={{ height: 420 }} />)
                        ) : (
                            featured.map((p: any) => <ProductCard key={p.id} product={p} />)
                        )}
                    </div>
                </section>
            )}

            {/* BEST SELLERS */}
            {(bestSellers.length > 0 || bestSellersLoading) && (
                <section style={{ padding: 'var(--space-3xl) var(--space-2xl)' }}>
                    <div className="section-header" style={{ marginBottom: 'var(--space-2xl)' }}>
                        <h2 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>Best Sellers</h2>
                    </div>
                    <div className="product-scroll-row" style={{ display: 'flex', gap: 'var(--space-2xl)', overflowX: 'auto', paddingBottom: 'var(--space-md)', snapType: 'x mandatory' }}>
                        {bestSellersLoading ? (
                            Array(4).fill(0).map((_, i) => <div key={i} className="skeleton-card" style={{ width: 280, height: 420, flexShrink: 0 }} />)
                        ) : (
                            bestSellers.map((p: any) => (
                                <div key={p.id} style={{ width: 280, flexShrink: 0, scrollSnapAlign: 'start' }}>
                                    <ProductCard product={p} />
                                </div>
                            ))
                        )}
                    </div>
                </section>
            )}

            {/* NEW ARRIVALS */}
            {(newArrivals.length > 0 || newArrivalsLoading) && (
                <section style={{ padding: 'var(--space-3xl) var(--space-2xl)', background: 'var(--bg-surface)' }}>
                    <div className="section-header" style={{ marginBottom: 'var(--space-2xl)', textAlign: 'center' }}>
                        <h2 style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--text-main)', margin: '0 0 var(--space-xs) 0' }}>New Arrivals</h2>
                        <div style={{ width: 60, height: 4, background: 'var(--primary)', margin: '0 auto' }}></div>
                    </div>
                    <div className="product-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 'var(--space-2xl)' }}>
                        {newArrivalsLoading ? (
                            Array(4).fill(0).map((_, i) => <div key={i} className="skeleton-card" style={{ height: 420 }} />)
                        ) : (
                            newArrivals.map((p: any) => <ProductCard key={p.id} product={p} />)
                        )}
                    </div>
                </section>
            )}

            {/* NEWSLETTER */}
            <section className="newsletter-cta" style={{ margin: 'var(--space-4xl) var(--space-2xl)', background: 'var(--bg-surface)', padding: 'var(--space-4xl)', borderRadius: 'var(--radius-2xl)', textAlign: 'center', border: '1px solid var(--border)' }}>
                <h2 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-main)', margin: '0 0 var(--space-md) 0' }}>Stay in the Loop</h2>
                <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', marginBottom: 'var(--space-2xl)', maxWidth: 600, margin: '0 auto var(--space-2xl) auto' }}>
                    Subscribe to get special offers, free giveaways, and once-in-a-lifetime deals.
                </p>
                <form onSubmit={handleNewsletterSubmit} className="nl-input-group" style={{ display: 'flex', gap: 'var(--space-sm)', maxWidth: 500, margin: '0 auto' }}>
                    <input
                        type="email"
                        value={newsletterEmail}
                        onChange={e => setNewsletterEmail(e.target.value)}
                        placeholder="Enter your email"
                        required
                        className="input"
                        style={{ flex: 1, padding: 'var(--space-lg)', borderRadius: 'var(--radius-full)' }}
                    />
                    <button
                        type="submit"
                        disabled={isSubscribing}
                        className="btn btn-primary"
                        style={{ padding: '0 var(--space-2xl)', borderRadius: 'var(--radius-full)' }}
                    >
                        {isSubscribing ? <Loader2 size={20} className="animate-spin" /> : 'Subscribe'}
                    </button>
                </form>
            </section>
        </div>
    );
};

export default Home;
