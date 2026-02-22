# ULTRA-DETAILED IMPLEMENTATION PROMPTS FOR LOW-LEVEL AGENT
## Complete E-Commerce Admin Panel - Step-by-Step Instructions

---
Strictly do not hardcode any values.
## PROJECT OVERVIEW

You are building a complete admin panel for an enterprise e-commerce platform with the following backend modules:

**Backend Capabilities (Laravel + 51 Models):**
- Products (variants, attributes, bundles, addons, customizations, downloads)
- Orders (fraud detection, refunds, multi-currency)
- Inventory (reservations, low-stock alerts)
- Pricing (dynamic pricing, tiers, offers, coupons)
- Globalization (multi-currency, multi-timezone, tax jurisdictions)
- Analytics (dashboard, reports)
- Modules (license-based activation system)
- Security (fraud detection, audit logs)
- Payments (Stripe, Razorpay, COD)
- Shipping (Shiprocket integration)

**Tech Stack:**
- React 18 + TypeScript
- Redux Toolkit
- TailwindCSS 3.x
- React Hook Form + Zod
- Axios
- Recharts
- TanStack Table

---

## PROMPT 1: PROJECT INITIALIZATION & BASE SETUP

### Instructions:

**1. Create new React + TypeScript project with Vite:**
```bash
npm create vite@latest ecommerce-admin -- --template react-ts
cd ecommerce-admin
```

**2. Install ALL dependencies:**
```bash
# Core
npm install react-router-dom @reduxjs/toolkit react-redux

# Styling
npm install tailwindcss postcss autoprefixer
npm install @tailwindcss/forms @tailwindcss/typography
npm install clsx tailwind-merge

# Forms & Validation
npm install react-hook-form zod @hookform/resolvers

# API
npm install axios @tanstack/react-query

# UI Components
npm install lucide-react date-fns
npm install @radix-ui/react-dialog @radix-ui/react-dropdown-menu
npm install @radix-ui/react-select @radix-ui/react-tabs
npm install @radix-ui/react-toast @radix-ui/react-popover
npm install @radix-ui/react-checkbox @radix-ui/react-radio-group

# Charts & Tables
npm install recharts @tanstack/react-table

# Rich Text
npm install @tiptap/react @tiptap/starter-kit

# File Upload
npm install react-dropzone

# Utils
npm install lodash
npm install @types/lodash -D
```

**3. Configure Tailwind:**
```bash
npx tailwindcss init -p
```

Create `tailwind.config.js`:
```javascript
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0f9ff', 100: '#e0f2fe', 200: '#bae6fd',
          300: '#7dd3fc', 400: '#38bdf8', 500: '#0ea5e9',
          600: '#0284c7', 700: '#0369a1', 800: '#075985',
          900: '#0c4a6e',
        },
      },
    },
  },
  plugins: [require('@tailwindcss/forms'), require('@tailwindcss/typography')],
}
```

Update `src/index.css`:
```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  body { @apply bg-gray-50 text-gray-900; }
}

@layer components {
  .btn { @apply px-4 py-2 rounded-lg font-medium transition-colors; }
  .btn-primary { @apply bg-primary-600 text-white hover:bg-primary-700; }
  .card { @apply bg-white rounded-lg shadow-sm border border-gray-200 p-6; }
}
```

**4. Create folder structure:**
```bash
mkdir -p src/{components/ui,features/admin/{components/{Layout,Tables,Forms,Charts},pages/{Dashboard,Products,Orders,Customers,Inventory,Pricing,Marketing,Globalization,Analytics,Modules,Security,Settings},hooks,services,types,utils},hooks,services,store/slices,types,utils,context}
```

**5. Create `.env` file:**
```env
VITE_API_BASE_URL=http://localhost:8000/api/v1
```

**SUCCESS CRITERIA:**
- Project runs with `npm run dev`
- Tailwind CSS is working
- All folders are created
- No errors in console

---

## PROMPT 2: CREATE BASE UI COMPONENTS

### Instructions:

Create these **EXACT** component files in `src/components/ui/`:

