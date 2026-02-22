import React from 'react';
import { Helmet } from 'react-helmet-async';

interface SEOProps {
    title?: string;
    description?: string;
    canonicalUrl?: string;
    ogImage?: string;
    ogType?: 'website' | 'article' | 'product';
    twitterCard?: 'summary' | 'summary_large_image';
    noIndex?: boolean;
    structuredData?: Record<string, unknown> | Record<string, unknown>[];
    keywords?: string;
}

const SEO: React.FC<SEOProps> = ({
    title,
    description,
    canonicalUrl,
    ogImage,
    ogType = 'website',
    twitterCard = 'summary_large_image',
    noIndex = false,
    structuredData,
    keywords,
}) => {
    const siteName = import.meta.env.VITE_SITE_NAME || 'Supplement E-Commerce';
    const siteUrl = import.meta.env.VITE_SITE_URL || window.location.origin;
    const defaultOgImage = import.meta.env.VITE_DEFAULT_OG_IMAGE || '/og-default.png';

    const fullTitle = title ? `${title} | ${siteName}` : siteName;
    const metaDescription = description || 'Premium supplements for your health and performance.';
    const currentUrl = canonicalUrl || window.location.href;
    const metaImage = ogImage ? (ogImage.startsWith('http') ? ogImage : `${siteUrl}${ogImage}`) : `${siteUrl}${defaultOgImage}`;

    return (
        <Helmet>
            {/* Standard metadata tags */}
            <title>{fullTitle}</title>
            <meta name="description" content={metaDescription} />
            {keywords && <meta name="keywords" content={keywords} />}
            {noIndex && <meta name="robots" content="noindex,nofollow" />}
            <link rel="canonical" href={currentUrl} />

            {/* Open Graph tags */}
            <meta property="og:site_name" content={siteName} />
            <meta property="og:title" content={title || siteName} />
            <meta property="og:description" content={metaDescription} />
            <meta property="og:url" content={currentUrl} />
            <meta property="og:type" content={ogType} />
            <meta property="og:image" content={metaImage} />

            {/* Twitter Card tags */}
            <meta name="twitter:card" content={twitterCard} />
            <meta name="twitter:title" content={title || siteName} />
            <meta name="twitter:description" content={metaDescription} />
            <meta name="twitter:image" content={metaImage} />

            {/* Structured Data */}
            {structuredData && (
                <script type="application/ld+json">
                    {JSON.stringify(structuredData)}
                </script>
            )}
        </Helmet>
    );
};

export default SEO;
