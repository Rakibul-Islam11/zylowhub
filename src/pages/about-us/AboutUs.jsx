const AboutUs = () => {
    return (
        <div className="max-w-5xl mx-auto px-6 py-16">
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6 text-center">
                About Us
            </h1>

            <p className="text-gray-700 text-lg leading-relaxed mb-6 text-center">
                Welcome to <span className="font-semibold">zylowhub.com</span> — a modern, trusted
                and fast-growing online platform in Bangladesh where users can easily
                <span className="font-semibold"> rent, buy, sell products</span> and even
                <span className="font-semibold"> sell tickets</span> with convenience and security.
            </p>

            <div className="bg-white shadow-md rounded-2xl p-8 mt-10">
                <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                    Our Mission
                </h2>
                <p className="text-gray-600 leading-relaxed mb-6">
                    Our mission is to build a safe, transparent and efficient digital marketplace
                    that connects buyers, sellers and service providers across the country.
                    We aim to make renting, buying, selling and ticket purchasing easier,
                    faster and completely hassle-free for everyone.
                </p>

                <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                    What We Offer
                </h2>

                <ul className="list-disc ml-6 text-gray-600 space-y-2">
                    <li>Post items for Rent</li>
                    <li>Buy & Sell Marketplace</li>
                    <li>Service Posting & Hiring System</li>
                    <li>Event & Travel Ticket Selling</li>
                    <li>Secure and User-Friendly Dashboard</li>
                    <li>Verified Listing System</li>
                </ul>

                <h2 className="text-2xl font-semibold text-gray-900 mt-8 mb-4">
                    Why Choose zylowhub.com?
                </h2>

                <p className="text-gray-600 leading-relaxed">
                    We believe that the right product, the right service and the right connection
                    at the right time can save your money, time and effort. That’s why
                    zylowhub.com is built with modern technology, a clean user-friendly interface
                    and a secure system to ensure the best possible experience for our users.
                </p>
            </div>
        </div>
    );
};

export default AboutUs;
