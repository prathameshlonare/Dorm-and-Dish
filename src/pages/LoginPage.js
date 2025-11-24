import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { signIn, fetchUserAttributes, signOut } from 'aws-amplify/auth';
import toast from 'react-hot-toast';
import { FaHome } from 'react-icons/fa';
import AuthLayout from '../components/auth/AuthLayout';
import { cn } from "../lib/utils";

// SHADCN UI Components
import { Button } from "../components/ui/button";
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';

const LoginPage = () => {
    const [userType, setUserType] = useState('student');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();

    const handleRoleSelect = (role) => setUserType(role);

    const handleLogin = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            await signIn({ username: email, password });
            const attributes = await fetchUserAttributes();
            const actualRole = attributes['custom:role'];

            if (actualRole !== userType) {
                await signOut();
                toast.error(`Login failed. You are registered as a '${actualRole}', not as a '${userType}'.`);
            } else {
                navigate(actualRole === 'admin' ? '/admin' : '/dashboard', { replace: true });
            }
        } catch (err) {
            toast.error(err.message || 'An error occurred during sign in.');
        } finally {
            setIsLoading(false);
        }
    };

    const loginButtonText = `LOGIN AS ${userType.toUpperCase()}`;

    return (
        <AuthLayout>
            <div className="w-full px-4 md:px-0">
                <div className="text-center mb-10">
                    <FaHome size={40} className="mx-auto text-primary" />
                    <h2 className="text-3xl font-bold mt-3 text-gray-800">Welcome Back!</h2>
                    <p className="text-base text-gray-500">
                        Let's find your perfect home away from home.
                    </p>
                </div>

                <form onSubmit={handleLogin} className="space-y-6 text-base">
                    <div>
                        <Label htmlFor="email" className="text-base mb-1">EMAIL</Label>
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

                    <div>
                        <div className="flex justify-between items-center mb-1">
                            <Label htmlFor="password" className="text-base">PASSWORD</Label>
                            <Link
                                to="/forgot-password"
                                className="text-sm text-primary hover:text-primary/80 font-medium"
                            >
                                Forgot password?
                            </Link>
                        </div>
                        <Input
                            id="password"
                            type="password"
                            placeholder="PASSWORD"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            className="h-12 px-4 text-base"
                        />
                    </div>

                    {/* Role Selection */}
                    <div className="flex justify-between border border-input p-1 rounded-lg bg-gray-50">
                        {['student', 'owner', 'admin'].map(role => (
                            <Button
                                key={role}
                                type="button"
                                variant={userType === role ? 'default' : 'ghost'}
                                className={cn(
                                    "w-1/3 py-3 text-base font-semibold rounded-md transition-all",
                                    userType === role
                                        ? 'bg-primary hover:bg-primary/90 text-white'
                                        : 'text-gray-600 hover:bg-gray-200'
                                )}
                                onClick={() => handleRoleSelect(role)}
                            >
                                {role.charAt(0).toUpperCase() + role.slice(1)}
                            </Button>
                        ))}
                    </div>

                    {/* Submit Button */}
                    <Button
                        type="submit"
                        className="w-full py-4 text-lg bg-primary text-white font-bold rounded-md shadow-md hover:bg-primary/90 transition-all uppercase disabled:opacity-50"
                        disabled={isLoading}
                    >
                        {isLoading ? 'LOGGING IN...' : loginButtonText}
                    </Button>

                    {/* Signup */}
                    <p className="text-center text-sm text-gray-500 mt-4">
                        Don't have an account?{' '}
                        <Link
                            to="/signup"
                            className="text-primary hover:text-primary/80 font-medium"
                        >
                            Sign up
                        </Link>
                    </p>
                </form>
            </div>
        </AuthLayout>
    );
};

export default LoginPage;
