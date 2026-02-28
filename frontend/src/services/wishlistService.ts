import api from './api';

export const wishlistService = {
    getWishlist: () => api.get('/wishlist').then(res => res.data),
    addToWishlist: (productId: number) => api.post(`/wishlist/${productId}`).then(res => res.data),
    removeFromWishlist: (productId: number) => api.delete(`/wishlist/${productId}`).then(res => res.data),
};
