import api from './api';

export const cartService = {
    getCart: () =>
        api.get('/cart'),

    addItem: (productId: number, variantId?: number, quantity: number = 1) =>
        api.post('/cart/items', { product_id: productId, variant_id: variantId, quantity }),

    updateItem: (itemId: number, quantity: number) =>
        api.put(`/cart/items/${itemId}`, { quantity }),

    removeItem: (itemId: number) =>
        api.delete(`/cart/items/${itemId}`),

    clearCart: () =>
        api.delete('/cart'),

    applyCoupon: (code: string) =>
        api.post('/cart/coupon', { code }),

    removeCoupon: () =>
        api.delete('/cart/coupon'),

    getCartSummary: () =>
        api.get('/cart/summary'),

    recoverCart: (token: string) =>
        api.get(`/v1/cart/recover/${token}`),
};

export default cartService;
