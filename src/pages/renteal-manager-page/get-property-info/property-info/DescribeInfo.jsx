import { useContext } from "react";
import { FormContext } from "../../../../all-contextApi/FormContext/FormContext";

const DescribeInfo = () => {
    const { formData, setFormData } = useContext(FormContext);

    // handle change and update context directly
    const handleDescriptionChange = (e) => {
        const { value } = e.target;
        setFormData({
            ...formData,
            description: value
        });
    };

    return (
        <div className="max-w-4xl mx-auto md:p-6 mb-30">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-xl md:text-3xl font-bold text-gray-900 mb-1 md:mb-4">
                    Describe the property
                </h1>
                <p className="text-md md:text-lg text-gray-700">
                    Write several sentences describing the upgrades and desirable features that will attract renters to your property.
                </p>
            </div>

            {/* Property Description Section */}
            <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6 mb-8">
                <h2 className="text-xl font-semibold text-gray-800 mb-4">
                    Property description
                </h2>

                {/* Example */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                    <p className="text-sm text-blue-800 italic">
                        Example: Freshly painted home with new appliances and carpeting.<br />
                        Easy walking to public transit and a great neighborhood.
                    </p>
                </div>

                {/* Textarea */}
                <div className="mb-4">
                    <textarea
                        name="description"
                        value={formData.description || ""}
                        onChange={handleDescriptionChange}
                        placeholder="Describe your property in detail..."
                        className="w-full h-48 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors resize-none"
                        maxLength={5000}
                    />
                </div>

                {/* Character Count */}
                <div className="flex justify-end">
                    <span className={`text-sm ${(formData.description?.length || 0) > 5000 ? 'text-red-600' : 'text-gray-500'}`}>
                        {formData.description?.length || 0}/5000 characters
                    </span>
                </div>
            </div>

            {/* Divider */}
            <div className="relative mb-8">
                <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-300"></div>
                </div>
            </div>

            {/* Tips Section */}
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">
                    Tips for property descriptions
                </h3>

                <ul className="space-y-3 text-gray-700">
                    <li className="flex items-start">
                        <svg className="w-5 h-5 text-yellow-600 mr-2 mt-0.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span>Market the property's proximity to transit, dining, shopping, and other local attractions</span>
                    </li>

                    <li className="flex items-start">
                        <svg className="w-5 h-5 text-yellow-600 mr-2 mt-0.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span>Mention upgrades, attractive amenities, and other appealing details</span>
                    </li>

                    <li className="flex items-start">
                        <svg className="w-5 h-5 text-yellow-600 mr-2 mt-0.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span>Indicate whether you live on-site</span>
                    </li>
                </ul>
            </div>
        </div>
    );
};

export default DescribeInfo;
