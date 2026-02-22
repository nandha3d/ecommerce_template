import api from './api';

export const authService = {
    login: (email: string, password: string) =>
        api.post('/auth/login', { email, password }),

    register: (data: { name: string; email: string; password: string; password_confirmation: string }) =>
        api.post('/auth/register', data),

    logout: () =>
        api.post('/auth/logout'),

    getProfile: () =>
        api.get('/auth/me'),

    updateProfile: (data: { name?: string; email?: string; phone?: string }) =>
        api.put('/auth/profile', data),

    changePassword: (data: { current_password: string; password: string; password_confirmation: string }) =>
        api.put('/auth/password', data),

    forgotPassword: (email: string) =>
        api.post('/auth/forgot-password', { email }),

    resetPassword: (data: { token: string; email: string; password: string; password_confirmation: string }) =>
        api.post('/auth/reset-password', data),
};

export default authService;
