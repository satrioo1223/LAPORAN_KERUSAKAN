import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';

// Layouts
import PublicLayout from './layouts/PublicLayout';
import DashboardLayout from './layouts/DashboardLayout';

// Route Protectors
import { ProtectedRoute } from './components/ProtectedRoute';
import { RoleRoute } from './components/RoleRoute';

// Pages
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import SiswaDashboard from './pages/SiswaDashboard';
import SiswaFormLaporan from './pages/SiswaFormLaporan';
import SiswaRiwayat from './pages/SiswaRiwayat';
import AdminDashboard from './pages/AdminDashboard';
import AdminSemuaLaporan from './pages/AdminSemuaLaporan';
import AdminLaporanDetail from './pages/AdminLaporanDetail';
import AdminKelolaUser from './pages/AdminKelolaUser';
import Profil from './pages/Profil';
import NotFound from './pages/NotFound';

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Pages */}
            <Route path="/" element={<PublicLayout />}>
              <Route index element={<LandingPage />} />
            </Route>
            
            <Route path="/login" element={<Login />} />

            {/* Siswa Protected Dashboard Routes */}
            <Route
              path="/siswa"
              element={
                <ProtectedRoute>
                  <RoleRoute allowedRoles={['siswa']}>
                    <DashboardLayout />
                  </RoleRoute>
                </ProtectedRoute>
              }
            >
              <Route index element={<SiswaDashboard />} />
              <Route path="buat-laporan" element={<SiswaFormLaporan />} />
              <Route path="riwayat" element={<SiswaRiwayat />} />
              <Route path="profil" element={<Profil />} />
              <Route path="*" element={<Navigate to="/siswa" replace />} />
            </Route>

            {/* Admin Protected Dashboard Routes */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute>
                  <RoleRoute allowedRoles={['admin']}>
                    <DashboardLayout />
                  </RoleRoute>
                </ProtectedRoute>
              }
            >
              <Route index element={<AdminDashboard />} />
              <Route path="semua-laporan" element={<AdminSemuaLaporan />} />
              <Route path="detail-laporan/:id" element={<AdminLaporanDetail />} />
              <Route path="kelola-user" element={<AdminKelolaUser />} />
              <Route path="profil" element={<Profil />} />
              <Route path="*" element={<Navigate to="/admin" replace />} />
            </Route>

            {/* Catch All - 404 */}
            <Route path="*" element={<NotFound />} />
          </Routes>
          
          {/* Toast Notification Container */}
          <Toaster 
            position="top-right"
            toastOptions={{
              duration: 3500,
              style: {
                background: '#1e293b',
                color: '#fff',
                borderRadius: '12px',
                fontSize: '14px',
                border: '1px solid rgba(255,255,255,0.05)'
              },
              success: {
                iconTheme: {
                  primary: '#10b981',
                  secondary: '#fff'
                }
              },
              error: {
                iconTheme: {
                  primary: '#ef4444',
                  secondary: '#fff'
                }
              }
            }}
          />
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
