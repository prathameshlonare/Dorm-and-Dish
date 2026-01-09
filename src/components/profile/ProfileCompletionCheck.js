import React, { useState, useEffect } from "react";
import ProfileCompletionNotification from "./ProfileCompletionNotification";
import { useAuth } from "../../context/AuthContext";
import { getProfile } from "../../api/listingService"; // For real status

const ProfileCompletionCheck = ({ children }) => {
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);
    const [profileComplete, setProfileComplete] = useState(false);

    useEffect(() => {
        const checkProfileStatus = async () => {
            // Step 1: User exists ka?
            if (!user) {
                setProfileComplete(false);
                setLoading(false);
                return;
            }

// Step 2: Admin/Moderator? Skip check
            const userRole = user?.role || "student";
            if (userRole === "admin") {
                setProfileComplete(true);
                setLoading(false);
                return;
            }

// 🔹 STEP 3: REAL PROFILE CHECK
            try {
                // First, check the profile completion from auth context
                const authProfileComplete = user?.profileComplete;
                
                if (authProfileComplete !== undefined) {
                    // Use the value from auth context if available
                    setProfileComplete(authProfileComplete);
                } else {
                    // Fallback: Make API call to check profile status
                    const profileData = await getProfile();
                    setProfileComplete(profileData.profileComplete || false);
                }
                
            } catch (error) {
                console.error("Profile check failed:", error);
                // If API fails, check user attributes as fallback
                const attributes = user?.attributes;
                if (user?.role === "student") {
                    setProfileComplete(!!(
                        attributes?.given_name && 
                        attributes?.family_name && 
                        attributes?.email && 
                        attributes?.phone
                    ));
                } else if (user?.role === "owner") {
                    setProfileComplete(!!(
                        attributes?.given_name && 
                        attributes?.family_name && 
                        attributes?.email && 
                        attributes?.phone && 
                        attributes?.['custom:business_name']
                    ));
                } else {
                    // Fallback to false if we can't determine status
                    setProfileComplete(false);
                }
            }

            setLoading(false);
        };

        checkProfileStatus();
    }, [user]);

// 🔹 DEBUG: Log status to console
    useEffect(() => {
        if (!loading) {
            console.log("Profile Check Result:", {
                user: !!user,
                profileComplete,
                role: user?.role
            });
        }
    }, [loading, profileComplete, user]);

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

    if (!profileComplete) {
        return <ProfileCompletionNotification />;
    }

    return children;
};

export default ProfileCompletionCheck;