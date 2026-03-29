import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

const AdminDashboard = () => {
    const [stats, setStats] = useState({
        totalUsers: 0,
        totalSellPosts: 0,
        totalRentPosts: 0,
        totalJobPosts: 0,
        totalLeads: 0,
        totalPayments: 0,
        pendingRequests: 0
    });
    const [recentActivities, setRecentActivities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [lastUpdated, setLastUpdated] = useState(null);
    const navigate = useNavigate();

    // ডাটা ফেচ করার ফাংশন (মেমোরি লিক প্রতিরোধের জন্য useCallback ব্যবহার)
    const fetchDashboardData = useCallback(async (forceRefresh = false) => {
        // ক্যাশে চেক করুন (৫ মিনিটের জন্য ক্যাশে রাখব)
        if (!forceRefresh) {
            const cachedData = localStorage.getItem('dashboardCache');
            const cacheTime = localStorage.getItem('dashboardCacheTime');

            if (cachedData && cacheTime && (Date.now() - parseInt(cacheTime)) < 300000) {
                try {
                    const data = JSON.parse(cachedData);
                    setStats(data.stats);
                    setRecentActivities(data.activities);
                    setLastUpdated(new Date(parseInt(cacheTime)));
                    setLoading(false);
                    return;
                } catch (e) {
                    // ক্যাশে corrupt হলে নতুন করে ফেচ করব
                    localStorage.removeItem('dashboardCache');
                    localStorage.removeItem('dashboardCacheTime');
                }
            }
        }

        try {
            setLoading(true);
            setError(null);

            // একক API কল
            const response = await fetch('https://zilloway-server-with-ver.vercel.app/api/dashboard/dashboard-stats');

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const result = await response.json();

            if (result.success) {
                // অ্যাক্টিভিটিগুলো ফরম্যাট করুন
                const activities = [
                    ...result.recentActivities.payments.map(payment => ({
                        type: 'payment',
                        message: `New payment request - $${payment.amount || 0}`,
                        time: payment.createdAt || payment.requestedAt || new Date().toISOString(),
                        status: payment.status || 'pending'
                    })),
                    ...result.recentActivities.adminRequests.map(req => ({
                        type: 'admin_request',
                        message: `Admin access request from ${req.email || 'Unknown'}`,
                        time: req.requestedAt || req.createdAt || new Date().toISOString(),
                        status: req.status || 'pending'
                    }))
                ];

                // সময় অনুযায়ী সাজান এবং ৮টি নিন
                const sortedActivities = activities
                    .sort((a, b) => new Date(b.time) - new Date(a.time))
                    .slice(0, 8);

                // ক্যাশে সংরক্ষণ করুন
                const cacheData = {
                    stats: result.stats,
                    activities: sortedActivities
                };

                localStorage.setItem('dashboardCache', JSON.stringify(cacheData));
                localStorage.setItem('dashboardCacheTime', Date.now().toString());

                setStats(result.stats);
                setRecentActivities(sortedActivities);
                setLastUpdated(new Date());
            } else {
                throw new Error(result.message || 'Failed to fetch dashboard data');
            }
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
            setError('Failed to load dashboard data. Please try again.');

            // এরর হলে পুরনো ক্যাশে দেখান (যদি থাকে)
            const cachedData = localStorage.getItem('dashboardCache');
            if (cachedData) {
                try {
                    const data = JSON.parse(cachedData);
                    setStats(data.stats);
                    setRecentActivities(data.activities);
                } catch (e) {
                    // ইগনোর করুন
                }
            }
        } finally {
            setLoading(false);
        }
    }, []);

    // রিফ্রেশ ফাংশন
    const handleRefresh = () => {
        fetchDashboardData(true);
    };

    // প্রথম লোডে ডাটা ফেচ করুন
    useEffect(() => {
        fetchDashboardData();

        // প্রতি ৫ মিনিট পর পর অটো-রিফ্রেশ
        const intervalId = setInterval(() => {
            fetchDashboardData(true);
        }, 300000);

        return () => clearInterval(intervalId);
    }, [fetchDashboardData]);

    // নেভিগেশন হ্যান্ডলার
    const handleNavigation = (path) => {
        navigate(path);
    };

    // লোডিং স্কেলেটন
    if (loading && !stats.totalUsers && !error) {
        return <LoadingSkeleton />;
    }

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            {/* Header with Refresh Button */}
            <div className="mb-8 flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
                    <p className="text-gray-600 mt-2">Welcome to your administration panel</p>
                    {lastUpdated && (
                        <p className="text-xs text-gray-400 mt-1">
                            Last updated: {lastUpdated.toLocaleString()}
                        </p>
                    )}
                </div>
                <button
                    onClick={handleRefresh}
                    disabled={loading}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center gap-2"
                >
                    <svg className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    {loading ? 'Refreshing...' : 'Refresh'}
                </button>
            </div>

            {/* Error Message */}
            {error && (
                <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                    {error}
                </div>
            )}

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <StatCard
                    title="Total Users"
                    value={stats.totalUsers}
                    icon="👥"
                    color="blue"
                    path="/admin-panel/all-members"
                    onClick={handleNavigation}
                />
                <StatCard
                    title="Sell Posts"
                    value={stats.totalSellPosts}
                    icon="🛍️"
                    color="green"
                    path="/admin-panel/all-sell"
                    onClick={handleNavigation}
                />
                <StatCard
                    title="Rent Posts"
                    value={stats.totalRentPosts}
                    icon="🏠"
                    color="purple"
                    path="/admin-panel/all-rent"
                    onClick={handleNavigation}
                />
                <StatCard
                    title="Job Posts"
                    value={stats.totalJobPosts}
                    icon="💼"
                    color="yellow"
                    path="/admin-panel/all-job"
                    onClick={handleNavigation}
                />
                <StatCard
                    title="Total Leads"
                    value={stats.totalLeads}
                    icon="📊"
                    color="indigo"
                    path="/admin/leads"
                    onClick={handleNavigation}
                />
                <StatCard
                    title="Payment Requests"
                    value={stats.totalPayments}
                    icon="💰"
                    color="emerald"
                    path="/admin-panel/all-payments"
                    onClick={handleNavigation}
                />
                <StatCard
                    title="Pending Requests"
                    value={stats.pendingRequests}
                    icon="⏳"
                    color="orange"
                    path="/admin/requests"
                    onClick={handleNavigation}
                />
                <StatCard
                    title="Total Posts"
                    value={stats.totalSellPosts + stats.totalRentPosts + stats.totalJobPosts}
                    icon="📈"
                    color="red"
                    path="/admin/all-posts"
                    onClick={handleNavigation}
                />
            </div>

            {/* Recent Activities and Quick Actions */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Recent Activities */}
                <div className="bg-white rounded-lg shadow-md p-6">
                    <h2 className="text-xl font-semibold text-gray-800 mb-4">Recent Activities</h2>
                    <div className="space-y-4">
                        {recentActivities.length > 0 ? (
                            recentActivities.map((activity, index) => (
                                <ActivityItem key={`${activity.type}-${index}`} activity={activity} />
                            ))
                        ) : (
                            <p className="text-gray-500 text-center py-4">No recent activities</p>
                        )}
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="bg-white rounded-lg shadow-md p-6">
                    <h2 className="text-xl font-semibold text-gray-800 mb-4">Quick Actions</h2>
                    <div className="grid grid-cols-2 gap-4">
                        <ActionButton
                            title="Manage Users"
                            icon="👥"
                            color="blue"
                            path="/admin/members"
                            onClick={handleNavigation}
                        />
                        <ActionButton
                            title="View Posts"
                            icon="📝"
                            color="green"
                            path="/admin/all-posts"
                            onClick={handleNavigation}
                        />
                        <ActionButton
                            title="Payment Requests"
                            icon="💰"
                            color="purple"
                            path="/admin/payments"
                            onClick={handleNavigation}
                        />
                        <ActionButton
                            title="Admin Requests"
                            icon="🛡️"
                            color="orange"
                            path="/admin/requests"
                            onClick={handleNavigation}
                        />
                        <ActionButton
                            title="Leads Management"
                            icon="📊"
                            color="indigo"
                            path="/admin/leads"
                            onClick={handleNavigation}
                        />
                        <ActionButton
                            title="Analytics"
                            icon="📈"
                            color="red"
                            path="/admin/analytics"
                            onClick={handleNavigation}
                        />
                    </div>
                </div>
            </div>

            {/* System Status */}
            <div className="mt-6 bg-white rounded-lg shadow-md p-6">
                <h2 className="text-xl font-semibold text-gray-800 mb-4">System Status</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <StatusItem
                        title="Database"
                        status="online"
                        message="All systems operational"
                    />
                    <StatusItem
                        title="API Services"
                        status="online"
                        message="Running smoothly"
                    />
                    <StatusItem
                        title="Storage"
                        status="online"
                        message="Cloudinary connected"
                    />
                </div>
            </div>
        </div>
    );
};

