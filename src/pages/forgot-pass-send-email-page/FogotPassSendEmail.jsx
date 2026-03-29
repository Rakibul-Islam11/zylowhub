import { useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import axios from "axios";

const FogotPassSendEmail = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const email = location.state?.email || "";
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");

    const handleResend = async () => {
        if (!email) return;
        setLoading(true);
        try {
            const res = await axios.post(
                "https://zilloway-server-with-ver.vercel.app/api/users/update-password",
                { email },
                { withCredentials: true }
            );
            if (res.status === 200) {
                setMessage("Reset link has been resent successfully!");
            }
        } catch (err) {
            setMessage("Failed to resend email. Try again later.", err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 px-4">
            <div className="bg-white shadow-md rounded-lg p-8 text-center w-full max-w-md">
                <h2 className="text-2xl font-semibold text-gray-800 mb-2">
                    Check Your Email
                </h2>
                <p className="text-gray-600 mb-6">
                    We sent a password reset link to{" "}
                    <span className="font-medium text-blue-600">{email}</span>. <br />
                    Please check your inbox or spam folder.
                </p>

                <button
                    onClick={handleResend}
                    disabled={loading}
                    className={`w-full bg-blue-500 text-white py-2 rounded-md hover:bg-blue-600 transition ${loading ? "opacity-50 cursor-not-allowed" : ""
                        }`}
                >
                    {loading ? "Resending..." : "Resend Email"}
                </button>

                {message && <p className="mt-4 text-sm text-green-600">{message}</p>}

                <button
                    onClick={() => navigate("/sign-in")}
                    className="mt-6 text-blue-500 hover:underline text-sm"
                >
                    Back to Sign In
                </button>
            </div>
        </div>
    );
};

export default FogotPassSendEmail;
