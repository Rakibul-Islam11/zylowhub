import React, { useContext } from "react";
import { FormContext } from "../../../../all-contextApi/FormContext/FormContext";

const FinalDetails = () => {
    const { formData, setFormData } = useContext(FormContext);

    // Handle change for both textarea and radio inputs
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    return (
        <div className="max-w-3xl mx-auto p-6 bg-white border border-gray-200 rounded-lg shadow-sm pb-30">
            {/* Title */}
            <h2 className="text-lg md:text-xl font-semibold text-gray-800 mb-2">
                What should renters know about the lease terms?
            </h2>
            <p className="text-gray-600 mb-6 text-sm">
                Help renters decide if your property’s a good fit by including key lease details like
                duration, fees and utility costs, and other policies.
            </p>

            {/* Lease terms textarea */}
            <div className="mb-6">
                <label className="block text-gray-700 font-medium mb-2">Lease terms</label>
                <textarea
                    name="leaseTerms"
                    value={formData.leaseTerms || ""}
                    onChange={handleChange}
                    className="w-full border border-gray-300 rounded-md p-3 focus:ring-2 focus:ring-blue-500 focus:outline-none placeholder:text-sm"
                    placeholder="Example: Owner pays for water. Renter is responsible for gas and electric. Last month's rent due at signing. No smoking allowed. Up to three pets total allowed."
                    rows="4"
                ></textarea>

            </div>

            {/* Insurance question */}
            <div className="mb-6">
                <p className="text-gray-700 font-medium mb-3">
                    Do you require tenants to obtain renters insurance?
                </p>

                <label className="flex items-center space-x-2 mb-2 cursor-pointer">
                    <input
                        type="radio"
                        name="insuranceRequirement"
                        value="yes"
                        checked={formData.insuranceRequirement === "yes"}
                        onChange={handleChange}
                        className="text-blue-600"
                    />
                    <span>Yes, I require renters insurance</span>
                </label>

                <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                        type="radio"
                        name="insuranceRequirement"
                        value="no"
                        checked={formData.insuranceRequirement === "no"}
                        onChange={handleChange}
                        className="text-blue-600"
                    />
                    <span>No, I do not require renters insurance</span>
                </label>
            </div>

            {/* Sidebar Tips */}
            <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-md">
                <h3 className="font-semibold text-blue-800 mb-2">Tips for lease descriptions</h3>
                <ul className="list-disc pl-5 text-blue-900 text-sm space-y-1">
                    <li>Include the lease duration.</li>
                    <li>
                        Add your smoking and parking policies, as well as any other pet policy details not
                        already covered.
                    </li>
                    <li>Outline tenant responsibilities for maintenance, if any.</li>
                </ul>
            </div>
        </div>
    );
};

export default FinalDetails;
