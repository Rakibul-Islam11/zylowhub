import { useContext, useState, useCallback, useMemo } from "react";
import { BsMegaphone } from "react-icons/bs";
import { FaDollarSign } from "react-icons/fa";
import { GiLightBulb } from "react-icons/gi";
import { TbParkingCircle } from "react-icons/tb";
import { FormContext } from "../../../../all-contextApi/FormContext/FormContext";

const CostsFees = () => {
    const { formData, setFormData } = useContext(FormContext);
    const [activeModal, setActiveModal] = useState(null);

    const [feeData, setFeeData] = useState({
        category: "",
        label: "",
        feeName: "",
        frequency: "",
        required: "",
        refundable: "",
        feeType: "",
        amount: "",
        notes: "",
    });

    // category label mapping
    const categoryMap = {
        admin: "Administrative",
        parking: "Parking",
        utilities: "Utilities",
        other: "Other",
    };

    // ✅ Open modal and load existing data if available
    const openModal = (categoryKey) => {
        setActiveModal(categoryKey);
        const existing = formData?.fees?.find((f) => f.category === categoryKey);
        if (existing) {
            setFeeData(existing);
        } else {
            setFeeData({
                category: categoryKey,
                label: categoryMap[categoryKey],
                feeName: "",
                frequency: "",
                required: "",
                refundable: "",
                feeType: "",
                amount: "",
                notes: "",
            });
        }
    };

    // ✅ handle input change
    const handleChange = useCallback((e) => {
        const { name, value } = e.target;
        setFeeData((prev) => ({ ...prev, [name]: value }));
    }, []);

    // ✅ Save or replace by category
    const handleSaveFee = useCallback(() => {
        if (!feeData.category || !feeData.feeName || !feeData.amount) {
            alert("Please fill all required fields!");
            return;
        }

        setFormData((prev) => {
            const existingFees = prev.fees || [];
            const index = existingFees.findIndex(
                (f) => f.category === feeData.category
            );

            if (index !== -1) {
                // Replace existing fee for same category
                const updated = [...existingFees];
                updated[index] = feeData;
                return { ...prev, fees: updated };
            } else {
                // Add new category fee
                return { ...prev, fees: [...existingFees, feeData] };
            }
        });

        setActiveModal(null);
    }, [feeData, setFormData]);

    // ✅ Modal memoized
    const FeeModal = useMemo(() => {
        if (!activeModal) return null;
        return (
            <div className="fixed inset-0 flex items-center justify-center z-50 md:p-4">
                <div className="bg-white w-[90vw] md:w-[70vw] h-[80vh] rounded-lg shadow-2xl flex flex-col mb-15 overflow-scroll">
                    {/* Header */}
                    <div className="shrink-0 p-6 border-b border-gray-200">
                        <div className="flex justify-between items-center">
                            <h2 className="text-2xl font-semibold">
                                {categoryMap[activeModal]} Fee
                            </h2>
                            <button
                                onClick={() => setActiveModal(null)}
                                className="text-gray-500 hover:text-gray-700 text-2xl p-1"
                            >
                                ✕
                            </button>
                        </div>
                        <p className="text-gray-600 mt-2">
                            Let renters know the fee type and amount, when it's charged, and whether it's included in the base rent.
                        </p>
                    </div>

                    {/* Form */}
                    <div className="flex-1 overflow-y-auto p-6">
                        <form className="space-y-6">
                            {/* Category */}
                            <div>
                                <label className="block font-medium text-gray-800 mb-2">Category</label>
                                <input
                                    type="text"
                                    value={categoryMap[activeModal]}
                                    disabled
                                    className="w-full border border-gray-300 bg-gray-100 rounded-lg px-4 py-3"
                                />
                            </div>

                            {/* Fee Name */}
                            <div>
                                <label className="block font-medium text-gray-800 mb-2">
                                    Fee name<span className="text-red-500">*</span>
                                </label>
                                <select
                                    name="feeName"
                                    value={feeData.feeName}
                                    onChange={handleChange}
                                    className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-blue-500 focus:ring-2 focus:ring-blue-200"
                                >
                                    <option value="">Select</option>
                                    <option>Application Fee</option>
                                    <option>Admin Fee</option>
                                    <option>Processing Fee</option>
                                    <option>Setup Fee</option>
                                </select>
                            </div>

                            {/* Frequency */}
                            <div>
                                <label className="block font-medium text-gray-800 mb-2">
                                    Payment frequency<span className="text-red-500">*</span>
                                </label>
                                <select
                                    name="frequency"
                                    value={feeData.frequency}
                                    onChange={handleChange}
                                    className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-blue-500 focus:ring-2 focus:ring-blue-200"
                                >
                                    <option value="">Select</option>
                                    <option>One-time</option>
                                    <option>Monthly</option>
                                    <option>Yearly</option>
                                </select>
                            </div>

                            {/* Required */}
                            <div>
                                <label className="block font-medium text-gray-800 mb-3">
                                    Is this fee required?<span className="text-red-500">*</span>
                                </label>
                                <div className="space-y-3">
                                    {["Included in base rent", "Required", "Optional"].map((item) => (
                                        <label key={item} className="flex items-center gap-3">
                                            <input
                                                type="radio"
                                                name="required"
                                                value={item}
                                                checked={feeData.required === item}
                                                onChange={handleChange}
                                            />
                                            <span>{item}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            {/* Refundable */}
                            <div>
                                <label className="block font-medium text-gray-800 mb-3">
                                    Is this fee refundable? <span className="text-gray-500 text-sm">(optional)</span>
                                </label>
                                <div className="space-y-3">
                                    {["Non-refundable", "Refundable"].map((item) => (
                                        <label key={item} className="flex items-center gap-3">
                                            <input
                                                type="radio"
                                                name="refundable"
                                                value={item}
                                                checked={feeData.refundable === item}
                                                onChange={handleChange}
                                            />
                                            <span>{item}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            {/* Fee Type */}
                            <div>
                                <label className="block font-medium text-gray-800 mb-3">
                                    Is this a flat fee, or does it fall in a range? <span className="text-red-500">*</span>
                                </label>
                                <div className="space-y-3">
                                    {["Flat fee", "Flat fee, per item", "Fee range"].map((item) => (
                                        <label key={item} className="flex items-center gap-3">
                                            <input
                                                type="radio"
                                                name="feeType"
                                                value={item}
                                                checked={feeData.feeType === item}
                                                onChange={handleChange}
                                            />
                                            <span>{item}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            {/* Amount */}
                            <div>
                                <label className="block font-medium text-gray-800 mb-2">
                                    Fee amount<span className="text-red-500">*</span>
                                </label>
                                <div className="relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                                    <input
                                        type="number"
                                        name="amount"
                                        value={feeData.amount}
                                        onChange={handleChange}
                                        className="w-full border border-gray-300 rounded-lg pl-8 pr-4 py-3 focus:outline-blue-500 focus:ring-2 focus:ring-blue-200"
                                        placeholder="0.00"
                                    />
                                </div>
                            </div>

                            {/* Notes */}
                            <div>
                                <label className="block font-medium text-gray-800 mb-2">
                                    Additional notes <span className="text-gray-500 text-sm">(optional)</span>
                                </label>
                                <textarea
                                    name="notes"
                                    value={feeData.notes}
                                    onChange={handleChange}
                                    rows="4"
                                    className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-blue-500 focus:ring-2 focus:ring-blue-200 resize-none"
                                />
                            </div>
                        </form>
                    </div>

                    {/* Footer */}
                    <div className="shrink-0 p-6 border-t border-gray-200 bg-gray-50 rounded-b-lg">
                        <div className="flex justify-end gap-3">
                            <button
                                type="button"
                                onClick={() => setActiveModal(null)}
                                className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-100 transition"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={handleSaveFee}
                                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                            >
                                Save Fee
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }, [activeModal, feeData, handleChange, handleSaveFee]);

    return (
        <div className="w-full min-h-screen flex flex-col items-center  md:py-10">
            <div className="bg-white rounded-xl shadow-md border border-gray-200 p-6 md:w-[90%] max-w-2xl">
                <h2 className="text-2xl font-semibold text-gray-800 mb-2">First, let’s add your property</h2>
                <p className="text-gray-600 mb-6">Add fees associated with the property:</p>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <button onClick={() => openModal("admin")} className="flex flex-col items-center justify-center bg-gray-50 p-6 rounded-xl border hover:border-blue-500 transition">
                        <BsMegaphone className="text-3xl text-blue-600 mb-2" />
                        <span>Administrative</span>
                    </button>
                    <button onClick={() => openModal("parking")} className="flex flex-col items-center justify-center bg-gray-50 p-6 rounded-xl border hover:border-blue-500 transition">
                        <TbParkingCircle className="text-3xl text-blue-600 mb-2" />
                        <span>Parking</span>
                    </button>
                    <button onClick={() => openModal("utilities")} className="flex flex-col items-center justify-center bg-gray-50 p-6 rounded-xl border hover:border-blue-500 transition">
                        <GiLightBulb className="text-3xl text-blue-600 mb-2" />
                        <span>Utilities</span>
                    </button>
                    <button onClick={() => openModal("other")} className="flex flex-col items-center justify-center bg-gray-50 p-6 rounded-xl border hover:border-blue-500 transition">
                        <FaDollarSign className="text-3xl text-blue-600 mb-2" />
                        <span>Other</span>
                    </button>
                </div>
            </div>

            {/* Overview */}
            {/* Overview */}
            {formData?.fees?.length > 0 && (
                <div className="w-[90%] max-w-2xl bg-white mt-6 p-6 rounded-xl shadow border border-gray-200">
                    <h3 className="text-xl font-semibold text-gray-800 mb-4">Overview</h3>
                    <div className="space-y-4">
                        {formData.fees.map((fee, i) => (
                            <div key={i} className="p-4 border rounded-lg flex justify-between items-start">
                                <div>
                                    <h4 className="font-semibold">{categoryMap[fee.category]}</h4>
                                    <p className="text-gray-600 text-sm">{fee.feeName} — ${fee.amount}</p>
                                    {fee.notes && <p className="text-gray-500 text-sm mt-1">{fee.notes}</p>}
                                </div>

                                <div className="flex flex-col items-end gap-2">
                                    {/* Edit button */}
                                    <button
                                        onClick={() => openModal(fee.category)}
                                        className="text-blue-600 hover:underline text-sm"
                                    >
                                        Edit
                                    </button>

                                    {/* Delete button */}
                                    <button
                                        onClick={() => {
                                            if (window.confirm("Are you sure you want to delete this fee?")) {
                                                setFormData((prev) => ({
                                                    ...prev,
                                                    fees: prev.fees.filter((_, index) => index !== i),
                                                }));
                                            }
                                        }}
                                        className="text-red-600 hover:underline text-sm"
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}


            {FeeModal}
        </div>
    );
};

export default CostsFees;
