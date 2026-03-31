import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { resetPassword, confirmResetPassword } from 'aws-amplify/auth';
import { toast } from "sonner";

import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import { FaHome } from 'react-icons/fa';
import forgotPasswordImage from "../assets/forget_password.png";

const ForgotPassword = () => {
    const [step, setStep] = useState(1);
    const [email, setEmail] = useState('');
    const [verificationCode, setVerificationCode] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [logoFailed, setLogoFailed] = useState(false);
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

    const backgroundImageUrl = forgotPasswordImage;

    return (
        <div
            className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden"
            style={{ background: "linear-gradient(135deg, #A9BA9D 0%, #7F9C7F 25%, #547E61 50%, #2A6043 75%, #004225 100%)" }}
        >
            <div className="absolute inset-0 pointer-events-none bg-gradient-to-br from-white/[0.05] to-white/[0.01]" />

            <Card className="w-full max-w-4xl overflow-hidden rounded-2xl shadow-xl border border-gray-200 bg-white flex flex-col md:flex-row min-h-[520px] py-0">
                <div
                    className="md:w-1/2 p-8 md:p-12 rounded-l-2xl flex flex-col justify-center text-white relative bg-cover bg-center bg-no-repeat"
                    style={{ backgroundImage: `url(${backgroundImageUrl})` }}
                >
                    <div className="absolute inset-0 bg-black/40" />
                    <div className="absolute inset-0 opacity-30 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.4),transparent_40%)]" />
                    <div className="flex flex-col justify-end h-full relative z-10 pb-12">
                        <h1 className="text-3xl md:text-4xl font-bold leading-tight tracking-tight mt-8">
                            Reset Your Password
                        </h1>
                        <p className="text-sm md:text-base opacity-90 mt-4">
                            Don't worry, it happens. We'll help you get back into your account.
                        </p>
                    </div>
                </div>

                <div className="md:w-1/2 p-8 md:p-12 rounded-r-2xl flex flex-col justify-center">
                    <div className="space-y-6">
                        <div className="w-24 h-24 bg-white/20 rounded-lg flex items-center justify-center mx-auto shadow-md mt-4">
                            {!logoFailed ? (
                                <img
                                    src={require("../assets/logo.png")}
                                    alt="Logo"
                                    className="w-24 h-24 object-cover rounded-lg"
                                    onError={() => setLogoFailed(true)}
                                />
                            ) : (
                                <FaHome className="w-12 h-12 text-primary" />
                            )}
                        </div>

                        <h2 className="text-2xl font-bold text-gray-800 text-center">Forgot Password</h2>
                        <p className="text-muted-foreground text-sm text-center mb-6">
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
                                        className="h-10 px-4 py-0 text-sm bg-gray-100 border-gray-300 text-gray-800 rounded-lg"
                                    />
                                </div>

                                <Button type="submit" className="w-full h-10 font-medium text-sm rounded-lg mt-4">
                                    SEND VERIFICATION CODE
                                </Button>

                                <p className="text-center text-xs text-muted-foreground mt-4">
                                    <Button
                                        type="button"
                                        variant="link"
                                        onClick={() => navigate('/login')}
                                        className="text-primary p-0 h-auto"
                                    >
                                        ← Back to Sign in
                                    </Button>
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
                                        className="h-10 px-4 py-0 text-sm bg-gray-100 border-gray-300 text-gray-800 rounded-lg"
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
                                        className="h-10 px-4 py-0 text-sm bg-gray-100 border-gray-300 text-gray-800 rounded-lg"
                                    />
                                </div>

                                <Button type="submit" className="w-full h-10 font-medium text-sm rounded-lg mt-4">
                                    CONFIRM & RESET
                                </Button>

                                <div className="flex justify-between text-xs">
                                    <Button
                                        type="button"
                                        variant="link"
                                        onClick={() => setStep(1)}
                                        className="text-primary p-0 h-auto"
                                    >
                                        Resend Code
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="link"
                                        onClick={() => navigate('/login')}
                                        className="text-primary p-0 h-auto"
                                    >
                                        Back to Sign in
                                    </Button>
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
