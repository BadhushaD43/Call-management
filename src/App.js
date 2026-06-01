import React, { useContext, useEffect } from 'react';
import { AuthContext, AuthProvider } from './context/AuthContext';
import { CallsProvider } from './context/CallsContext';
import Login from './components/Login';
import Header from './components/Header';
import EmployeeDashboard from './components/EmployeeDashboard';
import ManagerDashboard from './components/ManagerDashboard';
import AdminDashboard from './components/AdminDashboard';
import './App.css';

const AppContent = () => {
  const { isLoggedIn, user } = useContext(AuthContext);

  useEffect(() => {
    // Check for persisted user on mount
    const savedUser = localStorage.getItem('user');
    if (savedUser && !isLoggedIn) {
      // Could implement auto-login here if needed
    }
  }, [isLoggedIn]);

  if (!isLoggedIn) {
    return <Login />;
  }

  const renderDashboard = () => {
    switch (user?.role) {
      case 'employee':
        return <EmployeeDashboard />;
      case 'manager':
        return <ManagerDashboard />;
      case 'admin':
        return <AdminDashboard />;
      default:
        return <EmployeeDashboard />;
    }
  };

  return (
    <div className="app-container">
      <Header />
      <main className="app-main">
        {renderDashboard()}
      </main>
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <CallsProvider>
        <AppContent />
      </CallsProvider>
    </AuthProvider>
  );
}

export default App;
