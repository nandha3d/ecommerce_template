import api from './api'

// Types
export interface DashboardStats {
    orders: {
        total: number
        today: number
        this_month: number
        pending: number
        processing: number
    }
    revenue: {
        total: number
        today: number
        this_month: number
    }
    products: {
        total: number
        active: number
        out_of_stock: number
    }
    users: {
        total: number
        today: number
    }
    carts: {
        abandoned: number
    }
}

export interface AdminOrder {
    id: number
    order_id: string
    status: string
    payment_status: string
    total: number
    subtotal: number
    gst_amount: number
    shipping_amount: number
    shipping_name: string
    shipping_email: string
    shipping_phone: string
    shipping_address_line1: string
    shipping_address_line2?: string
    shipping_city: string
    shipping_state: string
    shipping_pincode: string
    courier_name?: string
    awb_number?: string
    packed_at?: string
    shipped_at?: string
    delivered_at?: string
    created_at: string
    user?: {
        id: number
        name: string
        email: string
    }
    items: Array<{
        id: number
        product_name: string
        quantity: number
        price: number
        total: number
    }>
}

export interface OrderUpdateData {
    status: string
    notes?: string
    courier_name?: string
    awb_number?: string
    shipping_label_url?: string
}

export interface AdminProduct {
    id: number
    name: string
    slug: string
    description?: string
    price: number
    sale_price?: number
    stock: number
    is_active: boolean
    image?: string
    image_url?: string
    category?: string
    sku?: string
    weight?: string
    gst_rate: number
}

// Dashboard
export const getDashboard = async (): Promise<DashboardStats> => {
    const response = await api.get('/admin/dashboard')
    return response.data.data
}

// Orders
export const getOrders = async (params?: {
    status?: string
    payment_status?: string
    from_date?: string
    to_date?: string
    search?: string
    page?: number
    per_page?: number
}) => {
    const response = await api.get('/admin/orders', { params })
    return response.data.data
}

export const getOrder = async (orderId: number): Promise<AdminOrder> => {
    const response = await api.get(`/admin/orders/${orderId}`)
    return response.data.data.order
}

export const updateOrderStatus = async (orderId: number, data: OrderUpdateData) => {
    const response = await api.patch(`/admin/orders/${orderId}/status`, data)
    return response.data
}

// Products
export const getProducts = async (params?: {
    search?: string
    page?: number
    per_page?: number
}) => {
    const response = await api.get('/admin/products', { params })
    return response.data.data
}

export const getTrashedProducts = async (params?: {
    search?: string
    page?: number
    per_page?: number
}) => {
    const response = await api.get('/admin/products/trashed', { params })
    return response.data.data
}

export const getProduct = async (productId: number): Promise<AdminProduct> => {
    const response = await api.get(`/admin/products/${productId}`)
    return response.data.data.product
}

export const createProduct = async (data: FormData) => {
    const response = await api.post('/admin/products', data, {
        headers: { 'Content-Type': 'multipart/form-data' },
    })
    return response.data
}

export const updateProduct = async (productId: number, data: FormData) => {
    const response = await api.post(`/admin/products/${productId}`, data, {
        headers: { 'Content-Type': 'multipart/form-data' },
    })
    return response.data
}

export const deleteProduct = async (productId: number) => {
    const response = await api.delete(`/admin/products/${productId}`)
    return response.data
}

export const restoreProduct = async (productId: number) => {
    const response = await api.post(`/admin/products/${productId}/restore`)
    return response.data
}

export const forceDeleteProduct = async (productId: number) => {
    const response = await api.delete(`/admin/products/${productId}/force`)
    return response.data
}

// Users
export const getUsers = async (params?: {
    search?: string
    page?: number
    per_page?: number
}) => {
    const response = await api.get('/admin/users', { params })
    return response.data.data
}

// Abandoned Carts
export const getAbandonedCarts = async (params?: {
    page?: number
    per_page?: number
}) => {
    const response = await api.get('/admin/abandoned-carts', { params })
    return response.data.data
}
