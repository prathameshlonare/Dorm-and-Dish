// src/components/profile/ProfileCompletionCheck.js
import React from "react";
import { useLocation } from "react-router-dom";
import ProfileCompletionNotification from "./ProfileCompletionNotification";
import { useAuth } from "../../context/AuthContext";

const ProfileCompletionCheck = ({ children }) => {
    const { user } = useAuth();
    const location = useLocation();

    // Admins don't need profile completion
    const isAdmin = user?.role === "admin" || user?.groups?.includes("admin");

    // Bypass check if on edit page or if user is admin
    if (location.pathname === '/profile/edit' || isAdmin) {
        return children;
    }

    // Trust user.profileComplete from AuthContext (API-verified on login)
    if (!user?.profileComplete) {
        return <ProfileCompletionNotification />;
    }

    return children;
};

export default ProfileCompletionCheck;
