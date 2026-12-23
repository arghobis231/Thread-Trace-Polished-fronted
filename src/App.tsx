
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { AppLayout } from './layouts/AppLayout';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { OrganizationsPage } from './pages/OrganizationsPage';
import { FacilitiesPage } from './pages/FacilitiesPage';
import { ProductionLinesPage } from './pages/ProductionLinesPage';
import { SupplierRelationshipsPage } from './pages/SupplierRelationshipsPage';
import { ProductionLotsPage } from './pages/ProductionLotsPage';
import { ProductionLotDetailPage } from './pages/ProductionLotDetailPage';
import { EvidenceCertificatesPage } from './pages/EvidenceCertificatesPage';
import { EnvironmentalFootprintPage } from './pages/EnvironmentalFootprintPage';
import { DigitalProductPassportsPage } from './pages/DigitalProductPassportsPage';
import { FactoryImportsPage } from './pages/FactoryImportsPage';
import { SettingsPage } from './pages/SettingsPage';
import { TraceabilityPage } from './pages/TraceabilityPage';

function AppRoutes() {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/organizations" element={<OrganizationsPage />} />
        <Route path="/facilities" element={<FacilitiesPage />} />
        <Route path="/production-lines" element={<ProductionLinesPage />} />
        <Route path="/supplier-relationships" element={<SupplierRelationshipsPage />} />
        <Route path="/production-lots" element={<ProductionLotsPage />} />
        <Route path="/production-lots/:lotId" element={<ProductionLotDetailPage />} />

        {/* Active Traceability page */}
        <Route path="/traceability" element={<TraceabilityPage />} />

        {/* Planned platform capability modules */}
        <Route path="/evidence-certificates" element={<EvidenceCertificatesPage />} />
        <Route path="/environmental-footprint" element={<EnvironmentalFootprintPage />} />
        <Route path="/digital-product-passports" element={<DigitalProductPassportsPage />} />
        <Route path="/factory-imports" element={<FactoryImportsPage />} />

        <Route path="/settings" element={<SettingsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ToastProvider>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </ToastProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
