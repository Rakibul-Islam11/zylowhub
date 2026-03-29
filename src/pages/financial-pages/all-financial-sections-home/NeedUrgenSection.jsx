const NeedUrgenSection = () => {
    return (
        <section className="bg-gray-50 py-20">
            <div className="max-w-7xl mx-auto px-6">

                {/* TOP INTRO */}
                <div className="mb-16">
                    <h2 className="text-4xl font-extrabold text-gray-900 mb-4">
                        Need Cash Urgently?
                    </h2>
                    <p className="text-lg text-gray-600 max-w-3xl">
                        Medical bills, rent due, car repair, or emergency expenses — we help you get funds fast.
                    </p>
                </div>

                {/* HOW IT WORKS */}
                <div>
                    <h3 className="text-3xl font-extrabold text-gray-900 mb-10">
                        How It Works
                    </h3>

                    <div className="grid md:grid-cols-3 gap-8">

                        {/* Card 1 */}
                        <div className="bg-white rounded-2xl p-8 shadow-sm hover:shadow-lg transition duration-300">
                            <h4 className="text-xl font-bold text-gray-900 mb-4">
                                1. Fill the Form
                            </h4>
                            <p className="text-gray-600">
                                Quick and secure application process.
                            </p>
                        </div>

                        {/* Card 2 */}
                        <div className="bg-white rounded-2xl p-8 shadow-sm hover:shadow-lg transition duration-300">
                            <h4 className="text-xl font-bold text-gray-900 mb-4">
                                2. Get Matched
                            </h4>
                            <p className="text-gray-600">
                                We connect you with trusted lenders.
                            </p>
                        </div>

                        {/* Card 3 */}
                        <div className="bg-white rounded-2xl p-8 shadow-sm hover:shadow-lg transition duration-300">
                            <h4 className="text-xl font-bold text-gray-900 mb-4">
                                3. Receive Funds
                            </h4>
                            <p className="text-gray-600">
                                Funds deposited as soon as next business day.
                            </p>
                        </div>

                    </div>
                </div>

            </div>
        </section>
    );
};

export default NeedUrgenSection;
