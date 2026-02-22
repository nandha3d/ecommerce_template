import api from './api'
import { 
  ModulesStatusResponse, 
  LicenseListResponse, 
  LicenseResponse,
  ModuleCheckResponse,
  ITDashboardResponse 
} from '../types'

// Public endpoints (no auth required)
const getModulesStatus = () => api.get<ModulesStatusResponse>('/modules/status')
const checkModule = (moduleKey: string) => api.get<ModuleCheckResponse>(`/modules/${moduleKey}/check`)

// IT endpoints (requires IT role)
const getAllLicenses = () => api.get<LicenseListResponse>('/it/licenses')
const getLicense = (id: number) => api.get<LicenseResponse>(`/it/licenses/${id}`)
const createLicense = (data: { module_key: string; module_name: string; description?: string }) => 
  api.post<LicenseResponse>('/it/licenses', data)
const activateLicense = (id: number, data?: { license_key?: string; expires_at?: string }) => 
  api.post<LicenseResponse>(`/it/licenses/${id}/activate`, data || {})
const deactivateLicense = (id: number) => 
  api.post<LicenseResponse>(`/it/licenses/${id}/deactivate`)
const getITDashboard = () => api.get<ITDashboardResponse>('/it/dashboard')

export const licenseService = {
  // Public
  getModulesStatus,
  checkModule,
  // IT only
  getAllLicenses,
  getLicense,
  createLicense,
  activateLicense,
  deactivateLicense,
  getITDashboard,
}
