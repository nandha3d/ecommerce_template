import { Link, useParams } from 'react-router-dom'
import { CheckCircle, Package, ArrowRight } from 'lucide-react'
import { Button } from '../components/ui'

export default function OrderSuccessPage() {
  const { orderId } = useParams<{ orderId: string }>()

  return (
    <div className="min-h-[70vh] flex items-center justify-center py-12">
      <div className="container-custom max-w-lg text-center">
        <div className="bg-white rounded-2xl shadow-lg p-8">
          <div className="w-20 h-20 mx-auto bg-green-100 rounded-full flex items-center justify-center">
            <CheckCircle className="w-10 h-10 text-green-600" />
          </div>

          <h1 className="mt-6 text-2xl font-bold text-gray-900">
            Order Placed Successfully!
          </h1>

          <p className="mt-4 text-gray-600">
            Thank you for your order. Your order number is:
          </p>

          <div className="mt-4 p-4 bg-gray-50 rounded-lg">
            <p className="text-2xl font-bold text-primary-600">{orderId}</p>
          </div>

          <p className="mt-4 text-sm text-gray-500">
            We've sent a confirmation email with your order details.
            You can track your order using the order number.
          </p>

          <div className="mt-8 space-y-3">
            <Link to={`/track/${orderId}`} className="block">
              <Button className="w-full" size="lg">
                <Package className="w-5 h-5 mr-2" />
                Track Order
              </Button>
            </Link>

            <Link to="/products" className="block">
              <Button variant="outline" className="w-full" size="lg">
                Continue Shopping
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
