import axios, { AxiosError } from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';

export const api = axios.create({
    baseURL: API_BASE_URL,
    headers: { 'Content-Type': 'application/json' },
});

// Mock Data for Session
const MOCK_DATA = {
    '/admin/analytics/dashboard': {
        revenue: { total: 125000, change_percentage: 12.5 },
        orders: { total: 450, change_percentage: 8.2 },
        products: { total: 85, change_percentage: 0 },
        customers: { total: 1200, change_percentage: 15.3 },
        revenue_chart: [
            { date: '2024-01-01', amount: 4000 },
            { date: '2024-01-08', amount: 3000 },
            { date: '2024-01-15', amount: 5000 },
            { date: '2024-01-22', amount: 2780 },
            { date: '2024-01-29', amount: 6890 },
            { date: '2024-02-05', amount: 4390 },
            { date: '2024-02-12', amount: 7490 },
        ],
        top_products: [
            { id: 1, name: 'Premium Whey Protein', units_sold: 120, revenue: 6000 },
            { id: 2, name: 'BCAA Energy', units_sold: 95, revenue: 2850 },
            { id: 3, name: 'Multivitamin Elite', units_sold: 80, revenue: 1600 },
        ]
    },
    '/admin/products': {
        data: [
            { id: 1, name: 'Premium Whey Protein', slug: 'premium-whey', base_price: 49.99, stock_quantity: 100, variants_count: 3, status: 'active' },
            { id: 2, name: 'BCAA Energy', slug: 'bcaa-energy', base_price: 29.99, stock_quantity: 50, variants_count: 2, status: 'active' },
            { id: 3, name: 'Multivitamin Elite', slug: 'multivitamin-elite', base_price: 19.99, stock_quantity: 200, variants_count: 1, status: 'active' },
            { id: 4, name: 'Omega-3 Fish Oil', slug: 'omega-3', base_price: 24.99, stock_quantity: 75, variants_count: 1, status: 'draft' },
            { id: 5, name: 'Pre-Workout Blast', slug: 'pre-workout', base_price: 39.99, stock_quantity: 10, variants_count: 4, status: 'active' },
        ],
        meta: { total: 5 }
    }
};

// Request interceptor - add auth token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('admin_token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        // MOCK INTERCEPTOR: Return mock data if endpoint matches
        // Remove trailing slashes and query params for matching
        const cleanUrl = config.url?.split('?')[0].replace(/\/$/, '');

        // Check for mock data matches
        const mockKey = Object.keys(MOCK_DATA).find(key => cleanUrl?.includes(key));

        if (mockKey) {
            console.log(`[MOCK] Serving mock data for: ${config.url}`);
            return {
                ...config,
                adapter: async () => {
                    return {
                        data: { data: MOCK_DATA[mockKey as keyof typeof MOCK_DATA] },
                        status: 200,
                        statusText: 'OK',
                        headers: {},
                        config,
                        request: {}
                    };
                }
            };
        }

        return config;
    },
    (error) => Promise.reject(error)
);

// Response interceptor - handle 401
api.interceptors.response.use(
    (response) => response,
    (error: AxiosError) => {
        if (error.response?.status === 401) {
            console.warn('Unauthorized! Redirecting to login...');
            localStorage.removeItem('admin_token');
            if (window.location.pathname !== '/login') {
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    }
);

export default api;
