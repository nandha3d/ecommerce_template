import { useState, useEffect } from 'react'
import { useParams, useNavigate, useSearchParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Search, Package, CheckCircle, Truck, MapPin, Clock, AlertTriangle } from 'lucide-react'
import { orderService } from '../services'
import { Button, Input } from '../components/ui'
import { TrackOrderResponse } from '../types'
import { useModuleLicense } from '../hooks'

const trackSchema = z.object({
  orderId: z.string().min(1, 'Order ID is required'),
})

type TrackFormData = z.infer<typeof trackSchema>

export default function TrackOrderPage() {
  const { orderId: urlOrderId } = useParams<{ orderId: string }>()
  const [searchParams] = useSearchParams()
  const urlToken = searchParams.get('token') || undefined
  const navigate = useNavigate()

  const [orderData, setOrderData] = useState<TrackOrderResponse['data']['order'] | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<TrackFormData>({
    resolver: zodResolver(trackSchema),
    defaultValues: {
      orderId: urlOrderId || '',
    },
  })

  // Core function to fetch order data
  const fetchOrder = async (orderId: string, token?: string) => {
    setIsLoading(true)
    setError(null)

    try {
      const response = await orderService.trackOrder(orderId)
      setOrderData(response.data.order)
      // Preserve token in URL for guest orders
      if (token) {
        navigate(`/track/${orderId}?token=${token}`, { replace: true })
      } else {
        navigate(`/track/${orderId}`, { replace: true })
      }
    } catch {
      setError('Order not found. Please check your order ID.')
      setOrderData(null)
    } finally {
      setIsLoading(false)
    }
  }

  // Form submit handler (no token - manual search)
  const onSubmit = async (data: TrackFormData) => {
    await fetchOrder(data.orderId)
  }

  // Auto-fetch if URL has order ID
  useEffect(() => {
    if (urlOrderId) {
      fetchOrder(urlOrderId, urlToken)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [urlOrderId, urlToken])

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
    }).format(price)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'delivered':
        return <CheckCircle className="w-6 h-6 text-green-600" />
      case 'shipped':
        return <Truck className="w-6 h-6 text-blue-600" />
      default:
        return <Package className="w-6 h-6 text-gray-600" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'delivered':
        return 'bg-green-100 text-green-800'
      case 'shipped':
        return 'bg-blue-100 text-blue-800'
      case 'confirmed':
      case 'processing':
        return 'bg-yellow-100 text-yellow-800'
      case 'cancelled':
      case 'refunded':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  // Check if module is licensed
  const { isActive: isLicensed, isLoading: isLicenseLoading } = useModuleLicense('track_order')

  // Show module not available message if not licensed
  if (!isLicenseLoading && !isLicensed) {
    return (
      <div className="pt-24 pb-8 lg:pb-12">
        <div className="container-custom max-w-2xl">
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-8 text-center">
            <AlertTriangle className="w-16 h-16 mx-auto text-amber-500 mb-4" />
            <h1 className="text-2xl font-display font-bold text-gray-900 mb-2">
              Feature Not Available
            </h1>
            <p className="text-gray-600 mb-4">
              The order tracking feature is currently not available. Please contact support for assistance with your order.
            </p>
            <Button onClick={() => window.location.href = '/contact'}>
              Contact Support
            </Button>
          </div>
        </div>
      </div>
    )
  }
  return (
    <div className="pt-24 pb-8 lg:pb-12">
      <div className="container-custom max-w-2xl">
        <h1 className="text-3xl font-display font-bold text-gray-900 text-center mb-8">
          Track Your Order
        </h1>

        {/* Search Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="mb-8">
          <div className="flex gap-4">
            <div className="flex-grow">
              <Input
                {...register('orderId')}
                placeholder="Enter your order ID (e.g., WK-XXXXXXXX)"
                error={errors.orderId?.message}
              />
            </div>
            <Button type="submit" isLoading={isLoading}>
              <Search className="w-5 h-5 mr-2" />
              Track
            </Button>
          </div>
        </form>

        {/* Error */}
        {error && (
          <div className="bg-red-50 text-red-700 p-4 rounded-lg text-center mb-8">
            {error}
          </div>
        )}

        {/* Order Details */}
        {orderData && (
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            {/* Header */}
            <div className="p-6 bg-gray-50 border-b">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Order ID</p>
                  <p className="text-xl font-bold text-gray-900">{orderData.order_id}</p>
                </div>
                <span className={`px-4 py-2 rounded-full font-medium ${getStatusColor(orderData.status)}`}>
                  {orderData.status_label}
                </span>
              </div>
            </div>

            {/* Status Timeline */}
            <div className="p-6 border-b">
              <div className="flex items-center space-x-4">
                {getStatusIcon(orderData.status)}
                <div>
                  <p className="font-semibold text-gray-900">{orderData.status_label}</p>
                  <p className="text-sm text-gray-500">
                    {orderData.status === 'delivered' && orderData.delivered_at
                      ? `Delivered on ${formatDate(orderData.delivered_at)}`
                      : orderData.status === 'shipped' && orderData.shipped_at
                        ? `Shipped on ${formatDate(orderData.shipped_at)}`
                        : `Ordered on ${formatDate(orderData.created_at)}`}
                  </p>
                </div>
              </div>
            </div>

            {/* Items */}
            <div className="p-6 border-b">
              <h3 className="font-semibold text-gray-900 mb-4">Order Items</h3>
              <div className="space-y-3">
                {orderData.items.map((item, index) => (
                  <div key={index} className="flex justify-between text-sm">
                    <span className="text-gray-600">
                      {item.product_name} × {item.quantity}
                    </span>
                    <span className="font-medium">{formatPrice(item.total)}</span>
                  </div>
                ))}
              </div>
              <div className="mt-4 pt-4 border-t flex justify-between font-semibold">
                <span>Total</span>
                <span className="text-primary-600">{formatPrice(orderData.total)}</span>
              </div>
            </div>

            {/* Shipping */}
            <div className="p-6">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
                <MapPin className="w-5 h-5 mr-2" />
                Shipping Address
              </h3>
              <p className="text-gray-600">
                {orderData.shipping.name}<br />
                {orderData.shipping.city}, {orderData.shipping.state}
              </p>
            </div>

            {/* Order Date */}
            <div className="p-6 bg-gray-50 border-t">
              <p className="text-sm text-gray-500 flex items-center">
                <Clock className="w-4 h-4 mr-2" />
                Ordered on {formatDate(orderData.created_at)}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
