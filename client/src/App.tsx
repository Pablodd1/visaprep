import { Routes, Route, Link, Navigate, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from './contexts/AuthContext';
import ProtectedRoute from './components/auth/ProtectedRoute';
import Login from './components/auth/Login';
import Register from './components/auth/Register';
import ForgotPassword from './components/auth/ForgotPassword';
import LandingPage from './components/LandingPage';
import VideoRecorder from './components/VideoRecorder';
import VoiceInterface from './components/VoiceInterface';
import ClientIntake from './components/ClientIntake';
import NervousnessDashboard from './components/NervousnessDashboard';
import ImmigrationAssistant from './components/ImmigrationAssistant';
import ClientList from './components/ClientList';
import Calendar from './components/Calendar';
import USCISForms from './components/USCISForms';
import Billing from './components/Billing';
import AdminPanel from './components/AdminPanel';

// Virtual Assistant Components
import VirtualAssistant from './components/VirtualAssistant';
import VoiceCommandButton from './components/VoiceCommandButton';
import WhatsAppButton from './components/WhatsAppButton';
import CalendarBooking from './components/CalendarBooking';

function Navigation() {
  const { isAuthenticated, user, logout } = useAuth();

  if (!isAuthenticated) return null;

  return (
    <nav className="bg-white shadow">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center py-3">
          <div className="flex space-x-1 overflow-x-auto">
            <Link to="/dashboard" className="px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-100 whitespace-nowrap">
              🎥 Practice
            </Link>
            <Link to="/voice" className="px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-100 whitespace-nowrap">
              🎤 Voice
            </Link>
            <Link to="/intake" className="px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-100 whitespace-nowrap">
              📝 Intake
            </Link>
            <Link to="/clients" className="px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-100 whitespace-nowrap">
              👥 Clients
            </Link>
            <Link to="/calendar" className="px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-100 whitespace-nowrap">
              📅 Calendar
            </Link>
            <Link to="/forms" className="px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-100 whitespace-nowrap">
              📋 Forms
            </Link>
            <Link to="/immigration" className="px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-100 whitespace-nowrap">
              📚 Help
            </Link>
            <Link to="/billing" className="px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-100 whitespace-nowrap">
              💰 Billing
            </Link>
            <Link to="/analytics" className="px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-100 whitespace-nowrap">
              📊 Analytics
            </Link>
            {user?.role === 'ADMIN' && (
              <Link to="/admin" className="px-3 py-2 rounded-md text-sm font-medium text-red-600 hover:bg-red-50 whitespace-nowrap">
                ⚙️ Admin
              </Link>
            )}
          </div>

          <div className="flex items-center space-x-4">
            <span className="text-sm text-gray-600 hidden md:block">
              {user?.firstName} {user?.lastName}
            </span>
            <button
              onClick={logout}
              className="px-3 py-2 rounded-md text-sm font-medium text-red-600 hover:bg-red-50"
            >
              🚪 Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}

function VirtualAssistantComponents() {
  const navigate = useNavigate();
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);

  const handleBookConsultation = () => {
    setIsBookingOpen(true);
  };

  const handleOpenChat = () => {
    setIsChatOpen(true);
  };

  const handleOpenWhatsApp = () => {
    // WhatsApp button handles itself
  };

  return (
    <>
      {/* Virtual Assistant Chat - Bottom Right */}
      <VirtualAssistant onBookConsultation={handleBookConsultation} />

      {/* Voice Command Button - Top Right */}
      <VoiceCommandButton
        onOpenChat={handleOpenChat}
        onOpenBooking={() => setIsBookingOpen(true)}
        onOpenWhatsApp={handleOpenWhatsApp}
      />

      {/* WhatsApp Button - Bottom Left */}
      <WhatsAppButton />

      {/* Calendar Booking Modal */}
      <CalendarBooking
        isOpen={isBookingOpen}
        onClose={() => setIsBookingOpen(false)}
      />
    </>
  );
}

function App() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="bg-blue-600 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link to={isAuthenticated ? "/dashboard" : "/"} className="text-2xl font-bold flex items-center gap-2">
                <span>🛂</span>
                <span>VisaPrep.ai</span>
              </Link>
              {isAuthenticated && (
                <span className="text-blue-100 text-sm hidden sm:inline">
                  AI-Powered Immigration Interview Prep
                </span>
              )}
            </div>
            {!isAuthenticated && (
              <div className="flex space-x-4">
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-md text-sm font-medium bg-white text-blue-600 hover:bg-gray-100"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 rounded-md text-sm font-medium border border-white text-white hover:bg-blue-700"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      <Navigation />

      {/* Main Content */}
      <main className="flex-grow w-full">
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={
            isAuthenticated ? <Navigate to="/dashboard" /> : <LandingPage />
          } />
          <Route path="/login" element={
            isAuthenticated ? <Navigate to="/dashboard" /> : <Login />
          } />
          <Route path="/register" element={
            isAuthenticated ? <Navigate to="/dashboard" /> : <Register />
          } />
          <Route path="/forgot-password" element={
            isAuthenticated ? <Navigate to="/dashboard" /> : <ForgotPassword />
          } />

          {/* Protected Routes */}
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <VideoRecorder />
            </ProtectedRoute>
          } />
          
          <Route path="/voice" element={
            <ProtectedRoute>
              <VoiceInterface />
            </ProtectedRoute>
          } />
          
          <Route path="/intake" element={
            <ProtectedRoute>
              <ClientIntake />
            </ProtectedRoute>
          } />
          
          <Route path="/clients" element={
            <ProtectedRoute>
              <ClientList />
            </ProtectedRoute>
          } />
          
          <Route path="/calendar" element={
            <ProtectedRoute>
              <Calendar />
            </ProtectedRoute>
          } />
          
          <Route path="/forms" element={
            <ProtectedRoute>
              <USCISForms />
            </ProtectedRoute>
          } />
          
          <Route path="/immigration" element={
            <ProtectedRoute>
              <ImmigrationAssistant />
            </ProtectedRoute>
          } />
          
          <Route path="/billing" element={
            <ProtectedRoute>
              <Billing />
            </ProtectedRoute>
          } />
          
          <Route path="/analytics" element={
            <ProtectedRoute>
              <NervousnessDashboard />
            </ProtectedRoute>
          } />
          
          <Route path="/admin" element={
            <ProtectedRoute>
              <AdminPanel />
            </ProtectedRoute>
          } />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>

      {/* Footer */}
      <footer className="bg-gray-800 text-gray-300">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <p className="text-sm">
              © {new Date().getFullYear()} VisaPrep.ai - AI-Powered Immigration Interview Preparation
            </p>
            <div className="flex space-x-4 mt-4 md:mt-0">
              <Link to="/privacy" className="text-sm hover:text-white">Privacy</Link>
              <Link to="/terms" className="text-sm hover:text-white">Terms</Link>
              <Link to="/support" className="text-sm hover:text-white">Support</Link>
            </div>
          </div>
        </div>
      </footer>

      {/* Virtual Assistant Components - Only show when authenticated */}
      {isAuthenticated && <VirtualAssistantComponents />}
    </div>
  );
}

export default App;
