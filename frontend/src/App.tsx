import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Home from './pages/Home';
import BookingPage from './pages/BookingPage';
import NotFound from './pages/NotFound';
import { AuthProvider } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import { ProtectedRoute } from './routes/ProtectedRoute';
import DashboardLayout from './components/DashboardLayout';
import AvailabilityPage from './pages/AvailabilityPage';
import BookingLinkPage from './pages/BookingLinkPage';
import SavedSlotsPage from './pages/SavedSlotsPage';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Toaster position="top-right" />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<DashboardLayout />}>
              <Route index element={<Navigate to="/dashboard/availability" replace />} />
              <Route path="availability" element={<AvailabilityPage />} />
              <Route path="booking-link" element={<BookingLinkPage />} />
              <Route path="saved-slots" element={<SavedSlotsPage />} />
            </Route>
          </Route>
          <Route path="/book/:slug" element={<BookingPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
