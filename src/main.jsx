import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import './style.css';
import '@fortawesome/fontawesome-free/css/all.min.css';
import './components/CelebrationOverlay.css'

import { ListingsProvider } from './contexts/ListingsContext';
// 1. Import our new AuthProvider
import { AuthProvider } from './contexts/AuthContext';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      {/* 2. AuthProvider wraps EVERYTHING */}
      <AuthProvider>
        {/* 3. ListingsProvider goes INSIDE AuthProvider */}
        <ListingsProvider>
          <App />
        </ListingsProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);