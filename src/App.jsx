import React from 'react';
import { AdminApp } from './admin/AdminApp.jsx';
import { ErrorBoundary } from './components/shared/ErrorBoundary.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { StoreProvider } from './context/StoreContext.jsx';
import { StorefrontApp } from './pages/StorefrontApp.jsx';
import { useSpaRouter } from './utils/router.js';

function AppRoutes() {
  const { route, navigate } = useSpaRouter();

  if (route.area === 'admin') {
    return <AdminApp activeSection={route.section} navigate={navigate} />;
  }

  return <StorefrontApp activeTab={route.tab} navigate={navigate} />;
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <StoreProvider>
          <AppRoutes />
        </StoreProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