**1. Button.tsx:**
```typescript
import React from 'react';
import { clsx } from 'clsx';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  children: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled,
  className,
  children,
  ...props
}) => {
  const baseStyles = 'inline-flex items-center justify-center font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed';
  
  const variants = {
    primary: 'bg-primary-600 text-white hover:bg-primary-700',
    secondary: 'bg-gray-200 text-gray-900 hover:bg-gray-300',
    danger: 'bg-red-600 text-white hover:bg-red-700',
    ghost: 'text-gray-700 hover:bg-gray-100',
  };
  
  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-lg',
  };

  return (
    <button
      className={clsx(baseStyles, variants[variant], sizes[size], className)}
      disabled={disabled || loading}
      {...props}
    >
      {loading && (
        <svg className="animate-spin -ml-1 mr-2 h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
      )}
      {children}
    </button>
  );
};
```

**2. Input.tsx:**
```typescript
import React from 'react';
import { clsx } from 'clsx';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  helperText,
  className,
  ...props
}) => {
  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {label}
          {props.required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      <input
        className={clsx(
          'w-full px-3 py-2 border rounded-lg transition-colors',
          'focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent',
          error ? 'border-red-500' : 'border-gray-300',
          className
        )}
        {...props}
      />
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
      {helperText && !error && <p className="mt-1 text-sm text-gray-500">{helperText}</p>}
    </div>
  );
};
```

**3. Card.tsx:**
```typescript
import React from 'react';
import { clsx } from 'clsx';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  title?: string;
  actions?: React.ReactNode;
}

export const Card: React.FC<CardProps> = ({ children, className, title, actions }) => {
  return (
    <div className={clsx('bg-white rounded-lg shadow-sm border border-gray-200', className)}>
      {(title || actions) && (
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          {title && <h3 className="text-lg font-semibold text-gray-900">{title}</h3>}
          {actions && <div>{actions}</div>}
        </div>
      )}
      <div className="p-6">{children}</div>
    </div>
  );
};
```

**4. Badge.tsx:**
```typescript
import React from 'react';
import { clsx } from 'clsx';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'success' | 'warning' | 'error' | 'info' | 'default';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({ children, variant = 'default', className }) => {
  const variants = {
    success: 'bg-green-100 text-green-700',
    warning: 'bg-yellow-100 text-yellow-700',
    error: 'bg-red-100 text-red-700',
    info: 'bg-blue-100 text-blue-700',
    default: 'bg-gray-100 text-gray-700',
  };

  return (
    <span className={clsx('inline-flex px-2 py-1 text-xs font-medium rounded-full', variants[variant], className)}>
      {children}
    </span>
  );
};
```

**5. Create index.ts:**
```typescript
export { Button } from './Button';
export { Input } from './Input';
export { Card } from './Card';
export { Badge } from './Badge';
```

**SUCCESS CRITERIA:**
- All components render without errors
- Components are properly typed
- Styling matches Tailwind classes

---

## PROMPT 3: SETUP API CLIENT & REDUX STORE

### Instructions:

**1. Create API client (`src/services/api.ts`):**
```typescript
import axios, { AxiosError } from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor - add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('admin_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - handle 401
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('admin_token');
      window.location.href = '/admin/login';
    }
    return Promise.reject(error);
  }
);

export default api;
```

**2. Create auth slice (`src/store/slices/authSlice.ts`):**
```typescript
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
}

const initialState: AuthState = {
  user: null,
  token: localStorage.getItem('admin_token'),
  isAuthenticated: false,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (state, action: PayloadAction<{ user: User; token: string }>) => {
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.isAuthenticated = true;
      localStorage.setItem('admin_token', action.payload.token);
    },
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      localStorage.removeItem('admin_token');
    },
  },
});

export const { setCredentials, logout } = authSlice.actions;
export default authSlice.reducer;
```

**3. Create store (`src/store/index.ts`):**
```typescript
import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
```

**4. Create hooks (`src/hooks/useRedux.ts`):**
```typescript
import { TypedUseSelectorHook, useDispatch, useSelector } from 'react-redux';
import type { RootState, AppDispatch } from '../store';

export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
```

**SUCCESS CRITERIA:**
- API client makes requests to backend
- Auth token is stored and sent
- Redux store is configured
- No TypeScript errors

---

## PROMPT 4: DYNAMIC CURRENCY SWITCHER MODULE (COMPLETE)

### Instructions:

