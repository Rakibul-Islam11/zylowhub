import { useState } from "react";

const AddressUpdate = () => {
    const [address, setAddress] = useState("");
    const [contactNumber, setContactNumber] = useState("");
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage("");

        if (!contactNumber && !address) {
            setMessage("Please enter at least one field to update");
            setLoading(false);
            return;
        }

        try {
            const res = await fetch("https://zilloway-server-with-ver.vercel.app/api/update-address/update", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ address, contactNumber }),
            });

            const data = await res.json();

            if (data.success) {
                setMessage("Updated successfully!");
            } else {
                setMessage(data.message || "Failed to update");
            }
        } catch (error) {
            setMessage("Server error: " + error.message);
        }

        setLoading(false);
    };

    return (
        <div className="max-w-lg mx-auto p-6 bg-white shadow-md rounded-lg mt-10">
            <h2 className="text-2xl font-semibold mb-4 text-center">Update Contact Info</h2>

            {message && (
                <p className="text-center mb-4 text-sm text-green-600 font-semibold">
                    {message}
                </p>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block mb-1 font-medium">Contact Number</label>
                    <input
                        type="text"
                        className="w-full p-3 border rounded-md focus:outline-none focus:ring focus:ring-blue-400"
                        placeholder="Enter contact number"
                        value={contactNumber}
                        onChange={(e) => setContactNumber(e.target.value)}
                    />
                </div>

                <div>
                    <label className="block mb-1 font-medium">Address</label>
                    <textarea
                        className="w-full p-3 border rounded-md focus:outline-none focus:ring focus:ring-blue-400"
                        placeholder="Enter address"
                        rows="3"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                    ></textarea>
                </div>

                <button
                    type="submit"
                    className="w-full bg-blue-600 text-white py-3 rounded-md hover:bg-blue-700 transition"
                    disabled={loading}
                >
                    {loading ? "Updating..." : "Update Now"}
                </button>
            </form>
        </div>
    );
};

export default AddressUpdate;
