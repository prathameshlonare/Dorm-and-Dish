// src/components/profile/ProfileCompletionCheck.js
import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import ProfileCompletionNotification from "./ProfileCompletionNotification";
import { useAuth } from "../../context/AuthContext";
import { getProfile } from "../../api/listingService";

const ProfileCompletionCheck = ({ children }) => {
    const { user, updateProfileStatus } = useAuth();
    const location = useLocation();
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

            // Bypass check if on edit page
            if (location.pathname === '/profile/edit') {
                setLoading(false);
                return;
            }

            try {
                // Check localStorage and SessionStorage first for immediate response
                const localComplete = localStorage.getItem('profileCompleted') === 'true';
                const sessionComplete = sessionStorage.getItem('profileCompleted') === 'true';
                
                console.log("ProfileCompletionCheck - localStorage value:", localComplete);
                console.log("ProfileCompletionCheck - sessionStorage value:", sessionComplete);
                
                if (localComplete || sessionComplete) {
                    console.log("ProfileCompletionCheck - storage says complete");
                    setProfileComplete(true);
                    setLoading(false);
                    return;
                }

                // Check Auth Context second
                console.log("ProfileCompletionCheck - user.profileComplete:", user.profileComplete);
                if (user.profileComplete === true) {
                    console.log("ProfileCompletionCheck - AuthContext says complete");
                    setProfileComplete(true);
                    setLoading(false);
                    return;
                }

                // Verify with API - always check to ensure DynamoDB state is correct
                console.log("ProfileCompletionCheck - checking API...");
                const profileData = await getProfile();
                console.log("ProfileCompletionCheck - API response:", profileData);
                console.log("ProfileCompletionCheck - profileType:", profileData?.profileType);
                
                if (profileData?.profileType === 'completed') {
                    console.log("ProfileCompletionCheck - API says completed, syncing...");
                    setProfileComplete(true);
                    // Sync both storages AND AuthContext
                    localStorage.setItem('profileCompleted', 'true');
                    sessionStorage.setItem('profileCompleted', 'true');
                    updateProfileStatus(true);
                    setLoading(false);
                    return;
                } else if (profileData?.profileExists === false) {
                    console.log("ProfileCompletionCheck - no profile exists");
                    setProfileComplete(false);
                    updateProfileStatus(false);
                } else {
                    console.log("ProfileCompletionCheck - profile exists but not completed");
                    setProfileComplete(false);
                    updateProfileStatus(false);
                }
                
            } catch (error) {
                console.error("Profile check failed:", error);
                // If API fails, check both storages as fallback before assuming incomplete
                const localComplete = localStorage.getItem('profileCompleted') === 'true';
                const sessionComplete = sessionStorage.getItem('profileCompleted') === 'true';
                if (localComplete || sessionComplete) {
                    console.log("ProfileCompletionCheck - API failed but storage has true");
                    setProfileComplete(true);
                } else {
                    setProfileComplete(false);
                }
            }

            setLoading(false);
        };

        checkProfileStatus();
    }, [user, location, updateProfileStatus]);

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

    // Only block if NOT on Edit page AND Not Complete
    if (location.pathname !== '/profile/edit' && !profileComplete) {
        return <ProfileCompletionNotification />;
    }

    return children;
};

export default ProfileCompletionCheck;
