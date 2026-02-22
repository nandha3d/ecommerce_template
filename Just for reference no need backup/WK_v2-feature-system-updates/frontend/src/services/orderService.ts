import api from './api'
import { OrdersResponse, OrderResponse, TrackOrderResponse } from '../types'

export const orderService = {
  async getOrders(params?: {
    page?: number
    per_page?: number
  }): Promise<OrdersResponse> {
    const response = await api.get<OrdersResponse>('/orders', { params })
    return response.data
  },

  async getOrder(orderId: number): Promise<OrderResponse> {
    const response = await api.get<OrderResponse>(`/orders/${orderId}`)
    return response.data
  },

  async trackOrder(orderId: string): Promise<TrackOrderResponse> {
    const response = await api.get<TrackOrderResponse>(`/track/${orderId}`)
    return response.data
  },
}
