import { GiPawPrint } from "react-icons/gi";
import { FormContext } from "../../../../all-contextApi/FormContext/FormContext";
import { useContext } from "react";

const ScreeningCriteria = () => {
    const { formData, setFormData } = useContext(FormContext);

    // ✅ Handle pets allowed Yes/No
    const handlePetPolicy = (value) => {
        setFormData((prev) => ({
            ...prev,
            petsAllowed: value, // "Yes" or "No"
        }));
    };

    // ✅ Handle pet policy negotiable checkbox
    const handleNegotiable = (e) => {
        setFormData((prev) => ({
            ...prev,
            petPolicyNegotiable: e.target.checked,
        }));
    };

    return (
        <div className="md:p-6 max-w-5xl mx-auto flex flex-col md:flex-row justify-between gap-6">
            {/* Left Section */}
            <div className="flex-1">
                <h2 className="text-xl md:text-2xl font-semibold mb-2">
                    Tell us about your pet policy
                </h2>
                <p className="text-gray-600 mb-4">
                    Are pets allowed? <span className="text-red-500">*</span>
                </p>

                {/* ✅ Yes/No Selection */}
                <div className="flex gap-3 mb-4">
                    <button
                        onClick={() => handlePetPolicy("Yes")}
                        className={`px-5 py-2 border rounded-md transition ${formData.petsAllowed === "Yes"
                                ? "bg-blue-600 text-white border-blue-600"
                                : "border-gray-300 hover:bg-blue-50"
                            }`}
                    >
                        Yes
                    </button>
                    <button
                        onClick={() => handlePetPolicy("No")}
                        className={`px-5 py-2 border rounded-md transition ${formData.petsAllowed === "No"
                                ? "bg-blue-600 text-white border-blue-600"
                                : "border-gray-300 hover:bg-blue-50"
                            }`}
                    >
                        No
                    </button>
                </div>

                {/* ✅ Negotiable Checkbox */}
                <div className="flex items-center space-x-2 mb-6">
                    <input
                        type="checkbox"
                        checked={formData.petPolicyNegotiable || false}
                        onChange={handleNegotiable}
                        className="w-4 h-4 text-blue-600"
                    />
                    <span className="text-gray-700">Pet policy is negotiable</span>
                </div>

                <a
                    href="#"
                    className="text-blue-700 hover:underline text-sm"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    Learn more about assistance animal exemptions
                    <span className="ml-1">↗</span>
                </a>
            </div>

            {/* Right Info Card */}
            <div className="md:w-1/3">
                <div className="border border-gray-200 rounded-md p-4 shadow-sm bg-white">
                    <div className="flex items-center space-x-2 mb-2">
                        <GiPawPrint className="text-blue-600 w-5 h-5" />
                        <h3 className="font-semibold text-gray-800">Renters love their pets</h3>
                    </div>
                    <p className="text-gray-700 text-sm mb-2">
                        Fifty-nine percent of renters have at least one pet.* Allowing pets
                        may attract more applicants.
                    </p>
                    <p className="text-xs text-gray-500">
                        *Source: zylowhub Consumer Housing Trends Report 2023
                    </p>
                </div>
            </div>
        </div>
    );
};

export default ScreeningCriteria;
