// src/components/profile/ProfileCompletionNotification.js
import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from "../../context/AuthContext"; // 🔹 IMPORT ADDED
import { Button } from '../ui/button';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { AlertCircle, X } from 'lucide-react';

const ProfileCompletionNotification = ({ user: userProp }) => {
    const navigate = useNavigate();
    const location = useLocation();
    const [isVisible, setIsVisible] = useState(true);

    // 🔹 FIX: Use Auth Context directly since parent wasn't passing 'user' prop
    const { user } = useAuth();

    // Check if user dismissed it in this session
    useEffect(() => {
        const dismissed = sessionStorage.getItem('profileNotificationDismissed');
        if (dismissed === 'true') {
            setIsVisible(false);
        }
    }, []);

    // 🔹 FIX: Don’t show if we are already on the Edit page (avoids loop)
    if (location.pathname === '/profile/edit') {
        return null;
    }

    // Don’t show if user is admin or profile is already marked complete
    if (!user || user.role === 'admin' || user.profileComplete) {
        return null;
    }

    const handleDismiss = () => {
        setIsVisible(false);
        sessionStorage.setItem('profileNotificationDismissed', 'true'); // session-only
    };

    const handleComplete = () => {
        navigate('/profile/edit');
    };

    if (!isVisible) return null;

    return (
        <div className="fixed top-4 right-4 z-50 max-w-md">
            <Alert className="bg-white border-l-4 border-yellow-500 shadow-lg relative">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Complete Your Profile</AlertTitle>
                <AlertDescription>
                    Help us personalize your experience. Complete your profile to find the best matches for you.
                </AlertDescription>
                <div className="mt-4 flex items-center gap-2">
                    <Button 
                        variant="outline" 
                        size="sm"
                        onClick={handleComplete}
                        className="text-yellow-700 hover:bg-yellow-50"
                    >
                        Complete Profile →
                    </Button>
                    <Button 
                        variant="ghost" 
                        size="icon"
                        onClick={handleDismiss}
                        className="text-gray-500 hover:text-gray-700"
                    >
                        <X className="h-4 w-4" />
                    </Button>
                </div>
            </Alert>
        </div>
    );
};

export default ProfileCompletionNotification;