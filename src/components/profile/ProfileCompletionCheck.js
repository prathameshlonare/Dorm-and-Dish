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
            const userRole = user["custom:role"] || "student";
            if (userRole === "admin") {
                setProfileComplete(true);
                setLoading(false);
                return;
            }

            // 🔹 STEP 3: REAL PROFILE CHECK (Uncomment when backend ready)
            // try {
            //     const response = await fetch("/api/profiles/me", {
            //         headers: { Authorization: user.idToken }
            //     });

            //     if (!response.ok) {
            //         throw new Error(`HTTP ${response.status}`);
            //     }

            //     const text = await response.text(); // Get raw text first

            //     // Try to parse as JSON
            //     let data;
            //     try {
            //         data = JSON.parse(text);
            //     } catch (e) {
            //         throw new Error("Response is not valid JSON: " + text.substring(0, 50));
            //     }

            //     setProfileComplete(data.profileType === "completed");

            // } catch (error) {
            //     console.error("Profile check failed:", error);
            //     setProfileComplete(true); // Fallback to allow access
            // }

            // ✅ USE MOCK FOR TESTING
            const mockProfileComplete = true; // 👈 Change to false to test notification
            setProfileComplete(mockProfileComplete);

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
                role: user?.["custom:role"]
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