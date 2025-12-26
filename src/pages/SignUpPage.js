import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { signUp, confirmSignUp, fetchAuthSession } from 'aws-amplify/auth';
import toast from 'react-hot-toast';
import { FaHome } from 'react-icons/fa';

// ✅ Shadcn UI Components
import { Button } from "../components/ui/button";
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card } from '../components/ui/card';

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
                        'given_name': firstName,
                        'family_name': lastName,
                        'custom:role': role,
                    },
                },
            });
            setStep(2);
        } catch (err) {
            toast.error(err.message);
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
                                        className="h-12 mt-1 px-4 text-base border-gray-300 focus:ring-2 focus:ring-green-500 focus:border-green-500"
                                    />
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
                                        className="h-12 mt-1 px-4 text-base border-gray-300 focus:ring-2 focus:ring-green-500 focus:border-green-500"
                                    />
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
                                    className="h-12 mt-1 px-4 text-base border-gray-300 focus:ring-2 focus:ring-green-500 focus:border-green-500"
                                />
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
                                        className="h-12 mt-1 px-4 text-base border-gray-300 focus:ring-2 focus:ring-green-500 focus:border-green-500"
                                    />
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