import { Link, useNavigate } from 'react-router-dom'
import { Trash2, Minus, Plus, ShoppingBag, ArrowLeft } from 'lucide-react'
import { useAppDispatch, useAppSelector } from '../hooks'
import { updateCartItem, removeCartItem } from '../store/slices/cartSlice'
import { Button } from '../components/ui'
import toast from 'react-hot-toast'

export default function CartPage() {
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const { cart, isLoading } = useAppSelector((state) => state.cart)

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
    }).format(price)
  }

  const handleUpdateQuantity = async (productId: number, quantity: number) => {
    try {
      await dispatch(updateCartItem({ productId, quantity })).unwrap()
    } catch (error) {
      toast.error(error as string)
    }
  }

  const handleRemoveItem = async (productId: number) => {
    try {
      await dispatch(removeCartItem(productId)).unwrap()
      toast.success('Item removed')
    } catch (error) {
      toast.error(error as string)
    }
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="container-custom py-16 text-center">
        <ShoppingBag className="w-24 h-24 mx-auto text-gray-300" />
        <h2 className="mt-4 text-2xl font-semibold text-gray-900">Your cart is empty</h2>
        <p className="mt-2 text-gray-600">Add some products to get started!</p>
        <Link to="/products" className="btn-primary mt-6 inline-flex">
          Continue Shopping
        </Link>
      </div>
    )
  }

  return (
    <div className="py-8 lg:py-12">
      <div className="container-custom">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center text-gray-600 hover:text-primary-600 mb-6"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Continue Shopping
        </button>

        <h1 className="text-3xl font-display font-bold text-gray-900 mb-8">
          Shopping Cart
        </h1>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {cart.items.map((item) => (
              <div
                key={item.id}
                className="flex gap-4 p-4 bg-white rounded-xl shadow-sm"
              >
                {/* Image */}
                <div className="w-24 h-24 flex-shrink-0 rounded-lg overflow-hidden bg-gray-100">
                  {(item.product.image_url || item.product.image) ? (
                    <img
                      src={item.product.image_url || item.product.image || ''}
                      alt={item.product.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary-100 to-primary-200">
                      <span className="text-4xl">🍪</span>
                    </div>
                  )}
                </div>

                {/* Details */}
                <div className="flex-grow">
                  <Link
                    to={`/products/${item.product.slug}`}
                    className="font-semibold text-gray-900 hover:text-primary-600"
                  >
                    {item.product.name}
                  </Link>
                  <p className="text-sm text-gray-500">{item.product.weight}</p>
                  <p className="mt-1 font-medium text-gray-900">
                    {formatPrice(item.price)}
                  </p>
                </div>

                {/* Quantity & Remove */}
                <div className="flex flex-col items-end justify-between">
                  <button
                    onClick={() => handleRemoveItem(item.product_id)}
                    className="text-gray-400 hover:text-red-500"
                    disabled={isLoading}
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>

                  <div className="flex items-center border rounded-lg">
                    <button
                      onClick={() => handleUpdateQuantity(item.product_id, item.quantity - 1)}
                      disabled={isLoading || item.quantity <= 1}
                      className="p-2 hover:bg-gray-100 disabled:opacity-50"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="px-3 font-medium">{item.quantity}</span>
                    <button
                      onClick={() => handleUpdateQuantity(item.product_id, item.quantity + 1)}
                      disabled={isLoading || item.quantity >= item.product.stock}
                      className="p-2 hover:bg-gray-100 disabled:opacity-50"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm p-6 sticky top-24">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Order Summary
              </h3>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-medium">{formatPrice(cart.subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">GST</span>
                  <span className="font-medium">{formatPrice(cart.total_gst)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Shipping</span>
                  <span className="font-medium text-green-600">
                    {cart.subtotal >= 500 ? 'Free' : formatPrice(50)}
                  </span>
                </div>
                {cart.subtotal < 500 && (
                  <p className="text-xs text-gray-500">
                    Add {formatPrice(500 - cart.subtotal)} more for free shipping!
                  </p>
                )}

                <div className="border-t pt-3 mt-3">
                  <div className="flex justify-between text-base">
                    <span className="font-semibold">Total</span>
                    <span className="font-bold text-primary-600">
                      {formatPrice(cart.total + (cart.subtotal >= 500 ? 0 : 50))}
                    </span>
                  </div>
                </div>
              </div>

              <Button
                className="w-full mt-6"
                size="lg"
                onClick={() => navigate('/checkout')}
              >
                Proceed to Checkout
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
