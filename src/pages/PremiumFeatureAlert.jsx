import mainImg from "../assets/navbrand-img/300Asset 3@54x.webp";

const PremiumFeatureAlert = () => {
    return (
        <div className="flex justify-center items-center min-h-screen bg-[#e8f1fb]">
            <div className="bg-white shadow-lg rounded-2xl text-center w-[460px]">
                {/* Logo */}
                <div className="flex justify-center items-center">
                    <h1 className="text-3xl font-bold text-[#0b2e67] tracking-wide">
                        <span className="font-semibold">
                            <img
                                className="w-[580px] mx-auto object-contain"
                                src={mainImg}
                                alt="zylowhub Logo"
                            />
                        </span>
                    </h1>
                </div>

                {/* Main text */}
                <h2 className="text-[#0b2e67] text-4xl font-semibold  leading-relaxed">
                    Need $150 to purchase <br /> premium features
                </h2>

                {/* Sub text */}
                <p className="text-gray-500 text-base mb-2">
                    Activate when you use this function.
                </p>

                {/* Button */}
                <button className="bg-[#2b6ef2] hover:bg-[#1f5adb] text-white font-semibold text-base px-25 mb-5 py-3 rounded-lg transition">
                    Activate Now
                </button>
            </div>
        </div>
    );
};

export default PremiumFeatureAlert;