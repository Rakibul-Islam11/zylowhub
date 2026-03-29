import { useContext, useState } from 'react';
import Swal from 'sweetalert2';
import { MessageCircle } from 'lucide-react';
import { FiMessageCircle } from 'react-icons/fi';
import PageHead from '../PageHead';
import { AddressContext } from '../../all-contextApi/address-context/AddressContext';


const GetHelp = () => {
    const { addressData } = useContext(AddressContext);
    const [activeTab, setActiveTab] = useState('email');
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        subject: '',
        message: ''
    });
    const [loading, setLoading] = useState(false);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            await new Promise(resolve => setTimeout(resolve, 2000));

            Swal.fire({
                title: '✅ Message Sent!',
                text: 'We’ll get back to you soon.',
                icon: 'success',
                confirmButtonColor: '#2563eb'
            });

            setFormData({
                name: '',
                email: '',
                subject: '',
                message: ''
            });
        } catch {
            Swal.fire({
                title: '❌ Failed!',
                text: 'Please try again later.',
                icon: 'error',
                confirmButtonColor: '#dc2626'
            });
        } finally {
            setLoading(false);
        }
    };

    const contactMethods = [
        {
            id: 'email',
            title: 'Email Support',
            icon: '📧',
            description: 'Get a reply within 24 hours',
            details: 'support@zylowhub.com',
            action: () => { }
        },


        {
            id: 'phone',
            title: 'Phone Call',
            icon: '📞',
            description: 'Call during office hours',
            details: addressData?.contactNumber,
            action: () => window.location.href = 'tel:+8801XXXXXXXXX'
        }
    ];

    const faqs = [
        {
            question: 'How do I post a job?',
            answer: 'Go to Manage Job, fill in details, preview and publish.'
        },
        {
            question: 'How long for a support reply?',
            answer: 'Within 24 hours by email or a few hours on WhatsApp.'
        },
        {
            question: 'Is job posting free?',
            answer: 'Yes! Currently all postings are free.'
        },
        {
            question: 'Can I edit a post later?',
            answer: 'Yes, you can edit any time from your dashboard.'
        }
    ];

    return (
        <div className="relative min-h-screen bg-linear-to-r from-blue-50 to-indigo-100 py-12 px-6">
            <PageHead
                title="zylowhub | get-help"

            />
            <div className="max-w-6xl mx-auto">
                {/* Header */}
                <div className="text-center mb-12">
                    <h1 className="text-4xl font-bold text-gray-900 mb-3">Get Help & Support</h1>
                    <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                        Need help? Choose your preferred contact method below.
                    </p>
                </div>

                <div className="grid lg:grid-cols-3 gap-8">
                    {/* Left Side */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Contact Cards */}
                        <div className="grid sm:grid-cols-2 gap-6">
                            {contactMethods.map((m) => (
                                <div
                                    key={m.id}
                                    onClick={() => {
                                        setActiveTab(m.id);
                                        if (m.id !== 'email') m.action();
                                    }}
                                    className={`rounded-xl bg-white p-6 shadow-md hover:shadow-lg transition-all cursor-pointer border ${activeTab === m.id ? 'border-blue-500 ring-2 ring-blue-100' : 'border-gray-200 hover:border-blue-300'}`}
                                >
                                    <div className="flex space-x-4">
                                        <div className="text-3xl">{m.icon}</div>
                                        <div>
                                            <h3 className="font-semibold text-gray-900 text-lg">{m.title}</h3>
                                            <p className="text-gray-600 text-sm mb-1">{m.description}</p>
                                            <p className="text-blue-600 font-medium text-sm">{m.details}</p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Email Form */}
                        {activeTab === 'email' && (
                            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
                                <h3 className="text-xl font-semibold text-gray-900 mb-5 flex items-center">
                                    📧 <span className="ml-2">Send us a Message</span>
                                </h3>
                                <form onSubmit={handleSubmit} className="space-y-4">
                                    <div className="grid sm:grid-cols-2 gap-4">
                                        <input
                                            type="text"
                                            name="name"
                                            placeholder="Your Name *"
                                            value={formData.name}
                                            onChange={handleInputChange}
                                            required
                                            className="border border-gray-300 rounded-lg px-4 py-3 w-full focus:ring-2 focus:ring-blue-500"
                                        />
                                        <input
                                            type="email"
                                            name="email"
                                            placeholder="Email Address *"
                                            value={formData.email}
                                            onChange={handleInputChange}
                                            required
                                            className="border border-gray-300 rounded-lg px-4 py-3 w-full focus:ring-2 focus:ring-blue-500"
                                        />
                                    </div>
                                    <input
                                        type="text"
                                        name="subject"
                                        placeholder="Subject *"
                                        value={formData.subject}
                                        onChange={handleInputChange}
                                        required
                                        className="border border-gray-300 rounded-lg px-4 py-3 w-full focus:ring-2 focus:ring-blue-500"
                                    />
                                    <textarea
                                        name="message"
                                        rows={6}
                                        placeholder="Your Message *"
                                        value={formData.message}
                                        onChange={handleInputChange}
                                        required
                                        className="border border-gray-300 rounded-lg px-4 py-3 w-full focus:ring-2 focus:ring-blue-500"
                                    ></textarea>
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="bg-blue-600 text-white rounded-lg py-3 w-full font-semibold hover:bg-blue-700 transition-all disabled:opacity-60"
                                    >
                                        {loading ? 'Sending...' : 'Send Message'}
                                    </button>
                                </form>
                            </div>
                        )}
                    </div>

                    {/* Right Side */}
                    <div className="space-y-6">
                        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
                            <h3 className="text-xl font-semibold mb-4">❓ FAQs</h3>
                            <div className="space-y-4">
                                {faqs.map((f, i) => (
                                    <div key={i} className="border-b pb-3">
                                        <h4 className="font-semibold text-gray-800">{f.question}</h4>
                                        <p className="text-gray-600 text-sm mt-1">{f.answer}</p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="bg-linear-to-r from-blue-500 to-indigo-600 text-white p-6 rounded-xl shadow-md">
                            <h3 className="text-lg font-semibold mb-3">🕒 Support Hours</h3>
                            <p className="text-sm text-blue-100">Mon–Fri: 9 AM – 6 PM</p>
                            <p className="text-sm text-blue-100">Sat: 10 AM – 4 PM</p>
                            <p className="text-sm text-blue-100">Sun: Closed</p>
                        </div>

                        <div className="bg-linear-to-r from-red-500 to-pink-600 text-white p-6 rounded-xl shadow-md">
                            <h3 className="text-lg font-semibold mb-3">🚨 Urgent Help</h3>
                            <p className="text-red-100 mb-3 text-sm">
                                For immediate assistance, please call:
                            </p>
                            <button
                                onClick={() => window.location.href = 'tel:+8801XXXXXXXXX'}
                                className="bg-white text-red-600 rounded-lg py-3 w-full font-semibold hover:bg-gray-100"
                            >
                                📞 Call Now
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Floating Chat Icon */}
            <button
                onClick={() => setActiveTab('email')}
                className="fixed bottom-6 right-6 bg-blue-600 text-white rounded-full p-4 shadow-lg hover:bg-blue-700 transition-all"
                title="Chat with Support"
            >
                <FiMessageCircle size={26} />
            </button>
        </div>
    );
};

export default GetHelp;
