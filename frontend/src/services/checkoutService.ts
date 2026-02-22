import api from './api';

export const checkoutService = {
    initCheckout: (data: {
        shipping_address_id: number;
        billing_address_id?: number;
        shipping_carrier: string;
        payment_method: string;
        notes?: string;
    }) =>
        api.post('/checkout/initiate', data),

    verifyPayment: (data: {
        razorpay_payment_id: string;
        razorpay_order_id: string;
        razorpay_signature: string;
    }) =>
        api.post('/checkout/verify', data),

    getShippingRates: (addressId: number) =>
        api.get(`/checkout/shipping-rates/${addressId}`),

    getPaymentMethods: () =>
        api.get('/payment/methods'),
};

export default checkoutService;
