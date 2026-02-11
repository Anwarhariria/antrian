import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { QueueProvider } from "@/contexts/QueueContext";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import Index from "@/pages/Index";
import LoketPanggilan from "@/pages/LoketPanggilan";
import AdminLoketPanggilan from "@/pages/admin/AdminLoketPanggilan";
import ManajemenLoket from "@/pages/ManajemenLoket";
import DaftarAntrian from "@/pages/DaftarAntrian";
import ManajemenLayanan from "@/pages/ManajemenLayanan";
import Pengaturan from "@/pages/Pengaturan";
import ManajemenPengguna from "@/pages/ManajemenPengguna";
import KioskDisplay from "@/pages/KioskDisplay";
import KioskPrint from "@/pages/KioskPrint";
import KioskWaiting from "@/pages/KioskWaiting";
import NotFound from "@/pages/NotFound";
import { AuthProvider } from "@/contexts/AuthContext";
import LoginPage from "@/pages/auth/LoginPage";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import SuperAdminLayout from "@/pages/super-admin/Layout";
import SuperAdminHome from "@/pages/super-admin/Home";
import TenantsPage from "@/pages/super-admin/Tenants";
import AdminsPage from "@/pages/super-admin/Admins";
import SettingsPage from "@/pages/super-admin/Settings";
import AdminDashboard from "@/pages/admin/Dashboard";
import OperatorDashboard from "@/pages/operator/Dashboard";
import OperatorHome from "@/pages/operator/Home";
import { Navigate } from "react-router-dom";

const queryClient = new QueryClient();

function DashboardPage({ children }: { children: React.ReactNode }) {
  return <DashboardLayout>{children}</DashboardLayout>;
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <AuthProvider>
          <QueueProvider>
            <Routes>
              {/* Public Routes */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/kiosk-display" element={<KioskDisplay />} />
              <Route path="/kiosk-print" element={<KioskPrint />} />
              <Route path="/kiosk-waiting" element={<KioskWaiting />} />
              <Route path="/kiosk/display" element={<KioskDisplay />} />
              <Route path="/kiosk/print" element={<KioskPrint />} />

              {/* Super Admin Routes */}
              <Route element={<ProtectedRoute allowedRoles={['super_admin']} />}>
                <Route path="/super-admin/dashboard" element={<SuperAdminLayout />}>
                  <Route index element={<SuperAdminHome />} />
                  <Route path="tenants" element={<TenantsPage />} />
                  <Route path="admins" element={<AdminsPage />} />
                  <Route path="settings" element={<SettingsPage />} />
                </Route>
                <Route path="/" element={<SuperAdminLayout />}>
                  <Route index element={<SuperAdminHome />} />
                </Route>
              </Route>

              {/* Admin Perusahaan Routes */}
              <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
                <Route path="/admin/dashboard" element={<AdminDashboard />}>
                  <Route index element={<LoketPanggilan />} />
                  <Route path="loket-panggilan" element={<LoketPanggilan />} />
                  <Route path="manajemen-loket" element={<ManajemenLoket />} />
                  <Route path="daftar-antrian" element={<DaftarAntrian />} />
                  <Route path="manajemen-layanan" element={<ManajemenLayanan />} />
                  <Route path="pengaturan" element={<Pengaturan />} />
                  <Route path="manajemen-pengguna" element={<ManajemenPengguna />} />
                  <Route path="counters" element={<ManajemenLoket />} />
                  <Route path="queues" element={<DaftarAntrian />} />
                  <Route path="services" element={<ManajemenLayanan />} />
                  <Route path="settings" element={<Pengaturan />} />
                  <Route path="users" element={<ManajemenPengguna />} />
                </Route>
              </Route>

              {/* Operator Routes */}
              <Route element={<ProtectedRoute allowedRoles={['operator']} />}>
                <Route path="/operator/dashboard" element={<OperatorDashboard />}>
                  <Route index element={<OperatorHome />} />
                  <Route path="manajemen-loket" element={<ManajemenLoket />} />
                  <Route path="daftar-antrian" element={<DaftarAntrian />} />
                  <Route path="manajemen-layanan" element={<ManajemenLayanan />} />
                  <Route path="pengaturan" element={<Pengaturan />} />
                </Route>
              </Route>

              {/* Default Redirect */}
              <Route path="*" element={<Navigate to="/login" replace />} />

            </Routes>
          </QueueProvider>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
