import api from './api';

export const orderService = {
    getOrders: (params?: { page?: number; status?: string }) =>
        api.get('/orders', { params }),

    getOrder: (orderNumber: string) =>
        api.get(`/orders/number/${orderNumber}`),

    getOrderById: (id: string | number) =>
        api.get(`/orders/${id}`),

    trackOrder: (orderNumber: string) =>
        api.get(`/track/${orderNumber}`),

    cancelOrder: (id: string | number, reason?: string) =>
        api.post(`/orders/${id}/cancel`, { reason }),

    requestReturn: (id: string | number, data: {
        items: { order_item_id: number; quantity: number; reason: string }[];
        notes?: string;
    }) =>
        api.post(`/orders/${id}/returns`, data),

    getReturnRequests: () =>
        api.get('/returns'),

    getReturnRequest: (id: number) =>
        api.get(`/returns/${id}`),

    cancelReturnRequest: (id: number) =>
        api.post(`/returns/${id}/cancel`),

    downloadInvoice: (id: string | number) =>
        api.get(`/orders/${id}/invoice`, { responseType: 'blob' }),
};

export default orderService;