**1. Create types (`src/types/globalization.ts`):**
```typescript
export interface Currency {
  id: number;
  code: string;
  name: string;
  symbol: string;
  symbol_position: 'before' | 'after';
  decimal_places: number;
  exchange_rate: number;
  is_active: boolean;
  is_default: boolean;
}

export interface Timezone {
  id: number;
  name: string;
  identifier: string;
  offset: string;
  is_active: boolean;
  is_default: boolean;
}

export interface GlobalizationContext {
  currency: Currency;
  timezone: Timezone;
  locale: string;
}
```

**2. Create service (`src/services/globalization.service.ts`):**
```typescript
import api from './api';
import { Currency, Timezone, GlobalizationContext } from '../types/globalization';

export const globalizationService = {
  getContext: async (): Promise<GlobalizationContext> => {
    const { data } = await api.get('/context');
    return data.data;
  },

  getCurrencies: async (): Promise<Currency[]> => {
    const { data } = await api.get('/settings/currencies');
    return data.data;
  },

  switchCurrency: async (currencyCode: string): Promise<void> => {
    await api.post('/settings/currency/switch', { currency: currencyCode });
  },

  getTimezones: async (): Promise<Timezone[]> => {
    const { data } = await api.get('/settings/timezones');
    return data.data;
  },

  switchTimezone: async (timezoneId: number): Promise<void> => {
    await api.post('/settings/timezone/switch', { timezone_id: timezoneId });
  },

  // Admin endpoints
  createCurrency: async (data: Partial<Currency>): Promise<Currency> => {
    const response = await api.post('/admin/currencies', data);
    return response.data.data;
  },

  updateCurrency: async (id: number, data: Partial<Currency>): Promise<Currency> => {
    const response = await api.put(`/admin/currencies/${id}`, data);
    return response.data.data;
  },

  deleteCurrency: async (id: number): Promise<void> => {
    await api.delete(`/admin/currencies/${id}`);
  },

  toggleCurrency: async (id: number): Promise<Currency> => {
    const response = await api.post(`/admin/currencies/${id}/toggle`);
    return response.data.data;
  },

  setDefaultCurrency: async (id: number): Promise<Currency> => {
    const response = await api.post(`/admin/currencies/${id}/default`);
    return response.data.data;
  },
};
```

**3. Create context (`src/context/GlobalizationContext.tsx`):**
```typescript
import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Currency, Timezone } from '../types/globalization';
import { globalizationService } from '../services/globalization.service';

interface GlobalizationContextType {
  currency: Currency | null;
  timezone: Timezone | null;
  currencies: Currency[];
  timezones: Timezone[];
  switchCurrency: (code: string) => Promise<void>;
  switchTimezone: (id: number) => Promise<void>;
  formatPrice: (amount: number) => string;
  refreshCurrencies: () => Promise<void>;
}

const GlobalizationContext = createContext<GlobalizationContextType | undefined>(undefined);

export const GlobalizationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currency, setCurrency] = useState<Currency | null>(null);
  const [timezone, setTimezone] = useState<Timezone | null>(null);
  const [currencies, setCurrencies] = useState<Currency[]>([]);
  const [timezones, setTimezones] = useState<Timezone[]>([]);

  useEffect(() => {
    loadContext();
    loadCurrencies();
    loadTimezones();
  }, []);

  const loadContext = async () => {
    try {
      const context = await globalizationService.getContext();
      setCurrency(context.currency);
      setTimezone(context.timezone);
    } catch (error) {
      console.error('Failed to load context:', error);
    }
  };

  const loadCurrencies = async () => {
    try {
      const data = await globalizationService.getCurrencies();
      setCurrencies(data);
    } catch (error) {
      console.error('Failed to load currencies:', error);
    }
  };

  const loadTimezones = async () => {
    try {
      const data = await globalizationService.getTimezones();
      setTimezones(data);
    } catch (error) {
      console.error('Failed to load timezones:', error);
    }
  };

  const switchCurrency = async (code: string) => {
    try {
      await globalizationService.switchCurrency(code);
      await loadContext();
    } catch (error) {
      console.error('Failed to switch currency:', error);
      throw error;
    }
  };

  const switchTimezone = async (id: number) => {
    try {
      await globalizationService.switchTimezone(id);
      await loadContext();
    } catch (error) {
      console.error('Failed to switch timezone:', error);
      throw error;
    }
  };

  const formatPrice = (amount: number): string => {
    if (!currency) return amount.toString();
    
    // Amount is in cents/smallest unit, convert to decimal
    const formatted = (amount / 100).toFixed(currency.decimal_places);
    
    return currency.symbol_position === 'before'
      ? `${currency.symbol}${formatted}`
      : `${formatted}${currency.symbol}`;
  };

  const refreshCurrencies = async () => {
    await loadCurrencies();
  };

  return (
    <GlobalizationContext.Provider
      value={{
        currency,
        timezone,
        currencies,
        timezones,
        switchCurrency,
        switchTimezone,
        formatPrice,
        refreshCurrencies,
      }}
    >
      {children}
    </GlobalizationContext.Provider>
  );
};

export const useGlobalization = () => {
  const context = useContext(GlobalizationContext);
  if (!context) {
    throw new Error('useGlobalization must be used within GlobalizationProvider');
  }
  return context;
};
```

