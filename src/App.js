import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Toaster } from 'react-hot-toast';
import './index.css';

// Layout and Protected Route
import Layout from './components/common/Layout';
import ProtectedRoute from './components/layout/ProtectedRoute';
import ErrorBoundary from './components/common/ErrorBoundary';
import Spinner from './components/common/Spinner';

// Lazy Load Page Components
const LoginPage = lazy(() => import('./pages/LoginPage'));
const SignUpPage = lazy(() => import('./pages/SignUpPage'));
const ForgotPasswordPage = lazy(() => import('./pages/ForgotPassword'));
const HomePage = lazy(() => import('./pages/HomePage'));
const RoomsPage = lazy(() => import('./pages/RoomsPage'));
const MessPage = lazy(() => import('./pages/MessPage'));
const RoomDetailPage = lazy(() => import('./pages/RoomDetailPage'));
const MessDetailPage = lazy(() => import('./pages/MessDetailPage'));

// Lazy Load Admin Components (New)
const AdminDashboard = lazy(() => import('./components/admin/AdminDashboard'));
const ApproveListings = lazy(() => import('./components/admin/ApproveListings'));
const UserManagement = lazy(() => import('./components/admin/UserManagement'));
const BookingsManagement = lazy(() => import('./components/admin/BookingsManagement'));

// Lazy Load Components used as Pages
const CreateRoomForm = lazy(() => import('./components/listings/CreateRoomForm'));
const CreateMessForm = lazy(() => import('./components/listings/CreateMessForm'));
const OwnerBookings = lazy(() => import('./components/listings/OwnerBookings'));
const StudentBookings = lazy(() => import('./components/listings/StudentBookings'));

function App() {
  return (
    <AuthProvider>
      <Toaster position="bottom-right" />
      <ErrorBoundary>
        <Suspense fallback={<div className="flex justify-center items-center h-screen"><Spinner /></div>}>
          <Routes>
            {/* === PUBLIC ROUTES === */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignUpPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />

            {/* === PUBLIC ROUTES WITH LAYOUT === */}
            <Route element={<Layout />}>
              {/* Public pages accessible to everyone */}
              <Route path="/homepage" element={<HomePage />} />
              <Route path="/rooms" element={<RoomsPage />} />
              <Route path="/mess" element={<MessPage />} />
              <Route path="/room/:itemId" element={<RoomDetailPage />} />
              <Route path="/mess/:itemId" element={<MessDetailPage />} />

              {/* === PROTECTED ROUTES === */}
              {/* Owner-specific routes */}
              <Route path="/dashboard/bookings" element={<ProtectedRoute roles={['owner']}><OwnerBookings /></ProtectedRoute>} />
              <Route path="/dashboard/create-room" element={<ProtectedRoute roles={['owner']}><CreateRoomForm /></ProtectedRoute>} />
              <Route path="/dashboard/create-mess" element={<ProtectedRoute roles={['owner']}><CreateMessForm /></ProtectedRoute>} />

              {/* Student-specific routes */}
              <Route path="/student/bookings" element={<ProtectedRoute roles={['student']}><StudentBookings /></ProtectedRoute>} />

              {/* Admin-specific routes */}
              <Route path="/admin/dashboard" element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>} />
              <Route path="/admin/listings" element={<ProtectedRoute roles={['admin']}><ApproveListings /></ProtectedRoute>} />
              <Route path="/admin/users" element={<ProtectedRoute roles={['admin']}><UserManagement /></ProtectedRoute>} />
              <Route path="/admin/bookings" element={<ProtectedRoute roles={['admin']}><BookingsManagement /></ProtectedRoute>} />
            </Route>

            {/* Redirect unknown routes to homepage */}
            <Route path="*" element={<Navigate to="/homepage" replace />} />
            <Route path="/" element={<Navigate to="/homepage" replace />} />
          </Routes>
        </Suspense>
      </ErrorBoundary>
    </AuthProvider>
  );
}

export default App;