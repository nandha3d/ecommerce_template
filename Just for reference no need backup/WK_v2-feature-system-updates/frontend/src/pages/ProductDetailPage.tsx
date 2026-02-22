import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { Minus, Plus, ShoppingCart, ArrowLeft, Zap, Star, Leaf, Shield, Truck, Package } from 'lucide-react'
import { useAppDispatch, useAppSelector } from '../hooks'
import { fetchProduct, clearCurrentProduct } from '../store/slices/productSlice'
import { addToCart } from '../store/slices/cartSlice'
import { Button, Input } from '../components/ui'
import toast from 'react-hot-toast'

export default function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const navigate = useNavigate()
  const dispatch = useAppDispatch()

  const { currentProduct: product, isLoading, error } = useAppSelector((state) => state.products)
  const { isLoading: cartLoading } = useAppSelector((state) => state.cart)

  const [quantity, setQuantity] = useState(1)
  const [activeTab, setActiveTab] = useState<'description' | 'nutrition' | 'reviews'>('description')

  // Review Handling (Local State for Demo)
  const [reviews, setReviews] = useState([
    { id: 1, user: 'Priya S.', rating: 5, comment: 'Absolutely love the taste! The hibiscus flavor is subtle but distinct.', date: '2 days ago' },
    { id: 2, user: 'Rahul K.', rating: 4, comment: 'Great healthy snack option. Crunchy and not too sweet.', date: '1 week ago' }
  ])
  const [newReview, setNewReview] = useState({ name: '', rating: 5, comment: '' })

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newReview.name || !newReview.comment) return toast.error('Please fill all fields')

    setReviews([{
      id: Date.now(),
      user: newReview.name,
      rating: newReview.rating,
      comment: newReview.comment,
      date: 'Just now'
    }, ...reviews])

    setNewReview({ name: '', rating: 5, comment: '' })
    toast.success('Review submitted successfully!')
  }

  useEffect(() => {
    if (slug) {
      dispatch(fetchProduct(slug))
    }

    return () => {
      dispatch(clearCurrentProduct())
    }
  }, [dispatch, slug])

  const handleAddToCart = async () => {
    if (!product) return

    try {
      await dispatch(addToCart({ product_id: product.id, quantity })).unwrap()
      toast.success('Added to cart!')
    } catch (err) {
      toast.error(err as string)
    }
  }

  const handleBuyNow = async () => {
    if (!product) return

    try {
      await dispatch(addToCart({ product_id: product.id, quantity })).unwrap()
      navigate('/checkout')
    } catch (err) {
      toast.error(err as string)
    }
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
    }).format(price)
  }

  const discountPercent = product?.compare_price && product.compare_price > product.price
    ? Math.round(((product.compare_price - product.price) / product.compare_price) * 100)
    : 0

  const averageRating = reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-stone-50 to-amber-50/30">
        <div className="relative">
          <div className="w-20 h-20 border-4 border-amber-200 rounded-full" />
          <div className="absolute top-0 left-0 w-20 h-20 border-4 border-amber-600 rounded-full border-t-transparent animate-spin" />
        </div>
      </div>
    )
  }

  if (error || !product) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-stone-50 to-amber-50/30">
        <div className="text-center">
          <div className="text-6xl mb-4">🍪</div>
          <p className="text-red-600 mb-4 text-lg">{error || 'Product not found'}</p>
          <Button onClick={() => navigate('/products')}>
            Back to Products
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-stone-50 via-amber-50/20 to-stone-50">
      {/* Breadcrumb Header */}
      <div className="bg-stone-900 pt-24 pb-6">
        <div className="container-custom">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center text-gray-400 hover:text-amber-400 transition-colors group"
          >
            <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
            Back
          </button>
          <div className="flex items-center gap-2 mt-3 text-sm text-gray-400">
            <Link to="/" className="hover:text-amber-400">Home</Link>
            <span>/</span>
            <Link to="/products" className="hover:text-amber-400">Products</Link>
            <span>/</span>
            <span className="text-white">{product.name}</span>
          </div>
        </div>
      </div>

      {/* Main Product Section */}
      <section className="py-12 lg:py-16">
        <div className="container-custom">
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-16">
            {/* Left: Image Gallery */}
            <div className="space-y-4">
              {/* Main Image */}
              <div className="relative aspect-square rounded-3xl overflow-hidden bg-gradient-to-br from-amber-50 via-white to-stone-100 shadow-xl border border-gray-100">
                {(product.image_url || product.image) ? (
                  <img
                    src={product.image_url || product.image || ''}
                    alt={product.name}
                    className="w-full h-full object-contain p-8 transition-transform duration-700 hover:scale-105"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <span className="text-[180px]">🍪</span>
                  </div>
                )}

                {/* Badges */}
                <div className="absolute top-4 left-4 flex flex-col gap-2">
                  <div className="bg-green-600 text-white text-xs font-bold px-3 py-1.5 rounded-full flex items-center gap-1.5 shadow-lg">
                    <Shield className="w-3.5 h-3.5" />
                    No Preservatives
                  </div>
                  {discountPercent > 0 && (
                    <div className="bg-red-500 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg animate-pulse">
                      {discountPercent}% OFF
                    </div>
                  )}
                </div>

                <div className="absolute top-4 right-4 bg-stone-900/90 text-white px-4 py-2 rounded-full text-sm font-bold backdrop-blur-sm">
                  55g
                </div>
              </div>

              {/* Trust Badges */}
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-white rounded-xl p-4 text-center border border-gray-100 shadow-sm">
                  <Shield className="w-6 h-6 text-green-600 mx-auto mb-2" />
                  <span className="text-xs text-gray-600 font-medium">100% Safe</span>
                </div>
                <div className="bg-white rounded-xl p-4 text-center border border-gray-100 shadow-sm">
                  <Truck className="w-6 h-6 text-blue-600 mx-auto mb-2" />
                  <span className="text-xs text-gray-600 font-medium">Fast Delivery</span>
                </div>
                <div className="bg-white rounded-xl p-4 text-center border border-gray-100 shadow-sm">
                  <Package className="w-6 h-6 text-amber-600 mx-auto mb-2" />
                  <span className="text-xs text-gray-600 font-medium">Easy Returns</span>
                </div>
              </div>
            </div>

            {/* Right: Product Details */}
            <div className="lg:sticky lg:top-28 lg:self-start">
              {/* Category & Rating */}
              <div className="flex items-center gap-3 mb-4">
                {product.category && (
                  <span className="px-3 py-1 bg-amber-100 text-amber-800 text-sm font-medium rounded-full">
                    {product.category}
                  </span>
                )}
                <div className="flex items-center gap-1.5">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${i < Math.round(averageRating) ? 'text-amber-400 fill-amber-400' : 'text-gray-300'}`}
                    />
                  ))}
                  <span className="text-sm text-gray-500 ml-1">({reviews.length} reviews)</span>
                </div>
              </div>

              {/* Title */}
              <h1 className="text-3xl lg:text-4xl font-display font-bold text-gray-900 mb-4">
                {product.name}
              </h1>

              {/* Price Section */}
              <div className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-2xl p-6 mb-6 border border-amber-100">
                <div className="flex items-baseline gap-3 flex-wrap">
                  <span className="text-4xl font-display font-bold text-gray-900">
                    {formatPrice(product.price)}
                  </span>
                  {product.compare_price && product.compare_price > product.price && (
                    <>
                      <span className="text-xl text-gray-400 line-through">
                        {formatPrice(product.compare_price)}
                      </span>
                      <span className="px-2 py-1 bg-green-100 text-green-700 text-sm font-bold rounded">
                        Save {formatPrice(product.compare_price - product.price)}
                      </span>
                    </>
                  )}
                </div>
                <p className="text-sm text-gray-500 mt-2">
                  Inclusive of {product.gst_rate || 5}% GST
                </p>
              </div>

              {/* Product Highlights */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="flex items-center gap-3 p-3 bg-white rounded-xl border border-gray-100">
                  <div className="w-10 h-10 bg-amber-100 rounded-full flex items-center justify-center">
                    <Package className="w-5 h-5 text-amber-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Net Weight</p>
                    <p className="font-bold text-gray-900">55g</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-white rounded-xl border border-gray-100">
                  <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                    <Leaf className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Type</p>
                    <p className="font-bold text-gray-900">Natural</p>
                  </div>
                </div>
              </div>

              {/* Quantity & Add to Cart */}
              {product.stock > 0 ? (
                <div className="space-y-4">
                  {/* Quantity Selector */}
                  <div className="flex items-center gap-4">
                    <span className="text-gray-700 font-medium">Quantity:</span>
                    <div className="flex items-center bg-gray-100 rounded-xl overflow-hidden">
                      <button
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        className="p-3 hover:bg-gray-200 transition-colors"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="px-6 py-3 font-bold text-lg min-w-[60px] text-center">{quantity}</span>
                      <button
                        onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                        className="p-3 hover:bg-gray-200 transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                    <span className="text-sm text-green-600 font-medium">
                      ✓ {product.stock} in stock
                    </span>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-4">
                    <button
                      onClick={handleAddToCart}
                      disabled={cartLoading}
                      className="flex-1 flex items-center justify-center gap-2 py-4 px-6 border-2 border-primary-600 text-primary-600 font-bold rounded-xl hover:bg-primary-50 transition-all disabled:opacity-50"
                    >
                      <ShoppingCart className="w-5 h-5" />
                      Add to Cart
                    </button>
                    <button
                      onClick={handleBuyNow}
                      disabled={cartLoading}
                      className="flex-1 flex items-center justify-center gap-2 py-4 px-6 bg-gradient-to-r from-amber-500 to-amber-600 text-white font-bold rounded-xl hover:from-amber-600 hover:to-amber-700 transition-all shadow-lg hover:shadow-xl disabled:opacity-50"
                    >
                      <Zap className="w-5 h-5" />
                      Buy Now
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-6 bg-red-50 text-red-700 rounded-xl text-center font-bold border border-red-200">
                  ⚠️ Currently Out of Stock
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Tabs Section */}
      <section className="py-12 bg-white border-t border-gray-100">
        <div className="container-custom">
          {/* Tab Navigation */}
          <div className="flex gap-2 mb-8 overflow-x-auto pb-2">
            {[
              { id: 'description', label: 'Description' },
              { id: 'nutrition', label: 'Nutrition Info' },
              { id: 'reviews', label: `Reviews (${reviews.length})` },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`px-6 py-3 rounded-xl font-semibold whitespace-nowrap transition-all ${activeTab === tab.id
                  ? 'bg-primary-600 text-white shadow-lg'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div className="min-h-[300px]">
            {activeTab === 'description' && (
              <div className="grid lg:grid-cols-2 gap-8 animate-fadeIn">
                <div>
                  <h3 className="text-xl font-bold text-gray-900 mb-4">About this Product</h3>
                  <p className="text-gray-600 leading-relaxed mb-6">
                    {product.description || 'Premium quality natural wafer made with traditional recipes and modern techniques.'}
                  </p>

                  {product.ingredients && (
                    <div className="bg-amber-50 rounded-xl p-6 border border-amber-100">
                      <h4 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                        <Leaf className="w-5 h-5 text-green-600" />
                        Ingredients
                      </h4>
                      <p className="text-gray-600">{product.ingredients}</p>
                    </div>
                  )}
                </div>
                <div className="bg-gradient-to-br from-primary-50 to-amber-50 rounded-2xl p-8 border border-primary-100">
                  <h4 className="font-bold text-xl text-gray-900 mb-4">Why Choose Us?</h4>
                  <ul className="space-y-4">
                    {[
                      { icon: Leaf, text: '100% Natural Ingredients' },
                      { icon: Shield, text: 'No Artificial Preservatives' },
                      { icon: Package, text: 'Premium Quality Packaging' },
                      { icon: Truck, text: 'Free Shipping > ₹699' },
                    ].map((item, i) => (
                      <li key={i} className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-sm">
                          <item.icon className="w-4 h-4 text-primary-600" />
                        </div>
                        <span className="text-gray-700">{item.text}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {activeTab === 'nutrition' && product.nutritional_info && (
              <div className="animate-fadeIn">
                <h3 className="text-xl font-bold text-gray-900 mb-6">Nutritional Information</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                  {Object.entries(product.nutritional_info).map(([key, value]) => (
                    <div key={key} className="bg-gradient-to-br from-gray-50 to-white rounded-2xl p-6 text-center border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                      <span className="block text-gray-500 text-sm capitalize mb-2">{key}</span>
                      <span className="block text-2xl font-bold text-gray-900">{value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'reviews' && (
              <div className="grid lg:grid-cols-2 gap-12 animate-fadeIn">
                {/* Reviews List */}
                <div className="space-y-4">
                  <h3 className="text-xl font-bold text-gray-900 mb-4">Customer Reviews</h3>
                  {reviews.map((review) => (
                    <div key={review.id} className="bg-gray-50 p-5 rounded-2xl border border-gray-100">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-amber-500 rounded-full flex items-center justify-center text-white font-bold">
                            {review.user.charAt(0)}
                          </div>
                          <div>
                            <p className="font-semibold text-gray-900">{review.user}</p>
                            <p className="text-xs text-gray-500">{review.date}</p>
                          </div>
                        </div>
                        <div className="flex text-amber-400">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} className={`w-4 h-4 ${i < review.rating ? 'fill-current' : 'text-gray-300'}`} />
                          ))}
                        </div>
                      </div>
                      <p className="text-gray-600">{review.comment}</p>
                    </div>
                  ))}
                </div>

                {/* Write a Review Form */}
                <div className="bg-gradient-to-br from-gray-50 to-white p-6 rounded-2xl border border-gray-200 h-fit sticky top-28">
                  <h4 className="text-lg font-bold text-gray-900 mb-6">Write a Review</h4>
                  <form onSubmit={handleSubmitReview} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Your Name</label>
                      <Input
                        value={newReview.name}
                        onChange={(e) => setNewReview({ ...newReview, name: e.target.value })}
                        placeholder="Enter your name"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Rating</label>
                      <div className="flex gap-2">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setNewReview({ ...newReview, rating: star })}
                            className="focus:outline-none transition-transform hover:scale-110"
                          >
                            <Star
                              className={`w-8 h-8 ${star <= newReview.rating ? 'text-amber-400 fill-current' : 'text-gray-300'}`}
                            />
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Your Review</label>
                      <textarea
                        className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        rows={4}
                        value={newReview.comment}
                        onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                        placeholder="Share your thoughts..."
                      />
                    </div>

                    <Button type="submit" className="w-full">
                      Submit Review
                    </Button>
                  </form>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}
