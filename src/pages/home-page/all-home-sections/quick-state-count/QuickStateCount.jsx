import './quickstate.css';

const QuickStateCount = () => {
    return (
        <div className="flex items-center justify-center relative overflow-hidden  md:py-12 px-4 ">
            {/* Background Blur Effects - White Theme */}
            <div className="absolute inset-0 overflow-hidden">
                <div className="absolute -top-40 -left-40 w-60 h-60 md:w-80 md:h-80 bg-blue-50 rounded-full blur-3xl"></div>
                <div className="absolute -bottom-40 -right-40 w-60 h-60 md:w-80 md:h-80 bg-purple-50 rounded-full blur-3xl"></div>
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-60 h-60 md:w-80 md:h-80 bg-pink-50 rounded-full blur-3xl"></div>
            </div>

            <div className="relative z-10 w-full max-w-6xl mx-auto">
                <div className="grid grid-cols-2 md:grid-cols-4  md:gap-8 lg:gap-12">
                    <div className="text-center p-4">
                        <div className="text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-bold bg-linear-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                            10K+
                        </div>
                        <div className="text-gray-600 font-medium mt-2 text-sm md:text-base lg:text-lg">
                            Properties
                        </div>
                    </div>
                    <div className="text-center p-4">
                        <div className="text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-bold bg-linear-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                            5K+
                        </div>
                        <div className="text-gray-600 font-medium mt-2 text-sm md:text-base lg:text-lg">
                            Jobs
                        </div>
                    </div>
                    <div className="text-center p-4">
                        <div className="text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-bold bg-linear-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                            15K+
                        </div>
                        <div className="text-gray-600 font-medium mt-2 text-sm md:text-base lg:text-lg">
                            Products
                        </div>
                    </div>
                    <div className="text-center p-4">
                        <div className="text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-bold bg-linear-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                            50K+
                        </div>
                        <div className="text-gray-600 font-medium mt-2 text-sm md:text-base lg:text-lg">
                            Users
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default QuickStateCount;