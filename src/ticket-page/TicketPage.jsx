import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import {
    Calendar,
    MapPin,
    Users,
    Eye,
    Clock,
    Star,
    Ticket as TicketIcon,
    Filter,
    Search,
    CheckCircle,
    Menu,
    X
} from 'lucide-react';

const TicketPage = () => {
    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('all');
    const [sortBy, setSortBy] = useState('latest');
    const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

    // Fetch tickets function
    useEffect(() => {
        fetchTickets();
    }, []);

    const fetchTickets = async () => {
        try {
            setLoading(true);
            const response = await axios.get('https://zilloway-server-with-ver.vercel.app/api/ticket-post/tickets');
            if (response.data.success) {
                setTickets(response.data.data || []);
            }
        } catch (err) {
            setError('Failed to load tickets');
            console.error('Error fetching tickets:', err);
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
            weekday: 'short',
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        };
        return date.toLocaleDateString('en-US', options);
    };

    // Filter tickets
    const filteredTickets = tickets.filter(ticket => {
        const matchesSearch = ticket.ticketName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            ticket.ticketDescription?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory = categoryFilter === 'all' || ticket.ticketCategory === categoryFilter;
        return matchesSearch && matchesCategory;
    });

    // Sort tickets
    const sortedTickets = [...filteredTickets].sort((a, b) => {
        switch (sortBy) {
            case 'price-low':
                return a.ticketPrice - b.ticketPrice;
            case 'price-high':
                return b.ticketPrice - a.ticketPrice;
            case 'latest':
            default:
                return new Date(b.publishedAt) - new Date(a.publishedAt);
        }
    });

    // Ticket Card Component - Mobile Optimized
    const TicketCard = ({ ticket }) => {
        const category = categoryMap[ticket.ticketCategory] || {
            label: ticket.ticketCategory,
            color: 'bg-gray-100 text-gray-800',
            icon: '🎫'
        };

        return (
            <Link to={`/ticket/${ticket._id}`} className="block">
                <div className="group relative bg-white rounded-xl sm:rounded-2xl shadow-md sm:shadow-lg hover:shadow-xl sm:hover:shadow-2xl transition-all duration-300 overflow-hidden border border-gray-200 hover:border-blue-300 cursor-pointer">
                    {/* Featured Badge - Mobile Adjusted */}
                    {ticket.isFeatured && (
                        <div className="absolute top-3 left-3 sm:top-4 sm:left-4 z-10">
                            <div className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-2 py-1 sm:px-3 sm:py-1 rounded-full text-xs font-semibold flex items-center gap-1">
                                <Star size={10} className="sm:size-12" />
                                <span className="hidden xs:inline">Featured</span>
                            </div>
                        </div>
                    )}

                    {/* Ticket Image - Mobile Height Adjusted */}
                    <div className="relative h-48 xs:h-56 overflow-hidden">
                        <img
                            src={ticket.ticketImage}
                            alt={ticket.ticketName}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />

                        {/* Category Badge - Mobile Adjusted */}
                        <div className="absolute top-3 right-3 sm:top-4 sm:right-4">
                            <span className={`${category.color} px-2 py-1 sm:px-3 sm:py-1.5 rounded-full text-xs sm:text-sm font-medium flex items-center gap-1`}>
                                <span className="text-xs sm:text-base">{category.icon}</span>
                                <span className="hidden xs:inline">{category.label}</span>
                            </span>
                        </div>
                    </div>

                    {/* Ticket Content - Mobile Padding Adjusted */}
                    <div className="p-4 sm:p-6">
                        {/* Ticket Name and Price - Stacked on Mobile */}
                        <div className="flex flex-col xs:flex-row xs:justify-between xs:items-start gap-2 mb-3 sm:mb-4">
                            <h3 className="text-lg sm:text-xl font-bold text-gray-800 line-clamp-1">
                                {ticket.ticketName}
                            </h3>
                            <div className="flex flex-col items-start xs:items-end">
                                <span className="text-xl sm:text-2xl font-bold text-blue-600">
                                    ${ticket.ticketPrice?.toLocaleString()}
                                </span>
                                <span className="text-xs sm:text-sm text-gray-500">Per Ticket</span>
                            </div>
                        </div>

                        {/* Ticket Description - Adjusted for Mobile */}
                        <p className="text-gray-600 text-sm sm:text-base mb-4 sm:mb-6 line-clamp-2 min-h-[2.5rem] sm:min-h-[3rem]">
                            {ticket.ticketDescription}
                        </p>

                        {/* Ticket Details Grid - Responsive */}
                        <div className="grid grid-cols-2 gap-3 sm:gap-4 mb-4 sm:mb-6">
                            {/* Date */}
                            <div className="flex items-center gap-2 text-gray-700">
                                <div className="bg-blue-50 p-1.5 sm:p-2 rounded-lg">
                                    <Calendar size={14} className="sm:size-[18px] text-blue-600" />
                                </div>
                                <div>
                                    <p className="text-xs sm:text-sm text-gray-500">Date</p>
                                    <p className="font-semibold text-sm sm:text-base">
                                        {formatDate(ticket.ticketDate).split(',')[0]}
                                    </p>
                                </div>
                            </div>

                            {/* Seat Number */}
                            <div className="flex items-center gap-2 text-gray-700">
                                <div className="bg-green-50 p-1.5 sm:p-2 rounded-lg">
                                    <Users size={14} className="sm:size-[18px] text-green-600" />
                                </div>
                                <div>
                                    <p className="text-xs sm:text-sm text-gray-500">Seat</p>
                                    <p className="font-semibold text-sm sm:text-base">{ticket.seatNumber}</p>
                                </div>
                            </div>

                            {/* Location - Full width on mobile */}
                            {ticket.ticketLocation && (
                                <div className="flex items-center gap-2 text-gray-700 col-span-2">
                                    <div className="bg-purple-50 p-1.5 sm:p-2 rounded-lg">
                                        <MapPin size={14} className="sm:size-[18px] text-purple-600" />
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-xs sm:text-sm text-gray-500">Location</p>
                                        <p className="font-semibold text-sm sm:text-base line-clamp-1">{ticket.ticketLocation}</p>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Divider */}
                        <div className="border-t border-gray-200 mb-3 sm:mb-4" />

                        {/* Footer Stats and Button - Stacked on Mobile */}
                        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
                            <div className="flex items-center justify-between text-xs sm:text-sm text-gray-500">
                                <div className="flex items-center gap-1">
                                    <Eye size={12} className="sm:size-4" />
                                    <span>{ticket.views || 0} Views</span>
                                </div>
                                <div className="flex items-center gap-1">
                                    <Clock size={12} className="sm:size-4" />
                                    <span className="hidden xs:inline">
                                        {new Date(ticket.publishedAt).toLocaleDateString()}
                                    </span>
                                    <span className="xs:hidden">
                                        {new Date(ticket.publishedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                    </span>
                                </div>
                            </div>

                            <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-4 py-2.5 sm:px-6 sm:py-3 rounded-lg sm:rounded-xl font-semibold text-sm sm:text-base flex items-center justify-center gap-2">
                                <TicketIcon size={16} className="sm:size-5" />
                                <span>View Details</span>
                            </div>
                        </div>
                    </div>

                    {/* Hover Effect Border - Only on Desktop */}
                    <div className="hidden sm:block absolute inset-0 border-2 border-transparent group-hover:border-blue-400 rounded-2xl transition-all duration-300 pointer-events-none" />
                </div>
            </Link>
        );
    };

    // Loading State
    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 py-8 sm:py-12 px-3 sm:px-4">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center">
                        <div className="inline-block animate-spin rounded-full h-10 w-10 sm:h-12 sm:w-12 border-t-2 border-b-2 border-blue-500"></div>
                        <p className="mt-3 sm:mt-4 text-gray-600 text-sm sm:text-base">Loading tickets...</p>
                    </div>
                </div>
            </div>
        );
    }

    // Error State
    if (error) {
        return (
            <div className="min-h-screen bg-gray-50 py-8 sm:py-12 px-3 sm:px-4">
                <div className="max-w-7xl mx-auto">
                    <div className="bg-red-50 border border-red-200 rounded-xl p-4 sm:p-6 text-center">
                        <p className="text-red-600 text-sm sm:text-base">{error}</p>
                        <button
                            onClick={fetchTickets}
                            className="mt-3 sm:mt-4 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition text-sm sm:text-base"
                        >
                            Try Again
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 py-4 sm:py-8 px-3 sm:px-4">
            <div className="max-w-7xl mx-auto">
                {/* Header Section - Mobile Adjusted */}
                <div className="mb-6 sm:mb-10 text-center">
                    <h1 className="text-2xl sm:text-4xl md:text-5xl font-bold text-gray-800 mb-2 sm:mb-4">
                        🎫 All Tickets
                    </h1>
                    <p className="text-gray-600 text-sm sm:text-base max-w-2xl mx-auto">
                        Find tickets for your favorite events. Cricket, Football, Tennis and more.
                    </p>
                </div>

                {/* Stats Overview - Stacked on Mobile */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-8">
                    <div className="bg-white p-3 sm:p-6 rounded-xl sm:rounded-2xl shadow border border-gray-200">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-500 text-xs sm:text-sm">Total</p>
                                <p className="text-xl sm:text-3xl font-bold text-gray-800">{tickets.length}</p>
                            </div>
                            <div className="bg-blue-50 p-2 sm:p-3 rounded-lg sm:rounded-xl">
                                <TicketIcon className="text-blue-600 size-5 sm:size-6" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white p-3 sm:p-6 rounded-xl sm:rounded-2xl shadow border border-gray-200">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-500 text-xs sm:text-sm">Cricket</p>
                                <p className="text-xl sm:text-3xl font-bold text-gray-800">
                                    {tickets.filter(t => t.ticketCategory === 'cricket').length}
                                </p>
                            </div>
                            <div className="bg-green-50 p-2 sm:p-3 rounded-lg sm:rounded-xl">
                                <span className="text-lg sm:text-2xl">🏏</span>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white p-3 sm:p-6 rounded-xl sm:rounded-2xl shadow border border-gray-200">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-500 text-xs sm:text-sm">Football</p>
                                <p className="text-xl sm:text-3xl font-bold text-gray-800">
                                    {tickets.filter(t => t.ticketCategory === 'football').length}
                                </p>
                            </div>
                            <div className="bg-blue-50 p-2 sm:p-3 rounded-lg sm:rounded-xl">
                                <span className="text-lg sm:text-2xl">⚽</span>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white p-3 sm:p-6 rounded-xl sm:rounded-2xl shadow border border-gray-200">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-500 text-xs sm:text-sm">Available</p>
                                <p className="text-xl sm:text-3xl font-bold text-green-600">
                                    {tickets.filter(t => t.status === 'available').length}
                                </p>
                            </div>
                            <div className="bg-green-50 p-2 sm:p-3 rounded-lg sm:rounded-xl">
                                <CheckCircle className="text-green-600 size-5 sm:size-6" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Search and Filter Section - Mobile Optimized */}
                <div className="bg-white rounded-xl sm:rounded-2xl shadow-lg p-4 sm:p-6 mb-6 sm:mb-8 border border-gray-200">
                    {/* Mobile Filter Toggle */}
                    <div className="sm:hidden mb-4">
                        <button
                            onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)}
                            className="w-full flex items-center justify-between bg-blue-50 text-blue-600 px-4 py-3 rounded-lg border border-blue-200"
                        >
                            <div className="flex items-center gap-2">
                                <Filter size={18} />
                                <span className="font-medium">Filters</span>
                            </div>
                            {mobileFiltersOpen ? <X size={18} /> : <Menu size={18} />}
                        </button>
                    </div>

                    <div className="flex flex-col gap-4">
                        {/* Search Box - Always Visible */}
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Search className="text-gray-400 size-5" />
                            </div>
                            <input
                                type="text"
                                placeholder="Search tickets..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-10 pr-4 py-2.5 sm:py-3 border border-gray-300 rounded-lg sm:rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition text-sm sm:text-base"
                            />
                        </div>

                        {/* Filters - Hidden on Mobile unless toggled */}
                        <div className={`${mobileFiltersOpen ? 'block' : 'hidden'} sm:block`}>
                            <div className="flex flex-col sm:flex-row gap-3 sm:gap-2">
                                <div className="relative flex-1">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <Filter className="text-gray-400 size-5" />
                                    </div>
                                    <select
                                        value={categoryFilter}
                                        onChange={(e) => setCategoryFilter(e.target.value)}
                                        className="w-full pl-10 pr-4 py-2.5 sm:py-3 border border-gray-300 rounded-lg sm:rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none appearance-none bg-white text-sm sm:text-base"
                                    >
                                        <option value="all">All Categories</option>
                                        <option value="cricket">Cricket</option>
                                        <option value="football">Football</option>
                                        <option value="tenis">Tennis</option>
                                        <option value="hockey">Hockey</option>
                                        <option value="bassball">Baseball</option>
                                    </select>
                                </div>

                                <select
                                    value={sortBy}
                                    onChange={(e) => setSortBy(e.target.value)}
                                    className="w-full sm:w-auto px-4 py-2.5 sm:py-3 border border-gray-300 rounded-lg sm:rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none appearance-none bg-white text-sm sm:text-base"
                                >
                                    <option value="latest">Newest</option>
                                    <option value="price-low">Price: Low to High</option>
                                    <option value="price-high">Price: High to Low</option>
                                </select>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Tickets Grid - Responsive Columns */}
                {sortedTickets.length > 0 ? (
                    <>
                        <div className="mb-4 sm:mb-6 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
                            <h2 className="text-xl sm:text-2xl font-bold text-gray-800">
                                Found Tickets ({sortedTickets.length})
                            </h2>
                            <p className="text-gray-600 text-sm sm:text-base">
                                Updated: {new Date().toLocaleDateString()}
                            </p>
                        </div>

                        <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
                            {sortedTickets.map((ticket) => (
                                <TicketCard
                                    key={ticket._id || ticket.ticketName}
                                    ticket={ticket}
                                />
                            ))}
                        </div>

                        {/* Empty State for Search */}
                        {filteredTickets.length === 0 && (
                            <div className="text-center py-8 sm:py-12">
                                <div className="bg-gray-100 p-6 sm:p-8 rounded-xl sm:rounded-2xl max-w-md mx-auto">
                                    <Search size={40} className="sm:size-12 text-gray-400 mx-auto mb-3 sm:mb-4" />
                                    <h3 className="text-lg sm:text-xl font-semibold text-gray-700 mb-2">
                                        No Tickets Found
                                    </h3>
                                    <p className="text-gray-600 text-sm sm:text-base mb-3 sm:mb-4">
                                        No tickets found for "{searchTerm}"
                                    </p>
                                    <button
                                        onClick={() => {
                                            setSearchTerm('');
                                            setCategoryFilter('all');
                                            setMobileFiltersOpen(false);
                                        }}
                                        className="text-blue-600 hover:text-blue-700 font-medium text-sm sm:text-base"
                                    >
                                        View All Tickets
                                    </button>
                                </div>
                            </div>
                        )}
                    </>
                ) : (
                    // No Tickets State
                    <div className="text-center py-8 sm:py-16 bg-white rounded-xl sm:rounded-2xl shadow border border-gray-200">
                        <div className="max-w-md mx-auto px-4">
                            <TicketIcon size={48} className="sm:size-16 text-gray-400 mx-auto mb-3 sm:mb-4" />
                            <h3 className="text-xl sm:text-2xl font-bold text-gray-700 mb-2">
                                No Tickets Yet
                            </h3>
                            <p className="text-gray-600 text-sm sm:text-base mb-4 sm:mb-6">
                                Start by posting your first ticket.
                            </p>
                            <Link
                                to="/post-ticket"
                                className="inline-block bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 sm:px-8 py-2.5 sm:py-3 rounded-lg sm:rounded-xl font-semibold hover:from-blue-700 hover:to-blue-800 transition shadow-lg text-sm sm:text-base"
                            >
                                Post First Ticket
                            </Link>
                        </div>
                    </div>
                )}

                {/* Help Section - Mobile Adjusted */}
                {tickets.length > 0 && (
                    <div className="mt-8 sm:mt-12 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl sm:rounded-2xl p-4 sm:p-8 border border-blue-200">
                        <h3 className="text-lg sm:text-2xl font-bold text-gray-800 mb-3 sm:mb-4 flex items-center gap-2">
                            <span>💡</span>
                            Ticket Purchase Guide
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
                            <div className="bg-white p-4 sm:p-6 rounded-lg sm:rounded-xl border border-gray-200">
                                <div className="text-2xl sm:text-3xl mb-3 sm:mb-4">1</div>
                                <h4 className="font-semibold text-gray-800 mb-1 sm:mb-2 text-sm sm:text-base">Select Ticket</h4>
                                <p className="text-gray-600 text-xs sm:text-sm">
                                    Choose event, date and seat.
                                </p>
                            </div>
                            <div className="bg-white p-4 sm:p-6 rounded-lg sm:rounded-xl border border-gray-200">
                                <div className="text-2xl sm:text-3xl mb-3 sm:mb-4">2</div>
                                <h4 className="font-semibold text-gray-800 mb-1 sm:mb-2 text-sm sm:text-base">Confirm Booking</h4>
                                <p className="text-gray-600 text-xs sm:text-sm">
                                    Complete booking process.
                                </p>
                            </div>
                            <div className="bg-white p-4 sm:p-6 rounded-lg sm:rounded-xl border border-gray-200">
                                <div className="text-2xl sm:text-3xl mb-3 sm:mb-4">3</div>
                                <h4 className="font-semibold text-gray-800 mb-1 sm:mb-2 text-sm sm:text-base">Enjoy Event</h4>
                                <p className="text-gray-600 text-xs sm:text-sm">
                                    Attend with your ticket.
                                </p>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default TicketPage;