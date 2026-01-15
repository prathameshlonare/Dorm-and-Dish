import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { signUp, confirmSignUp, fetchAuthSession } from 'aws-amplify/auth';
import { toast } from "sonner";
import { FaHome } from 'react-icons/fa';

// Shadcn UI Components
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
    return password.length >= 8 && 
           /[A-Z]/.test(password) && 
           /[a-z]/.test(password) && 
           /\d/.test(password);
};

const validateName = (name) => {
    return name.length >= 2 && /^[a-zA-Z\s-]+$/.test(name);
};

const SignUpPage = () => {
    const [step, setStep] = useState(1);
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [role, setRole] = useState('student'); // Default: student
    const [confirmationCode, setConfirmationCode] = useState('');
    const navigate = useNavigate();

    const handleSignUp = async (e) => {
        e.preventDefault();
        toast.dismiss();

        if (!firstName.trim()) {
            toast.error('First name is required');
            return;
        }
        if (!validateName(firstName)) {
            toast.error('First name must be at least 2 characters and contain only letters');
            return;
        }

        if (!lastName.trim()) {
            toast.error('Last name is required');
            return;
        }
        if (!validateName(lastName)) {
            toast.error('Last name must be at least 2 characters and contain only letters');
            return;
        }

        if (!email.trim()) {
            toast.error('Email is required');
            return;
        }
        if (!validateEmail(email)) {
            toast.error('Please enter a valid email address');
            return;
        }

        if (!password) {
            toast.error('Password is required');
            return;
        }
        if (!validatePassword(password)) {
            toast.error('Password must be at least 8 characters with uppercase, lowercase, and number');
            return;
        }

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
            toast.success('Account confirmed. You can now log in.');
            navigate('/login');
        } catch (err) {
            toast.error(err.message);
        }
    };

    // Replace with your actual image URL
    const backgroundImageUrl = "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80";

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
            <Card className="w-full max-w-5xl overflow-hidden rounded-2xl shadow-xl border border-gray-200 bg-white flex flex-col md:flex-row min-h-[520px]">

                {/* Left Side: Green Gradient Section with Photo + Glossy Effect */}
                <div 
                    className="md:w-1/2 p-8 md:p-12 rounded-l-2xl flex flex-col justify-center text-white relative"
                    style={{
                        backgroundImage: `url(${backgroundImageUrl})`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        backgroundRepeat: 'no-repeat',
                    }}
                >
                    {/* Dark Overlay for Readability */}
                    <div className="absolute inset-0 bg-black bg-opacity-40"></div>
                    
                    {/* Glossy Shine Effect (Top-left highlight) */}
                    <div 
                        className="absolute inset-0 opacity-30"
                        style={{
                            background: `radial-gradient(circle at 20% 20%, rgba(255,255,255,0.4), transparent 40%)`
                        }}
                    ></div>

                    {/* Content */}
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

                {/* Right Side: Form Section */}
                <div className="md:w-1/2 p-8 md:p-12 rounded-r-2xl flex flex-col justify-center">
                    <div className="space-y-4">
                        <div className="w-24 h-24 bg-white bg-opacity-20 rounded-lg flex items-center justify-center mx-auto shadow-md mt-4">
                            <img
                                src={require("../assets/logo.png")} // Correct relative path from pages to assets
                                alt="Logo"
                                className="w-24 h-24 object-cover rounded-lg" // Rounded corners to match background
                                onError={(e) => {
                                    console.log('Logo failed to load, using fallback icon');
                                    if (e && e.target) {
                                        e.target.style.display = 'none';
                                        const fallback = document.getElementById('logo-fallback');
                                        if (fallback) {
                                            fallback.style.display = 'flex';
                                        }
                                    }
                                }}
                            />
                            {/* Fallback icon if logo fails to load */}
                            {/* <FaHome 
                                id="logo-fallback"
                                className="text-white text-3xl" 
                                style={{ display: 'none' }}
                            /> */}
                        </div>
                        
                        <h2 className="text-2xl font-bold text-gray-800 text-center">Create Account</h2>
                        <p className="text-gray-500 text-sm text-center mb-6">
                            Start your journey with us today.
                        </p>

                        {step === 1 ? (
                            <form onSubmit={handleSignUp} className="space-y-4">
                                {/* First Name & Last Name */}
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
                                            required
                                            placeholder=""
                                            className={`h-10 px-4 text-sm bg-gray-100 border-gray-300 text-gray-800 focus:ring-2 focus:ring-[#6D9773] focus:border-[#6D9773] rounded-lg ${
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
                                            required
                                            placeholder=""
                                            className={`h-10 px-4 text-sm bg-gray-100 border-gray-300 text-gray-800 focus:ring-2 focus:ring-[#6D9773] focus:border-[#6D9773] rounded-lg ${
                                                lastName && !validateName(lastName) ? 'border-red-500' : ''
                                            }`}
                                        />
                                    </div>
                                </div>

                                {/* Email */}
                                <div>
                                    <Label htmlFor="email" className="text-xs font-medium text-gray-600 uppercase block mb-1">
                                        Email
                                    </Label>
                                    <Input
                                        id="email"
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                        placeholder=""
                                        className={`h-10 px-4 text-sm bg-gray-100 border-gray-300 text-gray-800 focus:ring-2 focus:ring-[#6D9773] focus:border-[#6D9773] rounded-lg ${
                                            email && !validateEmail(email) ? 'border-red-500' : ''
                                        }`}
                                    />
                                </div>

                                {/* Password & Confirm Password */}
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
                                            required
                                            placeholder=""
                                            className="h-10 px-4 text-sm bg-gray-100 border-gray-300 text-gray-800 focus:ring-2 focus:ring-[#6D9773] focus:border-[#6D9773] rounded-lg"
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
                                            required
                                            placeholder=""
                                            className={`h-10 px-4 text-sm bg-gray-100 border-gray-300 text-gray-800 focus:ring-2 focus:ring-[#6D9773] focus:border-[#6D9773] rounded-lg ${
                                                confirmPassword && password !== confirmPassword ? 'border-red-500' : ''
                                            }`}
                                        />
                                    </div>
                                </div>

                                {/* ✅ Role Selection - Only Student & Owner */}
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
                                                        ? "bg-[#6D9773] hover:bg-[#5D8763] text-white"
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
                                    className="w-full h-10 bg-[#6D9773] hover:bg-[#5D8763] text-white font-medium text-sm rounded-lg transition-all mt-4"
                                >
                                    CREATE ACCOUNT
                                </Button>

                                <p className="text-center text-xs text-gray-500 mt-4">
                                    Already have an account?{' '}
                                    <Link to="/login" className="text-[#0C3B2E] hover:text-[#6D9773] font-medium">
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
                                        required
                                        placeholder=""
                                        className="h-10 px-4 text-sm bg-gray-100 border-gray-300 text-gray-800 focus:ring-2 focus:ring-[#6D9773] focus:border-[#6D9773] rounded-lg"
                                    />
                                </div>

                                <Button
                                    type="submit"
                                    className="w-full h-10 bg-[#6D9773] hover:bg-[#5D8763] text-white font-medium text-sm rounded-lg transition-all mt-4"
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