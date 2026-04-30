// App.tsx - Main application component for TeamTasker
// This is the root component that provides global state management via AppProvider
// and handles conditional rendering based on authentication status.

import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import AuthPage from './pages/AuthPage';
import Dashboard from './pages/Dashboard';

// AppContent - Inner component that has access to AppContext
// Conditionally renders Dashboard for authenticated users or AuthPage for login/registration
const AppContent: React.FC = () => {
  const { isAuthenticated } = useApp();
  return isAuthenticated ? <Dashboard /> : <AuthPage />;
};

// App - Root component that wraps everything in AppProvider
// AppProvider manages global state including authentication, tasks, and UI settings
const App: React.FC = () => {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
};

export default App;
