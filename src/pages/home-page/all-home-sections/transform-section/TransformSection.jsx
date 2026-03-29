import { motion } from "framer-motion";
import { Shield, Bitcoin, Star } from "lucide-react";

const TransformSection = () => {
    return (
        <section className="bg-gradient-to-b from-gray-950 via-gray-900 to-gray-950 text-white py-24 text-center px-4">
            <div className="max-w-4xl mx-auto">
                <motion.h2
                    initial={{ opacity: 0, y: -20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    className="text-4xl md:text-5xl font-semibold leading-tight mb-4"
                >
                    Ready to Transform Your <br /> Business Today?
                </motion.h2>

                <p className="text-gray-400 text-lg mb-16">
                    Join thousands of successful sellers and service providers who have already discovered
                    the power of zylowhub's premium marketplace
                </p>

                {/* Features */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mb-14">
                    <div className="flex flex-col items-center">
                        <div className="bg-gray-800/60 border border-gray-700 rounded-2xl p-5 mb-4">
                            <Star className="w-8 h-8 text-gray-300" />
                        </div>
                        <h3 className="text-lg font-semibold mb-2">Premium Features</h3>
                        <p className="text-gray-400 text-sm max-w-xs">
                            Access advanced tools and analytics
                        </p>
                    </div>

                    <div className="flex flex-col items-center">
                        <div className="bg-gray-800/60 border border-gray-700 rounded-2xl p-5 mb-4">
                            <Bitcoin className="w-8 h-8 text-gray-300" />
                        </div>
                        <h3 className="text-lg font-semibold mb-2">Crypto Payments</h3>
                        <p className="text-gray-400 text-sm max-w-xs">
                            Accept Bitcoin and other cryptocurrencies
                        </p>
                    </div>

                    <div className="flex flex-col items-center">
                        <div className="bg-gray-800/60 border border-gray-700 rounded-2xl p-5 mb-4">
                            <Shield className="w-8 h-8 text-gray-300" />
                        </div>
                        <h3 className="text-lg font-semibold mb-2">Secure Platform</h3>
                        <p className="text-gray-400 text-sm max-w-xs">
                            Bank-level security for all transactions
                        </p>
                    </div>
                </div>

                {/* Buttons */}
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                    <button className="bg-white text-gray-900 font-medium px-6 py-3 rounded-lg hover:bg-gray-200 transition">
                        Get Started Free →
                    </button>
                    <button className="bg-gray-800 border border-gray-700 text-white font-medium px-6 py-3 rounded-lg hover:bg-gray-700 transition">
                        Browse Marketplace
                    </button>
                </div>
            </div>
        </section>
    );
};

export default TransformSection;
