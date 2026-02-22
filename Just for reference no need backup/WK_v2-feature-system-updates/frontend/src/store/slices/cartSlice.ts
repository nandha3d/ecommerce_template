import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit'
import { CartState, Cart, AddToCartPayload } from '../../types'
import { cartService } from '../../services'

const initialState: CartState = {
  cart: null,
  isLoading: false,
  error: null,
}

// Fetch cart
export const fetchCart = createAsyncThunk(
  'cart/fetchCart',
  async (_, { rejectWithValue }) => {
    try {
      const response = await cartService.getCart()
      return response.data.cart
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } }
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch cart')
    }
  }
)

// Add item to cart
export const addToCart = createAsyncThunk(
  'cart/addToCart',
  async (payload: AddToCartPayload, { rejectWithValue }) => {
    try {
      const response = await cartService.addItem(payload)
      return response.data.cart
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } }
      return rejectWithValue(err.response?.data?.message || 'Failed to add item')
    }
  }
)

// Update cart item
export const updateCartItem = createAsyncThunk(
  'cart/updateCartItem',
  async ({ productId, quantity }: { productId: number; quantity: number }, { rejectWithValue }) => {
    try {
      const response = await cartService.updateItem(productId, quantity)
      return response.data.cart
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } }
      return rejectWithValue(err.response?.data?.message || 'Failed to update item')
    }
  }
)

// Remove cart item
export const removeCartItem = createAsyncThunk(
  'cart/removeCartItem',
  async (productId: number, { rejectWithValue }) => {
    try {
      const response = await cartService.removeItem(productId)
      return response.data.cart
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } }
      return rejectWithValue(err.response?.data?.message || 'Failed to remove item')
    }
  }
)

// Clear cart
export const clearCart = createAsyncThunk(
  'cart/clearCart',
  async (_, { rejectWithValue }) => {
    try {
      const response = await cartService.clearCart()
      return response.data.cart
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } }
      return rejectWithValue(err.response?.data?.message || 'Failed to clear cart')
    }
  }
)

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    setCart: (state, action: PayloadAction<Cart>) => {
      state.cart = action.payload
    },
    clearCartState: (state) => {
      state.cart = null
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch cart
      .addCase(fetchCart.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(fetchCart.fulfilled, (state, action: PayloadAction<Cart>) => {
        state.isLoading = false
        state.cart = action.payload
      })
      .addCase(fetchCart.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload as string
      })
      // Add to cart
      .addCase(addToCart.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(addToCart.fulfilled, (state, action: PayloadAction<Cart>) => {
        state.isLoading = false
        state.cart = action.payload
      })
      .addCase(addToCart.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload as string
      })
      // Update cart item
      .addCase(updateCartItem.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(updateCartItem.fulfilled, (state, action: PayloadAction<Cart>) => {
        state.isLoading = false
        state.cart = action.payload
      })
      .addCase(updateCartItem.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload as string
      })
      // Remove cart item
      .addCase(removeCartItem.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(removeCartItem.fulfilled, (state, action: PayloadAction<Cart>) => {
        state.isLoading = false
        state.cart = action.payload
      })
      .addCase(removeCartItem.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload as string
      })
      // Clear cart
      .addCase(clearCart.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(clearCart.fulfilled, (state, action: PayloadAction<Cart>) => {
        state.isLoading = false
        state.cart = action.payload
      })
      .addCase(clearCart.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload as string
      })
  },
})

export const { setCart, clearCartState } = cartSlice.actions
export default cartSlice.reducer
