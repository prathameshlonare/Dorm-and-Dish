import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import Spinner from '../common/Spinner'; // Apan ha component banavu

const ProtectedRoute = ({ children }) => {
    const { user, loading } = useAuth();
    const location = useLocation();

    if (loading) {
        // User state check hot asel tar loading dakhva
        return <Spinner />;
    }

    if (!user) {
        // User logged in nasel tar login page var pathva
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    // User logged in asel tar requested page dakhva
    return children;
};

export default ProtectedRoute;