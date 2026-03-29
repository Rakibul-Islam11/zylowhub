// src/pages/email-verify-page/EmailVerificationPage.jsx - UPDATED
import { useState, useContext, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import Swal from 'sweetalert2';
import { FaCheckCircle, FaEnvelope, FaExclamationTriangle, FaSpinner } from "react-icons/fa";
import { authContext } from "../../all-contextApi/auth-context/AuthProviderFirebase";
import axios from "axios";

const EmailVerificationPage = () => {
    const {
        user,
        userProfile,
        verifyEmailToken,
        resendVerificationEmail,
        refreshUserProfile,
        checkEmailVerification,
        signInWithCustomToken // Make sure this is in your context
    } = useContext(authContext);

    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [resendLoading, setResendLoading] = useState(false);
    const [isVerified, setIsVerified] = useState(false);
    const [verificationStatus, setVerificationStatus] = useState('pending');

    const token = searchParams.get('token');

    // ✅ Updated Auto verify function
    const handleAutoVerify = async () => {
        if (!token) return;

        setLoading(true);
        setVerificationStatus('pending');

        try {
            // Step 1: Verify email token
            const result = await verifyEmailToken(token);

            ("✅ Verification result:", result);

            // Step 2: Try to sign in with custom token if available
            if (result.firebaseToken) {
                try {
                    ("🔐 Attempting to sign in with custom token...");
                    await signInWithCustomToken(result.firebaseToken);
                    ("✅ Signed in successfully with custom token");
                } catch (signInError) {
                    console.warn("⚠️ Custom token sign-in failed, but verification was successful:", signInError);
                    // Continue even if sign-in fails
                }
            }

            // Step 3: Refresh user profile to get updated verification status
            await refreshUserProfile();

            setVerificationStatus('success');
            setIsVerified(true);

            Swal.fire({
                icon: 'success',
                title: 'Email Verified Successfully!',
                html: `
                    <div class="text-center">
                        <p class="mb-3">Your email has been verified and account is now active.</p>
                        <p class="text-sm text-gray-600">
                            You can now sign in to your account with your email and password.
                        </p>
                    </div>
                `,
                confirmButtonText: 'Go to Sign In'
            }).then(() => {
                navigate('/sign-in');
            });

        } catch (error) {
            console.error('❌ Verification error:', error);
            setVerificationStatus('failed');

            let errorMessage = 'Failed to verify email. The link may be expired or invalid.';

            if (error.response?.data?.message) {
                errorMessage = error.response.data.message;
            }

            Swal.fire({
                icon: 'error',
                title: 'Verification Failed',
                text: errorMessage,
                confirmButtonText: 'OK'
            });
        } finally {
            setLoading(false);
        }
    };

    // ✅ Updated Manual verification function
    const handleVerifyEmail = async () => {
        if (!token) {
            Swal.fire({
                icon: 'error',
                title: 'Invalid Verification Link',
                text: 'The verification link is invalid or missing.'
            });
            return;
        }

        setLoading(true);
        setVerificationStatus('pending');

        try {
            // Step 1: Verify email token
            const result = await verifyEmailToken(token);

            // Step 2: Try to sign in with custom token if available
            if (result.firebaseToken) {
                try {
                    await signInWithCustomToken(result.firebaseToken);
                } catch (signInError) {
                    console.warn("Custom token sign-in failed:", signInError);
                    // Continue anyway
                }
            }

            // Step 3: Refresh user profile
            await refreshUserProfile();

            setVerificationStatus('success');
            setIsVerified(true);

            Swal.fire({
                icon: 'success',
                title: 'Email Verified Successfully!',
                html: `
                    <div class="text-center">
                        <p class="mb-3">Your email has been verified and account is now active.</p>
                        <p class="text-sm text-gray-600">
                            You can now sign in to your account with your email and password.
                        </p>
                    </div>
                `,
                confirmButtonText: 'Go to Sign In'
            }).then(() => {
                navigate('/sign-in');
            });

        } catch (error) {
            console.error('❌ Verification error:', error);
            setVerificationStatus('failed');

            let errorMessage = 'Failed to verify email. The link may be expired or invalid.';

            if (error.response?.data?.message) {
                errorMessage = error.response.data.message;
            }

            Swal.fire({
                icon: 'error',
                title: 'Verification Failed',
                text: errorMessage,
                confirmButtonText: 'OK'
            });
        } finally {
            setLoading(false);
        }
    };

    // Rest of your component remains the same...
    const handleCheckVerification = async () => {
        setLoading(true);
        try {
            await refreshUserProfile();

            if (userProfile?.isVerified) {
                setIsVerified(true);
                setVerificationStatus('success');
                Swal.fire({
                    icon: 'success',
                    title: 'Email Verified!',
                    text: 'Your email has been successfully verified and account is active.',
                    confirmButtonText: 'Continue'
                }).then(() => {
                    navigate('/');
                });
            } else {
                Swal.fire({
                    icon: 'info',
                    title: 'Not Verified Yet',
                    text: 'Your email is still not verified. Please check your inbox and click the verification link.'
                });
            }
        } catch (error) {
            console.error('Check verification error:', error);
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'Failed to check verification status. Please try again.'
            });
        } finally {
            setLoading(false);
        }
    };

    const handleResendVerification = async () => {
        let userEmail = '';

        if (user) {
            userEmail = user.email;
        } else if (userProfile) {
            userEmail = userProfile.email;
        } else {
            Swal.fire({
                icon: 'error',
                title: 'Not Logged In',
                text: 'Please log in to resend verification email.'
            });
            return;
        }

        setResendLoading(true);
        try {
            await resendVerificationEmail(userEmail);

            Swal.fire({
                icon: 'success',
                title: 'Verification Email Sent!',
                html: `
                    <div class="text-center">
                        <p>We've sent a new verification email to:</p>
                        <p class="font-semibold text-blue-600">${userEmail}</p>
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

    // Auto-verify if token exists
    useEffect(() => {
        if (token && !isVerified) {
            handleAutoVerify();
        }
    }, [token]);

    // Check if user is already verified
    useEffect(() => {
        if (userProfile) {
            const verified = userProfile.isVerified || false;
            setIsVerified(verified);
            if (verified) {
                setVerificationStatus('success');
            }
        }
    }, [userProfile]);

    // Rest of your render logic remains the same...
    const renderContent = () => {
        // Already verified
        if (isVerified) {
            return (
                <div className="text-center">
                    <div className="flex justify-center mb-6">
                        <FaCheckCircle className="text-green-500 text-6xl" />
                    </div>
                    <h2 className="text-3xl font-bold text-gray-900 mb-4">
                        Email Verified Successfully!
                    </h2>
                    <p className="text-gray-600 mb-8 text-lg">
                        Thank you for verifying your email address. Your account is now fully activated.
                    </p>
                    <button
                        onClick={() => navigate('/sign-in')}
                        className="bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 px-8 rounded-lg transition duration-200"
                    >
                        Go to Sign In
                    </button>
                </div>
            );
        }

        // Verification in progress
        if (loading && verificationStatus === 'pending') {
            return (
                <div className="text-center">
                    <div className="flex justify-center mb-6">
                        <FaSpinner className="text-blue-500 text-6xl animate-spin" />
                    </div>
                    <h2 className="text-3xl font-bold text-gray-900 mb-4">
                        Verifying Your Email...
                    </h2>
                    <p className="text-gray-600 mb-8 text-lg">
                        Please wait while we verify your email address and activate your account.
                    </p>
                </div>
            );
        }

        // Verification failed
        if (verificationStatus === 'failed') {
            return (
                <div className="text-center">
                    <div className="flex justify-center mb-6">
                        <FaExclamationTriangle className="text-red-500 text-6xl" />
                    </div>
                    <h2 className="text-3xl font-bold text-gray-900 mb-4">
                        Verification Failed
                    </h2>
                    <p className="text-gray-600 mb-6 text-lg">
                        The verification link is invalid or has expired.
                    </p>
                    <div className="space-y-4">
                        {user && (
                            <button
                                onClick={handleResendVerification}
                                disabled={resendLoading}
                                className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 px-4 rounded-lg transition duration-200 disabled:opacity-50"
                            >
                                {resendLoading ? 'Sending...' : 'Send New Verification Email'}
                            </button>
                        )}
                        <button
                            onClick={() => navigate('/sign-in')}
                            className="w-full bg-gray-500 hover:bg-gray-600 text-white font-semibold py-3 px-4 rounded-lg transition duration-200"
                        >
                            Go to Sign In
                        </button>
                    </div>
                </div>
            );
        }

        // Manual verification required
        return (
            <div className="text-center">
                <div className="flex justify-center mb-6">
                    <FaEnvelope className="text-yellow-500 text-6xl" />
                </div>
                <h2 className="text-3xl font-bold text-gray-900 mb-4">
                    Verify Your Email Address
                </h2>

                {token ? (
                    // With token
                    <div>
                        <p className="text-gray-600 mb-6 text-lg">
                            Click the button below to verify your email address and activate your account.
                        </p>
                        <button
                            onClick={handleVerifyEmail}
                            disabled={loading}
                            className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 px-4 rounded-lg transition duration-200 disabled:opacity-50 mb-4"
                        >
                            {loading ? 'Verifying...' : 'Verify Email Address'}
                        </button>
                    </div>
                ) : (
                    // Without token
                    <div>
                        <p className="text-gray-600 mb-6 text-lg">
                            {user ? (
                                <>
                                    We've sent a verification email to <strong className="text-blue-600">{user.email}</strong>.
                                    Please check your inbox and click the verification link to activate your account.
                                </>
                            ) : (
                                "Please log in to verify your email address."
                            )}
                        </p>

                        {user && (
                            <div className="space-y-4">
                                <button
                                    onClick={handleResendVerification}
                                    disabled={resendLoading}
                                    className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 px-4 rounded-lg transition duration-200 disabled:opacity-50"
                                >
                                    {resendLoading ? 'Sending...' : 'Resend Verification Email'}
                                </button>

                                <button
                                    onClick={handleCheckVerification}
                                    disabled={loading}
                                    className="w-full bg-green-500 hover:bg-green-600 text-white font-semibold py-3 px-4 rounded-lg transition duration-200 disabled:opacity-50"
                                >
                                    {loading ? 'Checking...' : 'I Already Verified My Email'}
                                </button>
                            </div>
                        )}
                    </div>
                )}

                {/* Help Section */}
                <div className="mt-8 p-6 bg-yellow-50 rounded-lg border border-yellow-200 text-left">
                    <h4 className="font-semibold text-yellow-800 mb-3 text-lg">Need Help?</h4>
                    <ul className="text-yellow-700 space-y-2">
                        <li className="flex items-start">
                            <span className="mr-2">•</span>
                            <span>Check your spam or junk folder</span>
                        </li>
                        <li className="flex items-start">
                            <span className="mr-2">•</span>
                            <span>Make sure you entered the correct email address</span>
                        </li>
                        <li className="flex items-start">
                            <span className="mr-2">•</span>
                            <span>Wait a few minutes - emails may take time to arrive</span>
                        </li>
                        <li className="flex items-start">
                            <span className="mr-2">•</span>
                            <span>Contact support if you continue having issues</span>
                        </li>
                    </ul>
                </div>

                {/* Navigation */}
                <div className="mt-6 flex justify-center space-x-6">
                    <button
                        onClick={() => navigate('/')}
                        className="text-blue-500 hover:text-blue-600 font-semibold"
                    >
                        Go to Home
                    </button>
                    {!user && (
                        <button
                            onClick={() => navigate('/sign-in')}
                            className="text-blue-500 hover:text-blue-600 font-semibold"
                        >
                            Sign In
                        </button>
                    )}
                </div>
            </div>
        );
    };

    return (
        <div className="min-h-screen bg-linear-to-r from-blue-50 to-indigo-100 flex items-center justify-center p-4">
            <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8">
                <div className="text-center mb-8">
                    <h1 className="text-4xl font-bold text-gray-900 mb-2">zylowhub</h1>
                    <p className="text-gray-600">Real Estate Platform</p>
                </div>

                {renderContent()}

                {/* Footer */}
                <div className="mt-8 pt-6 border-t border-gray-200">
                    <p className="text-center text-gray-500 text-sm">
                        Need assistance?{" "}
                        <a href="/contact" className="text-blue-500 hover:text-blue-600 font-semibold">
                            Contact Support
                        </a>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default EmailVerificationPage;