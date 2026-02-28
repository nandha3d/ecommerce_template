import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import {
    Eye,
    EyeOff,
    Mail,
    Lock,
    ArrowRight,
    ShieldCheck,
    UserCheck,
    ArrowLeft,
    LogIn
} from 'lucide-react';
import { setCredentials } from '../../../store/authSlice';
import authService from '../../../services/authService';
import toast from 'react-hot-toast';
import SEO from '../../../components/seo/SEO';

const LoginPage: React.FC = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await authService.login(email, password);
            dispatch(setCredentials({ user: res.data.user, token: res.data.token }));
            toast.success('Welcome back!');
            navigate('/account');
        } catch (err: any) {
            toast.error(err.response?.data?.message || 'Invalid credentials');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="sf-login-page">
            <SEO title="Sign In" />

            <div className="login-container">
                <div className="login-visual">
                    <div className="visual-content">
                        <div className="brand-logo-large">
                            <ShieldCheck size={48} strokeWidth={1.5} />
                        </div>
                        <h2>Premium Supplement Experience</h2>
                        <p>Access your personalized dashboard, track orders, and manage your health journey with ShopKart.</p>

                        <div className="feature-list">
                            <div className="feature-item">
                                <div className="dot"></div>
                                <span>Exclusive member-only deals</span>
                            </div>
                            <div className="feature-item">
                                <div className="dot"></div>
                                <span>Fast 1-click checkout</span>
                            </div>
                            <div className="feature-item">
                                <div className="dot"></div>
                                <span>Health & fitness tracking</span>
                            </div>
                        </div>
                    </div>
                    <div className="visual-overlay"></div>
                </div>

                <div className="login-form-side">
                    <div className="form-inner">
                        <Link to="/" className="back-home">
                            <ArrowLeft size={16} />
                            <span>Back to Store</span>
                        </Link>

                        <div className="form-header">
                            <h1>Welcome Back</h1>
                            <p>Enter your credentials to access your account.</p>
                        </div>

                        <form onSubmit={handleSubmit} className="auth-form">
                            <div className="form-group">
                                <label>Email Address</label>
                                <div className="input-field">
                                    <Mail size={18} />
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="you@example.com"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="form-group">
                                <div className="label-row">
                                    <label>Password</label>
                                    <Link to="/forgot-password" id="forgot-link">Forgot password?</Link>
                                </div>
                                <div className="input-field">
                                    <Lock size={18} />
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="••••••••"
                                        required
                                    />
                                    <button
                                        type="button"
                                        className="eye-toggle"
                                        onClick={() => setShowPassword(!showPassword)}
                                    >
                                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>
                            </div>

                            <button className="btn-signin" type="submit" disabled={loading}>
                                {loading ? (
                                    <>
                                        <div className="loader-small"></div>
                                        <span>Signing in...</span>
                                    </>
                                ) : (
                                    <>
                                        <span>Sign In</span>
                                        <LogIn size={20} />
                                    </>
                                )}
                            </button>
                        </form>

                        <div className="form-footer">
                            <p>Don't have an account? <Link to="/register">Create Account</Link></p>
                        </div>
                    </div>
                </div>
            </div>

            <style>{`
                .sf-login-page { min-height: 100vh; background-color: var(--bg-main); display: flex; align-items: center; justify-content: center; }
                
                .login-container { 
                    max-width: 1100px; width: 100%; min-height: 700px; 
                    background-color: var(--bg-surface); border: 1px solid var(--border); 
                    border-radius: 2.5rem; overflow: hidden; display: flex;
                    box-shadow: 0 50px 100px -20px rgba(0,0,0,0.15);
                    margin: 2rem;
                }
                @media (max-width: 900px) { .login-container { flex-direction: column; max-width: 500px; min-height: auto; } }

                .login-visual { 
                    flex: 1; position: relative; padding: 4rem; 
                    background: linear-gradient(135deg, var(--primary) 0%, #0a4fa1 100%);
                    color: white; display: flex; flex-direction: column; justify-content: center;
                }
                @media (max-width: 900px) { .login-visual { display: none; } }
                
                .visual-content { position: relative; z-index: 2; max-width: 400px; }
                .brand-logo-large { width: 80px; height: 80px; background: rgba(255,255,255,0.1); border-radius: 1.5rem; display: flex; align-items: center; justify-content: center; margin-bottom: 2rem; border: 1px solid rgba(255,255,255,0.2); backdrop-filter: blur(10px); }
                .visual-content h2 { font-size: 2.25rem; font-weight: 900; line-height: 1.1; margin-bottom: 1.5rem; }
                .visual-content p { font-size: 1.125rem; opacity: 0.8; line-height: 1.6; margin-bottom: 3rem; }
                
                .feature-list { display: flex; flex-direction: column; gap: 1rem; }
                .feature-item { display: flex; align-items: center; gap: 1rem; font-weight: 600; font-size: 0.9375rem; }
                .feature-item .dot { width: 8px; height: 8px; border-radius: 50%; background-color: rgba(255,255,255,0.4); }

                .login-form-side { flex: 1; padding: 4rem; display: flex; align-items: center; justify-content: center; background-color: var(--bg-surface); }
                @media (max-width: 640px) { .login-form-side { padding: 2rem; } }
                
                .form-inner { width: 100%; max-width: 360px; display: flex; flex-direction: column; gap: 2.5rem; }
                
                .back-home { display: flex; align-items: center; gap: 0.5rem; color: var(--text-muted); font-size: 0.875rem; font-weight: 600; transition: color 0.2s; }
                .back-home:hover { color: var(--primary); }

                .form-header h1 { font-size: 2.25rem; font-weight: 900; color: var(--text-main); margin-bottom: 0.5rem; letter-spacing: -0.02em; }
                .form-header p { font-size: 0.9375rem; color: var(--text-muted); }

                .auth-form { display: flex; flex-direction: column; gap: 1.5rem; }
                .form-group { display: flex; flex-direction: column; gap: 0.625rem; }
                .label-row { display: flex; justify-content: space-between; align-items: center; }
                .form-group label { font-size: 0.8125rem; font-weight: 700; color: var(--text-secondary); }
                #forgot-link { font-size: 0.8125rem; font-weight: 700; color: var(--primary); transition: opacity 0.2s; }
                #forgot-link:hover { opacity: 0.8; }

                .input-field { 
                    display: flex; align-items: center; gap: 0.75rem; 
                    background-color: var(--bg-main); border: 1px solid var(--border); 
                    border-radius: var(--radius-xl); padding: 0 1.25rem; height: 3.5rem;
                    transition: all 0.2s;
                }
                .input-field:focus-within { border-color: var(--primary); box-shadow: 0 0 0 4px rgba(19, 127, 236, 0.1); }
                .input-field svg { color: var(--text-muted); flex-shrink: 0; }
                .input-field input { background: transparent; border: none; font-size: 1rem; color: var(--text-main); width: 100%; outline: none; }
                .eye-toggle { background: none; border: none; color: var(--text-muted); padding: 0; display: flex; cursor: pointer; }

                .btn-signin {
                    height: 3.5rem; display: flex; align-items: center; justify-content: center; gap: 1rem;
                    background-color: var(--primary); color: white; border-radius: var(--radius-xl);
                    font-size: 1rem; font-weight: 800; transition: all 0.2s; margin-top: 1rem;
                    box-shadow: 0 15px 30px -5px rgba(19, 127, 236, 0.4);
                }
                .btn-signin:hover { transform: translateY(-2px); box-shadow: 0 20px 40px -5px rgba(19, 127, 236, 0.5); }
                .btn-signin:disabled { opacity: 0.7; transform: none; box-shadow: none; cursor: not-allowed; }

                .form-footer { text-align: center; }
                .form-footer p { font-size: 0.9375rem; color: var(--text-muted); }
                .form-footer a { color: var(--primary); font-weight: 800; }

                .loader-small { width: 18px; height: 18px; border: 2px solid rgba(255,255,255,0.3); border-top-color: white; border-radius: 50%; animation: spin 0.8s linear infinite; }
                @keyframes spin { to { transform: rotate(360deg); } }
            `}</style>
        </div>
    );
};

export default LoginPage;
