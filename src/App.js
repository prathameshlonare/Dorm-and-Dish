import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import ProtectedRoute from './components/layout/ProtectedRoute'; 
import SignUpPage from './pages/SignUpPage';
import AdminPage from './pages/AdminPage';
import DetailsPage from './pages/DetailsPage';
import ForgotPasswordPage from './pages/ForgotPassword';

// <<< ADDED: New Page Components >>>
import RoomsPage from './pages/RoomsPage';
import MessPage from './pages/MessPage';
import Layout from './components/common/Layout'; 
// ----------------------------------

import './App.css';
import { Toaster } from 'react-hot-toast';

function App() {
  return (
    <AuthProvider>
      <Toaster />
      <Router>
        <main>
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignUpPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />

            {/* Main Pages wrapped in ProtectedRoute and Layout */}
            <Route path="/" element={<ProtectedRoute><Layout><RoomsPage /></Layout></ProtectedRoute>} />
            <Route path="/mess" element={<ProtectedRoute><Layout><MessPage /></Layout></ProtectedRoute>} /> 
            
            {/* Other Protected Routes wrapped in Layout */}
            <Route path="/dashboard" element={<ProtectedRoute><Layout><DashboardPage /></Layout></ProtectedRoute>} />
            <Route path="/admin" element={<ProtectedRoute roles={['admin']}><Layout><AdminPage /></Layout></ProtectedRoute>} />
            
            {/* Details Pages wrapped in Layout */}
            {/* NOTE: Details pages la Layout madhe wrap karnya sathi tyanche props adjust karave lagtil */}
            <Route path="/room/:itemId" element={<ProtectedRoute><Layout><DetailsPage itemType="room" /></Layout></ProtectedRoute>} />
            <Route path="/mess/:itemId" element={<ProtectedRoute><Layout><DetailsPage itemType="mess" /></Layout></ProtectedRoute>} />
          </Routes>
        </main>
      </Router>
    </AuthProvider>
  );
}

export default App;