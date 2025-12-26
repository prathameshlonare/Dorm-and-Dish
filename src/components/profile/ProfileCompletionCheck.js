// src/components/profile/ProfileCompletionCheck.js
import React, { useEffect, useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { Button } from '../ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../ui/dialog';
import StudentProfileForm from './StudentProfileForm';
import OwnerProfileForm from './OwnerProfileForm';

const ProfileCompletionCheck = ({ children }) => {
    const { user, updateAuthState } = useAuth();
    const [showProfileModal, setShowProfileModal] = useState(false);
    const [profileStatus, setProfileStatus] = useState(null);
    const [loading, setLoading] = useState(true);

    // Check profile status when user logs in
    useEffect(() => {
        const checkProfileStatus = async () => {
            if (!user) {
                setLoading(false);
                return;
            }

            try {
                // Check if profile is complete
                const response = await fetch('/api/profile/status', {
                    headers: {
                        'Authorization': `Bearer ${user.token}`
                    }
                });
                
                if (response.ok) {
                    const data = await response.json();
                    setProfileStatus(data);
                    
                    // Show modal if profile is incomplete and user is not admin
                    if (!data.isComplete && user.role !== 'admin') {
                        setShowProfileModal(true);
                    }
                }
            } catch (error) {
                console.error('Error checking profile status:', error);
            } finally {
                setLoading(false);
            }
        };

        checkProfileStatus();
    }, [user]);

    // Handle profile completion
    const handleProfileComplete = async () => {
        try {
            const response = await fetch('/api/profile/complete', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${user.token}`
                }
            });
            
            if (response.ok) {
                // Update auth state to reflect profile completion
                updateAuthState({ profileComplete: true });
                setShowProfileModal(false);
            }
        } catch (error) {
            console.error('Error marking profile as complete:', error);
        }
    };

    if (loading || !profileStatus) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#5D8C68] mx-auto mb-4"></div>
                    <p className="text-gray-600">Checking your profile status...</p>
                </div>
            </div>
        );
    }

    return (
        <>
            {children}
            
            <Dialog open={showProfileModal} onOpenChange={setShowProfileModal}>
                <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle className="text-2xl font-bold text-[#5D8C68]">
                            Complete Your Profile
                        </DialogTitle>
                        <DialogDescription className="text-gray-600">
                            Help us personalize your experience. Let's start with the basics so we can find the best matches for you.
                        </DialogDescription>
                    </DialogHeader>
                    
                    <div className="mt-6">
                        {user?.role === 'student' && (
                            <StudentProfileForm 
                                onComplete={handleProfileComplete} 
                                user={user} 
                            />
                        )}
                        
                        {user?.role === 'owner' && (
                            <OwnerProfileForm 
                                onComplete={handleProfileComplete} 
                                user={user} 
                            />
                        )}
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
};

export default ProfileCompletionCheck;