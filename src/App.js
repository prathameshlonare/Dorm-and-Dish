import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Toaster } from 'react-hot-toast';
import './App.css';

// Layout and Protected Route
import Layout from './components/common/Layout'; // Tumcha navin Layout component
import ProtectedRoute from './components/layout/ProtectedRoute';

// Page Components
import LoginPage from './pages/LoginPage';
import SignUpPage from './pages/SignUpPage';
import ForgotPasswordPage from './pages/ForgotPassword';
import RoomsPage from './pages/RoomsPage';
import MessPage from './pages/MessPage';
import DashboardPage from './pages/DashboardPage';
import AdminPage from './pages/AdminPage';
import RoomDetailPage from './pages/RoomDetailPage';
import MessDetailPage from './pages/MessDetailPage';

function App() {
  return (
    <AuthProvider>
      <Toaster position="top-center" />
      <Router>
        {/* '<main>' tag ithe thevnyachi garaj nahi, to Layout madhe manage hoil */}
        <Routes>
          {/* === PUBLIC ROUTES (Layout chya baher) === */}
          {/* Ya pages var header/sidebar disnar nahi */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignUpPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />

          {/* === PROTECTED ROUTES (Layout chya aat) === */}
          {/* Ha parent Route sangto ki khaliil sarva routes na <Layout> madhe render kara */}
          <Route element={<Layout />}>
            
            {/* Pratyek route la apan tumchya ProtectedRoute ne wrap karu */}
            <Route path="/" element={<ProtectedRoute><RoomsPage /></ProtectedRoute>} />
            <Route path="/mess" element={<ProtectedRoute><MessPage /></ProtectedRoute>} />
            <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
            <Route path="/room/:itemId" element={<ProtectedRoute><RoomDetailPage /></ProtectedRoute>} />
            <Route path="/mess/:itemId" element={<ProtectedRoute><MessDetailPage /></ProtectedRoute>} />

            {/* Admin route la special role-based protection ahe */}
            <Route 
              path="/admin" 
              element={
                <ProtectedRoute roles={['admin']}>
                  <AdminPage />
                </ProtectedRoute>
              } 
            />
          </Route>
          
          {/* Tumhi ithe 404 Not Found page sathi pan ek route add karu shakta */}
          {/* <Route path="*" element={<NotFoundPage />} /> */}
          
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;