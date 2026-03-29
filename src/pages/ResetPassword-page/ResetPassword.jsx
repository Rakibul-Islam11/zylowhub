import { useSearchParams, useNavigate } from "react-router-dom";
import { useState } from "react";
import axios from "axios";

const ResetPassword = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const token = searchParams.get("token");
    const email = searchParams.get("email");

    const [password, setPassword] = useState("");
    const [confirm, setConfirm] = useState("");
    const [loading, setLoading] = useState(false);
    const [msg, setMsg] = useState("");

    const handleReset = async (e) => {
        e.preventDefault();
        if (password !== confirm) {
            return setMsg("Passwords do not match!");
        }

        try {
            setLoading(true);
            const res = await axios.put(
                "https://zilloway-server-with-ver.vercel.app/api/users/reset-password",
                { token, email, password },
                { withCredentials: true }
            );

            if (res.status === 200) {
                setMsg("Password reset successful! Redirecting...");
                setTimeout(() => navigate("/sign-in"), 2000);
            }
        } catch (err) {
            setMsg(err.response?.data?.message || "Something went wrong!");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 px-4">
            <div className="bg-white shadow-md rounded-lg p-8 text-center w-full max-w-md">
                <h2 className="text-2xl font-semibold text-gray-800 mb-2">
                    Reset Your Password
                </h2>
                <form onSubmit={handleReset}>
                    <input
                        type="password"
                        placeholder="New Password"
                        className="w-full border px-3 py-2 rounded mb-3"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                    <input
                        type="password"
                        placeholder="Confirm Password"
                        className="w-full border px-3 py-2 rounded mb-4"
                        value={confirm}
                        onChange={(e) => setConfirm(e.target.value)}
                    />

                    <button
                        type="submit"
                        disabled={loading}
                        className={`w-full bg-blue-500 text-white py-2 rounded-md hover:bg-blue-600 transition ${loading ? "opacity-50 cursor-not-allowed" : ""
                            }`}
                    >
                        {loading ? "Resetting..." : "Reset Password"}
                    </button>
                </form>
                {msg && <p className="mt-4 text-sm text-gray-600">{msg}</p>}
            </div>
        </div>
    );
};

export default ResetPassword;
