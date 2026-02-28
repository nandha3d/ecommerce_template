import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import {
    Eye,
    EyeOff,
    User,
    Mail,
    Lock,
    Phone,
    ArrowLeft,
    UserPlus,
    ShieldCheck,
    ArrowRight,
    CheckCircle2
} from 'lucide-react';
import { setCredentials } from '../../../store/authSlice';
import authService from '../../../services/authService';
import toast from 'react-hot-toast';
import SEO from '../../../components/seo/SEO';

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

    return (
        <div className="sf-register-page">
            <SEO title="Create Account" />

            <div className="register-container">
                <div className="register-visual">
                    <div className="visual-content">
                        <div className="brand-badge">
                            <UserPlus size={40} strokeWidth={1.5} />
                        </div>
                        <h2>Join the ShopKart Community</h2>
                        <p>Unlock premium benefits, track your fitness supplements, and enjoy 1-click checkout.</p>

                        <div className="benefit-grid">
                            {[
                                'Priority Shipping',
                                'Exclusive Rewards',
                                'Expert Nutrition Advice',
                                'Order History Tracking'
                            ].map((benefit) => (
                                <div key={benefit} className="benefit-item">
                                    <CheckCircle2 size={16} className="text-white" />
                                    <span>{benefit}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="register-form-side">
                    <div className="form-inner">
                        <Link to="/" className="back-link">
                            <ArrowLeft size={16} />
                            <span>Back to Store</span>
                        </Link>

                        <div className="form-header">
                            <h1>Create Account</h1>
                            <p>Fill in your details to get started.</p>
                        </div>

                        <form onSubmit={handleSubmit} className="auth-form-grid">
                            <div className="form-group full-width">
                                <label>Full Name</label>
                                <div className="input-field">
                                    <User size={18} />
                                    <input
                                        type="text"
                                        name="name"
                                        value={form.name}
                                        onChange={handleChange}
                                        placeholder="John Doe"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="form-group">
                                <label>Email Address</label>
                                <div className="input-field">
                                    <Mail size={18} />
                                    <input
                                        type="email"
                                        name="email"
                                        value={form.email}
                                        onChange={handleChange}
                                        placeholder="john@example.com"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="form-group">
                                <label>Phone (Optional)</label>
                                <div className="input-field">
                                    <Phone size={18} />
                                    <input
                                        type="tel"
                                        name="phone"
                                        value={form.phone}
                                        onChange={handleChange}
                                        placeholder="+1 555 0000"
                                    />
                                </div>
                            </div>

                            <div className="form-group">
                                <label>Password</label>
                                <div className="input-field">
                                    <Lock size={18} />
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        name="password"
                                        value={form.password}
                                        onChange={handleChange}
                                        placeholder="••••••••"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="form-group">
                                <label>Confirm Password</label>
                                <div className="input-field">
                                    <Lock size={18} />
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        name="password_confirmation"
                                        value={form.password_confirmation}
                                        onChange={handleChange}
                                        placeholder="••••••••"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="form-options full-width">
                                <label className="custom-checkbox">
                                    <input
                                        type="checkbox"
                                        checked={showPassword}
                                        onChange={() => setShowPassword(!showPassword)}
                                    />
                                    <span className="checkmark"></span>
                                    <span className="label-text">Show passwords</span>
                                </label>
                            </div>

                            <button className="btn-register full-width" type="submit" disabled={loading}>
                                {loading ? 'Creating Account...' : 'Create Account'}
                                {!loading && <ArrowRight size={20} />}
                            </button>
                        </form>

                        <div className="form-footer">
                            <p>Already have an account? <Link to="/login">Sign In</Link></p>
                        </div>
                    </div>
                </div>
            </div>

            <style>{`
                .sf-register-page { min-height: 100vh; background-color: var(--bg-main); display: flex; align-items: center; justify-content: center; padding: 2rem; }
                
                .register-container { 
                    max-width: 1200px; width: 100%; min-height: 800px;
                    background-color: var(--bg-surface); border: 1px solid var(--border);
                    border-radius: 3rem; overflow: hidden; display: flex;
                    box-shadow: 0 50px 100px -20px rgba(0,0,0,0.15);
                }
                @media (max-width: 1024px) { .register-container { flex-direction: column; max-width: 600px; min-height: auto; } }

                .register-visual {
                    flex: 1; padding: 4rem; position: relative;
                    background: linear-gradient(135deg, #0a4fa1 0%, var(--primary) 100%);
                    color: white; display: flex; flex-direction: column; justify-content: center;
                }
                @media (max-width: 1024px) { .register-visual { display: none; } }

                .visual-content { position: relative; z-index: 2; max-width: 440px; }
                .brand-badge { width: 72px; height: 72px; background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.2); border-radius: 1.25rem; display: flex; align-items: center; justify-content: center; margin-bottom: 2rem; }
                .visual-content h2 { font-size: 2.75rem; font-weight: 900; line-height: 1.1; margin-bottom: 1.5rem; letter-spacing: -0.02em; }
                .visual-content p { font-size: 1.125rem; opacity: 0.8; line-height: 1.6; margin-bottom: 3.5rem; }

                .benefit-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; }
                .benefit-item { display: flex; align-items: center; gap: 0.75rem; font-weight: 600; font-size: 0.875rem; }

                .register-form-side { flex: 1.2; padding: 4rem; background-color: var(--bg-surface); display: flex; align-items: center; justify-content: center; }
                @media (max-width: 640px) { .register-form-side { padding: 2rem; } }

                .form-inner { width: 100%; max-width: 500px; display: flex; flex-direction: column; gap: 2.5rem; }
                
                .back-link { display: flex; align-items: center; gap: 0.5rem; color: var(--text-muted); font-size: 0.875rem; font-weight: 600; transition: color 0.2s; width: fit-content; }
                .back-link:hover { color: var(--primary); }

                .form-header h1 { font-size: 2.5rem; font-weight: 900; color: var(--text-main); margin-bottom: 0.5rem; letter-spacing: -0.02em; }
                .form-header p { color: var(--text-muted); font-size: 0.9375rem; }

                .auth-form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; }
                @media (max-width: 640px) { .auth-form-grid { grid-template-columns: 1fr; } }
                
                .form-group { display: flex; flex-direction: column; gap: 0.5rem; }
                .form-group.full-width { grid-column: 1 / -1; }
                .form-group label { font-size: 0.8125rem; font-weight: 700; color: var(--text-secondary); }

                .input-field {
                    display: flex; align-items: center; gap: 0.75rem;
                    background-color: var(--bg-main); border: 1px solid var(--border);
                    border-radius: var(--radius-xl); padding: 0 1.25rem; height: 3.5rem;
                    transition: all 0.2s;
                }
                .input-field:focus-within { border-color: var(--primary); box-shadow: 0 0 0 4px rgba(19, 127, 236, 0.1); }
                .input-field svg { color: var(--text-muted); flex-shrink: 0; }
                .input-field input { background: transparent; border: none; font-size: 1rem; color: var(--text-main); width: 100%; outline: none; }

                .form-options { display: flex; align-items: center; margin-top: 0.5rem; }
                .custom-checkbox { display: flex; align-items: center; gap: 0.75rem; cursor: pointer; position: relative; }
                .custom-checkbox input { opacity: 0; width: 0; height: 0; position: absolute; }
                .checkmark { width: 18px; height: 18px; border: 2px solid var(--border); border-radius: 4px; display: inline-block; position: relative; transition: all 0.2s; }
                .custom-checkbox input:checked + .checkmark { background-color: var(--primary); border-color: var(--primary); }
                .custom-checkbox .checkmark:after { content: ""; position: absolute; display: none; left: 5px; top: 1px; width: 5px; height: 10px; border: solid white; border-width: 0 2px 2px 0; transform: rotate(45deg); }
                .custom-checkbox input:checked + .checkmark:after { display: block; }
                .label-text { font-size: 0.875rem; font-weight: 600; color: var(--text-muted); }

                .btn-register {
                    grid-column: 1 / -1; height: 3.75rem; display: flex; align-items: center; justify-content: center; gap: 1rem;
                    background-color: var(--primary); color: white; border-radius: var(--radius-xl);
                    font-size: 1rem; font-weight: 800; transition: all 0.2s; margin-top: 1rem;
                    box-shadow: 0 15px 30px -5px rgba(19, 127, 236, 0.4);
                }
                .btn-register:hover { transform: translateY(-2px); box-shadow: 0 20px 40px -5px rgba(19, 127, 236, 0.5); }
                .btn-register:disabled { opacity: 0.7; transform: none; box-shadow: none; cursor: not-allowed; }

                .form-footer { text-align: center; }
                .form-footer p { font-size: 0.9375rem; color: var(--text-muted); }
                .form-footer a { color: var(--primary); font-weight: 800; }
            `}</style>
        </div>
    );
};

export default RegisterPage;
