import React from "react";

const TransitionUptime = () => {
    return (
        <div className=" px-4 md:px-10 pt-3 md:pt-0">
            <div className="w-full bg-linear-to-r  from-gray-900 to-black text-white py-8 rounded-2xl flex flex-col md:flex-row justify-between items-center gap-10 px-6 shadow-xl">
                <div className="text-center">
                    <h2 className="text-3xl font-bold">50M+</h2>
                    <p className="text-sm text-gray-300 mt-1 tracking-wide">TRANSACTIONS PROCESSED</p>
                </div>

                <div className="text-center">
                    <h2 className="text-3xl font-bold flex items-center justify-center gap-1">
                        4.9<span>★</span>
                    </h2>
                    <p className="text-sm text-gray-300 mt-1 tracking-wide">AVERAGE RATING</p>
                </div>

                <div className="text-center">
                    <h2 className="text-3xl font-bold">99.9%</h2>
                    <p className="text-sm text-gray-300 mt-1 tracking-wide">UPTIME GUARANTEE</p>
                </div>

                <div className="text-center">
                    <h2 className="text-3xl font-bold">24/7</h2>
                    <p className="text-sm text-gray-300 mt-1 tracking-wide">PREMIUM SUPPORT</p>
                </div>
            </div>
        </div>
    );
};

export default TransitionUptime;
