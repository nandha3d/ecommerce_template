import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import {
    Search,
    User,
    ShoppingCart,
    Menu,
    X,
    Heart,
    Package,
    Settings,
    LogOut,
    MapPin,
    Loader2
} from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import { type RootState } from '../../store';
import { toggleCart } from '../../store/cartSlice';
import { logout } from '../../store/authSlice';
import { useGlobalization } from '../../context/GlobalizationContext';
import { useTheme } from '../../hooks/useTheme';
import { useQuery } from '@tanstack/react-query';
import { storefrontService } from '../../services/storefrontService';
import CartDrawer from './components/CartDrawer';
import type { Category, StorefrontProduct } from '../../types/storefront';
import { toast } from 'react-hot-toast';
import api from '../../services/api';

const StorefrontLayout: React.FC = () => {
    const { site, formatPrice } = useGlobalization();
    useTheme(); // Apply admin theme colors as CSS variables

    const [isScrolled, setIsScrolled] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [newsletterEmail, setNewsletterEmail] = useState('');
    const [isSubscribing, setIsSubscribing] = useState(false);

    const location = useLocation();
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { items } = useSelector((state: RootState) => state.cart);
    const { user, token } = useSelector((state: RootState) => state.auth);
    const isAuthenticated = !!(token && user);

    const searchInputRef = useRef<HTMLInputElement>(null);
    const userMenuRef = useRef<HTMLDivElement>(null);

    // Fetch categories for navigation
    const { data: categoriesData, isLoading: categoriesLoading } = useQuery({
        queryKey: ['storefront-categories'],
        queryFn: () => storefrontService.getCategories(),
        staleTime: 5 * 60 * 1000,
    });
    const categories: Category[] = categoriesData?.data?.data || [];

    // Search results
    const { data: searchData, isFetching: isSearching } = useQuery({
        queryKey: ['search', searchQuery],
        queryFn: () => storefrontService.search(searchQuery),
        enabled: searchQuery.length >= 2,
        staleTime: 30 * 1000,
    });
    const searchResults: StorefrontProduct[] = searchData?.data?.data || [];

    // Scroll handler
    useEffect(() => {
        const handleScroll = () => setIsScrolled(window.scrollY > 20);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // Close menus on route change
    useEffect(() => {
        setIsMobileMenuOpen(false);
        setIsSearchOpen(false);
        setIsUserMenuOpen(false);
        setSearchQuery('');
    }, [location]);

    // Focus search input when modal opens
    useEffect(() => {
        if (isSearchOpen && searchInputRef.current) {
            searchInputRef.current.focus();
        }
    }, [isSearchOpen]);

    // Close user menu on outside click
    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
                setIsUserMenuOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Keyboard: Escape closes search
    useEffect(() => {
        const handleKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                setIsSearchOpen(false);
                setIsMobileMenuOpen(false);
            }
        };
        document.addEventListener('keydown', handleKey);
        return () => document.removeEventListener('keydown', handleKey);
    }, []);

    const handleLogout = useCallback(() => {
        dispatch(logout() as any);
        setIsUserMenuOpen(false);
        navigate('/');
    }, [dispatch, navigate]);

    const handleSearchSelect = useCallback((slug: string) => {
        setIsSearchOpen(false);
        setSearchQuery('');
        navigate(`/products/${slug}`);
    }, [navigate]);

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

    const cartCount = items.length;
    const API_BASE = import.meta.env.VITE_API_URL?.replace('/api/v1', '') || 'http://localhost:8000';
    const resolveImage = (url?: string) => {
        if (!url) return null;
        if (url.startsWith('http')) return url;
        return `${API_BASE}${url.startsWith('/') ? '' : '/'}${url}`;
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
            {/* Announcement Bar */}
            {site.tagline && (
                <div className="announcement-bar">{site.tagline}</div>
            )}

            {/* Header */}
            <header className={`sf-header ${isScrolled ? 'scrolled' : ''}`}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2xl)' }}>
                    <Link to="/" className="sf-logo">
                        {site.logo ? (
                            <img src={site.logo} alt={site.name} />
                        ) : (
                            <span>{site.name}</span>
                        )}
                    </Link>

                    {/* Desktop Nav (hidden on mobile via CSS usually, or inline display none if needed) */}
                    <nav className="sf-nav" style={{ display: 'flex', gap: 'var(--space-md)' }}>
                        <Link to="/products" className="sf-nav-link">Products</Link>
                        {categoriesLoading ? (
                            Array(3).fill(0).map((_, i) => (
                                <div key={`nav-skel-${i}`} className="skeleton-line" style={{ width: 60, height: 20 }} />
                            ))
                        ) : (
                            categories.map((cat) => (
                                <Link key={cat.id} to={`/products?category=${cat.slug}`} className="sf-nav-link">
                                    {cat.name}
                                </Link>
                            ))
                        )}
                        <Link to="/about" className="sf-nav-link">About</Link>
                        <Link to="/faq" className="sf-nav-link">FAQ</Link>
                        <Link to="/contact" className="sf-nav-link">Contact</Link>
                    </nav>
                </div>

                {/* Actions */}
                <div className="sf-actions">
                    <button className="sf-action-btn" onClick={() => setIsSearchOpen(true)} aria-label="Search">
                        <Search size={22} />
                    </button>

                    <Link to="/account/wishlist" className="sf-action-btn" aria-label="Wishlist">
                        <Heart size={22} />
                    </Link>

                    {/* Cart */}
                    <button className="sf-action-btn" onClick={() => dispatch(toggleCart())} aria-label="Cart">
                        <ShoppingCart size={22} />
                        {cartCount > 0 && (
                            <span className="sf-cart-badge flex-center">{cartCount}</span>
                        )}
                    </button>

                    {/* Authentication / User Area */}
                    {isAuthenticated ? (
                        <div ref={userMenuRef} style={{ position: 'relative' }}>
                            <button
                                className="flex-center"
                                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                                style={{
                                    background: 'var(--primary)',
                                    color: 'var(--text-on-primary)',
                                    borderRadius: 'var(--radius-full)',
                                    width: 'var(--space-xl)',
                                    height: 'var(--space-xl)',
                                    fontWeight: 700,
                                    border: 'none',
                                    cursor: 'pointer'
                                }}
                                aria-label="Account"
                            >
                                {user?.name?.[0]?.toUpperCase()}
                            </button>

                            {isUserMenuOpen && (
                                <div className="user-dropdown" style={{ right: 0, zIndex: 'var(--z-dropdown)' }}>
                                    <div style={{ padding: 'var(--space-md) var(--space-lg)', borderBottom: '1px solid var(--border)' }}>
                                        <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{user.name}</div>
                                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{user.email}</div>
                                    </div>
                                    <Link to="/account" onClick={() => setIsUserMenuOpen(false)} style={{ color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                                        <User size={16} /> My Account
                                    </Link>
                                    <Link to="/account/orders" onClick={() => setIsUserMenuOpen(false)} style={{ color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                                        <Package size={16} /> My Orders
                                    </Link>
                                    <Link to="/account/wishlist" onClick={() => setIsUserMenuOpen(false)} style={{ color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                                        <Heart size={16} /> Wishlist
                                    </Link>
                                    <Link to="/account/addresses" onClick={() => setIsUserMenuOpen(false)} style={{ color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                                        <MapPin size={16} /> Addresses
                                    </Link>
                                    <Link to="/account/settings" onClick={() => setIsUserMenuOpen(false)} style={{ color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                                        <Settings size={16} /> Settings
                                    </Link>
                                    <button onClick={handleLogout} style={{ borderTop: '1px solid var(--border)', color: 'var(--error)', display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', width: '100%', padding: 'var(--space-md) var(--space-lg)', background: 'none', cursor: 'pointer', textAlign: 'left' }}>
                                        <LogOut size={16} /> Logout
                                    </button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
                            <Link to="/login" className="btn btn-ghost btn-sm">Login</Link>
                            <Link to="/register" className="btn btn-ghost btn-sm">Register</Link>
                        </div>
                    )}

                    {/* Mobile Menu Toggle */}
                    <button
                        className="sf-action-btn mobile-menu-btn"
                        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                        aria-label="Menu"
                        style={{ display: 'none' }}
                    >
                        <Menu size={24} />
                    </button>
                </div>
            </header>

            {/* Search Modal */}
            {isSearchOpen && (
                <div className="search-overlay" onClick={(e) => { if (e.target === e.currentTarget) setIsSearchOpen(false); }}>
                    <div className="search-modal">
                        <div className="search-input-wrap" style={{ display: 'flex', alignItems: 'center', padding: 'var(--space-md)', gap: 'var(--space-sm)', borderBottom: '1px solid var(--border)' }}>
                            <Search size={22} color="var(--text-muted)" />
                            <input
                                ref={searchInputRef}
                                type="text"
                                className="input"
                                placeholder="Search products..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                style={{ flex: 1, border: 'none', boxShadow: 'none', background: 'transparent' }}
                            />
                            {isSearching && <Loader2 size={20} className="animate-spin" color="var(--primary)" />}
                            <button className="sf-action-btn" onClick={() => setIsSearchOpen(false)} style={{ border: 'none', background: 'transparent', cursor: 'pointer' }}>
                                <X size={20} />
                            </button>
                        </div>
                        {searchQuery.length >= 2 && (
                            <div className="search-results" style={{ maxHeight: '60vh', overflowY: 'auto' }}>
                                {searchResults.length > 0 ? (
                                    searchResults.map((product) => (
                                        <button
                                            key={product.id}
                                            className="search-result-item"
                                            onClick={() => handleSearchSelect(product.slug)}
                                            style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)', padding: 'var(--space-md)', cursor: 'pointer', width: '100%', border: 'none', background: 'none', textAlign: 'left' }}
                                        >
                                            {product.images?.[0]?.url ? (
                                                <img src={resolveImage(product.images[0].url) || ''} alt={product.name} style={{ width: 48, height: 48, borderRadius: 'var(--radius-sm)', objectFit: 'cover' }} />
                                            ) : (
                                                <div style={{ width: 48, height: 48, borderRadius: 'var(--radius-sm)', background: 'var(--bg-main)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                    <Package size={20} color="var(--text-muted)" />
                                                </div>
                                            )}
                                            <div style={{ flex: 1 }}>
                                                <div style={{ fontWeight: 600, color: 'var(--text-main)' }}>{product.name}</div>
                                                <div style={{ fontWeight: 700, color: 'var(--primary)' }}>
                                                    {formatPrice(product.sale_price ?? product.price)}
                                                </div>
                                            </div>
                                        </button>
                                    ))
                                ) : !isSearching ? (
                                    <div style={{ padding: 'var(--space-xl)', textAlign: 'center', color: 'var(--text-muted)' }}>
                                        No results for "{searchQuery}"
                                    </div>
                                ) : null}
                            </div>
                        )}
                        {searchQuery.length < 2 && (
                            <div style={{ padding: 'var(--space-xl)', textAlign: 'center', color: 'var(--text-muted)' }}>
                                Type to search...
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Mobile Drawer */}
            {isMobileMenuOpen && (
                <>
                    <div className="mobile-drawer-overlay" onClick={() => setIsMobileMenuOpen(false)} />
                    <div className="mobile-drawer">
                        <div className="drawer-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 'var(--space-lg)', borderBottom: '1px solid var(--border)' }}>
                            <span style={{ fontWeight: 800, fontSize: '1.2rem', color: 'var(--primary)' }}>{site.name}</span>
                            <button className="sf-action-btn" onClick={() => setIsMobileMenuOpen(false)} style={{ border: 'none', background: 'none', cursor: 'pointer' }}>
                                <X size={24} color="var(--text-main)" />
                            </button>
                        </div>
                        <div className="drawer-body" style={{ padding: 'var(--space-lg)', display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
                            <Link to="/products" className="drawer-link" onClick={() => setIsMobileMenuOpen(false)}>Products</Link>
                            {categories.map((cat) => (
                                <Link key={cat.id} to={`/products?category=${cat.slug}`} className="drawer-link" onClick={() => setIsMobileMenuOpen(false)}>
                                    {cat.name}
                                </Link>
                            ))}
                            <div style={{ margin: 'var(--space-md) 0', borderTop: '1px solid var(--border)' }}></div>
                            <Link to="/about" className="drawer-link" onClick={() => setIsMobileMenuOpen(false)}>About Us</Link>
                            <Link to="/contact" className="drawer-link" onClick={() => setIsMobileMenuOpen(false)}>Contact</Link>
                            <Link to="/faq" className="drawer-link" onClick={() => setIsMobileMenuOpen(false)}>FAQ</Link>
                        </div>
                    </div>
                </>
            )}

            {/* Main Content */}
            <main style={{ flex: 1 }}>
                <Outlet />
            </main>

            <CartDrawer />

            {/* Footer */}
            <footer className="sf-footer">
                <div className="sf-footer-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 'var(--space-2xl)', padding: 'var(--space-3xl) var(--space-2xl)' }}>
                    <div>
                        <div style={{ marginBottom: 'var(--space-lg)' }}>
                            {site.logo ? (
                                <img src={site.logo} alt={site.name} style={{ height: 30, filter: 'brightness(0) invert(1)' }} />
                            ) : (
                                <span style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--primary)' }}>{site.name}</span>
                            )}
                        </div>
                        <p style={{ lineHeight: 1.6, marginBottom: 'var(--space-lg)', color: 'var(--text-footer)' }}>{site.tagline}</p>
                    </div>

                    <div>
                        <h4 style={{ color: 'var(--text-main)', marginBottom: 'var(--space-md)', fontWeight: 600 }}>Quick Links</h4>
                        <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
                            <li><Link to="/products" style={{ color: 'var(--text-footer)', textDecoration: 'none' }}>All Products</Link></li>
                            <li><Link to="/about" style={{ color: 'var(--text-footer)', textDecoration: 'none' }}>About Us</Link></li>
                            <li><Link to="/faq" style={{ color: 'var(--text-footer)', textDecoration: 'none' }}>FAQ</Link></li>
                            <li><Link to="/contact" style={{ color: 'var(--text-footer)', textDecoration: 'none' }}>Contact</Link></li>
                        </ul>
                    </div>

                    <div>
                        <h4 style={{ color: 'var(--text-main)', marginBottom: 'var(--space-md)', fontWeight: 600 }}>Customer Service</h4>
                        <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
                            <li><Link to="/track" style={{ color: 'var(--text-footer)', textDecoration: 'none' }}>Track Order</Link></li>
                            <li><Link to="/shipping-policy" style={{ color: 'var(--text-footer)', textDecoration: 'none' }}>Shipping Policy</Link></li>
                            <li><Link to="/refund-policy" style={{ color: 'var(--text-footer)', textDecoration: 'none' }}>Returns & Refunds</Link></li>
                            <li><Link to="/privacy" style={{ color: 'var(--text-footer)', textDecoration: 'none' }}>Privacy Policy</Link></li>
                            <li><Link to="/terms" style={{ color: 'var(--text-footer)', textDecoration: 'none' }}>Terms of Service</Link></li>
                        </ul>
                    </div>

                    <div>
                        <h4 style={{ color: 'var(--text-main)', marginBottom: 'var(--space-md)', fontWeight: 600 }}>Newsletter</h4>
                        <p style={{ color: 'var(--text-footer)', marginBottom: 'var(--space-md)', fontSize: '0.9rem' }}>Subscribe to get special offers, free giveaways, and once-in-a-lifetime deals.</p>
                        <form onSubmit={handleNewsletterSubmit} style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-sm)' }}>
                            <input
                                type="email"
                                value={newsletterEmail}
                                onChange={e => setNewsletterEmail(e.target.value)}
                                placeholder="Enter your email"
                                required
                                style={{
                                    flex: 1,
                                    padding: 'var(--space-md)',
                                    background: 'var(--bg-main)',
                                    border: 'none',
                                    borderRadius: 'var(--radius-md)',
                                    color: 'var(--text-main)'
                                }}
                            />
                            <button
                                type="submit"
                                disabled={isSubscribing}
                                className="btn"
                                style={{
                                    background: 'var(--primary)',
                                    color: 'var(--text-on-primary)',
                                    border: 'none',
                                    borderRadius: 'var(--radius-md)',
                                    cursor: 'pointer'
                                }}
                            >
                                {isSubscribing ? <Loader2 size={16} className="animate-spin" /> : 'Subscribe'}
                            </button>
                        </form>
                    </div>
                </div>

                <div className="sf-footer-bottom" style={{ color: 'var(--text-footer-dim)', borderTop: '1px solid var(--border)', padding: 'var(--space-lg) var(--space-2xl)', textAlign: 'center', fontSize: '0.85rem' }}>
                    &copy; {new Date().getFullYear()} {site.name}. All rights reserved.
                </div>
            </footer>

            <style>{`
                @media (max-width: 1024px) {
                    .sf-nav { display: none !important; }
                    .mobile-menu-btn { display: flex !important; }
                }
                .mobile-menu-btn { display: none; }
                .sf-nav { display: flex; align-items: center; gap: var(--space-lg); margin-left: var(--space-xl); }
                .sf-nav-link { font-weight: 500; font-size: 0.95rem; text-decoration: none; color: var(--text-main); position: relative; }
                .sf-nav-link:hover { color: var(--primary); }
                .sf-nav-link::after { content: ''; position: absolute; bottom: -4px; left: 0; width: 0; height: 2px; background: var(--primary); transition: width 0.3s ease; }
                .sf-nav-link:hover::after { width: 100%; }
                
                .drawer-link { display: block; padding: var(--space-sm) 0; font-weight: 500; color: var(--text-main); text-decoration: none; }
                .drawer-link:hover { color: var(--primary); }
            `}</style>
        </div>
    );
};

export default StorefrontLayout;
