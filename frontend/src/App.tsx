import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './components/ui/Toast';
import { LoginPage } from './pages/LoginPage';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { DashboardPage } from './pages/DashboardPage';
import { CustomersPage } from './pages/CustomersPage';
import { CustomerDetailPage } from './pages/CustomerDetailPage';
import { GuarantorsPage } from './pages/GuarantorsPage';
import { LoansPage } from './pages/LoansPage';
import { NewLoanPage } from './pages/NewLoanPage';
import { LoanDetailPage } from './pages/LoanDetailPage';
import { PaymentCollectionPage } from './pages/PaymentCollectionPage';
import { PenaltyManagementPage } from './pages/PenaltyManagementPage';
import { CapitalManagementPage } from './pages/CapitalManagementPage';
import { ExpensesPage } from './pages/ExpensesPage';
import { ProfitLossPage } from './pages/ProfitLossPage';
import { ReportsPage } from './pages/ReportsPage';
import { SettingsPage } from './pages/SettingsPage';

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#060a13] flex flex-col items-center justify-center gap-5 text-slate-400 text-xs font-mono">
        <div className="relative w-20 h-20">
          <div className="absolute inset-0 rounded-full border-2 border-slate-800" />
          <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-amber-400 border-r-emerald-400 animate-spin" />
          <div className="absolute inset-3 rounded-full bg-amber-400/10 blur-md" />
          <div className="absolute inset-0 flex items-center justify-center [perspective:200px]">
            <span className="text-3xl font-black text-amber-400 inline-block animate-coin-spin">₹</span>
          </div>
        </div>
        <span className="tracking-widest uppercase animate-pulse">Authenticating Secure Session...</span>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

export const App: React.FC = () => {
  return (
    <MotionConfig reducedMotion="user">
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          {/* Protected Dashboard Routes */}
          <Route
            element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/" element={<DashboardPage />} />
            <Route path="/customers" element={<CustomersPage />} />
            <Route path="/customers/:id" element={<CustomerDetailPage />} />
            <Route path="/guarantors" element={<GuarantorsPage />} />
            <Route path="/loans" element={<LoansPage />} />
            <Route path="/loans/new" element={<NewLoanPage />} />
            <Route path="/loans/:id" element={<LoanDetailPage />} />
            <Route path="/payments" element={<PaymentCollectionPage />} />
            <Route path="/penalties" element={<PenaltyManagementPage />} />
            <Route path="/capital" element={<CapitalManagementPage />} />
            <Route path="/expenses" element={<ExpensesPage />} />
            <Route path="/profit-loss" element={<ProfitLossPage />} />
            <Route path="/reports" element={<ReportsPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  </ToastProvider>
    </MotionConfig>
  );
};

export default App;
