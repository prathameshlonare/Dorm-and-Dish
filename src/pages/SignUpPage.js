import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { signUp, confirmSignUp } from 'aws-amplify/auth';
import './SignUpPage.css'; // Apan login che CSS parat vapru
import { FaHome } from 'react-icons/fa';
import AuthLayout from '../components/auth/AuthLayout';

const SignUpPage = () => {
    // ... (Component logic remains exactly the same) ...
    const [step, setStep] = useState(1);
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [role, setRole] = useState('student');
    const [confirmationCode, setConfirmationCode] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleSignUp = async (e) => {
        e.preventDefault();
        setError('');

        if (password !== confirmPassword) {
            setError('Passwords do not match. Please try again.');
            return;
        }

        try {
            await signUp({
                username: email,
                password,
                options: {
                    userAttributes: {
                        email,
                        'given_name': firstName,
                        'family_name': lastName, // Last Name ithe add kela
                        'custom:role': role,
                    },
                },
            });
            setStep(2); // Confirmation step var ja
        } catch (err) {
            setError(err.message);
        }
    };

    const handleConfirmation = async (e) => {
        e.preventDefault();
        setError('');
        try {
            await confirmSignUp({ username: email, confirmationCode });
            navigate('/login'); // Confirmation zalyanantar login page var pathva
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <AuthLayout>
            <div className="login-main-area">
                <div className="login-side-image">{/* Visuals */}</div>

                <div className="login-card-wrapper">
                    <div className="login-card">

                        <div className="login-logo">
                            <FaHome size={30} color="var(--primary-color)" />
                        </div>

                        {step === 1 ? (
                            <>
                                <h2 className="welcome-heading">Create Your Account</h2>
                                <p className="subtitle">Join DormSearch today!</p>
                                <form onSubmit={handleSignUp} className="login-form">

                                    <div className="form-group role-select-group">
                                        <label className="input-label role-select-label">I am a</label>
                                        <select value={role} onChange={(e) => setRole(e.target.value)} className="input-select">
                                            <option value="student">Student</option>
                                            <option value="owner">Owner</option>
                                        </select>
                                    </div>

                                    <div className="form-row-group">
                                        <div className="form-group">
                                            <label className="input-label">First Name</label>
                                            <input type="text" value={firstName} onChange={(e) => setFirstName(e.target.value)} required placeholder="ENTER FIRST NAME" />
                                        </div>
                                        <div className="form-group">
                                            <label className="input-label">Last Name</label>
                                            <input type="text" value={lastName} onChange={(e) => setLastName(e.target.value)} required placeholder="ENTER LAST NAME" />
                                        </div>
                                    </div>

                                    <div className="form-group">
                                        <label className="input-label">Email</label>
                                        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="ENTER YOUR EMAIL" />
                                    </div>

                                    <div className="form-row-group">
                                        <div className="form-group">
                                            <label className="input-label">Password</label>
                                            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength="8" placeholder="PASSWORD" />
                                        </div>
                                        <div className="form-group">
                                            <label className="input-label">Confirm Password</label>
                                            <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required placeholder="CONFIRM PASSWORD" />
                                        </div>
                                    </div>

                                    {error && <p className="error-message">{error}</p>}

                                    <button type="submit" className="btn-login-main">SIGN UP</button>

                                    <p className="signup-link">
                                        Already have an account? <Link to="/login">Login</Link>
                                    </p>
                                </form>
                            </>
                        ) : (
                            <>
                                <h2 className="welcome-heading">Confirm Your Email</h2>
                                <p className="subtitle">We've sent a confirmation code to {email}</p>
                                <form onSubmit={handleConfirmation} className="login-form">
                                    <div className="form-group">
                                        <label className="input-label">Confirmation Code</label>
                                        <input type="text" value={confirmationCode} onChange={(e) => setConfirmationCode(e.target.value)} required placeholder="ENTER CODE" />
                                    </div>
                                    {error && <p className="error-message">{error}</p>}
                                    <button type="submit" className="btn-login-main">Confirm Account</button>
                                </form>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </AuthLayout>
    );
};

export default SignUpPage;