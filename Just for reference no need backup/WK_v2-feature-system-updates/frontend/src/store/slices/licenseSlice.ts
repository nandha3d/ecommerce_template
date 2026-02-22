import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit'
import { licenseService } from '../../services'
import { ModuleStatus } from '../../types'

interface LicenseState {
  modules: Record<string, ModuleStatus>
  isLoading: boolean
  isLoaded: boolean
  error: string | null
  lastFetched: number | null
}

const initialState: LicenseState = {
  modules: {},
  isLoading: false,
  isLoaded: false,
  error: null,
  lastFetched: null,
}

// Cache duration: 5 minutes
const CACHE_DURATION = 5 * 60 * 1000

// Fetch modules status
export const fetchModulesStatus = createAsyncThunk(
  'license/fetchModulesStatus',
  async (force: boolean = false, { getState, rejectWithValue }) => {
    try {
      const state = getState() as { license: LicenseState }
      const { lastFetched, isLoading } = state.license
      
      // Return cached data if not forcing and cache is still valid
      if (!force && lastFetched && (Date.now() - lastFetched) < CACHE_DURATION && !isLoading) {
        return null // Signal to keep existing state
      }
      
      const response = await licenseService.getModulesStatus()
      return response.data.data.modules
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } }
      console.error('License fetch error:', error)
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch module status')
    }
  }
)

// Force refresh modules status (used after IT activates/deactivates)
export const forceRefreshModulesStatus = createAsyncThunk(
  'license/forceRefreshModulesStatus',
  async (_, { rejectWithValue }) => {
    try {
      const response = await licenseService.getModulesStatus()
      return response.data.data.modules
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } }
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch module status')
    }
  }
)

const licenseSlice = createSlice({
  name: 'license',
  initialState,
  reducers: {
    clearLicenseState: (state) => {
      state.modules = {}
      state.isLoaded = false
      state.error = null
      state.lastFetched = null
    },
    invalidateLicenseCache: (state) => {
      state.lastFetched = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchModulesStatus.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(fetchModulesStatus.fulfilled, (state, action: PayloadAction<Record<string, ModuleStatus> | null>) => {
        state.isLoading = false
        if (action.payload !== null) {
          state.modules = action.payload
          state.lastFetched = Date.now()
        }
        state.isLoaded = true
      })
      .addCase(fetchModulesStatus.rejected, (state, action) => {
        state.isLoading = false
        state.isLoaded = true // Mark as loaded even on error to prevent infinite retries
        state.error = action.payload as string
      })
      .addCase(forceRefreshModulesStatus.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(forceRefreshModulesStatus.fulfilled, (state, action: PayloadAction<Record<string, ModuleStatus>>) => {
        state.isLoading = false
        state.isLoaded = true
        state.modules = action.payload
        state.lastFetched = Date.now()
      })
      .addCase(forceRefreshModulesStatus.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload as string
      })
  },
})

export const { clearLicenseState, invalidateLicenseCache } = licenseSlice.actions
export default licenseSlice.reducer
