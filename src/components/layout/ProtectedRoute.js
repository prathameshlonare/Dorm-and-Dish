import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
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
        // Check if user has completed their profile
        const isProfileComplete = user?.profileComplete || user?.isProfileComplete || user?.profile_complete ||
            (user?.attributes && user?.attributes['custom:profile_complete'] === 'true');

        if (!isProfileComplete) {
            return <Navigate to="/profile/edit" state={{ from: location }} replace />;
        }
    }

    // If roles are required, check if the user has at least one of them.
    const userHasRequiredRole = roles && user?.groups ?
        user.groups.some(role => roles.includes(role)) : true;

    if (!userHasRequiredRole) {
        // Redirect to a 'Not Found' or 'Unauthorized' page
        return <Navigate to="/404" replace />;
    }

    return children;
};

export default ProtectedRoute;