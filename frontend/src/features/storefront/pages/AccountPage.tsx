import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSelector } from 'react-redux';
import { RootState } from '../../../store';
import { Link } from 'react-router-dom';
import { Package, Heart, MapPin, Search } from 'lucide-react';
import { useGlobalization } from '../../../context/GlobalizationContext';
import AccountLayout from '../components/AccountLayout';
import api from '../../../services/api';
import { wishlistService } from '../../../services/wishlistService';
import { addressService } from '../../../services/addressService';

const AccountPage: React.FC = () => {
    const { user } = useSelector((state: RootState) => state.auth);
    const { formatPrice } = useGlobalization();

    // Data Fetches
    const { data: ordersData, isLoading: ordersLoading } = useQuery({
        queryKey: ['orders-count'],
        queryFn: () => api.get('/orders', { params: { page: 1, per_page: 3 } })
    });

    const { data: wishlistData, isLoading: wishlistLoading } = useQuery({
        queryKey: ['wishlist'],
        queryFn: () => wishlistService.getWishlist()
    });

    const { data: addressesData, isLoading: addressesLoading } = useQuery({
        queryKey: ['addresses'],
        queryFn: () => addressService.getAddresses()
    });

    const totalOrders = ordersData?.data?.meta?.total || 0;
    const recentOrders = ordersData?.data?.data || [];
    const wishlistCount = wishlistData?.data?.length || 0;
    const addressCount = addressesData?.data?.data?.length || 0;

    const memberSince = user?.created_at
        ? new Date(user.created_at).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
        : 'recently';

    return (
        <AccountLayout>
            <div style={{ padding: 'var(--space-md)' }}>
                {/* Header block */}
                <div style={{ marginBottom: 'var(--space-2xl)' }}>
                    <h2 style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--text-main)', margin: '0 0 var(--space-xs) 0' }}>
                        Welcome back, {user?.name?.split(' ')[0]}!
                    </h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', margin: 0 }}>
                        Member since {memberSince}
                    </p>
                </div>

                {/* Stats Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 'var(--space-lg)', marginBottom: 'var(--space-3xl)' }}>
                    <Link to="/account/orders" className="card" style={{ textDecoration: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 'var(--space-sm)', cursor: 'pointer', transition: 'box-shadow 0.2s' }} onMouseEnter={e => e.currentTarget.style.boxShadow = 'var(--shadow-md)'} onMouseLeave={e => e.currentTarget.style.boxShadow = 'var(--shadow-sm)'}>
                        <Package size={32} color="var(--primary)" />
                        {ordersLoading ? <div className="skeleton-line" style={{ width: 40, height: 32 }} /> : <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-main)' }}>{totalOrders}</div>}
                        <div style={{ color: 'var(--text-muted)' }}>Total Orders</div>
                    </Link>

                    <Link to="/account/wishlist" className="card" style={{ textDecoration: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 'var(--space-sm)', cursor: 'pointer', transition: 'box-shadow 0.2s' }} onMouseEnter={e => e.currentTarget.style.boxShadow = 'var(--shadow-md)'} onMouseLeave={e => e.currentTarget.style.boxShadow = 'var(--shadow-sm)'}>
                        <Heart size={32} color="var(--error)" />
                        {wishlistLoading ? <div className="skeleton-line" style={{ width: 40, height: 32 }} /> : <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-main)' }}>{wishlistCount}</div>}
                        <div style={{ color: 'var(--text-muted)' }}>Wishlist Items</div>
                    </Link>

                    <Link to="/account/addresses" className="card" style={{ textDecoration: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 'var(--space-sm)', cursor: 'pointer', transition: 'box-shadow 0.2s' }} onMouseEnter={e => e.currentTarget.style.boxShadow = 'var(--shadow-md)'} onMouseLeave={e => e.currentTarget.style.boxShadow = 'var(--shadow-sm)'}>
                        <MapPin size={32} color="var(--success)" />
                        {addressesLoading ? <div className="skeleton-line" style={{ width: 40, height: 32 }} /> : <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-main)' }}>{addressCount}</div>}
                        <div style={{ color: 'var(--text-muted)' }}>Saved Addresses</div>
                    </Link>
                </div>

                {/* Quick Links */}
                <h3 style={{ fontSize: '1.2rem', fontWeight: 800, margin: '0 0 var(--space-lg) 0' }}>Quick Links</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 'var(--space-lg)', marginBottom: 'var(--space-3xl)' }}>
                    <Link to="/products" className="card" style={{ textDecoration: 'none', fontWeight: 600, color: 'var(--text-main)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid transparent', transition: 'all 0.2s' }} onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--primary)'} onMouseLeave={e => e.currentTarget.style.borderColor = 'transparent'}>
                        Shop Products
                    </Link>
                    <Link to="/account/orders" className="card" style={{ textDecoration: 'none', fontWeight: 600, color: 'var(--text-main)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid transparent', transition: 'all 0.2s' }} onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--primary)'} onMouseLeave={e => e.currentTarget.style.borderColor = 'transparent'}>
                        My Returns
                    </Link>
                    <Link to="/account/settings" className="card" style={{ textDecoration: 'none', fontWeight: 600, color: 'var(--text-main)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid transparent', transition: 'all 0.2s' }} onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--primary)'} onMouseLeave={e => e.currentTarget.style.borderColor = 'transparent'}>
                        Account Settings
                    </Link>
                </div>

                {/* Recent Orders */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-lg)' }}>
                    <h3 style={{ fontSize: '1.2rem', fontWeight: 800, margin: 0 }}>Recent Orders</h3>
                    {totalOrders > 0 && <Link to="/account/orders" style={{ color: 'var(--primary)', fontWeight: 600, textDecoration: 'none' }}>View All →</Link>}
                </div>

                {ordersLoading ? (
                    <div className="skeleton-card" style={{ height: 120 }} />
                ) : recentOrders.length === 0 ? (
                    <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: 'var(--space-3xl)', gap: 'var(--space-md)' }}>
                        <Search size={48} color="var(--text-muted)" opacity={0.5} />
                        <h4 style={{ margin: 0, fontSize: '1.2rem', color: 'var(--text-main)' }}>No orders yet</h4>
                        <Link to="/products" className="btn btn-primary" style={{ marginTop: 'var(--space-sm)' }}>Shop Now</Link>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
                        {recentOrders.map((order: any) => (
                            <Link key={order.id} to={`/account/orders/${order.id}`} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', textDecoration: 'none', transition: 'box-shadow 0.2s' }} onMouseEnter={e => e.currentTarget.style.boxShadow = 'var(--shadow-md)'} onMouseLeave={e => e.currentTarget.style.boxShadow = 'var(--shadow-sm)'}>
                                <div>
                                    <div style={{ fontWeight: 800, color: 'var(--text-main)', fontSize: '1.1rem', marginBottom: 'var(--space-xs)' }}>
                                        #{order.order_number}
                                    </div>
                                    <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: 'var(--space-sm)' }}>
                                        {new Date(order.created_at).toLocaleDateString()}
                                    </div>
                                    <div style={{ display: 'flex', gap: 'var(--space-xs)', alignItems: 'center' }}>
                                        <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginRight: 'var(--space-xs)' }}>{order.items_count} item(s)</span>
                                        {order.items?.slice(0, 3).map((item: any, i: number) => (
                                            <div key={i} style={{ width: 24, height: 24, borderRadius: 'var(--radius-sm)', background: 'var(--bg-main)', overflow: 'hidden' }}>
                                                {item.thumbnail ? <img src={item.thumbnail} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <Package size={14} color="var(--text-muted)" style={{ margin: 5 }} />}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 'var(--space-sm)' }}>
                                    <span className={`badge`} style={{
                                        background: `var(--status-${order.status}-bg, var(--neutral))`,
                                        color: `var(--status-${order.status}-color, var(--text-main))`,
                                        textTransform: 'uppercase',
                                        fontSize: '0.75rem'
                                    }}>
                                        {order.status}
                                    </span>
                                    <span style={{ fontWeight: 800, color: 'var(--text-main)' }}>{formatPrice(order.total)}</span>
                                    <div style={{ display: 'flex', gap: 'var(--space-xs)' }}>
                                        <span className="btn btn-outline btn-sm">View</span>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </AccountLayout>
    );
};

export default AccountPage;
