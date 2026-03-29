import { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { authContext } from "../../all-contextApi/auth-context/AuthProviderFirebase";

const AdminLogin = () => {
    const { user, userProfile, profileLoading } = useContext(authContext);
    const [requestStatus, setRequestStatus] = useState(null); // 'pending', 'success', 'error'
    const [requestMessage, setRequestMessage] = useState("");
    const navigate = useNavigate();

    useEffect(() => {
        ("UserProfile:", userProfile);
        ("isAdmin value:", userProfile?.isAdmin);
        ("isAdmin type:", typeof userProfile?.isAdmin);

        // Check if user is admin and redirect to admin panel
        if (userProfile && userProfile.isAdmin === true) {
            ("Redirecting to admin panel...");
            navigate("/admin-panel");
        }
    }, [userProfile, profileLoading, navigate]);

    const handleAdminRequest = async () => {
        if (!user || !userProfile) {
            setRequestStatus('error');
            setRequestMessage("Please log in to request admin access");
            return;
        }

        setRequestStatus('pending');
        setRequestMessage("Submitting your request...");

        try {
            const res = await fetch("https://zilloway-server-with-ver.vercel.app/api/adminRequest/admin-request", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    uid: userProfile.firebaseUid || user.uid,
                    email: userProfile.email || user.email,
                    reason: "Requesting admin access to manage platform"
                })
            });

            const data = await res.json();

            if (data.success) {
                setRequestStatus('success');
                setRequestMessage(data.message || "Request submitted successfully!");

                // Auto-redirect after success message for a while
                setTimeout(() => {
                    // Optionally redirect to home or stay on page
                    // navigate("/");
                }, 3000);
            } else {
                setRequestStatus('error');
                setRequestMessage(data.message || "Failed to submit request");
            }
        } catch (err) {
            console.error("Admin request error:", err);
            setRequestStatus('error');
            setRequestMessage("Network error. Please try again.");
        }
    };

    // Check if user can request admin
    const canRequestAdmin = () => {
        if (!userProfile) return false;
        if (userProfile.isAdmin === true) return false; // Already admin
        if (requestStatus === 'success') return false; // Already submitted request
        return true;
    };

    // Show loading while checking admin status
    if (profileLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gray-50">
                <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8 text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
                    <p className="text-gray-600 mt-4">Checking admin access...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-50">
            <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8 space-y-6">
                <div className="text-center">
                    <h1 className="text-3xl font-bold text-gray-800 mb-2">Admin Panel Access</h1>
                    <p className="text-gray-600">Request access to the admin dashboard</p>
                </div>

                {!user && (
                    <div className="text-center space-y-4">
                        <p className="text-gray-700">You need to be logged in to request admin access.</p>
                        <button
                            className="px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition font-semibold"
                            onClick={() => navigate("/sign-in")}
                        >
                            Sign In to Continue
                        </button>
                    </div>
                )}

                {user && userProfile && (
                    <div className="space-y-4">
                        <div className="bg-blue-50 p-4 rounded-lg">
                            <h3 className="font-semibold text-blue-800">User Information</h3>
                            <p className="text-blue-600">Email: {userProfile.email || user.email}</p>
                            <p className="text-blue-600">
                                Status: {userProfile.isAdmin === "true" ? "Admin" : "Regular User"}
                            </p>
                        </div>

                        {/* User is already admin - This should not show due to redirect in useEffect */}
                        {userProfile.isAdmin === "true" && (
                            <div className="bg-green-50 p-4 rounded-lg">
                                <p className="text-green-700 font-semibold">✅ You are already an admin</p>
                                <p className="text-green-600 text-sm mt-2">
                                    Redirecting to admin panel...
                                </p>
                                <button
                                    className="w-full mt-3 px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
                                    onClick={() => navigate("/admin-panel")}
                                >
                                    Go to Admin Panel Now
                                </button>
                            </div>
                        )}

                        {/* User can request admin access */}
                        {canRequestAdmin() && (
                            <div className="space-y-4">
                                {requestStatus === 'pending' && (
                                    <div className="bg-yellow-50 p-4 rounded-lg">
                                        <div className="flex items-center justify-center">
                                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-yellow-600 mr-3"></div>
                                            <p className="text-yellow-700 font-semibold">{requestMessage}</p>
                                        </div>
                                    </div>
                                )}

                                {requestStatus === 'success' && (
                                    <div className="bg-green-50 p-4 rounded-lg">
                                        <p className="text-green-700 font-semibold">✅ {requestMessage}</p>
                                        <p className="text-green-600 text-sm mt-2">
                                            Your request has been submitted for review. You'll be notified when it's processed.
                                        </p>
                                    </div>
                                )}

                                {requestStatus === 'error' && (
                                    <div className="bg-red-50 p-4 rounded-lg">
                                        <p className="text-red-700 font-semibold">❌ {requestMessage}</p>
                                        <button
                                            className="w-full mt-3 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition text-sm"
                                            onClick={() => setRequestStatus(null)}
                                        >
                                            Try Again
                                        </button>
                                    </div>
                                )}

                                {!requestStatus && (
                                    <div className="space-y-3">
                                        <button
                                            className="w-full px-6 py-3 bg-yellow-500 text-black font-semibold rounded-xl hover:bg-yellow-600 transition"
                                            onClick={handleAdminRequest}
                                        >
                                            Request Admin Access
                                        </button>
                                        <p className="text-xs text-gray-500 text-center">
                                            By requesting admin access, you agree to follow platform guidelines and policies.
                                        </p>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* User already submitted request */}
                        {requestStatus === 'success' && (
                            <div className="text-center">
                                <button
                                    className="px-6 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition"
                                    onClick={() => navigate("/")}
                                >
                                    Return to Home
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminLogin;