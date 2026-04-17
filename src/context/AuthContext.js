// src/context/AuthContext.js
import React, { createContext, useState, useEffect, useContext, useCallback } from 'react';
import { getCurrentUser, fetchUserAttributes } from '@aws-amplify/auth';
import { Hub, fetchAuthSession } from '@aws-amplify/core';
import { getProfile } from '../api/listingService';

export const AuthContext = createContext();

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const checkUser = async () => {
        try {
            // First, check if we have an authenticated session
            const userSession = await fetchAuthSession();
            const isAuthenticated = userSession?.tokens?.idToken &&
                userSession?.tokens?.idToken?.toString()?.startsWith('eyJ');

            if (!isAuthenticated) {
                setUser(null);
                setLoading(false);
                return;
            }

            // Only fetch user attributes if session is valid
            const [{ username, userId, signInDetails }, attributes] = await Promise.all([
                getCurrentUser(),
                fetchUserAttributes(),
            ]);

            const groups = userSession.tokens?.accessToken?.payload['cognito:groups'] || [];
            const userRole = attributes?.['custom:role'] || 'student';
            const fullName = attributes?.given_name && attributes?.family_name
                ? `${attributes.given_name} ${attributes.family_name}`
                : (attributes?.given_name || attributes?.family_name || (userRole === 'admin' ? attributes?.email : username));

            // API-only profile completion check — no localStorage
            let isProfileComplete = false;
            let isProfileVerified = false;
            let verificationStatus = null;
            let verificationNotes = null;
            let serviceType = null;
            if (userRole === 'admin') {
                isProfileComplete = true;
                isProfileVerified = true;
                verificationStatus = 'approved';
            } else {
                try {
                    const profileData = await getProfile();
                    isProfileComplete = profileData?.profileType === 'completed';
                    verificationStatus = profileData?.verificationStatus || null;
                    isProfileVerified = verificationStatus === 'approved';
                    verificationNotes = profileData?.verificationNotes || null;
                    serviceType = profileData?.serviceType || null;
                } catch (error) {
                    // Profile fetch failed - user might not be confirmed or have access yet
                    isProfileComplete = false;
                    isProfileVerified = false;
                }
            }

            setUser({
                username,
                userId,
                signInDetails,
                groups,
                attributes,
                given_name: attributes?.given_name,
                family_name: attributes?.family_name,
                name: fullName,
                email: attributes?.email,
                role: userRole,
                profileComplete: isProfileComplete,
                profileVerified: isProfileVerified,
                verificationStatus: verificationStatus,
                verificationNotes: verificationNotes,
                serviceType: serviceType
            });
        } catch (error) {
            // Any error means user is not properly authenticated
            console.error("Error in checkUser:", error);
            setUser(null);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        checkUser();

        const unsubscribe = Hub.listen('auth', ({ payload: { event } }) => {
            if (event === 'signedOut') {
                setUser(null);
            } else if (event === 'signedIn') {
                checkUser();
            }
        });

        return unsubscribe;
    }, []);

    // Force re-check profile completion (called after profile form submission)
    const refreshProfileStatus = useCallback(async () => {
        try {
            const profileData = await getProfile();
            const isComplete = profileData?.profileType === 'completed';
            const vStatus = profileData?.verificationStatus || null;
            const isVerified = vStatus === 'approved';
            const vNotes = profileData?.verificationNotes || null;
            const newServiceType = profileData?.serviceType || null;
            setUser(prev => {
                if (!prev) return prev;
                return { ...prev, profileComplete: isComplete, profileVerified: isVerified, verificationStatus: vStatus, verificationNotes: vNotes, serviceType: newServiceType };
            });
            return isComplete;
        } catch (error) {
            return false;
        }
    }, []);

    return (
        <AuthContext.Provider value={{ user, setUser, loading, refreshProfileStatus }}>
            {children}
        </AuthContext.Provider>
    );
};
