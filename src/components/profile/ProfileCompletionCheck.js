// src/components/profile/ProfileCompletionCheck.js
import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom"; // 🔹 IMPORT ADDED
import ProfileCompletionNotification from "./ProfileCompletionNotification";
import { useAuth } from "../../context/AuthContext";
import { getProfile } from "../../api/listingService";

const ProfileCompletionCheck = ({ children }) => {
    const { user } = useAuth();
    const location = useLocation(); // 🔹 Get current URL
    const [loading, setLoading] = useState(true);
    const [profileComplete, setProfileComplete] = useState(false);

    useEffect(() => {
        const checkProfileStatus = async () => {
            // 1. Check if user exists
            if (!user) {
                setProfileComplete(false);
                setLoading(false);
                return;
            }

            const userRole = user?.role || "student";
            if (userRole === "admin") {
                setProfileComplete(true);
                setLoading(false);
                return;
            }

            // 🔹 CRITICAL FIX: BYPASS CHECK IF ON EDIT PAGE
            // If user is explicitly on /profile/edit, let them access the form
            // regardless of current status.
            if (location.pathname === '/profile/edit') {
                setProfileComplete(false); // Assume incomplete to show form fields
                setLoading(false);
                return;
            }

// Otherwise, perform the check (for /dashboard, /view, etc)
            try {
                // ✅ FIXED: Check SessionStorage first for immediate response
                const sessionComplete = sessionStorage.getItem('profileCompleted') === 'true';
                if (sessionComplete) {
                    setProfileComplete(true);
                    setLoading(false);
                    return;
                }

                // Check Auth Context second
                if (user.profileComplete === true) {
                    setProfileComplete(true);
                    setLoading(false);
                    return;
                }

                // Verify with API
                const profileData = await getProfile();
                
                if (profileData?.profileType === 'completed') {
                    setProfileComplete(true);
                    // Sync SessionStorage
                    sessionStorage.setItem('profileCompleted', 'true');
                } else {
                    setProfileComplete(false);
                }
                
            } catch (error) {
                console.error("Profile check failed:", error);
                // 🔹 FIX: Handle 404 (No Profile) gracefully
                // If API fails (likely 404), just assume incomplete
                // But don't crash, and ensure loading is false
                setProfileComplete(false);
            }

            setLoading(false);
        };

        checkProfileStatus();
    }, [user, location]); // 🔹 Add location to dependencies

    // Loading state
    if (loading) {
        return (
            <div className="flex justify-center items-center min-h-screen">
                <div className="text-gray-600 text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto mb-2"></div>
                    Checking your profile status...
                </div>
            </div>
        );
    }

    // 🔹 FIX: Only block/render Notification if NOT on Edit page AND Not Complete
    // If on Edit page, just render children (the Form)
    if (location.pathname !== '/profile/edit' && !profileComplete) {
        return <ProfileCompletionNotification />;
    }

    return children;
};

export default ProfileCompletionCheck;