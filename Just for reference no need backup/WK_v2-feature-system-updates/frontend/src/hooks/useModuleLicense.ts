import { useEffect, useCallback } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { RootState, AppDispatch } from '../store'
import { fetchModulesStatus, forceRefreshModulesStatus } from '../store/slices/licenseSlice'

// Polling interval: 30 seconds
const POLL_INTERVAL = 30 * 1000

/**
 * Hook to check if a specific module is licensed and active
 * @param moduleKey - The module key to check (e.g., 'track_order')
 * @param enablePolling - Whether to enable automatic polling for license changes (default: true)
 * @returns Object containing isActive, isLoading, isLoaded status, and refetch function
 */
export function useModuleLicense(moduleKey: string, enablePolling: boolean = true) {
  const dispatch = useDispatch<AppDispatch>()
  const { modules, isLoading, isLoaded } = useSelector((state: RootState) => state.license)

  // Initial fetch
  useEffect(() => {
    if (!isLoaded && !isLoading) {
      dispatch(fetchModulesStatus(false))
    }
  }, [dispatch, isLoaded, isLoading])

  // Polling for license changes
  useEffect(() => {
    if (!enablePolling) return

    const interval = setInterval(() => {
      dispatch(fetchModulesStatus(true)) // Force refetch
    }, POLL_INTERVAL)

    return () => clearInterval(interval)
  }, [dispatch, enablePolling])

  // Refetch when page becomes visible (user returns to tab)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        dispatch(fetchModulesStatus(true))
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange)
  }, [dispatch])

  const refetch = useCallback(() => {
    dispatch(forceRefreshModulesStatus())
  }, [dispatch])

  const moduleStatus = modules[moduleKey]
  
  return {
    isActive: moduleStatus?.is_active ?? false,
    isLoading,
    isLoaded,
    moduleName: moduleStatus?.name ?? moduleKey,
    refetch,
  }
}

/**
 * Hook to get all module license statuses
 * @returns Object containing all modules, isLoading, and isLoaded status
 */
export function useAllModuleLicenses() {
  const dispatch = useDispatch<AppDispatch>()
  const { modules, isLoading, isLoaded, error } = useSelector((state: RootState) => state.license)

  useEffect(() => {
    if (!isLoaded && !isLoading) {
      dispatch(fetchModulesStatus(false))
    }
  }, [dispatch, isLoaded, isLoading])

  const refetch = useCallback(() => {
    dispatch(forceRefreshModulesStatus())
  }, [dispatch])

  return {
    modules,
    isLoading,
    isLoaded,
    error,
    refetch,
  }
}
