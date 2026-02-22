import api from './api'
import { CartResponse, AddToCartPayload } from '../types'

export const cartService = {
  async getCart(): Promise<CartResponse> {
    const response = await api.get<CartResponse>('/cart')
    
    // Store session ID if present
    if (response.data.data.cart.session_id) {
      localStorage.setItem('cart_session_id', response.data.data.cart.session_id)
    }
    
    return response.data
  },

  async addItem(payload: AddToCartPayload): Promise<CartResponse> {
    const response = await api.post<CartResponse>('/cart/items', payload)
    return response.data
  },

  async updateItem(productId: number, quantity: number): Promise<CartResponse> {
    const response = await api.patch<CartResponse>(`/cart/items/${productId}`, { quantity })
    return response.data
  },

  async removeItem(productId: number): Promise<CartResponse> {
    const response = await api.delete<CartResponse>(`/cart/items/${productId}`)
    return response.data
  },

  async clearCart(): Promise<CartResponse> {
    const response = await api.delete<CartResponse>('/cart')
    return response.data
  },

  async mergeCart(sessionId: string): Promise<CartResponse> {
    const response = await api.post<CartResponse>('/cart/merge', { session_id: sessionId })
    return response.data
  },
}
