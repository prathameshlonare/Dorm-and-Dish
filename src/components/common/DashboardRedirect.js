import React from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const DashboardRedirect = () => {
    const { user } = useAuth();

    // Determine redirect based on user role
    if (user?.role === 'admin') {
        return <Navigate to="/admin/dashboard" replace />;
    } else if (user?.role === 'owner') {
        return <Navigate to="/owner/rooms" replace />;
    } else if (user?.role === 'student') {
        return <Navigate to="/student/bookings" replace />;
    } else {
        // Fallback to homepage if role is not determined
        return <Navigate to="/homepage" replace />;
    }
};

export default DashboardRedirect;