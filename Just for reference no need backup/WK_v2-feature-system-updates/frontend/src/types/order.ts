import { Product } from './product'

// Order types
export interface OrderItem {
  id: number
  order_id: number
  product_id: number | null
  product_name: string
  product_sku: string | null
  quantity: number
  price: number
  gst_rate: number
  gst_amount: number
  total: number
  product?: Product
}

export interface Order {
  id: number
  order_id: string
  user_id: number | null
  status: OrderStatus
  subtotal: number
  gst_amount: number
  shipping_amount: number
  discount_amount: number
  total: number
  currency: string
  payment_status: PaymentStatus
  payment_method: string | null
  razorpay_order_id: string | null
  razorpay_payment_id: string | null
  shipping_name: string
  shipping_email: string
  shipping_phone: string
  shipping_address_line1: string
  shipping_address_line2: string | null
  shipping_city: string
  shipping_state: string
  shipping_pincode: string
  shipping_country: string
  notes: string | null
  shipped_at: string | null
  delivered_at: string | null
  created_at: string
  updated_at: string
  items: OrderItem[]
}

export type OrderStatus = 
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled'
  | 'refunded'

export type PaymentStatus = 
  | 'pending'
  | 'paid'
  | 'failed'
  | 'refunded'

export interface OrdersState {
  orders: Order[]
  currentOrder: Order | null
  isLoading: boolean
  error: string | null
  pagination: {
    current_page: number
    last_page: number
    per_page: number
    total: number
  } | null
}

export interface OrdersResponse {
  success: boolean
  data: {
    orders: Order[]
    pagination: {
      current_page: number
      last_page: number
      per_page: number
      total: number
    }
  }
}

export interface OrderResponse {
  success: boolean
  data: {
    order: Order
  }
}

export interface TrackOrderResponse {
  success: boolean
  data: {
    order: {
      order_id: string
      status: OrderStatus
      status_label: string
      payment_status: PaymentStatus
      total: number
      items: Array<{
        product_name: string
        quantity: number
        price: number
        total: number
      }>
      shipping: {
        name: string
        city: string
        state: string
      }
      created_at: string
      shipped_at: string | null
      delivered_at: string | null
    }
  }
}
