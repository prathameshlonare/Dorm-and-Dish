import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { signUp, confirmSignUp } from '@aws-amplify/auth';
import { fetchAuthSession } from '@aws-amplify/core';
import { toast } from "sonner";
import { FaHome } from 'react-icons/fa';

// ✅ Shadcn UI Components
import { Button } from "../components/ui/button";
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card } from '../components/ui/card';

// Validation functions
const validateEmail = (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
};

const validatePassword = (password) => {
    // Minimum 8 characters, at least one uppercase, one lowercase, one number
    return password.length >= 8 && 
           /[A-Z]/.test(password) && 
           /[a-z]/.test(password) && 
           /\d/.test(password);
};

const validateName = (name) => {
    // Name should be at least 2 characters and only contain letters, spaces, hyphens
    return name.length >= 2 && /^[a-zA-Z\s-]+$/.test(name);
};

const SignUpPage = () => {
    const [step, setStep] = useState(1);
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [role, setRole] = useState('student');
    const [confirmationCode, setConfirmationCode] = useState('');
    const navigate = useNavigate();

const handleSignUp = async (e) => {
        e.preventDefault();
        
        // Clear any existing toasts
        toast.dismiss();
        
        // First Name validation
        if (!firstName.trim()) {
            toast.error('First name is required');
            return;
        }
        if (!validateName(firstName)) {
            toast.error('First name must be at least 2 characters and contain only letters');
            return;
        }
        
        // Last Name validation
        if (!lastName.trim()) {
            toast.error('Last name is required');
            return;
        }
        if (!validateName(lastName)) {
            toast.error('Last name must be at least 2 characters and contain only letters');
            return;
        }
        
        // Email validation
        if (!email.trim()) {
            toast.error('Email is required');
            return;
        }
        if (!validateEmail(email)) {
            toast.error('Please enter a valid email address');
            return;
        }
        
        // Password validation
        if (!password) {
            toast.error('Password is required');
            return;
        }
        if (!validatePassword(password)) {
            toast.error('Password must be at least 8 characters with uppercase, lowercase, and number');
            return;
        }
        
        // Confirm Password validation
        if (!confirmPassword) {
            toast.error('Please confirm your password');
            return;
        }
        if (password !== confirmPassword) {
            toast.error('Passwords do not match. Please try again.');
            return;
        }

        try {
            await signUp({
                username: email,
                password,
                options: {
                    userAttributes: {
                        email,
                        'given_name': firstName.trim(),
                        'family_name': lastName.trim(),
                        'custom:role': role,
                    },
                },
            });
            setStep(2);
            toast.success('Account created! Please check your email for confirmation code.');
        } catch (err) {
            toast.error(err.message || 'Failed to create account. Please try again.');
        }
    };

    const handleConfirmation = async (e) => {
        e.preventDefault();
        try {
            await confirmSignUp({ username: email, confirmationCode });
            const session = await fetchAuthSession();
            const user = session?.tokens?.idToken?.payload;
            toast.success('Account confirmed. You can now log in.');
            navigate('/login');
        } catch (err) {
            toast.error(err.message);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-[#F5F2E8] p-4">
            <Card className="w-full max-w-4xl p-6 md:p-8 bg-white shadow-xl rounded-2xl border-0 flex flex-col md:flex-row gap-8">

                {/* Left Side: Image Placeholder (Same as LoginPage) */}
                <div className="md:w-1/2 flex flex-col justify-center items-center p-6 md:p-8">
                    <div className="w-32 h-32 md:w-48 md:h-48 rounded-full bg-green-100 flex items-center justify-center mb-4">
                        <FaHome size={48} className="text-green-600" />
                    </div>
                    <h2 className="text-2xl md:text-3xl font-bold text-gray-800 text-center">
                        {step === 1 ? "Create Your Account" : "Confirm Your Email"}
                    </h2>
                    <p className="text-base text-gray-600 mt-2 text-center">
                        {step === 1
                            ? "Sign up to get started with your student or owner profile."
                            : `We've sent a confirmation code to ${email}.`}
                    </p>
                </div>

                {/* Right Side: Form */}
                <div className="md:w-1/2">
                    {step === 1 ? (
                        <form onSubmit={handleSignUp} className="space-y-6">
                            <div>
                                <Label htmlFor="role" className="text-base font-medium text-gray-700">
                                    I AM A
                                </Label>
                                <select
                                    id="role"
                                    value={role}
                                    onChange={(e) => setRole(e.target.value)}
                                    className="w-full h-12 px-4 mt-1 text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 bg-white"
                                >
                                    <option value="student">Student</option>
                                    <option value="owner">Owner</option>
                                </select>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="firstName" className="text-base font-medium text-gray-700">
                                        FIRST NAME
                                    </Label>
<Input
                                        id="firstName"
                                        type="text"
                                        value={firstName}
                                        onChange={(e) => setFirstName(e.target.value)}
                                        required
                                        placeholder="Enter first name"
                                        className={`h-12 mt-1 px-4 text-base border-gray-300 focus:ring-2 focus:ring-green-500 focus:border-green-500 ${
                                            firstName && !validateName(firstName) ? 'border-red-500' : ''
                                        }`}
                                    />
                                    {firstName && !validateName(firstName) && (
                                        <p className="text-xs text-red-600 mt-1">Name must be at least 2 characters with letters only</p>
                                    )}
                                </div>
                                <div>
                                    <Label htmlFor="lastName" className="text-base font-medium text-gray-700">
                                        LAST NAME
                                    </Label>
<Input
                                        id="lastName"
                                        type="text"
                                        value={lastName}
                                        onChange={(e) => setLastName(e.target.value)}
                                        required
                                        placeholder="Enter last name"
                                        className={`h-12 mt-1 px-4 text-base border-gray-300 focus:ring-2 focus:ring-green-500 focus:border-green-500 ${
                                            lastName && !validateName(lastName) ? 'border-red-500' : ''
                                        }`}
                                    />
                                    {lastName && !validateName(lastName) && (
                                        <p className="text-xs text-red-600 mt-1">Name must be at least 2 characters with letters only</p>
                                    )}
                                </div>
                            </div>

                            <div>
                                <Label htmlFor="email" className="text-base font-medium text-gray-700">
                                    EMAIL
                                </Label>
<Input
                                    id="email"
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                    placeholder="Enter your email"
                                    className={`h-12 mt-1 px-4 text-base border-gray-300 focus:ring-2 focus:ring-green-500 focus:border-green-500 ${
                                        email && !validateEmail(email) ? 'border-red-500' : ''
                                    }`}
                                />
                                {email && !validateEmail(email) && (
                                    <p className="text-xs text-red-600 mt-1">Please enter a valid email address</p>
                                )}
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="password" className="text-base font-medium text-gray-700">
                                        PASSWORD
                                    </Label>
<Input
                                        id="password"
                                        type="password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        required
                                        minLength={8}
                                        placeholder="Enter password"
                                        className="h-12 mt-1 px-4 text-base border-gray-300 focus:ring-2 focus:ring-green-500 focus:border-green-500"
                                    />
                                    {/* Password Requirements */}
                                    <div className="mt-2 space-y-1">
                                        <p className="text-xs text-gray-600">Password must contain:</p>
                                        <div className="space-y-1">
                                            <div className={`text-xs ${password.length >= 8 ? 'text-green-600' : 'text-gray-500'}`}>
                                                ✓ At least 8 characters
                                            </div>
                                            <div className={`text-xs ${/[A-Z]/.test(password) ? 'text-green-600' : 'text-gray-500'}`}>
                                                ✓ One uppercase letter
                                            </div>
                                            <div className={`text-xs ${/[a-z]/.test(password) ? 'text-green-600' : 'text-gray-500'}`}>
                                                ✓ One lowercase letter
                                            </div>
                                            <div className={`text-xs ${/\d/.test(password) ? 'text-green-600' : 'text-gray-500'}`}>
                                                ✓ One number
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div>
                                    <Label htmlFor="confirmPassword" className="text-base font-medium text-gray-700">
                                        CONFIRM PASSWORD
                                    </Label>
<Input
                                        id="confirmPassword"
                                        type="password"
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        required
                                        placeholder="Confirm password"
                                        className={`h-12 mt-1 px-4 text-base border-gray-300 focus:ring-2 focus:ring-green-500 focus:border-green-500 ${
                                            confirmPassword && password !== confirmPassword ? 'border-red-500' : ''
                                        }`}
                                    />
                                    {confirmPassword && password !== confirmPassword && (
                                        <p className="text-xs text-red-600 mt-1">Passwords do not match</p>
                                    )}
                                </div>
                            </div>

                            <Button
                                type="submit"
                                className="w-full h-12 bg-green-600 hover:bg-green-700 text-white font-bold text-base rounded-lg transition-all"
                            >
                                SIGN UP
                            </Button>

                            <p className="text-center text-sm text-gray-600 mt-4">
                                Already have an account?{' '}
                                <Link to="/login" className="text-green-600 hover:text-green-700 font-medium">
                                    Login
                                </Link>
                            </p>
                        </form>
                    ) : (
                        <form onSubmit={handleConfirmation} className="space-y-6">
                            <div>
                                <Label htmlFor="confirmationCode" className="text-base font-medium text-gray-700">
                                    CONFIRMATION CODE
                                </Label>
                                <Input
                                    id="confirmationCode"
                                    type="text"
                                    value={confirmationCode}
                                    onChange={(e) => setConfirmationCode(e.target.value)}
                                    required
                                    placeholder="Enter code from your email"
                                    className="h-12 mt-1 px-4 text-base border-gray-300 focus:ring-2 focus:ring-green-500 focus:border-green-500"
                                />
                            </div>

                            <Button
                                type="submit"
                                className="w-full h-12 bg-green-600 hover:bg-green-700 text-white font-bold text-base rounded-lg transition-all"
                            >
                                Confirm Account
                            </Button>
                        </form>
                    )}
                </div>
            </Card>
        </div>
    );
};

export default SignUpPage;