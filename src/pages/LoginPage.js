import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { signIn, fetchUserAttributes, signOut } from "aws-amplify/auth";
import { toast } from "sonner";
// ... (all your other imports remain the same)
import { FaHome } from "react-icons/fa";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Card } from "../components/ui/card";

const LoginPage = () => {
    // --- Existing State and Functions (Unchanged) ---
    const [userType, setUserType] = useState("student");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [isLoading, setIsLoading] = useState(false);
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
    // --- End of State and Functions ---

    const loginButtonText = `LOGIN AS ${userType.toUpperCase()}`;

    // Replace with your actual image URL
    const backgroundImageUrl =
        // "https://static.vecteezy.com/system/resources/previews/032/718/376/non_2x/simple-and-bright-room-for-two-students-in-a-student-dormitory-ai-generative-photo.jpg";
        // "https://plus.unsplash.com/premium_photo-1725667823411-2e4c5aa2ccaf?q=80&w=1471&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D";
        // "https://cdn.itsoverflowing.com/wp-content/uploads/2024/12/Minimalist-Design-2.jpg";
        // "https://cdn.discordapp.com/attachments/1351548932186181632/1462741759284215839/177cf0304237a0e01f58f1602a7f62f2.jpg?ex=696f4beb&is=696dfa6b&hm=412499c59bac1259323160d3248c2c9f7e9ec96156672cb1b15032f703d7c53a&";
         "https://dreamimaginations.com/wp-content/uploads/2024/08/A-Tidy-Contemporary-Dorm-Room-Interior.jpg";

    // ✨ NEW REVERSED GRADIENT: Light on LEFT → Dark on RIGHT
    const gradientBackgroundStyle = {
        background: `linear-gradient(135deg, #A9BA9D 0%, #7F9C7F 25%, #547E61 50%, #2A6043 75%, #004225 100%)`,
    };

    // Subtle glossy overlay that complements the new green theme
    const glossyOverlayStyle = {
        background: `linear-gradient(135deg, rgba(255, 255, 255, 0.05), rgba(255, 255, 255, 0.01))`,
    };

    return (
        <div
            className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden"
            style={gradientBackgroundStyle}
        >
            {/* Subtle Glossy Overlay */}
            <div
                className="absolute inset-0 pointer-events-none"
                style={glossyOverlayStyle}
            ></div>

            {/* Rest of your existing JSX remains unchanged */}
            <Card className="w-full max-w-5xl overflow-hidden rounded-2xl shadow-xl border border-gray-200 bg-white flex flex-col md:flex-row">
                {/* Left Side: Green Gradient Section with Photo + Glossy Effect */}
                <div
                    className="md:w-1/2 p-8 md:p-12 rounded-l-2xl flex flex-col justify-center text-white relative"
                    style={{
                        backgroundImage: `url(${backgroundImageUrl})`,
                        backgroundSize: "cover",
                        backgroundPosition: "center",
                        backgroundRepeat: "no-repeat",
                    }}
                >
                    {/* Dark Overlay for Readability */}
                    <div className="absolute inset-0 bg-black bg-opacity-40"></div>

                    {/* Glossy Shine Effect (Top-left highlight) */}
                    <div
                        className="absolute inset-0 opacity-30"
                        style={{
                            background: `radial-gradient(circle at 20% 20%, rgba(255,255,255,0.4), transparent 40%)`,
                        }}
                    ></div>

                    {/* Content */}
                    <div className="flex flex-col justify-end h-full relative z-10 pb-12">
                        {/* Text - Bottom */}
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

                {/* Right Side: White Form Section - Merged with Green Part */}
                <div className="md:w-1/2 p-8 md:p-12 rounded-r-2xl flex flex-col justify-center">
                    <div className="space-y-8">
                        {/* Logo/Icon */}
                        <div className="w-24 h-24 bg-white bg-opacity-20 rounded-lg flex items-center justify-center mx-auto shadow-md mt-4">
                            <img
                                src={require("../assets/logo.png")}
                                alt="Logo"
                                className="w-24 h-24 object-cover rounded-lg"
                                onError={(e) => {
                                    console.log("Logo failed to load, using fallback icon");
                                    if (e && e.target) {
                                        e.target.style.display = "none";
                                        const fallback = document.getElementById("logo-fallback");
                                        if (fallback) {
                                            fallback.style.display = "flex";
                                        }
                                    }
                                }}
                            />
                        </div>

                        <h2 className="text-2xl font-bold text-gray-800 text-center">
                            Welcome Back!
                        </h2>
                        <p className="text-gray-500 text-sm text-center mb-6">
                            Let's find your perfect home away from home.
                        </p>

                        <form onSubmit={handleLogin} className="space-y-8">
                            {/* Email Field */}
                            <div>
                                <Label
                                    htmlFor="email"
                                    className="text-xs font-medium text-gray-600 block mb-1 uppercase"
                                >
                                    Email
                                </Label>
                                <Input
                                    id="email"
                                    type="email"
                                    placeholder="Enter your Email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                    className="h-10 px-4 text-sm bg-gray-100 border-gray-300 text-gray-800 placeholder-gray-500 focus:ring-2 focus:ring-[#A1CB9A] focus:border-[#A1CB9A] rounded-lg"
                                />
                            </div>

                            {/* Password Field */}
                            <div>
                                <div className="flex justify-between items-center mb-1">
                                    <Label
                                        htmlFor="password"
                                        className="text-xs font-medium text-gray-600 uppercase"
                                    >
                                        Password
                                    </Label>
                                    <Link
                                        to="/forgot-password"
                                        className="text-xs text-[#496D42] hover:text-[#619158] font-medium"
                                    >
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
                                    className="h-10 px-4 text-sm bg-gray-100 border-gray-300 text-gray-800 placeholder-gray-500 focus:ring-2 focus:ring-[#A1CB9A] focus:border-[#A1CB9A] rounded-lg"
                                />
                            </div>

                            {/* Role Selection */}
                            <div className="mt-4">
                                <div className="grid grid-cols-3 gap-2">
                                    {["student", "owner", "admin"].map((role) => (
                                        <Button
                                            key={role}
                                            type="button"
                                            variant={userType === role ? "default" : "outline"}
                                            className={`h-10 text-xs font-medium capitalize rounded-lg transition-all ${userType === role
                                                    ? "bg-[#A1CB9A] hover:bg-[#7BAB6F] text-white"
                                                    : "bg-white text-gray-600 border-gray-300 hover:bg-gray-50"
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
                                className="w-full h-10 bg-[#A1CB9A] hover:bg-[#7BAB6F] text-white font-medium text-sm rounded-lg transition-all disabled:opacity-70 mt-4"
                            >
                                {isLoading ? "Signing In..." : loginButtonText}
                            </Button>

                            {/* Signup Link */}
                            <p className="text-center text-xs text-gray-500 mt-4">
                                Don't have an account?{" "}
                                <Link
                                    to="/signup"
                                    className="text-[#496D42] hover:text-[#619158] font-medium"
                                >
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
