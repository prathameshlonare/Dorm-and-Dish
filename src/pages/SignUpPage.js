import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { signUp, confirmSignUp } from 'aws-amplify/auth';
import toast from 'react-hot-toast';
import { FaHome } from 'react-icons/fa';
import AuthLayout from '../components/auth/AuthLayout';

import { Label } from '../components/ui/label';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';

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
            toast.success('Account confirmed. You can now log in.');
            navigate('/login');
        } catch (err) {
            toast.error(err.message);
        }
    };

    return (
        <AuthLayout>
            <div className="w-full px-4 md:px-0 max-w-2xl mx-auto">
                <div className="text-center mb-10">
                    <FaHome size={40} className="mx-auto text-primary" />
                    <h2 className="text-3xl font-bold mt-3 text-gray-800">
                        {step === 1 ? "Create Your Account" : "Confirm Your Email"}
                    </h2>
                    <p className="text-base text-gray-500 mt-1">
                        {step === 1
                            ? "Sign up to get started with your student or owner profile."
                            : `We've sent a confirmation code to ${email}.`}
                    </p>
                </div>

                {step === 1 ? (
                    <form onSubmit={handleSignUp} className="space-y-6 text-base">
                        <div>
                            <Label htmlFor="role" className="text-base mb-1">I am a</Label>
                            <select
                                id="role"
                                value={role}
                                onChange={(e) => setRole(e.target.value)}
                                className="w-full h-12 px-4 border rounded-md text-base"
                            >
                                <option value="student">Student</option>
                                <option value="owner">Owner</option>
                            </select>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <Label htmlFor="firstName">First Name</Label>
                                <Input
                                    id="firstName"
                                    type="text"
                                    value={firstName}
                                    onChange={(e) => setFirstName(e.target.value)}
                                    required
                                    placeholder="ENTER FIRST NAME"
                                    className="h-12 px-4 text-base"
                                />
                            </div>

                            <div>
                                <Label htmlFor="lastName">Last Name</Label>
                                <Input
                                    id="lastName"
                                    type="text"
                                    value={lastName}
                                    onChange={(e) => setLastName(e.target.value)}
                                    required
                                    placeholder="ENTER LAST NAME"
                                    className="h-12 px-4 text-base"
                                />
                            </div>
                        </div>

                        <div>
                            <Label htmlFor="email">Email</Label>
                            <Input
                                id="email"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                placeholder="ENTER YOUR EMAIL"
                                className="h-12 px-4 text-base"
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <Label htmlFor="password">Password</Label>
                                <Input
                                    id="password"
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    minLength={8}
                                    placeholder="PASSWORD"
                                    className="h-12 px-4 text-base"
                                />
                            </div>

                            <div>
                                <Label htmlFor="confirmPassword">Confirm Password</Label>
                                <Input
                                    id="confirmPassword"
                                    type="password"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    required
                                    placeholder="CONFIRM PASSWORD"
                                    className="h-12 px-4 text-base"
                                />
                            </div>
                        </div>

                        <Button
                            type="submit"
                            className="w-full py-4 text-lg bg-primary text-white font-bold rounded-md shadow-md hover:bg-primary/90 transition-all"
                        >
                            SIGN UP
                        </Button>

                        <p className="text-center text-sm text-gray-500 mt-4">
                            Already have an account?{' '}
                            <Link to="/login" className="text-primary hover:text-primary/80 font-medium">
                                Login
                            </Link>
                        </p>
                    </form>
                ) : (
                    <form onSubmit={handleConfirmation} className="space-y-6 text-base">
                        <div>
                            <Label htmlFor="confirmationCode">Confirmation Code</Label>
                            <Input
                                id="confirmationCode"
                                type="text"
                                value={confirmationCode}
                                onChange={(e) => setConfirmationCode(e.target.value)}
                                required
                                placeholder="ENTER CODE"
                                className="h-12 px-4 text-base"
                            />
                        </div>

                        <Button
                            type="submit"
                            className="w-full py-4 text-lg bg-primary text-white font-bold rounded-md shadow-md hover:bg-primary/90 transition-all"
                        >
                            Confirm Account
                        </Button>
                    </form>
                )}
            </div>
        </AuthLayout>
    );
};

export default SignUpPage;
