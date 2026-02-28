import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../../../store';
import { clearCart } from '../../../store/cartSlice';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Lock, Navigation as NavigationIcon, CreditCard, ChevronRight, Check, Package, Clock, Loader2, Plus, X } from 'lucide-react';
import { useGlobalization } from '../../../context/GlobalizationContext';
import { toast } from 'react-hot-toast';
import api from '../../../services/api';

declare global {
    interface Window {
        Razorpay: any;
    }
}

const CheckoutPage: React.FC = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { formatPrice } = useGlobalization();

    const { token, user } = useSelector((state: RootState) => state.auth);
    const { items, coupon } = useSelector((state: RootState) => state.cart);

    const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(1);

    // Step 1: Address
    const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null);
    const [isAddingNewAddress, setIsAddingNewAddress] = useState(false);
    const [newAddress, setNewAddress] = useState({
        first_name: '', last_name: '', phone: '',
        address_line_1: '', address_line_2: '',
        city: '', state: '', pincode: '', country: 'IN',
        is_default: false
    });

    // Step 2: Shipping
    const [selectedShippingMethod, setSelectedShippingMethod] = useState<string | null>(null);

    // Step 3: Payment
    const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<string | null>(null);
    const [orderNotes, setOrderNotes] = useState('');

    // Idle Timer logic
    const [showIdleModal, setShowIdleModal] = useState(false);
    const [idleTimeLeft, setIdleTimeLeft] = useState(60); // 60s warning after 4m idle

    useEffect(() => {
        let timeout: NodeJS.Timeout;
        let countdown: NodeJS.Timeout;

        const resetTimer = () => {
            clearTimeout(timeout);
            clearInterval(countdown);
            setShowIdleModal(false);
            setIdleTimeLeft(60);

            timeout = setTimeout(() => {
                setShowIdleModal(true);
                countdown = setInterval(() => {
                    setIdleTimeLeft(prev => {
                        if (prev <= 1) {
                            clearInterval(countdown);
                            window.location.href = '/cart';
                        }
                        return prev - 1;
                    });
                }, 1000);
            }, 4 * 60 * 1000); // 4 minutes until warning
        };

        resetTimer();
        window.addEventListener('mousemove', resetTimer);
        window.addEventListener('keypress', resetTimer);

        return () => {
            clearTimeout(timeout);
            clearInterval(countdown);
            window.removeEventListener('mousemove', resetTimer);
            window.removeEventListener('keypress', resetTimer);
        };
    }, []);

    // API Fetches
    const { data: addressesData, refetch: refetchAddresses } = useQuery({
        queryKey: ['my-addresses'],
        queryFn: () => api.get('/addresses'),
        enabled: !!token,
        onSuccess: (res) => {
            if (!selectedAddressId && res.data?.data?.length > 0) {
                const defaultAddr = res.data.data.find((a: any) => a.is_default) || res.data.data[0];
                setSelectedAddressId(defaultAddr.id);
            }
        }
    });
    const addresses = addressesData?.data?.data || [];

    const { data: shippingRatesData, isLoading: isShippingLoading } = useQuery({
        queryKey: ['shipping-rates', selectedAddressId],
        queryFn: () => api.get(`/checkout/shipping-rates/${selectedAddressId}`),
        enabled: currentStep >= 2 && !!selectedAddressId,
        onSuccess: (res) => {
            if (!selectedShippingMethod && res.data?.data?.length > 0) {
                setSelectedShippingMethod(res.data.data[0].id); // or whatever unique ID relates to the rate
            }
        }
    });
    const shippingRates = shippingRatesData?.data?.data || [];

    const { data: paymentMethodsData } = useQuery({
        queryKey: ['payment-methods'],
        queryFn: () => api.get('/payment/methods'),
        enabled: currentStep === 3,
        onSuccess: (res) => {
            if (!selectedPaymentMethod && res.data?.data?.length > 0) {
                setSelectedPaymentMethod(res.data.data[0].code);
            }
        }
    });
    const paymentMethods = paymentMethodsData?.data?.data || [];

    // Mutations
    const addAddressMutation = useMutation({
        mutationFn: () => api.post('/addresses', newAddress),
        onSuccess: (res) => {
            toast.success('Address added');
            refetchAddresses();
            setSelectedAddressId(res.data.data.id);
            setIsAddingNewAddress(false);
            setCurrentStep(2);
        },
        onError: (err: any) => {
            toast.error(err.response?.data?.message || 'Failed to add address');
        }
    });

    const placeOrderMutation = useMutation({
        mutationFn: () => api.post('/checkout/initiate', {
            shipping_address_id: selectedAddressId,
            billing_address_id: selectedAddressId, // Assuming same for simplicity as requested
            shipping_method: selectedShippingMethod,
            payment_method: selectedPaymentMethod,
            notes: orderNotes
        }),
        onSuccess: async (res) => {
            const data = res.data.data;
            if (data.payment_method === 'razorpay') {
                const options = {
                    key: import.meta.env.VITE_RAZORPAY_KEY_ID,
                    amount: data.razorpay_order.amount,
                    currency: data.razorpay_order.currency,
                    name: 'Lenze Breeze / EYE MEK',
                    description: 'Order Payment',
                    order_id: data.razorpay_order.id,
                    handler: async function (response: any) {
                        try {
                            await api.post('/checkout/verify', {
                                razorpay_order_id: response.razorpay_order_id,
                                razorpay_payment_id: response.razorpay_payment_id,
                                razorpay_signature: response.razorpay_signature,
                                order_id: data.order.id
                            });
                            dispatch(clearCart());
                            navigate(`/order-success?order=${data.order.order_number}`);
                        } catch (err: any) {
                            toast.error('Payment verification failed');
                            navigate(`/account/orders/${data.order.id}`); // Or generic failed page
                        }
                    },
                    prefill: {
                        name: user?.name,
                        email: user?.email,
                    },
                    theme: {
                        color: 'var(--primary)'
                    }
                };

                const rzp = new window.Razorpay(options);
                rzp.on('payment.failed', function (response: any) {
                    toast.error(response.error.description || 'Payment Failed');
                });
                rzp.open();
            } else {
                dispatch(clearCart());
                navigate(`/order-success?order=${data.order.order_number}`);
            }
        },
        onError: (err: any) => {
            toast.error(err.response?.data?.message || 'Failed to place order');
        }
    });

    // Subtotal calculations
    const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const discountAmount = coupon ? (coupon.type === 'percentage' ? (subtotal * coupon.value / 100) : coupon.value) : 0;

    const selectedRateDetails = React.useMemo(() => shippingRates.find((r: any) => r.id === selectedShippingMethod), [shippingRates, selectedShippingMethod]);
    const shippingCost = selectedRateDetails ? selectedRateDetails.rate : 0;
    const tax = 0; // Tax is typically backend calculated, for UI simplify to 0 or extract if backend provides a quote prior to placement

    const total = Math.max(0, subtotal - discountAmount + shippingCost + tax);

    // Guards
    if (!token) return <Navigate to="/login?redirect=/checkout" replace />;
    if (items.length === 0) return <Navigate to="/cart" replace />;

    return (
        <div style={{ background: 'var(--bg-main)', minHeight: '100vh', paddingBottom: 'var(--space-4xl)' }}>

            {/* Distraction Free Header */}
            <header style={{ background: 'var(--bg-surface)', borderBottom: '1px solid var(--border)', padding: 'var(--space-md) var(--space-2xl)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Link to="/" style={{ fontSize: '1.5rem', fontWeight: 900, color: 'var(--text-main)', textDecoration: 'none' }}>
                    EYE MEK
                </Link>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', color: 'var(--text-muted)' }}>
                    <Lock size={18} />
                    <span style={{ fontWeight: 600 }}>Secure Checkout</span>
                </div>
            </header>

            <div style={{ maxWidth: 1200, margin: '0 auto', padding: 'var(--space-3xl) var(--space-2xl)' }}>

                {/* Step Progress Container */}
                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 'var(--space-4xl)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)', width: '100%', maxWidth: 600, position: 'relative' }}>
                        {/* 1 */}
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--space-xs)', zIndex: 1 }}>
                            <div className={`tab-btn flex-center ${currentStep >= 1 ? 'completed' : ''}`} style={{ width: 40, height: 40, borderRadius: '50%', background: currentStep >= 1 ? 'var(--primary)' : 'var(--bg-surface)', color: currentStep >= 1 ? 'white' : 'var(--text-muted)', border: currentStep >= 1 ? 'none' : '2px solid var(--border-strong)', fontWeight: 700 }}>
                                {currentStep > 1 ? <Check size={20} /> : 1}
                            </div>
                            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: currentStep >= 1 ? 'var(--text-main)' : 'var(--text-muted)' }}>Address</span>
                        </div>

                        <div style={{ flex: 1, height: 2, background: currentStep >= 2 ? 'var(--primary)' : 'var(--border)', margin: '0 -15px', zIndex: 0, marginTop: '-20px' }} />

                        {/* 2 */}
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--space-xs)', zIndex: 1 }}>
                            <div className={`tab-btn flex-center ${currentStep >= 2 ? 'completed' : ''}`} style={{ width: 40, height: 40, borderRadius: '50%', background: currentStep >= 2 ? 'var(--primary)' : 'var(--bg-surface)', color: currentStep >= 2 ? 'white' : 'var(--text-muted)', border: currentStep >= 2 ? 'none' : '2px solid var(--border-strong)', fontWeight: 700 }}>
                                {currentStep > 2 ? <Check size={20} /> : 2}
                            </div>
                            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: currentStep >= 2 ? 'var(--text-main)' : 'var(--text-muted)' }}>Shipping</span>
                        </div>

                        <div style={{ flex: 1, height: 2, background: currentStep >= 3 ? 'var(--primary)' : 'var(--border)', margin: '0 -15px', zIndex: 0, marginTop: '-20px' }} />

                        {/* 3 */}
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--space-xs)', zIndex: 1 }}>
                            <div className={`tab-btn flex-center ${currentStep >= 3 ? 'completed' : ''}`} style={{ width: 40, height: 40, borderRadius: '50%', background: currentStep >= 3 ? 'var(--primary)' : 'var(--bg-surface)', color: currentStep >= 3 ? 'white' : 'var(--text-muted)', border: currentStep >= 3 ? 'none' : '2px solid var(--border-strong)', fontWeight: 700 }}>
                                3
                            </div>
                            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: currentStep >= 3 ? 'var(--text-main)' : 'var(--text-muted)' }}>Payment</span>
                        </div>
                    </div>
                </div>

                <div className="checkout-layout" style={{ display: 'grid', gap: 'var(--space-3xl)' }}>
                    <style>{`
                        .checkout-layout { grid-template-columns: 1fr; }
                        @media (min-width: 1024px) {
                            .checkout-layout { grid-template-columns: 65% 35%; }
                        }
                    `}</style>

                    {/* Left Column (Step Content) */}
                    <div>
                        {/* STEP 1: ADDRESS */}
                        {currentStep === 1 && (
                            <div className="card">
                                <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: 'var(--space-xl)', color: 'var(--text-main)' }}>Select Delivery Address</h2>

                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 'var(--space-md)', marginBottom: 'var(--space-xl)' }}>
                                    {addresses.map((address: any) => (
                                        <div
                                            key={address.id}
                                            onClick={() => setSelectedAddressId(address.id)}
                                            style={{
                                                border: selectedAddressId === address.id ? '2px solid var(--primary)' : '1px solid var(--border)',
                                                background: selectedAddressId === address.id ? 'var(--primary-light)' : 'var(--bg-surface)',
                                                padding: 'var(--space-lg)', borderRadius: 'var(--radius-lg)', cursor: 'pointer', transition: 'all 0.2s',
                                                display: 'flex', gap: 'var(--space-md)'
                                            }}
                                        >
                                            <input type="radio" checked={selectedAddressId === address.id} readOnly style={{ accentColor: 'var(--primary)', marginTop: 4 }} />
                                            <div>
                                                <div style={{ fontWeight: 700, marginBottom: 'var(--space-xs)', color: 'var(--text-main)' }}>{address.first_name} {address.last_name}</div>
                                                <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.5 }}>
                                                    {address.address_line_1}<br />
                                                    {address.address_line_2 && <>{address.address_line_2}<br /></>}
                                                    {address.city}, {address.state} {address.pincode}<br />
                                                    {address.country}
                                                </div>
                                                <div style={{ marginTop: 'var(--space-sm)', color: 'var(--text-main)', fontSize: '0.9rem' }}>📞 {address.phone}</div>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {!isAddingNewAddress ? (
                                    <button onClick={() => setIsAddingNewAddress(true)} className="btn btn-ghost" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                                        <Plus size={18} /> Add New Address
                                    </button>
                                ) : (
                                    <form onSubmit={e => { e.preventDefault(); addAddressMutation.mutate(); }} style={{ background: 'var(--bg-main)', padding: 'var(--space-xl)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', marginTop: 'var(--space-lg)' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-lg)' }}>
                                            <h3 style={{ margin: 0 }}>Add New Address</h3>
                                            <button type="button" onClick={() => setIsAddingNewAddress(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={20} /></button>
                                        </div>
                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-md)' }}>
                                            <input className="input" placeholder="First Name" required value={newAddress.first_name} onChange={e => setNewAddress({ ...newAddress, first_name: e.target.value })} />
                                            <input className="input" placeholder="Last Name" required value={newAddress.last_name} onChange={e => setNewAddress({ ...newAddress, last_name: e.target.value })} />
                                            <input className="input" placeholder="Phone" required value={newAddress.phone} onChange={e => setNewAddress({ ...newAddress, phone: e.target.value })} style={{ gridColumn: '1 / -1' }} />
                                            <input className="input" placeholder="Address Line 1" required value={newAddress.address_line_1} onChange={e => setNewAddress({ ...newAddress, address_line_1: e.target.value })} style={{ gridColumn: '1 / -1' }} />
                                            <input className="input" placeholder="Address Line 2 (Optional)" value={newAddress.address_line_2} onChange={e => setNewAddress({ ...newAddress, address_line_2: e.target.value })} style={{ gridColumn: '1 / -1' }} />
                                            <input className="input" placeholder="City" required value={newAddress.city} onChange={e => setNewAddress({ ...newAddress, city: e.target.value })} />
                                            <input className="input" placeholder="State/Province" required value={newAddress.state} onChange={e => setNewAddress({ ...newAddress, state: e.target.value })} />
                                            <input className="input" placeholder="Pincode/ZIP" required value={newAddress.pincode} onChange={e => setNewAddress({ ...newAddress, pincode: e.target.value })} />
                                            <select className="input" required value={newAddress.country} onChange={e => setNewAddress({ ...newAddress, country: e.target.value })}>
                                                <option value="IN">India</option>
                                                <option value="US">United States</option>
                                                <option value="GB">United Kingdom</option>
                                            </select>
                                        </div>
                                        <button type="submit" disabled={addAddressMutation.isLoading} className="btn btn-primary" style={{ marginTop: 'var(--space-lg)', width: '100%' }}>
                                            {addAddressMutation.isLoading ? <Loader2 className="animate-spin" /> : 'Save & Continue'}
                                        </button>
                                    </form>
                                )}

                                {!isAddingNewAddress && (
                                    <div style={{ borderTop: '1px solid var(--border)', marginTop: 'var(--space-xl)', paddingTop: 'var(--space-xl)', display: 'flex', justifyContent: 'flex-end' }}>
                                        <button
                                            onClick={() => setCurrentStep(2)}
                                            disabled={!selectedAddressId}
                                            className="btn btn-primary btn-lg"
                                        >
                                            Continue to Shipping <ChevronRight size={18} />
                                        </button>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* STEP 2: SHIPPING */}
                        {currentStep === 2 && (
                            <div className="card">
                                <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: 'var(--space-xl)', color: 'var(--text-main)' }}>Shipping Method</h2>

                                {isShippingLoading ? (
                                    Array(3).fill(0).map((_, i) => <div key={i} className="skeleton-card" style={{ height: 80, marginBottom: 'var(--space-md)' }} />)
                                ) : shippingRates.length === 0 ? (
                                    <div style={{ padding: 'var(--space-2xl)', textAlign: 'center', background: 'var(--bg-main)', borderRadius: 'var(--radius-md)', color: 'var(--text-muted)' }}>
                                        No shipping methods available for this address.
                                    </div>
                                ) : (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
                                        {shippingRates.map((rate: any) => (
                                            <div
                                                key={rate.id}
                                                onClick={() => setSelectedShippingMethod(rate.id)}
                                                style={{
                                                    border: selectedShippingMethod === rate.id ? '2px solid var(--primary)' : '1px solid var(--border)',
                                                    background: selectedShippingMethod === rate.id ? 'var(--primary-light)' : 'var(--bg-surface)',
                                                    padding: 'var(--space-lg)', borderRadius: 'var(--radius-lg)', cursor: 'pointer', transition: 'all 0.2s',
                                                    display: 'flex', alignItems: 'center', gap: 'var(--space-md)'
                                                }}
                                            >
                                                <input type="radio" checked={selectedShippingMethod === rate.id} readOnly style={{ accentColor: 'var(--primary)' }} />
                                                <div style={{ flex: 1 }}>
                                                    <div style={{ fontWeight: 700, color: 'var(--text-main)', display: 'flex', justifyContent: 'space-between' }}>
                                                        <span>{rate.service}</span>
                                                        <span>{formatPrice(rate.rate)}</span>
                                                    </div>
                                                    <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: 'var(--space-xs)' }}>
                                                        Estimated delivery: {rate.estimated_days} days
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                <div style={{ borderTop: '1px solid var(--border)', marginTop: 'var(--space-xl)', paddingTop: 'var(--space-xl)', display: 'flex', justifyContent: 'space-between' }}>
                                    <button onClick={() => setCurrentStep(1)} className="btn btn-ghost">← Back to Address</button>
                                    <button
                                        onClick={() => setCurrentStep(3)}
                                        disabled={!selectedShippingMethod}
                                        className="btn btn-primary btn-lg"
                                    >
                                        Continue to Payment <ChevronRight size={18} />
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* STEP 3: PAYMENT */}
                        {currentStep === 3 && (
                            <div className="card">
                                <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: 'var(--space-xl)', color: 'var(--text-main)' }}>Payment Method</h2>

                                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)', marginBottom: 'var(--space-xl)' }}>
                                    {paymentMethods.map((pm: any) => (
                                        <div
                                            key={pm.code}
                                            onClick={() => setSelectedPaymentMethod(pm.code)}
                                            style={{
                                                border: selectedPaymentMethod === pm.code ? '2px solid var(--primary)' : '1px solid var(--border)',
                                                background: selectedPaymentMethod === pm.code ? 'var(--primary-light)' : 'var(--bg-surface)',
                                                padding: 'var(--space-lg)', borderRadius: 'var(--radius-lg)', cursor: 'pointer', transition: 'all 0.2s',
                                                display: 'flex', alignItems: 'center', gap: 'var(--space-md)'
                                            }}
                                        >
                                            <input type="radio" checked={selectedPaymentMethod === pm.code} readOnly style={{ accentColor: 'var(--primary)' }} />
                                            <div style={{ flex: 1, fontWeight: 700, color: 'var(--text-main)' }}>
                                                {pm.name}
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div style={{ marginBottom: 'var(--space-2xl)' }}>
                                    <label style={{ display: 'block', fontWeight: 600, marginBottom: 'var(--space-xs)', color: 'var(--text-main)' }}>Order Notes (Optional)</label>
                                    <textarea
                                        className="input"
                                        value={orderNotes}
                                        onChange={e => setOrderNotes(e.target.value)}
                                        placeholder="Notes about your order, e.g. special notes for delivery."
                                        rows={3}
                                        style={{ width: '100%', resize: 'vertical' }}
                                    />
                                </div>

                                {placeOrderMutation.isError && (
                                    <div style={{ background: 'var(--error-light)', borderLeft: '4px solid var(--error)', color: 'var(--error)', padding: 'var(--space-md)', marginBottom: 'var(--space-lg)', borderRadius: 'var(--radius-sm)' }}>
                                        {((placeOrderMutation.error as any)?.response?.data?.message) || 'An error occurred while placing the order. Please try again.'}
                                    </div>
                                )}

                                <div style={{ borderTop: '1px solid var(--border)', marginTop: 'var(--space-xl)', paddingTop: 'var(--space-xl)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <button onClick={() => setCurrentStep(2)} className="btn btn-ghost" disabled={placeOrderMutation.isLoading}>← Back to Shipping</button>
                                    <button
                                        onClick={() => placeOrderMutation.mutate()}
                                        disabled={!selectedPaymentMethod || placeOrderMutation.isLoading}
                                        className="btn btn-primary btn-lg"
                                        style={{ padding: '0 var(--space-3xl)' }}
                                    >
                                        {placeOrderMutation.isLoading ? <Loader2 className="animate-spin" /> : 'Place Order'}
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Right Column (Order Summary) */}
                    <div>
                        <div className="card" style={{ position: 'sticky', top: 'var(--space-xl)' }}>
                            <h3 style={{ margin: '0 0 var(--space-xl) 0', fontSize: '1.2rem', fontWeight: 800 }}>Order Summary</h3>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)', marginBottom: 'var(--space-xl)', maxHeight: '300px', overflowY: 'auto', paddingRight: 'var(--space-xs)' }}>
                                {items.map(item => (
                                    <div key={`${item.id}-${item.variant_id}`} style={{ display: 'flex', gap: 'var(--space-sm)' }}>
                                        <div style={{ width: 64, height: 64, borderRadius: 'var(--radius-sm)', background: 'var(--bg-main)', flexShrink: 0, overflow: 'hidden', border: '1px solid var(--border)' }}>
                                            {item.image ? <img src={item.image} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <Package color="var(--text-muted)" style={{ margin: 12 }} />}
                                        </div>
                                        <div style={{ flex: 1 }}>
                                            <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-main)', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{item.name}</div>
                                            <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Qty: {item.quantity} × {formatPrice(item.price)}</div>
                                        </div>
                                        <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--primary)' }}>
                                            {formatPrice(item.price * item.quantity)}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div style={{ borderTop: '1px solid var(--border)', paddingTop: 'var(--space-lg)', display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-main)' }}>
                                    <span>Subtotal</span>
                                    <span>{formatPrice(subtotal)}</span>
                                </div>

                                {coupon && (
                                    <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--success)' }}>
                                        <span>Discount ({coupon.code})</span>
                                        <span>-{formatPrice(discountAmount)}</span>
                                    </div>
                                )}

                                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
                                    <span>Shipping</span>
                                    <span>{currentStep >= 3 ? formatPrice(shippingCost) : 'Calculated next step'}</span>
                                </div>

                                <div style={{ borderTop: '1px solid var(--border)', paddingTop: 'var(--space-md)', marginTop: 'var(--space-sm)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={{ fontSize: '1.2rem', fontWeight: 600 }}>Total</span>
                                    <span style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--primary)' }}>{formatPrice(total)}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Idle Warning Modal */}
            {showIdleModal && (
                <>
                    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 'var(--z-modal-backdrop)' }} />
                    <div className="card" style={{ position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', zIndex: 'var(--z-modal)', width: '90%', maxWidth: 400, textAlign: 'center' }}>
                        <Clock size={48} color="var(--warning)" style={{ margin: '0 auto var(--space-md) auto' }} />
                        <h2 style={{ fontSize: '1.5rem', fontWeight: 800, margin: '0 0 var(--space-sm) 0' }}>Are you still there?</h2>
                        <p style={{ color: 'var(--text-muted)', marginBottom: 'var(--space-xl)' }}>
                            Your checkout session will expire in <strong>{idleTimeLeft}</strong> seconds to reserve inventory for others.
                        </p>
                        <div style={{ display: 'flex', gap: 'var(--space-md)', justifyContent: 'center' }}>
                            <button onClick={() => window.location.href = '/cart'} className="btn btn-ghost" style={{ flex: 1 }}>Leave</button>
                            <button onClick={() => setShowIdleModal(false)} className="btn btn-primary" style={{ flex: 1 }}>Stay</button>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default CheckoutPage;
