import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { signIn, fetchUserAttributes, signOut } from 'aws-amplify/auth';
import toast from 'react-hot-toast';
import { FaHome } from 'react-icons/fa';
import { Button } from "../components/ui/button";
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card } from '../components/ui/card';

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
        <div className="min-h-screen flex items-center justify-center bg-[#F5F2E8] p-4">
            {/* ✅ Beige Background from ProfileCompletePage */}
            <Card className="w-full max-w-4xl p-6 md:p-8 bg-white shadow-xl rounded-2xl border-0 flex flex-col md:flex-row gap-8">

                {/* Left Side: Image Placeholder */}
                <div className="md:w-1/2 flex flex-col justify-center items-center p-6 md:p-8">
                    <div className="w-32 h-32 md:w-48 md:h-48 rounded-full bg-green-100 flex items-center justify-center mb-4">
                        <FaHome size={48} className="text-green-600" />
                    </div>
                    <h2 className="text-2xl md:text-3xl font-bold text-gray-800 text-center">Welcome Back!</h2>
                    <p className="text-base text-gray-600 mt-2 text-center">
                        Let's find your perfect home away from home.
                    </p>
                </div>

                {/* Right Side: Login Form */}
                <div className="md:w-1/2">
                    <form onSubmit={handleLogin} className="space-y-6">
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

                        <div>
                            <div className="flex justify-between items-center">
                                <Label htmlFor="password" className="text-base font-medium text-gray-700">
                                    PASSWORD
                                </Label>
                                <Link
                                    to="/forgot-password"
                                    className="text-sm text-green-600 hover:text-green-700 font-medium"
                                >
                                    Forgot password?
                                </Link>
                            </div>
                            <Input
                                id="password"
                                type="password"
                                placeholder="Enter password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                className="h-12 mt-1 px-4 text-base border-gray-300 focus:ring-2 focus:ring-green-500 focus:border-green-500"
                            />
                        </div>

                        {/* Role Selection - Shadcn Styled */}
                        <div className="mt-2">
                            <Label className="text-base font-medium text-gray-700 mb-2 block">
                                LOGIN AS
                            </Label>
                            <div className="grid grid-cols-3 gap-2">
                                {['student', 'owner', 'admin'].map((role) => (
                                    <Button
                                        key={role}
                                        type="button"
                                        variant={userType === role ? "default" : "outline"}
                                        className={`h-12 text-base font-medium capitalize ${userType === role
                                                ? "bg-green-600 hover:bg-green-700 text-white"
                                                : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
                                            }`}
                                        onClick={() => handleRoleSelect(role)}
                                    >
                                        {role}
                                    </Button>
                                ))}
                            </div>
                        </div>

                        {/* Submit Button */}
                        <Button
                            type="submit"
                            disabled={isLoading}
                            className="w-full h-12 bg-green-600 hover:bg-green-700 text-white font-bold text-base rounded-lg transition-all disabled:opacity-50"
                        >
                            {isLoading ? 'Logging In...' : loginButtonText}
                        </Button>

                        {/* Signup Link */}
                        <p className="text-center text-sm text-gray-600 mt-4">
                            Don't have an account?{' '}
                            <Link to="/signup" className="text-green-600 hover:text-green-700 font-medium">
                                Sign up
                            </Link>
                        </p>
                    </form>
                </div>
            </Card>
        </div>
    );
};

export default LoginPage;