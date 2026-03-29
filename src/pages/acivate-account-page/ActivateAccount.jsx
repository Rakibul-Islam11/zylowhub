import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import axios from "axios";

const ActivateAccount = () => {
    const [params] = useSearchParams();
    const [message, setMessage] = useState("Activating account...");
    const [resendMsg, setResendMsg] = useState("");
    const [loading, setLoading] = useState(false);

    const email = params.get("email");
    const token = params.get("token");

    useEffect(() => {
        if (!token) {
            setMessage("Please check your email to activate your account.");
            return;
        }

        const activate = async () => {
            try {
                const res = await axios.post(
                    "https://zilloway-server-with-ver.vercel.app/api/users/activate",
                    { token }
                );
                setMessage(res.data.message);
            } catch (err) {
                setMessage(err.response?.data?.message || "Activation failed");
            }
        };
        activate();
    }, [token]);

    // ✅ Resend verification email handler
    const handleResend = async () => {
        if (!email) {
            setResendMsg("Missing email information.");
            return;
        }
        try {
            setLoading(true);
            const res = await axios.post(
                "https://zilloway-server-with-ver.vercel.app/api/users/resend-verification",
                { email }
            );
            setResendMsg(res.data.message || "Verification email resent!");
        } catch (err) {
            setResendMsg(err.response?.data?.message || "Failed to resend email");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex justify-center items-center h-screen bg-gray-50">
            <div className="bg-white shadow-md rounded-lg p-8 text-center w-full max-w-md">
                <h1 className="text-xl font-semibold text-gray-800 mb-4">{message}</h1>

                {message.includes("check your email") && (
                    <div>
                        <p className="text-gray-600 mb-3">
                            Didn’t get the verification email?
                        </p>
                        <button
                            onClick={handleResend}
                            disabled={loading}
                            className={`bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 transition ${loading ? "opacity-50 cursor-not-allowed" : ""
                                }`}
                        >
                            {loading ? "Resending..." : "Resend Verification Email"}
                        </button>

                        {resendMsg && (
                            <p className="text-green-600 text-sm mt-3">{resendMsg}</p>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ActivateAccount;