// ============ স্কেলেটন লোডিং কম্পোনেন্ট ============
const LoadingSkeleton = () => (
    <div className="min-h-screen bg-gray-50 p-6">
        <div className="mb-8 flex justify-between items-center">
            <div>
                <div className="h-8 w-64 bg-gray-200 rounded animate-pulse"></div>
                <div className="h-4 w-96 bg-gray-200 rounded mt-2 animate-pulse"></div>
            </div>
            <div className="h-10 w-24 bg-gray-200 rounded animate-pulse"></div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {[...Array(8)].map((_, i) => (
                <div key={i} className="bg-white rounded-lg shadow-md p-6">
                    <div className="h-4 w-24 bg-gray-200 rounded animate-pulse"></div>
                    <div className="h-8 w-16 bg-gray-200 rounded mt-2 animate-pulse"></div>
                </div>
            ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-lg shadow-md p-6">
                <div className="h-6 w-40 bg-gray-200 rounded animate-pulse mb-4"></div>
                {[...Array(5)].map((_, i) => (
                    <div key={i} className="flex items-center justify-between py-3">
                        <div className="flex items-center space-x-3">
                            <div className="w-2 h-2 rounded-full bg-gray-200"></div>
                            <div>
                                <div className="h-4 w-48 bg-gray-200 rounded animate-pulse"></div>
                                <div className="h-3 w-24 bg-gray-200 rounded mt-1 animate-pulse"></div>
                            </div>
                        </div>
                        <div className="h-5 w-16 bg-gray-200 rounded animate-pulse"></div>
                    </div>
                ))}
            </div>
            <div className="bg-white rounded-lg shadow-md p-6">
                <div className="h-6 w-40 bg-gray-200 rounded animate-pulse mb-4"></div>
                <div className="grid grid-cols-2 gap-4">
                    {[...Array(6)].map((_, i) => (
                        <div key={i} className="h-20 bg-gray-200 rounded-lg animate-pulse"></div>
                    ))}
                </div>
            </div>
        </div>
    </div>
);

// ============ স্ট্যাটাস কার্ড কম্পোনেন্ট ============
const StatCard = ({ title, value, icon, color, path, onClick }) => {
    const colorClasses = {
        blue: 'bg-blue-50 border-blue-200 text-blue-600 hover:bg-blue-100 cursor-pointer',
        green: 'bg-green-50 border-green-200 text-green-600 hover:bg-green-100 cursor-pointer',
        purple: 'bg-purple-50 border-purple-200 text-purple-600 hover:bg-purple-100 cursor-pointer',
        yellow: 'bg-yellow-50 border-yellow-200 text-yellow-600 hover:bg-yellow-100 cursor-pointer',
        indigo: 'bg-indigo-50 border-indigo-200 text-indigo-600 hover:bg-indigo-100 cursor-pointer',
        emerald: 'bg-emerald-50 border-emerald-200 text-emerald-600 hover:bg-emerald-100 cursor-pointer',
        orange: 'bg-orange-50 border-orange-200 text-orange-600 hover:bg-orange-100 cursor-pointer',
        red: 'bg-red-50 border-red-200 text-red-600 hover:bg-red-100 cursor-pointer'
    };

    const handleClick = () => {
        if (path && onClick) {
            onClick(path);
        }
    };

    return (
        <div
            className={`bg-white rounded-lg shadow-md p-6 border-l-4 transition-all duration-200 hover:shadow-lg ${colorClasses[color]}`}
            onClick={handleClick}
            role="button"
            tabIndex={0}
            onKeyPress={(e) => e.key === 'Enter' && handleClick()}
        >
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-sm font-medium text-gray-600">{title}</p>
                    <p className="text-2xl font-bold text-gray-900">{value.toLocaleString()}</p>
                </div>
                <span className="text-3xl">{icon}</span>
            </div>
            {path && (
                <div className="mt-2 flex items-center text-xs text-gray-500">
                    <span>Click to view details →</span>
                </div>
            )}
        </div>
    );
};

// ============ অ্যাক্টিভিটি আইটেম কম্পোনেন্ট ============
const ActivityItem = ({ activity }) => {
    const getStatusColor = (status) => {
        switch (status?.toLowerCase()) {
            case 'approved':
            case 'completed':
                return 'text-green-600 bg-green-50';
            case 'pending':
                return 'text-yellow-600 bg-yellow-50';
            case 'rejected':
            case 'failed':
                return 'text-red-600 bg-red-50';
            default:
                return 'text-gray-600 bg-gray-50';
        }
    };

    const getStatusDotColor = (status) => {
        switch (status?.toLowerCase()) {
            case 'approved':
            case 'completed':
                return 'bg-green-500';
            case 'pending':
                return 'bg-yellow-500';
            case 'rejected':
            case 'failed':
                return 'bg-red-500';
            default:
                return 'bg-gray-500';
        }
    };

    const formatTime = (timeString) => {
        try {
            const date = new Date(timeString);
            if (isNaN(date.getTime())) {
                return 'Just now';
            }
            const now = new Date();
            const diffMs = now - date;
            const diffMins = Math.floor(diffMs / 60000);
            const diffHours = Math.floor(diffMins / 60);
            const diffDays = Math.floor(diffHours / 24);

            if (diffMins < 1) return 'Just now';
            if (diffMins < 60) return `${diffMins} minutes ago`;
            if (diffHours < 24) return `${diffHours} hours ago`;
            if (diffDays < 7) return `${diffDays} days ago`;

            return date.toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        } catch (e) {
            return 'Unknown time';
        }
    };

    return (
        <div className="flex items-center justify-between py-3 border-b border-gray-100 last:border-b-0">
            <div className="flex items-center space-x-3">
                <div className={`w-2 h-2 rounded-full ${getStatusDotColor(activity.status)}`}></div>
                <div>
                    <p className="text-sm font-medium text-gray-800">{activity.message}</p>
                    <p className="text-xs text-gray-500">{formatTime(activity.time)}</p>
                </div>
            </div>
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(activity.status)}`}>
                {activity.status || 'pending'}
            </span>
        </div>
    );
};

// ============ অ্যাকশন বাটন কম্পোনেন্ট ============
const ActionButton = ({ title, icon, color, path, onClick }) => {
    const colorClasses = {
        blue: 'bg-blue-50 hover:bg-blue-100 text-blue-600 border-blue-200',
        green: 'bg-green-50 hover:bg-green-100 text-green-600 border-green-200',
        purple: 'bg-purple-50 hover:bg-purple-100 text-purple-600 border-purple-200',
        orange: 'bg-orange-50 hover:bg-orange-100 text-orange-600 border-orange-200',
        indigo: 'bg-indigo-50 hover:bg-indigo-100 text-indigo-600 border-indigo-200',
        red: 'bg-red-50 hover:bg-red-100 text-red-600 border-red-200'
    };

    const handleClick = () => {
        if (path && onClick) {
            onClick(path);
        }
    };

    return (
        <button
            onClick={handleClick}
            className={`flex flex-col items-center justify-center p-4 rounded-lg border-2 transition-all duration-200 hover:shadow-md ${colorClasses[color]}`}
        >
            <span className="text-2xl mb-2">{icon}</span>
            <span className="text-sm font-medium">{title}</span>
        </button>
    );
};

// ============ স্ট্যাটাস আইটেম কম্পোনেন্ট ============
const StatusItem = ({ title, status, message }) => {
    const statusColor = status === 'online' ? 'text-green-500' : 'text-red-500';

    return (
        <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
            <div className={`w-3 h-3 rounded-full ${statusColor} bg-current`}></div>
            <div>
                <p className="font-medium text-gray-800">{title}</p>
                <p className="text-sm text-gray-600">{message}</p>
            </div>
        </div>
    );
};

export default AdminDashboard;