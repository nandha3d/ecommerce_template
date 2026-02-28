import React from 'react';
import { Users, Award, Truck, Shield, Heart, Zap } from 'lucide-react';
import SEO from '../../../components/seo/SEO';
import { useGlobalization } from '../../../context/GlobalizationContext';

const AboutPage: React.FC = () => {
    const { site } = useGlobalization();
    const values = [
        { icon: <Award size={28} />, title: 'Quality First', desc: 'Every product is lab-tested and certified for purity and potency.' },
        { icon: <Heart size={28} />, title: 'Customer Love', desc: 'We go above and beyond to ensure your satisfaction.' },
        { icon: <Zap size={28} />, title: 'Innovation', desc: 'Continuously researching and developing breakthrough formulations.' },
        { icon: <Shield size={28} />, title: 'Transparency', desc: 'Full ingredient disclosure with no proprietary blends.' },
    ];

    return (
        <div>
            <SEO
                title="About Us"
                description={`Learn more about ${site.name}. ${site.tagline}`}
            />
            <section style={{ background: 'linear-gradient(135deg, hsl(var(--primary-h), var(--primary-s), 15%), hsl(var(--primary-h), var(--primary-s), 30%))', color: 'white', padding: 'var(--space-3xl) var(--space-xl)', textAlign: 'center' }}>
                <div style={{ maxWidth: '800px', margin: '0 auto' }}>
                    <h1 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: 'var(--space-lg)' }}>Our Story</h1>
                    <p style={{ fontSize: '1.15rem', lineHeight: 1.8, opacity: 0.9 }}>We started with a simple mission: to provide athletes and fitness enthusiasts with supplements they can trust. No fillers, no gimmicks — just science-backed nutrition that works.</p>
                </div>
            </section>

            {/* Stats */}
            <section style={{ maxWidth: '1200px', margin: '0 auto', padding: 'var(--space-3xl) var(--space-xl)' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 'var(--space-xl)', textAlign: 'center' }}>
                    {[{ num: '50K+', label: 'Happy Customers' }, { num: '200+', label: 'Products' }, { num: '99.9%', label: 'Purity Tested' }, { num: '5★', label: 'Avg Rating' }].map((s) => (
                        <div key={s.label} className="card" style={{ padding: 'var(--space-xl)' }}>
                            <p style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--primary)' }}>{s.num}</p>
                            <p style={{ color: 'var(--text-dim)', fontWeight: 600 }}>{s.label}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Values */}
            <section style={{ backgroundColor: 'var(--bg-card)', padding: 'var(--space-3xl) var(--space-xl)' }}>
                <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
                    <h2 style={{ fontSize: '2rem', fontWeight: 800, textAlign: 'center', marginBottom: 'var(--space-2xl)' }}>What Drives Us</h2>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 'var(--space-xl)' }}>
                        {values.map((v) => (
                            <div key={v.title} className="card" style={{ padding: 'var(--space-2xl)', textAlign: 'center' }}>
                                <div style={{ color: 'var(--primary)', marginBottom: 'var(--space-md)' }}>{v.icon}</div>
                                <h3 style={{ fontWeight: 700, marginBottom: 'var(--space-sm)' }}>{v.title}</h3>
                                <p style={{ color: 'var(--text-dim)', lineHeight: 1.6 }}>{v.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Team */}
            <section style={{ maxWidth: '800px', margin: '0 auto', padding: 'var(--space-3xl) var(--space-xl)', textAlign: 'center' }}>
                <Users size={40} style={{ color: 'var(--primary)', marginBottom: 'var(--space-lg)' }} />
                <h2 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: 'var(--space-lg)' }}>A Team of Experts</h2>
                <p style={{ color: 'var(--text-dim)', lineHeight: 1.8, fontSize: '1.05rem' }}>Our team includes certified nutritionists, sports scientists, and former athletes who understand what it takes to perform at your best. Every product is formulated with purpose and backed by peer-reviewed research.</p>
            </section>
        </div>
    );
};

export default AboutPage;
