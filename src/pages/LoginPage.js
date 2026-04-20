import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { signIn, fetchUserAttributes, signOut, signUp, resendSignUpCode, confirmSignUp } from "@aws-amplify/auth";
import { toast } from "sonner";
import { FaHome } from "react-icons/fa";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Card } from "../components/ui/card";
import loginImage from "../assets/login.jpg";

const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

const getFriendlyAuthError = (err) => {
    const code = err.name || err.code || "";
    const msg = (err.message || "").toLowerCase();
    if (code === "UserNotFoundException" || msg.includes("user does not exist")) {
        return "No account found with this email. Please sign up first.";
    }
    if (code === "NotAuthorizedException" || msg.includes("incorrect username or password")) {
        return "Incorrect email or password. Please try again.";
    }
    if (code === "UserNotConfirmedException" || msg.includes("user is not confirmed")) {
        return "Your account is not confirmed. Please check your email for the confirmation code.";
    }
    if (msg.includes("password attempts exceeded") || msg.includes("limit exceeded")) {
        return "Too many failed attempts. Please wait a moment and try again.";
    }
    if (code === "TooManyRequestsException") {
        return "Too many requests. Please wait and try again.";
    }
    return err.message || "An error occurred during sign in. Please try again.";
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

const LoginPage = () => {
    const [userType, setUserType] = useState("student");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [showResendButton, setShowResendButton] = useState(false);
    const [resendEmail, setResendEmail] = useState("");
    const [confirmationCode, setConfirmationCode] = useState("");
    const [isConfirming, setIsConfirming] = useState(false);
    const [isResending, setIsResending] = useState(false);
    const [logoFailed, setLogoFailed] = useState(false);
    const navigate = useNavigate();

    const handleRoleSelect = (role) => setUserType(role);

    const handleResendConfirmation = async () => {
        if (!resendEmail.trim()) {
            toast.error("Email is required to resend confirmation code.");
            return;
        }
        if (!validateEmail(resendEmail)) {
            toast.error("Please enter a valid email address.");
            return;
        }

        setIsResending(true);
        try {
            await resendSignUpCode({ username: resendEmail });
            toast.success("Confirmation code resent! Check your email and enter the code below.");
            setConfirmationCode(""); // Clear old code
        } catch (err) {
            if (err.name === "UserNotFoundException") {
                toast.error("No account found with this email. Please sign up first.");
            } else if (err.name === "NotAuthorizedException" || err.message?.includes("already confirmed")) {
                toast.info("This account is already confirmed. Please log in.");
                setShowResendButton(false);
            } else {
                toast.error(getFriendlyAuthError(err));
            }
        } finally {
            setIsResending(false);
        }
    };

    const handleConfirmation = async (e) => {
        e.preventDefault();
        if (!confirmationCode.trim()) {
            toast.error("Please enter the confirmation code.");
            return;
        }
        setIsConfirming(true);
        try {
            await confirmSignUp({
                username: resendEmail,
                confirmationCode
            });
            toast.success("Account confirmed! You can now log in.");
            // Reset and hide confirmation UI
            setShowResendButton(false);
            setConfirmationCode("");
        } catch (err) {
            toast.error(getFriendlyConfirmError(err));
        } finally {
            setIsConfirming(false);
        }
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        toast.dismiss();

        if (!email.trim()) {
            toast.error("Email is required.");
            return;
        }
        if (!validateEmail(email)) {
            toast.error("Please enter a valid email address.");
            return;
        }
        if (!password) {
            toast.error("Password is required.");
            return;
        }

        setIsLoading(true);
        try {
            const signInResult = await signIn({ username: email, password });
            // Handle unconfirmed user — multiple possible nextStep values
            if (!signInResult.isSignedIn) {
                const nextStep = signInResult.nextStep;
                const hasCodeDelivery = nextStep?.codeDeliveryDetails || signInResult.codeDeliveryDetails;

                // Unconfirmed email scenarios: CONFIRM_SIGN_UP step OR any response with code delivery details
                if (nextStep?.signInStep === 'CONFIRM_SIGN_UP' || hasCodeDelivery) {
                    toast.error("Your account is not confirmed. Please check your email for the confirmation code.");
                    setShowResendButton(true);
                    setResendEmail(email);
                    setConfirmationCode(""); // Clear any old code
                } else {
                    // Other nextSteps (MFA, TOTP, new password required, etc.)
                    toast.error(`Authentication step required: ${nextStep?.signInStep || nextStep}. Please complete the sign-in process.`);
                    setShowResendButton(false);
                }
                setIsLoading(false);
                return;
            }

            // Only proceed if sign-in fully completed
            if (signInResult.isSignedIn) {
                const attributes = await fetchUserAttributes();
                const actualRole = attributes["custom:role"];

                if (actualRole !== userType) {
                    await signOut();
                    toast.error(
                        `You are registered as '${actualRole}', not '${userType}'. Please select the correct role.`,
                    );
                } else {
                    toast.success("Login successful!");
                    navigate(actualRole === "admin" ? "/homepage" : "/homepage", {
                        replace: true,
                    });
                }
            }
        } catch (err) {
            console.error("Login error:", err);
            const errorMessage = getFriendlyAuthError(err);
            toast.error(errorMessage);
            // Show resend button only if error indicates unconfirmed user
            if (err.name === "UserNotConfirmedException" || err.message?.includes("user is not confirmed") || err.message?.includes("not confirmed")) {
                setShowResendButton(true);
                setResendEmail(email);
            } else {
                setShowResendButton(false);
            }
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
                                    className={`h-10 px-4 text-sm bg-gray-100 text-gray-800 placeholder-gray-500 rounded-lg ${
                                        email && !validateEmail(email) ? 'border-red-500 focus:border-red-500' : 'border-gray-300'
                                    }`}
                                />
                                {email && !validateEmail(email) && (
                                    <p className="text-xs text-red-500 mt-1">Please enter a valid email address</p>
                                )}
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
                                {!password && email && (
                                    <p className="text-xs text-amber-500 mt-1">Password is required to login</p>
                                )}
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
                                  {isLoading ? (
                                      <>
                                          <span className="mr-2 h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                          Signing In...
                                      </>
                                  ) : loginButtonText}
                              </Button>

                              {showResendButton && (
                                  <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                                      <p className="text-sm text-blue-800 mb-3">
                                          Your account is not confirmed. Enter the code from your email below, or request a new one.
                                      </p>

                                      {/* Confirmation code entry */}
                                      <div className="flex gap-2 mb-2">
                                          <Input
                                              id="confirmation-code"
                                              type="text"
                                              placeholder="Enter 6-digit confirmation code"
                                              value={confirmationCode}
                                              onChange={(e) => setConfirmationCode(e.target.value)}
                                              className="h-10 px-4 text-sm bg-white border-gray-300 text-gray-800 placeholder-gray-500 rounded-lg"
                                              maxLength={6}
                                          />
                                          <Button
                                              onClick={handleConfirmation}
                                              disabled={isConfirming || !confirmationCode.trim()}
                                              className="h-10 px-6 font-medium text-sm rounded-lg whitespace-nowrap"
                                          >
                                              {isConfirming ? (
                                                  <>
                                                      <span className="mr-2 h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                                      Confirming...
                                                  </>
                                              ) : "Confirm"}
                                          </Button>
                                      </div>

                                      {/* Resend link */}
                                      <div className="text-center">
                                          <button
                                              type="button"
                                              onClick={handleResendConfirmation}
                                              disabled={isResending || isConfirming}
                                              className="text-xs text-blue-600 hover:text-blue-800 font-medium underline disabled:opacity-50 disabled:cursor-not-allowed"
                                          >
                                              {isResending ? "Sending new code..." : "Didn't receive the code? Click to resend"}
                                          </button>
                                      </div>
                                  </div>
                              )}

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
