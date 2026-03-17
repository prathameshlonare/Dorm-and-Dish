// src/components/layout/ProtectedRoute.js
import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Spinner from '../common/Spinner';

const ProtectedRoute = ({ children, roles, mandatoryCheck }) => {
    const { user, loading } = useAuth();
    const location = useLocation();

    if (loading) {
        return <Spinner />;
    }

    if (!user) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    // Check mandatory profile completion if required
    if (mandatoryCheck) {
        // 🔹 SIMPLIFIED: Trust the flag from AuthContext directly
        if (!user?.profileComplete) {
            return <Navigate to="/profile/edit" state={{ from: location }} replace />;
        }
    }

    // If roles are required, check if user has at least one of them.
    // Check both cognito:groups and custom:role attribute
    if (roles && roles.length > 0) {
        const userGroups = user?.groups || [];
        // Default to 'student' if no role is set (similar to Layout.js)
        const userRole = user?.role || user?.attributes?.['custom:role'] || 'student';
        
        const userHasRequiredRole = roles.some(role => 
            userGroups.includes(role) || userRole.toLowerCase() === role.toLowerCase()
        );

        if (!userHasRequiredRole) {
            // Redirect to a 'Not Found' or 'Unauthorized' page
            return <Navigate to="/404" replace />;
        }
    }

    return children;
};

export default ProtectedRoute;