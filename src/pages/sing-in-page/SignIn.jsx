

import navbrandImg from '../../assets/navbrand-img/uuuu.png'
import { Link, useNavigate } from "react-router-dom";
import { useState, useContext } from "react";
import Swal from "sweetalert2";
import { authContext } from "../../all-contextApi/auth-context/AuthProviderFirebase";
import PageHead from "../PageHead";


const SignIn = () => {
    const navigate = useNavigate();
    const { signInWithGoogle} = useContext(authContext); // ✅ Context থেকে ফাংশন নিন
    const [googleLoading, setGoogleLoading] = useState(false);
    const [emailLoading, setEmailLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setEmailLoading(true);

        const formData = new FormData(e.target);
        const email = formData.get('email');
        

        if (email) {
            try {
                // যদি শুধু email-based flow হয়
                localStorage.setItem('userEmail', email);
                navigate('/sign-in-final');
            } catch (error) {
                console.error("Login error:", error);
                Swal.fire({
                    icon: "error",
                    title: "Login Failed",
                    text: "Failed to process login. Please try again.",
                    confirmButtonText: "OK",
                    confirmButtonColor: "#EF4444",
                });
            } finally {
                setEmailLoading(false);
            }
        } else {
            Swal.fire({
                icon: "warning",
                title: "Missing Email!",
                text: "Please enter your email address.",
                confirmButtonText: "OK",
                confirmButtonColor: "#3B82F6",
            });
            setEmailLoading(false);
        }
    };

    // Google Sign-In হ্যান্ডলার
    const handleGoogleSignIn = async () => {
        setGoogleLoading(true);
        try {
            await signInWithGoogle();

            // Success alert
            Swal.fire({
                icon: "success",
                title: "Successfully Signed In!",
                text: "You have been successfully signed in with Google.",
                confirmButtonText: "OK",
                confirmButtonColor: "#3B82F6",
            }).then(() => {
                // Redirect to home or dashboard
                navigate("/");
            });

        } catch (error) {
            console.error("Google Sign-In error:", error);

            // Error alert with specific messages
            let errorMessage = "Failed to sign in with Google. Please try again.";

            if (error.message.includes("popup was closed")) {
                errorMessage = "Sign-in was cancelled. Please try again.";
            } else if (error.message.includes("popup blocked")) {
                errorMessage = "Popup was blocked. Please allow popups for this site and try again.";
            } else if (error.code === 'auth/account-exists-with-different-credential') {
                errorMessage = "An account already exists with the same email address but different sign-in method. Please try signing in with email and password.";
            } else if (error.code === 'auth/user-not-found') {
                errorMessage = "No account found with this email. Please sign up first.";
            } else if (error.code === 'auth/wrong-password') {
                errorMessage = "Incorrect password. Please try again.";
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

    // Apple Sign-In হ্যান্ডলার (ভবিষ্যতের জন্য)
    const handleAppleSignIn = () => {
        Swal.fire({
            icon: "info",
            title: "Coming Soon",
            text: "Apple Sign-In will be available soon.",
            confirmButtonText: "OK",
            confirmButtonColor: "#3B82F6",
        });
    };

    // Facebook Sign-In হ্যান্ডলার (ভবিষ্যতের জন্য)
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
        <div>
            <PageHead
                title="zylowhub | Login"
                            
            />
            <div className="min-h-screen flex items-start justify-center bg-gray-50">
                <div className="flex flex-row items-start min-w-full">
                    <div className="for_bg_singUp hidden md:block"></div>

                    <div className="w-full md:w-2/5  pb-5 rounded-lg px-8 ">
                        {/* Logo */}
                        <div className="flex justify-center ">
                            <img
                                src={navbrandImg}
                                alt="zylowhub Logo"
                                className="h-40"
                            />
                        </div>

                        {/* Title */}
                        <h2 className="text-center text-2xl font-semibold mb-4">Login</h2>

                        {/* Email Form */}
                        <form onSubmit={handleSubmit}>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Email Address<span className="text-red-500">*</span>
                            </label>
                            <input
                                type="email"
                                name="email"
                                placeholder="Enter your email"
                                className="w-full border border-gray-300 rounded-md px-3 py-2 mb-4 focus:outline-none focus:ring-1 focus:ring-blue-500"
                                required
                            />

                            <button
                                type="submit"
                                disabled={emailLoading}
                                className="w-full bg-blue-500 text-white font-medium rounded-md py-2 hover:bg-blue-600 transition disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {emailLoading ? "Processing..." : "Continue"}
                            </button>
                        </form>

                        {/* Links */}
                        <div className="text-center mt-3 text-sm">
                            <div>
                                <p>
                                    New to zylowhub?{" "}
                                    <Link to={"/sign-up"} className="text-blue-600 hover:underline">
                                        Create Simply Singup
                                    </Link>
                                </p>
                            </div>
                        </div>

                        {/* Divider */}
                        <div className="flex items-center my-5">
                            <div className="flex-1 border-t border-gray-300"></div>
                            <span className="px-3 text-gray-500 text-sm">OR</span>
                            <div className="flex-1 border-t border-gray-300"></div>
                        </div>

                        {/* Social Buttons */}
                        {/* <div className="space-y-3">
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
                        </div> */}

                        {/* Terms */}
                        <p className="text-xs text-center text-gray-500 mt-6">
                            By submitting, I accept zylowhub's{" "}
                            <Link to={"/Terms-&-Conditions-for-Registration"} className="text-blue-600 hover:underline">
                                terms of use
                            </Link>
                            .
                        </p>

                        {/* Additional Help Links */}
                        <div className="text-center mt-4 space-y-2">
                            <Link to="/reset-password" className="text-sm text-blue-600 hover:underline block">
                                Forgot Password?
                            </Link>
                            <Link to="/help" className="text-sm text-gray-600 hover:underline block">
                                Need Help?
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
       
    );
};

export default SignIn;