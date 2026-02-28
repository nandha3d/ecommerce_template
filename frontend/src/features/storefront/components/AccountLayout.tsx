import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../../../store';
import { logout } from '../../../store/authSlice';
import { LayoutDashboard, Package, MapPin, Heart, Settings, LogOut } from 'lucide-react';

interface AccountLayoutProps {
    children: React.ReactNode;
}

const AccountLayout: React.FC<AccountLayoutProps> = ({ children }) => {
    const { user } = useSelector((state: RootState) => state.auth);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const handleLogout = () => {
        dispatch(logout());
        navigate('/login');
    };

    if (!user) return null;

    const navItems = [
        { path: '/account', label: 'Dashboard', icon: LayoutDashboard, exact: true },
        { path: '/account/orders', label: 'My Orders', icon: Package },
        { path: '/account/addresses', label: 'Saved Addresses', icon: MapPin },
        { path: '/account/wishlist', label: 'Wishlist', icon: Heart },
        { path: '/account/settings', label: 'Account Settings', icon: Settings }
    ];

    return (
        <div style={{ maxWidth: 1440, margin: '0 auto', padding: 'var(--space-3xl) var(--space-2xl)' }}>
            <div className="account-layout" style={{ display: 'grid', gap: 'var(--space-2xl)' }}>
                <style>{`
                    .account-layout { grid-template-columns: 1fr; }
                    @media (min-width: 1024px) {
                        .account-layout { grid-template-columns: var(--sidebar-width, 300px) 1fr; }
                    }
                `}</style>

                {/* Sidebar */}
                <aside>
                    <div className="card" style={{ position: 'sticky', top: 'calc(var(--header-height) + var(--space-xl))', padding: 'var(--space-xl)' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', marginBottom: 'var(--space-xl)' }}>
                            <div style={{ width: 64, height: 64, borderRadius: 'var(--radius-full)', background: 'var(--primary)', color: 'var(--text-on-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem', fontWeight: 800, marginBottom: 'var(--space-md)' }}>
                                {user.name?.[0]?.toUpperCase() || 'U'}
                            </div>
                            <div style={{ fontWeight: 700, fontSize: '1.2rem', color: 'var(--text-main)', marginBottom: '4px' }}>{user.name}</div>
                            <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{user.email}</div>
                        </div>

                        <div style={{ borderBottom: '1px solid var(--border)', margin: '0 0 var(--space-lg) 0' }} />

                        <nav style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
                            {navItems.map((item) => (
                                <NavLink
                                    key={item.path}
                                    to={item.path}
                                    end={item.exact}
                                    style={({ isActive }) => ({
                                        display: 'flex', alignItems: 'center', gap: 'var(--space-md)',
                                        padding: 'var(--space-md) var(--space-lg)',
                                        borderRadius: 'var(--radius-md)',
                                        textDecoration: 'none',
                                        transition: 'all 0.2s',
                                        background: isActive ? 'var(--primary-light)' : 'transparent',
                                        color: isActive ? 'var(--primary)' : 'var(--text-main)',
                                        fontWeight: isActive ? 600 : 500
                                    })}
                                >
                                    <item.icon size={20} />
                                    <span>{item.label}</span>
                                </NavLink>
                            ))}
                            <button
                                onClick={handleLogout}
                                className="btn btn-ghost"
                                style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)', justifyContent: 'flex-start', padding: 'var(--space-md) var(--space-lg)', margin: 0, color: 'var(--error)', width: '100%' }}
                            >
                                <LogOut size={20} />
                                <span>Logout</span>
                            </button>
                        </nav>
                    </div>
                </aside>

                {/* Main Content */}
                <main>
                    {children}
                </main>
            </div>
        </div>
    );
};

export default AccountLayout;
