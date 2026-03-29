import financeHeroImae from "../../../assets/finance-imagw/fnimg.jpg";

const FinancialHeroSection = () => {
    return (
        <section
            className="relative min-h-[100svh] flex items-center bg-cover bg-center"
            style={{ backgroundImage: `url(${financeHeroImae})` }}
        >
            {/* Overlay */}
            <div className="absolute inset-0 bg-blue-950/70"></div>

            <div className="relative max-w-7xl mx-auto w-full px-5 sm:px-8 lg:px-12 py-14 sm:py-20 grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">

                {/* LEFT CONTENT */}
                <div className="text-white text-center lg:text-left order-2 lg:order-1">
                    <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold leading-tight mb-5">
                        Get Approved for a Quick Loan in Minutes
                    </h1>

                    <p className="text-base sm:text-lg text-blue-100 mb-8 max-w-xl mx-auto lg:mx-0">
                        Bad credit welcome. Fast approval. Funds as soon as next business day.
                    </p>

                    <div className="flex flex-col sm:flex-row sm:flex-wrap justify-center lg:justify-start gap-4 sm:gap-6 text-sm sm:text-base font-medium">
                        <div className="flex items-center gap-2 justify-center lg:justify-start">
                            <span className="text-green-300 text-lg">✓</span>
                            <span>Secure Process</span>
                        </div>

                        <div className="flex items-center gap-2 justify-center lg:justify-start">
                            <span className="text-green-300 text-lg">✓</span>
                            <span>Trusted Lenders</span>
                        </div>

                        <div className="flex items-center gap-2 justify-center lg:justify-start">
                            <span className="text-green-300 text-lg">✓</span>
                            <span>USA Borrowers</span>
                        </div>
                    </div>
                </div>

                {/* FORM CARD */}
                <div className="w-full flex justify-center lg:justify-end order-1 lg:order-2">
                    <div className="bg-white rounded-2xl shadow-2xl p-6 sm:p-8 w-full max-w-md">
                        <form className="space-y-4 sm:space-y-5">

                            <select className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-blue-500">
                                <option>Loan Amount</option>
                                <option>$1,000</option>
                                <option>$2,000</option>
                                <option>$5,000</option>
                            </select>

                            <input
                                type="text"
                                placeholder="Full Name"
                                className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />

                            <input
                                type="email"
                                placeholder="Email Address"
                                className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />

                            <input
                                type="tel"
                                placeholder="Phone Number"
                                className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />

                            <input
                                type="text"
                                placeholder="Zip Code"
                                className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />

                            <button
                                type="submit"
                                className="w-full bg-green-500 hover:bg-green-600 text-white font-semibold py-3 rounded-lg transition duration-300 text-sm sm:text-base"
                            >
                                Get My Loan Offer
                            </button>

                        </form>
                    </div>
                </div>

            </div>
        </section>
    );
};

export default FinancialHeroSection;