**4. Create Currency Switcher Component (`src/components/CurrencySwitcher.tsx`):**
```typescript
import { useState } from 'react';
import { Globe, Check } from 'lucide-react';
import { useGlobalization } from '../context/GlobalizationContext';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';

export const CurrencySwitcher = () => {
  const { currency, currencies, switchCurrency } = useGlobalization();
  const [isOpen, setIsOpen] = useState(false);

  const handleCurrencyChange = async (code: string) => {
    try {
      await switchCurrency(code);
      setIsOpen(false);
    } catch (error) {
      console.error('Currency switch failed:', error);
    }
  };

  return (
    <DropdownMenu.Root open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenu.Trigger asChild>
        <button className="flex items-center space-x-2 px-3 py-2 hover:bg-gray-100 rounded-lg">
          <Globe className="w-5 h-5 text-gray-600" />
          <span className="text-sm font-medium">{currency?.code || 'USD'}</span>
        </button>
      </DropdownMenu.Trigger>

      <DropdownMenu.Portal>
        <DropdownMenu.Content
          className="min-w-[200px] bg-white rounded-lg shadow-lg border border-gray-200 p-2 z-50"
          align="end"
          sideOffset={5}
        >
          {currencies.filter(c => c.is_active).map((curr) => (
            <DropdownMenu.Item
              key={curr.id}
              className="flex items-center justify-between px-3 py-2 text-sm rounded hover:bg-gray-100 cursor-pointer outline-none"
              onSelect={() => handleCurrencyChange(curr.code)}
            >
              <div>
                <div className="font-medium">{curr.code}</div>
                <div className="text-xs text-gray-500">{curr.name}</div>
              </div>
              {currency?.code === curr.code && (
                <Check className="w-4 h-4 text-primary-600" />
              )}
            </DropdownMenu.Item>
          ))}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
};
```

**5. Update main.tsx to include provider:**
```typescript
import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import { store } from './store';
import { GlobalizationProvider } from './context/GlobalizationContext';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Provider store={store}>
      <GlobalizationProvider>
        <App />
      </GlobalizationProvider>
    </Provider>
  </React.StrictMode>
);
```

**SUCCESS CRITERIA:**
- Currency switcher dropdown appears
- Selecting currency makes API call
- Currency persists across page refreshes
- Price formatting works with formatPrice()
- All prices update when currency changes

---

## PROMPT 5: CENTRALIZED TAX MANAGEMENT MODULE

### Instructions:

**1. Create tax types (`src/types/tax.ts`):**
```typescript
export interface TaxRate {
  id: number;
  name: string;
  rate: number;
  country: string;
  state?: string;
  city?: string;
  zip?: string;
  tax_jurisdiction_code?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface TaxRule {
  id: number;
  name: string;
  tax_rate_ids: number[];
  applicable_products: 'all' | 'specific' | 'categories';
  product_ids?: number[];
  category_ids?: number[];
  applicable_customers: 'all' | 'specific' | 'groups';
  customer_group_ids?: number[];
  priority: number;
  is_active: boolean;
}

export interface TaxCalculationRequest {
  amount: number;
  country: string;
  state?: string;
  city?: string;
  zip?: string;
  product_ids?: number[];
  customer_group_id?: number;
}

export interface TaxCalculationResult {
  subtotal: number;
  tax_amount: number;
  tax_breakdown: {
    tax_rate_id: number;
    tax_name: string;
    rate: number;
    amount: number;
  }[];
  total: number;
}
```

