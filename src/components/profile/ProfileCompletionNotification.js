// src/components/profile/ProfileCompletionNotification.js
import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from "../../context/AuthContext"; 
import { Button } from '../ui/button';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { AlertCircle, X } from 'lucide-react';

const ProfileCompletionNotification = ({ user: userProp }) => {
    const navigate = useNavigate();
    const location = useLocation();
    const [isVisible, setIsVisible] = useState(true);
    const { user: authUser } = useAuth();

    const user = userProp || authUser;

    useEffect(() => {
        const dismissed = sessionStorage.getItem('profileNotificationDismissed');
        if (dismissed === 'true') {
            setIsVisible(false);
        }
        
        // Logout logic fix
        if (!user) {
            sessionStorage.removeItem('profileNotificationDismissed');
        }
    }, [user]);

    if (location.pathname === '/profile/edit') {
        return null;
    }

    // 🔹 CRITICAL FIX:
    // Cognito se attributes "custom:is_profile_complete" ke naam se aate hain
    // Agar aap context mein data map kar rahe hain toh direct property use karein,
    // warna attributes se uthayein.
    
    // Check profile completion from multiple sources
    // Priority: 1) AuthContext profileComplete, 2) sessionStorage, 3) Cognito attribute
    let isComplete = false;
    let userRole = user?.role || (user?.attributes ? user.attributes['custom:role'] : '');

    if (user) {
        // First check: AuthContext profileComplete (synced with sessionStorage & API)
        if (user.profileComplete === true) {
            isComplete = true;
            console.log("Profile complete: AuthContext profileComplete = true");
        }
        // Second check: sessionStorage
        else if (sessionStorage.getItem('profileCompleted') === 'true') {
            isComplete = true;
            console.log("Profile complete: sessionStorage = true");
        }
        // Third check: Cognito attribute
        else if (user.is_profile_complete !== undefined) {
            isComplete = user.is_profile_complete === "true" || user.is_profile_complete === true;
            console.log("Profile complete: is_profile_complete =", user.is_profile_complete);
        }
        // Fourth check: Cognito attributes object
        else if (user.attributes && user.attributes['custom:is_profile_complete'] !== undefined) {
            isComplete = user.attributes['custom:is_profile_complete'] === "true";
            console.log("Profile complete: custom:is_profile_complete =", user.attributes['custom:is_profile_complete']);
        }
    } else {
        console.log("No user object in ProfileCompletionNotification");
    }

    // Don't show if admin or profile is complete
    if (!user || userRole === 'admin' || isComplete) {
        return null;
    }

    const handleDismiss = () => {
        setIsVisible(false);
        sessionStorage.setItem('profileNotificationDismissed', 'true');
    };

    const handleComplete = () => {
        navigate('/profile/edit');
    };

    if (!isVisible) return null;

    return (
        <div className="fixed top-4 right-4 z-50 max-w-md animate-in slide-in-from-right duration-300">
            <Alert className="bg-white border-l-4 border-yellow-500 shadow-lg relative">
                <AlertCircle className="h-4 w-4 text-yellow-600" />
                <AlertTitle className="text-yellow-800">Complete Your Profile</AlertTitle>
                <AlertDescription className="text-gray-600">
                    Help us personalize your experience. Complete your profile to find the best matches for you.
                </AlertDescription>
                <div className="mt-4 flex items-center justify-between gap-2">
                    <Button 
                        variant="outline" 
                        size="sm"
                        onClick={handleComplete}
                        className="text-yellow-700 border-yellow-200 hover:bg-yellow-50"
                    >
                        Complete Profile →
                    </Button>
                    <Button 
                        variant="ghost" 
                        size="icon"
                        onClick={handleDismiss}
                        className="h-8 w-8 text-gray-400 hover:text-gray-600"
                    >
                        <X className="h-4 w-4" />
                    </Button>
                </div>
            </Alert>
        </div>
    );
};

export default ProfileCompletionNotification;