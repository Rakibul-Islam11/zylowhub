const Blog = () => {
    return (
        <div className="max-w-6xl mx-auto px-6 py-16">
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 text-center mb-4">
                Our Blog
            </h1>

            <p className="text-gray-700 text-lg text-center mb-12">
                Explore helpful guides, marketplace insights, rental tips, product trends,
                and updates from zylowhub.com.
            </p>

            {/* Blog List Grid */}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-10">

                {/* Blog Card 1 */}
                <div className="border rounded-xl overflow-hidden hover:shadow-lg transition">
                    <div className="h-48 bg-gray-200"></div>
                    <div className="p-6">
                        <h3 className="text-xl font-semibold text-gray-900">
                            How to Post Your First Rent Listing
                        </h3>
                        <p className="text-gray-600 mt-2">
                            A complete guide to posting your rental items safely and effectively
                            on zylowhub.
                        </p>
                        <p className="text-sm text-gray-500 mt-4">Published: Jan 2025</p>
                    </div>
                </div>

                {/* Blog Card 2 */}
                <div className="border rounded-xl overflow-hidden hover:shadow-lg transition">
                    <div className="h-48 bg-gray-200"></div>
                    <div className="p-6">
                        <h3 className="text-xl font-semibold text-gray-900">
                            Top Tips for Buying and Selling Online
                        </h3>
                        <p className="text-gray-600 mt-2">
                            Learn the best practices to stay safe and get the best deals when
                            using online marketplaces.
                        </p>
                        <p className="text-sm text-gray-500 mt-4">Published: Dec 2024</p>
                    </div>
                </div>

                {/* Blog Card 3 */}
                <div className="border rounded-xl overflow-hidden hover:shadow-lg transition">
                    <div className="h-48 bg-gray-200"></div>
                    <div className="p-6">
                        <h3 className="text-xl font-semibold text-gray-900">
                            Why Online Ticket Booking is Growing Fast
                        </h3>
                        <p className="text-gray-600 mt-2">
                            Understand why online ticket purchases are becoming the new standard
                            across Bangladesh.
                        </p>
                        <p className="text-sm text-gray-500 mt-4">Published: Nov 2024</p>
                    </div>
                </div>

                {/* Blog Card 4 */}
                <div className="border rounded-xl overflow-hidden hover:shadow-lg transition">
                    <div className="h-48 bg-gray-200"></div>
                    <div className="p-6">
                        <h3 className="text-xl font-semibold text-gray-900">
                            How Verified Listings Improve Marketplace Trust
                        </h3>
                        <p className="text-gray-600 mt-2">
                            Learn how verified posts make buying, selling, and renting safer
                            for all users.
                        </p>
                        <p className="text-sm text-gray-500 mt-4">Published: Oct 2024</p>
                    </div>
                </div>

                {/* Blog Card 5 */}
                <div className="border rounded-xl overflow-hidden hover:shadow-lg transition">
                    <div className="h-48 bg-gray-200"></div>
                    <div className="p-6">
                        <h3 className="text-xl font-semibold text-gray-900">
                            Marketplace Trends to Watch in 2025
                        </h3>
                        <p className="text-gray-600 mt-2">
                            Discover the latest digital marketplace trends shaping
                            the future of online commerce.
                        </p>
                        <p className="text-sm text-gray-500 mt-4">Published: Sep 2024</p>
                    </div>
                </div>

                {/* Blog Card 6 */}
                <div className="border rounded-xl overflow-hidden hover:shadow-lg transition">
                    <div className="h-48 bg-gray-200"></div>
                    <div className="p-6">
                        <h3 className="text-xl font-semibold text-gray-900">
                            Safety Guide for First-Time Sellers
                        </h3>
                        <p className="text-gray-600 mt-2">
                            A simple safety guide every new seller should follow before
                            listing a product.
                        </p>
                        <p className="text-sm text-gray-500 mt-4">Published: Aug 2024</p>
                    </div>
                </div>

            </div>

            {/* Footer Note */}
            <div className="text-center mt-16">
                <p className="text-gray-700">
                    More articles coming soon. Stay tuned for updates from zylowhub.com!
                </p>
            </div>
        </div>
    );
};

export default Blog;
