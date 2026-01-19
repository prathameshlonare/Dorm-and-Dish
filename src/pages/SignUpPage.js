import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { signUp, confirmSignUp, fetchAuthSession } from 'aws-amplify/auth';
import { toast } from "sonner";
// UI Components
import { Button } from "../components/ui/button";
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card } from '../components/ui/card';

// Validation
const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
const validatePassword = (password) => password.length >= 8 && /[A-Z]/.test(password) && /[a-z]/.test(password) && /\d/.test(password);
const validateName = (name) => name.length >= 2 && /^[a-zA-Z\s-]+$/.test(name);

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
        toast.dismiss();

        if (!firstName.trim()) return toast.error('First name is required');
        if (!validateName(firstName)) return toast.error('First name must be at least 2 letters');
        if (!lastName.trim()) return toast.error('Last name is required');
        if (!validateName(lastName)) return toast.error('Last name must be at least 2 letters');
        if (!email.trim()) return toast.error('Email is required');
        if (!validateEmail(email)) return toast.error('Please enter a valid email');
        if (!password) return toast.error('Password is required');
        if (!validatePassword(password)) return toast.error('Password must be 8+ chars with upper, lower, number');
        if (!confirmPassword) return toast.error('Please confirm your password');
        if (password !== confirmPassword) return toast.error('Passwords do not match');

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
            toast.success('Account created! Check your email for confirmation code.');
        } catch (err) {
            toast.error(err.message || 'Failed to create account.');
        }
    };

    const handleConfirmation = async (e) => {
        e.preventDefault();
        try {
            await confirmSignUp({ username: email, confirmationCode });
            await fetchAuthSession();
            toast.success('Account confirmed. You can now log in.');
            navigate('/login');
        } catch (err) {
            toast.error(err.message);
        }
    };

    const backgroundImageUrl ="https://cdn.discordapp.com/attachments/1351548932186181632/1462745461117943922/1768816087539.jpg?ex=696f4f5e&is=696dfdde&hm=19cb52fa447970231f4b7b9448e80867d5d457468d5b7e92798f8af5dd4d85b2&";
    // ✨ NEW REVERSED GRADIENT: Light on LEFT → Dark on RIGHT
    const gradientBackgroundStyle = {
        background: `linear-gradient(135deg, #A9BA9D 0%, #7F9C7F 25%, #547E61 50%, #2A6043 75%, #004225 100%)`,
    };

    // ✨ Subtle Glossy Overlay
    const glossyOverlayStyle = {
        background: `linear-gradient(135deg, rgba(255, 255, 255, 0.05), rgba(255, 255, 255, 0.01))`,
    };

    return (
        <div
            className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden"
            style={gradientBackgroundStyle}
        >
            {/* Glossy Overlay */}
            <div className="absolute inset-0 pointer-events-none" style={glossyOverlayStyle}></div>

            <Card className="w-full max-w-5xl overflow-hidden rounded-2xl shadow-xl border border-gray-200 bg-white flex flex-col md:flex-row min-h-[520px]">
                {/* Left Side — Image with Overlay */}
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
                        <h1 className="text-3xl md:text-4xl font-bold leading-tight tracking-tight">
                            Join Our<br />
                            Student<br />
                            Community
                        </h1>
                        <p className="text-sm md:text-base opacity-90 mt-4">
                            Join thousands of students finding their ideal homes and healthy tiffin services with Dorm & Dish.
                        </p>
                    </div>
                </div>

                {/* Right Side — Form */}
                <div className="md:w-1/2 p-8 md:p-12 rounded-r-2xl flex flex-col justify-center">
                    <div className="space-y-4">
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

                        <h2 className="text-2xl font-bold text-gray-800 text-center">Create Account</h2>
                        <p className="text-gray-500 text-sm text-center mb-6">
                            Start your journey with us today.
                        </p>

                        {step === 1 ? (
                            <form onSubmit={handleSignUp} className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <Label htmlFor="firstName" className="text-xs font-medium text-gray-600 uppercase block mb-1">
                                            First Name
                                        </Label>
                                        <Input
                                            id="firstName"
                                            type="text"
                                            value={firstName}
                                            onChange={(e) => setFirstName(e.target.value)}
                                            className={`h-10 px-4 text-sm bg-gray-100 border-gray-300 text-gray-800 focus:ring-2 focus:ring-[#A1CB9A] focus:border-[#A1CB9A] rounded-lg ${
                                                firstName && !validateName(firstName) ? 'border-red-500' : ''
                                            }`}
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="lastName" className="text-xs font-medium text-gray-600 uppercase block mb-1">
                                            Last Name
                                        </Label>
                                        <Input
                                            id="lastName"
                                            type="text"
                                            value={lastName}
                                            onChange={(e) => setLastName(e.target.value)}
                                            className={`h-10 px-4 text-sm bg-gray-100 border-gray-300 text-gray-800 focus:ring-2 focus:ring-[#A1CB9A] focus:border-[#A1CB9A] rounded-lg ${
                                                lastName && !validateName(lastName) ? 'border-red-500' : ''
                                            }`}
                                        />
                                    </div>
                                </div>

                                <div>
                                    <Label htmlFor="email" className="text-xs font-medium text-gray-600 uppercase block mb-1">
                                        Email
                                    </Label>
                                    <Input
                                        id="email"
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className={`h-10 px-4 text-sm bg-gray-100 border-gray-300 text-gray-800 focus:ring-2 focus:ring-[#A1CB9A] focus:border-[#A1CB9A] rounded-lg ${
                                            email && !validateEmail(email) ? 'border-red-500' : ''
                                        }`}
                                    />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <Label htmlFor="password" className="text-xs font-medium text-gray-600 uppercase block mb-1">
                                            Password
                                        </Label>
                                        <Input
                                            id="password"
                                            type="password"
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            className="h-10 px-4 text-sm bg-gray-100 border-gray-300 text-gray-800 focus:ring-2 focus:ring-[#A1CB9A] focus:border-[#A1CB9A] rounded-lg"
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="confirmPassword" className="text-xs font-medium text-gray-600 uppercase block mb-1">
                                            Confirm Password
                                        </Label>
                                        <Input
                                            id="confirmPassword"
                                            type="password"
                                            value={confirmPassword}
                                            onChange={(e) => setConfirmPassword(e.target.value)}
                                            className={`h-10 px-4 text-sm bg-gray-100 border-gray-300 text-gray-800 focus:ring-2 focus:ring-[#A1CB9A] focus:border-[#A1CB9A] rounded-lg ${
                                                confirmPassword && password !== confirmPassword ? 'border-red-500' : ''
                                            }`}
                                        />
                                    </div>
                                </div>

                                <div className="mt-4">
                                    <Label className="text-xs font-medium text-gray-600 uppercase block mb-2">
                                        I AM A:
                                    </Label>
                                    <div className="grid grid-cols-2 gap-2">
                                        {['student', 'owner'].map((r) => (
                                            <Button
                                                key={r}
                                                type="button"
                                                variant={role === r ? "default" : "outline"}
                                                className={`h-10 text-xs font-medium capitalize rounded-lg transition-all ${
                                                    role === r
                                                        ? "bg-[#A1CB9A] hover:bg-[#7BAB6F] text-white"
                                                        : "bg-white text-gray-600 border-gray-300 hover:bg-gray-50"
                                                }`}
                                                onClick={() => setRole(r)}
                                            >
                                                {r}
                                            </Button>
                                        ))}
                                    </div>
                                </div>

                                <Button
                                    type="submit"
                                    className="w-full h-10 bg-[#A1CB9A] hover:bg-[#7BAB6F] text-white font-medium text-sm rounded-lg transition-all mt-4"
                                >
                                    CREATE ACCOUNT
                                </Button>

                                <p className="text-center text-xs text-gray-500 mt-4">
                                    Already have an account?{' '}
                                    <Link to="/login" className="text-[#496D42] hover:text-[#619158] font-medium">
                                        Sign in
                                    </Link>
                                </p>
                            </form>
                        ) : (
                            <form onSubmit={handleConfirmation} className="space-y-4">
                                <div>
                                    <Label htmlFor="confirmationCode" className="text-xs font-medium text-gray-600 uppercase block mb-1">
                                        Confirmation Code
                                    </Label>
                                    <Input
                                        id="confirmationCode"
                                        type="text"
                                        value={confirmationCode}
                                        onChange={(e) => setConfirmationCode(e.target.value)}
                                        className="h-10 px-4 text-sm bg-gray-100 border-gray-300 text-gray-800 focus:ring-2 focus:ring-[#A1CB9A] focus:border-[#A1CB9A] rounded-lg"
                                    />
                                </div>

                                <Button
                                    type="submit"
                                    className="w-full h-10 bg-[#A1CB9A] hover:bg-[#7BAB6F] text-white font-medium text-sm rounded-lg transition-all mt-4"
                                >
                                    Confirm Account
                                </Button>
                            </form>
                        )}
                    </div>
                </div>
            </Card>
        </div>
    );
};

export default SignUpPage;