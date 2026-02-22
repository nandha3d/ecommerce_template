import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { Eye, EyeOff, User, Mail, Lock, Phone } from 'lucide-react';
import { setCredentials } from '../../../store/authSlice';
import authService from '../../../services/authService';
import toast from 'react-hot-toast';

const RegisterPage: React.FC = () => {
    const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', password_confirmation: '' });
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (form.password !== form.password_confirmation) {
            toast.error('Passwords do not match');
            return;
        }
        setLoading(true);
        try {
            const res = await authService.register(form);
            dispatch(setCredentials({ user: res.data.user, token: res.data.token }));
            toast.success('Account created successfully!');
            navigate('/account');
        } catch (err: any) {
            const errors = err.response?.data?.errors;
            if (errors) {
                Object.values(errors).flat().forEach((msg: any) => toast.error(msg));
            } else {
                toast.error(err.response?.data?.message || 'Registration failed');
            }
        } finally {
            setLoading(false);
        }
    };

    const fields = [
        { name: 'name', label: 'Full Name', type: 'text', icon: <User size={18} />, placeholder: 'John Doe', full: true },
        { name: 'email', label: 'Email', type: 'email', icon: <Mail size={18} />, placeholder: 'you@example.com' },
        { name: 'phone', label: 'Phone (optional)', type: 'tel', icon: <Phone size={18} />, placeholder: '+91 98765 43210' },
        { name: 'password', label: 'Password', type: showPassword ? 'text' : 'password', icon: <Lock size={18} />, placeholder: '••••••••' },
        { name: 'password_confirmation', label: 'Confirm Password', type: showPassword ? 'text' : 'password', icon: <Lock size={18} />, placeholder: '••••••••' },
    ];

    return (
        <div style={{ minHeight: '70vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 'var(--space-2xl)' }}>
            <div className="card" style={{ width: '100%', maxWidth: 520, padding: 'var(--space-3xl)' }}>
                <h1 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: 'var(--space-xs)', textAlign: 'center' }}>Create Account</h1>
                <p style={{ color: 'var(--text-dim)', textAlign: 'center', marginBottom: 'var(--space-2xl)' }}>Join thousands of athletes and fitness enthusiasts</p>
                <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-lg)' }}>
                    {fields.map((f) => (
                        <div key={f.name} style={{ gridColumn: f.full ? '1 / -1' : undefined }}>
                            <label style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: 4, display: 'block' }}>{f.label}</label>
                            <div style={{ position: 'relative' }}>
                                <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-dim)' }}>{f.icon}</span>
                                <input className="input" type={f.type} name={f.name} value={(form as any)[f.name]} onChange={handleChange} placeholder={f.placeholder} style={{ width: '100%', paddingLeft: 40 }} required={f.name !== 'phone'} />
                            </div>
                        </div>
                    ))}
                    <div style={{ gridColumn: '1 / -1', display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                        <input type="checkbox" id="showPw" checked={showPassword} onChange={() => setShowPassword(!showPassword)} />
                        <label htmlFor="showPw" style={{ fontSize: '0.85rem', color: 'var(--text-dim)', cursor: 'pointer' }}>Show passwords</label>
                    </div>
                    <button className="btn btn-primary" type="submit" disabled={loading} style={{ gridColumn: '1 / -1', width: '100%', justifyContent: 'center', padding: 'var(--space-md)', fontSize: '1rem' }}>
                        {loading ? 'Creating account...' : 'Create Account'}
                    </button>
                </form>
                <p style={{ marginTop: 'var(--space-xl)', textAlign: 'center', color: 'var(--text-dim)', fontSize: '0.9rem' }}>
                    Already have an account? <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600 }}>Sign In</Link>
                </p>
            </div>
        </div>
    );
};

export default RegisterPage;
