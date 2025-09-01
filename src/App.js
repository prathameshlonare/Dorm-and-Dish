import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage'; // Import kara
import DashboardPage from './pages/DashboardPage';
import Navbar from './components/common/Navbar';
import ProtectedRoute from './components/layout/ProtectedRoute'; // Import kara
import './App.css';
import SignUpPage from './pages/SignUpPage';
import AdminPage from './pages/AdminPage';
import DetailsPage from './pages/DetailsPage';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Navbar />
        <main> {/* class="container" kadhun taka jene karun login page full screen gheil */}
          <Routes>
            {/* Public Route */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignUpPage />} />
            {/* Protected Routes */}
            <Route path="/" element={<ProtectedRoute><HomePage /></ProtectedRoute>} />
            <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
            <Route path="/admin" element={<ProtectedRoute><AdminPage /></ProtectedRoute>} />
            <Route path="/room/:itemId" element={<ProtectedRoute><DetailsPage itemType="room" /></ProtectedRoute>} />
            <Route path="/mess/:itemId" element={<ProtectedRoute><DetailsPage itemType="mess" /></ProtectedRoute>} />
          </Routes>
        </main>
      </Router>
    </AuthProvider>
  );
}

export default App;