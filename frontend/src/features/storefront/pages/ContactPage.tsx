import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send, Clock, MessageCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { useGlobalization } from '../../../context/GlobalizationContext';
import SEO from '../../../components/seo/SEO';

const ContactPage: React.FC = () => {
    const { site } = useGlobalization();
    const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setForm({ ...form, [e.target.name]: e.target.value });
    const handleSubmit = (e: React.FormEvent) => { e.preventDefault(); toast.success('Message sent! We\'ll respond within 24 hours.'); setForm({ name: '', email: '', subject: '', message: '' }); };

    return (
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: 'var(--space-3xl) var(--space-xl)' }}>
            <SEO
                title="Contact Us"
                description={`Get in touch with ${site.name}. We're here to help!`}
            />
            <div style={{ textAlign: 'center', marginBottom: 'var(--space-3xl)' }}>
                <h1 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: 'var(--space-md)' }}>Get in Touch</h1>
                <p style={{ color: 'var(--text-dim)', fontSize: '1.1rem' }}>We're here to help. Reach out anytime!</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--space-xl)', marginBottom: 'var(--space-3xl)' }}>
                {[
                    { icon: <Mail size={24} />, title: 'Email', info: `support@${site.name.toLowerCase().replace(/\s+/g, '')}.com`, sub: 'Reply within 24h' },
                    { icon: <Phone size={24} />, title: 'Phone', info: '+91 98765 43210', sub: 'Mon-Sat, 9am-6pm IST' },
                    { icon: <MapPin size={24} />, title: 'Address', info: 'Chennai, Tamil Nadu', sub: 'India 600001' },
                ].map((c) => (
                    <div key={c.title} className="card" style={{ padding: 'var(--space-2xl)', textAlign: 'center' }}>
                        <div style={{ color: 'var(--primary)', marginBottom: 'var(--space-md)' }}>{c.icon}</div>
                        <h3 style={{ fontWeight: 700, marginBottom: 'var(--space-xs)' }}>{c.title}</h3>
                        <p style={{ fontWeight: 600, marginBottom: 'var(--space-xs)' }}>{c.info}</p>
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-dim)' }}>{c.sub}</p>
                    </div>
                ))}
            </div>

            <div className="card" style={{ maxWidth: 700, margin: '0 auto', padding: 'var(--space-2xl)' }}>
                <h2 style={{ fontWeight: 700, marginBottom: 'var(--space-xl)', display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}><MessageCircle size={22} /> Send a Message</h2>
                <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-lg)' }}>
                    <div><label style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: 4, display: 'block' }}>Name *</label><input className="input" name="name" value={form.name} onChange={handleChange} style={{ width: '100%' }} required /></div>
                    <div><label style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: 4, display: 'block' }}>Email *</label><input className="input" name="email" type="email" value={form.email} onChange={handleChange} style={{ width: '100%' }} required /></div>
                    <div style={{ gridColumn: '1 / -1' }}><label style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: 4, display: 'block' }}>Subject</label><select className="input" name="subject" value={form.subject} onChange={handleChange} style={{ width: '100%' }}><option>General Inquiry</option><option>Order Support</option><option>Product Question</option><option>Returns & Refunds</option><option>Partnership</option></select></div>
                    <div style={{ gridColumn: '1 / -1' }}><label style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: 4, display: 'block' }}>Message *</label><textarea className="input" name="message" value={form.message} onChange={handleChange} rows={5} style={{ width: '100%', resize: 'vertical' }} required /></div>
                    <button className="btn btn-primary" type="submit" style={{ gridColumn: '1 / -1', justifyContent: 'center', padding: 'var(--space-md)', display: 'flex', alignItems: 'center', gap: 'var(--space-xs)' }}><Send size={16} /> Send Message</button>
                </form>
            </div>
        </div>
    );
};

export default ContactPage;
