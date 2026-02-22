import api from './api';
import { Currency, Timezone, GlobalizationContext } from '../types/globalization';

export const globalizationService = {
    getContext: async (): Promise<GlobalizationContext> => {
        const { data } = await api.get('/context');
        return data.data;
    },

    getCurrencies: async (): Promise<Currency[]> => {
        const { data } = await api.get('/settings/currencies');
        return data.data;
    },

    switchCurrency: async (currencyCode: string): Promise<void> => {
        await api.post('/settings/currency/switch', { currency: currencyCode });
    },

    getTimezones: async (): Promise<Timezone[]> => {
        const { data } = await api.get('/settings/timezones');
        return data.data;
    },

    switchTimezone: async (timezoneId: number): Promise<void> => {
        await api.post('/settings/timezone/switch', { timezone_id: timezoneId });
    },

    // Admin endpoints
    createCurrency: async (data: Partial<Currency>): Promise<Currency> => {
        const response = await api.post('/admin/currencies', data);
        return response.data.data;
    },

    updateCurrency: async (id: number, data: Partial<Currency>): Promise<Currency> => {
        const response = await api.put(`/admin/currencies/${id}`, data);
        return response.data.data;
    },

    deleteCurrency: async (id: number): Promise<void> => {
        await api.delete(`/admin/currencies/${id}`);
    },

    toggleCurrency: async (id: number): Promise<Currency> => {
        const response = await api.post(`/admin/currencies/${id}/toggle`);
        return response.data.data;
    },

    setDefaultCurrency: async (id: number): Promise<Currency> => {
        const response = await api.post(`/admin/currencies/${id}/default`);
        return response.data.data;
    },
};
