import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { signIn, fetchUserAttributes, signOut } from "aws-amplify/auth";
import { toast } from "sonner";
import { FaHome } from "react-icons/fa";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Card } from "../components/ui/card";
import loginImage from "../assets/login.jpg";

const LoginPage = () => {
    const [userType, setUserType] = useState("student");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [logoFailed, setLogoFailed] = useState(false);
    const navigate = useNavigate();

    const handleRoleSelect = (role) => setUserType(role);

    const handleLogin = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            await signIn({ username: email, password });
            const attributes = await fetchUserAttributes();
            const actualRole = attributes["custom:role"];

            if (actualRole !== userType) {
                await signOut();
                toast.error(
                    `Login failed. You are registered as a '${actualRole}', not as a '${userType}'.`,
                );
            } else {
                navigate(actualRole === "admin" ? "/homepage" : "/homepage", {
                    replace: true,
                });
            }
        } catch (err) {
            toast.error(err.message || "An error occurred during sign in.");
        } finally {
            setIsLoading(false);
        }
    };

    const loginButtonText = `LOGIN AS ${userType.toUpperCase()}`;
    const backgroundImageUrl = loginImage;

    return (
        <div
            className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden"
            style={{ background: "linear-gradient(135deg, #A9BA9D 0%, #7F9C7F 25%, #547E61 50%, #2A6043 75%, #004225 100%)" }}
        >
            <div className="absolute inset-0 pointer-events-none bg-gradient-to-br from-white/[0.05] to-white/[0.01]" />

            <Card className="w-full max-w-5xl overflow-hidden rounded-2xl shadow-xl border border-gray-200 bg-white flex flex-col md:flex-row py-0">
                <div
                    className="md:w-1/2 relative flex flex-col justify-end rounded-l-2xl overflow-hidden bg-cover bg-center bg-no-repeat"
                    style={{ backgroundImage: `url(${backgroundImageUrl})`, minHeight: "400px" }}
                >
                    <div className="absolute inset-0 bg-black/50" />
                    <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.4),transparent_40%)]" />

                    <div className="relative z-10 p-8 md:p-10 text-white">
                        <div>
                            <h1 className="text-3xl md:text-4xl font-bold leading-tight tracking-tight">
                                Find Your
                                <br />
                                Perfect Student
                                <br />
                                Accommodation
                            </h1>
                            <p className="text-sm md:text-base opacity-90 mt-4">
                                The simplest way to discover rooms and mess services near your
                                university.
                            </p>
                        </div>
                    </div>
                </div>

                <div className="md:w-1/2 p-8 md:p-12 rounded-r-2xl flex flex-col justify-center">
                    <div className="space-y-8">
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

                        <h2 className="text-2xl font-bold text-gray-800 text-center">
                            Welcome Back!
                        </h2>
                        <p className="text-muted-foreground text-sm text-center mb-6">
                            Let's find your perfect home away from home.
                        </p>

                        <form onSubmit={handleLogin} className="space-y-8">
                            <div>
                                <Label htmlFor="email" className="text-xs font-medium text-gray-600 block mb-1 uppercase">
                                    Email
                                </Label>
                                <Input
                                    id="email"
                                    type="email"
                                    placeholder="Enter your Email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                    className="h-10 px-4 text-sm bg-gray-100 border-gray-300 text-gray-800 placeholder-gray-500 rounded-lg"
                                />
                            </div>

                            <div>
                                <div className="flex justify-between items-center mb-1">
                                    <Label htmlFor="password" className="text-xs font-medium text-gray-600 uppercase">
                                        Password
                                    </Label>
                                    <Link to="/forgot-password" className="text-xs text-primary hover:text-primary/80 font-medium">
                                        Forgot password?
                                    </Link>
                                </div>
                                <Input
                                    id="password"
                                    type="password"
                                    placeholder="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    className="h-10 px-4 text-sm bg-gray-100 border-gray-300 text-gray-800 placeholder-gray-500 rounded-lg"
                                />
                            </div>

                            <div className="mt-4">
                                <div className="grid grid-cols-3 gap-2">
                                    {["student", "owner", "admin"].map((role) => (
                                        <Button
                                            key={role}
                                            type="button"
                                            variant={userType === role ? "default" : "outline"}
                                            className="h-10 text-xs font-medium capitalize rounded-lg"
                                            onClick={() => handleRoleSelect(role)}
                                        >
                                            {role}
                                        </Button>
                                    ))}
                                </div>
                            </div>

                            <Button
                                type="submit"
                                disabled={isLoading}
                                className="w-full h-10 font-medium text-sm rounded-lg mt-4"
                            >
                                {isLoading ? "Signing In..." : loginButtonText}
                            </Button>

                            <p className="text-center text-xs text-muted-foreground mt-4">
                                Don't have an account?{" "}
                                <Link to="/signup" className="text-primary hover:text-primary/80 font-medium">
                                    Sign up
                                </Link>
                            </p>
                        </form>
                    </div>
                </div>
            </Card>
        </div>
    );
};

export default LoginPage;
