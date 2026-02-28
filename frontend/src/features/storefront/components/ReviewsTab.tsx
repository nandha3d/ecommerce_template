import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { storefrontService } from '../../../services/storefrontService';
import { Star, User, Loader2 } from 'lucide-react';
import { useSelector } from 'react-redux';
import { RootState } from '../../../store';
import { toast } from 'react-hot-toast';
import { Link, useLocation } from 'react-router-dom';

interface ReviewsTabProps {
    productId: number;
    averageRating: number;
    reviewsCount: number;
}

const ReviewsTab: React.FC<ReviewsTabProps> = ({ productId, averageRating, reviewsCount }) => {
    const { token, user } = useSelector((state: RootState) => state.auth);
    const location = useLocation();
    const queryClient = useQueryClient();

    const [rating, setRating] = useState(0);
    const [title, setTitle] = useState('');
    const [body, setBody] = useState('');
    const [hoverRating, setHoverRating] = useState(0);

    const { data: reviewsData, isLoading } = useQuery({
        queryKey: ['product-reviews', productId],
        queryFn: () => storefrontService.getProductReviews(productId, { page: 1 }),
    });

    const reviews = reviewsData?.data?.data || [];

    const submitReviewMutation = useMutation({
        mutationFn: () => storefrontService.submitReview(productId, { rating, title, body }),
        onSuccess: () => {
            toast.success('Review submitted successfully!');
            setRating(0);
            setTitle('');
            setBody('');
            queryClient.invalidateQueries({ queryKey: ['product-reviews', productId] });
            queryClient.invalidateQueries({ queryKey: ['shop-product'] });
        },
        onError: (err: any) => {
            toast.error(err.response?.data?.message || 'Failed to submit review');
        }
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (rating < 1) return toast.error('Please select a rating');
        if (!body.trim()) return toast.error('Please write a review');
        submitReviewMutation.mutate();
    };

    return (
        <div style={{ marginTop: 'var(--space-2xl)' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 'var(--space-2xl)', marginBottom: 'var(--space-3xl)' }}>

                {/* Summary */}
                <div style={{ padding: 'var(--space-xl)', background: 'var(--bg-surface)', borderRadius: 'var(--radius-lg)', textAlign: 'center', border: '1px solid var(--border)' }}>
                    <div style={{ fontSize: '4rem', fontWeight: 900, color: 'var(--primary)', lineHeight: 1 }}>
                        {averageRating > 0 ? averageRating.toFixed(1) : '0.0'}
                    </div>
                    <div className="star-rating" style={{ display: 'flex', justifyContent: 'center', margin: 'var(--space-sm) 0' }}>
                        {[...Array(5)].map((_, i) => (
                            <Star key={i} size={24} fill={i < Math.round(averageRating) ? '#fbbf24' : 'none'} color={i < Math.round(averageRating) ? '#fbbf24' : 'var(--text-muted)'} />
                        ))}
                    </div>
                    <div style={{ color: 'var(--text-muted)' }}>Based on {reviewsCount} reviews</div>
                </div>

                {/* Write Review */}
                <div style={{ padding: 'var(--space-xl)', background: 'var(--bg-surface)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)' }}>
                    <h3 style={{ margin: '0 0 var(--space-md) 0', color: 'var(--text-main)' }}>Write a Review</h3>
                    {token && user ? (
                        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: 'var(--space-xs)', fontWeight: 600 }}>Rating</label>
                                <div style={{ display: 'flex', gap: '4px' }}>
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <button
                                            key={star}
                                            type="button"
                                            onClick={() => setRating(star)}
                                            onMouseEnter={() => setHoverRating(star)}
                                            onMouseLeave={() => setHoverRating(0)}
                                            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
                                        >
                                            <Star size={28} fill={(hoverRating || rating) >= star ? '#fbbf24' : 'none'} color={(hoverRating || rating) >= star ? '#fbbf24' : 'var(--text-muted)'} style={{ transition: 'all 0.2s' }} />
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div>
                                <input className="input" placeholder="Review Title (Optional)" value={title} onChange={e => setTitle(e.target.value)} style={{ width: '100%' }} />
                            </div>
                            <div>
                                <textarea className="input" placeholder="Write your review here..." value={body} onChange={e => setBody(e.target.value)} rows={4} style={{ width: '100%', resize: 'vertical' }} required />
                            </div>
                            <button type="submit" className="btn btn-primary" disabled={submitReviewMutation.isLoading} style={{ alignSelf: 'flex-start' }}>
                                {submitReviewMutation.isLoading && <Loader2 size={16} className="animate-spin" style={{ marginRight: '8px' }} />}
                                Submit Review
                            </button>
                        </form>
                    ) : (
                        <div style={{ textAlign: 'center', padding: 'var(--space-xl) 0' }}>
                            <p style={{ color: 'var(--text-muted)', marginBottom: 'var(--space-lg)' }}>Please login to write a review.</p>
                            <Link to={`/login?redirect=${encodeURIComponent(location.pathname)}`} className="btn btn-outline">Login to write a review</Link>
                        </div>
                    )}
                </div>
            </div>

            {/* List */}
            <div>
                <h3 style={{ margin: '0 0 var(--space-lg) 0', color: 'var(--text-main)', fontSize: '1.5rem', fontWeight: 800 }}>Customer Reviews</h3>
                {isLoading ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
                        {[...Array(3)].map((_, i) => <div key={i} className="skeleton-card" style={{ height: 120 }} />)}
                    </div>
                ) : reviews.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: 'var(--space-3xl)', background: 'var(--bg-surface)', borderRadius: 'var(--radius-lg)', border: '1px dashed var(--border-strong)' }}>
                        <Star size={48} color="var(--text-muted)" style={{ margin: '0 auto var(--space-md) auto', opacity: 0.5 }} />
                        <h4 style={{ margin: '0 0 var(--space-xs) 0', color: 'var(--text-main)', fontSize: '1.2rem' }}>No reviews yet</h4>
                        <p style={{ color: 'var(--text-muted)', margin: 0 }}>Be the first to review this product!</p>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                        {reviews.map((review: any) => (
                            <div key={review.id} style={{ padding: 'var(--space-xl) 0', borderBottom: '1px solid var(--border)', display: 'flex', gap: 'var(--space-xl)' }}>
                                <div style={{ flexShrink: 0 }}>
                                    <div style={{ width: 48, height: 48, background: 'var(--primary-light)', color: 'var(--primary)', borderRadius: 'var(--radius-full)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '1.2rem' }}>
                                        {review.reviewer_name?.[0]?.toUpperCase() || <User size={24} />}
                                    </div>
                                </div>
                                <div style={{ flex: 1 }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 'var(--space-xs)' }}>
                                        <div>
                                            <div style={{ fontWeight: 700, color: 'var(--text-main)', marginBottom: '4px' }}>{review.reviewer_name}</div>
                                            <div style={{ display: 'flex', gap: '2px' }}>
                                                {[...Array(5)].map((_, i) => (
                                                    <Star key={i} size={14} fill={i < review.rating ? '#fbbf24' : 'none'} color={i < review.rating ? '#fbbf24' : 'var(--text-muted)'} />
                                                ))}
                                            </div>
                                        </div>
                                        <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                                            {new Date(review.created_at).toLocaleDateString()}
                                        </div>
                                    </div>
                                    {review.title && <h5 style={{ margin: 'var(--space-sm) 0', color: 'var(--text-main)', fontSize: '1rem', fontWeight: 600 }}>{review.title}</h5>}
                                    <p style={{ margin: 0, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{review.body}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ReviewsTab;
