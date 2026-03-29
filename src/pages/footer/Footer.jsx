import { FaFacebookF, FaTwitter, FaLinkedinIn, FaInstagram } from "react-icons/fa";
import FooterLinks from "./FooterLinks";
import { useContext } from "react";
import { AddressContext } from "../../all-contextApi/address-context/AddressContext";


const Footer = () => {
    const { addressData } = useContext(AddressContext);



    return (
        <footer className="bg-[#0f0f0f] text-gray-300 pt-12 pb-6 px-6 md:px-16 ">
            {/* Top Section */}
            <div className="max-w-7xl mx-auto">
                <div className="text-center md:text-left mb-10">
                    <h2 className="text-3xl font-semibold text-white mb-2">zylowhub.com</h2>
                    <p className="max-w-2xl text-gray-400 mx-auto md:mx-0">
                        The premier marketplace for exceptional opportunities. Connect with confidence in a sophisticated trading environment powered by blockchain technology.
                    </p>

                    <div className="flex flex-wrap justify-center md:justify-start gap-6 text-sm text-gray-400 mt-6">
                        <span>🔒 SSL Secured</span>
                        <span>⚡ Instant Payments</span>
                        <span>🌍 Global Reach</span>
                    </div>

                    {/* Social Icons */}
                    <div className="flex justify-center md:justify-start gap-4 mt-6">
                        <a
                            href="https://www.facebook.com/zylowhub"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 bg-gray-800 rounded-full hover:bg-gray-700 transition"
                        >
                            <FaFacebookF />
                        </a>
                        <a
                            href="https://x.com/zylowhub"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 bg-gray-800 rounded-full hover:bg-gray-700 transition"
                        >
                            <FaTwitter />
                        </a>
                        <a
                            href="https://www.linkedin.com/in/zylowhub"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 bg-gray-800 rounded-full hover:bg-gray-700 transition"
                        >
                            <FaLinkedinIn />
                        </a>
                        <a
                            href="https://www.instagram.com/zylowhub"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 bg-gray-800 rounded-full hover:bg-gray-700 transition"
                        >
                            <FaInstagram />
                        </a>
                    </div>

                </div>

                <FooterLinks></FooterLinks>

                {/* Newsletter */}
                <div className="border-t border-gray-800 mt-10 pt-8">
                    <h4 className="text-lg font-semibold mb-3 text-white">Stay Updated</h4>
                    <p className="text-gray-400 text-sm mb-4">
                        Get the latest updates and exclusive offers delivered to your inbox.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-3 max-w-md">
                        <input
                            type="email"
                            placeholder="Enter your email"
                            className="flex-1 px-4 py-2 rounded-md bg-gray-800 border border-gray-700 text-sm focus:outline-none focus:ring-1 focus:ring-gray-500"
                        />
                        <button className="bg-blue-600 text-white px-5 py-2 rounded-md hover:bg-blue-500 transition">
                            Subscribe
                        </button>
                    </div>
                </div>

                {/* Contact Info */}
                <div className="border-t border-gray-800 mt-10 pt-8">
                    <h4 className="text-lg font-semibold mb-3 text-white">Contact Us</h4>
                    <ul className="text-gray-400 text-sm space-y-2">
                        <li>📧 support@zylowhub.com</li>
                        <li>📞 {addressData?.contactNumber}</li>
                        <li>📍 {addressData?.address}</li>
                        
                    </ul>
                </div>

                {/* Bottom Bar */}
                <div className="border-t border-gray-800 mt-10 pt-6 text-sm text-gray-500 flex flex-col sm:flex-row justify-between items-center">
                    <p>© {new Date().getFullYear()} zylowhub.com. All rights reserved.</p>

                    <div className="flex gap-2 mt-2 sm:mt-0">
                        <span>Proudly powered by blockchain technology</span>
                        <span>•</span>
                        <span>Made with ❤️ worldwide</span>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
