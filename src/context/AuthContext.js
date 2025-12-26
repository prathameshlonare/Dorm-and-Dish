import React, { createContext, useState, useEffect, useContext } from 'react';
// Correct imports for Amplify v6
import { getCurrentUser, fetchAuthSession, fetchUserAttributes } from 'aws-amplify/auth';
import { Hub } from 'aws-amplify/utils';

// Context banva
export const AuthContext = createContext();

// Custom hook for using auth context
export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

// Provider component banva
export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Function to check current authenticated user
    const checkUser = async () => {
        try {
            const { username, userId, signInDetails } = await getCurrentUser();
            const userSession = await fetchAuthSession();
            const groups = userSession.tokens?.accessToken?.payload['cognito:groups'] || [];
            
            // ===== ADD THIS: FETCH USER ATTRIBUTES =====
            const attributes = await fetchUserAttributes();
            // ===========================================
            
            // ===== BUILD USER OBJECT WITH ATTRIBUTES =====
            const userRole = attributes['custom:role'] || 'student';
            const fullName = attributes.given_name && attributes.family_name 
                ? `${attributes.given_name} ${attributes.family_name}`
                : (attributes.given_name || attributes.family_name || username);
                
            // ===== CHECK PROFILE COMPLETION =====
            let profileComplete = false;
            if (userRole === 'student') {
                // For students, check if basic info is complete
                profileComplete = !!(attributes.given_name && attributes.family_name && attributes.email && attributes.phone);
            } else if (userRole === 'owner') {
                // For owners, check if business info is complete
                profileComplete = !!(attributes.given_name && attributes.family_name && attributes.email && attributes.phone && attributes['custom:business_name']);
            }
            // Admins don't need profile completion
            
            setUser({
                username,
                userId,
                signInDetails,
                groups,
                // ===== ADD USER ATTRIBUTES TO CONTEXT =====
                attributes,
                given_name: attributes.given_name,
                family_name: attributes.family_name,
                name: fullName,
                email: attributes.email,
                role: userRole,
                profileComplete: profileComplete // Add profile completion status
                // =========================================
            });
        } catch (error) {
            console.error("Error in checkUser:", error);
            setUser(null);
        }
        setLoading(false);
    };

    useEffect(() => {
        checkUser();

        // Listen for auth events (login, logout) and update user state
        const unsubscribe = Hub.listen('auth', ({ payload: { event } }) => {
            if (event === 'signedIn' || event === 'signedOut') {
                checkUser();
            }
        });

        // Cleanup listener on component unmount
        return unsubscribe;
    }, []);

    return (
        <AuthContext.Provider value={{ user, setUser, loading }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};