// src/pages/basic-reg-second-page/BasicRegSecondPage.jsx
import navbrandImg from '../../assets/navbrand-img/300Asset 3@54x.webp';
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useEffect, useState, useContext, useRef } from "react";
import Swal from 'sweetalert2';
import { FaEye, FaEyeSlash, FaCheck, FaTimes, FaUser, FaSpinner, FaUserFriends, FaGift } from "react-icons/fa";
import { authContext } from '../../all-contextApi/auth-context/AuthProviderFirebase';
import PageHead from '../PageHead';

const BasicRegSecondPage = () => {
    const { createUser, sendVerificationEmail, checkUsernameAvailability, validateReferralCode } = useContext(authContext);
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();

    const [email, setEmail] = useState("");
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [referralCode, setReferralCode] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Username validation states
    const [usernameLoading, setUsernameLoading] = useState(false);
    const [usernameAvailable, setUsernameAvailable] = useState(null);
    const [usernameError, setUsernameError] = useState("");
    const [usernameTouched, setUsernameTouched] = useState(false);

    // Referral code validation states - MANDATORY
    const [referralLoading, setReferralLoading] = useState(false);
    const [referralValid, setReferralValid] = useState(null);
    const [referralError, setReferralError] = useState("");
    const [referrerName, setReferrerName] = useState("");

    const usernameTimeoutRef = useRef(null);
    const referralTimeoutRef = useRef(null);

    // Load email from localStorage and check for referral code in URL
    useEffect(() => {
        const savedEmail = localStorage.getItem("signupEmail");
        if (savedEmail) setEmail(savedEmail);

        // Check for referral code in URL parameters - MANDATORY
        const refCode = searchParams.get('ref');
        if (refCode) {
            setReferralCode(refCode);
            handleReferralCodeChange({ target: { value: refCode } });
        } else {
            // If no referral code in URL, show error
            setReferralError("Referral code is required");
        }
    }, [searchParams]);

    // Password validation function
    const validatePassword = (password) => {
        const errors = {
            length: password.length >= 8,
            uppercase: /[A-Z]/.test(password),
            lowercase: /[a-z]/.test(password),
            number: /[0-9]/.test(password),
            specialChar: /[@$!%*?&]/.test(password),
        };
        return errors;
    };

    const [passwordErrors, setPasswordErrors] = useState(validatePassword(""));

    // Handle password change
    const handlePasswordChange = (e) => {
        const newPassword = e.target.value;
        setPassword(newPassword);
        setPasswordErrors(validatePassword(newPassword));
    };

    // Username validation function
    const validateUsername = (username) => {
        const usernameRegex = /^[a-zA-Z0-9_]{3,20}$/;
        return usernameRegex.test(username);
    };

    // Real-time username availability check
    const handleUsernameChange = (e) => {
        const newUsername = e.target.value;
        setUsername(newUsername);
        setUsernameTouched(true);

        if (usernameTimeoutRef.current) {
            clearTimeout(usernameTimeoutRef.current);
        }

        if (!newUsername) {
            setUsernameAvailable(null);
            setUsernameError("");
            return;
        }

        if (!validateUsername(newUsername)) {
            setUsernameAvailable(false);
            setUsernameError("Username must be 3-20 characters long and can only contain letters, numbers, and underscores");
            return;
        }

        setUsernameError("");
        setUsernameLoading(true);

        usernameTimeoutRef.current = setTimeout(async () => {
            try {
                const result = await checkUsernameAvailability(newUsername);
                setUsernameAvailable(result.available);
                if (!result.available) {
                    setUsernameError("Username already taken");
                }
            } catch (error) {
                console.error("Username check error:", error);
                setUsernameAvailable(false);
                setUsernameError(error.response?.data?.message || "Error checking username");
            } finally {
                setUsernameLoading(false);
            }
        }, 500);
    };

    // ✅ UPDATED: Real-time referral code validation - MANDATORY
    const handleReferralCodeChange = (e) => {
        const newReferralCode = e.target.value.toUpperCase();
        setReferralCode(newReferralCode);

        if (referralTimeoutRef.current) {
            clearTimeout(referralTimeoutRef.current);
        }

        // Basic validation - MANDATORY
        if (!newReferralCode) {
            setReferralValid(false);
            setReferralError("Referral code is required");
            setReferrerName("");
            return;
        }

        if (newReferralCode.length < 4) {
            setReferralValid(false);
            setReferralError("Referral code must be at least 4 characters");
            return;
        }

        setReferralError("");
        setReferralLoading(true);

        referralTimeoutRef.current = setTimeout(async () => {
            try {
                const result = await validateReferralCode(newReferralCode);
                setReferralValid(result.valid);
                if (result.valid && result.referrer) {
                    setReferrerName(result.referrer.name);
                } else {
                    setReferralError(result.message || "Invalid referral code");
                }
            } catch (error) {
                console.error("Referral code check error:", error);
                setReferralValid(false);
                setReferralError(error.response?.data?.message || "Invalid referral code");
                setReferrerName("");
            } finally {
                setReferralLoading(false);
            }
        }, 800);
    };

    // Toggle password visibility
    const togglePasswordVisibility = () => {
        setShowPassword(!showPassword);
    };

    // ✅ UPDATED: Check if form is valid - MANDATORY referral code
    const isFormValid = () => {
        return email &&
            username &&
            password &&
            usernameAvailable === true &&
            referralValid === true &&
            Object.values(passwordErrors).every(Boolean);
    };

    // ✅ UPDATED: Handle registration submit - MANDATORY referral code
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        if (!email || !username || !password || !referralCode) {
            Swal.fire({
                icon: "error",
                title: "Oops!",
                text: "Please fill in all required fields including referral code"
            });
            return;
        }

        if (!validateUsername(username)) {
            Swal.fire({
                icon: "error",
                title: "Invalid Username",
                text: "Username must be 3-20 characters long and can only contain letters, numbers, and underscores"
            });
            return;
        }

        if (usernameAvailable !== true) {
            Swal.fire({
                icon: "error",
                title: "Username Not Available",
                text: "Please choose a different username"
            });
            return;
        }

        // ✅ MANDATORY: Check referral code validity
        if (referralValid !== true) {
            Swal.fire({
                icon: "error",
                title: "Invalid Referral Code",
                text: referralError || "Please enter a valid referral code"
            });
            return;
        }

        const isPasswordValid = Object.values(passwordErrors).every(Boolean);
        if (!isPasswordValid) {
            Swal.fire({
                icon: "error",
                title: "Invalid Password",
                text: "Please make sure your password meets all requirements",
            });
            return;
        }

        try {
            setLoading(true);

            Swal.fire({
                title: 'Please Wait',
                text: 'Creating your account...',
                allowOutsideClick: false,
                allowEscapeKey: false,
                allowEnterKey: false,
                showConfirmButton: false,
                willOpen: () => {
                    Swal.showLoading();
                }
            });

            // ✅ MANDATORY: Pass referral code to createUser function
            const result = await createUser(email, password, username, referralCode);

            if (result && result.firebaseUser) {
                Swal.close();

                const userReferCode = result.mongoResponse?.user?.referCode;

                await Swal.fire({
                    icon: "success",
                    title: "Registration Successful!",
                    html: `
                    <div class="text-center">
                        <p class="mb-3">Your account has been created successfully!</p>
                        <p class="mb-2"><strong>Username: ${username}</strong></p>
                        ${userReferCode ? `
                            <div class="mb-3 p-3 bg-green-50 rounded-lg border border-green-200">
                                <p class="font-semibold text-green-800 mb-1">🎉 Your Referral Code:</p>
                                <p class="text-2xl font-bold text-green-600">${userReferCode}</p>
                                <p class="text-sm text-green-700 mt-1">Share this code with friends to earn rewards!</p>
                            </div>
                        ` : ''}
                        ${referrerName ? `
                            <div class="mb-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
                                <p class="text-blue-800">Referred by: <strong>${referrerName}</strong></p>
                            </div>
                        ` : ''}
                        <p class="mb-2"><strong>Verification Email Sent!</strong></p>
                        <p class="text-sm">We've sent a verification email to:</p>
                        <p class="font-semibold text-blue-600">${email}</p>
                        <p class="text-xs mt-2 text-gray-600">
                            Please check your inbox and verify your email address to activate your account.
                        </p>
                    </div>
                `,
                    confirmButtonText: "Go to Verification Page",
                    showCancelButton: true,
                    cancelButtonText: "Resend Email",
                }).then((result) => {
                    if (result.isDismissed && result.dismiss === "cancel") {
                        sendVerificationEmail(email, result.firebaseUser.uid)
                            .then(() => {
                                Swal.fire({
                                    icon: "success",
                                    title: "Email Resent!",
                                    text: "Verification email has been resent successfully!"
                                });
                            })
                            
                    }

                    localStorage.removeItem("signupEmail");
                    navigate("/verify-email");
                });
            }
        } catch (err) {
            Swal.close();
            console.error("❌ Registration error:", err);

            let errorMessage = err.response?.data?.message || err.message || "Registration failed";

            if (err.code) {
                switch (err.code) {
                    case 'auth/email-already-in-use':
                        errorMessage = "This email is already registered. Please use a different email or login.";
                        break;
                    case 'auth/weak-password':
                        errorMessage = "Password is too weak. Please choose a stronger password.";
                        break;
                    case 'auth/invalid-email':
                        errorMessage = "Invalid email address. Please check your email.";
                        break;
                    default:
                        errorMessage = "Registration failed. Please try again.";
                }
            }

            if (err.response?.status === 409 && err.response?.data?.message?.includes("username")) {
                errorMessage = "Username already taken. Please choose a different username.";
            }

            // Handle referral code errors
            if (err.response?.status === 400 && err.response?.data?.message?.includes("referral")) {
                errorMessage = err.response.data.message;
            }

            Swal.fire({
                icon: "error",
                title: "Registration Failed",
                text: errorMessage
            });
        } finally {
            setLoading(false);
        }
    };

    // Cleanup timeout on unmount
    useEffect(() => {
        return () => {
            if (usernameTimeoutRef.current) {
                clearTimeout(usernameTimeoutRef.current);
            }
            if (referralTimeoutRef.current) {
                clearTimeout(referralTimeoutRef.current);
            }
        };
    }, []);

    const isPasswordValid = Object.values(passwordErrors).every(Boolean);

    return (
        <div>
            <PageHead title="zylowhub | confirm-sign-up" />
            <div className="min-h-screen flex items-start justify-center">
                <div className="flex flex-row items-start min-w-full">
                    <div className="for_bg_singUp hidden md:block"></div>
                    <div className="w-full md:w-2/5 bg-white pb-5 rounded-lg px-8 border border-gray-200">
                        <div className="flex justify-center">
                            <img src={navbrandImg} alt="zylowhub Logo" className="h-40" />
                        </div>

                        <h2 className="text-center text-2xl font-semibold mb-4">
                            Create Your Account
                        </h2>

                        <form onSubmit={handleSubmit}>
                            {/* Email Input */}
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Email Address<span className="text-red-500">*</span>
                            </label>
                            <input
                                type="email"
                                placeholder="Enter your email"
                                className="w-full border border-gray-300 rounded-md px-3 py-2 mb-4 focus:outline-none focus:ring-1 focus:ring-blue-500"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                disabled={loading}
                            />

                            {/* Username Input */}
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Username<span className="text-red-500">*</span>
                            </label>
                            <div className="relative mb-4">
                                <div className="flex items-center">
                                    <FaUser className="absolute left-3 text-gray-400" />
                                    <input
                                        type="text"
                                        placeholder="Choose a username"
                                        className={`w-full border ${usernameTouched
                                            ? usernameAvailable === true
                                                ? 'border-green-500'
                                                : usernameAvailable === false
                                                    ? 'border-red-500'
                                                    : 'border-gray-300'
                                            : 'border-gray-300'
                                            } rounded-md pl-10 pr-10 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500`}
                                        value={username}
                                        onChange={handleUsernameChange}
                                        required
                                        disabled={loading}
                                        minLength={3}
                                        maxLength={20}
                                        pattern="[a-zA-Z0-9_]+"
                                    />
                                    {usernameLoading && (
                                        <FaSpinner className="absolute right-3 text-blue-500 animate-spin" />
                                    )}
                                    {usernameAvailable === true && !usernameLoading && (
                                        <FaCheck className="absolute right-3 text-green-500" />
                                    )}
                                    {usernameAvailable === false && !usernameLoading && (
                                        <FaTimes className="absolute right-3 text-red-500" />
                                    )}
                                </div>

                                {!usernameTouched && (
                                    <p className="text-xs text-gray-500 mt-1">
                                        3-20 characters, letters, numbers, and underscores only
                                    </p>
                                )}

                                {usernameError && (
                                    <p className="text-red-500 text-xs mt-1">{usernameError}</p>
                                )}

                                {usernameAvailable === true && !usernameLoading && (
                                    <p className="text-green-600 text-xs mt-1">Username is available!</p>
                                )}
                            </div>

                            {/* Password Input */}
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Password<span className="text-red-500">*</span>
                            </label>
                            <div className="relative mb-4">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    placeholder="Enter your password"
                                    className={`w-full border ${isPasswordValid && password ? 'border-green-500' : 'border-gray-300'} rounded-md px-3 py-2 pr-10 focus:outline-none focus:ring-1 focus:ring-blue-500`}
                                    value={password}
                                    onChange={handlePasswordChange}
                                    required
                                    disabled={loading}
                                />
                                <button
                                    type="button"
                                    onClick={togglePasswordVisibility}
                                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 focus:outline-none"
                                    disabled={loading}
                                >
                                    {showPassword ? (
                                        <FaEyeSlash className="h-5 w-5" />
                                    ) : (
                                        <FaEye className="h-5 w-5" />
                                    )}
                                </button>
                            </div>

                            {/* ✅ UPDATED: Referral Code Input - MANDATORY */}
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Referral Code <span className="text-red-500">*</span>
                            </label>
                            <div className="relative mb-4">
                                <div className="flex items-center">
                                    <FaGift className="absolute left-3 text-gray-400" />
                                    <input
                                        type="text"
                                        placeholder="Enter referral code"
                                        className={`w-full border ${referralCode
                                            ? referralValid === true
                                                ? 'border-green-500'
                                                : referralValid === false
                                                    ? 'border-red-500'
                                                    : 'border-gray-300'
                                            : 'border-red-300'
                                            } rounded-md pl-10 pr-10 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 uppercase`}
                                        value={referralCode}
                                        onChange={handleReferralCodeChange}
                                        required
                                        disabled={loading}
                                    />
                                    {referralLoading && (
                                        <FaSpinner className="absolute right-3 text-blue-500 animate-spin" />
                                    )}
                                    {referralValid === true && !referralLoading && (
                                        <FaCheck className="absolute right-3 text-green-500" />
                                    )}
                                    {referralValid === false && !referralLoading && (
                                        <FaTimes className="absolute right-3 text-red-500" />
                                    )}
                                </div>

                                {/* Referral Code Help Text */}
                                {!referralCode && (
                                    <p className="text-xs text-red-500 mt-1">
                                        Referral code is required to create an account
                                    </p>
                                )}

                                {/* Referral Code Error Message */}
                                {referralError && (
                                    <p className="text-red-500 text-xs mt-1">{referralError}</p>
                                )}

                                {/* Referral Code Success Message */}
                                {referralValid === true && !referralLoading && referrerName && (
                                    <p className="text-green-600 text-xs mt-1">
                                        Valid code! Referred by: <strong>{referrerName}</strong>
                                    </p>
                                )}
                            </div>

                            {/* Password Requirements */}
                            {password && (
                                <div className="mb-4 p-3 bg-gray-50 rounded-md border border-gray-200">
                                    <p className="text-sm font-medium text-gray-700 mb-2">Password must contain:</p>
                                    <div className="space-y-1">
                                        <div className={`flex items-center text-sm ${passwordErrors.length ? 'text-green-600' : 'text-red-600'}`}>
                                            {passwordErrors.length ? <FaCheck className="mr-2" /> : <FaTimes className="mr-2" />}
                                            At least 8 characters
                                        </div>
                                        <div className={`flex items-center text-sm ${passwordErrors.uppercase ? 'text-green-600' : 'text-red-600'}`}>
                                            {passwordErrors.uppercase ? <FaCheck className="mr-2" /> : <FaTimes className="mr-2" />}
                                            One uppercase letter (A-Z)
                                        </div>
                                        <div className={`flex items-center text-sm ${passwordErrors.lowercase ? 'text-green-600' : 'text-red-600'}`}>
                                            {passwordErrors.lowercase ? <FaCheck className="mr-2" /> : <FaTimes className="mr-2" />}
                                            One lowercase letter (a-z)
                                        </div>
                                        <div className={`flex items-center text-sm ${passwordErrors.number ? 'text-green-600' : 'text-red-600'}`}>
                                            {passwordErrors.number ? <FaCheck className="mr-2" /> : <FaTimes className="mr-2" />}
                                            One number (0-9)
                                        </div>
                                        <div className={`flex items-center text-sm ${passwordErrors.specialChar ? 'text-green-600' : 'text-red-600'}`}>
                                            {passwordErrors.specialChar ? <FaCheck className="mr-2" /> : <FaTimes className="mr-2" />}
                                            One special character (!@#$%^&* etc.)
                                        </div>
                                    </div>
                                </div>
                            )}

                            {error && <p className="text-red-500 text-sm mb-2">{error}</p>}
                            {success && <p className="text-green-600 text-sm mb-2">{success}</p>}

                            <button
                                type="submit"
                                disabled={loading || !isFormValid()}
                                className={`w-full bg-blue-500 text-white font-medium rounded-md py-2 transition ${loading || !isFormValid() ? 'opacity-50 cursor-not-allowed' : 'hover:bg-blue-600'
                                    }`}
                            >
                                {loading ? "Creating account..." : "Create Account"}
                            </button>
                        </form>

                        {/* Referral Program Info */}
                        <div className="mt-4 p-3 bg-purple-50 rounded-md border border-purple-200">
                            <div className="flex items-center mb-2">
                                <FaUserFriends className="text-purple-500 mr-2" />
                                <h4 className="font-semibold text-purple-800">Referral Program</h4>
                            </div>
                            <p className="text-sm text-purple-700">
                                After registration, you'll get your own unique referral code. Share it with friends to earn rewards when they sign up!
                            </p>
                        </div>

                        <div className="text-center mt-3 text-sm">
                            <p>
                                Have a zylowhub account?{" "}
                                <Link to={"/sign-in"} className="text-blue-600 hover:underline">
                                    Login
                                </Link>
                            </p>
                        </div>

                        <p className="text-xs text-center text-gray-500 mt-6">
                            By submitting, I accept zylowhub's{" "}
                            <Link to={"/Terms-&-Conditions-for-Registration"} className="text-blue-600 hover:underline">
                                terms of use
                            </Link>
                            .
                        </p>

                        {/* Email Verification Info */}
                        <div className="mt-4 p-3 bg-blue-50 rounded-md border border-blue-200">
                            <p className="text-sm text-blue-700 text-center">
                                <strong>Important:</strong> After registration, you'll be automatically logged out and must verify your email before you can login. Check your inbox for the verification link.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BasicRegSecondPage;