**2. Create tax service (`src/services/tax.service.ts`):**
```typescript
import api from './api';
import { TaxRate, TaxRule, TaxCalculationRequest, TaxCalculationResult } from '../types/tax';

export const taxService = {
  // Tax Rates CRUD
  getTaxRates: async (): Promise<TaxRate[]> => {
    const { data } = await api.get('/admin/taxes/rates');
    return data.data;
  },

  createTaxRate: async (rateData: Partial<TaxRate>): Promise<TaxRate> => {
    const { data } = await api.post('/admin/taxes/rates', rateData);
    return data.data;
  },

  updateTaxRate: async (id: number, rateData: Partial<TaxRate>): Promise<TaxRate> => {
    const { data } = await api.put(`/admin/taxes/rates/${id}`, rateData);
    return data.data;
  },

  deleteTaxRate: async (id: number): Promise<void> => {
    await api.delete(`/admin/taxes/rates/${id}`);
  },

  toggleTaxRate: async (id: number): Promise<TaxRate> => {
    const { data } = await api.post(`/admin/taxes/rates/${id}/toggle`);
    return data.data;
  },

  // Tax Rules CRUD
  getTaxRules: async (): Promise<TaxRule[]> => {
    const { data } = await api.get('/admin/taxes/rules');
    return data.data;
  },

  createTaxRule: async (ruleData: Partial<TaxRule>): Promise<TaxRule> => {
    const { data } = await api.post('/admin/taxes/rules', ruleData);
    return data.data;
  },

  updateTaxRule: async (id: number, ruleData: Partial<TaxRule>): Promise<TaxRule> => {
    const { data } = await api.put(`/admin/taxes/rules/${id}`, ruleData);
    return data.data;
  },

  deleteTaxRule: async (id: number): Promise<void> => {
    await api.delete(`/admin/taxes/rules/${id}`);
  },

  // Tax Calculation
  calculateTax: async (request: TaxCalculationRequest): Promise<TaxCalculationResult> => {
    const { data } = await api.post('/admin/taxes/calculate', request);
    return data.data;
  },

  // Import/Export
  importTaxRates: async (file: File): Promise<{ imported: number; errors: string[] }> => {
    const formData = new FormData();
    formData.append('file', file);
    const { data } = await api.post('/admin/taxes/import', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },

  exportTaxRates: async (): Promise<Blob> => {
    const { data } = await api.get('/admin/taxes/export', {
      responseType: 'blob',
    });
    return data;
  },
};
```

