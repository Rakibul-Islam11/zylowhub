import axios from "axios";
import { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import { authContext } from "../../all-contextApi/auth-context/AuthProviderFirebase";

const PopeupGetNameNum = ({ onClose }) => {
    const { user } = useContext(authContext);
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        name: "",
        phoneNumber: "",
        professionalType: "" // type থেকে professionalType এ পরিবর্তন
    });

    const [loading, setLoading] = useState(false);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        if (formData.name && formData.phoneNumber && formData.professionalType) {
            try {
                // সঠিক endpoint এ পাঠানো হচ্ছে
                const res = await axios.put(
                    `https://zilloway-server-with-ver.vercel.app/api/user-registration/update-info/${user.uid}`,
                    {
                        name: formData.name,
                        phoneNumber: formData.phoneNumber, // phone থেকে phoneNumber এ পরিবর্তন
                        professionalType: formData.professionalType,
                    }
                );

                if (res.data?.success) {
                    ("User info updated successfully:", res.data);

                    // Local storage এ save করা (যদি প্রয়োজন হয়)
                    localStorage.setItem("userFormData", JSON.stringify(formData));

                    // Success message
                    alert("Profile updated successfully!");

                    // Rental manager এ navigate
                    navigate("/rental-manager");

                    if (onClose) onClose();
                } else {
                    throw new Error(res.data?.message || "Update failed");
                }

            } catch (error) {
                console.error("Error updating user info:", error);
                alert(error.response?.data?.message || "Something went wrong while updating info.");
            }
        } else {
            alert("Please fill all fields");
        }

        setLoading(false);
    };

    // Cancel/Close বাটনে ক্লিক করলে manage-rentals/properties এ navigate করবে
    const handleCancel = () => {
        navigate("/manage-rentals/properties");
        if (onClose) onClose();
    };

    // Cross (✕) বাটনে ক্লিক করলেও manage-rentals/properties এ navigate করবে
    const handleClose = () => {
        navigate("/manage-rentals/properties");
        if (onClose) onClose();
    };

    return (
        <div className="fixed inset-0 w-full h-screen flex items-center justify-center bg-black/40 backdrop-blur-sm z-50">
            <div className="bg-white rounded-2xl shadow-lg p-6 w-[90%] max-w-sm relative">
                <button
                    onClick={handleClose}
                    className="absolute top-3 right-3 text-gray-500 hover:text-gray-700"
                    disabled={loading}
                >
                    ✕
                </button>

                <h2 className="text-xl font-semibold text-gray-800 mb-4 text-center">
                    Enter Your Details
                </h2>

                <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Name
                        </label>
                        <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleInputChange}
                            placeholder="Enter your name"
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            disabled={loading}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Phone Number
                        </label>
                        <input
                            type="tel"
                            name="phoneNumber"
                            value={formData.phoneNumber}
                            onChange={handleInputChange}
                            placeholder="Enter your phone number"
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            disabled={loading}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Select Type
                        </label>
                        <select
                            name="professionalType"
                            value={formData.professionalType}
                            onChange={handleInputChange}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            disabled={loading}
                        >
                            <option value="">Select Option</option>
                            <option value="Agent">Agent</option>
                            <option value="General User">General User</option>
                        </select>
                    </div>

                    <div className="flex gap-3 mt-3">
                        <button
                            type="button"
                            onClick={handleCancel}
                            className="w-1/2 bg-gray-200 hover:bg-gray-300 text-gray-800 font-medium py-2 rounded-lg transition-all duration-200"
                            disabled={loading}
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            className="w-1/2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg transition-all duration-200 disabled:bg-blue-400 disabled:cursor-not-allowed"
                            disabled={loading}
                        >
                            {loading ? "Updating..." : "Continue"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default PopeupGetNameNum;