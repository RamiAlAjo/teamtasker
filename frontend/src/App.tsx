import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import AuthPage from './pages/AuthPage';
import Dashboard from './pages/Dashboard';

const AppContent: React.FC = () => {
  const { isAuthenticated } = useApp();
  return isAuthenticated ? <Dashboard /> : <AuthPage />;
};

const App: React.FC = () => {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
};

export default App;
