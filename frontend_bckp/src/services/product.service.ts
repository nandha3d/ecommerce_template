import api from './api';
import type { Product, ProductVariant, Category, Brand } from '../types/product';

export const productService = {
    // Products
    getProducts: async (params?: any): Promise<{ data: Product[]; total: number }> => {
        const { data } = await api.get('/admin/products', { params });
        return { data: data.data, total: data.meta.total };
    },

    getProduct: async (id: number): Promise<Product> => {
        const { data } = await api.get(`/admin/products/${id}`);
        return data.data;
    },

    createProduct: async (productData: any): Promise<Product> => {
        const { data } = await api.post('/admin/products', productData);
        return data.data;
    },

    updateProduct: async (id: number, productData: any): Promise<Product> => {
        const { data } = await api.put(`/admin/products/${id}`, productData);
        return data.data;
    },

    deleteProduct: async (id: number): Promise<void> => {
        await api.delete(`/admin/products/${id}`);
    },

    // Variants
    getVariants: async (id: number): Promise<ProductVariant[]> => {
        const { data } = await api.get(`/api/v1/products/${id}/variants`);
        return data.data;
    },

    // Categories
    getCategories: async (): Promise<Category[]> => {
        const { data } = await api.get('/admin/categories');
        return data.data;
    },

    // Brands
    getBrands: async (): Promise<Brand[]> => {
        const { data } = await api.get('/admin/brands');
        return data.data;
    },
};