**3. Create Tax Management Page (`src/features/admin/pages/Globalization/TaxesPage.tsx`):**
```typescript
import { useState, useEffect } from 'react';
import { Plus, Download, Upload, Pencil, Trash2, Search, Filter } from 'lucide-react';
import { Button } from '../../../../components/ui/Button';
import { Card } from '../../../../components/ui/Card';
import { Input } from '../../../../components/ui/Input';
import { Badge } from '../../../../components/ui/Badge';
import { taxService } from '../../../../services/tax.service';
import { TaxRate } from '../../../../types/tax';
import TaxRateModal from './TaxRateModal';

const TaxesPage = () => {
  const [taxRates, setTaxRates] = useState<TaxRate[]>([]);
  const [filteredRates, setFilteredRates] = useState<TaxRate[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRate, setEditingRate] = useState<TaxRate | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCountry, setFilterCountry] = useState('');

  useEffect(() => {
    loadTaxRates();
  }, []);

  useEffect(() => {
    filterTaxRates();
  }, [taxRates, searchTerm, filterCountry]);

  const loadTaxRates = async () => {
    try {
      setLoading(true);
      const data = await taxService.getTaxRates();
      setTaxRates(data);
    } catch (error) {
      console.error('Failed to load tax rates:', error);
      alert('Failed to load tax rates');
    } finally {
      setLoading(false);
    }
  };

  const filterTaxRates = () => {
    let filtered = [...taxRates];

    if (searchTerm) {
      filtered = filtered.filter(rate =>
        rate.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        rate.country.toLowerCase().includes(searchTerm.toLowerCase()) ||
        rate.state?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (filterCountry) {
      filtered = filtered.filter(rate => rate.country === filterCountry);
    }

    setFilteredRates(filtered);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this tax rate?')) return;
    
    try {
      await taxService.deleteTaxRate(id);
      loadTaxRates();
    } catch (error) {
      console.error('Failed to delete tax rate:', error);
      alert('Failed to delete tax rate');
    }
  };

  const handleToggle = async (id: number) => {
    try {
      await taxService.toggleTaxRate(id);
      loadTaxRates();
    } catch (error) {
      console.error('Failed to toggle tax rate:', error);
      alert('Failed to toggle tax rate');
    }
  };

  const handleEdit = (rate: TaxRate) => {
    setEditingRate(rate);
    setIsModalOpen(true);
  };

  const handleImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const result = await taxService.importTaxRates(file);
      alert(`Imported ${result.imported} tax rates. ${result.errors.length} errors.`);
      loadTaxRates();
    } catch (error) {
      console.error('Failed to import:', error);
      alert('Import failed');
    }
  };

  const handleExport = async () => {
    try {
      const blob = await taxService.exportTaxRates();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `tax-rates-${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Failed to export:', error);
      alert('Export failed');
    }
  };

  const countries = Array.from(new Set(taxRates.map(r => r.country)));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Tax Management</h1>
          <p className="text-gray-600 mt-1">Manage tax rates and jurisdictions</p>
        </div>
        <div className="flex items-center space-x-3">
          <label className="cursor-pointer">
            <input type="file" accept=".csv" className="hidden" onChange={handleImport} />
            <Button variant="secondary" size="sm" as="span">
              <Upload className="w-4 h-4 mr-2" />
              Import CSV
            </Button>
          </label>
          <Button variant="secondary" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
          <Button onClick={() => setIsModalOpen(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Add Tax Rate
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <div className="flex items-center space-x-4">
          <div className="flex-1">
            <Input
              placeholder="Search by name, country, or state..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full"
            />
          </div>
          <select
            value={filterCountry}
            onChange={(e) => setFilterCountry(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg"
          >
            <option value="">All Countries</option>
            {countries.map(country => (
              <option key={country} value={country}>{country}</option>
            ))}
          </select>
        </div>
      </Card>

      {/* Tax Rates Table */}
      <Card>
        {loading ? (
          <div className="text-center py-8">Loading...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Tax Name</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Rate</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Country</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">State</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">City</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">ZIP</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Status</th>
                  <th className="text-right py-3 px-4 font-medium text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredRates.map((rate) => (
                  <tr key={rate.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4 font-medium">{rate.name}</td>
                    <td className="py-3 px-4">{rate.rate}%</td>
                    <td className="py-3 px-4">{rate.country}</td>
                    <td className="py-3 px-4">{rate.state || '-'}</td>
                    <td className="py-3 px-4">{rate.city || '-'}</td>
                    <td className="py-3 px-4">{rate.zip || '-'}</td>
                    <td className="py-3 px-4">
                      <Badge variant={rate.is_active ? 'success' : 'default'}>
                        {rate.is_active ? 'Active' : 'Inactive'}
                      </Badge>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          onClick={() => handleToggle(rate.id)}
                          className="p-1 hover:bg-gray-200 rounded"
                          title={rate.is_active ? 'Deactivate' : 'Activate'}
                        >
                          {rate.is_active ? '🔴' : '🟢'}
                        </button>
                        <button
                          onClick={() => handleEdit(rate)}
                          className="p-1 hover:bg-gray-200 rounded"
                        >
                          <Pencil className="w-4 h-4 text-gray-600" />
                        </button>
                        <button
                          onClick={() => handleDelete(rate.id)}
                          className="p-1 hover:bg-gray-200 rounded"
                        >
                          <Trash2 className="w-4 h-4 text-red-600" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Tax Rate Modal */}
      {isModalOpen && (
        <TaxRateModal
          taxRate={editingRate}
          onClose={() => {
            setIsModalOpen(false);
            setEditingRate(null);
          }}
          onSave={() => {
            loadTaxRates();
            setIsModalOpen(false);
            setEditingRate(null);
          }}
        />
      )}
    </div>
  );
};

export default TaxesPage;
```

**4. Create Tax Rate Modal (`src/features/admin/pages/Globalization/TaxRateModal.tsx`):**
```typescript
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '../../../../components/ui/Button';
import { Input } from '../../../../components/ui/Input';
import { TaxRate } from '../../../../types/tax';
import { taxService } from '../../../../services/tax.service';

const taxRateSchema = z.object({
  name: z.string().min(1, 'Tax name is required'),
  rate: z.number().min(0).max(100),
  country: z.string().min(2, 'Country code is required'),
  state: z.string().optional(),
  city: z.string().optional(),
  zip: z.string().optional(),
  tax_jurisdiction_code: z.string().optional(),
  is_active: z.boolean(),
});

type TaxRateFormData = z.infer<typeof taxRateSchema>;

interface TaxRateModalProps {
  taxRate: TaxRate | null;
  onClose: () => void;
  onSave: () => void;
}

const TaxRateModal: React.FC<TaxRateModalProps> = ({ taxRate, onClose, onSave }) => {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<TaxRateFormData>({
    resolver: zodResolver(taxRateSchema),
    defaultValues: taxRate || {
      name: '',
      rate: 0,
      country: '',
      state: '',
      city: '',
      zip: '',
      tax_jurisdiction_code: '',
      is_active: true,
    },
  });

  const onSubmit = async (data: TaxRateFormData) => {
    try {
      if (taxRate) {
        await taxService.updateTaxRate(taxRate.id, data);
      } else {
        await taxService.createTaxRate(data);
      }
      onSave();
    } catch (error) {
      console.error('Failed to save tax rate:', error);
      alert('Failed to save tax rate');
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full p-6">
        <h2 className="text-2xl font-bold mb-6">
          {taxRate ? 'Edit Tax Rate' : 'Add Tax Rate'}
        </h2>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Tax Name"
              {...register('name')}
              error={errors.name?.message}
              required
            />
            <Input
              label="Rate (%)"
              type="number"
              step="0.01"
              {...register('rate', { valueAsNumber: true })}
              error={errors.rate?.message}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Country Code"
              {...register('country')}
              error={errors.country?.message}
              placeholder="US, CA, UK, etc."
              required
            />
            <Input
              label="State/Province"
              {...register('state')}
              error={errors.state?.message}
              placeholder="Optional"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="City"
              {...register('city')}
              error={errors.city?.message}
              placeholder="Optional"
            />
            <Input
              label="ZIP/Postal Code"
              {...register('zip')}
              error={errors.zip?.message}
              placeholder="Optional"
            />
          </div>

          <Input
            label="Tax Jurisdiction Code"
            {...register('tax_jurisdiction_code')}
            error={errors.tax_jurisdiction_code?.message}
            placeholder="Optional"
          />

          <div className="flex items-center">
            <input
              type="checkbox"
              id="is_active"
              {...register('is_active')}
              className="w-4 h-4 text-primary-600 rounded"
            />
            <label htmlFor="is_active" className="ml-2 text-sm font-medium text-gray-700">
              Active
            </label>
          </div>

          <div className="flex justify-end space-x-3 mt-6">
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" loading={isSubmitting}>
              {taxRate ? 'Update' : 'Create'} Tax Rate
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TaxRateModal;
```

**SUCCESS CRITERIA:**
- Tax rates page loads with data from backend
- Can create new tax rates
- Can edit existing tax rates
- Can delete tax rates
- Can toggle active/inactive
- Search and filter work correctly
- Import CSV functionality works
- Export CSV downloads file
- All form validations work

---

## PROMPT 6: PRODUCT VARIATIONS MODULE (VARIANT-FIRST MODEL)

### Instructions:

(Document continues with detailed instructions for Product Variations, Admin Layout, Dashboard, and all other modules...)

**This is a template for the remaining prompts. Would you like me to continue with the complete detailed prompts for:**

- Product Variations Module (with attribute matrix generator)
- Complete Admin Layout with Sidebar
- Dashboard with charts
- Orders Management
- Customers Module
- Inventory Module
- Pricing Module
- Analytics Module
- Security & Fraud Detection
- Settings Module

Each prompt will be similarly detailed with exact code, types, services, and components to implement.
