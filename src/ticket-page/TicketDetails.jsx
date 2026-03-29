import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import {
    Calendar,
    MapPin,
    Users,
    Eye,
    Clock,
    Star,
    Ticket as TicketIcon,
    ArrowLeft,
    Share2,
    Heart,
    Shield,
    CheckCircle,
    AlertCircle,
    Info
} from 'lucide-react';

const TicketDetails = () => {
    const { id } = useParams();
    const [ticket, setTicket] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [quantity, setQuantity] = useState(1);
    const [isFavorite, setIsFavorite] = useState(false);

    // Fetch ticket details
    useEffect(() => {
        fetchTicketDetails();
    }, [id]);

    const fetchTicketDetails = async () => {
        try {
            setLoading(true);
            const response = await axios.get(`https://zilloway-server-with-ver.vercel.app/api/ticket-post/ticket/${id}`);
            if (response.data.success) {
                setTicket(response.data.data);
            } else {
                setError('Ticket not found');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load ticket details');
            console.error('Error fetching ticket details:', err);
        } finally {
            setLoading(false);
        }
    };

    // Category mapping
    const categoryMap = {
        'cricket': { label: 'Cricket', color: 'bg-green-100 text-green-800', icon: '🏏' },
        'football': { label: 'Football', color: 'bg-blue-100 text-blue-800', icon: '⚽' },
        'tenis': { label: 'Tennis', color: 'bg-purple-100 text-purple-800', icon: '🎾' },
        'hockey': { label: 'Hockey', color: 'bg-red-100 text-red-800', icon: '🏑' },
        'bassball': { label: 'Baseball', color: 'bg-yellow-100 text-yellow-800', icon: '⚾' }
    };

    // Format date function
    const formatDate = (dateString) => {
        const date = new Date(dateString);
        const options = {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        };
        return date.toLocaleDateString('en-US', options);
    };

    // Calculate total price
    const totalPrice = ticket ? ticket.ticketPrice * quantity : 0;

    // Handle share
    const handleShare = () => {
        if (navigator.share) {
            navigator.share({
                title: ticket.ticketName,
                text: `Check out this ticket: ${ticket.ticketName}`,
                url: window.location.href,
            });
        } else {
            navigator.clipboard.writeText(window.location.href);
            alert('Link copied to clipboard!');
        }
    };

    // Loading State
    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 py-12 px-4">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center">
                        <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
                        <p className="mt-4 text-gray-600">Loading ticket details...</p>
                    </div>
                </div>
            </div>
        );
    }

    // Error State
    if (error || !ticket) {
        return (
            <div className="min-h-screen bg-gray-50 py-12 px-4">
                <div className="max-w-7xl mx-auto">
                    <div className="bg-red-50 border border-red-200 rounded-2xl p-8 text-center">
                        <AlertCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
                        <h2 className="text-2xl font-bold text-red-700 mb-2">Ticket Not Found</h2>
                        <p className="text-red-600 mb-6">{error || 'The ticket you are looking for does not exist.'}</p>
                        <Link
                            to="/ticket"
                            className="inline-flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition"
                        >
                            <ArrowLeft size={20} />
                            Back to All Tickets
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    const category = categoryMap[ticket.ticketCategory] || {
        label: ticket.ticketCategory,
        color: 'bg-gray-100 text-gray-800',
        icon: '🎫'
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 py-8 px-4">
            <div className="max-w-7xl mx-auto">
                {/* Back Button */}
                <div className="mb-6">
                    <Link
                        to="/ticket"
                        className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium"
                    >
                        <ArrowLeft size={20} />
                        Back to All Tickets
                    </Link>
                </div>

                {/* Main Content */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                    {/* Left Column - Image */}
                    <div className="space-y-6">
                        {/* Main Image */}
                        <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-200">
                            <img
                                src={ticket.ticketImage}
                                alt={ticket.ticketName}
                                className="w-full h-96 object-cover"
                            />
                        </div>

                        {/* Action Buttons */}
                        <div className="flex gap-4">
                            <button
                                onClick={() => setIsFavorite(!isFavorite)}
                                className={`flex-1 py-3 px-4 rounded-xl font-medium flex items-center justify-center gap-2 transition ${isFavorite
                                    ? 'bg-red-50 text-red-600 border border-red-200'
                                    : 'bg-gray-50 text-gray-700 hover:bg-gray-100 border border-gray-200'
                                    }`}
                            >
                                <Heart size={20} fill={isFavorite ? 'currentColor' : 'none'} />
                                {isFavorite ? 'Saved' : 'Save'}
                            </button>
                            <button
                                onClick={handleShare}
                                className="flex-1 py-3 px-4 rounded-xl font-medium flex items-center justify-center gap-2 bg-blue-50 text-blue-600 hover:bg-blue-100 border border-blue-200 transition"
                            >
                                <Share2 size={20} />
                                Share
                            </button>
                        </div>

                        {/* Ticket Description Section - Save/Share Buttons এর নিচে */}
                        <div className="bg-white rounded-2xl shadow p-6 border border-gray-200">
                            <div className="flex items-center gap-3 mb-4">
                                <Info className="text-blue-600" size={24} />
                                <h3 className="text-xl font-bold text-gray-800">Ticket Description</h3>
                            </div>
                            <div className="space-y-4">
                                <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                                    {ticket.ticketDescription}
                                </p>

                                {/* Additional Information if needed */}
                                {ticket.ticketLocation && (
                                    <div className="pt-4 border-t border-gray-100">
                                        <div className="flex items-start gap-3">
                                            <MapPin className="text-purple-600 mt-1 flex-shrink-0" size={20} />
                                            <div>
                                                <p className="font-medium text-gray-800">Event Location</p>
                                                <p className="text-gray-600">{ticket.ticketLocation}</p>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Event Details Summary */}
                                <div className="pt-4 border-t border-gray-100">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-1">
                                            <p className="text-sm text-gray-500">Event Date</p>
                                            <p className="font-medium">{formatDate(ticket.ticketDate)}</p>
                                        </div>
                                        <div className="space-y-1">
                                            <p className="text-sm text-gray-500">Seat Number</p>
                                            <p className="font-medium">{ticket.seatNumber}</p>
                                        </div>
                                        <div className="space-y-1">
                                            <p className="text-sm text-gray-500">Category</p>
                                            <p className="font-medium">{category.label}</p>
                                        </div>
                                        <div className="space-y-1">
                                            <p className="text-sm text-gray-500">Price</p>
                                            <p className="font-medium text-blue-600">${ticket.ticketPrice?.toLocaleString()}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Column - Details */}
                    <div className="space-y-6">
                        {/* Header */}
                        <div>
                            <div className="flex items-center justify-between mb-4">
                                <span className={`${category.color} px-4 py-2 rounded-full text-sm font-medium flex items-center gap-2`}>
                                    <span>{category.icon}</span>
                                    {category.label}
                                </span>
                                {ticket.isFeatured && (
                                    <div className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-4 py-2 rounded-full text-sm font-semibold flex items-center gap-2">
                                        <Star size={16} />
                                        Featured Ticket
                                    </div>
                                )}
                            </div>

                            <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
                                {ticket.ticketName}
                            </h1>

                            {/* Short Description Preview (Optional) */}
                            <p className="text-gray-600 text-lg leading-relaxed line-clamp-3 mb-6">
                                {ticket.ticketDescription.length > 150
                                    ? `${ticket.ticketDescription.substring(0, 150)}...`
                                    : ticket.ticketDescription}
                            </p>
                        </div>

                        {/* Price Section */}
                        <div className="bg-white rounded-2xl shadow p-6 border border-gray-200">
                            <div className="flex items-center justify-between mb-6">
                                <div>
                                    <p className="text-gray-500 text-sm">Price per ticket</p>
                                    <p className="text-4xl font-bold text-blue-600">
                                        ${ticket.ticketPrice?.toLocaleString()}
                                    </p>
                                </div>
                                <div className="text-right">
                                    <p className="text-gray-500 text-sm">Status</p>
                                    <div className="inline-flex items-center gap-2 bg-green-100 text-green-800 px-3 py-1 rounded-full">
                                        <CheckCircle size={16} />
                                        <span className="font-semibold">{ticket.status}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Quantity Selector */}
                            <div className="mb-6">
                                <label className="block text-gray-700 font-medium mb-2">
                                    Select Quantity
                                </label>
                                <div className="flex items-center gap-4">
                                    <div className="flex items-center border border-gray-300 rounded-xl overflow-hidden">
                                        <button
                                            onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                            className="px-4 py-3 text-gray-600 hover:bg-gray-50 transition"
                                        >
                                            -
                                        </button>
                                        <span className="px-6 py-3 text-lg font-semibold">
                                            {quantity}
                                        </span>
                                        <button
                                            onClick={() => setQuantity(quantity + 1)}
                                            className="px-4 py-3 text-gray-600 hover:bg-gray-50 transition"
                                        >
                                            +
                                        </button>
                                    </div>
                                    <div className="text-sm text-gray-500">
                                        Only 1 seat per order
                                    </div>
                                </div>
                            </div>

                            {/* Total Price */}
                            <div className="border-t border-gray-200 pt-6">
                                <div className="flex justify-between items-center mb-6">
                                    <div>
                                        <p className="text-gray-500">Total Amount</p>
                                        <p className="text-3xl font-bold text-gray-800">
                                            ${totalPrice.toLocaleString()}
                                        </p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-gray-500 text-sm">Including all taxes</p>
                                        <p className="text-gray-500 text-sm">No hidden charges</p>
                                    </div>
                                </div>

                                <button className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white py-4 rounded-xl font-semibold text-lg flex items-center justify-center gap-3 transition-all hover:shadow-lg">
                                    <TicketIcon size={24} />
                                    Proceed to Payment
                                </button>

                                <p className="text-center text-gray-500 text-sm mt-4">
                                    Secure payment • Instant confirmation • 24/7 support
                                </p>
                            </div>
                        </div>

                        {/* Ticket Details */}
                        <div className="bg-white rounded-2xl shadow p-6 border border-gray-200">
                            <h3 className="text-xl font-bold text-gray-800 mb-6">Ticket Details</h3>
                            <div className="space-y-4">
                                <div className="flex items-center gap-4">
                                    <div className="bg-blue-50 p-3 rounded-lg">
                                        <Calendar className="text-blue-600" size={24} />
                                    </div>
                                    <div>
                                        <p className="text-gray-500 text-sm">Event Date & Time</p>
                                        <p className="font-semibold">{formatDate(ticket.ticketDate)}</p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-4">
                                    <div className="bg-green-50 p-3 rounded-lg">
                                        <Users className="text-green-600" size={24} />
                                    </div>
                                    <div>
                                        <p className="text-gray-500 text-sm">Seat Number</p>
                                        <p className="font-semibold text-xl">{ticket.seatNumber}</p>
                                    </div>
                                </div>

                                {ticket.ticketLocation && (
                                    <div className="flex items-center gap-4">
                                        <div className="bg-purple-50 p-3 rounded-lg">
                                            <MapPin className="text-purple-600" size={24} />
                                        </div>
                                        <div>
                                            <p className="text-gray-500 text-sm">Location</p>
                                            <p className="font-semibold">{ticket.ticketLocation}</p>
                                        </div>
                                    </div>
                                )}

                                <div className="flex items-center gap-4">
                                    <div className="bg-gray-50 p-3 rounded-lg">
                                        <Eye className="text-gray-600" size={24} />
                                    </div>
                                    <div>
                                        <p className="text-gray-500 text-sm">Views</p>
                                        <p className="font-semibold">{ticket.views || 0} views</p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-4">
                                    <div className="bg-yellow-50 p-3 rounded-lg">
                                        <Clock className="text-yellow-600" size={24} />
                                    </div>
                                    <div>
                                        <p className="text-gray-500 text-sm">Published</p>
                                        <p className="font-semibold">{new Date(ticket.publishedAt).toLocaleDateString()}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Safety & Guidelines */}
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-8 border border-blue-200">
                    <h3 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-3">
                        <Shield className="text-blue-600" />
                        Safety & Guidelines
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="bg-white p-6 rounded-xl border border-gray-200">
                            <div className="text-blue-600 mb-3">
                                <CheckCircle size={24} />
                            </div>
                            <h4 className="font-semibold text-gray-800 mb-2">Verified Seller</h4>
                            <p className="text-gray-600 text-sm">
                                All tickets are verified and guaranteed to be authentic.
                            </p>
                        </div>
                        <div className="bg-white p-6 rounded-xl border border-gray-200">
                            <div className="text-green-600 mb-3">
                                <Shield size={24} />
                            </div>
                            <h4 className="font-semibold text-gray-800 mb-2">Secure Payment</h4>
                            <p className="text-gray-600 text-sm">
                                Your payment is protected with industry-leading security.
                            </p>
                        </div>
                        <div className="bg-white p-6 rounded-xl border border-gray-200">
                            <div className="text-purple-600 mb-3">
                                <TicketIcon size={24} />
                            </div>
                            <h4 className="font-semibold text-gray-800 mb-2">Instant Delivery</h4>
                            <p className="text-gray-600 text-sm">
                                Receive your tickets instantly after successful payment.
                            </p>
                        </div>
                    </div>

                    <div className="mt-8 pt-6 border-t border-blue-200">
                        <h4 className="font-semibold text-gray-800 mb-3">Important Notes:</h4>
                        <ul className="space-y-2 text-gray-600">
                            <li className="flex items-start gap-2">
                                <CheckCircle size={18} className="text-green-500 mt-0.5 flex-shrink-0" />
                                <span>Please arrive at least 30 minutes before the event starts</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <CheckCircle size={18} className="text-green-500 mt-0.5 flex-shrink-0" />
                                <span>Bring a valid ID that matches the ticket information</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <CheckCircle size={18} className="text-green-500 mt-0.5 flex-shrink-0" />
                                <span>Tickets are non-refundable but can be transferred</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <CheckCircle size={18} className="text-green-500 mt-0.5 flex-shrink-0" />
                                <span>Contact support for any issues or questions</span>
                            </li>
                        </ul>
                    </div>
                </div>

                {/* Related Tickets Section */}
                <div className="mt-12">
                    <h3 className="text-2xl font-bold text-gray-800 mb-6">Similar Tickets</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {/* You can add related tickets here */}
                        <div className="text-center py-12 bg-gray-50 rounded-2xl border border-gray-200">
                            <p className="text-gray-500">More tickets coming soon...</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TicketDetails;