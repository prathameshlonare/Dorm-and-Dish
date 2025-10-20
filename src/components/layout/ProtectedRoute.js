import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import Spinner from '../common/Spinner'; // Apan ha component banavu

const ProtectedRoute = ({ children, roles }) => {
    const { user, loading } = useAuth();
    const location = useLocation();

    if (loading) {
        return <Spinner />;
    }

    if (!user) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    // If roles are required, check if the user has at least one of them.
    const userHasRequiredRole = roles ? user.groups.some(role => roles.includes(role)) : true;

    if (!userHasRequiredRole) {
        // Redirect to a 'Not Found' or 'Unauthorized' page
        return <Navigate to="/404" replace />;
    }

    return children;
};

export default ProtectedRoute;