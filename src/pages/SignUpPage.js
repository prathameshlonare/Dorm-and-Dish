import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { signUp, confirmSignUp } from 'aws-amplify/auth';
import './LoginPage.css'; // Apan login che CSS parat vapru
import { FaHome } from 'react-icons/fa';

const SignUpPage = () => {
    const [step, setStep] = useState(1); // 1 for signup, 2 for confirmation
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState(''); // Navin State: Last Name sathi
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
        <div className="login-page-container">
            <div className="login-card">
                <div className="login-logo">
                    <FaHome size={40} color="rgb(4, 125, 149)" />
                </div>

                {step === 1 ? (
                    <>
                        <h2>Create Your Account</h2>
                        <p className="subtitle">Join DormSearch today!</p>
                        <form onSubmit={handleSignUp}>
                            <div className="form-group">
                                <label>I am a</label>
                                <select value={role} onChange={(e) => setRole(e.target.value)}>
                                    <option value="student">Student</option>
                                    <option value="owner">Owner</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label>First Name</label>
                                <input type="text" value={firstName} onChange={(e) => setFirstName(e.target.value)} required />
                            </div>
                            {/* Navin Field: Last Name */}
                            <div className="form-group">
                                <label>Last Name</label>
                                <input type="text" value={lastName} onChange={(e) => setLastName(e.target.value)} required />
                            </div>
                            <div className="form-group">
                                <label>Email</label>
                                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                            </div>
                            <div className="form-group">
                                <label>Password</label>
                                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength="8" />
                            </div>
                            <div className="form-group">
                                <label>Confirm Password</label>
                                <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />
                            </div>

                            {error && <p className="error-message">{error}</p>}
                            <button type="submit" className="btn btn-primary">Sign Up</button>
                            <p className="signup-link">
                                Already have an account? <Link to="/login">Login</Link>
                            </p>
                        </form>
                    </>
                ) : (
                    <>
                        <h2>Confirm Your Email</h2>
                        <p className="subtitle">We've sent a confirmation code to {email}</p>
                        <form onSubmit={handleConfirmation}>
                            <div className="form-group">
                                <label>Confirmation Code</label>
                                <input type="text" value={confirmationCode} onChange={(e) => setConfirmationCode(e.target.value)} required />
                            </div>
                            {error && <p className="error-message">{error}</p>}
                            <button type="submit" className="btn btn-primary">Confirm</button>
                        </form>
                    </>
                )}
            </div>
        </div>
    );
};

export default SignUpPage;