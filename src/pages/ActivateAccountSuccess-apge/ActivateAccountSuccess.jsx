import { useEffect, useRef, useState, useContext } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { AuthContext } from "../../all-contextApi/auth-context/AuthProvider";
import Swal from 'sweetalert2';

const ActivateAccountSuccess = () => {

    const [params] = useSearchParams();
    const navigate = useNavigate();
    const { setUser, fetchUserProfile } = useContext(AuthContext);
    const [message, setMessage] = useState("Activating your account...");
    const [status, setStatus] = useState("loading");
    const calledRef = useRef(false);

    useEffect(() => {
        if (calledRef.current) return;
        calledRef.current = true;

        const token = params.get("token");
        if (!token) {
            setStatus("error");
            setMessage("Invalid or missing activation token.");
            return;
        }

        const activateAccount = async () => {
            try {
                const res = await axios.post(
                    "https://zilloway-server-with-ver.vercel.app/api/users/activate",
                    { token },
                    {
                        withCredentials: true // Important for cookies
                    }
                );


                if (res.status === 201 && res.data.success) {
                    setStatus("success");
                    setMessage(res.data.message || "Account activated successfully!");

                    // ✅ Auto login: Set user in context
                    if (res.data.payload.user) {
                        setUser(res.data.payload.user);

                    } else {
                        // If user data not in response, fetch profile
                        await fetchUserProfile();
                    }

                    // Show success alert
                    Swal.fire({
                        title: 'Success!',
                        text: 'Account activated and logged in successfully!',
                        icon: 'success',
                        timer: 2000,
                        timerProgressBar: true,
                        showConfirmButton: false
                    });

                    // Redirect to home or dashboard

                    setTimeout(() => navigate("/"), 2000);
                } else {
                    setStatus("error");
                    setMessage(res.data.message || "Activation failed.");
                }

            } catch (err) {
                console.error("Activation error:", err);
                setStatus("error");
                setMessage(
                    err.response?.data?.message || "Account activation failed."
                );

                // Show error alert
                Swal.fire({
                    title: 'Error!',
                    text: err.response?.data?.message || "Activation failed",
                    icon: 'error',
                    timer: 3000,
                    timerProgressBar: true,
                    showConfirmButton: false
                });
            }
        };

        activateAccount();
    }, [params, navigate, setUser, fetchUserProfile]);

    return (
        <div className="flex justify-center items-center h-screen bg-gray-50">
            <div className="bg-white shadow-md rounded-lg p-8 text-center w-full max-w-md">
                {status === "loading" && (
                    <>
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
                        <h1 className="text-2xl font-semibold text-gray-800 mb-3">
                            {message}
                        </h1>
                        <p className="text-gray-500">Please wait...</p>
                    </>
                )}
                {status === "success" && (
                    <>
                        <div className="text-green-500 text-6xl mb-4">✓</div>
                        <h1 className="text-2xl font-semibold text-green-600 mb-3">
                            {message}
                        </h1>
                        <p className="text-gray-600">
                            Redirecting you to home page...
                        </p>
                    </>
                )}
                {status === "error" && (
                    <>
                        <div className="text-red-500 text-6xl mb-4">✗</div>
                        <h1 className="text-2xl font-semibold text-red-600 mb-3">
                            {message}
                        </h1>
                        <div className="space-y-3">
                            <button
                                onClick={() => navigate("/sign-in")}
                                className="w-full bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 transition"
                            >
                                Go to Login
                            </button>
                            <button
                                onClick={() => navigate("/")}
                                className="w-full bg-gray-500 text-white px-4 py-2 rounded-md hover:bg-gray-600 transition"
                            >
                                Go to Home
                            </button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default ActivateAccountSuccess;