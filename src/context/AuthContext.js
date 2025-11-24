import React, { createContext, useState, useEffect, useContext } from 'react';
// Correct imports for Amplify v6
import { getCurrentUser, fetchAuthSession } from 'aws-amplify/auth';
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
            const userSession = await fetchAuthSession(); // Correct usage
            const groups = userSession.tokens?.accessToken?.payload['cognito:groups'] || [];

            setUser({
                username,
                userId,
                signInDetails,
                groups,
            });
        } catch (error) {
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