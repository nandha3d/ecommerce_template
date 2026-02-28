import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, CheckCircle, ShieldQuestion, Send } from 'lucide-react';
import toast from 'react-hot-toast';
import SEO from '../../../components/seo/SEO';

const ForgotPasswordPage: React.FC = () => {
    const [email, setEmail] = useState('');
    const [sent, setSent] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1500));
        setLoading(false);
        setSent(true);
        toast.success('Reset link sent!');
    };

    return (
        <div className="sf-forgot-password-page">
            <SEO title="Forgot Password" />

            <div className="auth-card">
                <Link to="/login" className="back-to-login-top">
                    <ArrowLeft size={16} />
                    <span>Back to Login</span>
                </Link>

                {sent ? (
                    <div className="success-state">
                        <div className="success-icon-wrap">
                            <CheckCircle size={48} />
                        </div>
                        <h1>Check Your Email</h1>
                        <p>We've sent a password reset link to <br /><strong>{email}</strong></p>

                        <div className="info-box">
                            <p>Didn't receive the email? Check your spam folder or try again in a few minutes.</p>
                        </div>

                        <button className="btn-resend" onClick={() => setSent(false)}>
                            Try another email
                        </button>
                    </div>
                ) : (
                    <div className="form-state">
                        <div className="icon-header">
                            <ShieldQuestion size={40} strokeWidth={1.5} />
                        </div>
                        <h1>Forgot Password?</h1>
                        <p>No worries! Enter your email address and we'll send you a link to reset your password.</p>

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

                            <button className="btn-submit" type="submit" disabled={loading}>
                                {loading ? 'Sending...' : 'Send Reset Link'}
                                {!loading && <Send size={18} />}
                            </button>
                        </form>
                    </div>
                )}
            </div>

            <style>{`
                .sf-forgot-password-page { min-height: 80vh; display: flex; align-items: center; justify-content: center; padding: 2rem; background-color: var(--bg-main); }
                
                .auth-card { 
                    width: 100%; max-width: 480px; background-color: var(--bg-surface); 
                    border: 1px solid var(--border); border-radius: 2.5rem; padding: 3rem;
                    box-shadow: 0 40px 80px -20px rgba(0,0,0,0.1);
                    position: relative;
                }
                @media (max-width: 480px) { .auth-card { padding: 2rem; border-radius: 2rem; } }

                .back-to-login-top { display: flex; align-items: center; gap: 0.5rem; color: var(--text-muted); font-size: 0.8125rem; font-weight: 700; transition: color 0.2s; margin-bottom: 2.5rem; }
                .back-to-login-top:hover { color: var(--primary); }

                .icon-header { width: 64px; height: 64px; background: var(--bg-main); border: 1px solid var(--border); border-radius: 1.25rem; display: flex; align-items: center; justify-content: center; color: var(--primary); margin-bottom: 2rem; }

                h1 { font-size: 2rem; font-weight: 900; color: var(--text-main); margin-bottom: 0.75rem; letter-spacing: -0.02em; }
                p { font-size: 0.9375rem; color: var(--text-muted); line-height: 1.6; margin-bottom: 2rem; }

                .auth-form { display: flex; flex-direction: column; gap: 1.5rem; }
                .form-group { display: flex; flex-direction: column; gap: 0.5rem; }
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

                .btn-submit {
                    height: 3.5rem; display: flex; align-items: center; justify-content: center; gap: 1rem;
                    background-color: var(--primary); color: white; border-radius: var(--radius-xl);
                    font-size: 1rem; font-weight: 800; transition: all 0.2s;
                    box-shadow: 0 15px 30px -5px rgba(19, 127, 236, 0.4);
                }
                .btn-submit:hover { transform: translateY(-2px); box-shadow: 0 20px 40px -5px rgba(19, 127, 236, 0.5); }
                .btn-submit:disabled { opacity: 0.7; transform: none; box-shadow: none; cursor: not-allowed; }

                /* Success State */
                .success-state { text-align: center; }
                .success-icon-wrap { width: 80px; height: 80px; background: rgba(16, 185, 129, 0.1); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: #10b981; margin: 0 auto 2rem; }
                
                .info-box { background: var(--bg-main); border: 1px solid var(--border); border-radius: var(--radius-lg); padding: 1.25rem; margin-bottom: 2rem; }
                .info-box p { margin-bottom: 0; font-size: 0.8125rem; }

                .btn-resend { background: none; border: none; color: var(--primary); font-weight: 800; font-size: 0.875rem; cursor: pointer; transition: opacity 0.2s; }
                .btn-resend:hover { opacity: 0.8; text-decoration: underline; }
            `}</style>
        </div>
    );
};

export default ForgotPasswordPage;
