/// <reference types="vite/client" />
import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api'

// We'll set these after the module is fully loaded
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let store: any = null
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let authActions: any = null

// Initialize store references after a tick to avoid circular dependency
// This runs after the event loop allows all modules to finish loading
setTimeout(async () => {
  const storeModule = await import('../store')
  const authModule = await import('../store/slices/authSlice')
  store = storeModule.store
  authActions = authModule
}, 0)

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  withCredentials: true, // Important for cookies
})

// Flag to prevent multiple refresh token requests
let isRefreshing = false
let failedQueue: Array<{
  resolve: (token: string) => void
  reject: (error: Error) => void
}> = []

const processQueue = (error: Error | null, token: string | null = null) => {
  failedQueue.forEach((promise) => {
    if (error) {
      promise.reject(error)
    } else {
      promise.resolve(token!)
    }
  })
  failedQueue = []
}

// Request interceptor - Add auth token
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    if (store) {
      const state = store.getState()
      const token = state.auth.accessToken

      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`
      }
    }

    // Add cart session ID from localStorage if available
    const cartSessionId = localStorage.getItem('cart_session_id')
    if (cartSessionId && config.headers) {
      config.headers['X-Cart-Session'] = cartSessionId
    }

    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor - Handle token refresh
api.interceptors.response.use(
  (response) => {
    return response
  },
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean }

    // Check if error is due to expired token
    if (
      error.response?.status === 401 &&
      (error.response?.data as { code?: string })?.code === 'TOKEN_EXPIRED' &&
      !originalRequest._retry
    ) {
      if (isRefreshing) {
        // If already refreshing, queue this request
        return new Promise((resolve, reject) => {
          failedQueue.push({
            resolve: (token: string) => {
              if (originalRequest.headers) {
                originalRequest.headers.Authorization = `Bearer ${token}`
              }
              resolve(api(originalRequest))
            },
            reject: (err: Error) => {
              reject(err)
            },
          })
        })
      }

      originalRequest._retry = true
      isRefreshing = true

      try {
        // Try to refresh the token
        const response = await axios.post(
          `${API_URL}/auth/refresh`,
          {},
          { withCredentials: true }
        )

        const { access_token } = response.data.data

        // Update token in store
        if (store && authActions) {
          store.dispatch(authActions.setAccessToken(access_token))
        }

        // Process queued requests
        processQueue(null, access_token)

        // Retry original request with new token
        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${access_token}`
        }
        return api(originalRequest)
      } catch (refreshError) {
        // Refresh failed, logout user
        processQueue(refreshError as Error, null)
        if (store && authActions) {
          store.dispatch(authActions.logout())
        }
        return Promise.reject(refreshError)
      } finally {
        isRefreshing = false
      }
    }

    // For other 401 errors (invalid token, etc.), logout
    if (error.response?.status === 401 && store && authActions) {
      store.dispatch(authActions.logout())
    }

    return Promise.reject(error)
  }
)

export default api
