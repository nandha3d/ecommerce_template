import { useState, useEffect } from 'react'
import { Key, Shield, CheckCircle, XCircle, RefreshCw } from 'lucide-react'
import { licenseService } from '../../services'
import { ModuleLicense } from '../../types'
import toast from 'react-hot-toast'

export default function ITDashboardPage() {
  const [licenses, setLicenses] = useState<ModuleLicense[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [stats, setStats] = useState({ total: 0, active: 0, inactive: 0 })
  const [processingId, setProcessingId] = useState<number | null>(null)

  useEffect(() => {
    loadLicenses()
    loadStats()
  }, [])

  const loadLicenses = async () => {
    setIsLoading(true)
    try {
      const response = await licenseService.getAllLicenses()
      setLicenses(response.data.data.licenses)
    } catch {
      toast.error('Failed to load licenses')
    } finally {
      setIsLoading(false)
    }
  }

  const loadStats = async () => {
    try {
      const response = await licenseService.getITDashboard()
      setStats({
        total: response.data.data.total_modules,
        active: response.data.data.active_modules,
        inactive: response.data.data.inactive_modules,
      })
    } catch {
      // Silently fail
    }
  }

  const handleActivate = async (license: ModuleLicense) => {
    setProcessingId(license.id)
    try {
      await licenseService.activateLicense(license.id)
      toast.success(`${license.module_name} has been activated`)
      loadLicenses()
      loadStats()
    } catch {
      toast.error('Failed to activate license')
    } finally {
      setProcessingId(null)
    }
  }

  const handleDeactivate = async (license: ModuleLicense) => {
    if (!confirm(`Are you sure you want to deactivate ${license.module_name}? Users will lose access to this feature.`)) {
      return
    }
    
    setProcessingId(license.id)
    try {
      await licenseService.deactivateLicense(license.id)
      toast.success(`${license.module_name} has been deactivated`)
      loadLicenses()
      loadStats()
    } catch {
      toast.error('Failed to deactivate license')
    } finally {
      setProcessingId(null)
    }
  }

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'N/A'
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  return (
    <div className="min-h-screen bg-stone-100">
      {/* Header */}
      <section className="pt-24 pb-8 bg-gradient-to-br from-indigo-900 via-indigo-950 to-stone-950">
        <div className="container-custom">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-indigo-500 rounded-xl">
              <Key className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-display font-bold text-white">IT Dashboard</h1>
              <p className="text-indigo-300 mt-1">Manage Module Licenses</p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-8">
        <div className="container-custom">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white rounded-xl shadow-sm p-6 border border-indigo-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Total Modules</p>
                  <p className="text-3xl font-bold text-gray-900">{stats.total}</p>
                </div>
                <div className="p-3 bg-indigo-100 rounded-xl">
                  <Shield className="w-6 h-6 text-indigo-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6 border border-green-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Active Licenses</p>
                  <p className="text-3xl font-bold text-green-600">{stats.active}</p>
                </div>
                <div className="p-3 bg-green-100 rounded-xl">
                  <CheckCircle className="w-6 h-6 text-green-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Inactive Licenses</p>
                  <p className="text-3xl font-bold text-gray-600">{stats.inactive}</p>
                </div>
                <div className="p-3 bg-gray-100 rounded-xl">
                  <XCircle className="w-6 h-6 text-gray-600" />
                </div>
              </div>
            </div>
          </div>

          {/* Licenses Table */}
          <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-indigo-100">
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
              <h2 className="font-semibold text-gray-900">Module Licenses</h2>
              <button
                onClick={loadLicenses}
                className="flex items-center gap-2 text-sm text-indigo-600 hover:text-indigo-700"
              >
                <RefreshCw className="w-4 h-4" />
                Refresh
              </button>
            </div>

            {isLoading ? (
              <div className="p-8 text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500 mx-auto"></div>
                <p className="mt-4 text-gray-500">Loading licenses...</p>
              </div>
            ) : licenses.length === 0 ? (
              <div className="p-8 text-center">
                <Shield className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                <p className="text-gray-500">No modules found</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {licenses.map((license) => (
                  <div key={license.id} className="p-6 hover:bg-gray-50 transition-colors">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3">
                          <h3 className="font-semibold text-gray-900">{license.module_name}</h3>
                          <span
                            className={`px-2 py-1 rounded-full text-xs font-medium ${
                              license.is_active
                                ? 'bg-green-100 text-green-700'
                                : 'bg-gray-100 text-gray-700'
                            }`}
                          >
                            {license.is_active ? 'Active' : 'Inactive'}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 mt-1">{license.description}</p>
                        <div className="flex gap-6 mt-3 text-sm text-gray-500">
                          <span>
                            <strong>Key:</strong> {license.module_key}
                          </span>
                          {license.activated_at && (
                            <span>
                              <strong>Activated:</strong> {formatDate(license.activated_at)}
                            </span>
                          )}
                          {license.activated_by && (
                            <span>
                              <strong>By:</strong> {license.activated_by.name}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex gap-2 ml-4">
                        {license.is_active ? (
                          <button
                            onClick={() => handleDeactivate(license)}
                            disabled={processingId === license.id}
                            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors disabled:opacity-50"
                          >
                            {processingId === license.id ? (
                              <div className="w-4 h-4 border-2 border-red-600/30 border-t-red-600 rounded-full animate-spin" />
                            ) : (
                              <XCircle className="w-4 h-4" />
                            )}
                            Deactivate
                          </button>
                        ) : (
                          <button
                            onClick={() => handleActivate(license)}
                            disabled={processingId === license.id}
                            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-green-600 bg-green-50 hover:bg-green-100 rounded-lg transition-colors disabled:opacity-50"
                          >
                            {processingId === license.id ? (
                              <div className="w-4 h-4 border-2 border-green-600/30 border-t-green-600 rounded-full animate-spin" />
                            ) : (
                              <CheckCircle className="w-4 h-4" />
                            )}
                            Activate
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Info Box */}
          <div className="mt-8 bg-indigo-50 border border-indigo-200 rounded-xl p-6">
            <h3 className="font-semibold text-indigo-900 mb-2">About Module Licenses</h3>
            <p className="text-indigo-700 text-sm">
              Module licenses control access to specific features in the application. When a module is deactivated, 
              all users (including admins and customers) will lose access to that feature until it is reactivated. 
              Use this responsibly as it affects the entire platform.
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}
