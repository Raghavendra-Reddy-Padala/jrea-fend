import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Layout } from './components/Layout';
import { Posts } from './pages/Posts';
import { RuleBuilder } from './pages/RuleBuilder';
import { Automations } from './pages/Automations';
import { Leads } from './pages/Leads';
import { Logs } from './pages/Logs';
import { ConnectInstagram } from './pages/ConnectInstagram';
import { Settings } from './pages/Settings';
import { Admin } from './pages/Admin';
import { Login, Register } from './pages/Login';

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center text-zinc-400 text-xs">
        Loading...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public Auth routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected routes wrapped in main navigation Layout */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/posts" replace />} />
            <Route path="posts" element={<Posts />} />
            <Route path="rules/new" element={<RuleBuilder />} />
            <Route path="rules/:id" element={<RuleBuilder />} />
            <Route path="automations" element={<Automations />} />
            <Route path="leads" element={<Leads />} />
            <Route path="logs" element={<Logs />} />
            <Route path="connect" element={<ConnectInstagram />} />
            <Route path="settings" element={<Settings />} />
            <Route path="admin" element={<Admin />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
