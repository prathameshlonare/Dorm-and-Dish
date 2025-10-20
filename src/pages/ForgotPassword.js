import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { resetPassword, confirmResetPassword } from 'aws-amplify/auth';
import './LoginPage.css'; // Common CSS file vapra
import { FaHome } from 'react-icons/fa';
import AuthLayout from '../components/auth/AuthLayout';

const ForgotPassword = () => {
    // --- FORGOT PASSWORD STATES ---
    const [step, setStep] = useState(1); // 1: Enter Email, 2: Enter Code/New Password
    const [email, setEmail] = useState('');
    const [verificationCode, setVerificationCode] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const navigate = useNavigate();

    // Step 1: Send the reset code to the user's email
    const handleSendCode = async (e) => {
        e.preventDefault();
        setError('');
        setMessage('');
        if (!email) {
            setError('Please enter your email to reset the password.');
            return;
        }

        try {
            await resetPassword({ username: email }); // Amplify function call
            setMessage(`A verification code has been sent to your email: ${email}.`);
            setStep(2); // Confirmation step var switch kara
        } catch (err) {
            setError(err.message || 'Error sending password reset code.');
        }
    };

    // Step 2: Confirm the new password with the code
    const handleConfirmNewPassword = async (e) => {
        e.preventDefault();
        setError('');
        setMessage('');

        try {
            await confirmResetPassword({
                username: email,
                confirmationCode: verificationCode,
                newPassword: newPassword
            });

            // Success zalyavar login page var parat ya
            navigate('/login', { state: { message: 'Your password has been successfully reset. Please login with your new password.' } });

        } catch (err) {
            setError(err.message || 'Error resetting password. Check the code and try again.');
        }
    };

    // --- RENDER FUNCTIONS ---
    const renderStep1 = () => (
        <form onSubmit={handleSendCode} className="login-form reset-form">
            <h2 className="welcome-heading">Reset Password</h2>
            <p className="subtitle">Enter your email to receive a verification code.</p>

            <div className="form-group">
                <label className="input-label">EMAIL</label>
                <input type="email" placeholder="ENTER YOUR EMAIL" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>

            {error && <p className="error-message">{error}</p>}
            {message && <p className="success-message">{message}</p>}

            <button type="submit" className="btn-login-main">SEND VERIFICATION CODE</button>

            {/* --- CHANGE 1: Back to Login as Button --- */}
            <button
                type="button"
                className="btn-link-secondary"
                onClick={() => navigate('/login')}
                style={{ marginTop: '10px' }} // Thoda margin add kela
            >
                BACK TO LOGIN
            </button>
            {/* ------------------------------------- */}
        </form>
    );

    const renderStep2 = () => (
        <form onSubmit={handleConfirmNewPassword} className="login-form reset-form">
            <h2 className="welcome-heading">Confirm New Password</h2>
            <p className="subtitle">Enter the code sent to {email} and your new password.</p>

            <div className="form-group">
                <label className="input-label">VERIFICATION CODE</label>
                <input type="text" placeholder="ENTER CODE" value={verificationCode} onChange={(e) => setVerificationCode(e.target.value)} required />
            </div>

            <div className="form-group">
                <label className="input-label">NEW PASSWORD</label>
                <input type="password" placeholder="ENTER NEW PASSWORD" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
            </div>

            {error && <p className="error-message">{error}</p>}
            {message && <p className="success-message">{message}</p>}

            <button type="submit" className="btn-login-main">CONFIRM & RESET</button>

            {/* --- CHANGE 2: Resend Code Button & Back to Login Button --- */}
            <div className="reset-button-group">
                <button type="button" className="btn-link-secondary" onClick={() => setStep(1)}>
                    RESEND CODE
                </button>
                <button
                    type="button"
                    className="btn-link-secondary"
                    onClick={() => navigate('/login')}
                >
                    BACK TO LOGIN
                </button>
            </div>
            {/* -------------------------------------------------------- */}
        </form>
    );

    // Main component return (using the two-column layout wrapper)
    return (
        <AuthLayout>
            <div className="login-main-area">
                <div className="login-side-image"></div>
                <div className="login-card-wrapper">
                    <div className="login-card">
                        <div className="login-logo">
                            <FaHome size={30} color="var(--primary-color)" />
                        </div>
                        {/* Me 'Forgot password?' link navin route `/forgot-password` var point keli ahe.
                            Login page varil Link/Anchor tag la navigate function use kara.
                         */}
                        {step === 1 ? renderStep1() : renderStep2()}
                    </div>
                </div>
            </div>
        </AuthLayout>
    );
};

export default ForgotPassword;