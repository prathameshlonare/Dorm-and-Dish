import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { resetPassword, confirmResetPassword } from 'aws-amplify/auth';
import { toast } from "sonner";

// Shadcn UI Components
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import forgotPasswordImage from "../assets/forget_password.png";

const ForgotPassword = () => {
    const [step, setStep] = useState(1);
    const [email, setEmail] = useState('');
    const [verificationCode, setVerificationCode] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const navigate = useNavigate();

    const handleSendCode = async (e) => {
        e.preventDefault();
        if (!email) {
            toast.error('Please enter your email to reset the password.');
            return;
        }

        try {
            await resetPassword({ username: email });
            toast.success(`A verification code has been sent to your email: ${email}.`);
            setStep(2);
        } catch (err) {
            toast.error(err.message || 'Error sending password reset code.');
        }
    };

    const handleConfirmNewPassword = async (e) => {
        e.preventDefault();

        try {
            await confirmResetPassword({
                username: email,
                confirmationCode: verificationCode,
                newPassword: newPassword
            });

            navigate('/login');
            toast.success('Your password has been successfully reset. Please login with your new password.');
        } catch (err) {
            toast.error(err.message || 'Error resetting password. Check the code and try again.');
        }
    };

    // Background image URL (from your original)
    // Use local image from assets folder
    const backgroundImageUrl = forgotPasswordImage;

    // 🔁 REVERSED GRADIENT: light on LEFT → dark on RIGHT
    const gradientBackgroundStyle = {
        background: `linear-gradient(135deg, #A9BA9D 0%, #7F9C7F 25%, #547E61 50%, #2A6043 75%, #004225 100%)`,
    };

    // Subtle glossy overlay (unchanged)
    const glossyOverlayStyle = {
        background: `linear-gradient(135deg, rgba(255, 255, 255, 0.05), rgba(255, 255, 255, 0.01))`,
    };

    return (
        <div
            className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden"
            style={gradientBackgroundStyle}
        >
            {/* Glossy Overlay */}
            <div
                className="absolute inset-0 pointer-events-none"
                style={glossyOverlayStyle}
            ></div>

            {/* Main Card */}
            <Card className="w-full max-w-4xl overflow-hidden rounded-2xl shadow-xl border border-gray-200 bg-white flex flex-col md:flex-row min-h-[520px]">
                {/* Left Side: Image with overlay (now over light background) */}
                <div
                    className="md:w-1/2 p-8 md:p-12 rounded-l-2xl flex flex-col justify-center text-white relative"
                    style={{
                        backgroundImage: `url(${backgroundImageUrl})`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        backgroundRepeat: 'no-repeat',
                    }}
                >
                    <div className="absolute inset-0 bg-black bg-opacity-40"></div>
                    <div
                        className="absolute inset-0 opacity-30"
                        style={{
                            background: `radial-gradient(circle at 20% 20%, rgba(255,255,255,0.4), transparent 40%)`
                        }}
                    ></div>
                    <div className="flex flex-col justify-end h-full relative z-10 pb-12">
                        <h1 className="text-3xl md:text-4xl font-bold leading-tight tracking-tight mt-8">
                            Reset Your Password
                        </h1>
                        <p className="text-sm md:text-base opacity-90 mt-4">
                            Don't worry, it happens. We'll help you get back into your account.
                        </p>
                    </div>
                </div>

                {/* Right Side: Form (now over darker visual context) */}
                <div className="md:w-1/2 p-8 md:p-12 rounded-r-2xl flex flex-col justify-center">
                    <div className="space-y-6">
                        <div className="w-24 h-24 bg-white bg-opacity-20 rounded-lg flex items-center justify-center mx-auto shadow-md mt-4">
                            <img
                                src={require("../assets/logo.png")}
                                alt="Logo"
                                className="w-24 h-24 object-cover rounded-lg"
                                onError={(e) => {
                                    console.log('Logo failed to load, using fallback icon');
                                    if (e?.target) {
                                        e.target.style.display = 'none';
                                        const fallback = document.getElementById('logo-fallback');
                                        if (fallback) fallback.style.display = 'flex';
                                    }
                                }}
                            />
                        </div>

                        <h2 className="text-2xl font-bold text-gray-800 text-center">Forgot Password</h2>
                        <p className="text-gray-500 text-sm text-center mb-6">
                            Enter your email address to receive a verification code.
                        </p>

                        {step === 1 ? (
                            <form onSubmit={handleSendCode} className="space-y-6">
                                <div>
                                    <Label htmlFor="email" className="text-xs font-medium text-gray-600 uppercase block mb-1">
                                        Email Address
                                    </Label>
                                    <Input
                                        id="email"
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                        placeholder="Enter your registered email"
                                        className="h-10 px-4 text-sm bg-gray-100 border-gray-300 text-gray-800 focus:ring-2 focus:ring-[#79AC78] focus:border-[#79AC78] rounded-lg"
                                    />
                                </div>

                                <Button
                                    type="submit"
                                    className="w-full h-10 bg-[#A1CB9A] hover:bg-[#7BAB6F] text-white font-medium text-sm rounded-lg transition-all mt-4"
                                >
                                    {step === 1 ? 'SEND VERIFICATION CODE' : 'CONFIRM & RESET'}
                                </Button>

                                <p className="text-center text-xs text-gray-500 mt-4">
                                    <button
                                        type="button"
                                        onClick={() => navigate('/login')}
                                        className="text-[#496D42] hover:text-[#619158] font-medium flex items-center justify-center gap-1"
                                    >
                                        ← Back to Sign in
                                    </button>
                                </p>
                            </form>
                        ) : (
                            <form onSubmit={handleConfirmNewPassword} className="space-y-6">
                                <div>
                                    <Label htmlFor="code" className="text-xs font-medium text-gray-600 uppercase block mb-1">
                                        Verification Code
                                    </Label>
                                    <Input
                                        id="code"
                                        type="text"
                                        value={verificationCode}
                                        onChange={(e) => setVerificationCode(e.target.value)}
                                        required
                                        placeholder="Enter code from your email"
                                        className="h-10 px-4 text-sm bg-gray-100 border-gray-300 text-gray-800 focus:ring-2 focus:ring-[#79AC78] focus:border-[#79AC78] rounded-lg"
                                    />
                                </div>

                                <div>
                                    <Label htmlFor="newPassword" className="text-xs font-medium text-gray-600 uppercase block mb-1">
                                        New Password
                                    </Label>
                                    <Input
                                        id="newPassword"
                                        type="password"
                                        value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
                                        required
                                        placeholder="Enter new password"
                                        className="h-10 px-4 text-sm bg-gray-100 border-gray-300 text-gray-800 focus:ring-2 focus:ring-[#79AC78] focus:border-[#79AC78] rounded-lg"
                                    />
                                </div>

                                <Button
                                    type="submit"
                                    className="w-full h-10 bg-[#79AC78] hover:bg-[#618264] text-white font-medium text-sm rounded-lg transition-all mt-4"
                                >
                                    CONFIRM & RESET
                                </Button>

                                <div className="flex justify-between text-xs">
                                    <button
                                        type="button"
                                        onClick={() => setStep(1)}
                                        className="text-[#496D42] hover:text-[#619158] font-medium"
                                    >
                                        Resend Code
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => navigate('/login')}
                                        className="text-[#496D42] hover:text-[#619158] font-medium"
                                    >
                                        Back to Sign in
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>
                </div>
            </Card>
        </div>
    );
};

export default ForgotPassword;