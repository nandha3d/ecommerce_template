import api from './api';

export const addressService = {
    getAddresses: () => api.get('/addresses'),
    getAddress: (id: number) => api.get(`/addresses/${id}`),
    createAddress: (data: any) => api.post('/addresses', data),
    updateAddress: (id: number, data: any) => api.put(`/addresses/${id}`, data),
    deleteAddress: (id: number) => api.delete(`/addresses/${id}`),
    setDefault: (id: number) => api.post(`/addresses/${id}/default`),
};

export default addressService;
