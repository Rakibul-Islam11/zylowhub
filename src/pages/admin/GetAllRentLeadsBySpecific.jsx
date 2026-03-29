// GetAllRentLeadsBySpecific.jsx
import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { FaSync, FaHistory } from 'react-icons/fa';
import Swal from 'sweetalert2';

const GetAllRentLeadsBySpecific = () => {
    const [leads, setLeads] = useState([]);
    const [adminLeads, setAdminLeads] = useState([]);
    const [chatLeads, setChatLeads] = useState([]);
    const [inboxLeads, setInboxLeads] = useState([]);

    const [counts, setCounts] = useState({
        all: 0,
        admin: 0,
        chat: 0,
        inbox: 0
    });

    const [pagination, setPagination] = useState({
        currentPage: 1,
        totalPages: 1,
        totalItems: 0,
        itemsPerPage: 30,
        hasNextPage: false,
        hasPrevPage: false
    });

    const [activeTab, setActiveTab] = useState('all');
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false); // রিফ্রেশিং স্টেট
    const [pdfLoading, setPdfLoading] = useState(false);
    const [filterType, setFilterType] = useState('all');
    const [customDateRange, setCustomDateRange] = useState({
        startDate: '',
        endDate: ''
    });
    const [showCustomDate, setShowCustomDate] = useState(false);
    const [expandedLeads, setExpandedLeads] = useState({});
    const [showMobileMenu, setShowMobileMenu] = useState(false);
    const [lastUpdated, setLastUpdated] = useState(null); // শেষ আপডেটের সময়

    // Filter options
    const filterOptions = [
        { value: 'all', label: 'All Time' },
        { value: 'today', label: 'Today' },
        { value: 'week', label: 'This Week' },
        { value: 'month', label: 'This Month' },
        { value: 'year', label: 'This Year' },
        { value: 'custom', label: 'Custom Range' }
    ];

    useEffect(() => {
        fetchLeads(1);
    }, [filterType, customDateRange.startDate, customDateRange.endDate, activeTab]);

    // রিফ্রেশ ফাংশন
    const handleRefresh = useCallback(async () => {
        setRefreshing(true);
        try {
            // সব ডাটা রিফ্রেশ করুন (ক্যাশ বাইপাসের জন্য টাইমস্ট্যাম্প সহ)
            await fetchLeads(pagination.currentPage, true); // true = রিফ্রেশ মোড

            // সফল মেসেজ দেখান (টোস্ট হিসেবে)
            Swal.fire({
                icon: 'success',
                title: 'Refreshed!',
                text: 'Leads have been refreshed successfully.',
                timer: 1500,
                showConfirmButton: false,
                toast: true,
                position: 'top-end',
                customClass: {
                    popup: 'bg-green-50 text-green-800 border border-green-200'
                }
            });

            setLastUpdated(new Date());
        } catch (error) {
            console.error('Error refreshing data:', error);
            Swal.fire({
                icon: 'error',
                title: 'Refresh Failed!',
                text: 'Failed to refresh leads. Please try again.',
                confirmButtonText: 'OK',
                confirmButtonColor: '#EF4444'
            });
        } finally {
            setRefreshing(false);
        }
    }, [pagination.currentPage]);

    const fetchLeads = async (page = 1, isRefreshing = false) => {
        if (!isRefreshing) {
            setLoading(true);
        }

        try {
            let url = `https://zilloway-server-with-ver.vercel.app/api/get-rent-lead-by-specific/get-all-rent-leads?filterType=${filterType}&page=${page}&limit=30&tab=${activeTab}`;

            if (filterType === 'custom' && customDateRange.startDate && customDateRange.endDate) {
                url += `&startDate=${customDateRange.startDate}&endDate=${customDateRange.endDate}`;
            }

            // রিফ্রেশের সময় ক্যাশ বাইপাস করতে টাইমস্ট্যাম্প যোগ করুন
            if (isRefreshing) {
                url += `&_t=${Date.now()}`;
            }

            const response = await axios.get(url);

            if (response.data.success) {
                if (activeTab === 'all') {
                    setLeads(response.data.data.allLeads || []);
                    setAdminLeads([]);
                    setChatLeads([]);
                    setInboxLeads([]);
                } else {
                    setLeads([]);
                    setAdminLeads(response.data.data.adminLeads || []);
                    setChatLeads(response.data.data.chatLeads || []);
                    setInboxLeads(response.data.data.inboxLeads || []);
                }

                setCounts(response.data.data.counts);
                setPagination(response.data.pagination);
                setExpandedLeads({});

                // রিফ্রেশ হলে লাস্ট আপডেট টাইম সেট করুন
                if (isRefreshing) {
                    setLastUpdated(new Date());
                }
            }
        } catch (error) {
            console.error('Error fetching leads:', error);

            // রিফ্রেশের সময় এরর দেখান
            if (isRefreshing) {
                Swal.fire({
                    icon: 'error',
                    title: 'Error!',
                    text: 'Failed to load leads. Please try again.',
                    confirmButtonText: 'OK'
                });
            }
        } finally {
            if (!isRefreshing) {
                setLoading(false);
            }
        }
    };

    // PDF Download Functions
    const downloadSummaryPDF = async () => {
        setPdfLoading(true);
        try {
            const currentLeads = getCurrentLeads();
            const doc = new jsPDF();

            // Add title
            doc.setFontSize(18);
            doc.text('Rent Leads Summary Report', 14, 22);

            // Add filter info
            doc.setFontSize(10);
            doc.setTextColor(100);
            const filterLabel = filterOptions.find(f => f.value === filterType)?.label || 'All Time';
            doc.text(`Filter: ${filterLabel}`, 14, 32);
            doc.text(`Total Leads: ${currentLeads.length}`, 14, 38);
            doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 44);

            // Summary table
            const tableData = currentLeads.map(lead => [
                lead.type?.toUpperCase() || 'N/A',
                lead.leadId?.slice(0, 8) || 'N/A',
                lead.senderInfo?.name || lead.senderName || 'N/A',
                lead.senderInfo?.email || lead.senderEmail || 'N/A',
                lead.senderInfo?.phone || lead.senderPhone || 'N/A',
                `$${lead.postDetails?.monthlyRent || 'N/A'}`,
                lead.status || lead.leadStatus || 'active',
                new Date(lead.createdAt).toLocaleDateString()
            ]);

            autoTable(doc, {
                startY: 50,
                head: [['Type', 'ID', 'Sender', 'Email', 'Phone', 'Rent', 'Status', 'Date']],
                body: tableData,
                theme: 'striped',
                headStyles: { fillColor: [41, 128, 185], textColor: 255 },
                styles: { fontSize: 8 },
                columnStyles: {
                    0: { cellWidth: 20 },
                    1: { cellWidth: 20 },
                    2: { cellWidth: 30 },
                    3: { cellWidth: 35 },
                    4: { cellWidth: 25 },
                    5: { cellWidth: 15 },
                    6: { cellWidth: 20 },
                    7: { cellWidth: 25 }
                }
            });

            // Save PDF
            doc.save(`rent-leads-summary-${new Date().toISOString().split('T')[0]}.pdf`);
        } catch (error) {
            console.error('Error generating summary PDF:', error);
            alert('Error generating PDF. Please try again.');
        } finally {
            setPdfLoading(false);
        }
    };

    const downloadDetailedPDF = async () => {
        setPdfLoading(true);
        try {
            const currentLeads = getCurrentLeads();
            const doc = new jsPDF();

            // Add title
            doc.setFontSize(18);
            doc.text('Rent Leads Detailed Report', 14, 22);

            // Add filter info
            doc.setFontSize(10);
            doc.setTextColor(100);
            const filterLabel = filterOptions.find(f => f.value === filterType)?.label || 'All Time';
            doc.text(`Filter: ${filterLabel}`, 14, 32);
            doc.text(`Total Leads: ${currentLeads.length}`, 14, 38);
            doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 44);

            let yOffset = 50;

            // Add each lead's details
            currentLeads.forEach((lead, index) => {
                // Check if we need a new page
                if (yOffset > 250) {
                    doc.addPage();
                    yOffset = 20;
                }

                // Lead header
                doc.setFillColor(240, 240, 240);
                doc.rect(14, yOffset - 5, 182, 8, 'F');
                doc.setFontSize(12);
                doc.setTextColor(0);
                doc.setFont(undefined, 'bold');
                doc.text(`${index + 1}. ${lead.type?.toUpperCase()} LEAD - ${lead.postTitle?.slice(0, 50)}...`, 14, yOffset);

                yOffset += 10;

                // Lead details in table format
                const detailsData = [
                    ['Lead ID', lead.leadId || lead.id || 'N/A'],
                    ['Post URL', lead.postUrl || 'N/A'],
                    ['Created At', new Date(lead.createdAt).toLocaleString()],
                    ['Status', lead.status || lead.leadStatus || 'active'],
                ];

                // Sender Info
                if (lead.senderInfo || lead.senderName) {
                    detailsData.push(
                        ['Sender Name', lead.senderInfo?.name || lead.senderName || 'N/A'],
                        ['Sender Email', lead.senderInfo?.email || lead.senderEmail || 'N/A'],
                        ['Sender Phone', lead.senderInfo?.phone || lead.senderPhone || 'N/A']
                    );
                }

                // Owner Info
                if (lead.ownerInfo) {
                    detailsData.push(
                        ['Owner Name', lead.ownerInfo?.name || 'N/A'],
                        ['Owner Email', lead.ownerInfo?.email || 'N/A'],
                        ['Owner Phone', lead.ownerInfo?.phone || 'N/A']
                    );
                }

                // Property Details
                if (lead.postDetails) {
                    detailsData.push(
                        ['Monthly Rent', `$${lead.postDetails?.monthlyRent || 'N/A'}`],
                        ['Bedrooms', lead.postDetails?.bedrooms || 'N/A'],
                        ['Bathrooms', lead.postDetails?.bathrooms || 'N/A'],
                        ['Address', lead.postDetails?.address || lead.postAddress || 'N/A']
                    );
                }

                // Message
                if (lead.message || lead.firstMessage || lead.senderMessage) {
                    detailsData.push(['Message', (lead.message || lead.firstMessage || lead.senderMessage).slice(0, 100) + '...']);
                }

                // Schedule Info
                if (lead.scheduleDate) {
                    detailsData.push(
                        ['Schedule Date', new Date(lead.scheduleDate).toLocaleDateString()],
                        ['Schedule Time', lead.scheduleTime || 'N/A'],
                        ['Schedule Type', lead.scheduleType || 'N/A']
                    );
                }

                // Visit Info
                if (lead.scheduledVisit) {
                    detailsData.push(
                        ['Visit Date', lead.scheduledVisit.date || 'N/A'],
                        ['Visit Time', lead.scheduledVisit.time || 'N/A']
                    );
                }

                // Additional Info
                if (lead.leadSource) detailsData.push(['Lead Source', lead.leadSource]);
                if (lead.chatType) detailsData.push(['Chat Type', lead.chatType]);
                if (lead.messageCount) detailsData.push(['Message Count', lead.messageCount.toString()]);
                if (lead.userType) detailsData.push(['User Type', lead.userType]);

                autoTable(doc, {
                    startY: yOffset,
                    body: detailsData,
                    theme: 'plain',
                    styles: { fontSize: 8, cellPadding: 2 },
                    columnStyles: {
                        0: { cellWidth: 40, fontStyle: 'bold', fillColor: [245, 245, 245] },
                        1: { cellWidth: 140 }
                    },
                    margin: { left: 14, right: 14 }
                });

                yOffset = doc.lastAutoTable.finalY + 15;

                // Add separator between leads
                if (index < currentLeads.length - 1) {
                    doc.setDrawColor(200, 200, 200);
                    doc.line(14, yOffset - 5, 196, yOffset - 5);
                }
            });

            // Save PDF
            doc.save(`rent-leads-detailed-${new Date().toISOString().split('T')[0]}.pdf`);
        } catch (error) {
            console.error('Error generating detailed PDF:', error);
            alert('Error generating PDF. Please try again.');
        } finally {
            setPdfLoading(false);
        }
    };

    const handleFilterChange = (e) => {
        const value = e.target.value;
        setFilterType(value);
        setShowCustomDate(value === 'custom');
        setPagination(prev => ({ ...prev, currentPage: 1 }));

        if (value !== 'custom') {
            setCustomDateRange({ startDate: '', endDate: '' });
        }
    };

    const handleCustomDateChange = (e) => {
        const { name, value } = e.target;
        setCustomDateRange(prev => ({
            ...prev,
            [name]: value
        }));
        setPagination(prev => ({ ...prev, currentPage: 1 }));
    };

    const handleTabChange = (tab) => {
        setActiveTab(tab);
        setPagination(prev => ({ ...prev, currentPage: 1 }));
        setShowMobileMenu(false);
    };

    const handlePageChange = (newPage) => {
        if (newPage >= 1 && newPage <= pagination.totalPages) {
            setPagination(prev => ({ ...prev, currentPage: newPage }));
            fetchLeads(newPage);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    const toggleAccordion = (leadId) => {
        setExpandedLeads(prev => ({
            ...prev,
            [leadId]: !prev[leadId]
        }));
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const formatMobileDate = (dateString) => {
        if (!dateString) return 'N/A';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric'
        });
    };

    const getCurrentLeads = () => {
        if (activeTab === 'all') {
            return leads;
        } else if (activeTab === 'admin') {
            return adminLeads;
        } else if (activeTab === 'chat') {
            return chatLeads;
        } else if (activeTab === 'inbox') {
            return inboxLeads;
        }
        return [];
    };

    // Mobile Compact View
    const MobileCompactView = ({ lead }) => (
        <div className="flex flex-col space-y-2">
            <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${lead.type === 'admin' ? 'bg-purple-100 text-purple-800' :
                        lead.type === 'chat' ? 'bg-blue-100 text-blue-800' :
                            'bg-green-100 text-green-800'
                        }`}>
                        {lead.type === 'admin' ? 'Admin' :
                            lead.type === 'chat' ? 'Chat' : 'Inbox'}
                    </span>
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${lead.status === 'active' || lead.leadStatus === 'new'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-gray-100 text-gray-800'
                        }`}>
                        {lead.status || lead.leadStatus || 'active'}
                    </span>
                </div>
                <span className="text-xs text-gray-500">
                    {formatMobileDate(lead.createdAt)}
                </span>
            </div>

            <h3 className="text-sm font-medium text-gray-900 line-clamp-2">
                {lead.postTitle}
            </h3>

            <div className="flex items-center justify-between text-xs text-gray-500">
                <span>ID: {lead.leadId?.slice(0, 6) || lead.id?.slice(0, 6)}...</span>
                <span>From: {lead.senderInfo?.name || lead.senderName || 'N/A'}</span>
                <span>${lead.postDetails?.monthlyRent || 'N/A'}</span>
            </div>
        </div>
    );

    // Desktop Compact View
    const DesktopCompactView = ({ lead }) => (
        <div className="hidden sm:flex items-center justify-between">
            <div className="flex items-center space-x-4 flex-1">
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${lead.type === 'admin' ? 'bg-purple-100 text-purple-800' :
                    lead.type === 'chat' ? 'bg-blue-100 text-blue-800' :
                        'bg-green-100 text-green-800'
                    }`}>
                    {lead.type === 'admin' ? 'Admin' :
                        lead.type === 'chat' ? 'Chat' : 'Inbox'}
                </span>

                <div className="flex-1">
                    <h3 className="text-sm font-medium text-gray-900 truncate max-w-md">
                        {lead.postTitle}
                    </h3>
                    <div className="flex items-center space-x-4 text-xs text-gray-500">
                        <span>ID: {lead.leadId?.slice(0, 8) || lead.id?.slice(0, 8)}...</span>
                        <span>From: {lead.senderInfo?.name || lead.senderName || 'N/A'}</span>
                        <span>Rent: ${lead.postDetails?.monthlyRent || 'N/A'}</span>
                    </div>
                </div>

                <div className="flex items-center space-x-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${lead.status === 'active' || lead.leadStatus === 'new'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-gray-100 text-gray-800'
                        }`}>
                        {lead.status || lead.leadStatus || 'active'}
                    </span>
                    <span className="text-xs text-gray-500 whitespace-nowrap">
                        {formatDate(lead.createdAt)}
                    </span>
                </div>
            </div>
        </div>
    );

    // Detailed View (Responsive)
    const DetailedView = ({ lead }) => (
        <div className="mt-4 pt-4 border-t border-gray-200">
            {/* Sender Information */}
            <div className="mb-4 p-3 bg-gray-50 rounded">
                <h4 className="font-medium text-gray-700 mb-2 flex items-center text-sm sm:text-base">
                    <svg className="w-4 h-4 mr-2 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    Sender Information
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
                    <div className="break-words">
                        <p className="text-xs text-gray-500">Name</p>
                        <p className="text-sm font-medium">
                            {lead.senderInfo?.name || lead.senderName || 'N/A'}
                        </p>
                    </div>
                    <div className="break-words">
                        <p className="text-xs text-gray-500">Email</p>
                        <p className="text-sm font-medium break-all">
                            {lead.senderInfo?.email || lead.senderEmail || 'N/A'}
                        </p>
                    </div>
                    <div className="break-words">
                        <p className="text-xs text-gray-500">Phone</p>
                        <p className="text-sm font-medium">
                            {lead.senderInfo?.phone || lead.senderPhone || 'N/A'}
                        </p>
                    </div>
                </div>
            </div>

            {/* Owner Information */}
            <div className="mb-4 p-3 bg-gray-50 rounded">
                <h4 className="font-medium text-gray-700 mb-2 flex items-center text-sm sm:text-base">
                    <svg className="w-4 h-4 mr-2 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                    Owner Information
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
                    <div className="break-words">
                        <p className="text-xs text-gray-500">Name</p>
                        <p className="text-sm font-medium">
                            {lead.ownerInfo?.name || 'N/A'}
                        </p>
                    </div>
                    <div className="break-words">
                        <p className="text-xs text-gray-500">Email</p>
                        <p className="text-sm font-medium break-all">
                            {lead.ownerInfo?.email || lead.postOwnerEmail || 'N/A'}
                        </p>
                    </div>
                    <div className="break-words">
                        <p className="text-xs text-gray-500">Phone</p>
                        <p className="text-sm font-medium">
                            {lead.ownerInfo?.phone || 'N/A'}
                        </p>
                    </div>
                </div>
            </div>

            {/* Property Details */}
            <div className="mb-4 p-3 bg-gray-50 rounded">
                <h4 className="font-medium text-gray-700 mb-2 flex items-center text-sm sm:text-base">
                    <svg className="w-4 h-4 mr-2 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                    </svg>
                    Property Details
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
                    <div>
                        <p className="text-xs text-gray-500">Monthly Rent</p>
                        <p className="text-sm font-medium">
                            ${lead.postDetails?.monthlyRent || 'N/A'}
                        </p>
                    </div>
                    <div>
                        <p className="text-xs text-gray-500">Bedrooms</p>
                        <p className="text-sm font-medium">
                            {lead.postDetails?.bedrooms || 'N/A'}
                        </p>
                    </div>
                    <div>
                        <p className="text-xs text-gray-500">Bathrooms</p>
                        <p className="text-sm font-medium">
                            {lead.postDetails?.bathrooms || 'N/A'}
                        </p>
                    </div>
                    <div>
                        <p className="text-xs text-gray-500">City/State</p>
                        <p className="text-sm font-medium">
                            {lead.postDetails?.city || lead.postDetails?.state || 'N/A'}
                        </p>
                    </div>
                </div>
                <div className="mt-2">
                    <p className="text-xs text-gray-500">Address</p>
                    <p className="text-sm font-medium break-words">
                        {lead.postDetails?.address || lead.postAddress || 'N/A'}
                    </p>
                </div>
            </div>

            {/* Message Section */}
            {(lead.message || lead.firstMessage || lead.senderMessage) && (
                <div className="mb-4 p-3 bg-blue-50 rounded">
                    <h4 className="font-medium text-gray-700 mb-2 flex items-center text-sm sm:text-base">
                        <svg className="w-4 h-4 mr-2 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                        </svg>
                        Message
                    </h4>
                    <p className="text-sm text-gray-700 break-words">
                        {lead.message || lead.firstMessage || lead.senderMessage}
                    </p>
                </div>
            )}

            {/* Schedule Info */}
            {lead.scheduleDate && (
                <div className="mb-4 p-3 bg-yellow-50 rounded">
                    <h4 className="font-medium text-gray-700 mb-2 flex items-center text-sm sm:text-base">
                        <svg className="w-4 h-4 mr-2 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        Schedule Information
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
                        <div>
                            <p className="text-xs text-gray-500">Date</p>
                            <p className="text-sm font-medium">
                                {new Date(lead.scheduleDate).toLocaleDateString()}
                            </p>
                        </div>
                        <div>
                            <p className="text-xs text-gray-500">Time</p>
                            <p className="text-sm font-medium">{lead.scheduleTime || 'N/A'}</p>
                        </div>
                        <div>
                            <p className="text-xs text-gray-500">Type</p>
                            <p className="text-sm font-medium">{lead.scheduleType || 'N/A'}</p>
                        </div>
                    </div>
                </div>
            )}

            {/* Visit Info */}
            {lead.scheduledVisit && (
                <div className="mb-4 p-3 bg-green-50 rounded">
                    <h4 className="font-medium text-gray-700 mb-2 flex items-center text-sm sm:text-base">
                        <svg className="w-4 h-4 mr-2 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
                        </svg>
                        Scheduled Visit
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                        <div>
                            <p className="text-xs text-gray-500">Date</p>
                            <p className="text-sm font-medium">{lead.scheduledVisit.date}</p>
                        </div>
                        <div>
                            <p className="text-xs text-gray-500">Time</p>
                            <p className="text-sm font-medium">{lead.scheduledVisit.time}</p>
                        </div>
                    </div>
                </div>
            )}

            {/* Additional Info */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-4 border-t border-gray-200">
                <div className="flex flex-wrap items-center gap-2">
                    {lead.leadSource && (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                            Source: {lead.leadSource}
                        </span>
                    )}
                    {lead.chatType && (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
                            Chat Type: {lead.chatType}
                        </span>
                    )}
                    {lead.messageCount && (
                        <span className="text-xs text-gray-500">
                            Messages: {lead.messageCount}
                        </span>
                    )}
                    {lead.userType && (
                        <span className="text-xs text-gray-500">
                            User: {lead.userType}
                        </span>
                    )}
                </div>

                <a
                    href={lead.postUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center w-full sm:w-auto px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 transition-colors"
                >
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                    View Property
                </a>
            </div>
        </div>
    );

    // Mobile Pagination
    const MobilePagination = () => (
        <div className="flex items-center justify-between sm:hidden mt-4 px-2">
            <button
                onClick={() => handlePageChange(pagination.currentPage - 1)}
                disabled={!pagination.hasPrevPage}
                className={`flex items-center px-3 py-2 rounded-md text-sm font-medium ${pagination.hasPrevPage
                    ? 'bg-white text-gray-700 border border-gray-300'
                    : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    }`}
            >
                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                Prev
            </button>

            <span className="text-sm text-gray-700">
                Page {pagination.currentPage} of {pagination.totalPages}
            </span>

            <button
                onClick={() => handlePageChange(pagination.currentPage + 1)}
                disabled={!pagination.hasNextPage}
                className={`flex items-center px-3 py-2 rounded-md text-sm font-medium ${pagination.hasNextPage
                    ? 'bg-white text-gray-700 border border-gray-300'
                    : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    }`}
            >
                Next
                <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
            </button>
        </div>
    );

    // Desktop Pagination
    const DesktopPagination = () => (
        <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
            <div>
                <p className="text-sm text-gray-700">
                    Showing <span className="font-medium">{(pagination.currentPage - 1) * pagination.itemsPerPage + 1}</span>
                    {' '}-{' '}
                    <span className="font-medium">
                        {Math.min(pagination.currentPage * pagination.itemsPerPage, pagination.totalItems)}
                    </span>
                    {' '}of{' '}
                    <span className="font-medium">{pagination.totalItems}</span> results
                </p>
            </div>
            <div>
                <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                    <button
                        onClick={() => handlePageChange(pagination.currentPage - 1)}
                        disabled={!pagination.hasPrevPage}
                        className={`relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium ${pagination.hasPrevPage
                            ? 'text-gray-500 hover:bg-gray-50'
                            : 'text-gray-300 cursor-not-allowed'
                            }`}
                    >
                        <span className="sr-only">Previous</span>
                        <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                    </button>

                    {[...Array(Math.min(5, pagination.totalPages))].map((_, idx) => {
                        let pageNum;
                        if (pagination.totalPages <= 5) {
                            pageNum = idx + 1;
                        } else if (pagination.currentPage <= 3) {
                            pageNum = idx + 1;
                        } else if (pagination.currentPage >= pagination.totalPages - 2) {
                            pageNum = pagination.totalPages - 4 + idx;
                        } else {
                            pageNum = pagination.currentPage - 2 + idx;
                        }

                        return (
                            <button
                                key={pageNum}
                                onClick={() => handlePageChange(pageNum)}
                                className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${pagination.currentPage === pageNum
                                    ? 'z-10 bg-blue-50 border-blue-500 text-blue-600'
                                    : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                                    }`}
                            >
                                {pageNum}
                            </button>
                        );
                    })}

                    <button
                        onClick={() => handlePageChange(pagination.currentPage + 1)}
                        disabled={!pagination.hasNextPage}
                        className={`relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium ${pagination.hasNextPage
                            ? 'text-gray-500 hover:bg-gray-50'
                            : 'text-gray-300 cursor-not-allowed'
                            }`}
                    >
                        <span className="sr-only">Next</span>
                        <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                        </svg>
                    </button>
                </nav>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-gray-100">
            <div className="max-w-7xl mx-auto py-4 sm:py-6 px-4 sm:px-6 lg:px-8">
                {/* Header with PDF Buttons and Refresh */}
                <div className="mb-4 sm:mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Rent Leads Management</h1>
                        <p className="mt-1 sm:mt-2 text-sm text-gray-600">
                            View and manage all your rent leads from different sources
                        </p>

                        {/* Last Updated Time - Desktop */}
                        {lastUpdated && (
                            <div className="hidden sm:flex items-center mt-2 text-xs text-gray-500">
                                <FaHistory className="mr-1" />
                                <span>Last updated: {lastUpdated.toLocaleString()}</span>
                            </div>
                        )}
                    </div>

                    <div className="mt-4 sm:mt-0 flex flex-col sm:flex-row gap-2">
                        {/* Refresh Button */}
                        <button
                            onClick={handleRefresh}
                            disabled={refreshing}
                            className={`inline-flex items-center justify-center px-4 py-2 rounded-md text-sm font-medium transition-colors
                                ${refreshing
                                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                    : 'bg-indigo-600 text-white hover:bg-indigo-700'
                                }`}
                        >
                            <FaSync className={`mr-2 ${refreshing ? 'animate-spin' : ''}`} />
                            {refreshing ? 'Refreshing...' : 'Refresh'}
                        </button>

                        {/* PDF Download Buttons */}
                        <button
                            onClick={downloadSummaryPDF}
                            disabled={pdfLoading || getCurrentLeads().length === 0}
                            className={`inline-flex items-center justify-center px-4 py-2 rounded-md text-sm font-medium transition-colors ${pdfLoading || getCurrentLeads().length === 0
                                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                : 'bg-green-600 text-white hover:bg-green-700'
                                }`}
                        >
                            {pdfLoading ? (
                                <>
                                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Generating...
                                </>
                            ) : (
                                <>
                                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                    </svg>
                                    Summary PDF
                                </>
                            )}
                        </button>

                        <button
                            onClick={downloadDetailedPDF}
                            disabled={pdfLoading || getCurrentLeads().length === 0}
                            className={`inline-flex items-center justify-center px-4 py-2 rounded-md text-sm font-medium transition-colors ${pdfLoading || getCurrentLeads().length === 0
                                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                : 'bg-blue-600 text-white hover:bg-blue-700'
                                }`}
                        >
                            {pdfLoading ? (
                                <>
                                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Generating...
                                </>
                            ) : (
                                <>
                                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3M5 8V5a2 2 0 012-2h10a2 2 0 012 2v3M5 8h14M5 8v8a2 2 0 002 2h10a2 2 0 002-2V8" />
                                    </svg>
                                    Detailed PDF
                                </>
                            )}
                        </button>
                    </div>

                    {/* Last Updated Time - Mobile */}
                    {lastUpdated && (
                        <div className="sm:hidden flex items-center justify-center mt-3 text-xs text-gray-500">
                            <FaHistory className="mr-1" />
                            <span>Last updated: {lastUpdated.toLocaleTimeString()}</span>
                        </div>
                    )}
                </div>

                {/* Filters - Responsive */}
                <div className="mb-4 sm:mb-6">
                    <div className="bg-white rounded-lg shadow p-3 sm:p-4">
                        <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 sm:gap-4">
                            <div className="w-full sm:w-48">
                                <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                                    Time Filter
                                </label>
                                <select
                                    value={filterType}
                                    onChange={handleFilterChange}
                                    className="w-full px-3 py-2 text-sm border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 rounded-md"
                                >
                                    {filterOptions.map(option => (
                                        <option key={option.value} value={option.value}>
                                            {option.label}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {showCustomDate && (
                                <>
                                    <div className="w-full sm:w-48">
                                        <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                                            Start Date
                                        </label>
                                        <input
                                            type="date"
                                            name="startDate"
                                            value={customDateRange.startDate}
                                            onChange={handleCustomDateChange}
                                            className="w-full px-3 py-2 text-sm border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 rounded-md"
                                        />
                                    </div>
                                    <div className="w-full sm:w-48">
                                        <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                                            End Date
                                        </label>
                                        <input
                                            type="date"
                                            name="endDate"
                                            value={customDateRange.endDate}
                                            onChange={handleCustomDateChange}
                                            className="w-full px-3 py-2 text-sm border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 rounded-md"
                                        />
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </div>

                {/* Mobile Tabs Dropdown */}
                <div className="sm:hidden mb-4">
                    <button
                        onClick={() => setShowMobileMenu(!showMobileMenu)}
                        className="w-full flex items-center justify-between px-4 py-3 bg-white rounded-lg shadow"
                    >
                        <span className="font-medium text-gray-700">
                            {activeTab === 'all' ? 'All Leads' :
                                activeTab === 'admin' ? 'Admin Leads' :
                                    activeTab === 'chat' ? 'Chat Leads' : 'Inbox Leads'}
                            ({counts[activeTab]})
                        </span>
                        <svg
                            className={`w-5 h-5 text-gray-500 transform transition-transform ${showMobileMenu ? 'rotate-180' : ''
                                }`}
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                    </button>

                    {showMobileMenu && (
                        <div className="absolute z-10 mt-1 w-full bg-white rounded-lg shadow-lg">
                            <div className="py-1">
                                <button
                                    onClick={() => handleTabChange('all')}
                                    className={`block w-full text-left px-4 py-2 text-sm ${activeTab === 'all' ? 'bg-blue-50 text-blue-600' : 'text-gray-700'
                                        }`}
                                >
                                    All Leads ({counts.all})
                                </button>
                                <button
                                    onClick={() => handleTabChange('admin')}
                                    className={`block w-full text-left px-4 py-2 text-sm ${activeTab === 'admin' ? 'bg-blue-50 text-blue-600' : 'text-gray-700'
                                        }`}
                                >
                                    Admin Leads ({counts.admin})
                                </button>
                                <button
                                    onClick={() => handleTabChange('chat')}
                                    className={`block w-full text-left px-4 py-2 text-sm ${activeTab === 'chat' ? 'bg-blue-50 text-blue-600' : 'text-gray-700'
                                        }`}
                                >
                                    Chat Leads ({counts.chat})
                                </button>
                                <button
                                    onClick={() => handleTabChange('inbox')}
                                    className={`block w-full text-left px-4 py-2 text-sm ${activeTab === 'inbox' ? 'bg-blue-50 text-blue-600' : 'text-gray-700'
                                        }`}
                                >
                                    Inbox Leads ({counts.inbox})
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                {/* Desktop Tabs */}
                <div className="hidden sm:block px-4 sm:px-0">
                    <div className="border-b border-gray-200">
                        <nav className="-mb-px flex space-x-8">
                            <button
                                onClick={() => handleTabChange('all')}
                                className={`${activeTab === 'all'
                                    ? 'border-blue-500 text-blue-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                    } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
                            >
                                All Leads ({counts.all})
                            </button>
                            <button
                                onClick={() => handleTabChange('admin')}
                                className={`${activeTab === 'admin'
                                    ? 'border-blue-500 text-blue-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                    } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
                            >
                                Admin Leads ({counts.admin})
                            </button>
                            <button
                                onClick={() => handleTabChange('chat')}
                                className={`${activeTab === 'chat'
                                    ? 'border-blue-500 text-blue-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                    } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
                            >
                                Chat Leads ({counts.chat})
                            </button>
                            <button
                                onClick={() => handleTabChange('inbox')}
                                className={`${activeTab === 'inbox'
                                    ? 'border-blue-500 text-blue-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                    } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
                            >
                                Inbox Leads ({counts.inbox})
                            </button>
                        </nav>
                    </div>
                </div>

                {/* Leads List with Accordion */}
                <div className="mt-4 sm:mt-6">
                    {loading ? (
                        <div className="flex justify-center items-center h-64">
                            <div className="animate-spin rounded-full h-8 w-8 sm:h-12 sm:w-12 border-b-2 border-blue-500"></div>
                        </div>
                    ) : (
                        <>
                            <div className="space-y-3 sm:space-y-4">
                                {getCurrentLeads().length > 0 ? (
                                    getCurrentLeads().map((lead) => (
                                        <div
                                            key={lead.id}
                                            className="bg-white rounded-lg shadow hover:shadow-md transition-shadow"
                                        >
                                            {/* Accordion Header */}
                                            <div
                                                className="p-3 sm:p-4 cursor-pointer"
                                                onClick={() => toggleAccordion(lead.id)}
                                            >
                                                {/* Mobile View */}
                                                <div className="sm:hidden">
                                                    <MobileCompactView lead={lead} />
                                                </div>

                                                {/* Desktop View */}
                                                <DesktopCompactView lead={lead} />
                                            </div>

                                            {/* Accordion Content */}
                                            {expandedLeads[lead.id] && (
                                                <div className="px-3 sm:px-4 pb-3 sm:pb-4">
                                                    <DetailedView lead={lead} />
                                                </div>
                                            )}
                                        </div>
                                    ))
                                ) : (
                                    <div className="bg-white rounded-lg shadow p-8 sm:p-12 text-center">
                                        <svg className="mx-auto h-10 w-10 sm:h-12 sm:w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                                        </svg>
                                        <h3 className="mt-2 text-sm font-medium text-gray-900">No leads found</h3>
                                        <p className="mt-1 text-sm text-gray-500">
                                            Try adjusting your filters or check back later.
                                        </p>
                                        <button
                                            onClick={handleRefresh}
                                            disabled={refreshing}
                                            className="mt-4 inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50"
                                        >
                                            <FaSync className={`mr-2 ${refreshing ? 'animate-spin' : ''}`} />
                                            {refreshing ? 'Refreshing...' : 'Refresh'}
                                        </button>
                                    </div>
                                )}
                            </div>

                            {/* Pagination */}
                            {getCurrentLeads().length > 0 && (
                                <div className="mt-4 sm:mt-6 bg-white rounded-lg shadow px-4 py-3">
                                    <MobilePagination />
                                    <div className="hidden sm:block">
                                        <DesktopPagination />
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default GetAllRentLeadsBySpecific;