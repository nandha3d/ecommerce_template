import React from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { User, Package, MapPin, Heart, Settings, LogOut } from 'lucide-react';
import { type RootState } from '../../../store';
import { logout } from '../../../store/authSlice';
import toast from 'react-hot-toast';

const AccountPage: React.FC = () => {
    const { user } = useSelector((state: RootState) => state.auth);
    const location = useLocation();
    const dispatch = useDispatch();

    const menuItems = [
        { path: '/account', label: 'Dashboard', icon: <User size={18} />, exact: true },
        { path: '/account/orders', label: 'My Orders', icon: <Package size={18} /> },
        { path: '/account/addresses', label: 'Addresses', icon: <MapPin size={18} /> },
        { path: '/account/wishlist', label: 'Wishlist', icon: <Heart size={18} /> },
        { path: '/account/settings', label: 'Settings', icon: <Settings size={18} /> },
    ];

    const isActive = (path: string, exact?: boolean) => exact ? location.pathname === path : location.pathname.startsWith(path);

    const handleLogout = () => {
        dispatch(logout());
        toast.success('Logged out successfully');
    };

    return (
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: 'var(--space-2xl) var(--space-xl)' }}>
            <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: 'var(--space-2xl)' }}>My Account</h1>
            <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: 'var(--space-2xl)', alignItems: 'start' }}>
                <div className="card" style={{ padding: 'var(--space-lg)', position: 'sticky', top: 100 }}>
                    <div style={{ textAlign: 'center', padding: 'var(--space-lg)', borderBottom: '1px solid var(--border)', marginBottom: 'var(--space-md)' }}>
                        <div style={{ width: 64, height: 64, borderRadius: '50%', backgroundColor: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto var(--space-sm)', fontSize: '1.5rem', fontWeight: 700 }}>{user?.name?.charAt(0) || 'U'}</div>
                        <p style={{ fontWeight: 700 }}>{user?.name || 'Guest'}</p>
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-dim)' }}>{user?.email || ''}</p>
                    </div>
                    <nav style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
                        {menuItems.map((item) => (
                            <Link key={item.path} to={item.path} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', padding: 'var(--space-sm) var(--space-md)', borderRadius: 'var(--radius-md)', textDecoration: 'none', color: isActive(item.path, item.exact) ? 'var(--primary)' : 'var(--text-main)', backgroundColor: isActive(item.path, item.exact) ? 'var(--primary-light)' : 'transparent', fontWeight: isActive(item.path, item.exact) ? 600 : 400, transition: 'var(--transition)' }}>{item.icon}{item.label}</Link>
                        ))}
                        <button onClick={handleLogout} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', padding: 'var(--space-sm) var(--space-md)', borderRadius: 'var(--radius-md)', border: 'none', background: 'none', color: 'var(--error)', cursor: 'pointer', textAlign: 'left', fontWeight: 400, width: '100%' }}><LogOut size={18} /> Logout</button>
                    </nav>
                </div>
                <div>
                    {location.pathname === '/account' ? (
                        <div>
                            <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: 'var(--space-xl)' }}>Welcome back, {user?.name?.split(' ')[0] || 'there'}!</h2>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 'var(--space-lg)' }}>
                                <div className="card" style={{ padding: 'var(--space-xl)', textAlign: 'center' }}><Package size={28} style={{ color: 'var(--primary)', marginBottom: 'var(--space-sm)' }} /><p style={{ fontWeight: 700, fontSize: '1.5rem' }}>0</p><p style={{ fontSize: '0.85rem', color: 'var(--text-dim)' }}>Total Orders</p></div>
                                <div className="card" style={{ padding: 'var(--space-xl)', textAlign: 'center' }}><Heart size={28} style={{ color: 'var(--error)', marginBottom: 'var(--space-sm)' }} /><p style={{ fontWeight: 700, fontSize: '1.5rem' }}>0</p><p style={{ fontSize: '0.85rem', color: 'var(--text-dim)' }}>Wishlist Items</p></div>
                                <div className="card" style={{ padding: 'var(--space-xl)', textAlign: 'center' }}><MapPin size={28} style={{ color: 'var(--success)', marginBottom: 'var(--space-sm)' }} /><p style={{ fontWeight: 700, fontSize: '1.5rem' }}>0</p><p style={{ fontSize: '0.85rem', color: 'var(--text-dim)' }}>Saved Addresses</p></div>
                            </div>
                        </div>
                    ) : (
                        <Outlet />
                    )}
                </div>
            </div>
            <style>{`@media(max-width:768px){[style*="grid-template-columns: 260px"]{grid-template-columns:1fr!important}}`}</style>
        </div>
    );
};

export default AccountPage;
