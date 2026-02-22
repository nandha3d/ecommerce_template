import api from './api';

export const adminService = {
    // Dashboard
    getStats: () => api.get('/admin/analytics/dashboard'),

    // Products
    getProducts: (params?: any) => api.get('/admin/products', { params }),
    getProduct: (id: string | number) => api.get(`/admin/products/${id}`),
    createProduct: (data: any) => api.post('/admin/products', data),
    updateProduct: (id: string | number, data: any) => api.put(`/admin/products/${id}`, data),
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
    getVariantBuilderConfig: () => api.get('/configuration/variant-builder'),

    // Categories
    getCategories: () => api.get('/admin/categories'),
    createCategory: (data: any) => api.post('/admin/categories', data),
    updateCategory: (id: string | number, data: any) => api.put(`/admin/categories/${id}`, data),
    deleteCategory: (id: string | number) => api.delete(`/admin/categories/${id}`),

    // Brands
    getBrands: () => api.get('/admin/brands'),
    createBrand: (data: any) => api.post('/admin/brands', data),
    updateBrand: (id: string | number, data: any) => api.put(`/admin/brands/${id}`, data),
    deleteBrand: (id: string | number) => api.delete(`/admin/brands/${id}`),

    // Orders
    getOrders: (params?: any) => api.get('/admin/orders', { params }),
    getOrder: (id: string | number) => api.get(`/admin/orders/${id}`),
    updateOrderStatus: (id: string | number, status: string) => api.put(`/admin/orders/${id}/status`, { status }),
    cancelOrder: (id: string | number) => api.post(`/admin/orders/${id}/cancel`),

    // Bundles
    getBundles: () => api.get('/admin/bundles'),
    getBundle: (id: string | number) => api.get(`/admin/bundles/${id}`),
    createBundle: (data: any) => api.post('/admin/bundles', data),
    updateBundle: (id: string | number, data: any) => api.put(`/admin/bundles/${id}`, data),
    deleteBundle: (id: string | number) => api.delete(`/admin/bundles/${id}`),

    // Price Offers
    getPriceOffers: () => api.get('/admin/offers'),
    getPriceOffer: (id: string | number) => api.get(`/admin/offers/${id}`),
    createPriceOffer: (data: any) => api.post('/admin/offers', data),
    updatePriceOffer: (id: string | number, data: any) => api.put(`/admin/offers/${id}`, data),
    deletePriceOffer: (id: string | number) => api.delete(`/admin/offers/${id}`),

    // Customers
    getCustomers: (params?: any) => api.get('/admin/customers', { params }),
    getCustomer: (id: string | number) => api.get(`/admin/customers/${id}`),

    // Coupons
    getCoupons: (params?: any) => api.get('/admin/coupons', { params }),
    getCoupon: (id: string | number) => api.get(`/admin/coupons/${id}`),
    createCoupon: (data: any) => api.post('/admin/coupons', data),
    updateCoupon: (id: string | number, data: any) => api.put(`/admin/coupons/${id}`, data),
    deleteCoupon: (id: string | number) => api.delete(`/admin/coupons/${id}`),

    // System Settings
    getSystemSettings: (group?: string) => api.get('/admin/settings/system', { params: { group } }),
    updateSystemSettings: (settings: any) => api.post('/admin/settings/system', { settings }),

    // Taxes
    getTaxRates: () => api.get('/admin/settings/taxes'),
    createTaxRate: (data: any) => api.post('/admin/settings/taxes', data),
    updateTaxRate: (id: number, data: any) => api.put(`/admin/settings/taxes/${id}`, data),
    deleteTaxRate: (id: number) => api.delete(`/admin/settings/taxes/${id}`),

    // Localization
    getCurrencies: () => api.get('/admin/settings/currencies'),
    getTimezones: () => api.get('/admin/settings/timezones'),

    // Return Management (Admin)
    getReturns: (params?: any) => api.get('/admin/returns', { params }),
    getReturn: (id: number) => api.get(`/admin/returns/${id}`),
    updateReturnStatus: (id: number, data: { status: string; notes?: string }) => api.post(`/admin/returns/${id}/status`, data),
    processReturnRefund: (id: number, data: { amount?: number; notes?: string }) => api.post(`/admin/returns/${id}/refund`, data),

    // Abandoned Carts (Admin)
    getAbandonedCarts: (params?: any) => api.get('/admin/abandoned-carts', { params }),
    nudgeAbandonedCart: (id: number) => api.post(`/admin/abandoned-carts/${id}/nudge`),

    // Review Management
    getReviews: (params?: any) => api.get('/admin/reviews', { params }),
    approveReview: (id: number) => api.post(`/admin/reviews/${id}/approve`),
    rejectReview: (id: number) => api.post(`/admin/reviews/${id}/reject`),
    deleteReview: (id: number) => api.delete(`/admin/reviews/${id}`),

    // Advanced Variant Operations
    persistMatrix: (productId: number, variants: any[]) => api.post(`/admin/products/${productId}/variants/persist-matrix`, { variants }),
    duplicateVariant: (id: number) => api.post(`/admin/variants/${id}/duplicate`),
    bulkUpdateStock: (items: { id: number, change: number, reason: string }[]) => api.post('/admin/variants/bulk-stock', { variants: items }),
    bulkUpdatePrice: (items: { id: number, price: number, sale_price?: number }[]) => api.post('/admin/variants/bulk-price', { variants: items }),
    bulkDeleteVariants: (ids: number[]) => api.post('/admin/variants/bulk-delete', { ids }),

    // User Management
    getUsers: (params?: any) => api.get('/admin/users', { params }),
    getUser: (id: string | number) => api.get(`/admin/users/${id}`),
    createUser: (data: any) => api.post('/admin/users', data),
    updateUser: (id: string | number, data: any) => api.put(`/admin/users/${id}`, data),
    deleteUser: (id: string | number) => api.delete(`/admin/users/${id}`),
    toggleUserStatus: (id: string | number) => api.post(`/admin/users/${id}/toggle-status`),
    changeUserRole: (id: string | number, role: string) => api.post(`/admin/users/${id}/role`, { role }),
    resetUserPassword: (id: string | number, data: any) => api.post(`/admin/users/${id}/reset-password`, data),
    getUserActivity: (id: string | number, params?: any) => api.get(`/admin/users/${id}/activity`, { params }),

    // Location / Globalization
    getCountries: () => api.get('/settings/locations/countries'),
    getStates: (countryCode: string) => api.get(`/settings/locations/states/${countryCode}`),

    // Customizations
    getCustomizations: (params?: any) => api.get('/admin/customizations', { params }),
    approveCustomization: (id: string | number) => api.post(`/admin/customizations/${id}/approve`),
    rejectCustomization: (id: string | number) => api.post(`/admin/customizations/${id}/reject`),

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
    resetThemeSettings: () => api.post('/admin/theme/reset'),

    // Uploads
    uploadImage: (formData: FormData) => api.post('/admin/upload/image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    }),

    // CMS (Pages)
    getPages: (params?: any) => api.get('/admin/pages', { params }),
    getPage: (id: string | number) => api.get(`/admin/pages/${id}`),
    createPage: (data: any) => api.post('/admin/pages', data),
    updatePage: (id: string | number, data: any) => api.put(`/admin/pages/${id}`, data),
    deletePage: (id: string | number) => api.delete(`/admin/pages/${id}`),
    publishPage: (id: string | number) => api.post(`/admin/pages/${id}/publish`),
    unpublishPage: (id: string | number) => api.post(`/admin/pages/${id}/unpublish`),
    reorderPages: (data: { id: number, order: number }[]) => api.post('/admin/pages/reorder', { pages: data }),
};
