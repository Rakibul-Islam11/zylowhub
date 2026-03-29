import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import debounce from "lodash/debounce";

const PaymentRequest = () => {
    const [data, setData] = useState({
        requests: [],
        pagination: {}
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Filter states
    const [filters, setFilters] = useState({
        search: "",
        startDate: "",
        endDate: "",
        paymentMethod: ""
    });
    const [currentPage, setCurrentPage] = useState(1);
    const limit = 15;

    // Available payment methods
    const paymentMethods = ["Binance", "RED.PAY", "VOUCHER"];

    const fetchRequests = useCallback(async (page = 1, filterParams = filters) => {
        try {
            setLoading(true);
            const params = {
                page,
                limit,
                ...filterParams
            };

            // Remove empty filter values
            Object.keys(params).forEach(key => {
                if (!params[key]) delete params[key];
            });

            const res = await axios.get("https://zilloway-server-with-ver.vercel.app/api/payment-request/all-request", {
                params
            });

            setData(res.data.data);
            setCurrentPage(page);
        } catch (err) {
            setError("Failed to load payment requests.");
            console.error(err);
        } finally {
            setLoading(false);
        }
    }, [filters]);

    // Debounced search
    const debouncedFetch = useCallback(
        debounce((page, filters) => {
            fetchRequests(page, filters);
        }, 500),
        []
    );

    useEffect(() => {
        fetchRequests(1);
    }, []);

    // Handle filter changes with debouncing
    useEffect(() => {
        debouncedFetch(1, filters);
    }, [filters, debouncedFetch]);

    const handleSearchChange = (e) => {
        setFilters(prev => ({
            ...prev,
            search: e.target.value
        }));
    };

    const handleDateChange = (field, value) => {
        setFilters(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const handlePaymentMethodChange = (e) => {
        setFilters(prev => ({
            ...prev,
            paymentMethod: e.target.value
        }));
    };

    const handlePageChange = (newPage) => {
        if (newPage >= 1 && newPage <= data.pagination.totalPages) {
            fetchRequests(newPage);
        }
    };

    const clearFilters = () => {
        setFilters({
            search: "",
            startDate: "",
            endDate: "",
            paymentMethod: ""
        });
        setCurrentPage(1);
    };

    if (error) return <p className="text-center text-red-500 py-10">{error}</p>;

    return (
        <div className="max-w-7xl mx-auto p-6">
            <h1 className="text-2xl font-semibold mb-6 text-center text-gray-800">
                All Payment Requests
            </h1>

            {/* Filter Section */}
            <div className="bg-white p-4 rounded-lg shadow mb-6">
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-4">
                    {/* Search Input */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Search by Email/Transaction ID
                        </label>
                        <input
                            type="text"
                            placeholder="Search..."
                            value={filters.search}
                            onChange={handleSearchChange}
                            className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>

                    {/* Payment Method Filter */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Payment Method
                        </label>
                        <select
                            value={filters.paymentMethod}
                            onChange={handlePaymentMethodChange}
                            className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                            <option value="">All Methods</option>
                            {paymentMethods.map(method => (
                                <option key={method} value={method}>
                                    {method}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Start Date */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            From Date
                        </label>
                        <input
                            type="date"
                            value={filters.startDate}
                            onChange={(e) => handleDateChange("startDate", e.target.value)}
                            className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>

                    {/* End Date */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            To Date
                        </label>
                        <input
                            type="date"
                            value={filters.endDate}
                            onChange={(e) => handleDateChange("endDate", e.target.value)}
                            className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>

                    {/* Clear Filters */}
                    <div className="flex items-end">
                        <button
                            onClick={clearFilters}
                            className="w-full bg-gray-500 text-white py-2 px-4 rounded-md hover:bg-gray-600 transition duration-200"
                        >
                            Clear Filters
                        </button>
                    </div>
                </div>

                {/* Active Filters Display */}
                <div className="flex flex-wrap gap-2 mt-2">
                    {filters.search && (
                        <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">
                            Search: {filters.search}
                        </span>
                    )}
                    {filters.paymentMethod && (
                        <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full">
                            Method: {filters.paymentMethod}
                        </span>
                    )}
                    {filters.startDate && (
                        <span className="bg-purple-100 text-purple-800 text-xs px-2 py-1 rounded-full">
                            From: {filters.startDate}
                        </span>
                    )}
                    {filters.endDate && (
                        <span className="bg-purple-100 text-purple-800 text-xs px-2 py-1 rounded-full">
                            To: {filters.endDate}
                        </span>
                    )}
                </div>
            </div>

            {/* Loading State */}
            {loading && (
                <div className="text-center py-8">
                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                    <p className="mt-2 text-gray-500">Loading payment requests...</p>
                </div>
            )}

            {/* Content */}
            {!loading && (
                <>
                    {data.requests.length === 0 ? (
                        <div className="text-center py-10 bg-white rounded-lg shadow">
                            <p className="text-gray-600 text-lg">No payment requests found.</p>
                            <p className="text-gray-400 text-sm mt-2">
                                Try adjusting your filters or check back later.
                            </p>
                        </div>
                    ) : (
                        <>
                            {/* Results Count */}
                            <div className="mb-4 text-sm text-gray-600">
                                Showing {data.requests.length} of {data.pagination.totalCount} requests
                                {(filters.search || filters.paymentMethod) && (
                                    <span>
                                        {" for"}
                                        {filters.search && (
                                            <span> "<strong>{filters.search}</strong>"</span>
                                        )}
                                        {filters.search && filters.paymentMethod && " and"}
                                        {filters.paymentMethod && (
                                            <span> payment method "<strong>{filters.paymentMethod}</strong>"</span>
                                        )}
                                    </span>
                                )}
                            </div>

                            {/* Requests Grid */}
                            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                                {data.requests.map((req) => (
                                    <div
                                        key={req._id}
                                        className="bg-white border rounded-2xl shadow hover:shadow-lg transition p-4"
                                    >
                                        <div className="flex items-center justify-between mb-2">
                                            <h2 className="font-semibold text-gray-800">
                                                {req.userName || "Unknown User"}
                                            </h2>
                                            <span
                                                className={`text-sm px-2 py-1 rounded-full ${req.status === "pending"
                                                    ? "bg-yellow-100 text-yellow-700"
                                                    : req.status === "approved"
                                                        ? "bg-green-100 text-green-700"
                                                        : "bg-red-100 text-red-700"
                                                    }`}
                                            >
                                                {req.status}
                                            </span>
                                        </div>

                                        <p className="text-sm text-gray-500 mb-1">
                                            <span className="font-medium text-gray-700">Email:</span>{" "}
                                            {req.userEmail}
                                        </p>

                                        <p className="text-sm text-gray-500 mb-1">
                                            <span className="font-medium text-gray-700">Payment:</span>{" "}
                                            <span className={`px-2 py-1 rounded-full text-xs ${req.paymentMethod === 'Binance'
                                                ? 'bg-yellow-100 text-yellow-800'
                                                : req.paymentMethod === 'RED.PAY'
                                                    ? 'bg-blue-100 text-blue-800'
                                                    : 'bg-green-100 text-green-800'
                                                }`}>
                                                {req.paymentMethod}
                                            </span>
                                        </p>

                                        <p className="text-sm text-gray-500 mb-1">
                                            <span className="font-medium text-gray-700">Amount:</span>{" "}
                                            ${req.amount} {req.currency}
                                        </p>

                                        <p className="text-sm text-gray-500 mb-1">
                                            <span className="font-medium text-gray-700">Transaction ID:</span>{" "}
                                            {req.transactionId}
                                        </p>

                                        <div className="mt-3">
                                            <img
                                                src={req.screenshot?.url}
                                                alt="Payment Screenshot"
                                                className="rounded-lg w-full h-36 object-cover border"
                                            />
                                        </div>

                                        <p className="text-xs text-gray-400 mt-3">
                                            {new Date(req.createdAt).toLocaleString()}
                                        </p>
                                    </div>
                                ))}
                            </div>

                            {/* Pagination */}
                            {data.pagination.totalPages > 1 && (
                                <div className="flex justify-center items-center space-x-4 mt-8">
                                    <button
                                        onClick={() => handlePageChange(currentPage - 1)}
                                        disabled={!data.pagination.hasPrevPage}
                                        className={`px-4 py-2 rounded-md ${!data.pagination.hasPrevPage
                                            ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                                            : "bg-blue-500 text-white hover:bg-blue-600"
                                            }`}
                                    >
                                        Previous
                                    </button>

                                    <div className="flex items-center space-x-2">
                                        <span className="text-sm text-gray-600">
                                            Page {currentPage} of {data.pagination.totalPages}
                                        </span>
                                    </div>

                                    <button
                                        onClick={() => handlePageChange(currentPage + 1)}
                                        disabled={!data.pagination.hasNextPage}
                                        className={`px-4 py-2 rounded-md ${!data.pagination.hasNextPage
                                            ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                                            : "bg-blue-500 text-white hover:bg-blue-600"
                                            }`}
                                    >
                                        Next
                                    </button>
                                </div>
                            )}
                        </>
                    )}
                </>
            )}
        </div>
    );
};

export default PaymentRequest;