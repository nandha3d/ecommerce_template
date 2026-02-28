import React, { useState } from 'react';
import {
    Search,
    Package,
    Truck,
    CheckCircle,
    Clock,
    MapPin,
    Download,
    AlertCircle,
    Loader2,
    ExternalLink,
    ChevronRight,
    Tag,
    Navigation,
    ShieldCheck,
    Boxes,
    MessageSquare
} from 'lucide-react';
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { useSelector } from 'react-redux';
import { orderService } from '../../../services/orderService';
import { type RootState } from '../../../store';
import { useGlobalization } from '../../../context/GlobalizationContext';
import SEO from '../../../components/seo/SEO';

const TrackOrderPage: React.FC = () => {
    const [orderNumber, setOrderNumber] = useState('');
    const { isAuthenticated } = useSelector((state: RootState) => state.auth);
    const { formatPrice } = useGlobalization();

    const trackMutation = useMutation({
        mutationFn: (num: string) => orderService.trackOrder(num),
        onError: (error: any) => {
            toast.error(error.response?.data?.message || 'Order not found');
        }
    });

    const handleSearch = () => {
        if (!orderNumber.trim()) return;
        trackMutation.mutate(orderNumber);
    };

    const tracking = trackMutation.data?.data?.data;

    const getStatusStep = (status: string) => {
        const states: Record<string, number> = {
            'pending': 0,
            'confirmed': 1,
            'processing': 1,
            'shipped': 2,
            'out_for_delivery': 3,
            'delivered': 4,
            'returned': -1,
            'cancelled': -1
        };
        return states[status] ?? 0;
    };

    const currentStep = tracking ? getStatusStep(tracking.status) : -1;

    return (
        <div className="sf-track-page">
            <SEO title="Track Your Order" noIndex />

            <div className="track-container">
                {/* Search Section */}
                <section className="search-section">
                    <div className="section-intro">
                        <h1>Track Your Order</h1>
                        <p>Enter your order details below to get real-time delivery updates.</p>
                    </div>

                    <div className="search-box-flex">
                        <div className="input-group">
                            <label>Order Number</label>
                            <div className="input-wrapper">
                                <Tag size={18} />
                                <input
                                    type="text"
                                    placeholder="e.g. #ORD-8921"
                                    value={orderNumber}
                                    onChange={(e) => setOrderNumber(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                                />
                            </div>
                        </div>
                        <button
                            className="btn-track"
                            onClick={handleSearch}
                            disabled={trackMutation.isPending}
                        >
                            {trackMutation.isPending ? <Loader2 className="animate-spin" size={20} /> : 'Track Status'}
                        </button>
                    </div>
                </section>

                {tracking ? (
                    <div className="tracking-results-animate">
                        {/* Order Info Bar */}
                        <div className="status-overview-bar">
                            <div className="info-col">
                                <span className="label">Order Number</span>
                                <span className="val">#{tracking.order_number || orderNumber}</span>
                            </div>
                            <div className="info-col">
                                <span className="label">Estimated Delivery</span>
                                <span className="val">
                                    {tracking.tracking?.estimated_delivery
                                        ? new Date(tracking.tracking.estimated_delivery).toLocaleDateString()
                                        : 'TBD'}
                                </span>
                            </div>
                            <div className="info-col">
                                <span className="label">Current Status</span>
                                <div className="status-val primary">
                                    <span className="pulse-dot"></span>
                                    <span className="text-capitalize">{(tracking.tracking?.status || tracking.status).replace('_', ' ')}</span>
                                </div>
                            </div>
                        </div>

                        <div className="tracking-main-grid">
                            {/* Timeline Column */}
                            <div className="timeline-column">
                                <h2 className="grid-title">Tracking History</h2>
                                <div className="vertical-timeline">
                                    {tracking.tracking?.events?.length > 0 ? (
                                        tracking.tracking.events.map((event: any, idx: number, arr: any[]) => {
                                            const isActive = idx === 0;

                                            let icon = <CheckCircle size={16} />;
                                            if (event.status.includes('transit') || event.status.includes('shipped')) icon = <Truck size={16} />;
                                            else if (event.status.includes('out_for_delivery')) icon = <Navigation size={16} />;
                                            else if (event.status.includes('processing')) icon = <Package size={16} />;
                                            else if (event.status.includes('delivered')) icon = <CheckCircle size={16} />;

                                            return (
                                                <div key={idx} className={`timeline-step ${isActive ? 'active' : ''}`}>
                                                    <div className="step-marker">
                                                        <div className={`icon-circle ${isActive ? 'large' : ''}`}>
                                                            {isActive ? icon : <CheckCircle size={14} />}
                                                        </div>
                                                        {idx < arr.length - 1 && <div className="line"></div>}
                                                    </div>
                                                    <div className="step-content">
                                                        <h3 className="step-title" style={{ textTransform: 'capitalize' }}>{event.status.replace('_', ' ')}</h3>
                                                        <p className="step-main-text">{event.description}</p>
                                                        {event.location && <p className="step-sub-text">{event.location}</p>}
                                                        <p className="step-date">{new Date(event.date).toLocaleString()}</p>
                                                    </div>
                                                </div>
                                            );
                                        })
                                    ) : (
                                        [
                                            { key: 'delivered', label: 'Delivered', icon: <CheckCircle size={16} />, status: 'delivered', index: 4 },
                                            { key: 'out_for_delivery', label: 'Out for Delivery', icon: <Navigation size={16} />, status: 'out_for_delivery', index: 3 },
                                            { key: 'shipped', label: 'In Transit', icon: <Truck size={16} />, status: 'shipped', index: 2 },
                                            { key: 'processing', label: 'Processing', icon: <Package size={16} />, status: 'processing', index: 1 },
                                            { key: 'pending', label: 'Order Placed', icon: <CheckCircle size={16} />, status: 'pending', date: new Date(tracking.placed_at).toLocaleString(), index: 0 }
                                        ].map((step, idx, arr) => {
                                            const stepIndex = step.index;
                                            const isActive = stepIndex === currentStep;
                                            const isCompleted = stepIndex < currentStep;
                                            const isPending = stepIndex > currentStep;

                                            return (
                                                <div key={step.key} className={`timeline-step ${isActive ? 'active' : ''} ${isPending ? 'pending' : ''}`}>
                                                    <div className="step-marker">
                                                        <div className={`icon-circle ${isActive ? 'large' : ''}`}>
                                                            {isActive ? step.icon : (isCompleted ? <CheckCircle size={14} /> : <div className="dot"></div>)}
                                                        </div>
                                                        {idx < arr.length - 1 && <div className="line"></div>}
                                                    </div>
                                                    <div className="step-content">
                                                        <h3 className="step-title">{step.label}</h3>
                                                        {step.date && <p className="step-date">{step.date}</p>}
                                                    </div>
                                                </div>
                                            );
                                        })
                                    )}
                                </div>
                            </div>

                            {/* Details Column */}
                            <div className="details-column">
                                <h2 className="grid-title">Shipping Details</h2>
                                <div className="details-card">
                                    <div className="carrier-info">
                                        <div className="carrier-icon">
                                            <Boxes size={24} />
                                        </div>
                                        <div className="carrier-text">
                                            <span className="label">Carrier</span>
                                            <span className="val">{tracking.tracking?.carrier || 'Carrier Assigned Soon'}</span>
                                        </div>
                                    </div>

                                    <div className="details-list">
                                        <div className="detail-row">
                                            <span>Tracking Number</span>
                                            <span className="bold">{tracking.tracking?.awb || 'N/A'}</span>
                                        </div>
                                        <div className="detail-row no-border">
                                            <span>Order Total</span>
                                            <span className="bold">{formatPrice(tracking.total)}</span>
                                        </div>
                                    </div>

                                    {tracking.tracking?.tracking_url && (
                                        <button className="btn-carrier-ext" onClick={() => window.open(tracking.tracking.tracking_url, '_blank')}>
                                            Track on Carrier Website
                                            <ExternalLink size={14} />
                                        </button>
                                    )}
                                </div>

                                {/* Map Placeholder */}
                                <div className="map-placeholder">
                                    <div className="map-overlay"></div>
                                    <div className="map-content">
                                        <MapPin size={32} className="map-icon" />
                                        <span>Live View Unavailable</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Support Banner */}
                        <div className="support-banner">
                            <div className="banner-info">
                                <MessageSquare size={24} className="banner-icon" />
                                <div className="text">
                                    <h3>Need help with your order?</h3>
                                    <p>Our support team is available 24/7 to assist you.</p>
                                </div>
                            </div>
                            <button className="btn-contact">Contact Support</button>
                        </div>
                    </div>
                ) : trackMutation.isIdle ? (
                    <div className="track-placeholder">
                        <Navigation size={64} className="nav-icon" />
                        <p>Enter an order number to see progress</p>
                    </div>
                ) : null}
            </div>

            <style>{`
                .sf-track-page { padding: 4rem 1.5rem; max-width: 1000px; margin: 0 auto; }
                
                .search-section { 
                    background-color: var(--bg-surface); 
                    border: 1px solid var(--border); 
                    border-radius: var(--radius-2xl); 
                    padding: 2.5rem;
                    margin-bottom: 2.5rem;
                    display: flex;
                    flex-direction: column;
                    gap: 2rem;
                }
                .section-intro h1 { font-size: 2.5rem; font-weight: 900; color: var(--text-main); margin-bottom: 0.5rem; letter-spacing: -0.02em; }
                .section-intro p { font-size: 1rem; color: var(--text-muted); }

                .search-box-flex { display: flex; align-items: flex-end; gap: 1rem; flex-wrap: wrap; }
                .input-group { flex: 1; min-width: 280px; display: flex; flex-direction: column; gap: 0.5rem; }
                .input-group label { font-size: 0.8125rem; font-weight: 700; color: var(--text-secondary); }
                .input-wrapper {
                    display: flex;
                    align-items: center;
                    background-color: var(--bg-main);
                    border: 1px solid var(--border);
                    border-radius: var(--radius-xl);
                    padding: 0 1rem;
                    height: 3.5rem;
                    transition: border-color 0.2s;
                }
                .input-wrapper:focus-within { border-color: var(--primary); }
                .input-wrapper svg { color: var(--text-muted); margin-right: 0.75rem; }
                .input-wrapper input { background: transparent; border: none; font-size: 1rem; color: var(--text-main); width: 100%; outline: none; }

                .btn-track {
                    height: 3.5rem;
                    padding: 0 2rem;
                    background-color: var(--primary);
                    color: white;
                    border-radius: var(--radius-xl);
                    font-size: 1rem;
                    font-weight: 800;
                    transition: all 0.2s;
                    box-shadow: 0 10px 15px -3px rgba(19, 127, 236, 0.3);
                }
                .btn-track:hover { transform: translateY(-2px); box-shadow: 0 15px 20px -3px rgba(19, 127, 236, 0.4); }

                .status-overview-bar {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
                    background-color: var(--bg-surface);
                    border: 1px solid var(--border);
                    border-radius: var(--radius-xl);
                    overflow: hidden;
                    margin-bottom: 2.5rem;
                }
                .info-col { padding: 1.5rem; display: flex; flex-direction: column; gap: 0.25rem; border-right: 1px solid var(--border); }
                .info-col:last-child { border-right: none; }
                .info-col .label { font-size: 0.625rem; font-weight: 800; text-transform: uppercase; color: var(--text-muted); letter-spacing: 0.05em; }
                .info-col .val { font-size: 1.125rem; font-weight: 800; color: var(--text-main); }
                
                .status-val { display: flex; align-items: center; gap: 0.5rem; font-size: 1.125rem; font-weight: 800; }
                .status-val.primary { color: var(--primary); }
                .pulse-dot { width: 8px; height: 8px; border-radius: 50%; background-color: var(--primary); animation: pulse 2s infinite; }
                @keyframes pulse { 0% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(19, 127, 236, 0.7); } 70% { transform: scale(1); box-shadow: 0 0 0 10px rgba(19, 127, 236, 0); } 100% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(19, 127, 236, 0); } }

                .tracking-main-grid { display: grid; grid-template-columns: 1fr; gap: 2.5rem; }
                @media (min-width: 1024px) { .tracking-main-grid { grid-template-columns: 1.6fr 1fr; } }
                
                .grid-title { font-size: 1.25rem; font-weight: 800; margin-bottom: 1.5rem; color: var(--text-main); }

                /* Timeline */
                .vertical-timeline { position: relative; }
                .timeline-step { display: flex; gap: 1.5rem; min-height: 100px; }
                .timeline-step.pending { opacity: 0.4; }
                
                .step-marker { display: flex; flex-direction: column; align-items: center; width: 32px; flex-shrink: 0; }
                .icon-circle { 
                    width: 24px; height: 24px; border-radius: 50%; 
                    background-color: var(--bg-main); border: 2px solid var(--border);
                    display: flex; align-items: center; justify-content: center;
                    z-index: 2; color: var(--text-muted); padding: 0.25rem;
                }
                .icon-circle.large { width: 32px; height: 32px; background-color: var(--primary); color: white; border: none; box-shadow: 0 0 0 6px rgba(19, 127, 236, 0.1); }
                .timeline-step:not(.pending):not(.active) .icon-circle { background-color: var(--primary); color: white; border: none; }
                
                .step-marker .dot { width: 6px; height: 6px; border-radius: 50%; background-color: var(--border); }
                .step-marker .line { width: 2px; flex-grow: 1; background-color: var(--border); margin: 0.5rem 0; }
                .timeline-step:not(.pending):not(.active) .line { background-color: var(--primary); opacity: 0.3; }

                .step-content { padding-bottom: 2rem; }
                .step-title { font-size: 1rem; font-weight: 800; color: var(--text-main); margin-bottom: 0.25rem; }
                .active .step-title { color: var(--primary); }
                .step-main-text { font-size: 0.9375rem; font-weight: 600; color: var(--text-main); margin-bottom: 0.125rem; }
                .step-sub-text { font-size: 0.875rem; color: var(--text-muted); margin-bottom: 0.125rem; }
                .step-date { font-size: 0.75rem; color: var(--text-muted); }

                /* Details Column */
                .details-card { background-color: var(--bg-surface); border: 1px solid var(--border); border-radius: var(--radius-xl); padding: 1.5rem; display: flex; flex-direction: column; gap: 1.5rem; }
                .carrier-info { display: flex; align-items: center; gap: 1rem; }
                .carrier-icon { width: 48px; height: 48px; border-radius: 12px; background-color: var(--bg-main); display: flex; align-items: center; justify-content: center; color: var(--primary); }
                .carrier-text { display: flex; flex-direction: column; }
                .carrier-text .label { font-size: 0.625rem; font-weight: 800; text-transform: uppercase; color: var(--text-muted); }
                .carrier-text .val { font-size: 1.125rem; font-weight: 800; color: var(--text-main); }
                
                .details-list { display: flex; flex-direction: column; }
                .detail-row { display: flex; justify-content: space-between; align-items: center; padding: 1rem 0; border-bottom: 1px solid var(--border); }
                .detail-row.no-border { border-bottom: none; }
                .detail-row span:first-child { font-size: 0.875rem; color: var(--text-muted); }
                .detail-row .bold { font-size: 0.875rem; font-weight: 700; color: var(--text-main); }

                .btn-carrier-ext {
                    width: 100%; display: flex; align-items: center; justify-content: center; gap: 0.5rem;
                    padding: 0.875rem; background-color: rgba(19, 127, 236, 0.05); color: var(--primary);
                    border-radius: var(--radius-lg); font-size: 0.875rem; font-weight: 800; transition: all 0.2s;
                }
                .btn-carrier-ext:hover { background-color: rgba(19, 127, 236, 0.1); }

                .map-placeholder { height: 200px; border-radius: var(--radius-xl); background-color: var(--bg-main); position: relative; overflow: hidden; margin-top: 1.5rem; }
                .map-overlay { position: absolute; inset: 0; background-color: var(--primary); opacity: 0.05; }
                .map-content { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0.5rem; color: var(--text-muted); }
                .map-content span { font-size: 0.75rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; }

                .support-banner {
                    margin-top: 3rem; padding: 1.5rem 2rem; background-color: rgba(19, 127, 236, 0.03);
                    border: 1px solid rgba(19, 127, 236, 0.1); border-radius: var(--radius-2xl);
                    display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1.5rem;
                }
                .banner-info { display: flex; align-items: center; gap: 1.25rem; }
                .banner-icon { color: var(--primary); }
                .banner-info h3 { font-size: 1.125rem; font-weight: 800; color: var(--text-main); }
                .banner-info p { font-size: 0.875rem; color: var(--text-muted); }
                .btn-contact { padding: 0.75rem 1.5rem; border: 2px solid var(--primary); color: var(--primary); border-radius: var(--radius-lg); font-size: 0.875rem; font-weight: 800; transition: all 0.2s; }
                .btn-contact:hover { background-color: var(--primary); color: white; }

                .track-placeholder { padding: 8rem 0; text-align: center; color: var(--text-muted); display: flex; flex-direction: column; align-items: center; gap: 1rem; }
                .nav-icon { opacity: 0.1; }
                .text-capitalize { text-transform: capitalize; }
            `}</style>
        </div>
    );
};

export default TrackOrderPage;
