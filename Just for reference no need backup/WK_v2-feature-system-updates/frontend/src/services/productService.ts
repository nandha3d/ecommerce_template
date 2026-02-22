import api from './api'
import { ProductsResponse, ProductResponse } from '../types'

export const productService = {
  async getProducts(params?: {
    category?: string
    search?: string
    sort_by?: string
    sort_order?: 'asc' | 'desc'
    in_stock_only?: boolean
  }): Promise<ProductsResponse> {
    const response = await api.get<ProductsResponse>('/products', { params })
    return response.data
  },

  async getProduct(slugOrId: string): Promise<ProductResponse> {
    const response = await api.get<ProductResponse>(`/products/${slugOrId}`)
    return response.data
  },
}
