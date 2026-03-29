const HaveStillQp = () => {
    return (
        <div className="flex justify-center items-center py-16 bg-gray-50">
            <div className="text-center bg-white border border-gray-200 rounded-2xl shadow-sm px-8 py-12 w-full max-w-2xl">
                <h2 className="text-2xl font-semibold text-gray-800 mb-3">
                    Still Have Questions?
                </h2>
                <p className="text-gray-500 mb-8">
                    Can’t find the answer you’re looking for? Our support team is here to
                    help.
                </p>

                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <button className="px-6 py-3 bg-yellow-500 hover:bg-yellow-600 text-white font-semibold rounded-md shadow-md transition-all">
                        Contact Support
                    </button>
                    <button className="px-6 py-3 border border-gray-300 text-gray-700 font-medium rounded-md hover:bg-gray-100 transition-all">
                        Browse Help Center
                    </button>
                </div>
            </div>
        </div>
    );
};

export default HaveStillQp;
