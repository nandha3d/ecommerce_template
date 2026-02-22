import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useAppSelector, useAppDispatch } from '../hooks'
import { fetchCart } from '../store/slices/cartSlice'
import { checkoutService, loadRazorpayScript } from '../services'
import { Button, Input } from '../components/ui'
import { ShippingAddress, RazorpayResponse, RazorpayPaymentError } from '../types'
import toast from 'react-hot-toast'

const checkoutSchema = z.object({
  shipping_name: z.string().min(2, 'Name is required'),
  shipping_email: z.string().email('Invalid email address'),
  shipping_phone: z.string().min(10, 'Phone number must be at least 10 digits'),
  shipping_address_line1: z.string().min(5, 'Address is required'),
  shipping_address_line2: z.string().optional(),
  shipping_city: z.string().min(2, 'City is required'),
  shipping_state: z.string().min(2, 'State is required'),
  shipping_pincode: z.string().min(6, 'Pincode must be 6 digits').max(6),
  notes: z.string().optional(),
})

type CheckoutFormData = z.infer<typeof checkoutSchema>

export default function CheckoutPage() {
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const { cart } = useAppSelector((state) => state.cart)
  const { user } = useAppSelector((state) => state.auth)

  const [isProcessing, setIsProcessing] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      shipping_name: user?.name || '',
      shipping_email: user?.email || '',
      shipping_phone: user?.phone || '',
    },
  })

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
    }).format(price)
  }

  const onSubmit = async (data: CheckoutFormData) => {
    if (!cart || cart.items.length === 0) {
      toast.error('Your cart is empty')
      return
    }

    setIsProcessing(true)

    try {
      // Load Razorpay script
      const loaded = await loadRazorpayScript()
      if (!loaded) {
        toast.error('Failed to load payment gateway')
        setIsProcessing(false)
        return
      }

      // Initialize checkout
      const response = await checkoutService.initCheckout(data as ShippingAddress)

      // Store guest access token if present (for guest orders)
      const guestAccessToken = response.data.guest_access_token

      // Open Razorpay checkout
      const options = {
        key: response.data.razorpay.key_id,
        amount: response.data.razorpay.amount,
        currency: response.data.razorpay.currency,
        name: 'WaferKings',
        description: `Order #${response.data.order.order_id}`,
        order_id: response.data.razorpay.order_id,
        prefill: {
          name: response.data.customer.name,
          email: response.data.customer.email,
          contact: response.data.customer.phone,
        },
        theme: {
          color: '#16a34a',
        },
        handler: async (razorpayResponse: RazorpayResponse) => {
          try {
            // Verify payment
            const verifyResponse = await checkoutService.verifyPayment({
              razorpay_order_id: razorpayResponse.razorpay_order_id,
              razorpay_payment_id: razorpayResponse.razorpay_payment_id,
              razorpay_signature: razorpayResponse.razorpay_signature,
            })

            // Refresh cart
            dispatch(fetchCart())

            // Navigate to success page with tracking token
            toast.success('Payment successful!')
            navigate(`/order-success/${verifyResponse.data.order.order_id}`, {
              state: { trackingToken: guestAccessToken }
            })
          } catch (error: unknown) {
            // FIX: Reset processing state and show proper error message
            setIsProcessing(false)
            const errorMessage = error instanceof Error
              ? error.message
              : (error as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Payment verification failed. Please contact support.'
            toast.error(errorMessage)
          }
        },
        modal: {
          ondismiss: () => {
            setIsProcessing(false)
            toast.error('Payment cancelled')
          },
        },
      }

      const razorpay = new window.Razorpay(options)

      // FIX: Handle Razorpay payment failures (card declined, insufficient funds, etc.)
      razorpay.on('payment.failed', (response: RazorpayPaymentError) => {
        setIsProcessing(false)
        const errorMessage = response.error.description || response.error.reason || 'Payment failed'
        toast.error(errorMessage)
      })

      razorpay.open()
    } catch (error: unknown) {
      // Show actual error message from API if available
      const errorMessage =
        (error as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        (error instanceof Error ? error.message : 'Failed to initialize checkout')
      toast.error(errorMessage)
      console.error('Checkout init error:', error)
      setIsProcessing(false)
    }
  }

  if (!cart || cart.items.length === 0) {
    navigate('/cart')
    return null
  }

  return (
    <div className="py-10 lg:py-16 bg-gray-50 min-h-screen">
      <div className="container-custom">
        <h1 className="text-3xl font-display font-bold text-gray-900 mb-8">
          Checkout
        </h1>

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Shipping Details */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white rounded-xl shadow-md border border-gray-100 p-8">
                <h2 className="text-xl font-semibold text-gray-900 mb-6 pb-4 border-b border-gray-100">
                  Shipping Information
                </h2>

                <div className="grid md:grid-cols-2 gap-5">
                  <Input
                    label="Full Name"
                    {...register('shipping_name')}
                    error={errors.shipping_name?.message}
                    required
                  />
                  <Input
                    label="Email"
                    type="email"
                    {...register('shipping_email')}
                    error={errors.shipping_email?.message}
                    required
                  />
                  <Input
                    label="Phone"
                    {...register('shipping_phone')}
                    error={errors.shipping_phone?.message}
                    required
                  />
                  <div className="md:col-span-2">
                    <Input
                      label="Address Line 1"
                      {...register('shipping_address_line1')}
                      error={errors.shipping_address_line1?.message}
                      required
                    />
                  </div>
                  <div className="md:col-span-2">
                    <Input
                      label="Address Line 2"
                      {...register('shipping_address_line2')}
                      error={errors.shipping_address_line2?.message}
                    />
                  </div>
                  <Input
                    label="City"
                    {...register('shipping_city')}
                    error={errors.shipping_city?.message}
                    required
                  />
                  <Input
                    label="State"
                    {...register('shipping_state')}
                    error={errors.shipping_state?.message}
                    required
                  />
                  <Input
                    label="Pincode"
                    {...register('shipping_pincode')}
                    error={errors.shipping_pincode?.message}
                    required
                  />
                  <div className="md:col-span-2">
                    <label className="label">Order Notes (Optional)</label>
                    <textarea
                      {...register('notes')}
                      className="input min-h-[100px]"
                      placeholder="Any special instructions..."
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-xl shadow-md border border-gray-100 p-6 sticky top-24">
                <h3 className="text-xl font-semibold text-gray-900 mb-5 pb-4 border-b border-gray-100">
                  Order Summary
                </h3>

                <div className="space-y-4 mb-5">
                  {cart.items.map((item) => (
                    <div key={item.id} className="flex justify-between items-center text-sm">
                      <span className="text-gray-700 flex-1 pr-4">
                        {item.product.name} <span className="text-gray-500">× {item.quantity}</span>
                      </span>
                      <span className="font-medium text-gray-900">{formatPrice(item.line_total)}</span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-gray-100 pt-4 space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Subtotal</span>
                    <span className="text-gray-900">{formatPrice(cart.subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">GST (5%)</span>
                    <span className="text-gray-900">{formatPrice(cart.total_gst)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Shipping</span>
                    <span className={cart.subtotal >= 500 ? 'text-green-600 font-medium' : 'text-gray-900'}>
                      {cart.subtotal >= 500 ? 'Free' : formatPrice(50)}
                    </span>
                  </div>
                  <div className="flex justify-between font-bold text-lg pt-3 border-t border-gray-200 mt-3">
                    <span className="text-gray-900">Total</span>
                    <span className="text-primary-600">
                      {formatPrice(cart.total + (cart.subtotal >= 500 ? 0 : 50))}
                    </span>
                  </div>
                </div>

                <Button
                  type="submit"
                  className="w-full mt-6 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 shadow-lg"
                  size="lg"
                  isLoading={isProcessing}
                >
                  Pay Now
                </Button>

                <p className="text-xs text-gray-500 text-center mt-4 flex items-center justify-center gap-1">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                  </svg>
                  Secure payment powered by Razorpay
                </p>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
