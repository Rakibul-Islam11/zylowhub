import React, { useState } from 'react';
import axios from 'axios';

const PostTicket = () => {
    const [formData, setFormData] = useState({
        ticketName: '',
        ticketCategory: '',
        seatNumber: '', // এখানে পরিবর্তন
        ticketDate: '',
        ticketPrice: '',
        ticketDescription: '',
        ticketLocation: '',
        ticketImage: null
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [descriptionLength, setDescriptionLength] = useState(0);

    const categories = [
        { value: '', label: 'ক্যাটাগরি নির্বাচন করুন' },
        { value: 'cricket', label: 'ক্রিকেট' },
        { value: 'football', label: 'ফুটবল' },
        { value: 'tenis', label: 'টেনিস' },
        { value: 'hockey', label: 'হকি' },
        { value: 'bassball', label: 'বেসবল' }
    ];

    const handleChange = (e) => {
        const { name, value } = e.target;

        if (name === 'ticketDescription') {
            setDescriptionLength(value.length);
        }

        setFormData({
            ...formData,
            [name]: value
        });
    };

    const handleFileChange = (e) => {
        setFormData({
            ...formData,
            ticketImage: e.target.files[0]
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccess('');

        // Validation
        if (!formData.ticketName.trim()) {
            setError('টিকিটের নাম প্রদান করুন');
            setLoading(false);
            return;
        }

        if (!formData.ticketCategory) {
            setError('ক্যাটাগরি নির্বাচন করুন');
            setLoading(false);
            return;
        }

        // এখানে seatNumber চেক করুন - শুধুমাত্র খালি না হওয়া চেক
        if (!formData.seatNumber || formData.seatNumber.trim() === '') {
            setError('সিট নম্বর দিন');
            setLoading(false);
            return;
        }

        if (!formData.ticketDate) {
            setError('তারিখ নির্বাচন করুন');
            setLoading(false);
            return;
        }

        if (!formData.ticketPrice || formData.ticketPrice <= 0) {
            setError('বৈধ মূল্য দিন');
            setLoading(false);
            return;
        }

        if (!formData.ticketDescription.trim()) {
            setError('টিকিটের বিবরণ প্রদান করুন');
            setLoading(false);
            return;
        }

        if (formData.ticketDescription.length < 20) {
            setError('বিবরণ কমপক্ষে ২০টি অক্ষর হতে হবে');
            setLoading(false);
            return;
        }

        if (!formData.ticketImage) {
            setError('টিকিটের ছবি আপলোড করুন');
            setLoading(false);
            return;
        }

        try {
            const formDataToSend = new FormData();
            formDataToSend.append('ticketName', formData.ticketName);
            formDataToSend.append('ticketCategory', formData.ticketCategory);
            formDataToSend.append('seatNumber', formData.seatNumber.trim()); // এখানে trim করে
            formDataToSend.append('ticketDate', formData.ticketDate);
            formDataToSend.append('ticketPrice', formData.ticketPrice);
            formDataToSend.append('ticketDescription', formData.ticketDescription);
            formDataToSend.append('ticketLocation', formData.ticketLocation || '');
            formDataToSend.append('ticketImage', formData.ticketImage);

            const response = await axios.post('https://zilloway-server-with-ver.vercel.app/api/ticket-post/publish-tickets', formDataToSend, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });

            if (response.data.success) {
                setSuccess('টিকিট সফলভাবে প্রকাশিত হয়েছে!');
                // Reset form
                setFormData({
                    ticketName: '',
                    ticketCategory: '',
                    seatNumber: '', // এখানে পরিবর্তন
                    ticketDate: '',
                    ticketPrice: '',
                    ticketDescription: '',
                    ticketLocation: '',
                    ticketImage: null
                });
                setDescriptionLength(0);
                // Clear file input
                document.getElementById('ticketImage').value = '';
            }
        } catch (err) {
            setError(err.response?.data?.message || 'টিকিট প্রকাশে সমস্যা হয়েছে');
            console.error('Error posting ticket:', err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 py-8 px-4">
            <div className="max-w-2xl mx-auto">
                <div className="bg-white rounded-xl shadow-lg p-6 md:p-8">
                    <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mb-6 text-center">
                        🎫 নতুন টিকিট প্রকাশ করুন
                    </h2>

                    {error && (
                        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                            <p className="text-red-600 text-sm">{error}</p>
                        </div>
                    )}

                    {success && (
                        <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                            <p className="text-green-600 text-sm">{success}</p>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Ticket Name */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                টিকিটের নাম *
                            </label>
                            <input
                                type="text"
                                name="ticketName"
                                value={formData.ticketName}
                                onChange={handleChange}
                                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                                placeholder="টিকিটের নাম লিখুন"
                            />
                        </div>

                        {/* Ticket Category */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                ক্যাটাগরি *
                            </label>
                            <select
                                name="ticketCategory"
                                value={formData.ticketCategory}
                                onChange={handleChange}
                                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                            >
                                {categories.map((category) => (
                                    <option key={category.value} value={category.value}>
                                        {category.label}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Ticket Seat Number - আলফানিউমেরিক হতে পারে */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    সিট নম্বর *
                                </label>
                                <input
                                    type="text"
                                    name="seatNumber"
                                    value={formData.seatNumber}
                                    onChange={handleChange}
                                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                                    placeholder="সিট নম্বর দিন (যেমন: A1, B12, C23)"
                                />
                            </div>

                            {/* Ticket Date */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    তারিখ *
                                </label>
                                <input
                                    type="date"
                                    name="ticketDate"
                                    value={formData.ticketDate}
                                    onChange={handleChange}
                                    min={new Date().toISOString().split('T')[0]}
                                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Ticket Price */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    মূল্য (টাকা) *
                                </label>
                                <input
                                    type="number"
                                    name="ticketPrice"
                                    value={formData.ticketPrice}
                                    onChange={handleChange}
                                    min="1"
                                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                                    placeholder="টিকিটের মূল্য"
                                />
                            </div>

                            {/* Location (Optional) */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    স্থান (ঐচ্ছিক)
                                </label>
                                <input
                                    type="text"
                                    name="ticketLocation"
                                    value={formData.ticketLocation || ''}
                                    onChange={handleChange}
                                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                                    placeholder="ইভেন্টের স্থান"
                                />
                            </div>
                        </div>

                        {/* Ticket Description */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                টিকিট বিবরণ *
                            </label>
                            <div className="relative">
                                <textarea
                                    name="ticketDescription"
                                    value={formData.ticketDescription}
                                    onChange={handleChange}
                                    rows="4"
                                    maxLength="1000"
                                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition resize-none"
                                    placeholder="টিকিটের বিস্তারিত বিবরণ লিখুন..."
                                />
                                <div className="absolute bottom-2 right-2 text-xs text-gray-500 bg-white px-2 py-1 rounded">
                                    {descriptionLength}/1000
                                </div>
                            </div>
                            <p className="mt-1 text-xs text-gray-500">
                                কমপক্ষে ২০টি অক্ষর হতে হবে। টিকিটের বিস্তারিত তথ্য, শর্তাবলী এবং গুরুত্বপূর্ণ নির্দেশনা লিখুন।
                            </p>
                        </div>

                        {/* Ticket Image */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                টিকিট ছবি *
                            </label>
                            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-400 transition">
                                <input
                                    id="ticketImage"
                                    type="file"
                                    accept="image/*"
                                    onChange={handleFileChange}
                                    className="hidden"
                                />
                                <label htmlFor="ticketImage" className="cursor-pointer">
                                    <div className="flex flex-col items-center">
                                        <svg className="w-12 h-12 text-gray-400 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org2000/svg">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                                        </svg>
                                        <span className="text-sm text-gray-600 mb-1">
                                            {formData.ticketImage ? formData.ticketImage.name : 'ছবি আপলোড করুন'}
                                        </span>
                                        <span className="text-xs text-gray-500">
                                            JPG, PNG, WebP (10MB সর্বোচ্চ)
                                        </span>
                                    </div>
                                </label>
                            </div>
                            {formData.ticketImage && (
                                <div className="mt-3">
                                    <p className="text-sm text-gray-600">
                                        নির্বাচিত ছবি: {formData.ticketImage.name}
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* Submit Button */}
                        <div className="pt-4">
                            <button
                                type="submit"
                                disabled={loading}
                                className={`w-full py-3 px-4 rounded-lg font-medium text-white transition ${loading
                                    ? 'bg-blue-400 cursor-not-allowed'
                                    : 'bg-blue-600 hover:bg-blue-700'
                                    }`}
                            >
                                {loading ? (
                                    <div className="flex items-center justify-center">
                                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        প্রকাশ করা হচ্ছে...
                                    </div>
                                ) : (
                                    'টিকিট প্রকাশ করুন'
                                )}
                            </button>
                        </div>
                    </form>
                </div>

                {/* Form Guidelines */}
                <div className="mt-8 bg-white rounded-xl shadow p-6">
                    <h3 className="text-lg font-semibold text-gray-800 mb-3">
                        🎯 গাইডলাইন
                    </h3>
                    <ul className="space-y-2 text-sm text-gray-600">
                        <li className="flex items-start">
                            <span className="text-green-500 mr-2">✓</span>
                            <span>সমস্ত তথ্য সঠিকভাবে পূরণ করুন</span>
                        </li>
                        <li className="flex items-start">
                            <span className="text-green-500 mr-2">✓</span>
                            <span>ছবি স্পষ্ট এবং ভালো কোয়ালিটির হওয়া প্রয়োজন</span>
                        </li>
                        <li className="flex items-start">
                            <span className="text-green-500 mr-2">✓</span>
                            <span>তারিখ বর্তমান তারিখের পরের হতে হবে</span>
                        </li>
                        <li className="flex items-start">
                            <span className="text-green-500 mr-2">✓</span>
                            <span>বিবরণ কমপক্ষে ২০টি অক্ষর হতে হবে</span>
                        </li>
                        <li className="flex items-start">
                            <span className="text-green-500 mr-2">✓</span>
                            <span>একবার প্রকাশ করা টিকিট এডিট করা যাবে না</span>
                        </li>
                        <li className="flex items-start">
                            <span className="text-green-500 mr-2">✓</span>
                            <span>সঠিক দাম এবং সঠিক সিট নম্বর দিন</span>
                        </li>
                        <li className="flex items-start">
                            <span className="text-green-500 mr-2">✓</span>
                            <span>সিট নম্বর যেকোনো কম্বিনেশন হতে পারে (যেমন: A1, B12, VIP3)</span>
                        </li>
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default PostTicket;