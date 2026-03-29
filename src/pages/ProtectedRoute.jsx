// src/components/ProtectedRoute.jsx
import { useContext, useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { authContext } from '../../all-contextApi/auth-context/AuthProviderFirebase';
import Swal from 'sweetalert2';

const ProtectedRoute = ({ children, requireVerification = true }) => {
    const { user, userProfile, loading, refreshUserProfile } = useContext(authContext);
    const location = useLocation();
    const [isChecking, setIsChecking] = useState(true);

    useEffect(() => {
        const checkVerification = async () => {
            if (user && requireVerification) {
                await refreshUserProfile();

                if (!userProfile?.isVerified) {
                    await Swal.fire({
                        icon: 'warning',
                        title: 'Email Verification Required',
                        html: `
                            <div class="text-center">
                                <p class="mb-3">Please verify your email address to access this page.</p>
                                <p class="text-sm text-gray-600 mb-4">
                                    We've sent a verification email to <strong>${user.email}</strong>
                                </p>
                                <p class="text-xs text-gray-500">
                                    Check your spam folder if you can't find the email.
                                </p>
                            </div>
                        `,
                        confirmButtonText: 'Go to Verification',
                        showCancelButton: true,
                        cancelButtonText: 'Resend Email',
                        allowOutsideClick: false
                    }).then(async (result) => {
                        if (result.isConfirmed) {
                            window.location.href = '/verify-email';
                        } else if (result.dismiss === Swal.DismissReason.cancel) {
                            // Resend verification logic will be handled in verification page
                            window.location.href = '/verify-email';
                        }
                    });
                }
            }
            setIsChecking(false);
        };

        if (!loading) {
            checkVerification();
        }
    }, [user, userProfile, loading, requireVerification, location]);

    if (loading || isChecking) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
            </div>
        );
    }

    if (!user) {
        return <Navigate to="/sign-in" state={{ from: location }} replace />;
    }

    // যদি verification required হয় এবং ইউজার verified না হয়
    if (requireVerification && !userProfile?.isVerified) {
        return <Navigate to="/verify-email" state={{ from: location }} replace />;
    }

    return children;
};

export default ProtectedRoute;