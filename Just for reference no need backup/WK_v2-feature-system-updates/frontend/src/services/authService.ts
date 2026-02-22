import api from './api'
import { 
  LoginCredentials, 
  RegisterCredentials, 
  AuthResponse,
  User
} from '../types'

export const authService = {
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>('/auth/login', credentials)
    return response.data
  },

  async register(credentials: RegisterCredentials): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>('/auth/register', credentials)
    return response.data
  },

  async logout(): Promise<void> {
    await api.post('/auth/logout')
  },

  async refresh(): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>('/auth/refresh')
    return response.data
  },

  async getMe(): Promise<{ success: boolean; data: { user: User } }> {
    const response = await api.get('/auth/me')
    return response.data
  },

  async updateProfile(data: Partial<User>): Promise<{ success: boolean; data: { user: User } }> {
    const response = await api.put('/profile', data)
    return response.data
  },

  async updatePassword(data: { 
    current_password: string
    new_password: string
    new_password_confirmation: string 
  }): Promise<{ success: boolean; message: string }> {
    const response = await api.put('/profile/password', data)
    return response.data
  },
}
