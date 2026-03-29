// src/all-contextApi/address-context/AddressContext.jsx
import { createContext, useState, useEffect } from "react";
import axios from "axios";

export const AddressContext = createContext(null);

const AddressContextMain = ({ children }) => {
    const [addressData, setAddressData] = useState(null); // Changed to null instead of []
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Fetch address data from API
    const fetchAddressData = async () => {
        try {
            setLoading(true);
            const response = await axios.get("https://zilloway-server-with-ver.vercel.app/api/update-address/get-address");

            if (response.data.success) {
                setAddressData(response.data.data); // Now it's an object
                setError(null);
            } else {
                setError(response.data.message);
            }
        } catch (error) {
            console.error("Error fetching address data:", error);
            setError("Failed to fetch address data");
        } finally {
            setLoading(false);
        }
    };

    // Refresh address data function
    const refreshAddressData = () => {
        fetchAddressData();
    };

    // Fetch address data on component mount
    useEffect(() => {
        fetchAddressData();
    }, []);

    // All context values
    const addressContextValue = {
        // Address Data (now as object)
        addressData,
        loading,
        error,
        refreshAddressData,
    };

    return (
        <AddressContext.Provider value={addressContextValue}>
            {children}
        </AddressContext.Provider>
    );
};

export default AddressContextMain;