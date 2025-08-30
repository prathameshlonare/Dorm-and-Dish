import React, { useState } from 'react';
// Link import kara routing sathi
import { useNavigate, Link } from 'react-router-dom'; 
// Sarva auth functions ekach line madhe import kara
import { signIn, fetchUserAttributes, signOut } from 'aws-amplify/auth'; 
import './LoginPage.css';
import { FaHome } from 'react-icons/fa';

const LoginPage = () => {
    const [userType, setUserType] = useState('student');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();
    
    // setUser chi ithe garaj nahi, AuthContext te handle karel
    
    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        try {
            // Step 1: User la authenticate kara
            await signIn({ username: email, password });

            // Step 2: User che attributes fetch kara
            const attributes = await fetchUserAttributes();
            const actualRole = attributes['custom:role']; 

            // Step 3: Role compare kara
            if (actualRole !== userType) {
                // Jar role match hot nasel:
                await signOut(); 
                setError(`Login failed. You are registered as a '${actualRole}', not as a '${userType}'.`);
                return; 
            }

            // Step 4: Jar role match zala, tar navigate kara
            navigate('/');

        } catch (err) {
            setError(err.message || 'An error occurred during sign in.');
        }
    };
    
    return (
        <div className="login-page-container">
            <div className="login-card">
                <div className="login-logo">
                    <FaHome size={40} color="rgb(4, 125, 149)" />
                </div>
                <h2>Welcome to DormSearch</h2>
                <p className="subtitle">Enter your credentials to find your next home.</p>

                <form onSubmit={handleLogin}>
                    <div className="form-group">
                        <label>User Type</label>
                        <select value={userType} onChange={(e) => setUserType(e.target.value)}>
                            <option value="student">Student</option>
                            <option value="owner">Owner</option>
                            <option value="admin">Admin</option>
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Email</label>
                        <input
                            type="email"
                            placeholder="student@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <div className="label-row">
                            <label>Password</label>
                            {/* TODO: Implement Forgot Password functionality later */}
                            <a href="#" className="forgot-password">Forgot your password?</a>
                        </div>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    {error && <p className="error-message">{error}</p>}

                    <button type="submit" className="btn btn-primary">Login</button>
                    
                    {/* TODO: Implement Google Login functionality later */}
                    <button type="button" className="btn btn-secondary">Login with Google</button>
                    
                    <p className="signup-link">
                        Don't have an account?{' '}
                        {/* <a> tag la Link component ne replace kara */}
                        <Link to="/signup">Sign up</Link> 
                    </p>
                </form>
            </div>
        </div>
    );
};

export default LoginPage;