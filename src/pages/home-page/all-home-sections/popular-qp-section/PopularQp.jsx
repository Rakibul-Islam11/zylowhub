import { useState } from "react";
import { ChevronDown, ChevronUp, Shield, Zap } from "lucide-react";

const PopularQp = () => {
    const [openIndex, setOpenIndex] = useState(null);

    const toggleAccordion = (index) => {
        setOpenIndex(openIndex === index ? null : index);
    };

    const faqs = [
        {
            icon: <Shield className="w-5 h-5 text-gray-600" />,
            title: "How does zylowhub ensure secure transactions?",
            tags: ["Security", "Popular"],
            content:
                "zylowhub uses bank-level encryption, multi-factor authentication, and smart contracts for all transactions. We partner with leading security providers and maintain a 99.9% security record. Every transaction is monitored by our AI.",
        },
        {
            icon: <Zap className="w-5 h-5 text-gray-600" />,
            title: "What payment methods are supported?",
            tags: ["Payments", "Popular"],
            content:
                "We support traditional payments (credit cards, bank transfers) and cryptocurrency payments (Bitcoin, Ethereum, and other major cryptocurrencies). All crypto payments are processed instantly with blockchain verification.",
        },
        {
            icon: <Zap className="w-5 h-5 text-gray-600" />,
            title: "How does the Bitcoin payment integration work?",
            tags: ["Payments", "Popular"],
            content:
                "Simply select Bitcoin as your payment method. We generate a unique wallet address and QR code for each transaction. Once payment is confirmed on the blockchain, funds are immediately available in your account.",
        },
    ];

    return (
        <div className="bg-white py-16 px-4 md:px-12 lg:px-20">
            <div className="text-center mb-10">
                <p className="text-sm text-gray-500 uppercase tracking-wider">
                    Get Answers
                </p>
                <h2 className="text-3xl md:text-4xl font-bold mt-2 mb-3">
                    Frequently Asked Questions
                </h2>
                <p className="text-gray-500 max-w-2xl mx-auto">
                    Find answers to common questions about zylowhub's features and
                    services.
                </p>
            </div>

            <h3 className="text-center text-2xl font-semibold mb-8">
                Popular Questions
            </h3>

            <div className="grid md:grid-cols-3 gap-6">
                {faqs.map((faq, index) => (
                    <div
                        key={index}
                        className="border rounded-2xl shadow-sm hover:shadow-md transition-all duration-200"
                    >
                        <button
                            className="w-full text-left p-6 flex items-start justify-between"
                            onClick={() => toggleAccordion(index)}
                        >
                            <div className="flex items-start gap-3">
                                {faq.icon}
                                <div>
                                    <h4 className="font-semibold text-gray-800">
                                        {faq.title}
                                    </h4>
                                    <div className="flex gap-2 text-sm text-gray-500 mt-1">
                                        {faq.tags.map((tag, i) => (
                                            <span key={i}>{tag}</span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                            {openIndex === index ? (
                                <ChevronUp className="w-5 h-5 text-gray-500 mt-1" />
                            ) : (
                                <ChevronDown className="w-5 h-5 text-gray-500 mt-1" />
                            )}
                        </button>

                        {openIndex === index && (
                            <div className="px-6 pb-4 pt-4 text-gray-400 border-t">
                                {faq.content}
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default PopularQp;
