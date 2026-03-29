import { useContext } from "react";
import { FormContext } from "../../../../all-contextApi/FormContext/FormContext";

const Amenities = () => {
    const { formData, setFormData } = useContext(FormContext);

    // ✅ Checkbox & Radio handler
    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;

        setFormData((prev) => {
            if (type === "checkbox") {
                const existing = prev[name] || [];
                return {
                    ...prev,
                    [name]: checked
                        ? [...existing, value] // add
                        : existing.filter((item) => item !== value) // remove
                };
            } else {
                return { ...prev, [name]: value }; // radio
            }
        });
    };

    return (
        <div className="md:p-6 max-w-4xl mx-auto mb-20">
            <h2 className="text-xl md:text-2xl font-semibold mb-1">
                Showcase what's included in your home
            </h2>
            <p className="text-gray-600 mb-6">
                Sharing more will help renters see themselves in your home.
            </p>

            {/* ========= First Row ========= */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Laundry */}
                <div>
                    <h3 className="font-semibold mb-2">
                        Laundry <span className="text-red-500">*</span>
                    </h3>
                    <div className="space-y-2">
                        {[
                            "Washer-dryer included",
                            "Washer-dryer hookups",
                            "Shared or in building",
                            "No laundry facilities"
                        ].map((item, idx) => (
                            <label key={idx} className="flex items-center space-x-2">
                                <input
                                    type="radio"
                                    name="laundry"
                                    value={item}
                                    checked={formData.laundry === item}
                                    onChange={handleChange}
                                    className="text-blue-600"
                                />
                                <span>{item}</span>
                            </label>
                        ))}
                    </div>
                </div>

                {/* Cooling */}
                <div>
                    <h3 className="font-semibold mb-2">Cooling</h3>
                    <div className="space-y-2">
                        {["Central", "Wall", "Window"].map((item, idx) => (
                            <label key={idx} className="flex items-center space-x-2">
                                <input
                                    type="checkbox"
                                    name="cooling"
                                    value={item}
                                    checked={formData.cooling?.includes(item) || false}
                                    onChange={handleChange}
                                    className="text-blue-600"
                                />
                                <span>{item}</span>
                            </label>
                        ))}
                    </div>
                </div>

                {/* Heating */}
                <div>
                    <h3 className="font-semibold mb-2">Heating</h3>
                    <div className="space-y-2">
                        {["Baseboard", "Forced air", "Heat pump", "Wall"].map((item, idx) => (
                            <label key={idx} className="flex items-center space-x-2">
                                <input
                                    type="checkbox"
                                    name="heating"
                                    value={item}
                                    checked={formData.heating?.includes(item) || false}
                                    onChange={handleChange}
                                    className="text-blue-600"
                                />
                                <span>{item}</span>
                            </label>
                        ))}
                    </div>
                </div>
            </div>

            {/* ========= Second Row ========= */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-8">
                {/* Appliances */}
                <div>
                    <h3 className="font-semibold mb-2">Appliances</h3>
                    <div className="space-y-2">
                        {[
                            "Dishwasher", "Freezer", "Microwave",
                            "Oven", "Refrigerator"
                        ].map((item, idx) => (
                            <label key={idx} className="flex items-center space-x-2">
                                <input
                                    type="checkbox"
                                    name="appliances"
                                    value={item}
                                    checked={formData.appliances?.includes(item) || false}
                                    onChange={handleChange}
                                    className="text-blue-600"
                                />
                                <span>{item}</span>
                            </label>
                        ))}
                    </div>
                </div>

                {/* Flooring */}
                <div>
                    <h3 className="font-semibold mb-2">Flooring</h3>
                    <div className="space-y-2">
                        {["Carpet", "Hardwood", "Tile"].map((item, idx) => (
                            <label key={idx} className="flex items-center space-x-2">
                                <input
                                    type="checkbox"
                                    name="flooring"
                                    value={item}
                                    checked={formData.flooring?.includes(item) || false}
                                    onChange={handleChange}
                                    className="text-blue-600"
                                />
                                <span>{item}</span>
                            </label>
                        ))}
                    </div>
                </div>

                {/* Other amenities */}
                <div className="mb-10 md:mb-0">
                    <h3 className="font-semibold mb-2">Other amenities</h3>
                    <div className="space-y-2">
                        <label className="flex items-center space-x-2">
                            <input
                                type="checkbox"
                                name="otherAmenities"
                                value="Furnished"
                                checked={formData.otherAmenities?.includes("Furnished") || false}
                                onChange={handleChange}
                                className="text-blue-600"
                            />
                            <span>Furnished</span>
                        </label>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Amenities;
