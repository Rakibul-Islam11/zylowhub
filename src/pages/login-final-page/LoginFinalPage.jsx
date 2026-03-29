// src/pages/login-final-page/LoginFinalPage.jsx
import { FcGoogle } from "react-icons/fc";
import { FaApple, FaFacebookF, FaEye, FaEyeSlash, FaEnvelope } from "react-icons/fa";
import navbrandImg from '../../assets/navbrand-img/uuuu.png';
import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState, useContext } from "react";
import Swal from 'sweetalert2';
import { authContext } from "../../all-contextApi/auth-context/AuthProviderFirebase";

const LoginFinalPage = () => {
    const { signIn, user, resendVerificationEmail } = useContext(authContext);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [resendLoading, setResendLoading] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const storedEmail = localStorage.getItem("userEmail");
        if (storedEmail) {
            setEmail(storedEmail);
        }
    }, []);

    // ✅ FIXED: Resend verification email function
    const handleResendVerification = async () => {
        if (!email) {
            Swal.fire({
                icon: 'error',
                title: 'Email Required',
                text: 'Please enter your email address first.'
            });
            return;
        }

        setResendLoading(true);
        try {
            await resendVerificationEmail(email);

            Swal.fire({
                icon: 'success',
                title: 'Verification Email Sent!',
                html: `
                    <div class="text-center">
                        <p>We've sent a new verification email to:</p>
                        <p class="font-semibold text-blue-600">${email}</p>
                        <p class="text-sm mt-2 text-gray-600">Please check your inbox and spam folder.</p>
                    </div>
                `,
                confirmButtonText: 'OK'
            });
        } catch (error) {
            console.error('Resend error:', error);
            let errorMessage = 'Please try again later.';

            if (error.response?.data?.message) {
                errorMessage = error.response.data.message;
            } else if (error.message) {
                errorMessage = error.message;
            }

            Swal.fire({
                icon: 'error',
                title: 'Failed to Send Email',
                text: errorMessage
            });
        } finally {
            setResendLoading(false);
        }
    };


    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const user = await signIn(email, password);

            if (user) {
                Swal.fire({
                    title: 'Success!',
                    text: 'You have successfully logged in!',
                    icon: 'success',
                    confirmButtonText: 'OK',
                    timer: 2000
                });

                navigate("/");
            }
        } catch (err) {
            console.error("Login error:", err);
            const errorMessage = err.message || "Invalid email or password";
            setError(errorMessage);

            // ✅ যদি email not verified error হয়, special alert show করবে
            if (err.message.includes("verify your email")) {
                Swal.fire({
                    icon: 'warning',
                    title: 'Email Verification Required',
                    html: `
                        <div class="text-center">
                            <div class="flex justify-center mb-4">
                                <FaEnvelope className="text-yellow-500 text-4xl" />
                            </div>
                            <p class="mb-3">${errorMessage}</p>
                            <p class="text-sm text-gray-600">We've sent a verification email to:</p>
                            <p class="font-semibold text-blue-600">${email}</p>
                        </div>
                    `,
                    showCancelButton: true,
                    confirmButtonText: 'Resend Verification Email',
                    cancelButtonText: 'OK',
                    showDenyButton: true,
                    denyButtonText: 'Go to Verification Page'
                }).then((result) => {
                    if (result.isConfirmed) {
                        handleResendVerification();
                    } else if (result.isDenied) {
                        navigate('/verify-email');
                    }
                });
            } else {
                // Regular error alert
                Swal.fire({
                    title: 'Login Failed!',
                    text: errorMessage,
                    icon: 'error',
                    confirmButtonText: 'OK'
                });
            }
        } finally {
            setLoading(false);
        }
    };

    const togglePasswordVisibility = () => {
        setShowPassword(!showPassword);
    };

    return (
        <div className="min-h-screen flex items-start justify-center bg-gray-50 py-8">
            <div className="flex flex-row items-start min-w-full max-w-6xl mx-auto">
                {/* Left Side - Background */}
                <div className="hidden md:block md:w-3/5 for_bg_singUp rounded-l-2xl"></div>

                {/* Right Side - Login Form */}
                <div className="w-full md:w-2/5 bg-white pb-8 shadow-xl rounded-lg md:rounded-l-none md:rounded-r-2xl px-8 border border-gray-200">
                    {/* Logo */}
                    <div className="flex justify-center pt-6">
                        <img src={navbrandImg} alt="zylowhub Logo" className="h-32" />
                    </div>

                    {/* Title */}
                    <h2 className="text-center text-2xl font-bold text-gray-800 mb-6">Welcome Back</h2>

                    {/* Email Verification Notice */}
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
                        <div className="flex items-start">
                            <FaEnvelope className="text-yellow-500 mt-0.5 mr-3 shrink-0" />
                            <div>
                                <p className="text-yellow-800 text-sm font-medium">
                                    Email Verification Required
                                </p>
                                <p className="text-yellow-700 text-xs mt-1">
                                    You must verify your email address before you can login.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Error Message */}
                    {error && (
                        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-4 text-sm">
                            {error}
                        </div>
                    )}

                    {/* Login Form */}
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {/* Email Input */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Email Address<span className="text-red-500">*</span>
                            </label>
                            <input
                                type="email"
                                name="email"
                                placeholder="Enter your email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                                required
                                disabled={loading}
                            />
                        </div>

                        {/* Password Input */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Password<span className="text-red-500">*</span>
                            </label>
                            <div className="relative">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    name="password"
                                    placeholder="Enter your password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full border border-gray-300 rounded-lg px-4 py-3 pr-12 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                                    required
                                    disabled={loading}
                                />
                                <button
                                    type="button"
                                    onClick={togglePasswordVisibility}
                                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 focus:outline-none transition-colors duration-300"
                                    disabled={loading}
                                >
                                    {showPassword ? (
                                        <FaEyeSlash className="h-5 w-5" />
                                    ) : (
                                        <FaEye className="h-5 w-5" />
                                    )}
                                </button>
                            </div>
                        </div>

                        {/* Forgot Password */}
                        <div className="text-right">
                            <Link
                                to={"/reset-password"}
                                className="text-blue-600 hover:text-blue-800 hover:underline transition-colors duration-300 text-sm font-medium"
                            >
                                Forgot password?
                            </Link>
                        </div>

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={loading}
                            className={`w-full font-medium rounded-lg py-3 transition-all duration-300 transform hover:scale-105 ${loading
                                ? 'bg-gray-400 text-gray-200 cursor-not-allowed'
                                : 'bg-blue-600 text-white hover:bg-blue-700 shadow-lg'
                                }`}
                        >
                            {loading ? (
                                <div className="flex items-center justify-center">
                                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Signing In...
                                </div>
                            ) : (
                                'Sign In'
                            )}
                        </button>
                    </form>

                    {/* Verification Help Section */}
                    <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                        <h4 className="font-semibold text-blue-800 mb-2 text-sm">Need help with verification?</h4>
                        <ul className="text-blue-700 text-xs space-y-1">
                            <li>• Check your spam or junk folder</li>
                            <li>• Make sure you entered the correct email</li>
                            <li>• <button
                                onClick={handleResendVerification}
                                disabled={resendLoading || !email}
                                className="text-blue-600 hover:underline font-medium disabled:opacity-50"
                            >
                                {resendLoading ? 'Sending...' : 'Resend verification email'}
                            </button></li>
                            <li>• <Link to="/verify-email" className="text-blue-600 hover:underline font-medium">
                                Go to verification page
                            </Link></li>
                        </ul>
                    </div>

                    {/* Sign Up Links */}
                    <div className="text-center mt-6 space-y-2">
                        <p className="text-gray-600 text-sm">
                            New to zylowhub?{" "}
                            <Link
                                to={"/sign-up"}
                                className="text-blue-600 hover:text-blue-800 hover:underline font-medium transition-colors duration-300"
                            >
                                Create Simple Signup
                            </Link>
                        </p>
                        <p className="text-gray-500 text-sm">Or</p>
                        <Link
                            to={"/professional-acount"}
                            className="text-blue-600 hover:text-blue-800 hover:underline font-medium transition-colors duration-300 text-sm"
                        >
                            Create A Professional Account
                        </Link>
                    </div>

                    {/* Divider */}
                    <div className="flex items-center my-6">
                        <div className="flex-1 border-t border-gray-300"></div>
                        <span className="px-3 text-gray-500 text-sm font-medium">OR</span>
                        <div className="flex-1 border-t border-gray-300"></div>
                    </div>

                    {/* Social Login Buttons */}
                    <div className="space-y-3">
                        <button
                            className="w-full flex items-center justify-center gap-3 border border-gray-300 rounded-lg py-3 hover:bg-gray-50 transition-all duration-300 transform hover:scale-105"
                            disabled={loading}
                        >
                            <FcGoogle className="text-xl" />
                            <span className="font-medium">Continue with Google</span>
                        </button>

                        <button
                            className="w-full flex items-center justify-center gap-3 border border-gray-300 rounded-lg py-3 hover:bg-gray-50 transition-all duration-300 transform hover:scale-105"
                            disabled={loading}
                        >
                            <FaApple className="text-xl text-black" />
                            <span className="font-medium">Continue with Apple</span>
                        </button>

                        <button
                            className="w-full flex items-center justify-center gap-3 border border-gray-300 rounded-lg py-3 hover:bg-gray-50 transition-all duration-300 transform hover:scale-105"
                            disabled={loading}
                        >
                            <FaFacebookF className="text-xl text-blue-600" />
                            <span className="font-medium">Continue with Facebook</span>
                        </button>
                    </div>

                    {/* Terms */}
                    <p className="text-xs text-center text-gray-500 mt-8">
                        By submitting, I accept zylowhub's{" "}
                        <a href="#" className="text-blue-600 hover:underline font-medium">
                            terms of use
                        </a>
                        .
                    </p>
                </div>
            </div>
        </div>
    );
};

export default LoginFinalPage;