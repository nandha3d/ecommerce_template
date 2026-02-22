import React, { useState, useEffect } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import {
    Search,
    User,
    ShoppingCart,
    Menu,
    X,
    Instagram,
    Twitter,
    Facebook,
    ChevronRight
} from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import { type RootState } from '../../store';
import { toggleCart } from '../../store/cartSlice';
import { useGlobalization } from '../../context/GlobalizationContext';
import CartDrawer from './components/CartDrawer';

const StorefrontLayout: React.FC = () => {
    const { site } = useGlobalization();
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const location = useLocation();
    const dispatch = useDispatch();
    const { items } = useSelector((state: RootState) => state.cart);

    useEffect(() => {
        const handleScroll = () => setIsScrolled(window.scrollY > 20);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    useEffect(() => {
        setIsMobileMenuOpen(false);
    }, [location]);

    return (
        <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
            {/* Navbar */}
            <nav
                className={isScrolled ? 'glass' : ''}
                style={{
                    height: '80px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0 var(--space-2xl)',
                    position: 'sticky',
                    top: 0,
                    zIndex: 100,
                    backgroundColor: isScrolled ? 'rgba(255,255,255,0.8)' : 'transparent',
                    transition: 'var(--transition)',
                    borderBottom: isScrolled ? '1px solid var(--border)' : 'none'
                }}
            >
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2xl)' }}>
                    <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', textDecoration: 'none' }}>
                        {site.logo ? (
                            <img src={site.logo} alt={site.name} style={{ height: '40px' }} />
                        ) : (
                            <span style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--primary)', letterSpacing: '-1px' }}>
                                {site.name}
                            </span>
                        )}
                    </Link>

                    <div style={{ display: 'none', gap: 'var(--space-xl)', marginLeft: 'var(--space-xl)' }} className="desktop-menu">
                        {['Home', 'Products', 'Stacks', 'Supplements'].map((item) => (
                            <Link
                                key={item}
                                to={item === 'Home' ? '/' : `/${item.toLowerCase()}`}
                                style={{
                                    textDecoration: 'none',
                                    color: 'var(--text-main)',
                                    fontWeight: 600,
                                    fontSize: '0.95rem',
                                    opacity: 0.8
                                }}
                            >
                                {item}
                            </Link>
                        ))}
                    </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-lg)' }}>
                    <button className="btn-ghost" style={{ padding: 'var(--space-sm)' }}><Search size={22} /></button>
                    <button className="btn-ghost" style={{ padding: 'var(--space-sm)' }}><User size={22} /></button>
                    <button
                        onClick={() => dispatch(toggleCart())}
                        className="btn-ghost"
                        style={{ padding: 'var(--space-sm)', position: 'relative' }}
                    >
                        <ShoppingCart size={22} />
                        {items.length > 0 && (
                            <span style={{
                                position: 'absolute',
                                top: 2,
                                right: 2,
                                backgroundColor: 'var(--primary)',
                                color: 'white',
                                fontSize: '10px',
                                width: '18px',
                                height: '18px',
                                borderRadius: '50%',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontWeight: 'bold'
                            }}>
                                {items.length}
                            </span>
                        )}
                    </button>

                    <button
                        className="mobile-toggle btn-ghost"
                        style={{ display: isMobileMenuOpen ? 'block' : 'none' }}
                        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                    >
                        {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                    </button>
                </div>
            </nav>

            {/* Main Content */}
            <main style={{ flex: 1 }}>
                <Outlet />
            </main>

            <CartDrawer />

            {/* Footer */}
            <footer style={{ backgroundColor: 'var(--bg-footer)', color: 'var(--text-footer)', padding: 'var(--space-3xl) var(--space-2xl) var(--space-xl)' }}>
                <div style={{ maxWidth: '1400px', margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 'var(--space-2xl)' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                            {site.logo ? (
                                <img src={site.logo} alt={site.name} style={{ height: '30px', filter: 'brightness(0) invert(1)' }} />
                            ) : (
                                <span style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--primary)' }}>{site.name}</span>
                            )}
                        </div>
                        <p style={{ color: 'var(--text-footer)', lineHeight: 1.6 }}>{site.tagline}</p>
                        <div style={{ display: 'flex', gap: 'var(--space-md)' }}>
                            <Instagram size={20} style={{ cursor: 'pointer', opacity: 0.8 }} />
                            <Twitter size={20} style={{ cursor: 'pointer', opacity: 0.8 }} />
                            <Facebook size={20} style={{ cursor: 'pointer', opacity: 0.8 }} />
                        </div>
                    </div>

                    <div>
                        <h4 style={{ marginBottom: 'var(--space-xl)', fontSize: '1.2rem' }}>Quick Links</h4>
                        <ul style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)', listStyle: 'none', color: 'var(--text-footer)' }}>
                            <li><Link to="/products" style={{ color: 'inherit', textDecoration: 'none' }}>All Products</Link></li>
                            <li><Link to="/about" style={{ color: 'inherit', textDecoration: 'none' }}>Our Story</Link></li>
                            <li><Link to="/contact" style={{ color: 'inherit', textDecoration: 'none' }}>Support Center</Link></li>
                            <li><Link to="/shipping" style={{ color: 'inherit', textDecoration: 'none' }}>Shipping Policy</Link></li>
                        </ul>
                    </div>

                    <div>
                        <h4 style={{ marginBottom: 'var(--space-xl)', fontSize: '1.2rem' }}>Newsletter</h4>
                        <p style={{ color: 'var(--text-footer)', marginBottom: 'var(--space-lg)' }}>Join 50k+ athletes for exclusive drops and science-backed tips.</p>
                        <div className="flex-center" style={{ gap: 'var(--space-sm)', backgroundColor: 'var(--footer-input-bg)', padding: 'var(--space-sm)', borderRadius: 'var(--radius-md)' }}>
                            <input type="email" placeholder="Enter your email" style={{ background: 'none', border: 'none', outline: 'none', color: 'white', flex: 1, padding: '0 var(--space-sm)' }} />
                            <button className="btn btn-primary" style={{ padding: 'var(--space-sm) var(--space-md)', borderRadius: 'var(--radius-sm)' }}>
                                <ChevronRight size={18} />
                            </button>
                        </div>
                    </div>
                </div>

                <div style={{ marginTop: 'var(--space-3xl)', paddingTop: 'var(--space-xl)', borderTop: '1px solid var(--footer-border)', textAlign: 'center', color: 'var(--text-footer-dim)', fontSize: '0.85rem' }}>
                    &copy; {new Date().getFullYear()} {site.name}. All rights reserved. {site.tagline}
                </div>
            </footer>

            <style>{`
        @media (min-width: 768px) {
          .desktop-menu { display: flex !important; }
        }
        @media (max-width: 767px) {
          .mobile-toggle { display: block !important; }
        }
      `}</style>
        </div>
    );
};

export default StorefrontLayout;
