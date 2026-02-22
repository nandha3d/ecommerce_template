import api from './api'
import { 
  ShippingAddress, 
  CheckoutInitResponse, 
  PaymentVerifyPayload, 
  PaymentVerifyResponse 
} from '../types'

export const checkoutService = {
  async initCheckout(shippingAddress: ShippingAddress): Promise<CheckoutInitResponse> {
    const response = await api.post<CheckoutInitResponse>('/checkout/init', shippingAddress)
    return response.data
  },

  async verifyPayment(payload: PaymentVerifyPayload): Promise<PaymentVerifyResponse> {
    const response = await api.post<PaymentVerifyResponse>('/checkout/verify', payload)
    return response.data
  },
}

// Razorpay script loader
export const loadRazorpayScript = (): Promise<boolean> => {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true)
      return
    }

    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.onload = () => resolve(true)
    script.onerror = () => resolve(false)
    document.body.appendChild(script)
  })
}
