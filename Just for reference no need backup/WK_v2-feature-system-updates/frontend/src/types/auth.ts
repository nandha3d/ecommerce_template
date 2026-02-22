// User types
export type UserRole = 'customer' | 'admin' | 'it'

export interface User {
  id: number
  name: string
  email: string
  phone: string | null
  is_admin: boolean
  role: UserRole
  email_verified_at: string | null
  created_at: string
  updated_at: string
}

export interface AuthState {
  user: User | null
  accessToken: string | null
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface RegisterCredentials {
  name: string
  email: string
  phone: string
  password: string
  password_confirmation: string
}

export interface AuthResponse {
  success: boolean
  message: string
  data: {
    user: User
    access_token: string
    token_type: string
    expires_in: number
  }
}
