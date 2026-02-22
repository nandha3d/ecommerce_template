import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import {
    Lock,
    CreditCard,
    Truck,
    MapPin,
    ChevronLeft,
    Loader2,
    Plus,
    CheckCircle2,
    AlertCircle
} from 'lucide-react';
import { useQuery, useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { type RootState } from '../../../store';
import { checkoutService } from '../../../services/checkoutService';
import { addressService } from '../../../services/addressService';
import { Button } from '../../../components/ui/Button';
import { useGlobalization } from '../../../context/GlobalizationContext';

const CheckoutPage: React.FC = () => {
    const { items } = useSelector((state: RootState) => state.cart);
    const { isAuthenticated, user } = useSelector((state: RootState) => state.auth);
    const navigate = useNavigate();
    const { formatPrice, site, currency } = useGlobalization();

    const [step, setStep] = useState(1);
    const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null);
    const [selectedCarrier, setSelectedCarrier] = useState<any>(null);
    const [paymentMethod, setPaymentMethod] = useState<'razorpay' | 'cod'>('razorpay');
    const [notes, setNotes] = useState('');

    // Redirect guest users or empty carts
    useEffect(() => {
        if (!isAuthenticated) {
            toast.error('Please login to checkout');
            navigate('/login?redirect=/checkout');
        }
        if (items.length === 0) {
            navigate('/cart');
        }
    }, [isAuthenticated, items.length, navigate]);

    // Fetch user addresses
    const { data: addressesData, isLoading: isLoadingAddresses } = useQuery({
        queryKey: ['user-addresses'],
        queryFn: () => addressService.getAddresses(),
        enabled: isAuthenticated
    });

    const addresses = addressesData?.data?.data || [];

    // Fetch shipping rates when an address is selected
    const { data: ratesData, isLoading: isLoadingRates, refetch: refetchRates } = useQuery({
        queryKey: ['shipping-rates', selectedAddressId],
        queryFn: () => checkoutService.getShippingRates(selectedAddressId!),
        enabled: !!selectedAddressId,
    });

    const rates = ratesData?.data?.data || [];

    // Form logic
    const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shippingCost = selectedCarrier?.rate || 0;
    const total = subtotal + shippingCost;

    // Mutations
    const checkoutMutation = useMutation({
        mutationFn: (data: any) => checkoutService.initCheckout(data),
        onSuccess: (response) => {
            const { order, razorpay_order_id } = response.data.data;
            if (paymentMethod === 'cod') {
                toast.success('Order placed successfully!');
                navigate('/order-success', { state: { order } });
            } else if (razorpay_order_id) {
                handleRazorpayPayment(order, razorpay_order_id);
            }
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || 'Checkout failed');
        }
    });

    const handleRazorpayPayment = (order: any, razorpayOrderId: string) => {
        const options = {
            key: import.meta.env.VITE_RAZORPAY_KEY_ID,
            amount: total,
            currency: currency.code,
            name: site.name,
            description: `Order #${order.order_number}`,
            order_id: razorpayOrderId,
            handler: async (response: any) => {
                try {
                    await checkoutService.verifyPayment({
                        razorpay_payment_id: response.razorpay_payment_id,
                        razorpay_order_id: response.razorpay_order_id,
                        razorpay_signature: response.razorpay_signature,
                    });
                    toast.success('Payment successful!');
                    navigate('/order-success', { state: { order } });
                } catch (e) {
                    toast.error('Payment verification failed');
                    navigate(`/account/orders/${order.order_number}`);
                }
            },
            prefill: {
                name: user?.name,
                email: user?.email,
                contact: user?.phone,
            },
            theme: {
                color: '#2563eb',
            },
        };

        const rzp = new (window as any).Razorpay(options);
        rzp.open();
    };

    const handlePlaceOrder = () => {
        if (!selectedAddressId || !selectedCarrier) {
            toast.error('Please complete all shipping details');
            return;
        }

        checkoutMutation.mutate({
            shipping_address_id: selectedAddressId,
            shipping_carrier: selectedCarrier.carrier,
            payment_method: paymentMethod,
            notes
        });
    };

    const nextStep = () => {
        if (step === 1 && !selectedAddressId) {
            toast.error('Please select a shipping address');
            return;
        }
        if (step === 2 && !selectedCarrier) {
            toast.error('Please select a shipping carrier');
            return;
        }
        setStep(p => p + 1);
    };

    return (
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: 'var(--space-2xl) var(--space-xl)' }}>
            <button onClick={() => navigate('/cart')} className="btn-ghost" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-xs)', marginBottom: 'var(--space-xl)' }}>
                <ChevronLeft size={18} /> Back to Cart
            </button>
            <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: 'var(--space-xl)' }}>Checkout</h1>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 'var(--space-2xl)', alignItems: 'start' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xl)' }}>
                    {/* Step 1: Address Selection */}
                    <section className="card" style={{ padding: 'var(--space-xl)', opacity: step >= 1 ? 1 : 0.5 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-lg)' }}>
                            <h3 style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                                <MapPin size={20} className={step > 1 ? 'text-success' : 'text-primary'} />
                                1. Shipping Address
                            </h3>
                            {step > 1 && (
                                <button className="btn-link" onClick={() => setStep(1)} style={{ fontSize: '0.9rem' }}>Change</button>
                            )}
                        </div>

                        {step === 1 ? (
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 'var(--space-md)' }}>
                                {isLoadingAddresses ? (
                                    <div className="flex-center" style={{ padding: 'var(--space-xl)', gridColumn: '1/-1' }}>
                                        <Loader2 className="animate-spin" />
                                    </div>
                                ) : addresses.length > 0 ? (
                                    addresses.map((addr: any) => (
                                        <div
                                            key={addr.id}
                                            className={`card ${selectedAddressId === addr.id ? 'border-primary' : ''}`}
                                            style={{
                                                padding: 'var(--space-lg)',
                                                cursor: 'pointer',
                                                border: selectedAddressId === addr.id ? '2px solid var(--primary)' : '1px solid var(--border)',
                                                position: 'relative'
                                            }}
                                            onClick={() => setSelectedAddressId(addr.id)}
                                        >
                                            {selectedAddressId === addr.id && (
                                                <div style={{ position: 'absolute', top: 10, right: 10, color: 'var(--primary)' }}>
                                                    <CheckCircle2 size={18} />
                                                </div>
                                            )}
                                            <div style={{ fontWeight: 700, marginBottom: 4 }}>{addr.name}</div>
                                            <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{addr.address}</div>
                                            <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{addr.city}, {addr.state} - {addr.pincode}</div>
                                            <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginTop: 8 }}>{addr.phone}</div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="flex-center" style={{ padding: 'var(--space-xl)', gridColumn: '1/-1', flexDirection: 'column', gap: 'var(--space-sm)' }}>
                                        <AlertCircle size={32} color="var(--text-muted)" />
                                        <p>No addresses found.</p>
                                        <Link to="/account/addresses" className="btn btn-secondary btn-sm"><Plus size={16} /> Add Address</Link>
                                    </div>
                                )}
                                {addresses.length > 0 && (
                                    <Button
                                        onClick={nextStep}
                                        className="btn-primary"
                                        style={{ gridColumn: '1/-1', marginTop: 'var(--space-md)' }}
                                        disabled={!selectedAddressId}
                                    >
                                        Continue to Shipping
                                    </Button>
                                )}
                            </div>
                        ) : selectedAddressId && (
                            <div style={{ fontSize: '0.95rem', color: 'var(--text-secondary)' }}>
                                {addresses.find((a: any) => a.id === selectedAddressId)?.name}, {addresses.find((a: any) => a.id === selectedAddressId)?.address}
                            </div>
                        )}
                    </section>

                    {/* Step 2: Shipping Method */}
                    <section className="card" style={{ padding: 'var(--space-xl)', opacity: step >= 2 ? 1 : 0.5 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-lg)' }}>
                            <h3 style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                                <Truck size={20} className={step > 2 ? 'text-success' : 'text-primary'} />
                                2. Shipping Carrier
                            </h3>
                            {step > 2 && (
                                <button className="btn-link" onClick={() => setStep(2)} style={{ fontSize: '0.9rem' }}>Change</button>
                            )}
                        </div>

                        {step === 2 && (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
                                {isLoadingRates ? (
                                    <div className="flex-center" style={{ padding: 'var(--space-xl)' }}>
                                        <Loader2 className="animate-spin" />
                                    </div>
                                ) : rates.length > 0 ? (
                                    rates.map((rate: any) => (
                                        <label
                                            key={rate.carrier}
                                            className="card"
                                            style={{
                                                display: 'flex',
                                                justifyContent: 'space-between',
                                                alignItems: 'center',
                                                padding: 'var(--space-lg)',
                                                cursor: 'pointer',
                                                border: selectedCarrier?.carrier === rate.carrier ? '2px solid var(--primary)' : '1px solid var(--border)'
                                            }}
                                        >
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
                                                <input
                                                    type="radio"
                                                    name="carrier"
                                                    checked={selectedCarrier?.carrier === rate.carrier}
                                                    onChange={() => setSelectedCarrier(rate)}
                                                />
                                                <div>
                                                    <div style={{ fontWeight: 700 }}>{rate.carrier_name}</div>
                                                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Estimated delivery: {rate.estimated_days} days</div>
                                                </div>
                                            </div>
                                            <div style={{ fontWeight: 800, color: 'var(--primary)' }}>
                                                {rate.rate === 0 ? 'FREE' : formatPrice(rate.rate)}
                                            </div>
                                        </label>
                                    ))
                                ) : (
                                    <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>Could not calculate rates. Please try again.</p>
                                )}
                                {rates.length > 0 && (
                                    <Button
                                        onClick={nextStep}
                                        className="btn-primary"
                                        style={{ marginTop: 'var(--space-md)' }}
                                        disabled={!selectedCarrier}
                                    >
                                        Continue to Payment
                                    </Button>
                                )}
                            </div>
                        )}
                        {step > 2 && selectedCarrier && (
                            <div style={{ fontSize: '0.95rem', color: 'var(--text-secondary)' }}>
                                {selectedCarrier.carrier_name} — {selectedCarrier.rate === 0 ? 'FREE' : formatPrice(selectedCarrier.rate)}
                            </div>
                        )}
                    </section>

                    {/* Step 3: Payment Method */}
                    <section className="card" style={{ padding: 'var(--space-xl)', opacity: step >= 3 ? 1 : 0.5 }}>
                        <h3 style={{ fontWeight: 700, marginBottom: 'var(--space-xl)', display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                            <CreditCard size={20} className="text-primary" />
                            3. Payment Method
                        </h3>

                        {step === 3 && (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
                                <label
                                    className="card"
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 'var(--space-md)',
                                        padding: 'var(--space-lg)',
                                        cursor: 'pointer',
                                        border: paymentMethod === 'razorpay' ? '2px solid var(--primary)' : '1px solid var(--border)'
                                    }}
                                >
                                    <input type="radio" value="razorpay" checked={paymentMethod === 'razorpay'} onChange={() => setPaymentMethod('razorpay')} />
                                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                                        <span style={{ fontWeight: 700 }}>Online Payment (Razorpay)</span>
                                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Cards, UPI, Netbanking</span>
                                    </div>
                                </label>
                                <label
                                    className="card"
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 'var(--space-md)',
                                        padding: 'var(--space-lg)',
                                        cursor: 'pointer',
                                        border: paymentMethod === 'cod' ? '2px solid var(--primary)' : '1px solid var(--border)'
                                    }}
                                >
                                    <input type="radio" value="cod" checked={paymentMethod === 'cod'} onChange={() => setPaymentMethod('cod')} />
                                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                                        <span style={{ fontWeight: 700 }}>Cash on Delivery (COD)</span>
                                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Pay when you receive the order</span>
                                    </div>
                                </label>

                                <div style={{ marginTop: 'var(--space-md)' }}>
                                    <label style={{ fontSize: '0.9rem', fontWeight: 600, display: 'block', marginBottom: 8 }}>Order Notes (Optional)</label>
                                    <textarea
                                        className="input"
                                        style={{ width: '100%', minHeight: '80px', padding: 'var(--space-sm)' }}
                                        value={notes}
                                        onChange={(e) => setNotes(e.target.value)}
                                        placeholder="Add any instructions for delivery..."
                                    />
                                </div>

                                <Button
                                    onClick={handlePlaceOrder}
                                    className="btn-primary"
                                    style={{ marginTop: 'var(--space-xl)', padding: 'var(--space-md)' }}
                                    isLoading={checkoutMutation.isPending}
                                >
                                    <Lock size={16} style={{ marginRight: 8 }} />
                                    Place Order — {formatPrice(total)}
                                </Button>
                            </div>
                        )}
                    </section>
                </div>

                {/* Sidebar: Order Summary */}
                <div style={{ position: 'sticky', top: '100px' }}>
                    <div className="card" style={{ padding: 'var(--space-xl)' }}>
                        <h3 style={{ fontWeight: 700, marginBottom: 'var(--space-lg)', borderBottom: '1px solid var(--border)', paddingBottom: 'var(--space-md)' }}>
                            Order Summary
                        </h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)', maxHeight: '300px', overflowY: 'auto', marginBottom: 'var(--space-lg)' }}>
                            {items.map((item) => (
                                <div key={`${item.id}-${item.variant_id}`} style={{ display: 'flex', gap: 'var(--space-md)' }}>
                                    <div style={{ width: 50, height: 50, backgroundColor: 'var(--bg-card)', borderRadius: 'var(--radius-sm)', overflow: 'hidden' }}>
                                        <img src={item.image} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                    </div>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ fontSize: '0.9rem', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.name}</div>
                                        <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>Qty: {item.quantity} × {formatPrice(item.price)}</div>
                                    </div>
                                    <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{formatPrice(item.price * item.quantity)}</div>
                                </div>
                            ))}
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)', borderTop: '1px solid var(--border)', paddingTop: 'var(--space-lg)' }}>
                            <div className="flex-between" style={{ fontSize: '0.95rem' }}>
                                <span>Subtotal</span>
                                <span>{formatPrice(subtotal)}</span>
                            </div>
                            <div className="flex-between" style={{ fontSize: '0.95rem' }}>
                                <span>Shipping</span>
                                <span style={{ color: shippingCost === 0 ? 'var(--success)' : 'inherit', fontWeight: shippingCost === 0 ? 600 : 400 }}>
                                    {shippingCost === 0 ? 'FREE' : formatPrice(shippingCost)}
                                </span>
                            </div>
                            <div className="flex-between" style={{ fontSize: '1.25rem', fontWeight: 800, marginTop: 'var(--space-sm)', color: 'var(--primary)' }}>
                                <span>Total</span>
                                <span>{formatPrice(total)}</span>
                            </div>
                        </div>

                        <div style={{ marginTop: 'var(--space-xl)', fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 'var(--space-xs)' }}>
                            <Lock size={12} /> Secure encrypted checkout
                        </div>
                    </div>
                </div>
            </div>

            <style>{`
                .border-primary { border-color: var(--primary) !important; }
                .text-success { color: var(--success) !important; }
                .text-primary { color: var(--primary) !important; }
                @media (max-width: 1024px) {
                    [style*="grid-template-columns: 1fr 380px"] {
                        grid-template-columns: 1fr !important;
                    }
                    [style*="position: sticky"] {
                        position: static !important;
                    }
                }
            `}</style>
        </div>
    );
};

export default CheckoutPage;
