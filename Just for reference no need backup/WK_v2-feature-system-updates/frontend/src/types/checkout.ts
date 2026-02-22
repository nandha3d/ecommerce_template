// Checkout types
export interface ShippingAddress {
  shipping_name: string
  shipping_email: string
  shipping_phone: string
  shipping_address_line1: string
  shipping_address_line2?: string
  shipping_city: string
  shipping_state: string
  shipping_pincode: string
  shipping_country?: string
  notes?: string
}

export interface CheckoutInitResponse {
  success: boolean
  message: string
  data: {
    order: {
      id: number
      order_id: string
      total: number
    }
    razorpay: {
      order_id: string
      amount: number
      currency: string
      key_id: string
    }
    customer: {
      name: string
      email: string
      phone: string
    }
    // Guest checkout fields
    guest_access_token?: string | null
    tracking_url?: string
  }
}

export interface PaymentVerifyPayload {
  razorpay_order_id: string
  razorpay_payment_id: string
  razorpay_signature: string
}

export interface PaymentVerifyResponse {
  success: boolean
  message: string
  data: {
    order: {
      id: number
      order_id: string
      status: string
      total: number
    }
  }
}

// Razorpay types
export interface RazorpayOptions {
  key: string
  amount: number
  currency: string
  name: string
  description: string
  order_id: string
  prefill: {
    name: string
    email: string
    contact: string
  }
  theme: {
    color: string
  }
  handler: (response: RazorpayResponse) => void
  modal: {
    ondismiss: () => void
  }
}

export interface RazorpayResponse {
  razorpay_order_id: string
  razorpay_payment_id: string
  razorpay_signature: string
}

export interface RazorpayPaymentError {
  error: {
    code: string
    description: string
    reason: string
    source?: string
    step?: string
    metadata?: {
      order_id?: string
      payment_id?: string
    }
  }
}

declare global {
  interface Window {
    Razorpay: new (options: RazorpayOptions) => {
      open: () => void
      close: () => void
      on: (event: 'payment.failed', callback: (response: RazorpayPaymentError) => void) => void
    }
  }
}
