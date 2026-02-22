import React from 'react';
import ReactDOM from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Provider } from 'react-redux';
import { store } from './store';
import { ThemeProvider } from './context/ThemeContext';
import { GlobalizationProvider } from './context/GlobalizationContext';
import { HelmetProvider } from 'react-helmet-async';
import App from './App.tsx';
import './index.css';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <HelmetProvider>
          <ThemeProvider>
            <GlobalizationProvider>
              <App />
            </GlobalizationProvider>
          </ThemeProvider>
        </HelmetProvider>
      </QueryClientProvider>
    </Provider>
  </React.StrictMode>,
);
