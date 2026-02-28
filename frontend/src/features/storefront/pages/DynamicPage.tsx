import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { shopService } from '../../../services/shopService';
import SEO from '../../../components/seo/SEO';
import { Loader2, AlertCircle, ChevronLeft } from 'lucide-react';

const DynamicPage: React.FC = () => {
    const { slug } = useParams<{ slug: string }>();

    const { data: pageData, isLoading, error } = useQuery({
        queryKey: ['page', slug],
        queryFn: () => shopService.getPage(slug!),
        enabled: !!slug,
    });

    const page = pageData?.data?.data;

    if (isLoading) {
        return (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '400px' }}>
                <div className="spinner" style={{ width: '80px', height: '80px', borderTopColor: 'var(--primary)' }} />
            </div>
        );
    }

    if (error || !page) {
        return (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '400px', gap: 'var(--space-md)' }}>
                <div style={{ padding: 'var(--space-xl)', background: 'var(--error-bg)', borderRadius: 'var(--radius-full)' }}>
                    <AlertCircle size={48} style={{ color: 'var(--error)' }} />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
                    <h2 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Page Not Found</h2>
                    <p style={{ color: 'var(--text-muted)' }}>
                        The page you are looking for might have been removed, had its name changed, or is temporarily unavailable.
                    </p>
                </div>
                <Link to="/" className="btn btn-primary" style={{ padding: 'var(--space-sm) var(--space-xl)' }}>
                    Return Home
                </Link>
            </div>
        );
    }

    return (
        <div className="animate-fade-in" style={{ animationDuration: '0.5s' }}>
            <SEO
                title={page.meta_title || page.title}
                description={page.meta_description}
                keywords={page.meta_keywords}
            />

            {/* Breadcrumbs or Back Link */}
            <div style={{ maxWidth: '1200px', margin: '0 auto', padding: 'var(--space-lg) var(--space-md)' }}>
                <Link to="/" className="btn-link" style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--space-xs)', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                    <ChevronLeft size={16} />
                    Back to Home
                </Link>
            </div>

            <article style={{ paddingBottom: 'var(--space-4xl)', maxWidth: page.template === 'full-width' ? '100%' : '1200px', margin: '0 auto', padding: '0 var(--space-md)' }}>
                {/* Header */}
                <header style={{ marginBottom: 'var(--space-3xl)' }}>
                    <h1 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: 'var(--space-md)' }}>{page.title}</h1>
                    {page.published_at && (
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', fontStyle: 'italic' }}>
                            Last updated: {new Date(page.published_at).toLocaleDateString()}
                        </p>
                    )}
                    <div style={{ height: '6px', width: '96px', background: 'var(--primary)', borderRadius: 'var(--radius-full)', marginTop: 'var(--space-lg)', boxShadow: '0 4px 6px rgba(var(--primary-h), var(--primary-s), var(--primary-l), 0.2)' }}></div>
                </header>

                {/* Content Area */}
                <div
                    className="dynamic-content"
                    style={{ lineHeight: 1.8, fontSize: '1.1rem', color: 'var(--text-secondary)' }}
                    dangerouslySetInnerHTML={{ __html: page.content }}
                />
            </article>

            {/* Structured Data for WebPage */}
            <script type="application/ld+json">
                {JSON.stringify({
                    "@context": "https://schema.org",
                    "@type": "WebPage",
                    "name": page.title,
                    "description": page.meta_description,
                    "url": window.location.href,
                    "mainEntityOfPage": {
                        "@type": "WebPage",
                        "@id": window.location.href
                    }
                })}
            </script>
        </div>
    );
};

export default DynamicPage;
