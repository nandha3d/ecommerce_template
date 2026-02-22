// License types
export interface ModuleLicense {
  id: number
  module_key: string
  module_name: string
  description: string | null
  is_active: boolean
  is_valid: boolean
  license_key: string | null
  activated_at: string | null
  expires_at: string | null
  activated_by: {
    id: number
    name: string
  } | null
  created_at: string
  updated_at: string
}

export interface ModuleStatus {
  name: string
  is_active: boolean
}

export interface ModulesStatusResponse {
  success: boolean
  data: {
    modules: Record<string, ModuleStatus>
  }
}

export interface LicenseListResponse {
  success: boolean
  data: {
    licenses: ModuleLicense[]
  }
}

export interface LicenseResponse {
  success: boolean
  message?: string
  data: {
    license: ModuleLicense
  }
}

export interface ModuleCheckResponse {
  success: boolean
  data: {
    module_key: string
    is_active: boolean
  }
}

// IT Dashboard types
export interface ITDashboardResponse {
  success: boolean
  data: {
    total_modules: number
    active_modules: number
    inactive_modules: number
  }
}
