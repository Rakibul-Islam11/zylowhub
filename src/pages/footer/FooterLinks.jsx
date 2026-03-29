import { useState } from "react";
import { FaChevronDown } from "react-icons/fa";
import { Link } from "react-router-dom";

const FooterLinks = () => {
    const [openIndex, setOpenIndex] = useState(null);

    const sections = [

        {
            title: "COMPANY",
            links: [
                { name: "About Us", path: "/about-us" },
                { name: "Careers", path: "/careers" },
                { name: "Press", path: "/press" },
                { name: "Blog", path: "/blog" },
            ],
        },
        {
            title: "SUPPORT",
            links: [
                { name: "Help Center", path: "/get-help" },
                { name: "Contact Us", path: "/contact-us" },
                { name: "FAQs", path: "/faqs" },
                { name: "Report Issue", path: "/report-issue" },
            ],
        },
        {
            title: "LEGAL",
            links: [
                { name: "Terms of Service", path: "/terms-of-service" },
                { name: "Privacy Policy", path: "/privacy-policy" },
                { name: "Cookie Policy", path: "/cookie-policy" },
                
            ],
        },
    ];

    const toggleAccordion = (index) => {
        setOpenIndex(openIndex === index ? null : index);
    };

    return (
        <>
            {/* ✅ Desktop & Tablet View */}
            <div className="hidden md:grid grid-cols-2 md:grid-cols-4 gap-8 border-t border-gray-800 pt-10">
                {sections.map((section, i) => (
                    <div key={i}>
                        <h4 className="font-semibold text-white mb-4">{section.title}</h4>
                        <ul className="space-y-2 text-gray-400 text-sm">
                            {section.links.map((link, j) => (
                                <li key={j}>
                                    <Link
                                        to={link.path}
                                        className="hover:text-white transition"
                                    >
                                        {link.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}
            </div>

            {/* ✅ Mobile View (Accordion) */}
            <div className="md:hidden border-t border-gray-800 pt-6">
                {sections.map((section, i) => (
                    <div key={i} className="border-b border-gray-800">
                        <button
                            className="flex justify-between items-center w-full py-4 text-left text-white font-semibold"
                            onClick={() => toggleAccordion(i)}
                        >
                            {section.title}
                            <FaChevronDown
                                className={`transition-transform duration-300 ${openIndex === i ? "rotate-180" : ""
                                    }`}
                            />
                        </button>

                        <div
                            className={`overflow-hidden transition-all duration-500 ease-in-out ${openIndex === i ? "max-h-40 opacity-100" : "max-h-0 opacity-0"
                                }`}
                        >
                            <ul className="pl-2 pb-3 space-y-2 text-gray-400 text-sm">
                                {section.links.map((link, j) => (
                                    <li key={j}>
                                        <Link
                                            to={link.path}
                                            className="block hover:text-white transition"
                                        >
                                            {link.name}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                ))}
            </div>
        </>
    );
};

export default FooterLinks;