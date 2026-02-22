import { Product } from './product'

// Cart types
export interface CartItem {
  id: number
  product_id: number
  product: Product
  quantity: number
  price: number
  line_total: number
}

export interface Cart {
  id: number
  session_id: string
  items: CartItem[]
  subtotal: number
  total_gst: number
  total: number
  total_items: number
}

export interface CartState {
  cart: Cart | null
  isLoading: boolean
  error: string | null
}

export interface CartResponse {
  success: boolean
  message?: string
  data: {
    cart: Cart
  }
}

export interface AddToCartPayload {
  product_id: number
  quantity: number
}

export interface UpdateCartItemPayload {
  productId: number
  quantity: number
}
