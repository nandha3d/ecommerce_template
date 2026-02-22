export {}

interface RazorpayPaymentError {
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
    Razorpay: new (options: import('./types').RazorpayOptions) => {
      open: () => void
      close: () => void
      on: (event: 'payment.failed', callback: (response: RazorpayPaymentError) => void) => void
    }
  }
}
