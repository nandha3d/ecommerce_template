import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../../store';
import { setCredentials } from '../../../store/authSlice';
import { useMutation } from '@tanstack/react-query';
import AccountLayout from '../components/AccountLayout';
import api from '../../../services/api';
import { toast } from 'react-hot-toast';

const TABS = ['Profile', 'Security', 'Notifications'];

const SettingsPage: React.FC = () => {
    const { user, token } = useSelector((state: RootState) => state.auth);
    const dispatch = useDispatch();

    const [activeTab, setActiveTab] = useState('Profile');

    // Profile State
    const [profileForm, setProfileForm] = useState({
        name: user?.name || '',
        email: user?.email || '',
        phone: user?.phone || ''
    });

    // Security State
    const [securityForm, setSecurityForm] = useState({
        current_password: '',
        password: '',
        password_confirmation: ''
    });
    const [passwordError, setPasswordError] = useState('');

    // Notification State (Local mock for now)
    const [notifications, setNotifications] = useState({
        order_updates: true,
        promotions: false,
        newsletter: true
    });

    // Mutations
    const updateProfileMutation = useMutation({
        mutationFn: () => api.put('/auth/profile', profileForm),
        onSuccess: (res) => {
            dispatch(setCredentials({ user: res.data.data, token: token as string }));
            toast.success('Profile updated successfully');
        },
        onError: (err: any) => toast.error(err.response?.data?.message || 'Failed to update profile')
    });

    const updatePasswordMutation = useMutation({
        mutationFn: () => api.put('/auth/password', {
            current_password: securityForm.current_password,
            password: securityForm.password,
            password_confirmation: securityForm.password_confirmation
        }),
        onSuccess: () => {
            toast.success('Password changed successfully');
            setSecurityForm({ current_password: '', password: '', password_confirmation: '' });
            setPasswordError('');
        },
        onError: (err: any) => toast.error(err.response?.data?.message || 'Failed to change password')
    });

    // Handlers
    const handleProfileSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        updateProfileMutation.mutate();
    };

    const handleSecuritySubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setPasswordError('');
        if (securityForm.password !== securityForm.password_confirmation) {
            setPasswordError('New passwords do not match');
            return;
        }
        if (securityForm.password.length < 8) {
            setPasswordError('Password must be at least 8 characters');
            return;
        }
        updatePasswordMutation.mutate();
    };

    const handleNotificationChange = (key: string) => {
        setNotifications(prev => ({ ...prev, [key]: !(prev as any)[key] }));
        toast.success('Preferences saved');
    };

    return (
        <AccountLayout>
            <div style={{ padding: 'var(--space-md)' }}>
                <h2 style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--text-main)', margin: '0 0 var(--space-2xl) 0' }}>Account Settings</h2>

                {/* Tab Row */}
                <div style={{ display: 'flex', gap: 'var(--space-md)', borderBottom: '1px solid var(--border)', marginBottom: 'var(--space-2xl)' }}>
                    {TABS.map(tab => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`tab-btn ${activeTab === tab ? 'active' : ''}`}
                            style={{
                                padding: 'var(--space-sm) var(--space-xl)', border: 'none', background: 'none',
                                fontWeight: 700, cursor: 'pointer',
                                color: activeTab === tab ? 'var(--primary)' : 'var(--text-muted)',
                                borderBottom: activeTab === tab ? '2px solid var(--primary)' : '2px solid transparent',
                                marginBottom: '-1px'
                            }}
                        >
                            {tab}
                        </button>
                    ))}
                </div>

                <div className="card" style={{ maxWidth: 600, padding: 'var(--space-2xl)' }}>

                    {/* PROFILE TAB */}
                    {activeTab === 'Profile' && (
                        <form onSubmit={handleProfileSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
                            <div>
                                <label style={{ display: 'block', fontWeight: 600, marginBottom: 'var(--space-xs)', color: 'var(--text-main)' }}>Full Name</label>
                                <input
                                    className="input"
                                    type="text"
                                    required
                                    value={profileForm.name}
                                    onChange={e => setProfileForm({ ...profileForm, name: e.target.value })}
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', fontWeight: 600, marginBottom: 'var(--space-xs)', color: 'var(--text-main)' }}>Email Address</label>
                                <input
                                    className="input"
                                    type="email"
                                    required
                                    value={profileForm.email}
                                    onChange={e => setProfileForm({ ...profileForm, email: e.target.value })}
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', fontWeight: 600, marginBottom: 'var(--space-xs)', color: 'var(--text-main)' }}>Phone Number</label>
                                <input
                                    className="input"
                                    type="tel"
                                    value={profileForm.phone}
                                    onChange={e => setProfileForm({ ...profileForm, phone: e.target.value })}
                                />
                            </div>
                            <div style={{ marginTop: 'var(--space-lg)' }}>
                                <button type="submit" disabled={updateProfileMutation.isLoading} className="btn btn-primary" style={{ padding: '0 var(--space-3xl)' }}>
                                    {updateProfileMutation.isLoading ? 'Saving...' : 'Save Changes'}
                                </button>
                            </div>
                        </form>
                    )}

                    {/* SECURITY TAB */}
                    {activeTab === 'Security' && (
                        <form onSubmit={handleSecuritySubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
                            <div>
                                <label style={{ display: 'block', fontWeight: 600, marginBottom: 'var(--space-xs)', color: 'var(--text-main)' }}>Current Password</label>
                                <input
                                    className="input"
                                    type="password"
                                    required
                                    value={securityForm.current_password}
                                    onChange={e => setSecurityForm({ ...securityForm, current_password: e.target.value })}
                                />
                            </div>
                            <div style={{ borderBottom: '1px solid var(--border)', margin: 'var(--space-sm) 0 var(--space-md) 0' }} />
                            <div>
                                <label style={{ display: 'block', fontWeight: 600, marginBottom: 'var(--space-xs)', color: 'var(--text-main)' }}>New Password</label>
                                <input
                                    className="input"
                                    type="password"
                                    required
                                    value={securityForm.password}
                                    onChange={e => setSecurityForm({ ...securityForm, password: e.target.value })}
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', fontWeight: 600, marginBottom: 'var(--space-xs)', color: 'var(--text-main)' }}>Confirm New Password</label>
                                <input
                                    className="input"
                                    type="password"
                                    required
                                    value={securityForm.password_confirmation}
                                    onChange={e => setSecurityForm({ ...securityForm, password_confirmation: e.target.value })}
                                />
                            </div>
                            {passwordError && (
                                <div style={{ color: 'var(--error)', fontSize: '0.85rem', fontWeight: 600 }}>{passwordError}</div>
                            )}
                            <div style={{ marginTop: 'var(--space-lg)' }}>
                                <button type="submit" disabled={updatePasswordMutation.isLoading} className="btn btn-primary" style={{ padding: '0 var(--space-3xl)' }}>
                                    {updatePasswordMutation.isLoading ? 'Updating...' : 'Change Password'}
                                </button>
                            </div>
                        </form>
                    )}

                    {/* NOTIFICATIONS TAB */}
                    {activeTab === 'Notifications' && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div>
                                    <h4 style={{ margin: '0 0 var(--space-xs) 0', color: 'var(--text-main)' }}>Order Updates</h4>
                                    <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Receive email notifications when your order status changes.</div>
                                </div>
                                <div
                                    role="switch"
                                    aria-checked={notifications.order_updates}
                                    onClick={() => handleNotificationChange('order_updates')}
                                    style={{
                                        width: 44, height: 24, borderRadius: 12, cursor: 'pointer', position: 'relative', transition: 'background 0.3s',
                                        background: notifications.order_updates ? 'var(--primary)' : 'var(--border-strong)'
                                    }}
                                >
                                    <div style={{ width: 20, height: 20, borderRadius: '50%', background: 'white', position: 'absolute', top: 2, left: notifications.order_updates ? 22 : 2, transition: 'left 0.3s' }} />
                                </div>
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border)', paddingTop: 'var(--space-lg)' }}>
                                <div>
                                    <h4 style={{ margin: '0 0 var(--space-xs) 0', color: 'var(--text-main)' }}>Promotions & Offers</h4>
                                    <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Get notified about exclusive sales and discount codes.</div>
                                </div>
                                <div
                                    role="switch"
                                    aria-checked={notifications.promotions}
                                    onClick={() => handleNotificationChange('promotions')}
                                    style={{
                                        width: 44, height: 24, borderRadius: 12, cursor: 'pointer', position: 'relative', transition: 'background 0.3s',
                                        background: notifications.promotions ? 'var(--primary)' : 'var(--border-strong)'
                                    }}
                                >
                                    <div style={{ width: 20, height: 20, borderRadius: '50%', background: 'white', position: 'absolute', top: 2, left: notifications.promotions ? 22 : 2, transition: 'left 0.3s' }} />
                                </div>
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border)', paddingTop: 'var(--space-lg)' }}>
                                <div>
                                    <h4 style={{ margin: '0 0 var(--space-xs) 0', color: 'var(--text-main)' }}>Newsletter</h4>
                                    <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Occasional updates from the EYE MEK team.</div>
                                </div>
                                <div
                                    role="switch"
                                    aria-checked={notifications.newsletter}
                                    onClick={() => handleNotificationChange('newsletter')}
                                    style={{
                                        width: 44, height: 24, borderRadius: 12, cursor: 'pointer', position: 'relative', transition: 'background 0.3s',
                                        background: notifications.newsletter ? 'var(--primary)' : 'var(--border-strong)'
                                    }}
                                >
                                    <div style={{ width: 20, height: 20, borderRadius: '50%', background: 'white', position: 'absolute', top: 2, left: notifications.newsletter ? 22 : 2, transition: 'left 0.3s' }} />
                                </div>
                            </div>
                        </div>
                    )}

                </div>
            </div>
        </AccountLayout>
    );
};

export default SettingsPage;
