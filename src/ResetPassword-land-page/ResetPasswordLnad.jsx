import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";

const ResetPasswordLnad = () => {
    const navigate = useNavigate();
    const location = useLocation();

    // query থেকে token এবং email বের করা
    const query = new URLSearchParams(location.search);
    const token = query.get("token");
    const email = query.get("email");

    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (password !== confirmPassword) {
            return setMessage("Passwords do not match");
        }

        try {
            setLoading(true);
            const res = await axios.put(
                "https://zilloway-server-with-ver.vercel.app/api/users/reset-password",
                { token, email, password },
                { withCredentials: true }
            );

            if (res.status === 200) {
                setMessage("Password has been reset successfully!");
                setTimeout(() => navigate("/sign-in"), 2000);
            }
        } catch (err) {
            (err);
            setMessage("Reset failed. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 px-4">
            <div className="bg-white shadow-md rounded-lg p-8 text-center w-full max-w-md">
                <h2 className="text-2xl font-semibold text-gray-800 mb-2">
                    Set New Password
                </h2>
                <p className="text-gray-600 mb-6">
                    Enter a new password for your account linked with{" "}
                    <span className="font-medium text-blue-600">{email}</span>
                </p>

                <form onSubmit={handleSubmit}>
                    <input
                        type="password"
                        placeholder="New password"
                        className="w-full border border-gray-300 rounded-md px-3 py-2 mb-3 focus:outline-none focus:ring-1 focus:ring-blue-500"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />

                    <input
                        type="password"
                        placeholder="Confirm new password"
                        className="w-full border border-gray-300 rounded-md px-3 py-2 mb-4 focus:outline-none focus:ring-1 focus:ring-blue-500"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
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

                {message && (
                    <p className="mt-4 text-sm text-green-600">{message}</p>
                )}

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

export default ResetPasswordLnad;
