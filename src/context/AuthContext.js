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
            // Run all 3 independent calls in parallel instead of sequentially
            const [{ username, userId, signInDetails }, userSession, attributes] = await Promise.all([
                getCurrentUser(),
                fetchAuthSession(),
                fetchUserAttributes(),
            ]);

            const groups = userSession.tokens?.accessToken?.payload['cognito:groups'] || [];
            const userRole = attributes?.['custom:role'] || 'student';
            const fullName = attributes?.given_name && attributes?.family_name
                ? `${attributes.given_name} ${attributes.family_name}`
                : (attributes?.given_name || attributes?.family_name || (userRole === 'admin' ? attributes?.email : username));

            // API-only profile completion check — no localStorage
            let isProfileComplete = false;
            if (userRole === 'admin') {
                isProfileComplete = true; // Admins don't need profile completion
            } else {
                try {
                    const profileData = await getProfile();
                    isProfileComplete = profileData?.profileType === 'completed';
                } catch (error) {
                    // Profile doesn't exist or API error — treat as incomplete
                    isProfileComplete = false;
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
                profileComplete: isProfileComplete
            });
        } catch (error) {
            console.error("Error in checkUser:", error);
            setUser(null);
        }
        setLoading(false);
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
            setUser(prev => {
                if (!prev) return prev;
                return { ...prev, profileComplete: isComplete };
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
