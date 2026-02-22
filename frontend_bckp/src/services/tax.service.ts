import api from './api';
import { TaxRate, TaxRule, TaxCalculationRequest, TaxCalculationResult } from '../types/tax';

export const taxService = {
    // Tax Rates CRUD
    getTaxRates: async (): Promise<TaxRate[]> => {
        const { data } = await api.get('/admin/taxes/rates');
        return data.data;
    },

    getTaxRate: async (id: number): Promise<TaxRate> => {
        const { data } = await api.get(`/admin/taxes/rates/${id}`);
        return data.data;
    },

    createTaxRate: async (rateData: Partial<TaxRate>): Promise<TaxRate> => {
        const { data } = await api.post('/admin/taxes/rates', rateData);
        return data.data;
    },

    updateTaxRate: async (id: number, rateData: Partial<TaxRate>): Promise<TaxRate> => {
        const { data } = await api.put(`/admin/taxes/rates/${id}`, rateData);
        return data.data;
    },

    deleteTaxRate: async (id: number): Promise<void> => {
        await api.delete(`/admin/taxes/rates/${id}`);
    },

    // Tax Rules CRUD
    getTaxRules: async (): Promise<TaxRule[]> => {
        const { data } = await api.get('/admin/taxes/rules');
        return data.data;
    },

    getTaxRule: async (id: number): Promise<TaxRule> => {
        const { data } = await api.get(`/admin/taxes/rules/${id}`);
        return data.data;
    },

    createTaxRule: async (ruleData: Partial<TaxRule>): Promise<TaxRule> => {
        const { data } = await api.post('/admin/taxes/rules', ruleData);
        return data.data;
    },

    updateTaxRule: async (id: number, ruleData: Partial<TaxRule>): Promise<TaxRule> => {
        const { data } = await api.put(`/admin/taxes/rules/${id}`, ruleData);
        return data.data;
    },

    deleteTaxRule: async (id: number): Promise<void> => {
        await api.delete(`/admin/taxes/rules/${id}`);
    },

    // Tax Calculation
    calculateTax: async (request: TaxCalculationRequest): Promise<TaxCalculationResult> => {
        const { data } = await api.post('/admin/taxes/calculate', request);
        return data.data;
    },
};
