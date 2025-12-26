import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { resetPassword, confirmResetPassword } from 'aws-amplify/auth';
import toast from 'react-hot-toast';
import { FaHome } from 'react-icons/fa';

// ✅ Shadcn UI Components
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";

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

    return (
        <div className="min-h-screen flex items-center justify-center bg-[#F5F2E8] p-4">
            <Card className="w-full max-w-4xl p-6 md:p-8 bg-white shadow-xl rounded-2xl border-0 flex flex-col md:flex-row gap-8">

                {/* Left Side: Image Placeholder */}
                <div className="md:w-1/2 flex flex-col justify-center items-center p-6 md:p-8">
                    <div className="w-32 h-32 md:w-48 md:h-48 rounded-full bg-green-100 flex items-center justify-center mb-4">
                        <FaHome size={48} className="text-green-600" />
                    </div>
                    <h2 className="text-2xl md:text-3xl font-bold text-gray-800 text-center">
                        {step === 1 ? "Reset Password" : "Confirm New Password"}
                    </h2>
                    <p className="text-base text-gray-600 mt-2 text-center">
                        {step === 1
                            ? "Enter your email to receive a verification code."
                            : `Enter the code sent to ${email} and your new password.`}
                    </p>
                </div>

                {/* Right Side: Form */}
                <div className="md:w-1/2">
                    <form
                        onSubmit={step === 1 ? handleSendCode : handleConfirmNewPassword}
                        className="space-y-6"
                    >
                        {step === 1 ? (
                            <>
                                <div>
                                    <Label htmlFor="email" className="text-base font-medium text-gray-700">
                                        EMAIL
                                    </Label>
                                    <Input
                                        id="email"
                                        type="email"
                                        placeholder="Enter your email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                        className="h-12 mt-1 px-4 text-base border-gray-300 focus:ring-2 focus:ring-green-500 focus:border-green-500"
                                    />
                                </div>
                                <Button
                                    type="submit"
                                    className="w-full h-12 bg-green-600 hover:bg-green-700 text-white font-bold text-base rounded-lg transition-all"
                                >
                                    SEND VERIFICATION CODE
                                </Button>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    onClick={() => navigate('/login')}
                                    className="w-full text-sm text-green-600 hover:text-green-700 font-medium"
                                >
                                    BACK TO LOGIN
                                </Button>
                            </>
                        ) : (
                            <>
                                <div>
                                    <Label htmlFor="code" className="text-base font-medium text-gray-700">
                                        VERIFICATION CODE
                                    </Label>
                                    <Input
                                        id="code"
                                        type="text"
                                        placeholder="Enter code from your email"
                                        value={verificationCode}
                                        onChange={(e) => setVerificationCode(e.target.value)}
                                        required
                                        className="h-12 mt-1 px-4 text-base border-gray-300 focus:ring-2 focus:ring-green-500 focus:border-green-500"
                                    />
                                </div>

                                <div>
                                    <Label htmlFor="newPassword" className="text-base font-medium text-gray-700">
                                        NEW PASSWORD
                                    </Label>
                                    <Input
                                        id="newPassword"
                                        type="password"
                                        placeholder="Enter new password"
                                        value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
                                        required
                                        className="h-12 mt-1 px-4 text-base border-gray-300 focus:ring-2 focus:ring-green-500 focus:border-green-500"
                                    />
                                </div>

                                <Button
                                    type="submit"
                                    className="w-full h-12 bg-green-600 hover:bg-green-700 text-white font-bold text-base rounded-lg transition-all"
                                >
                                    CONFIRM & RESET
                                </Button>

                                <div className="flex justify-between">
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        onClick={() => setStep(1)}
                                        className="text-sm text-green-600 hover:text-green-700 font-medium"
                                    >
                                        RESEND CODE
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        onClick={() => navigate('/login')}
                                        className="text-sm text-green-600 hover:text-green-700 font-medium"
                                    >
                                        BACK TO LOGIN
                                    </Button>
                                </div>
                            </>
                        )}
                    </form>
                </div>
            </Card>
        </div>
    );
};

export default ForgotPassword;