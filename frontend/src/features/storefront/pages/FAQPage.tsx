import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Search, HelpCircle } from 'lucide-react';
import { useGlobalization } from '../../../context/GlobalizationContext';

const FAQPage: React.FC = () => {
    const { formatPrice } = useGlobalization();
    const [openIndex, setOpenIndex] = useState<number | null>(null);
    const [search, setSearch] = useState('');
    const [activeCategory, setActiveCategory] = useState('All');

    const faqs = [
        { cat: 'Orders', q: 'How do I track my order?', a: 'You can track your order using the order number on our Track Order page. You\'ll also receive tracking updates via email.' },
        { cat: 'Orders', q: 'Can I cancel or modify my order?', a: 'Orders can be cancelled within 1 hour of placing them. Contact support for modifications after that window.' },
        { cat: 'Shipping', q: 'What are the shipping charges?', a: `Shipping is FREE on orders above ${formatPrice(500)}. Below that, a flat ${formatPrice(50)} shipping fee applies.` },
        { cat: 'Shipping', q: 'How long does delivery take?', a: 'Standard delivery takes 3-7 business days. Express delivery is available in metro cities (1-3 days).' },
        { cat: 'Returns', q: 'What is the return policy?', a: 'We accept returns within 7 days of delivery for unopened products. Defective products can be returned anytime within 30 days.' },
        { cat: 'Returns', q: 'How do refunds work?', a: 'Refunds are processed within 5-7 business days after we receive and inspect the returned product.' },
        { cat: 'Products', q: 'Are your supplements safe?', a: 'All our products are lab-tested, FSSAI approved, and manufactured in GMP-certified facilities.' },
        { cat: 'Products', q: 'Do you have a subscription option?', a: 'Yes! Subscribe & Save gives you 10-15% off recurring orders, delivered at your chosen frequency.' },
    ];

    const categories = ['All', ...Array.from(new Set(faqs.map((f) => f.cat)))];
    const filtered = faqs.filter((f) => (activeCategory === 'All' || f.cat === activeCategory) && (f.q.toLowerCase().includes(search.toLowerCase()) || f.a.toLowerCase().includes(search.toLowerCase())));

    return (
        <div style={{ maxWidth: '800px', margin: '0 auto', padding: 'var(--space-3xl) var(--space-xl)' }}>
            <div style={{ textAlign: 'center', marginBottom: 'var(--space-2xl)' }}>
                <HelpCircle size={40} style={{ color: 'var(--primary)', marginBottom: 'var(--space-md)' }} />
                <h1 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: 'var(--space-md)' }}>Frequently Asked Questions</h1>
                <p style={{ color: 'var(--text-dim)', fontSize: '1.1rem' }}>Find answers to common questions</p>
            </div>

            <div style={{ position: 'relative', marginBottom: 'var(--space-xl)' }}>
                <Search size={18} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-dim)' }} />
                <input className="input" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search FAQs..." style={{ width: '100%', paddingLeft: 42 }} />
            </div>

            <div style={{ display: 'flex', gap: 'var(--space-sm)', marginBottom: 'var(--space-xl)', flexWrap: 'wrap' }}>
                {categories.map((c) => (
                    <button key={c} onClick={() => setActiveCategory(c)} className={activeCategory === c ? 'btn btn-primary' : 'btn btn-ghost'} style={{ padding: 'var(--space-xs) var(--space-lg)', borderRadius: 'var(--radius-full)', fontSize: '0.85rem' }}>{c}</button>
                ))}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
                {filtered.map((faq, i) => (
                    <div key={i} className="card" style={{ overflow: 'hidden' }}>
                        <button onClick={() => setOpenIndex(openIndex === i ? null : i)} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', padding: 'var(--space-lg)', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left' }}>
                            <span style={{ fontWeight: 600 }}>{faq.q}</span>
                            {openIndex === i ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                        </button>
                        {openIndex === i && <div style={{ padding: '0 var(--space-lg) var(--space-lg)', color: 'var(--text-dim)', lineHeight: 1.7 }}>{faq.a}</div>}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default FAQPage;
