import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Save, User, Lock, Bell } from 'lucide-react';
import { type RootState } from '../../../store';
import { setUser } from '../../../store/authSlice';
import toast from 'react-hot-toast';

const SettingsPage: React.FC = () => {
    const { user } = useSelector((state: RootState) => state.auth);
    const dispatch = useDispatch();
    const [tab, setTab] = useState('profile');
    const [profile, setProfile] = useState({ name: user?.name || '', email: user?.email || '', phone: user?.phone || '' });
    const [passwords, setPasswords] = useState({ current_password: '', password: '', password_confirmation: '' });

    const handleProfileSave = () => {
        if (user) dispatch(setUser({ ...user, ...profile }));
        toast.success('Profile updated');
    };

    const handlePasswordChange = () => {
        if (passwords.password !== passwords.password_confirmation) {
            toast.error('Passwords do not match');
            return;
        }
        toast.success('Password changed');
        setPasswords({ current_password: '', password: '', password_confirmation: '' });
    };

    const tabs = [
        { id: 'profile', label: 'Profile', icon: <User size={16} /> },
        { id: 'security', label: 'Security', icon: <Lock size={16} /> },
        { id: 'notifications', label: 'Notifications', icon: <Bell size={16} /> },
    ];

    return (
        <div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: 'var(--space-xl)' }}>Settings</h2>
            <div style={{ display: 'flex', gap: 'var(--space-sm)', marginBottom: 'var(--space-xl)' }}>
                {tabs.map((t) => (
                    <button key={t.id} onClick={() => setTab(t.id)} className={tab === t.id ? 'btn btn-primary' : 'btn btn-ghost'} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-xs)', padding: 'var(--space-sm) var(--space-lg)', borderRadius: 'var(--radius-full)', fontSize: '0.85rem' }}>{t.icon} {t.label}</button>
                ))}
            </div>
            <div className="card" style={{ padding: 'var(--space-2xl)' }}>
                {tab === 'profile' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)', maxWidth: 500 }}>
                        <div><label style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: 4, display: 'block' }}>Full Name</label><input className="input" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} style={{ width: '100%' }} /></div>
                        <div><label style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: 4, display: 'block' }}>Email</label><input className="input" type="email" value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} style={{ width: '100%' }} /></div>
                        <div><label style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: 4, display: 'block' }}>Phone</label><input className="input" value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} style={{ width: '100%' }} /></div>
                        <button className="btn btn-primary" onClick={handleProfileSave} style={{ alignSelf: 'flex-start', display: 'flex', alignItems: 'center', gap: 'var(--space-xs)' }}><Save size={16} /> Save Changes</button>
                    </div>
                )}
                {tab === 'security' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)', maxWidth: 500 }}>
                        <div><label style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: 4, display: 'block' }}>Current Password</label><input className="input" type="password" value={passwords.current_password} onChange={(e) => setPasswords({ ...passwords, current_password: e.target.value })} style={{ width: '100%' }} /></div>
                        <div><label style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: 4, display: 'block' }}>New Password</label><input className="input" type="password" value={passwords.password} onChange={(e) => setPasswords({ ...passwords, password: e.target.value })} style={{ width: '100%' }} /></div>
                        <div><label style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: 4, display: 'block' }}>Confirm New Password</label><input className="input" type="password" value={passwords.password_confirmation} onChange={(e) => setPasswords({ ...passwords, password_confirmation: e.target.value })} style={{ width: '100%' }} /></div>
                        <button className="btn btn-primary" onClick={handlePasswordChange} style={{ alignSelf: 'flex-start', display: 'flex', alignItems: 'center', gap: 'var(--space-xs)' }}><Lock size={16} /> Change Password</button>
                    </div>
                )}
                {tab === 'notifications' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)', maxWidth: 500 }}>
                        {['Order updates', 'Promotional emails', 'New product launches', 'Cart reminders'].map((pref) => (
                            <label key={pref} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 'var(--space-md) 0', borderBottom: '1px solid var(--border)' }}>
                                <span style={{ fontWeight: 500 }}>{pref}</span>
                                <input type="checkbox" defaultChecked={pref.includes('Order')} />
                            </label>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default SettingsPage;
