import { useParams, Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { api } from '../services';
import type { AxiosError } from 'axios';
import { Helmet } from 'react-helmet-async';
import { Loader2, ChevronLeft } from 'lucide-react';

interface Page {
  id: number;
  title: string;
  slug: string;
  content: string;
  meta_title: string;
  meta_description: string;
  meta_keywords: string | null;
  featured_image: string | null;
  template: string;
  published_at: string;
}

export default function DynamicPage() {
  const { slug } = useParams<{ slug: string }>();
  const [page, setPage] = useState<Page | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;

    setLoading(true);
    setError(null);

    api
      .get(`/pages/${slug}`)
      .then((res: any) => {
        if (res.data.success) {
          setPage(res.data.data);
        } else {
          setError('Page not found');
        }
      })
      .catch((err: AxiosError) => {
        if (err.response?.status === 404) {
          setError('Page not found');
        } else {
          setError('Failed to load page');
        }
      })
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (error || !page) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center">
        <h1 className="text-2xl font-bold text-gray-800 mb-4">
          {error || 'Page not found'}
        </h1>
        <p className="text-gray-600 mb-6">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <Link
          to="/"
          className="inline-flex items-center text-blue-600 hover:text-blue-700"
        >
          <ChevronLeft className="h-4 w-4 mr-1" />
          Back to Home
        </Link>
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>{page.meta_title || page.title} | WaferKings</title>
        {page.meta_description && (
          <meta name="description" content={page.meta_description} />
        )}
        {page.meta_keywords && (
          <meta name="keywords" content={page.meta_keywords} />
        )}
      </Helmet>

      <div className="bg-gray-50 min-h-screen">
        {/* Header Banner */}
        {page.featured_image ? (
          <div
            className="h-64 bg-cover bg-center relative"
            style={{ backgroundImage: `url(${page.featured_image})` }}
          >
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
              <h1 className="text-4xl font-bold text-white">{page.title}</h1>
            </div>
          </div>
        ) : (
          <div className="bg-gradient-to-r from-blue-600 to-blue-800 py-12">
            <div className="container mx-auto px-4">
              <h1 className="text-4xl font-bold text-white text-center">
                {page.title}
              </h1>
            </div>
          </div>
        )}

        {/* Content */}
        <div className="container mx-auto px-4 py-8">
          <div
            className={`
              bg-white rounded-lg shadow-sm p-8
              ${page.template === 'full-width' ? 'max-w-none' : 'max-w-4xl mx-auto'}
            `}
          >
            <article
              className="prose prose-lg max-w-none
                prose-headings:text-gray-800
                prose-h2:text-2xl prose-h2:font-bold prose-h2:mt-8 prose-h2:mb-4
                prose-h3:text-xl prose-h3:font-semibold prose-h3:mt-6 prose-h3:mb-3
                prose-h4:text-lg prose-h4:font-medium prose-h4:mt-4 prose-h4:mb-2
                prose-p:text-gray-600 prose-p:leading-relaxed
                prose-ul:list-disc prose-ul:pl-6
                prose-ol:list-decimal prose-ol:pl-6
                prose-li:text-gray-600 prose-li:my-1
                prose-strong:text-gray-800
                prose-a:text-blue-600 prose-a:no-underline hover:prose-a:underline
              "
              dangerouslySetInnerHTML={{ __html: page.content }}
            />
          </div>
        </div>

        {/* Breadcrumb */}
        <div className="container mx-auto px-4 pb-8">
          <div className="max-w-4xl mx-auto">
            <Link
              to="/"
              className="inline-flex items-center text-gray-500 hover:text-gray-700 text-sm"
            >
              <ChevronLeft className="h-4 w-4 mr-1" />
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
