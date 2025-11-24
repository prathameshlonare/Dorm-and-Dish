import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { resetPassword, confirmResetPassword } from 'aws-amplify/auth';
import toast from 'react-hot-toast';
import { FaHome } from 'react-icons/fa';
import AuthLayout from '../components/auth/AuthLayout';

import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Button } from "../components/ui/button";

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
        <AuthLayout>
            <div className="w-full px-4 md:px-0 max-w-2xl mx-auto">
                <div className="text-center mb-10">
                    <FaHome size={40} className="mx-auto text-primary" />
                    <h2 className="text-3xl font-bold mt-3 text-gray-800">
                        {step === 1 ? "Reset Password" : "Confirm New Password"}
                    </h2>
                    <p className="text-base text-gray-500 mt-1">
                        {step === 1
                            ? "Enter your email to receive a verification code."
                            : `Enter the code sent to ${email} and your new password.`}
                    </p>
                </div>

                <form
                    onSubmit={step === 1 ? handleSendCode : handleConfirmNewPassword}
                    className="space-y-6 text-base"
                >
                    {step === 1 ? (
                        <>
                            <div>
                                <Label htmlFor="email" className="text-base mb-1">
                                    EMAIL
                                </Label>
                                <Input
                                    id="email"
                                    type="email"
                                    placeholder="ENTER YOUR EMAIL"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                    className="h-12 px-4 text-base"
                                />
                            </div>
                            <Button
                                type="submit"
                                className="w-full py-4 text-lg bg-primary text-white font-bold rounded-md shadow-md hover:bg-primary/90 transition-all"
                            >
                                SEND VERIFICATION CODE
                            </Button>
                            <Button
                                type="button"
                                variant="ghost"
                                onClick={() => navigate('/login')}
                                className="w-full text-sm text-primary hover:text-primary/80"
                            >
                                BACK TO LOGIN
                            </Button>
                        </>
                    ) : (
                        <>
                            <div>
                                <Label htmlFor="code" className="text-base mb-1">
                                    VERIFICATION CODE
                                </Label>
                                <Input
                                    id="code"
                                    type="text"
                                    placeholder="ENTER CODE"
                                    value={verificationCode}
                                    onChange={(e) => setVerificationCode(e.target.value)}
                                    required
                                    className="h-12 px-4 text-base"
                                />
                            </div>

                            <div>
                                <Label htmlFor="newPassword" className="text-base mb-1">
                                    NEW PASSWORD
                                </Label>
                                <Input
                                    id="newPassword"
                                    type="password"
                                    placeholder="ENTER NEW PASSWORD"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    required
                                    className="h-12 px-4 text-base"
                                />
                            </div>

                            <Button
                                type="submit"
                                className="w-full py-4 text-lg bg-primary text-white font-bold rounded-md shadow-md hover:bg-primary/90 transition-all"
                            >
                                CONFIRM & RESET
                            </Button>

                            <div className="flex justify-between">
                                <Button
                                    type="button"
                                    variant="ghost"
                                    onClick={() => setStep(1)}
                                    className="text-sm text-primary hover:text-primary/80"
                                >
                                    RESEND CODE
                                </Button>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    onClick={() => navigate('/login')}
                                    className="text-sm text-primary hover:text-primary/80"
                                >
                                    BACK TO LOGIN
                                </Button>
                            </div>
                        </>
                    )}
                </form>
            </div>
        </AuthLayout>
    );
};

export default ForgotPassword;
