// src/context/AuthContext.js
import React, { createContext, useState, useEffect, useContext } from 'react';
import { getCurrentUser, fetchUserAttributes } from '@aws-amplify/auth';
import { Hub, fetchAuthSession } from '@aws-amplify/core';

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

    // 🔹 NEW: Helper to refresh user profile status without triggering loop
    const refreshUserStatus = () => {
        // We simply force a check by clearing user momentarily and re-checking
        // But to be safe, we just rely on the event listener.
        // If we want to force update, we can call checkUser directly, 
        // but we must be careful not to cause loops.
        checkUser(); 
    }

    const checkUser = async () => {
        try {
            const { username, userId, signInDetails } = await getCurrentUser();
            const userSession = await fetchAuthSession();
            const groups = userSession.tokens?.accessToken?.payload['cognito:groups'] || [];
            const attributes = await fetchUserAttributes();

            const userRole = attributes?.['custom:role'] || 'student';
            const fullName = attributes?.given_name && attributes?.family_name
                ? `${attributes.given_name} ${attributes.family_name}`
                : (attributes?.given_name || attributes?.family_name || username);

// 🔹 FIXED: Check session storage for profile completion status
            // This allows proper state management without causing loops
            const isComplete = sessionStorage.getItem('profileCompleted') === 'true';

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
                profileComplete: isComplete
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
            // On Sign Out, clear any session flags
            if (event === 'signedOut') {
                sessionStorage.removeItem('profileCompleted');
                checkUser(); // Re-check user state
            } else if (event === 'signedIn') {
                checkUser(); // Re-check user state
            }
        });

        return unsubscribe;
    }, []);

// 🔹 NEW: Function to update profile completion status
    const updateProfileStatus = (isComplete) => {
        setUser(prev => ({ ...prev, profileComplete: isComplete }));
        if (isComplete) {
            sessionStorage.setItem('profileCompleted', 'true');
        } else {
            sessionStorage.removeItem('profileCompleted');
        }
    };

    return (
        <AuthContext.Provider value={{ user, setUser, loading, updateProfileStatus }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};