import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { RootLayout } from './components/layout/RootLayout';
import Home from './pages/Home';
import Auth from './pages/Auth';
import AdminLayout from './pages/admin/AdminLayout';
import AdminDraw from './pages/admin/AdminDraw';
import AdminUsers from './pages/admin/AdminUsers';
import AdminWinners from './pages/admin/AdminWinners';
import AdminCharities from './pages/admin/AdminCharities';
import AdminAnalytics from './pages/admin/AdminAnalytics';
import Subscribe from './pages/Subscribe';
import Dashboard from './pages/Dashboard';
import Draws from './pages/Draws';
import Charities from './pages/Charities';
import CharityProfile from './pages/CharityProfile';

function ProtectedRoute({ children, requireAdmin = false }: { children: React.ReactNode, requireAdmin?: boolean }) {
  const { user, profile, loading } = useAuth();
  
  if (loading) return <div className="min-h-screen flex items-center justify-center text-gold-500">Loading...</div>;
  if (!user) return <Navigate to="/auth" />;
  if (requireAdmin && !profile?.is_admin) return <Navigate to="/dashboard" />;
  
  return <>{children}</>;
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<RootLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/subscribe" element={<ProtectedRoute><Subscribe /></ProtectedRoute>} />
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/draws" element={<Draws />} />
            <Route path="/charities" element={<Charities />} />
            <Route path="/charities/:id" element={<CharityProfile />} />
            
            {/* Admin Routes */}
            <Route path="/admin" element={<ProtectedRoute requireAdmin={true}><AdminLayout /></ProtectedRoute>}>
              <Route path="dashboard" element={<Navigate to="/admin/reports" replace />} />
              <Route path="users" element={<AdminUsers />} />
              <Route path="draw" element={<AdminDraw />} />
              <Route path="charities" element={<AdminCharities />} />
              <Route path="winners" element={<AdminWinners />} />
              <Route path="reports" element={<AdminAnalytics />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
