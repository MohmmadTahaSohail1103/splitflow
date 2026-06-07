import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate, useLocation, Navigate } from 'react-router-dom';
import { LayoutDashboard, Users, User, Settings, LogOut } from 'lucide-react';
import { dbService } from './lib/dbService';
import { PrivateRoute } from './components/PrivateRoute';
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import GroupDetails from './pages/GroupDetails';
import ProfilePage from './pages/Profile';
import SettingsPage from './pages/Settings';

import './styles.css';

function AppContent() {
  const navigate = useNavigate();
  const location = useLocation();
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSession = async () => {
      try {
        const userProfile = await dbService.getCurrentUser();
        setCurrentUser(userProfile);
      } catch (err) {
        console.error('Error fetching session:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchSession();
  }, []);

  const handleLogout = async () => {
    try {
      await dbService.signOut();
      setCurrentUser(null);
      navigate('/');
    } catch (err) {
      console.error('Error signing out:', err);
    }
  };

  const handleAuthSuccess = (profile) => {
    setCurrentUser(profile);
  };

  // Paths where the layout sidebar should not be displayed
  const noSidebarPaths = ['/', '/login', '/signup'];
  const showSidebar = currentUser && !noSidebarPaths.includes(location.pathname);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#0F172A]">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
          <p className="text-muted text-sm font-medium animate-pulse">Loading SplitFlow...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={showSidebar ? 'app-layout' : ''}>
      {showSidebar && (
        <aside className="glass-card sidebar border border-white/10 bg-[#0f172a]/40 shadow-2xl">
          <div className="nav-brand font-bold text-xl tracking-tight text-white" onClick={() => navigate('/dashboard')}>
            <img
              src={currentUser?.avatar_url || 'https://i.pravatar.cc/150'}
              alt={currentUser?.name || 'User Avatar'}
              className="w-10 h-10 rounded-full border-2 border-primary/50 object-cover"
            />
            <span className="bg-gradient-to-r from-[#818cf8] to-[#c084fc] bg-clip-text text-transparent">SplitFlow</span>
          </div>

          <div className="nav-menu space-y-2">
            <button
              onClick={() => navigate('/dashboard')}
              className={`nav-item flex items-center gap-3 w-full text-left py-3 px-4 rounded-xl transition-all ${
                location.pathname === '/dashboard' || location.pathname.startsWith('/group')
                  ? 'active bg-primary/10 text-primary border-r-3 border-primary font-bold'
                  : 'text-muted hover:bg-white/5 hover:text-white'
              }`}
            >
              <LayoutDashboard className="w-5 h-5" /> Dashboard
            </button>
            
            <button
              onClick={() => navigate('/dashboard')}
              className="nav-item flex items-center gap-3 w-full text-left py-3 px-4 rounded-xl text-muted hover:bg-white/5 hover:text-white transition-all"
            >
              <Users className="w-5 h-5" /> Groups
            </button>
            
            <button
              onClick={() => navigate('/profile')}
              className={`nav-item flex items-center gap-3 w-full text-left py-3 px-4 rounded-xl transition-all ${
                location.pathname === '/profile'
                  ? 'active bg-primary/10 text-primary border-r-3 border-primary font-bold'
                  : 'text-muted hover:bg-white/5 hover:text-white'
              }`}
            >
              <User className="w-5 h-5" /> Profile
            </button>

            <button
              onClick={() => navigate('/settings')}
              className={`nav-item flex items-center gap-3 w-full text-left py-3 px-4 rounded-xl transition-all ${
                location.pathname === '/settings'
                  ? 'active bg-primary/10 text-primary border-r-3 border-primary font-bold'
                  : 'text-muted hover:bg-white/5 hover:text-white'
              }`}
            >
              <Settings className="w-5 h-5" /> Settings
            </button>
          </div>

          <button
            onClick={handleLogout}
            className="nav-item flex items-center gap-3 w-full text-left py-3 px-4 rounded-xl text-danger hover:bg-danger/10 transition-all mt-auto"
          >
            <LogOut className="w-5 h-5 text-danger" /> Logout
          </button>
        </aside>
      )}

      <main className={showSidebar ? 'main-area py-6' : ''}>
        <Routes>
          {/* Public routes */}
          <Route
            path="/"
            element={
              currentUser ? <Navigate to="/dashboard" replace /> : <LandingPage />
            }
          />
          <Route
            path="/login"
            element={
              currentUser ? (
                <Navigate to="/dashboard" replace />
              ) : (
                <Login onLoginSuccess={handleAuthSuccess} />
              )
            }
          />
          <Route
            path="/signup"
            element={
              currentUser ? (
                <Navigate to="/dashboard" replace />
              ) : (
                <Signup onSignupSuccess={handleAuthSuccess} />
              )
            }
          />

          {/* Protected routes */}
          <Route
            path="/dashboard"
            element={
              <PrivateRoute user={currentUser} loading={loading}>
                <Dashboard user={currentUser} />
              </PrivateRoute>
            }
          />
          <Route
            path="/group/:id"
            element={
              <PrivateRoute user={currentUser} loading={loading}>
                <GroupDetails currentUser={currentUser} />
              </PrivateRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <PrivateRoute user={currentUser} loading={loading}>
                <ProfilePage user={currentUser} onProfileUpdate={setCurrentUser} />
              </PrivateRoute>
            }
          />
          <Route
            path="/settings"
            element={
              <PrivateRoute user={currentUser} loading={loading}>
                <SettingsPage />
              </PrivateRoute>
            }
          />

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}
