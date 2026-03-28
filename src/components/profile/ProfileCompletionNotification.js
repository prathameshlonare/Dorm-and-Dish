// src/components/profile/ProfileCompletionNotification.js
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from "../../context/AuthContext";
import { Button } from '../ui/button';
import { AlertCircle } from 'lucide-react';

const ProfileCompletionNotification = () => {
    const navigate = useNavigate();
    const { user } = useAuth();

    const userRole = user?.role || 'student';

    const roleMessage = userRole === 'owner'
        ? 'Complete your owner profile to start listing rooms and mess services on the platform.'
        : 'Complete your student profile to start booking rooms and mess services.';

    const handleComplete = () => {
        navigate('/profile/edit');
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-muted p-4">
            <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8 text-center">
                <div className="w-16 h-16 rounded-full bg-yellow-100 flex items-center justify-center mx-auto mb-4">
                    <AlertCircle className="h-8 w-8 text-yellow-600" />
                </div>
                <h2 className="text-xl font-bold text-gray-900 mb-2">Profile Incomplete</h2>
                <p className="text-muted-foreground text-sm mb-6">
                    {roleMessage}
                </p>
                <Button onClick={handleComplete} className="w-full">
                    Complete Your Profile →
                </Button>
            </div>
        </div>
    );
};

export default ProfileCompletionNotification;
