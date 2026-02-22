import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Shield, Crown, Package, MapPin, ChevronDown, Sparkles } from 'lucide-react'
import { useAppDispatch, useAppSelector } from '../hooks'
import { fetchProducts } from '../store/slices/productSlice'
import ProductCard from '../components/products/ProductCard'

export default function HomePage() {
  const dispatch = useAppDispatch()
  const { products, isLoading } = useAppSelector((state) => state.products)

  useEffect(() => {
    dispatch(fetchProducts())
  }, [dispatch])

  const features = [
    {
      emoji: '🏺',
      title: 'Traditional Recipes',
      description: 'Made with legacy Black Rice recipes passed down through generations',
    },
    {
      emoji: '🍃',
      title: 'Herbal Infusions',
      description: 'Enriched with traditional Ayurvedic herbs for added health benefits',
    },
    {
      emoji: '👑',
      title: 'Premium Quality',
      description: 'Crafted with attention to detail for the finest taste experience',
    },
  ]

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-gray-50 via-white to-primary-50/30">
        {/* Decorative Elements */}
        <div className="absolute inset-0 overflow-hidden">
          {/* Floating Wafers */}
          <div className="absolute top-1/4 left-10 text-6xl opacity-30 animate-float">
            🧇
          </div>
          <div className="absolute bottom-1/4 right-10 text-8xl opacity-20 animate-float animate-delay-300">
            🧇
          </div>
          <div className="absolute top-1/2 right-1/4 text-5xl opacity-25 animate-float animate-delay-500">
            🌾
          </div>

          {/* Gradient Orbs */}
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary-200/30 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-accent-200/20 rounded-full blur-3xl" />
        </div>

        <div className="container-custom pt-20 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            {/* Crown Badge */}
            <div className="inline-flex items-center gap-2 bg-primary-100 border border-primary-200 rounded-full px-4 py-2 mb-8 animate-fadeInUp">
              <Crown className="w-5 h-5 text-primary-600" />
              <span className="text-sm font-semibold text-primary-700">
                Premium Quality Wafer Snacks
              </span>
              <Sparkles className="w-4 h-4 text-primary-600" />
            </div>

            {/* Main Headline */}
            <h1 className="font-display text-4xl md:text-6xl lg:text-7xl font-bold text-gray-900 mb-6 leading-tight animate-fadeInUp animate-delay-100">
              The Royal Taste of{" "}
              <span className="gradient-text">Black Rice Wafers</span>
            </h1>

            {/* Subheadline */}
            <p className="text-lg md:text-xl text-gray-600 mb-10 max-w-2xl mx-auto animate-fadeInUp animate-delay-200">
              Experience the perfect blend of tradition and taste. Our artisanal wafers
              are crafted with organic Black Rice and infused with healing Ayurvedic herbs.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fadeInUp animate-delay-300">
              <Link
                to="/products"
                className="btn-primary text-lg px-8 py-4"
              >
                Shop Now
                <ArrowRight className="ml-2 w-5 h-5" />
              </Link>
              <Link
                to="/track-order"
                className="btn-outline text-lg px-8 py-4"
              >
                Track Order
              </Link>
            </div>

            {/* Trust Badges */}
            <div className="mt-16 flex flex-wrap justify-center gap-8 text-sm text-gray-500 animate-fadeInUp animate-delay-400">
              <div className="flex items-center gap-2">
                <span className="text-xl">🏺</span>
                <span>Traditional Recipes</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xl">🚚</span>
                <span>Pan-India Delivery</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xl">🔒</span>
                <span>Secure Payment</span>
              </div>
            </div>
          </div>

          {/* Scroll Indicator */}
          <div className="absolute bottom-10 left-1/2 -translate-x-1/2 animate-fadeInUp animate-delay-500">
            <a
              href="#products"
              className="flex flex-col items-center gap-2 text-gray-400 hover:text-primary-600 transition-colors"
            >
              <span className="text-xs uppercase tracking-widest">Scroll</span>
              <ChevronDown className="w-5 h-5 animate-bounce" />
            </a>
          </div>
        </div>
      </section>

      {/* Products Section */}
      <section id="products" className="py-20 bg-gray-50">
        <div className="container-custom">
          <div className="text-center mb-8">
            <h2 className="font-display text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Our Premium Collection
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Handcrafted with love using traditional recipes and the finest organic
              Black Rice. Each wafer is a bite of royal heritage.
            </p>
          </div>

          {/* Trust Badges Bar */}
          <div className="flex flex-wrap justify-center gap-4 md:gap-8 mb-12 py-4 px-6 bg-white/70 rounded-2xl backdrop-blur-sm shadow-sm">
            <div className="flex items-center gap-2 text-gray-700">
              <Crown className="w-5 h-5 text-amber-500" />
              <span className="text-sm font-medium">Traditional Recipes</span>
            </div>
            <div className="hidden sm:block w-px h-6 bg-gray-200" />
            <div className="flex items-center gap-2 text-gray-700">
              <Package className="w-5 h-5 text-primary-600" />
              <span className="text-sm font-medium">100g Premium Pack</span>
            </div>
            <div className="hidden sm:block w-px h-6 bg-gray-200" />
            <div className="flex items-center gap-2 text-gray-700">
              <MapPin className="w-5 h-5 text-red-500" />
              <span className="text-sm font-medium">Made in India</span>
            </div>
            <div className="hidden sm:block w-px h-6 bg-gray-200" />
            <div className="flex items-center gap-2 text-gray-700">
              <Shield className="w-5 h-5 text-green-600" />
              <span className="text-sm font-medium">Secure Payment</span>
            </div>
          </div>

          {isLoading ? (
            <div className="flex justify-center py-12">
              <div className="relative">
                <div className="w-16 h-16 border-4 border-primary-200 rounded-full" />
                <div className="absolute top-0 left-0 w-16 h-16 border-4 border-primary-600 rounded-full border-t-transparent animate-spin" />
              </div>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {products.map((product, index) => (
                <div
                  key={product.id}
                  className="animate-fadeInUp"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <ProductCard product={product} />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Features Section - Dark Theme */}
      <section className="py-20 bg-primary-700 text-white">
        <div className="container-custom">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="text-center">
                <div className="w-16 h-16 bg-primary-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <span className="text-3xl">{feature.emoji}</span>
                </div>
                <h3 className="font-display font-bold text-xl mb-2">{feature.title}</h3>
                <p className="text-white/70">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-br from-primary-600 via-primary-700 to-primary-800 relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-0 left-0 w-96 h-96 bg-white/5 rounded-full -translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 right-0 w-64 h-64 bg-white/5 rounded-full translate-x-1/2 translate-y-1/2" />

        <div className="container-custom text-center relative z-10">
          <span className="inline-block px-4 py-2 bg-white/10 text-white rounded-full font-medium text-sm mb-6 backdrop-blur-sm">
            Join Our Community
          </span>
          <h2 className="text-4xl lg:text-5xl font-display font-bold text-white mb-6">
            Ready to Try Our Healthy Snacks?
          </h2>
          <p className="text-xl text-primary-100 max-w-2xl mx-auto mb-10">
            Join thousands of health-conscious snackers who have made the switch
            to WaferKings' premium Ayurvedic wafers.
          </p>
          <Link
            to="/products"
            className="inline-flex items-center px-10 py-4 bg-white text-primary-600 font-bold rounded-xl hover:bg-gray-100 transition-all duration-300 transform hover:scale-105 shadow-2xl text-lg"
          >
            Order Now
            <ArrowRight className="ml-2 w-6 h-6" />
          </Link>
        </div>
      </section>
    </div>
  )
}
