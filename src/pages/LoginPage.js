import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { signIn, fetchUserAttributes, signOut } from 'aws-amplify/auth';
import './LoginPage.css';
import { FaHome } from 'react-icons/fa';
import AuthLayout from '../components/auth/AuthLayout';

const LoginPage = () => {
    // Login States
    const [userType, setUserType] = useState('student');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();

    // Figma design pramane ha function buttons ne call hoil
    const handleRoleSelect = (role) => {
        setUserType(role);
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);
        try {
            // Step 1: User la authenticate kara
            await signIn({ username: email, password });

            // Step 2: User che attributes fetch kara
            const attributes = await fetchUserAttributes();
            const actualRole = attributes['custom:role'];

            // Step 3: Role compare kara
            if (actualRole !== userType) {
                await signOut();
                setError(`Login failed. You are registered as a '${actualRole}', not as a '${userType}'.`);
            } else {
                // Step 4: Jar role match zala, tar navigate kara
                navigate('/');
            }

        } catch (err) {
            setError(err.message || 'An error occurred during sign in.');
        } finally {
            setIsLoading(false);
        }
    };

    const loginButtonText = `LOGIN AS ${userType.toUpperCase()}`;

    return (
        <AuthLayout>
            <div className="login-main-area">
                <div className="login-side-image">
                    {/* Visuals sathi ek placeholder */}
                </div>

                <div className="login-card-wrapper">
                    <div className="login-card">
                        <div className="login-logo">
                            <FaHome size={30} color="var(--primary-color)" />
                        </div>

                        <form onSubmit={handleLogin} className="login-form">
                            <h2 className="welcome-heading">Welcome Back!</h2>
                            <p className="subtitle">Let's find your perfect home away from home.</p>

                            <div className="form-group">
                                <label className="input-label">EMAIL</label>
                                <input
                                    type="email"
                                    placeholder="ENTER YOUR EMAIL"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <div className="label-row">
                                    <label className="input-label">PASSWORD</label>
                                    <Link
                                        to="/forgot-password"
                                        className="forgot-password"
                                    >
                                        Forgot password?
                                    </Link>
                                </div>
                                <input
                                    type="password"
                                    placeholder="PASSWORD"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                            </div>

                            {/* --- ROLE SELECTION BUTTONS --- */}
                            <div className="role-selection-group">
                                <button
                                    type="button"
                                    className={`role-btn ${userType === 'student' ? 'active' : ''}`}
                                    onClick={() => handleRoleSelect('student')}
                                >
                                    Student
                                </button>
                                <button
                                    type="button"
                                    className={`role-btn ${userType === 'owner' ? 'active' : ''}`}
                                    onClick={() => handleRoleSelect('owner')}
                                >
                                    Owner
                                </button>
                                <button
                                    type="button"
                                    className={`role-btn ${userType === 'admin' ? 'active' : ''}`}
                                    onClick={() => handleRoleSelect('admin')}
                                >
                                    Admin
                                </button>
                            </div>
                            {/* ------------------------------------------- */}

                            {error && <p className="error-message">{error}</p>}

                            <button type="submit" className="btn-login-main" disabled={isLoading}>
                                {isLoading ? 'LOGGING IN...' : loginButtonText}
                            </button>

                            <p className="signup-link">
                                Don't have an account?{' '}
                                <Link to="/signup">Sign up</Link>
                            </p>
                        </form>
                    </div>
                </div>
            </div>
        </AuthLayout>
    );
};

export default LoginPage;