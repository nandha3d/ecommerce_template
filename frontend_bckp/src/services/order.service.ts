import api from './api';
import type { Order, RefundRequest } from '../types/order';

export const orderService = {
    getOrders: async (params?: any): Promise<{ data: Order[]; total: number }> => {
        const { data } = await api.get('/admin/orders', { params });
        return { data: data.data, total: data.meta.total };
    },

    getOrder: async (id: number): Promise<Order> => {
        const { data } = await api.get(`/admin/orders/${id}`);
        return data.data;
    },

    updateOrderStatus: async (id: number, status: string): Promise<Order> => {
        const { data } = await api.put(`/admin/orders/${id}/status`, { status });
        return data.data;
    },

    cancelOrder: async (id: number): Promise<void> => {
        await api.post(`/api/v1/orders/${id}/cancel`);
    },

    // Refunds
    getRefundRequests: async (): Promise<RefundRequest[]> => {
        const { data } = await api.get('/admin/orders/refunds');
        return data.data;
    },

    approveRefund: async (id: number): Promise<void> => {
        await api.post(`/admin/orders/refunds/${id}/approve`);
    },

    rejectRefund: async (id: number): Promise<void> => {
        await api.post(`/admin/orders/refunds/${id}/reject`);
    },
};
