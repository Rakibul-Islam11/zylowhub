import { useState } from "react";
import {
    Shield,
    Zap,
    FileText,
    HelpCircle,
    CreditCard,
    MessageCircle,
    ChevronDown,
    ChevronUp,
} from "lucide-react";

const AllFreeQuentQp = () => {
    const [activeTab, setActiveTab] = useState("All");
    const [openIndex, setOpenIndex] = useState(null);

    const toggleAccordion = (index) => {
        setOpenIndex(openIndex === index ? null : index);
    };

    const tabs = [
        { name: "All", icon: <HelpCircle className="w-4 h-4" /> },
        { name: "General", icon: <HelpCircle className="w-4 h-4" /> },
        { name: "Security", icon: <Shield className="w-4 h-4" /> },
        { name: "Payments", icon: <Zap className="w-4 h-4" /> },
        { name: "Verification", icon: <FileText className="w-4 h-4" /> },
        { name: "Pricing", icon: <CreditCard className="w-4 h-4" /> },
        { name: "Support", icon: <MessageCircle className="w-4 h-4" /> },
    ];

    const faqs = [
        {
            title: "What is zylowhub.com?",
            category: "General",
            icon: <HelpCircle className="w-5 h-5 text-gray-600" />,
            content: "zylowhub is an international USA-based marketplace that allows you to buy, sell, rent, hire, and post listings across multiple sectors — including real estate, jobs, loans, services, rentals, and tickets."
        },
        {
            title: "How do I create an account?",
            category: "General",
            icon: <HelpCircle className="w-5 h-5 text-gray-600" />,
            content: "Click Sign Up on the top right corner. Fill in your name, email, password, and country. Once verified, your account and unique UID (zylowhub ID) will be created automatically."
        },
        {
            title: "What is my UID?",
            category: "General",
            icon: <HelpCircle className="w-5 h-5 text-gray-600" />,
            content: "UID stands for User Identification Number (e.g., ZW-125784). It's your unique reference used for payments, support, and verification."
        },
        {
            title: "How can I activate Premium features?",
            category: "Pricing",
            icon: <CreditCard className="w-5 h-5 text-gray-600" />,
            content: "You can activate Premium by paying $150 through any of the following methods: Binance Pay (BTC / USDT), Red.Pay, or zylowhub Voucher. Once payment is confirmed, your listing will receive instant premium visibility, highlighted badges, and priority in search results."
        },
        {
            title: "How long does Premium last?",
            category: "Pricing",
            icon: <CreditCard className="w-5 h-5 text-gray-600" />,
            content: "You can choose from: 1 Week – $50, 1 Month – $150, 3 Months – $400. Premium starts immediately once your payment is verified on blockchain or voucher system."
        },
        {
            title: "What proof is required for Premium activation?",
            category: "Verification",
            icon: <FileText className="w-5 h-5 text-gray-600" />,
            content: "For crypto or Red.Pay payments, you must provide: Blockchain Transaction ID (TXID), Screenshot of Payment Confirmation, and Wallet or Payment Address used. Your listing is activated once verification is complete."
        },
        {
            title: "Can I use third-party payments or direct transfers?",
            category: "Payments",
            icon: <Zap className="w-5 h-5 text-gray-600" />,
            content: "No. zylowhub does not take responsibility for any off-platform payments or direct bank transfers. Always use the official payment methods (Binance, Red.Pay, Voucher) displayed on the site."
        },
        {
            title: "How do I know if my payment is confirmed?",
            category: "Payments",
            icon: <Zap className="w-5 h-5 text-gray-600" />,
            content: "You will receive a confirmation email and a notification on your dashboard showing: '✅ Premium Activated Successfully – Transaction Verified.'"
        },
        {
            title: "What if my payment fails or is pending?",
            category: "Payments",
            icon: <Zap className="w-5 h-5 text-gray-600" />,
            content: "If your transaction fails, please: Recheck your TXID or voucher code, upload your payment screenshot again, and contact Support → Payment Assistance with your UID and transaction details."
        },
        {
            title: "How do I post a new listing?",
            category: "General",
            icon: <HelpCircle className="w-5 h-5 text-gray-600" />,
            content: "Go to Dashboard → Create New Post and select your sector (Real Estate, Jobs, Services, etc.). Follow the step-by-step form and upload up to 10 images."
        },
        {
            title: "Why was my listing removed?",
            category: "General",
            icon: <HelpCircle className="w-5 h-5 text-gray-600" />,
            content: "Listings are removed if they: Violate posting rules (illegal items, duplicate posts, scams), expire or remain inactive for more than 90 days, or are reported by multiple users or flagged by our system."
        },
        {
            title: "Can I renew an expired listing?",
            category: "General",
            icon: <HelpCircle className="w-5 h-5 text-gray-600" />,
            content: "Yes! Go to Dashboard → Expired Listings → Renew, choose your duration, and optionally upgrade to Premium."
        },
        {
            title: "Is zylowhub safe for payments?",
            category: "Security",
            icon: <Shield className="w-5 h-5 text-gray-600" />,
            content: "Yes. All verified payments are logged on-chain or through our secure voucher system. Never share your password, wallet keys, or payment details outside the platform."
        },
        {
            title: "How do I verify my account?",
            category: "Verification",
            icon: <FileText className="w-5 h-5 text-gray-600" />,
            content: "Go to Account → Verification & Trust, upload your ID and utility bill, and wait for admin approval. Verified users receive a blue 'Trusted' badge."
        },
        {
            title: "My account is suspended, what can I do?",
            category: "Support",
            icon: <MessageCircle className="w-5 h-5 text-gray-600" />,
            content: "Accounts are suspended for: Posting restricted content, fraudulent payments, or multiple policy violations. To appeal, go to Support → Account Recovery and provide your UID and reason for reinstatement."
        },
        {
            title: "The map or listing pins are not loading.",
            category: "Support",
            icon: <MessageCircle className="w-5 h-5 text-gray-600" />,
            content: "Please refresh the page, clear browser cache, or switch browsers. If the issue persists, contact Support → Technical Help."
        },
        {
            title: "How can I contact customer support?",
            category: "Support",
            icon: <MessageCircle className="w-5 h-5 text-gray-600" />,
            content: "Live Chat: Available 24/7. You can also submit a support ticket through the Help Center in your dashboard."
        }
    ];

    const filteredFaqs =
        activeTab === "All"
            ? faqs
            : faqs.filter((faq) => faq.category === activeTab);

    return (
        <div className="bg-white py-12 px-4 md:px-12 lg:px-24">
            {/* Header */}
            <div className="text-center mb-8">
                <h2 className="text-3xl font-bold mb-2">
                    Frequently Asked Questions
                </h2>
                <p className="text-gray-500">
                    Find answers to common questions about zylowhub's services.
                </p>
            </div>

            {/* Tabs */}
            <div className="flex flex-wrap justify-center gap-3 mb-10">
                {tabs.map((tab) => (
                    <button
                        key={tab.name}
                        onClick={() => {
                            setActiveTab(tab.name);
                            setOpenIndex(null);
                        }}
                        className={`flex items-center gap-2 px-4 py-2 rounded-full border text-sm font-medium transition-all duration-200 ${activeTab === tab.name
                            ? "bg-black text-white"
                            : "bg-white text-gray-700 border-gray-300 hover:bg-gray-100"
                            }`}
                    >
                        {tab.icon}
                        {tab.name}
                    </button>
                ))}
            </div>

            {/* Accordion */}
            <div className="max-w-3xl mx-auto space-y-4">
                {filteredFaqs.map((faq, index) => (
                    <div
                        key={index}
                        className="border border-gray-200 rounded-xl overflow-hidden"
                    >
                        <button
                            onClick={() => toggleAccordion(index)}
                            className="w-full flex justify-between items-center text-left p-5 hover:bg-gray-50 transition"
                        >
                            <div className="flex items-center gap-3">
                                {faq.icon}
                                <span className="font-medium text-gray-800">
                                    {faq.title}
                                </span>
                            </div>
                            {openIndex === index ? (
                                <ChevronUp className="w-5 h-5 text-gray-500" />
                            ) : (
                                <ChevronDown className="w-5 h-5 text-gray-500" />
                            )}
                        </button>

                        {openIndex === index && (
                            <div className="p-5 border-t text-gray-600 bg-gray-50">
                                {faq.content}
                            </div>
                        )}
                    </div>
                ))}

                {filteredFaqs.length === 0 && (
                    <p className="text-center text-gray-500 mt-6">
                        No questions found for this category.
                    </p>
                )}
            </div>
        </div>
    );
};

export default AllFreeQuentQp;