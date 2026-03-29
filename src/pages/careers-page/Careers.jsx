const Careers = () => {
    return (
        <div className="max-w-5xl mx-auto px-6 py-16">
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4 text-center">
                Careers at zylowhub
            </h1>

            <p className="text-gray-700 text-lg leading-relaxed mb-10 text-center">
                Join the fast-growing digital marketplace of Bangladesh.
                At <span className="font-semibold">zylowhub.com</span>, we are building the future of online
                renting, buying, selling and ticket services.
                Become a part of our mission to make digital commerce easier and more accessible for everyone.
            </p>

            <div className="bg-white shadow-md rounded-2xl p-8">
                <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                    Why Work With Us?
                </h2>

                <ul className="list-disc ml-6 text-gray-700 space-y-2 mb-8">
                    <li>Work in a growing and innovative tech environment</li>
                    <li>Opportunities for learning, development and leadership</li>
                    <li>Friendly and supportive work culture</li>
                    <li>Flexible working hours</li>
                    <li>Chance to contribute to a nationwide digital platform</li>
                </ul>

                <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                    Current Open Positions
                </h2>

                <div className="space-y-6">
                    {/* Example Job 1 */}
                    <div className="border rounded-xl p-6 hover:shadow-lg transition">
                        <h3 className="text-xl font-semibold text-gray-800">Frontend Developer (React)</h3>
                        <p className="text-gray-600 mt-2">
                            We are looking for a skilled React developer who can build modern, user-friendly interfaces.
                        </p>
                        <p className="text-gray-500 mt-2 text-sm">Location: Remote / Dhaka</p>
                    </div>

                    {/* Example Job 2 */}
                    <div className="border rounded-xl p-6 hover:shadow-lg transition">
                        <h3 className="text-xl font-semibold text-gray-800">Backend Developer (Node.js)</h3>
                        <p className="text-gray-600 mt-2">
                            Join our backend engineering team to build scalable APIs and secure systems.
                        </p>
                        <p className="text-gray-500 mt-2 text-sm">Location: Remote / Dhaka</p>
                    </div>

                    {/* Example Job 3 */}
                    <div className="border rounded-xl p-6 hover:shadow-lg transition">
                        <h3 className="text-xl font-semibold text-gray-800">Content & Marketing Executive</h3>
                        <p className="text-gray-600 mt-2">
                            Help us grow our platform by creating engaging content and marketing strategies.
                        </p>
                        <p className="text-gray-500 mt-2 text-sm">Location: Dhaka</p>
                    </div>
                </div>

                <div className="mt-10 text-center">
                    <h2 className="text-2xl font-semibold text-gray-900 mb-3">
                        How to Apply
                    </h2>
                    <p className="text-gray-700">
                        Send your CV and portfolio to:
                        <span className="font-semibold text-blue-600"> careers@zylowhub.com</span>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Careers;
