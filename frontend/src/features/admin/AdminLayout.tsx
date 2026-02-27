import React, { useState, useEffect } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';
import { useGlobalization } from '../../context/GlobalizationContext';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState, AppDispatch } from '../../store';
import { fetchProfile } from '../../store/authSlice';
import {
    LayoutDashboard,
    Package,
    ShoppingCart,
    Users,
    Settings,
    Menu,
    X,
    LogOut,
    Bell,
    Search,
    Layers,
    Percent,
    BarChart3,
    Globe,
    ShieldCheck,
    DollarSign,
    Box,
    Sun,
    Moon,
    MessageSquare,
    RotateCcw,
    Folder,
    Award,
    FileText
} from 'lucide-react';

const AdminLayout: React.FC = () => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const { site } = useGlobalization();
    const { theme, toggleTheme } = useTheme();
    const location = useLocation();
    const user = useSelector((state: RootState) => state.auth.user);
    const dispatch = useDispatch<AppDispatch>();

    useEffect(() => {
        const token = localStorage.getItem('auth_token');
        if (token && !user) {
            dispatch(fetchProfile());
        }
    }, [dispatch, user]);

    const allMenuItems = [
        { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard, path: '/admin/dashboard', roles: ['super_admin', 'admin', 'store_manager'] },
        { id: 'analytics', name: 'Analytics', icon: BarChart3, path: '/admin/analytics', roles: ['super_admin', 'admin', 'store_manager'] },
        { id: 'products', name: 'Products', icon: Package, path: '/admin/products', roles: ['super_admin', 'admin', 'store_manager'] },
        { id: 'categories', name: 'Categories', icon: Folder, path: '/admin/categories', roles: ['super_admin', 'admin', 'store_manager'] },
        { id: 'brands', name: 'Brands', icon: Award, path: '/admin/brands', roles: ['super_admin', 'admin', 'store_manager'] },
        { id: 'bundles', name: 'Bundles', icon: Package, path: '/admin/bundles', roles: ['super_admin', 'admin', 'store_manager'] },
        { id: 'inventory', name: 'Inventory', icon: Layers, path: '/admin/inventory', roles: ['super_admin', 'admin', 'store_manager'] },
        { id: 'attributes', name: 'Attributes', icon: Settings, path: '/admin/attributes', roles: ['super_admin', 'admin', 'store_manager'] },
        { id: 'pricing', name: 'Pricing', icon: DollarSign, path: '/admin/pricing', roles: ['super_admin', 'admin', 'store_manager'] },
        { id: 'orders', name: 'Orders', icon: ShoppingCart, path: '/admin/orders', roles: ['super_admin', 'admin', 'store_manager'] },
        { id: 'returns', name: 'Returns', icon: RotateCcw, path: '/admin/returns', roles: ['super_admin', 'admin', 'store_manager'] },
        { id: 'abandoned-carts', name: 'Abandoned Carts', icon: Bell, path: '/admin/abandoned-carts', roles: ['super_admin', 'admin', 'store_manager'] },
        { id: 'reviews', name: 'Reviews', icon: MessageSquare, path: '/admin/reviews', roles: ['super_admin', 'admin', 'store_manager'] },
        { id: 'customers', name: 'Customers', icon: Users, path: '/admin/customers', roles: ['super_admin', 'admin', 'store_manager'] },
        { id: 'marketing', name: 'Marketing', icon: Percent, path: '/admin/marketing', roles: ['super_admin', 'admin', 'store_manager'] },
        { id: 'users', name: 'User Management', icon: Users, path: '/admin/users', roles: ['super_admin', 'admin'] },
        { id: 'globalization', name: 'Globalization', icon: Globe, path: '/admin/globalization', roles: ['super_admin'] },
        { id: 'pages', name: 'CMS Pages', icon: FileText, path: '/admin/pages', roles: ['super_admin', 'admin'] },
        { id: 'modules', name: 'Modules', icon: Box, path: '/admin/modules', roles: ['super_admin', 'admin'] },
        { id: 'security', name: 'Security', icon: ShieldCheck, path: '/admin/security', roles: ['super_admin'] },
        { id: 'settings', name: 'Settings', icon: Settings, path: '/admin/settings', roles: ['super_admin'] },
    ];

    const menuItems = allMenuItems.filter(item => {
        // Super Admins see everything
        if (user?.role === 'super_admin') return true;

        // If specific modules are assigned TO THIS USER explicitly, override standard role checks for visibility
        if (user?.modules && user.modules.includes(item.id)) {
            return true;
        }

        // Otherwise, fall back to standard role-based visibility
        const roleAllowed = item.roles.includes(user?.role || '');
        return roleAllowed;
    });

    const handleLogout = () => {
        localStorage.removeItem('auth_token');
        localStorage.removeItem('token'); // Just in case
        window.location.href = '/admin/login';
    };

    return (
        <div className="admin-container" style={{ display: 'flex', minHeight: '100vh', backgroundColor: 'var(--bg-main)', color: 'var(--text-main)' }}>
            {/* Sidebar */}
            <aside
                className={`glass-sidebar ${isSidebarOpen ? 'open' : 'closed'}`}
                style={{
                    width: isSidebarOpen ? 'var(--sidebar-width)' : 'var(--sidebar-width-collapsed)',
                    color: 'var(--text-on-sidebar)',
                    transition: 'var(--transition)',
                    display: 'flex',
                    flexDirection: 'column',
                    zIndex: 100,
                    position: 'fixed',
                    height: '100vh',
                    overflowX: 'hidden'
                }}
            >
                <div className="sidebar-header flex-between" style={{ padding: 'var(--space-lg) var(--space-md)', borderBottom: '1px solid var(--border)', height: 'var(--header-height)' }}>
                    {isSidebarOpen && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <div style={{ width: '32px', height: '32px', borderRadius: 'var(--radius-sm)', background: 'var(--primary)', color: 'var(--text-on-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800' }}>
                                {site.name.substring(0, 2).toUpperCase()}
                            </div>
                            <span style={{ fontWeight: '700', fontSize: '1.2rem', color: 'var(--text-main)' }}>{site.name}</span>
                        </div>
                    )}
                    <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} style={{ color: 'var(--text-muted)', background: 'transparent', border: 'none', padding: '8px', cursor: 'pointer', borderRadius: 'var(--radius-md)', transition: 'var(--transition)' }}>
                        {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
                    </button>
                </div>

                <nav style={{ flex: 1, padding: 'var(--space-md) var(--space-sm)', overflowY: 'auto' }}>
                    <ul style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        {menuItems.map((item: any) => {
                            const isActive = location.pathname.startsWith(item.path);
                            return (
                                <li key={item.name}>
                                    <Link
                                        to={item.path}
                                        className="flex-between group"
                                        style={{
                                            padding: '12px var(--space-md)',
                                            borderRadius: 'var(--radius-sm)',
                                            background: isActive ? 'var(--primary-light)' : 'transparent',
                                            color: isActive ? 'var(--primary)' : 'var(--text-secondary)',
                                            justifyContent: isSidebarOpen ? 'space-between' : 'center',
                                            position: 'relative',
                                            transition: 'var(--transition)'
                                        }}
                                    >
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                            <item.icon size={20} strokeWidth={isActive ? 2.5 : 2} style={{ color: isActive ? 'var(--primary)' : 'inherit' }} />
                                            {isSidebarOpen && <span style={{ fontWeight: isActive ? 600 : 500, fontSize: '0.9rem' }}>{item.name}</span>}
                                        </div>
                                        {isActive && <div style={{ position: 'absolute', right: 0, top: '20%', bottom: '20%', width: '3px', borderRadius: '4px 0 0 4px', background: 'var(--primary)' }} />}
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                </nav>

                <div style={{ padding: 'var(--space-md)', borderTop: '1px solid var(--border)' }}>
                    <button
                        onClick={handleLogout}
                        className="flex-center"
                        style={{ width: '100%', gap: 'var(--space-md)', color: 'var(--text-muted)', background: 'transparent', border: 'none', padding: '12px', borderRadius: 'var(--radius-md)', cursor: 'pointer', transition: 'var(--transition)' }}
                    >
                        <LogOut size={20} />
                        {isSidebarOpen && <span style={{ fontWeight: 500 }}>Logout</span>}
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main
                style={{
                    flex: 1,
                    marginLeft: isSidebarOpen ? 'var(--sidebar-width)' : 'var(--sidebar-width-collapsed)',
                    transition: 'var(--transition)',
                    backgroundColor: 'var(--bg-main)'
                }}
            >
                {/* Header */}
                <header
                    className="glass flex-between"
                    style={{
                        height: 'var(--header-height)',
                        padding: '0 var(--space-lg)',
                        position: 'sticky',
                        top: 0,
                        zIndex: 90,
                        background: 'var(--bg-header)'
                    }}
                >
                    <div className="search-bar" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', backgroundColor: 'var(--bg-surface)', padding: 'var(--space-xs) var(--space-md)', borderRadius: 'var(--radius-full)', border: '1px solid var(--border)' }}>
                        <Search size={18} color="var(--text-muted)" />
                        <input type="text" placeholder="Search..." style={{ border: 'none', background: 'none', outline: 'none', color: 'var(--text-main)' }} />
                    </div>

                    <div className="header-actions flex-center" style={{ gap: 'var(--space-lg)' }}>
                        <button
                            onClick={toggleTheme}
                            title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
                            style={{
                                background: 'transparent',
                                border: 'none',
                                padding: '8px',
                                cursor: 'pointer',
                                color: 'var(--text-secondary)',
                                borderRadius: 'var(--radius-md)',
                                transition: 'var(--transition)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}
                        >
                            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
                        </button>

                        <button style={{ position: 'relative', background: 'transparent', border: 'none', padding: '8px', cursor: 'pointer' }}>
                            <Bell size={20} color="var(--text-secondary)" />
                            <span style={{ position: 'absolute', top: 4, right: 4, backgroundColor: 'var(--error)', color: 'white', fontSize: '10px', padding: '2px 4px', borderRadius: '50%' }}>3</span>
                        </button>

                        <div className="user-profile flex-center" style={{ gap: 'var(--space-sm)' }}>
                            <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: 'var(--primary)', color: 'var(--text-on-primary)' }} className="flex-center">A</div>
                            <span style={{ fontWeight: 500 }}>{user?.name || 'Admin User'}</span>
                        </div>
                    </div>
                </header>

                {/* Content Area */}
                <div style={{ padding: 'var(--space-lg)' }}>
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

export default AdminLayout;
