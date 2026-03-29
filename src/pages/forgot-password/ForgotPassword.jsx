import { useState, useContext } from "react";
import { useNavigate, Link } from "react-router-dom";
import { FcGoogle } from "react-icons/fc";
import { FaApple, FaFacebookF } from "react-icons/fa";
import navbrandImg from "../../assets/navbrand-img/300Asset 3@54x.webp";

import Swal from "sweetalert2";
import { authContext } from "../../all-contextApi/auth-context/AuthProviderFirebase";

const ForgotPassword = () => {
    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const navigate = useNavigate();
    const { forgotPassword, signInWithGoogle } = useContext(authContext); // ✅ Context থেকে ফাংশন নিন
    const [googleLoading, setGoogleLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        if (!email) {
            setError("Please enter your email address.");
            setLoading(false);
            return;
        }

        try {
            await forgotPassword(email);

            // Success message
            Swal.fire({
                icon: "success",
                title: "Password Reset Email Sent!",
                html: `
                    <p>We've sent a password reset link to:</p>
                    <p><strong>${email}</strong></p>
                    <p>Please check your email and follow the instructions to reset your password.</p>
                `,
                confirmButtonText: "OK",
                confirmButtonColor: "#3B82F6",
            }).then(() => {
                navigate("/sign-in");
            });

        } catch (err) {
            (err);
            setError(err.message || "Something went wrong. Please try again.");

            // Show error alert
            Swal.fire({
                icon: "error",
                title: "Failed to Send Reset Email",
                text: err.message || "Something went wrong. Please try again.",
                confirmButtonText: "OK",
                confirmButtonColor: "#EF4444",
            });
        } finally {
            setLoading(false);
        }
    };

    // Google Sign-In হ্যান্ডলার
    const handleGoogleSignIn = async () => {
        setGoogleLoading(true);
        try {
            await signInWithGoogle();

            Swal.fire({
                icon: "success",
                title: "Successfully Signed In!",
                text: "You have been successfully signed in with Google.",
                confirmButtonText: "OK",
                confirmButtonColor: "#3B82F6",
            }).then(() => {
                navigate("/");
            });

        } catch (error) {
            console.error("Google Sign-In error:", error);

            let errorMessage = "Failed to sign in with Google. Please try again.";

            if (error.message.includes("popup was closed")) {
                errorMessage = "Sign-in was cancelled. Please try again.";
            } else if (error.message.includes("popup blocked")) {
                errorMessage = "Popup was blocked. Please allow popups for this site and try again.";
            }

            Swal.fire({
                icon: "error",
                title: "Sign-In Failed",
                text: errorMessage,
                confirmButtonText: "OK",
                confirmButtonColor: "#EF4444",
            });
        } finally {
            setGoogleLoading(false);
        }
    };

    // Apple Sign-In হ্যান্ডলার
    const handleAppleSignIn = () => {
        Swal.fire({
            icon: "info",
            title: "Coming Soon",
            text: "Apple Sign-In will be available soon.",
            confirmButtonText: "OK",
            confirmButtonColor: "#3B82F6",
        });
    };

    // Facebook Sign-In হ্যান্ডলার
    const handleFacebookSignIn = () => {
        Swal.fire({
            icon: "info",
            title: "Coming Soon",
            text: "Facebook Sign-In will be available soon.",
            confirmButtonText: "OK",
            confirmButtonColor: "#3B82F6",
        });
    };

    return (
        <div className="min-h-screen flex items-start justify-center bg-gray-50">
            <div className="flex flex-row items-start min-w-full">
                <div className="for_bg_singUp hidden md:block"></div>
                <div className="w-full md:w-2/5 bg-white pb-5 shadow-sm rounded-lg px-8 border border-gray-200">
                    {/* Logo */}
                    <div className="flex justify-center">
                        <img src={navbrandImg} alt="zylowhub Logo" className="h-40" />
                    </div>

                    <h2 className="text-center text-2xl font-semibold mb-4">
                        Reset Your Password
                    </h2>

                    <p className="text-sm text-gray-600 text-center mb-6">
                        Enter your email address and we'll send you a link to reset your password.
                    </p>

                    <form onSubmit={handleSubmit}>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Enter Your Registered Email <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="email"
                            placeholder="Enter your email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full border border-gray-300 rounded-md px-3 py-2 mb-4 focus:outline-none focus:ring-1 focus:ring-blue-500"
                            required
                        />

                        {error && (
                            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
                                <p className="text-red-600 text-sm">{error}</p>
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className={`w-full bg-blue-500 text-white font-medium rounded-md py-2 hover:bg-blue-600 transition ${loading ? "opacity-50 cursor-not-allowed" : ""
                                }`}
                        >
                            {loading ? "Sending Reset Link..." : "Send Reset Link"}
                        </button>

                        <div className="text-center mt-4">
                            <Link
                                to={"/sign-in"}
                                className="text-blue-500 hover:text-blue-600 text-sm font-medium"
                            >
                                ← Back to Sign In
                            </Link>
                        </div>
                    </form>

                    {/* Divider */}
                    <div className="flex items-center my-5">
                        <div className="flex-1 border-t border-gray-300"></div>
                        <span className="px-3 text-gray-500 text-sm">OR</span>
                        <div className="flex-1 border-t border-gray-300"></div>
                    </div>

                    {/* Social Buttons */}
                    <div className="space-y-3">
                        <button
                            onClick={handleGoogleSignIn}
                            disabled={googleLoading}
                            className="w-full flex items-center justify-center gap-2 border border-gray-300 rounded-md py-2 hover:bg-gray-50 transition disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <FcGoogle className="text-xl" />
                            <span>
                                {googleLoading ? "Signing in..." : "Continue with Google"}
                            </span>
                        </button>

                        <button
                            onClick={handleAppleSignIn}
                            className="w-full flex items-center justify-center gap-2 border border-gray-300 rounded-md py-2 hover:bg-gray-50 transition"
                        >
                            <FaApple className="text-xl text-black" />
                            <span>Continue with Apple</span>
                        </button>

                        <button
                            onClick={handleFacebookSignIn}
                            className="w-full flex items-center justify-center gap-2 border border-gray-300 rounded-md py-2 hover:bg-gray-50 transition"
                        >
                            <FaFacebookF className="text-xl text-blue-600" />
                            <span>Continue with Facebook</span>
                        </button>
                    </div>

                    {/* Additional Help */}
                    <div className="mt-6 text-center">
                        <p className="text-sm text-gray-600">
                            Need help?{" "}
                            <Link to="/contact-support" className="text-blue-500 hover:underline">
                                Contact Support
                            </Link>
                        </p>
                    </div>

                    <p className="text-xs text-center text-gray-500 mt-6">
                        By submitting, I accept zylowhub's{" "}
                        <a href="#" className="text-blue-600 hover:underline">
                            terms of use
                        </a>
                        .
                    </p>
                </div>
            </div>
        </div>
    );
};

export default ForgotPassword;