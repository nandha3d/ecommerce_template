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
            <div className="flex-center min-h-[400px]">
                <Loader2 className="animate-spin text-primary" size={40} />
            </div>
        );
    }

    if (error || !page) {
        return (
            <div className="flex-center flex-col gap-6 min-h-[400px] text-center px-4">
                <div className="w-20 h-20 bg-error/10 rounded-full flex items-center justify-center text-error">
                    <AlertCircle size={40} />
                </div>
                <div className="space-y-2">
                    <h2 className="text-2xl font-bold">Page Not Found</h2>
                    <p className="text-text-dim max-w-md mx-auto">
                        The page you are looking for might have been removed, had its name changed, or is temporarily unavailable.
                    </p>
                </div>
                <Link to="/" className="btn btn-primary px-8">
                    Return Home
                </Link>
            </div>
        );
    }

    return (
        <div className="animate-in fade-in duration-500">
            <SEO
                title={page.meta_title || page.title}
                description={page.meta_description}
                keywords={page.meta_keywords}
            />

            {/* Breadcrumbs or Back Link */}
            <div className="container-custom py-6">
                <Link to="/" className="flex items-center gap-2 text-text-dim hover:text-primary transition-colors text-sm font-medium">
                    <ChevronLeft size={16} />
                    Back to Home
                </Link>
            </div>

            <article className={`pb-24 ${page.template === 'full-width' ? '' : 'container-custom'}`}>
                {/* Header */}
                <header className="mb-12">
                    <h1 className="text-4xl md:text-5xl font-extrabold mb-4">{page.title}</h1>
                    {page.published_at && (
                        <p className="text-text-dim text-sm italic">
                            Last updated: {new Date(page.published_at).toLocaleDateString()}
                        </p>
                    )}
                    <div className="h-1.5 w-24 bg-primary rounded-full mt-6 shadow-sm shadow-primary/20"></div>
                </header>

                {/* Content */}
                <div
                    className="prose prose-lg dark:prose-invert max-w-none 
                               prose-headings:font-extrabold prose-headings:text-foreground
                               prose-p:text-text-secondary prose-p:leading-relaxed
                               prose-strong:text-foreground prose-strong:font-bold
                               prose-img:rounded-2xl prose-img:shadow-xl
                               prose-a:text-primary prose-a:no-underline hover:prose-a:underline"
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
