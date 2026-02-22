import { Link } from 'react-router-dom'
import { ShoppingCart, Star, Shield } from 'lucide-react'
import { Product } from '../../types'
import { useAppDispatch, useAppSelector } from '../../hooks'
import { addToCart } from '../../store/slices/cartSlice'
import toast from 'react-hot-toast'

interface ProductCardProps {
  product: Product
  size?: 'normal' | 'large'
}

export default function ProductCard({ product, size = 'normal' }: ProductCardProps) {
  const dispatch = useAppDispatch()
  const { isLoading } = useAppSelector((state) => state.cart)

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()

    try {
      await dispatch(addToCart({ product_id: product.id, quantity: 1 })).unwrap()
      toast.success('Added to cart!', {
        icon: '🛒',
        style: {
          borderRadius: '12px',
          background: '#16a34a',
          color: '#fff',
          fontWeight: '500',
        },
      })
    } catch (error) {
      toast.error(error as string)
    }
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
    }).format(price)
  }

  const discountPercent = product.compare_price && product.compare_price > product.price
    ? Math.round(((product.compare_price - product.price) / product.compare_price) * 100)
    : 0

  return (
    <Link
      to={`/products/${product.slug}`}
      className="group block h-full"
    >
      <div className={`bg-white rounded-2xl shadow-md overflow-hidden transition-all duration-500 hover:shadow-2xl hover:-translate-y-2 h-full flex flex-col border border-gray-100 group-hover:border-primary-200 ${size === 'large' ? 'lg:flex-row' : ''}`}>
        {/* Product Image */}
        <div className={`relative bg-gradient-to-br from-gray-50 via-white to-amber-50/30 overflow-hidden ${size === 'large' ? 'lg:w-1/2 aspect-square lg:aspect-auto' : 'aspect-square'}`}>
          {(product.image_url || product.image) ? (
            <img
              src={product.image_url || product.image || ''}
              alt={product.name}
              className="w-full h-full object-contain p-6 transition-transform duration-700 group-hover:scale-110"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary-100 to-primary-200">
              <span className="text-7xl">🍪</span>
            </div>
          )}

          {/* Gradient Overlay on Hover */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

          {/* Badges Container */}
          <div className="absolute top-3 left-3 right-3 flex justify-between items-start">
            {/* Left Badges */}
            <div className="flex flex-col gap-2">
              {/* No Preservatives Badge */}
              <div className="bg-green-600/90 text-white text-xs font-semibold px-2.5 py-1.5 rounded-full flex items-center gap-1 backdrop-blur-sm shadow-lg">
                <Shield className="w-3 h-3" />
                No Preservatives
              </div>

              {/* Discount Badge */}
              {discountPercent > 0 && (
                <div className="bg-red-500 text-white text-xs font-bold px-2.5 py-1.5 rounded-full shadow-lg animate-pulse">
                  {discountPercent}% OFF
                </div>
              )}
            </div>

            {/* Weight Badge - Right */}
            <div className="bg-gray-900/80 text-white text-xs font-medium px-2.5 py-1.5 rounded-full backdrop-blur-sm">
              55g
            </div>
          </div>

          {/* Rating Badge - Bottom Left */}
          <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur-sm text-gray-900 text-xs font-medium px-2.5 py-1.5 rounded-full flex items-center gap-1 shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
            <span>4.8</span>
          </div>

          {/* Out of stock overlay */}
          {product.stock === 0 && (
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center">
              <span className="bg-white/90 text-gray-900 font-bold text-sm px-4 py-2 rounded-full">
                Out of Stock
              </span>
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className={`p-5 flex flex-col flex-grow ${size === 'large' ? 'lg:w-1/2 lg:p-6 lg:justify-center' : ''}`}>
          {/* Category Tag */}
          {product.category && (
            <span className="text-xs font-medium text-primary-600 bg-primary-50 px-2 py-1 rounded-md self-start mb-2">
              {product.category}
            </span>
          )}

          <h3 className={`font-display font-bold text-gray-900 mb-2 group-hover:text-primary-600 transition-colors line-clamp-2 ${size === 'large' ? 'text-xl lg:text-2xl' : 'text-lg'}`}>
            {product.name}
          </h3>

          {product.short_description && (
            <p className={`text-gray-500 mb-4 line-clamp-2 ${size === 'large' ? 'text-base' : 'text-sm'}`}>
              {product.short_description}
            </p>
          )}

          {/* Price Section */}
          <div className="mb-4 mt-auto">
            <div className="flex items-baseline gap-2 flex-wrap">
              <span className={`font-display font-bold text-gray-900 ${size === 'large' ? 'text-3xl' : 'text-2xl'}`}>
                {formatPrice(product.price)}
              </span>
              {product.compare_price && product.compare_price > product.price && (
                <span className="text-sm text-gray-400 line-through">
                  {formatPrice(product.compare_price)}
                </span>
              )}
            </div>
            <div className="text-xs text-gray-400 mt-0.5">
              Incl. 5% GST
            </div>
          </div>

          {/* Add to Cart Button - Full Width */}
          {product.stock > 0 && (
            <button
              onClick={handleAddToCart}
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-primary-600 to-primary-500 text-white font-semibold py-3 px-4 rounded-xl flex items-center justify-center gap-2 hover:from-primary-700 hover:to-primary-600 transition-all duration-300 disabled:opacity-50 transform hover:scale-[1.02] active:scale-[0.98] shadow-lg hover:shadow-xl shadow-primary-600/20"
            >
              <ShoppingCart className="w-4 h-4" />
              Add to Cart
            </button>
          )}
        </div>
      </div>
    </Link>
  )
}
