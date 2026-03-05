import React from 'react';
import ReactDOM from 'react-dom/client';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { RouterProvider } from 'react-router-dom';
import { router } from './router/index';
import './index.css';

import { DataProvider } from './context/DataContext';

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement,
);
root.render(
  <React.StrictMode>
    <AuthProvider>
      <DataProvider>
        <Toaster position="top-right" />
        <RouterProvider router={router} />
      </DataProvider>
    </AuthProvider>
  </React.StrictMode>,
);
