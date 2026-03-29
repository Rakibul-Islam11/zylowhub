import React, { useState, useEffect } from 'react';
import axios from 'axios';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

// Date Filter Component
const DateFilter = ({ onFilterChange, currentFilter }) => {
    const [filterType, setFilterType] = useState(currentFilter.type || 'all');
    const [customDate, setCustomDate] = useState(currentFilter.date || '');
    const [showMobileFilter, setShowMobileFilter] = useState(false);

    const handleFilterChange = (type) => {
        setFilterType(type);
        if (type !== 'custom') {
            onFilterChange({ type, date: null });
        }
        setShowMobileFilter(false);
    };

    const handleCustomDateChange = (e) => {
        const date = e.target.value;
        setCustomDate(date);
        if (date) {
            onFilterChange({ type: 'custom', date });
        }
        setShowMobileFilter(false);
    };

    const FilterButton = ({ type, label }) => (
        <button
            onClick={() => handleFilterChange(type)}
            className={`w-full text-left px-4 py-3 text-sm font-medium transition-colors ${filterType === type
                ? 'bg-blue-50 text-blue-700 border-l-4 border-blue-600'
                : 'text-gray-700 hover:bg-gray-50'
                }`}
        >
            {label}
        </button>
    );

    return (
        <div className="bg-white rounded-lg shadow mb-4 sm:mb-6">
            {/* Desktop View */}
            <div className="hidden sm:block p-4">
                <div className="flex flex-wrap items-center gap-3 lg:gap-4">
                    <span className="text-sm font-medium text-gray-700 w-full lg:w-auto">Filter by Date:</span>

                    <div className="flex flex-wrap gap-2">
                        <button
                            onClick={() => handleFilterChange('all')}
                            className={`px-3 py-1.5 rounded-md text-xs lg:text-sm font-medium transition-colors ${filterType === 'all'
                                ? 'bg-blue-600 text-white'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                        >
                            All
                        </button>

                        <button
                            onClick={() => handleFilterChange('day')}
                            className={`px-3 py-1.5 rounded-md text-xs lg:text-sm font-medium transition-colors ${filterType === 'day'
                                ? 'bg-blue-600 text-white'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                        >
                            Today
                        </button>

                        <button
                            onClick={() => handleFilterChange('week')}
                            className={`px-3 py-1.5 rounded-md text-xs lg:text-sm font-medium transition-colors ${filterType === 'week'
                                ? 'bg-blue-600 text-white'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                        >
                            This Week
                        </button>

                        <button
                            onClick={() => handleFilterChange('month')}
                            className={`px-3 py-1.5 rounded-md text-xs lg:text-sm font-medium transition-colors ${filterType === 'month'
                                ? 'bg-blue-600 text-white'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                        >
                            This Month
                        </button>

                        <button
                            onClick={() => handleFilterChange('year')}
                            className={`px-3 py-1.5 rounded-md text-xs lg:text-sm font-medium transition-colors ${filterType === 'year'
                                ? 'bg-blue-600 text-white'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                        >
                            This Year
                        </button>
                    </div>

                    <div className="relative w-full lg:w-auto mt-2 lg:mt-0">
                        <input
                            type="date"
                            value={customDate}
                            onChange={handleCustomDateChange}
                            className={`w-full lg:w-auto px-3 py-1.5 rounded-md text-xs lg:text-sm font-medium border ${filterType === 'custom'
                                ? 'border-blue-500 ring-2 ring-blue-200'
                                : 'border-gray-300'
                                }`}
                        />
                    </div>
                </div>
            </div>

            {/* Mobile View */}
            <div className="sm:hidden">
                <button
                    onClick={() => setShowMobileFilter(!showMobileFilter)}
                    className="w-full px-4 py-3 flex items-center justify-between bg-gray-50 rounded-t-lg"
                >
                    <span className="text-sm font-medium text-gray-700">
                        {filterType === 'all' && 'All Leads'}
                        {filterType === 'day' && 'Today\'s Leads'}
                        {filterType === 'week' && 'This Week\'s Leads'}
                        {filterType === 'month' && 'This Month\'s Leads'}
                        {filterType === 'year' && 'This Year\'s Leads'}
                        {filterType === 'custom' && customDate && new Date(customDate).toLocaleDateString()}
                    </span>
                    <svg
                        className={`w-5 h-5 text-gray-500 transform transition-transform ${showMobileFilter ? 'rotate-180' : ''
                            }`}
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                </button>

                {showMobileFilter && (
                    <div className="border-t border-gray-200 divide-y divide-gray-100">
                        <FilterButton type="all" label="All Leads" />
                        <FilterButton type="day" label="Today" />
                        <FilterButton type="week" label="This Week" />
                        <FilterButton type="month" label="This Month" />
                        <FilterButton type="year" label="This Year" />
                        <div className="p-3">
                            <input
                                type="date"
                                value={customDate}
                                onChange={handleCustomDateChange}
                                className="w-full px-3 py-2 rounded-md text-sm border border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-200"
                            />
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

// Summary PDF Button (সংক্ষিপ্ত)
const SummaryPDFButton = ({ data, tabName, dateFilter }) => {
    const generatePDF = () => {
        const doc = new jsPDF();

        // Add title
        doc.setFontSize(18);
        doc.setTextColor(41, 128, 185);
        doc.text(`${tabName} - Summary Report`, 14, 22);

        // Add date info
        doc.setFontSize(10);
        doc.setTextColor(0, 0, 0);
        let dateText = 'Date Filter: ';
        if (dateFilter.type === 'all') {
            dateText += 'All Time';
        } else if (dateFilter.type === 'custom' && dateFilter.date) {
            dateText += new Date(dateFilter.date).toLocaleDateString();
        } else {
            dateText += dateFilter.type.charAt(0).toUpperCase() + dateFilter.type.slice(1);
        }
        doc.text(dateText, 14, 30);

        // Add generation date
        doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 36);
        doc.text(`Total Records: ${data.length}`, 14, 42);

        // Prepare table data
        const tableColumn = ["SL", "Title", "Contact", "Date", "Status/Type"];
        const tableRows = [];

        data.forEach((item, index) => {
            const rowData = [
                index + 1,
                item.postTitle || 'N/A',
                getContactInfo(item),
                formatDateForPDF(item.createdAt),
                getStatusInfo(item)
            ];
            tableRows.push(rowData);
        });

        // Add table to PDF
        autoTable(doc, {
            head: [tableColumn],
            body: tableRows,
            startY: 45,
            styles: { fontSize: 8, cellPadding: 2 },
            headStyles: { fillColor: [41, 128, 185], textColor: 255 },
            alternateRowStyles: { fillColor: [245, 245, 245] },
            margin: { top: 45 }
        });

        // Save PDF
        doc.save(`${tabName.replace(/\s+/g, '_')}_Summary_${new Date().toISOString().split('T')[0]}.pdf`);
    };

    const getContactInfo = (item) => {
        if (item.senderInfo?.name) return item.senderInfo.name;
        if (item.senderName) return item.senderName;
        if (item.visitorName) return item.visitorName;
        if (item.senderInfo?.email) return item.senderInfo.email;
        if (item.senderEmail) return item.senderEmail;
        return 'N/A';
    };

    const getStatusInfo = (item) => {
        if (item.status) return item.status;
        if (item.chatType) return item.chatType;
        if (item.scheduleType) return item.scheduleType;
        if (item.deviceType) return item.deviceType;
        if (item.postPrice) return 'Sell Post';
        return 'N/A';
    };

    const formatDateForPDF = (dateString) => {
        if (!dateString) return 'N/A';
        try {
            const date = new Date(dateString);
            return date.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            });
        } catch {
            return 'N/A';
        }
    };

    return (
        <button
            onClick={generatePDF}
            disabled={!data || data.length === 0}
            className={`inline-flex items-center px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${data && data.length > 0
                ? 'bg-green-600 text-white hover:bg-green-700'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
            title="Download Summary PDF"
        >
            <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Summary PDF
        </button>
    );
};

// Detailed PDF Button (বিস্তারিত) - আপডেটেড ভার্সন
const DetailedPDFButton = ({ data, tabName, dateFilter }) => {
    const generatePDF = () => {
        const doc = new jsPDF();
        let yOffset = 20;

        // Add title
        doc.setFontSize(18);
        doc.setTextColor(41, 128, 185);
        doc.text(`${tabName} - Detailed Report`, 14, yOffset);
        yOffset += 10;

        // Add date info
        doc.setFontSize(10);
        doc.setTextColor(0, 0, 0);
        let dateText = 'Date Filter: ';
        if (dateFilter.type === 'all') {
            dateText += 'All Time';
        } else if (dateFilter.type === 'custom' && dateFilter.date) {
            dateText += new Date(dateFilter.date).toLocaleDateString();
        } else {
            dateText += dateFilter.type.charAt(0).toUpperCase() + dateFilter.type.slice(1);
        }
        doc.text(dateText, 14, yOffset);
        yOffset += 5;

        // Add generation date
        doc.text(`Generated: ${new Date().toLocaleString()}`, 14, yOffset);
        yOffset += 5;
        doc.text(`Total Records: ${data.length}`, 14, yOffset);
        yOffset += 10;

        // Add summary table
        const tableColumn = ["SL", "Title", "Contact", "Date", "Status/Type"];
        const tableRows = [];

        data.forEach((item, index) => {
            const rowData = [
                index + 1,
                item.postTitle || 'N/A',
                getContactInfo(item),
                formatDateForPDF(item.createdAt),
                getStatusInfo(item)
            ];
            tableRows.push(rowData);
        });

        // Add summary table
        autoTable(doc, {
            head: [tableColumn],
            body: tableRows,
            startY: yOffset,
            styles: { fontSize: 8, cellPadding: 2 },
            headStyles: { fillColor: [41, 128, 185], textColor: 255 },
            alternateRowStyles: { fillColor: [245, 245, 245] },
            margin: { left: 14, right: 14 }
        });

        // Get the final Y position after the table
        yOffset = doc.lastAutoTable.finalY + 15;

        // Add detailed information for each lead
        doc.setFontSize(14);
        doc.setTextColor(41, 128, 185);
        doc.text("Detailed Lead Information", 14, yOffset);
        yOffset += 10;

        data.forEach((item, index) => {
            // Check if we need a new page
            if (yOffset > 250) {
                doc.addPage();
                yOffset = 20;
            }

            // Lead header
            doc.setFontSize(12);
            doc.setTextColor(41, 128, 185);
            doc.setFont(undefined, 'bold');
            doc.text(`Lead #${index + 1}`, 14, yOffset);
            yOffset += 7;

            // Collect all details
            const details = [
                { label: 'ID', value: item._id || item.leadId || item.chatId || 'N/A' },
                { label: 'Title', value: item.postTitle || 'N/A' },
                { label: 'Created', value: formatDateTimeForPDF(item.createdAt) }
            ];

            // Add price if exists
            if (item.postPrice) {
                details.push({ label: 'Price', value: `$${item.postPrice}` });
            }

            // Add status if exists
            if (item.status) {
                details.push({ label: 'Status', value: item.status });
            }

            // Add contact information
            if (item.senderInfo) {
                if (item.senderInfo.name) details.push({ label: 'Name', value: item.senderInfo.name });
                if (item.senderInfo.email) details.push({ label: 'Email', value: item.senderInfo.email });
                if (item.senderInfo.phone) details.push({ label: 'Phone', value: item.senderInfo.phone });
            } else {
                if (item.senderName) details.push({ label: 'Name', value: item.senderName });
                if (item.visitorName) details.push({ label: 'Visitor', value: item.visitorName });
                if (item.senderEmail) details.push({ label: 'Email', value: item.senderEmail });
                if (item.senderPhone) details.push({ label: 'Phone', value: item.senderPhone });
            }

            // Add owner information
            if (item.ownerInfo) {
                if (item.ownerInfo.name) details.push({ label: 'Owner Name', value: item.ownerInfo.name });
                if (item.ownerInfo.email) details.push({ label: 'Owner Email', value: item.ownerInfo.email });
                if (item.ownerInfo.phone) details.push({ label: 'Owner Phone', value: item.ownerInfo.phone });
            }

            // Add type-specific information
            if (item.chatType) details.push({ label: 'Chat Type', value: item.chatType });
            if (item.scheduleType) details.push({ label: 'Schedule', value: item.scheduleType });
            if (item.deviceType) details.push({ label: 'Device', value: item.deviceType });

            // Add property details if exists
            if (item.postDetails) {
                if (item.postDetails.monthlyRent) details.push({ label: 'Monthly Rent', value: `$${item.postDetails.monthlyRent}` });
                if (item.postDetails.bedrooms) details.push({ label: 'Bedrooms', value: item.postDetails.bedrooms });
                if (item.postDetails.bathrooms) details.push({ label: 'Bathrooms', value: item.postDetails.bathrooms });
                if (item.postDetails.address) details.push({ label: 'Address', value: item.postDetails.address });
            }

            // Add message if exists - মাল্টি-লাইন টেক্সটের জন্য isLongText ফ্ল্যাগ যোগ করা হয়েছে
            let messageValue = null;
            if (item.message) messageValue = item.message;
            else if (item.firstMessage) messageValue = item.firstMessage;
            else if (item.senderMessage) messageValue = item.senderMessage;

            if (messageValue) {
                details.push({ label: 'Message', value: messageValue, isLongText: true });
            }

            // Add URL if exists
            if (item.postUrl) details.push({ label: 'Post URL', value: item.postUrl, isLongText: true });

            // Create a box for each lead - ডায়নামিক উচ্চতা নির্ধারণ
            doc.setDrawColor(200, 200, 200);
            doc.setFillColor(250, 250, 250);

            // বক্সের উচ্চতা নির্ধারণ
            let boxHeight = 10; // প্যাডিং
            details.forEach(detail => {
                if (detail.isLongText) {
                    // লম্বা টেক্সটের জন্য লাইন সংখ্যা গণনা
                    const splitText = doc.splitTextToSize(detail.value.toString(), 150);
                    boxHeight += splitText.length * 6;
                } else {
                    boxHeight += 6;
                }
            });

            doc.rect(14, yOffset - 5, 180, boxHeight, 'FD');

            // Add details with proper line height
            let currentY = yOffset;
            details.forEach((detail) => {
                doc.setFont(undefined, 'bold');
                doc.text(`${detail.label}:`, 20, currentY);

                doc.setFont(undefined, 'normal');
                const valueX = 20 + doc.getTextWidth(`${detail.label}: `) + 5;

                if (detail.isLongText) {
                    // লম্বা টেক্সট মাল্টি-লাইনে ভাগ করা
                    const splitText = doc.splitTextToSize(detail.value.toString(), 150);
                    doc.text(splitText, valueX, currentY);
                    currentY += (splitText.length * 6);
                } else {
                    // ছোট টেক্সট এক লাইনে
                    doc.text(detail.value?.toString() || 'N/A', valueX, currentY);
                    currentY += 6;
                }
            });

            yOffset = currentY + 10;
        });

        // Save PDF
        doc.save(`${tabName.replace(/\s+/g, '_')}_Detailed_${new Date().toISOString().split('T')[0]}.pdf`);
    };

    const getContactInfo = (item) => {
        if (item.senderInfo?.name) return item.senderInfo.name;
        if (item.senderName) return item.senderName;
        if (item.visitorName) return item.visitorName;
        if (item.senderInfo?.email) return item.senderInfo.email;
        if (item.senderEmail) return item.senderEmail;
        return 'N/A';
    };

    const getStatusInfo = (item) => {
        if (item.status) return item.status;
        if (item.chatType) return item.chatType;
        if (item.scheduleType) return item.scheduleType;
        if (item.deviceType) return item.deviceType;
        if (item.postPrice) return 'Sell Post';
        return 'N/A';
    };

    const formatDateForPDF = (dateString) => {
        if (!dateString) return 'N/A';
        try {
            const date = new Date(dateString);
            return date.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            });
        } catch {
            return 'N/A';
        }
    };

    const formatDateTimeForPDF = (dateString) => {
        if (!dateString) return 'N/A';
        try {
            const date = new Date(dateString);
            return date.toLocaleString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        } catch {
            return 'N/A';
        }
    };

    return (
        <button
            onClick={generatePDF}
            disabled={!data || data.length === 0}
            className={`inline-flex items-center px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${data && data.length > 0
                ? 'bg-red-600 text-white hover:bg-red-700'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
            title="Download Detailed PDF with all information"
        >
            <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Detailed PDF
        </button>
    );
};

// Lead Details Component
const LeadDetails = ({ lead, onClose }) => {
    const renderValue = (value, key = '') => {
        if (value === null || value === undefined) return <span className="text-gray-400">N/A</span>;

        if (typeof value === 'object') {
            if (value instanceof Date) {
                return new Date(value).toLocaleString();
            }

            return (
                <div className="ml-2 sm:ml-4 mt-2 space-y-2">
                    {Object.entries(value).map(([subKey, subValue]) => (
                        <div key={subKey} className="border-l-2 border-gray-200 pl-2 sm:pl-3">
                            <span className="text-xs sm:text-sm font-medium text-gray-600 capitalize">
                                {subKey.replace(/([A-Z])/g, ' $1').trim()}:
                            </span>{' '}
                            {renderValue(subValue, subKey)}
                        </div>
                    ))}
                </div>
            );
        }

        if (typeof value === 'string') {
            if (value.match(/^https?:\/\//)) {
                return (
                    <a
                        href={value}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:text-blue-800 underline break-all text-xs sm:text-sm"
                    >
                        {value.length > 30 ? value.substring(0, 30) + '...' : value}
                    </a>
                );
            }
            if (value.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
                return (
                    <a
                        href={`mailto:${value}`}
                        className="text-blue-600 hover:text-blue-800 text-xs sm:text-sm"
                    >
                        {value}
                    </a>
                );
            }
            if (value.match(/^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/)) {
                return (
                    <a
                        href={`tel:${value}`}
                        className="text-blue-600 hover:text-blue-800 text-xs sm:text-sm"
                    >
                        {value}
                    </a>
                );
            }
        }

        if (typeof value === 'boolean') {
            return (
                <span className={`inline-block px-2 py-0.5 text-xs rounded-full ${value ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }`}>
                    {value ? 'Yes' : 'No'}
                </span>
            );
        }

        return <span className="text-gray-900 text-xs sm:text-sm">{String(value)}</span>;
    };

    const getLeadType = () => {
        if (lead.postPrice) return 'Sell Product Lead';
        if (lead.chatType === 'rent') return 'Rent Chat Lead';
        if (lead.scheduleType) return 'Rent Schedule Lead';
        if (lead.adminSent !== undefined) return 'Admin Sent Lead';
        if (lead.deviceType) return 'Send to Inbox Lead';
        return 'Lead Details';
    };

    return (
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 px-4 sm:px-6 py-3 sm:py-4 border-b border-gray-200">
                <div className="flex justify-between items-start sm:items-center gap-2">
                    <div className="flex-1 min-w-0">
                        <h3 className="text-base sm:text-lg font-semibold text-gray-900 truncate">{getLeadType()}</h3>
                        <p className="text-xs sm:text-sm text-gray-600 mt-1 truncate">ID: {lead.leadId || lead.chatId || lead._id || 'N/A'}</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-600 transition-colors flex-shrink-0"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>
            </div>

            {/* Content */}
            <div className="p-4 sm:p-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                    {/* Left Column - Main Info */}
                    <div className="space-y-4">
                        <div className="bg-gray-50 p-3 sm:p-4 rounded-lg">
                            <h4 className="font-medium text-gray-700 mb-3 flex items-center text-sm sm:text-base">
                                <svg className="w-4 h-4 mr-2 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                Basic Information
                            </h4>
                            <div className="space-y-2">
                                {lead.postTitle && (
                                    <div>
                                        <span className="text-xs font-medium text-gray-500 block">Property Title</span>
                                        <p className="text-xs sm:text-sm text-gray-900 break-words">{lead.postTitle}</p>
                                    </div>
                                )}
                                {lead.postPrice && (
                                    <div>
                                        <span className="text-xs font-medium text-gray-500 block">Price</span>
                                        <p className="text-base sm:text-lg font-bold text-green-600">${lead.postPrice}</p>
                                    </div>
                                )}
                                {lead.status && (
                                    <div>
                                        <span className="text-xs font-medium text-gray-500 block">Status</span>
                                        <span className={`inline-block px-2 py-1 text-xs rounded-full mt-1 ${lead.status === 'active' || lead.status === 'new'
                                            ? 'bg-green-100 text-green-800'
                                            : lead.status === 'pending'
                                                ? 'bg-yellow-100 text-yellow-800'
                                                : 'bg-gray-100 text-gray-800'
                                            }`}>
                                            {lead.status}
                                        </span>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Post Details */}
                        {lead.postDetails && (
                            <div className="bg-gray-50 p-3 sm:p-4 rounded-lg">
                                <h4 className="font-medium text-gray-700 mb-3 flex items-center text-sm sm:text-base">
                                    <svg className="w-4 h-4 mr-2 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                    </svg>
                                    Property Details
                                </h4>
                                <div className="grid grid-cols-2 gap-2 sm:gap-3">
                                    {lead.postDetails?.monthlyRent && (
                                        <div>
                                            <span className="text-xs font-medium text-gray-500 block">Monthly Rent</span>
                                            <span className="text-xs sm:text-sm font-semibold">${lead.postDetails.monthlyRent}</span>
                                        </div>
                                    )}
                                    {lead.postDetails?.bedrooms && (
                                        <div>
                                            <span className="text-xs font-medium text-gray-500 block">Bedrooms</span>
                                            <span className="text-xs sm:text-sm">{lead.postDetails.bedrooms}</span>
                                        </div>
                                    )}
                                    {lead.postDetails?.bathrooms && (
                                        <div>
                                            <span className="text-xs font-medium text-gray-500 block">Bathrooms</span>
                                            <span className="text-xs sm:text-sm">{lead.postDetails.bathrooms}</span>
                                        </div>
                                    )}
                                    {lead.postDetails?.address && (
                                        <div className="col-span-2">
                                            <span className="text-xs font-medium text-gray-500 block">Address</span>
                                            <span className="text-xs sm:text-sm break-words">{lead.postDetails.address}</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Right Column - Contact Info */}
                    <div className="space-y-4">
                        {/* Sender/Visitor Info */}
                        {(lead.senderInfo || lead.senderName || lead.visitorName) && (
                            <div className="bg-gray-50 p-3 sm:p-4 rounded-lg">
                                <h4 className="font-medium text-gray-700 mb-3 flex items-center text-sm sm:text-base">
                                    <svg className="w-4 h-4 mr-2 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                    </svg>
                                    Contact Information
                                </h4>
                                <div className="space-y-2">
                                    {lead.senderInfo ? (
                                        <>
                                            {lead.senderInfo.name && (
                                                <div>
                                                    <span className="text-xs font-medium text-gray-500 block">Name</span>
                                                    <span className="text-xs sm:text-sm font-medium break-words">{lead.senderInfo.name}</span>
                                                </div>
                                            )}
                                            {lead.senderInfo.email && (
                                                <div>
                                                    <span className="text-xs font-medium text-gray-500 block">Email</span>
                                                    {renderValue(lead.senderInfo.email)}
                                                </div>
                                            )}
                                            {lead.senderInfo.phone && (
                                                <div>
                                                    <span className="text-xs font-medium text-gray-500 block">Phone</span>
                                                    {renderValue(lead.senderInfo.phone)}
                                                </div>
                                            )}
                                        </>
                                    ) : (
                                        <>
                                            {lead.senderName && (
                                                <div>
                                                    <span className="text-xs font-medium text-gray-500 block">Name</span>
                                                    <span className="text-xs sm:text-sm">{lead.senderName}</span>
                                                </div>
                                            )}
                                            {lead.visitorName && (
                                                <div>
                                                    <span className="text-xs font-medium text-gray-500 block">Visitor Name</span>
                                                    <span className="text-xs sm:text-sm">{lead.visitorName}</span>
                                                </div>
                                            )}
                                            {lead.senderEmail && (
                                                <div>
                                                    <span className="text-xs font-medium text-gray-500 block">Email</span>
                                                    {renderValue(lead.senderEmail)}
                                                </div>
                                            )}
                                            {lead.senderPhone && (
                                                <div>
                                                    <span className="text-xs font-medium text-gray-500 block">Phone</span>
                                                    {renderValue(lead.senderPhone)}
                                                </div>
                                            )}
                                        </>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Owner Info */}
                        {lead.ownerInfo && (
                            <div className="bg-gray-50 p-3 sm:p-4 rounded-lg">
                                <h4 className="font-medium text-gray-700 mb-3 flex items-center text-sm sm:text-base">
                                    <svg className="w-4 h-4 mr-2 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                    </svg>
                                    Owner Information
                                </h4>
                                <div className="space-y-2">
                                    {lead.ownerInfo.name && (
                                        <div>
                                            <span className="text-xs font-medium text-gray-500 block">Name</span>
                                            <span className="text-xs sm:text-sm font-medium break-words">{lead.ownerInfo.name}</span>
                                        </div>
                                    )}
                                    {lead.ownerInfo.email && (
                                        <div>
                                            <span className="text-xs font-medium text-gray-500 block">Email</span>
                                            {renderValue(lead.ownerInfo.email)}
                                        </div>
                                    )}
                                    {lead.ownerInfo.phone && (
                                        <div>
                                            <span className="text-xs font-medium text-gray-500 block">Phone</span>
                                            {renderValue(lead.ownerInfo.phone)}
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Message/Communication */}
                {(lead.message || lead.firstMessage || lead.senderMessage) && (
                    <div className="mt-4 sm:mt-6 bg-blue-50 p-3 sm:p-4 rounded-lg">
                        <h4 className="font-medium text-gray-700 mb-2 flex items-center text-sm sm:text-base">
                            <svg className="w-4 h-4 mr-2 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                            </svg>
                            Message
                        </h4>
                        <p className="text-xs sm:text-sm text-gray-700 whitespace-pre-wrap break-words">{lead.message || lead.firstMessage || lead.senderMessage}</p>
                    </div>
                )}

                {/* Additional Info */}
                {lead.chatType && (
                    <div className="mt-4">
                        <span className="text-xs font-medium text-gray-500 block">Chat Type</span>
                        <span className="text-xs sm:text-sm">{lead.chatType}</span>
                    </div>
                )}

                {lead.scheduleType && (
                    <div className="mt-2">
                        <span className="text-xs font-medium text-gray-500 block">Schedule Type</span>
                        <span className="text-xs sm:text-sm">{lead.scheduleType}</span>
                    </div>
                )}

                {lead.deviceType && (
                    <div className="mt-2">
                        <span className="text-xs font-medium text-gray-500 block">Device Type</span>
                        <span className="text-xs sm:text-sm">{lead.deviceType}</span>
                    </div>
                )}

                {/* Timestamps */}
                <div className="mt-4 sm:mt-6 pt-4 border-t border-gray-200 grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-4 text-xs text-gray-500">
                    {lead.createdAt && (
                        <div className="min-w-0">
                            <span className="font-medium block truncate">Created</span>
                            <span className="truncate block">{formatDate(lead.createdAt)}</span>
                        </div>
                    )}
                    {lead.updatedAt && (
                        <div className="min-w-0">
                            <span className="font-medium block truncate">Updated</span>
                            <span className="truncate block">{formatDate(lead.updatedAt)}</span>
                        </div>
                    )}
                </div>

                {/* Link */}
                {lead.postUrl && (
                    <div className="mt-4">
                        <a
                            href={lead.postUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center text-xs sm:text-sm text-blue-600 hover:text-blue-800"
                        >
                            <svg className="w-4 h-4 mr-1 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                            </svg>
                            <span className="truncate">View Original Post</span>
                        </a>
                    </div>
                )}
            </div>
        </div>
    );
};

// Helper function
const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    } catch (e) {
        return 'Invalid Date';
    }
};

// Main Component
const AllLeads = () => {
    const [leadsData, setLeadsData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [activeTab, setActiveTab] = useState('adminSent');
    const [expandedLead, setExpandedLead] = useState(null);
    const [showMobileTabs, setShowMobileTabs] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage] = useState(50);
    const [dateFilter, setDateFilter] = useState({ type: 'all', date: null });

    useEffect(() => {
        fetchAllLeads();
    }, [currentPage, dateFilter]);

    const fetchAllLeads = async () => {
        try {
            setLoading(true);
            let url = `https://zilloway-server-with-ver.vercel.app/api/get-all-leads/get-leads?page=${currentPage}&limit=${itemsPerPage}`;

            if (dateFilter.type !== 'all') {
                url += `&filterType=${dateFilter.type}`;
                if (dateFilter.date) {
                    url += `&filterDate=${dateFilter.date}`;
                }
            }

            console.log('Fetching URL:', url);

            const response = await axios.get(url);
            console.log('API Response:', response.data);

            if (response.data.success) {
                setLeadsData(response.data.data);
            }
        } catch (err) {
            setError(err.message);
            console.error('Error fetching leads:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleFilterChange = (newFilter) => {
        setDateFilter(newFilter);
        setCurrentPage(1);
        setExpandedLead(null);
    };

    const handlePageChange = (newPage) => {
        setCurrentPage(newPage);
        setExpandedLead(null);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // Tab configuration
    const tabs = [
        {
            id: 'adminSent',
            name: 'Admin Sent',
            fullName: 'Admin Sent Leads',
            collection: 'leads',
            color: 'blue'
        },
        {
            id: 'rentChat',
            name: 'Rent Chat',
            fullName: 'Rent Chat Leads',
            collection: 'rentChatLeads',
            color: 'purple'
        },
        {
            id: 'rentPost',
            name: 'Rent Post',
            fullName: 'Rent Post Leads',
            collection: 'rentPostLeads',
            color: 'indigo'
        },
        {
            id: 'sellPost',
            name: 'Sell Post',
            fullName: 'Sell Post Leads',
            collection: 'sellPostLeads',
            color: 'green'
        },
        {
            id: 'inbox',
            name: 'Inbox',
            fullName: 'Send to Inbox',
            collection: 'sendToInboxLeads',
            color: 'orange'
        },
    ];

    const calculateTotalLeads = () => {
        if (!leadsData) return 0;
        return (
            (leadsData.leads?.totalCount || 0) +
            (leadsData.rentChatLeads?.totalCount || 0) +
            (leadsData.rentPostLeads?.totalCount || 0) +
            (leadsData.sellPostLeads?.totalCount || 0) +
            (leadsData.sendToInboxLeads?.totalCount || 0)
        );
    };

    // Get current tab data for PDF
    const getCurrentTabData = () => {
        if (!leadsData) return [];

        switch (activeTab) {
            case 'adminSent':
                return leadsData.leads?.items || [];
            case 'rentChat':
                return leadsData.rentChatLeads?.items || [];
            case 'rentPost':
                return leadsData.rentPostLeads?.items || [];
            case 'sellPost':
                return leadsData.sellPostLeads?.items || [];
            case 'inbox':
                return leadsData.sendToInboxLeads?.items || [];
            default:
                return [];
        }
    };

    const getCurrentTabName = () => {
        const tab = tabs.find(t => t.id === activeTab);
        return tab?.fullName || 'Leads';
    };

    // Pagination Component
    const Pagination = ({ paginationInfo }) => {
        if (!paginationInfo || paginationInfo.totalPages <= 1) return null;

        const pages = [];
        const maxVisiblePages = window.innerWidth < 640 ? 3 : 5;
        let startPage = Math.max(1, paginationInfo.currentPage - Math.floor(maxVisiblePages / 2));
        let endPage = Math.min(paginationInfo.totalPages, startPage + maxVisiblePages - 1);

        if (endPage - startPage + 1 < maxVisiblePages) {
            startPage = Math.max(1, endPage - maxVisiblePages + 1);
        }

        for (let i = startPage; i <= endPage; i++) {
            pages.push(i);
        }

        return (
            <div className="flex flex-col sm:flex-row items-center justify-between px-4 sm:px-6 py-3 bg-white border-t border-gray-200 gap-3">
                <div className="text-xs sm:text-sm text-gray-700 order-2 sm:order-1">
                    Showing <span className="font-medium">{((paginationInfo.currentPage - 1) * itemsPerPage) + 1}</span>
                    - <span className="font-medium">{Math.min(paginationInfo.currentPage * itemsPerPage, paginationInfo.totalItems)}</span>
                    of <span className="font-medium">{paginationInfo.totalItems}</span>
                </div>
                <div className="flex space-x-1 sm:space-x-2 order-1 sm:order-2">
                    <button
                        onClick={() => handlePageChange(paginationInfo.currentPage - 1)}
                        disabled={paginationInfo.currentPage === 1}
                        className={`px-2 sm:px-3 py-1 rounded-md text-xs sm:text-sm font-medium ${paginationInfo.currentPage === 1
                            ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                            : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-300'
                            }`}
                    >
                        Previous
                    </button>

                    <div className="hidden sm:flex space-x-1">
                        {startPage > 1 && (
                            <>
                                <button
                                    onClick={() => handlePageChange(1)}
                                    className="px-3 py-1 rounded-md text-sm font-medium bg-white text-gray-700 hover:bg-gray-50 border border-gray-300"
                                >
                                    1
                                </button>
                                {startPage > 2 && <span className="px-2 py-1">...</span>}
                            </>
                        )}

                        {pages.map(page => (
                            <button
                                key={page}
                                onClick={() => handlePageChange(page)}
                                className={`px-3 py-1 rounded-md text-sm font-medium ${paginationInfo.currentPage === page
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-300'
                                    }`}
                            >
                                {page}
                            </button>
                        ))}

                        {endPage < paginationInfo.totalPages && (
                            <>
                                {endPage < paginationInfo.totalPages - 1 && <span className="px-2 py-1">...</span>}
                                <button
                                    onClick={() => handlePageChange(paginationInfo.totalPages)}
                                    className="px-3 py-1 rounded-md text-sm font-medium bg-white text-gray-700 hover:bg-gray-50 border border-gray-300"
                                >
                                    {paginationInfo.totalPages}
                                </button>
                            </>
                        )}
                    </div>

                    <button
                        onClick={() => handlePageChange(paginationInfo.currentPage + 1)}
                        disabled={paginationInfo.currentPage === paginationInfo.totalPages}
                        className={`px-2 sm:px-3 py-1 rounded-md text-xs sm:text-sm font-medium ${paginationInfo.currentPage === paginationInfo.totalPages
                            ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                            : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-300'
                            }`}
                    >
                        Next
                    </button>
                </div>
            </div>
        );
    };

    const renderLeadsTable = () => {
        if (!leadsData) return null;

        let currentData = [];
        let currentPagination = null;
        let columns = [];

        // Get current tab's data based on active tab
        switch (activeTab) {
            case 'adminSent':
                currentData = leadsData.leads?.items || [];
                currentPagination = leadsData.leads?.pagination;
                columns = [
                    {
                        key: 'postTitle',
                        label: 'Title',
                        render: (item) => (
                            <div className="max-w-[150px] sm:max-w-xs truncate" title={item.postTitle}>
                                {item.postTitle || 'N/A'}
                            </div>
                        )
                    },
                    {
                        key: 'senderInfo',
                        label: 'Sender',
                        render: (item) => (
                            <div className="hidden sm:block">
                                <div className="font-medium text-xs sm:text-sm truncate">{item.senderInfo?.name || item.senderName || 'N/A'}</div>
                                <div className="text-xs text-gray-500 truncate">{item.senderInfo?.email || item.senderEmail || 'N/A'}</div>
                            </div>
                        )
                    },
                    {
                        key: 'status',
                        label: 'Status',
                        render: (item) => (
                            <span className={`px-2 py-1 text-xs rounded-full ${item.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                                }`}>
                                {item.status || 'N/A'}
                            </span>
                        )
                    },
                    {
                        key: 'createdAt',
                        label: 'Date',
                        render: (item) => (
                            <span className="text-xs sm:text-sm">{formatDate(item.createdAt)}</span>
                        )
                    }
                ];
                break;

            case 'rentChat':
                currentData = leadsData.rentChatLeads?.items || [];
                currentPagination = leadsData.rentChatLeads?.pagination;
                columns = [
                    {
                        key: 'postTitle',
                        label: 'Title',
                        render: (item) => (
                            <div className="max-w-[150px] sm:max-w-xs truncate" title={item.postTitle}>
                                {item.postTitle || 'N/A'}
                            </div>
                        )
                    },
                    {
                        key: 'chatType',
                        label: 'Chat Type',
                        render: (item) => (
                            <span className="text-xs sm:text-sm">{item.chatType || 'Rent'}</span>
                        )
                    },
                    {
                        key: 'visitorName',
                        label: 'Visitor',
                        render: (item) => (
                            <span className="text-xs sm:text-sm">{item.visitorName || 'N/A'}</span>
                        )
                    },
                    {
                        key: 'createdAt',
                        label: 'Date',
                        render: (item) => (
                            <span className="text-xs sm:text-sm">{formatDate(item.createdAt)}</span>
                        )
                    }
                ];
                break;

            case 'rentPost':
                currentData = leadsData.rentPostLeads?.items || [];
                currentPagination = leadsData.rentPostLeads?.pagination;
                columns = [
                    {
                        key: 'postTitle',
                        label: 'Title',
                        render: (item) => (
                            <div className="max-w-[150px] sm:max-w-xs truncate" title={item.postTitle}>
                                {item.postTitle || 'N/A'}
                            </div>
                        )
                    },
                    {
                        key: 'scheduleType',
                        label: 'Schedule',
                        render: (item) => (
                            <span className="text-xs sm:text-sm">{item.scheduleType || 'N/A'}</span>
                        )
                    },
                    {
                        key: 'visitorName',
                        label: 'Visitor',
                        render: (item) => (
                            <span className="text-xs sm:text-sm">{item.visitorName || 'N/A'}</span>
                        )
                    },
                    {
                        key: 'createdAt',
                        label: 'Date',
                        render: (item) => (
                            <span className="text-xs sm:text-sm">{formatDate(item.createdAt)}</span>
                        )
                    }
                ];
                break;

            case 'sellPost':
                currentData = leadsData.sellPostLeads?.items || [];
                currentPagination = leadsData.sellPostLeads?.pagination;
                columns = [
                    {
                        key: 'postTitle',
                        label: 'Title',
                        render: (item) => (
                            <div className="max-w-[150px] sm:max-w-xs truncate" title={item.postTitle}>
                                {item.postTitle || 'N/A'}
                            </div>
                        )
                    },
                    {
                        key: 'postPrice',
                        label: 'Price',
                        render: (item) => (
                            <span className="text-xs sm:text-sm font-semibold text-green-600">
                                ${item.postPrice || '0'}
                            </span>
                        )
                    },
                    {
                        key: 'senderName',
                        label: 'Sender',
                        render: (item) => (
                            <span className="text-xs sm:text-sm">{item.senderName || 'N/A'}</span>
                        )
                    },
                    {
                        key: 'createdAt',
                        label: 'Date',
                        render: (item) => (
                            <span className="text-xs sm:text-sm">{formatDate(item.createdAt)}</span>
                        )
                    }
                ];
                break;

            case 'inbox':
                currentData = leadsData.sendToInboxLeads?.items || [];
                currentPagination = leadsData.sendToInboxLeads?.pagination;
                columns = [
                    {
                        key: 'postTitle',
                        label: 'Title',
                        render: (item) => (
                            <div className="max-w-[150px] sm:max-w-xs truncate" title={item.postTitle}>
                                {item.postTitle || 'N/A'}
                            </div>
                        )
                    },
                    {
                        key: 'deviceType',
                        label: 'Device',
                        render: (item) => (
                            <span className="text-xs sm:text-sm">{item.deviceType || 'N/A'}</span>
                        )
                    },
                    {
                        key: 'visitorName',
                        label: 'Visitor',
                        render: (item) => (
                            <span className="text-xs sm:text-sm">{item.visitorName || 'N/A'}</span>
                        )
                    },
                    {
                        key: 'createdAt',
                        label: 'Date',
                        render: (item) => (
                            <span className="text-xs sm:text-sm">{formatDate(item.createdAt)}</span>
                        )
                    }
                ];
                break;

            default:
                currentData = [];
        }

        return (
            <>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                {columns.map((col) => (
                                    <th
                                        key={col.key}
                                        className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                    >
                                        {col.label}
                                    </th>
                                ))}
                                <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {currentData.map((item, index) => (
                                <React.Fragment key={`${activeTab}-${item._id || index}`}>
                                    <tr
                                        className="hover:bg-gray-50 cursor-pointer transition-colors"
                                        onClick={() => setExpandedLead(expandedLead === `${activeTab}-${index}` ? null : `${activeTab}-${index}`)}
                                    >
                                        {columns.map((col) => (
                                            <td key={col.key} className="px-3 sm:px-6 py-4 whitespace-nowrap text-xs sm:text-sm text-gray-900">
                                                {col.render ? col.render(item) : item[col.key]}
                                            </td>
                                        ))}
                                        <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-xs sm:text-sm text-gray-500">
                                            <button
                                                className="text-blue-600 hover:text-blue-900 font-medium"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setExpandedLead(expandedLead === `${activeTab}-${index}` ? null : `${activeTab}-${index}`);
                                                }}
                                            >
                                                {expandedLead === `${activeTab}-${index}` ? 'Hide' : 'View'}
                                            </button>
                                        </td>
                                    </tr>
                                    {expandedLead === `${activeTab}-${index}` && (
                                        <tr>
                                            <td colSpan={columns.length + 1} className="px-3 sm:px-6 py-4 bg-gray-50">
                                                <LeadDetails
                                                    lead={item}
                                                    onClose={() => setExpandedLead(null)}
                                                />
                                            </td>
                                        </tr>
                                    )}
                                </React.Fragment>
                            ))}
                        </tbody>
                    </table>
                    {currentData.length === 0 && (
                        <div className="text-center py-8 sm:py-12 px-4">
                            <svg className="mx-auto h-10 w-10 sm:h-12 sm:w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                            </svg>
                            <h3 className="mt-2 text-sm font-medium text-gray-900">No leads found</h3>
                            <p className="mt-1 text-xs sm:text-sm text-gray-500">
                                No leads available in this category for the selected date range.
                            </p>
                        </div>
                    )}
                </div>
                {currentPagination && <Pagination paginationInfo={currentPagination} />}
            </>
        );
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center min-h-[50vh]">
                <div className="animate-spin rounded-full h-8 w-8 sm:h-12 sm:w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="container mx-auto px-4 py-8">
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative" role="alert">
                    <strong className="font-bold">Error! </strong>
                    <span className="block sm:inline">{error}</span>
                </div>
            </div>
        );
    }

    const totalLeads = calculateTotalLeads();
    const activeTabInfo = tabs.find(tab => tab.id === activeTab);

    return (
        <div className="container mx-auto px-3 sm:px-4 py-4 sm:py-8 max-w-7xl">
            {/* Header */}
            <div className="mb-4 sm:mb-8">
                <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900">Leads Management</h1>
                <div className="flex flex-wrap items-center gap-2 mt-2">
                    <p className="text-xs sm:text-sm text-gray-600">
                        Total Leads:
                    </p>
                    <span className="bg-blue-100 text-blue-800 text-base sm:text-xl font-bold px-2 sm:px-3 py-0.5 sm:py-1 rounded-full">
                        {totalLeads}
                    </span>
                </div>

                {/* Date Filter */}
                <DateFilter
                    onFilterChange={handleFilterChange}
                    currentFilter={dateFilter}
                />

                {/* PDF Download Buttons - Desktop */}
                <div className="hidden sm:flex justify-end gap-2 mb-4">
                    <SummaryPDFButton
                        data={getCurrentTabData()}
                        tabName={getCurrentTabName()}
                        dateFilter={dateFilter}
                    />
                    <DetailedPDFButton
                        data={getCurrentTabData()}
                        tabName={getCurrentTabName()}
                        dateFilter={dateFilter}
                    />
                </div>

                {/* Mobile Tabs Dropdown */}
                <div className="sm:hidden mb-4">
                    <div className="flex gap-2 mb-2">
                        <button
                            onClick={() => setShowMobileTabs(!showMobileTabs)}
                            className="flex-1 px-4 py-3 bg-white border border-gray-200 rounded-lg flex items-center justify-between"
                        >
                            <span className="text-sm font-medium text-gray-700">{activeTabInfo?.fullName}</span>
                            <svg
                                className={`w-5 h-5 text-gray-500 transform transition-transform ${showMobileTabs ? 'rotate-180' : ''
                                    }`}
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                            </svg>
                        </button>

                        <SummaryPDFButton
                            data={getCurrentTabData()}
                            tabName={getCurrentTabName()}
                            dateFilter={dateFilter}
                        />
                        <DetailedPDFButton
                            data={getCurrentTabData()}
                            tabName={getCurrentTabName()}
                            dateFilter={dateFilter}
                        />
                    </div>

                    {showMobileTabs && (
                        <div className="absolute z-10 mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg">
                            {tabs.map((tab) => (
                                <button
                                    key={tab.id}
                                    onClick={() => {
                                        setActiveTab(tab.id);
                                        setCurrentPage(1);
                                        setExpandedLead(null);
                                        setShowMobileTabs(false);
                                    }}
                                    className={`w-full text-left px-4 py-3 text-sm ${activeTab === tab.id
                                        ? 'bg-blue-50 text-blue-700 font-medium'
                                        : 'text-gray-700 hover:bg-gray-50'
                                        } ${tab.id !== tabs[tabs.length - 1].id ? 'border-b border-gray-100' : ''}`}
                                >
                                    <span className="flex items-center justify-between">
                                        {tab.fullName}
                                        <span className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full text-xs">
                                            {tab.id === 'adminSent' ? leadsData?.leads?.totalCount || 0 :
                                                tab.id === 'rentChat' ? leadsData?.rentChatLeads?.totalCount || 0 :
                                                    tab.id === 'rentPost' ? leadsData?.rentPostLeads?.totalCount || 0 :
                                                        tab.id === 'sellPost' ? leadsData?.sellPostLeads?.totalCount || 0 :
                                                            leadsData?.sendToInboxLeads?.totalCount || 0}
                                        </span>
                                    </span>
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* Desktop Tabs */}
                <div className="hidden sm:block border-b border-gray-200 mb-6">
                    <nav className="-mb-px flex space-x-8 overflow-x-auto">
                        {tabs.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => {
                                    setActiveTab(tab.id);
                                    setCurrentPage(1);
                                    setExpandedLead(null);
                                }}
                                className={`
                                    whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm
                                    ${activeTab === tab.id
                                        ? `border-${tab.color}-500 text-${tab.color}-600`
                                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                    }
                                `}
                            >
                                {tab.fullName} ({tab.id === 'adminSent' ? leadsData?.leads?.totalCount || 0 :
                                    tab.id === 'rentChat' ? leadsData?.rentChatLeads?.totalCount || 0 :
                                        tab.id === 'rentPost' ? leadsData?.rentPostLeads?.totalCount || 0 :
                                            tab.id === 'sellPost' ? leadsData?.sellPostLeads?.totalCount || 0 :
                                                leadsData?.sendToInboxLeads?.totalCount || 0})
                            </button>
                        ))}
                    </nav>
                </div>

                {/* Collection-wise Count Summary - Desktop Only */}
                <div className="hidden sm:grid grid-cols-5 gap-2 mt-4 text-xs bg-gray-50 p-3 rounded-lg">
                    <div className="text-center">
                        <span className="font-medium block">Admin Sent</span>
                        <span className="text-lg font-bold text-blue-600">{leadsData?.leads?.totalCount || 0}</span>
                    </div>
                    <div className="text-center">
                        <span className="font-medium block">Rent Chat</span>
                        <span className="text-lg font-bold text-purple-600">{leadsData?.rentChatLeads?.totalCount || 0}</span>
                    </div>
                    <div className="text-center">
                        <span className="font-medium block">Rent Post</span>
                        <span className="text-lg font-bold text-indigo-600">{leadsData?.rentPostLeads?.totalCount || 0}</span>
                    </div>
                    <div className="text-center">
                        <span className="font-medium block">Sell Post</span>
                        <span className="text-lg font-bold text-green-600">{leadsData?.sellPostLeads?.totalCount || 0}</span>
                    </div>
                    <div className="text-center">
                        <span className="font-medium block">Inbox</span>
                        <span className="text-lg font-bold text-orange-600">{leadsData?.sendToInboxLeads?.totalCount || 0}</span>
                    </div>
                </div>
            </div>

            {/* Leads Table */}
            <div className="bg-white shadow rounded-lg overflow-hidden">
                <div className="px-4 sm:px-6 py-3 sm:py-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
                    <h2 className="text-sm sm:text-base lg:text-lg font-semibold text-gray-800">
                        {activeTabInfo?.fullName} - Page {currentPage} of {
                            activeTab === 'adminSent' ? Math.ceil((leadsData?.leads?.totalCount || 0) / itemsPerPage) :
                                activeTab === 'rentChat' ? Math.ceil((leadsData?.rentChatLeads?.totalCount || 0) / itemsPerPage) :
                                    activeTab === 'rentPost' ? Math.ceil((leadsData?.rentPostLeads?.totalCount || 0) / itemsPerPage) :
                                        activeTab === 'sellPost' ? Math.ceil((leadsData?.sellPostLeads?.totalCount || 0) / itemsPerPage) :
                                            Math.ceil((leadsData?.sendToInboxLeads?.totalCount || 0) / itemsPerPage)
                        }
                    </h2>

                    {/* Desktop PDF Buttons inside table header */}
                    <div className="hidden sm:flex gap-2">
                        <SummaryPDFButton
                            data={getCurrentTabData()}
                            tabName={getCurrentTabName()}
                            dateFilter={dateFilter}
                        />
                        <DetailedPDFButton
                            data={getCurrentTabData()}
                            tabName={getCurrentTabName()}
                            dateFilter={dateFilter}
                        />
                    </div>
                </div>
                {renderLeadsTable()}
            </div>
        </div>
    );
};

export default AllLeads;