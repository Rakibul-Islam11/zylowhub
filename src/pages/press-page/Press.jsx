const Press = () => {
    return (
        <div className="max-w-6xl mx-auto px-6 py-16">
            {/* Header */}
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 text-center mb-4">
                zylowhub Press & Media
            </h1>
            <p className="text-gray-700 text-lg text-center mb-12">
                Official news, updates, brand assets, and media resources from zylowhub.com —
                Bangladesh’s growing digital marketplace for renting, buying, selling,
                and ticket services.
            </p>

            {/* Latest News Section */}
            <div className="mb-14">
                <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                    Latest News & Announcements
                </h2>

                <div className="space-y-6">
                    {/* Example News 1 */}
                    <div className="border rounded-xl p-6 hover:shadow-lg transition">
                        <h3 className="text-xl font-semibold text-gray-800">
                            zylowhub Launches New Verified Listing System
                        </h3>
                        <p className="text-gray-600 mt-2">
                            zylowhub introduces a new verification process to ensure safer and more
                            reliable product listings for users across Bangladesh.
                        </p>
                        <p className="text-gray-500 text-sm mt-2">Published: January 2025</p>
                    </div>

                    {/* Example News 2 */}
                    <div className="border rounded-xl p-6 hover:shadow-lg transition">
                        <h3 className="text-xl font-semibold text-gray-800">
                            Partnership Announced for Nationwide Ticket Services
                        </h3>
                        <p className="text-gray-600 mt-2">
                            A new partnership expands zylowhub’s ticket selling service,
                            making event and travel ticket purchasing more accessible.
                        </p>
                        <p className="text-gray-500 text-sm mt-2">Published: December 2024</p>
                    </div>

                    {/* Example News 3 */}
                    <div className="border rounded-xl p-6 hover:shadow-lg transition">
                        <h3 className="text-xl font-semibold text-gray-800">
                            zylowhub Reaches 100,000 Active Users Nationwide
                        </h3>
                        <p className="text-gray-600 mt-2">
                            The platform hits a major milestone with impressive growth
                            across renting, buying, selling and ticket services.
                        </p>
                        <p className="text-gray-500 text-sm mt-2">Published: October 2024</p>
                    </div>
                </div>
            </div>

            {/* Brand Assets Section */}
            <div className="mb-14">
                <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                    Brand Assets
                </h2>

                <p className="text-gray-600 mb-4">
                    Download and use our official logo, brand colors and media kit
                    following our guidelines. These assets are provided for journalists,
                    partners and media organizations.
                </p>

                <ul className="list-disc ml-6 text-gray-700 space-y-2 mb-6">
                    <li>zylowhub Official Logo (Light & Dark)</li>
                    <li>Brand Color Guide</li>
                    <li>Company Introduction PDF</li>
                    <li>Press Media Kit</li>
                </ul>

                <button className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
                    Download Media Kit
                </button>
            </div>

            {/* Press Contact */}
            <div className="bg-white shadow-md rounded-2xl p-8">
                <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                    Press Contact
                </h2>

                <p className="text-gray-700 leading-relaxed">
                    For media inquiries, interviews, partnership discussions, or
                    official statements, please reach out to our press department.
                </p>

                <p className="mt-4">
                    <span className="font-semibold text-gray-900">Email:</span>{" "}
                    <span className="text-blue-600">press@zylowhub.com</span>
                </p>

                <p className="mt-2">
                    <span className="font-semibold text-gray-900">Phone:</span>{" "}
                    +880 1700-000000
                </p>
            </div>
        </div>
    );
};

export default Press;
