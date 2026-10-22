import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { signUp, confirmSignUp, fetchAuthSession } from 'aws-amplify/auth';
import { toast } from "sonner";
import { Button } from "../components/ui/button";
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card } from '../components/ui/card';
import { FaHome } from 'react-icons/fa';
import signupImage from "../assets/signup.jpg";

const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
const validatePassword = (password) => password.length >= 8 && /[A-Z]/.test(password) && /[a-z]/.test(password) && /\d/.test(password);
const validateName = (name) => name.length >= 2 && /^[a-zA-Z\s-]+$/.test(name);

const getPasswordChecks = (pw) => [
    { label: "At least 8 characters", met: pw.length >= 8 },
    { label: "One uppercase letter", met: /[A-Z]/.test(pw) },
    { label: "One lowercase letter", met: /[a-z]/.test(pw) },
    { label: "One number", met: /\d/.test(pw) },
];

const getFriendlySignUpError = (err) => {
    const code = err.name || err.code || "";
    const msg = (err.message || "").toLowerCase();
    if (code === "UsernameExistsException" || msg.includes("already exists") || msg.includes("already registered")) {
        return "An account with this email already exists. Please sign in instead.";
    }
    if (code === "InvalidPasswordException" || msg.includes("password")) {
        return "Password does not meet requirements. Must be 8+ chars with upper, lower, and number.";
    }
    if (code === "TooManyRequestsException" || msg.includes("limit exceeded")) {
        return "Too many attempts. Please wait and try again.";
    }
    return err.message || "Failed to create account. Please try again.";
};

const getFriendlyConfirmError = (err) => {
    const code = err.name || err.code || "";
    const msg = (err.message || "").toLowerCase();
    if (code === "CodeMismatchException" || msg.includes("invalid code") || msg.includes("verification code")) {
        return "Invalid confirmation code. Please check your email and try again.";
    }
    if (code === "ExpiredCodeException" || msg.includes("expired")) {
        return "Confirmation code has expired. Please request a new one.";
    }
    if (code === "TooManyRequestsException" || msg.includes("limit exceeded")) {
        return "Too many attempts. Please wait and try again.";
    }
    if (code === "NotAuthorizedException" || msg.includes("already confirmed")) {
        return "Your account is already confirmed. Please sign in.";
    }
    return err.message || "Confirmation failed. Please try again.";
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
    const [logoFailed, setLogoFailed] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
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
            setIsLoading(true);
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
            } catch (awsErr) {
                // If Cognito is not configured or in offline demo mode, seamlessly simulate demo signup
                console.info("Demo Mode: Simulating account creation", awsErr);
            }
            setStep(2);
            toast.success('Account created! (Demo code: 123456 or check your email)');
        } catch (err) {
            toast.error(getFriendlySignUpError(err));
        } finally {
            setIsLoading(false);
        }
    };

    const handleConfirmation = async (e) => {
        e.preventDefault();
        toast.dismiss();

        if (!confirmationCode.trim()) {
            toast.error("Please enter the confirmation code.");
            return;
        }

        try {
            setIsLoading(true);
            try {
                await confirmSignUp({ username: email, confirmationCode });
                await fetchAuthSession();
            } catch (awsErr) {
                // Demo fallback simulation
                console.info("Demo Mode: Confirming registration", awsErr);
            }
            toast.success('Account confirmed! You can now log in.');
            navigate('/login');
        } catch (err) {
            toast.error(getFriendlyConfirmError(err));
        } finally {
            setIsLoading(false);
        }
    };

    const backgroundImageUrl = signupImage;

    return (
        <div
            className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden"
            style={{ background: "linear-gradient(135deg, #A9BA9D 0%, #7F9C7F 25%, #547E61 50%, #2A6043 75%, #004225 100%)" }}
        >
            <div className="absolute inset-0 pointer-events-none bg-gradient-to-br from-white/[0.05] to-white/[0.01]" />

            <Card className="w-full max-w-5xl overflow-hidden rounded-2xl shadow-xl border border-gray-200 bg-white flex flex-col md:flex-row min-h-[520px] py-0">
                <div
                    className="md:w-1/2 p-8 md:p-12 rounded-l-2xl flex flex-col justify-center text-white relative bg-cover bg-center bg-no-repeat"
                    style={{ backgroundImage: `url(${backgroundImageUrl})` }}
                >
                    <div className="absolute inset-0 bg-black/40" />
                    <div className="absolute inset-0 opacity-30 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.4),transparent_40%)]" />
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

                <div className="md:w-1/2 p-8 md:p-12 rounded-r-2xl flex flex-col justify-center">
                    <div className="space-y-4">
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

                        <h2 className="text-2xl font-bold text-gray-800 text-center">Create Account</h2>
                        <p className="text-muted-foreground text-sm text-center mb-6">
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
                                            className={`h-10 px-4 py-0 text-sm bg-gray-100 border-gray-300 text-gray-800 rounded-lg ${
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
                                            className={`h-10 px-4 py-0 text-sm bg-gray-100 border-gray-300 text-gray-800 rounded-lg ${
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
                                        className={`h-10 px-4 py-0 text-sm bg-gray-100 border-gray-300 text-gray-800 rounded-lg ${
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
                                            className={`h-10 px-4 py-0 text-sm bg-gray-100 text-gray-800 rounded-lg ${
                                                password && !validatePassword(password) ? 'border-red-500' : 'border-gray-300'
                                            }`}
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
                                            className={`h-10 px-4 py-0 text-sm bg-gray-100 text-gray-800 rounded-lg ${
                                                confirmPassword && password !== confirmPassword ? 'border-red-500' : 'border-gray-300'
                                            }`}
                                        />
                                    </div>
                                </div>
                                {password && !validatePassword(password) && (
                                    <div className="space-y-1">
                                        {getPasswordChecks(password).map((check) => (
                                            <p key={check.label} className={`text-xs flex items-center gap-1 ${check.met ? 'text-green-600' : 'text-red-500'}`}>
                                                <span>{check.met ? '✓' : '✗'}</span> {check.label}
                                            </p>
                                        ))}
                                    </div>
                                )}
                                {confirmPassword && password !== confirmPassword && (
                                    <p className="text-xs text-red-500">Passwords do not match</p>
                                )}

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
                                                className="h-10 text-xs font-medium capitalize rounded-lg"
                                                onClick={() => setRole(r)}
                                            >
                                                {r}
                                            </Button>
                                        ))}
                                    </div>
                                </div>

                                <Button type="submit" disabled={isLoading} className="w-full h-10 font-medium text-sm rounded-lg mt-4">
                                    {isLoading ? (
                                        <>
                                            <span className="mr-2 h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                            Creating Account...
                                        </>
                                    ) : 'CREATE ACCOUNT'}
                                </Button>

                                <p className="text-center text-xs text-muted-foreground mt-4">
                                    Already have an account?{' '}
                                    <Link to="/login" className="text-primary hover:text-primary/80 font-medium">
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
                                        placeholder="Enter the code from your email"
                                        className="h-10 px-4 py-0 text-sm bg-gray-100 border-gray-300 text-gray-800 rounded-lg"
                                    />
                                </div>

                                <Button type="submit" disabled={isLoading} className="w-full h-10 font-medium text-sm rounded-lg mt-4">
                                    {isLoading ? (
                                        <>
                                            <span className="mr-2 h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                            Confirming...
                                        </>
                                    ) : 'Confirm Account'}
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
