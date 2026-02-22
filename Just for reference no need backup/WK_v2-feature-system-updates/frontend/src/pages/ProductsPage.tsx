import { useEffect } from 'react'
import { useAppDispatch, useAppSelector } from '../hooks'
import { fetchProducts } from '../store/slices/productSlice'
import ProductCard from '../components/products/ProductCard'

export default function ProductsPage() {
  const dispatch = useAppDispatch()
  const { products, isLoading, error } = useAppSelector((state) => state.products)

  useEffect(() => {
    dispatch(fetchProducts())
  }, [dispatch])

  if (error) {
    return (
      <div className="container-custom py-16 text-center">
        <p className="text-red-600">{error}</p>
      </div>
    )
  }

  return (
    <div className="py-8 lg:py-12">
      <div className="container-custom">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-3xl lg:text-4xl font-display font-bold text-gray-900">
            Our Products
          </h1>
          <p className="mt-4 text-gray-600 max-w-2xl mx-auto">
            Premium black rice wafers infused with traditional Ayurvedic herbs.
            Healthy, delicious, and perfect for any time snacking.
          </p>
        </div>

        {/* Products Grid */}
        {isLoading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500">No products found.</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
