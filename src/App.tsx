import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Layout } from './components/layout/Layout';
import { LoadingSpinner } from './components/ui';
import { Login } from './pages/auth/Login';
import { Register } from './pages/auth/Register';
import { Dashboard } from './pages/dashboard/Dashboard';
import { AccidentsList } from './pages/accidents/AccidentsList';
import { AccidentDetail } from './pages/accidents/AccidentDetail';
import { ReportAccident } from './pages/accidents/ReportAccident';
import { EmergencyServices } from './pages/emergency-services/EmergencyServices';
import { Dispatch } from './pages/dispatch/Dispatch';
import { Users } from './pages/users/Users';
import React from 'react';

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30_000, retry: 1 } },
});

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  if (isLoading) return <div className='min-h-screen bg-slate-950 flex items-center justify-center'><LoadingSpinner size='lg' /></div>;
  return isAuthenticated ? <>{children}</> : <Navigate to='/login' replace />;
}

function PublicRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  if (isLoading) return <div className='min-h-screen bg-slate-950 flex items-center justify-center'><LoadingSpinner size='lg' /></div>;
  return !isAuthenticated ? <>{children}</> : <Navigate to='/dashboard' replace />;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path='/login' element={<PublicRoute><Login /></PublicRoute>} />
      <Route path='/register' element={<PublicRoute><Register /></PublicRoute>} />
      <Route path='/public-report' element={<ReportAccident />} />
      <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route path='/dashboard' element={<Dashboard />} />
        <Route path='/accidents' element={<AccidentsList />} />
        <Route path='/accidents/:id' element={<AccidentDetail />} />
        <Route path='/report' element={<ReportAccident />} />
        <Route path='/emergency-services' element={<EmergencyServices />} />
        <Route path='/dispatch' element={<Dispatch />} />
        <Route path='/users' element={<Users />} />
      </Route>
      <Route path='/' element={<Navigate to='/dashboard' replace />} />
      <Route path='*' element={<Navigate to='/dashboard' replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
