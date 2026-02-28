import api from './api';
import type {
    Product,
    Category,
    Brand,
    Order,
    Coupon,
    User,
    SystemSetting,
    ProductVariant
} from '../types/admin';

export const adminService = {
    // Dashboard
    getStats: () => api.get('/admin/analytics/dashboard'),

    // Products
    getProducts: (params?: Record<string, any>) => api.get<{ data: Product[] }>('/admin/products', { params }),
    getProduct: (id: string | number) => api.get<{ data: Product }>(`/admin/products/${id}`),
    createProduct: (data: Partial<Product>) => api.post<{ data: Product }>('/admin/products', data),
    updateProduct: (id: string | number, data: Partial<Product>) => api.put<{ data: Product }>(`/admin/products/${id}`, data),
    deleteProduct: (id: string | number) => api.delete(`/admin/products/${id}`),
    bulkProducts: (action: string, ids: number[]) => api.post('/admin/products/bulk', { action, ids }),
    importProducts: (formData: FormData) => api.post('/admin/products/import', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    }),
    exportProducts: () => api.get('/admin/products/export', { responseType: 'blob' }),

    // Attributes
    getAttributes: () => api.get('/admin/attributes'),
    getAttributeTypes: () => api.get('/admin/attributes/types'),
    createAttribute: (data: any) => api.post('/admin/attributes', data),
    updateAttribute: (id: string | number, data: any) => api.put(`/admin/attributes/${id}`, data),
    deleteAttribute: (id: string | number) => api.delete(`/admin/attributes/${id}`),

    // Categories
    getCategories: () => api.get<{ data: Category[] }>('/admin/categories'),
    createCategory: (data: Partial<Category>) => api.post('/admin/categories', data),
    updateCategory: (id: string | number, data: Partial<Category>) => api.put(`/admin/categories/${id}`, data),
    deleteCategory: (id: string | number) => api.delete(`/admin/categories/${id}`),

    // Brands
    getBrands: () => api.get<{ data: Brand[] }>('/admin/brands'),
    createBrand: (data: Partial<Brand>) => api.post('/admin/brands', data),
    updateBrand: (id: string | number, data: Partial<Brand>) => api.put(`/admin/brands/${id}`, data),
    deleteBrand: (id: string | number) => api.delete(`/admin/brands/${id}`),

    // Orders
    getOrders: (params?: Record<string, any>) => api.get<{ data: Order[] }>('/admin/orders', { params }),
    getOrder: (id: string | number) => api.get<{ data: Order }>(`/admin/orders/${id}`),
    updateOrderStatus: (id: string | number, status: string) => api.put(`/admin/orders/${id}/status`, { status }),
    cancelOrder: (id: string | number) => api.post(`/admin/orders/${id}/cancel`),

    // Customers
    getCustomers: (params?: Record<string, any>) => api.get<{ data: User[] }>('/admin/customers', { params }),
    getCustomer: (id: string | number) => api.get<{ data: User }>(`/admin/customers/${id}`),

    // Coupons
    getCoupons: (params?: Record<string, any>) => api.get<{ data: Coupon[] }>('/admin/coupons', { params }),
    getCoupon: (id: string | number) => api.get<{ data: Coupon }>(`/admin/coupons/${id}`),
    createCoupon: (data: Partial<Coupon>) => api.post('/admin/coupons', data),
    updateCoupon: (id: string | number, data: Partial<Coupon>) => api.put(`/admin/coupons/${id}`, data),
    deleteCoupon: (id: string | number) => api.delete(`/admin/coupons/${id}`),

    // System Settings
    getSystemSettings: (group?: string) => api.get<{ data: SystemSetting[] }>('/admin/settings/system', { params: { group } }),
    updateSystemSettings: (settings: Record<string, any>) => api.post('/admin/settings/system', { settings }),

    // Taxes
    getTaxRates: () => api.get('/admin/settings/taxes'),
    createTaxRate: (data: any) => api.post('/admin/settings/taxes', data),
    updateTaxRate: (id: number, data: any) => api.put(`/admin/settings/taxes/${id}`, data),
    deleteTaxRate: (id: number) => api.delete(`/admin/settings/taxes/${id}`),

    // Localization
    getCurrencies: () => api.get('/admin/settings/currencies'),
    getTimezones: () => api.get('/admin/settings/timezones'),
    createCurrency: (data: any) => api.post('/admin/currencies', data),
    updateCurrency: (id: number, data: any) => api.put(`/admin/currencies/${id}`, data),
    deleteCurrency: (id: number) => api.delete(`/admin/currencies/${id}`),
    toggleCurrency: (id: number) => api.post(`/admin/currencies/${id}/toggle`),
    setDefaultCurrency: (id: number) => api.post(`/admin/currencies/${id}/default`),
    toggleTimezone: (id: number) => api.post(`/admin/timezones/${id}/toggle`),
    setDefaultTimezone: (id: number) => api.post(`/admin/timezones/${id}/default`),

    // Return Management (Admin)
    getReturns: (params?: Record<string, any>) => api.get('/admin/returns', { params }),
    getReturn: (id: number) => api.get(`/admin/returns/${id}`),
    updateReturnStatus: (id: number, data: { status: string; notes?: string }) => api.post(`/admin/returns/${id}/status`, data),
    processReturnRefund: (id: number, data?: any) => api.post(`/admin/returns/${id}/refund`, data),

    // Abandoned Carts (Admin)
    getAbandonedCarts: (params?: Record<string, any>) => api.get('/admin/abandoned-carts', { params }),
    nudgeAbandonedCart: (id: number) => api.post(`/admin/abandoned-carts/${id}/nudge`),

    // Review Management
    getReviews: (params?: Record<string, any>) => api.get('/admin/reviews', { params }),
    approveReview: (id: number) => api.post(`/admin/reviews/${id}/approve`),
    rejectReview: (id: number) => api.post(`/admin/reviews/${id}/reject`),
    deleteReview: (id: number) => api.delete(`/admin/reviews/${id}`),

    // Advanced Variant Operations
    getVariantBuilderConfig: () => Promise.resolve({ data: { data: null } }), // Fallback to React component's DEFAULT_CONFIG
    persistMatrix: (productId: number, variants: ProductVariant[]) => api.post(`/admin/products/${productId}/variants/persist-matrix`, { variants }),
    duplicateVariant: (id: number) => api.post(`/admin/variants/${id}/duplicate`),
    bulkUpdateStock: (items: { id: number, change: number, reason: string }[]) => api.post('/admin/variants/bulk-stock', { variants: items }),
    bulkUpdatePrice: (items: { id: number, price: number, sale_price?: number }[]) => api.post('/admin/variants/bulk-price', { variants: items }),
    bulkDeleteVariants: (ids: number[]) => api.post('/admin/variants/bulk-delete', { ids }),

    // User Management
    getUsers: (params?: Record<string, any>) => api.get<{ data: User[] }>('/admin/users', { params }),
    getUser: (id: string | number) => api.get<{ data: User }>(`/admin/users/${id}`),
    createUser: (data: Partial<User>) => api.post('/admin/users', data),
    updateUser: (id: string | number, data: Partial<User>) => api.put(`/admin/users/${id}`, data),
    deleteUser: (id: string | number) => api.delete(`/admin/users/${id}`),
    toggleUserStatus: (id: string | number) => api.post(`/admin/users/${id}/toggle-status`),
    changeUserRole: (id: string | number, role: string) => api.post(`/admin/users/${id}/role`, { role }),

    // Location / Globalization
    getCountries: () => api.get('/settings/locations/countries'),
    getStates: (countryCode: string) => api.get(`/settings/locations/states/${countryCode}`),

    // Fraud Detection
    getFraudDashboard: () => api.get('/admin/fraud/dashboard'),
    getFraudChecks: () => api.get('/admin/fraud/checks'),
    getBlockedEntities: () => api.get('/admin/fraud/blocked'),
    blockEntity: (data: { type: string, value: string, reason?: string }) => api.post('/admin/fraud/block', data),
    unblockEntity: (id: string | number) => api.delete(`/admin/fraud/unblock/${id}`),
    getFailedPayments: () => api.get('/admin/fraud/failed-payments'),

    // Theme Settings
    getThemeSettings: () => api.get('/admin/theme'),
    updateThemeSettings: (data: any) => api.put('/admin/theme', data),

    // Uploads
    uploadImage: (formData: FormData) => api.post('/admin/upload/image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    }),

    // CMS (Pages)
    getPages: (params?: Record<string, any>) => api.get('/admin/pages', { params }),
    getPage: (id: string | number) => api.get(`/admin/pages/${id}`),
    createPage: (data: any) => api.post('/admin/pages', data),
    updatePage: (id: string | number, data: any) => api.put(`/admin/pages/${id}`, data),
    deletePage: (id: string | number) => api.delete(`/admin/pages/${id}`),

    // Modules
    getModules: () => api.get('/v1/modules'),
    toggleModule: (slug: string) => api.post(`/v1/modules/${slug}/toggle`),

    // Bundles
    getBundles: (params?: Record<string, any>) => api.get('/admin/bundles', { params }),
    getBundle: (id: string | number) => api.get(`/admin/bundles/${id}`),
    createBundle: (data: any) => api.post('/admin/bundles', data),
    updateBundle: (id: string | number, data: any) => api.put(`/admin/bundles/${id}`, data),
    deleteBundle: (id: string | number) => api.delete(`/admin/bundles/${id}`),

    // Price Offers
    getPriceOffers: (params?: Record<string, any>) => api.get('/admin/price-offers', { params }),
    getPriceOffer: (id: string | number) => api.get(`/admin/price-offers/${id}`),
    createPriceOffer: (data: any) => api.post('/admin/price-offers', data),
    updatePriceOffer: (id: string | number, data: any) => api.put(`/admin/price-offers/${id}`, data),
    deletePriceOffer: (id: string | number) => api.delete(`/admin/price-offers/${id}`),
};
