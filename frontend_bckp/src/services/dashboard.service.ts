import api from './api';
import type { DashboardStats, AnalyticsReport } from '../types/dashboard';

export const dashboardService = {
    getStats: async (period: string = '30d'): Promise<DashboardStats> => {
        const { data } = await api.get(`/admin/analytics/dashboard?period=${period}`);
        return data.data;
    },

    getSalesReport: async (startDate: string, endDate: string): Promise<AnalyticsReport> => {
        const { data } = await api.get(`/admin/analytics/reports/sales?start=${startDate}&end=${endDate}`);
        return data.data;
    },

    getProductPerformance: async (period: string = '30d'): Promise<any[]> => {
        const { data } = await api.get(`/admin/analytics/reports/products?period=${period}`);
        return data.data;
    },

    getCustomerInsights: async (): Promise<any> => {
        const { data } = await api.get('/admin/analytics/reports/customers');
        return data.data;
    },
};
