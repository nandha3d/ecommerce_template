// Product types
export interface NutritionalInfo {
  calories: string
  protein: string
  carbohydrates: string
  fat: string
  fiber: string
}

export interface Product {
  id: number
  name: string
  slug: string
  description: string | null
  short_description: string | null
  price: number
  compare_price: number | null
  gst_rate: number
  sku: string | null
  stock: number
  is_active: boolean
  image: string | null
  image_url: string | null  // Computed URL for displaying the image
  images: string[] | null
  category: string | null
  weight: string | null
  ingredients: string | null
  nutritional_info: NutritionalInfo | null
  meta_title: string | null
  meta_description: string | null
  created_at: string
  updated_at: string
}

export interface ProductsState {
  products: Product[]
  currentProduct: Product | null
  isLoading: boolean
  error: string | null
}

export interface ProductsResponse {
  success: boolean
  data: {
    products: Product[]
  }
}

export interface ProductResponse {
  success: boolean
  data: {
    product: Product
  }
}
