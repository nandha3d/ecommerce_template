import { Helmet } from 'react-helmet-async'

interface SEOProps {
    title?: string
    description?: string
    canonicalUrl?: string
    ogImage?: string
    ogType?: 'website' | 'article' | 'product'
    twitterCard?: 'summary' | 'summary_large_image'
    noIndex?: boolean
    structuredData?: Record<string, unknown> | Record<string, unknown>[]
}

const DEFAULT_TITLE = 'Pure Grains - Premium Black Rice Wafer Snacks'
const DEFAULT_DESCRIPTION = 'Discover premium black rice wafer snacks from Pure Grains. Healthy, delicious, and crafted with traditional recipes. Order online for doorstep delivery across India.'
const DEFAULT_OG_IMAGE = '/hero-product.png'
const SITE_NAME = 'Pure Grains'
const SITE_URL = import.meta.env.VITE_SITE_URL || 'https://puregrains.animazon.in'

export const SEO = ({
    title,
    description = DEFAULT_DESCRIPTION,
    canonicalUrl,
    ogImage = DEFAULT_OG_IMAGE,
    ogType = 'website',
    twitterCard = 'summary_large_image',
    noIndex = false,
    structuredData,
}: SEOProps) => {
    const fullTitle = title ? `${title} | ${SITE_NAME}` : DEFAULT_TITLE
    const fullCanonicalUrl = canonicalUrl ? `${SITE_URL}${canonicalUrl}` : undefined
    const fullOgImage = ogImage.startsWith('http') ? ogImage : `${SITE_URL}${ogImage}`

    // Handle both single schema and array of schemas
    const schemaToRender = structuredData
        ? Array.isArray(structuredData)
            ? structuredData
            : [structuredData]
        : []

    return (
        <Helmet>
            {/* Primary Meta Tags */}
            <title>{fullTitle}</title>
            <meta name="title" content={fullTitle} />
            <meta name="description" content={description} />

            {/* Robots */}
            <meta name="robots" content={noIndex ? "noindex, nofollow" : "index, follow"} />

            {/* Canonical */}
            {fullCanonicalUrl && <link rel="canonical" href={fullCanonicalUrl} />}

            {/* Open Graph / Facebook */}
            <meta property="og:type" content={ogType} />
            <meta property="og:site_name" content={SITE_NAME} />
            <meta property="og:title" content={fullTitle} />
            <meta property="og:description" content={description} />
            <meta property="og:image" content={fullOgImage} />
            {fullCanonicalUrl && <meta property="og:url" content={fullCanonicalUrl} />}

            {/* Twitter */}
            <meta name="twitter:card" content={twitterCard} />
            <meta name="twitter:title" content={fullTitle} />
            <meta name="twitter:description" content={description} />
            <meta name="twitter:image" content={fullOgImage} />

            {/* Structured Data / JSON-LD */}
            {schemaToRender.map((schema, index) => (
                <script key={index} type="application/ld+json">
                    {JSON.stringify(schema)}
                </script>
            ))}
        </Helmet>
    )
}

// Product type for structured data
interface ProductSchemaInput {
    name: string
    description: string
    image: string | string[] // Support image array
    price: number
    sku: string
    slug: string
    inStock: boolean
    brand?: string
}

// Helper to generate Product JSON-LD with full schema.org compliance
export const generateProductSchema = (product: ProductSchemaInput) => {
    // Ensure image is an array
    const images = Array.isArray(product.image) ? product.image : [product.image]
    const fullImages = images.map(img =>
        img && img.startsWith('http') ? img : `${SITE_URL}${img || ''}`
    )

    return {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: product.name,
        description: product.description,
        image: fullImages,
        sku: product.sku,
        url: `${SITE_URL}/products/${product.slug}`,
        brand: {
            '@type': 'Brand',
            name: product.brand || SITE_NAME,
        },
        offers: {
            '@type': 'Offer',
            priceCurrency: 'INR',
            price: Number(product.price).toFixed(2),
            availability: product.inStock
                ? 'https://schema.org/InStock'
                : 'https://schema.org/OutOfStock',
            url: `${SITE_URL}/products/${product.slug}`,
            seller: {
                '@type': 'Organization',
                name: SITE_NAME,
            },
            priceValidUntil: new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString().split('T')[0],
        },
    }
}

// Helper to generate BreadcrumbList JSON-LD
export const generateBreadcrumbSchema = (items: { name: string; url: string }[]) => ({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: item.name,
        item: `${SITE_URL}${item.url}`,
    })),
})

// Product list item type
interface ProductListItem {
    name: string
    url: string
    image: string
    price: number
}

// Helper to generate ItemList JSON-LD for product listings
export const generateItemListSchema = (
    products: ProductListItem[],
    listName: string = 'Products'
) => ({
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: listName,
    numberOfItems: products.length,
    itemListElement: products.map((product, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: product.name,
        url: `${SITE_URL}${product.url}`,
        image: product.image && product.image.startsWith('http') ? product.image : `${SITE_URL}${product.image || ''}`,
    })),
})

// Helper to generate Organization JSON-LD (for homepage)
export const generateOrganizationSchema = () => ({
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_NAME,
    url: SITE_URL,
    logo: `${SITE_URL}/logo.png`,
    description: DEFAULT_DESCRIPTION,
    contactPoint: {
        '@type': 'ContactPoint',
        telephone: '+91-XXXXXXXXXX', // Update with actual number
        contactType: 'customer service',
        areaServed: 'IN',
        availableLanguage: ['English', 'Hindi'],
    },
    sameAs: [
        // Add social media URLs when available
        // 'https://www.facebook.com/waferking',
        // 'https://www.instagram.com/waferking',
    ],
})

// Helper to generate WebSite JSON-LD (for homepage)
export const generateWebSiteSchema = () => ({
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    url: SITE_URL,
    description: DEFAULT_DESCRIPTION,
    potentialAction: {
        '@type': 'SearchAction',
        target: {
            '@type': 'EntryPoint',
            urlTemplate: `${SITE_URL}/products?search={search_term_string}`,
        },
        'query-input': 'required name=search_term_string',
    },
})

// Combined schema for homepage (Organization + WebSite)
export const generateHomePageSchema = () => [
    generateOrganizationSchema(),
    generateWebSiteSchema(),
]

