import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import { store } from './store';
import { GlobalizationProvider } from './context/GlobalizationContext';
import App from './App';
import './index.css';

const rootElement = document.getElementById('root');

if (rootElement) {
  ReactDOM.createRoot(rootElement).render(
    <React.StrictMode>
      <Provider store={store}>
        <GlobalizationProvider>
          <App />
        </GlobalizationProvider>
      </Provider>
    </React.StrictMode>
  );
}
