import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';

const ControlLeadsChannel = () => {
    const [settings, setSettings] = useState({
        channelType: 'both',
        startTime: '',
        endTime: '',
        isActive: false
    });
    const [loading, setLoading] = useState(false);
    const [history, setHistory] = useState([]);
    const [showHistory, setShowHistory] = useState(false);

    useEffect(() => {
        fetchCurrentSettings();
        fetchHistory();
    }, []);

    const fetchCurrentSettings = async () => {
        try {
            const response = await axios.get('https://zilloway-server-with-ver.vercel.app/api/lead-channel-select/leads-channel/current');
            if (response.data.success && response.data.data) {
                setSettings({
                    channelType: response.data.data.channelType || 'both',
                    startTime: response.data.data.startTime || '',
                    endTime: response.data.data.endTime || '',
                    isActive: response.data.data.isActive || false
                });
            }
        } catch (error) {
            console.error('Error fetching settings:', error);
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'Failed to fetch settings'
            });
        }
    };

    const fetchHistory = async () => {
        try {
            const response = await axios.get('https://zilloway-server-with-ver.vercel.app/api/lead-channel-select/leads-channel/history');
            if (response.data.success) {
                setHistory(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching history:', error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            // Validate time range if active
            if (settings.isActive && settings.channelType !== 'both') {
                if (!settings.startTime || !settings.endTime) {
                    Swal.fire({
                        icon: 'error',
                        title: 'Time Required',
                        text: 'Please set start and end time for channel control'
                    });
                    setLoading(false);
                    return;
                }

                if (settings.startTime >= settings.endTime) {
                    Swal.fire({
                        icon: 'error',
                        title: 'Invalid Time Range',
                        text: 'End time must be after start time'
                    });
                    setLoading(false);
                    return;
                }
            }

            const response = await axios.post('https://zilloway-server-with-ver.vercel.app/api/lead-channel-select/leads-channel', settings);

            if (response.data.success) {
                Swal.fire({
                    icon: 'success',
                    title: 'Settings Saved',
                    text: 'Leads channel configuration updated successfully',
                    timer: 2000,
                    showConfirmButton: false
                });
                fetchHistory(); // Refresh history
                fetchCurrentSettings(); // Refresh current settings
            }
        } catch (error) {
            console.error('Error saving settings:', error);
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: error.response?.data?.message || 'Failed to save settings'
            });
        } finally {
            setLoading(false);
        }
    };

    const formatDateTime = (dateTimeStr) => {
        if (!dateTimeStr) return 'N/A';
        const date = new Date(dateTimeStr);
        return date.toLocaleString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-200">
                    {/* Header */}
                    <div className="bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-5">
                        <div className="flex items-center space-x-3">
                            <div className="bg-white/20 rounded-xl p-2">
                                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                                </svg>
                            </div>
                            <div>
                                <h2 className="text-2xl font-bold text-white">Control Leads Channel</h2>
                                <p className="text-blue-100 text-sm mt-1">
                                    Configure how leads are directed when clicking "Send to Inbox"
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="p-6 space-y-6">
                        {/* Channel Type Selection */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-3">
                                Default Channel Type
                            </label>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                {/* Both Channels */}
                                <label className={`flex items-center p-4 border-2 rounded-xl cursor-pointer transition-all ${settings.channelType === 'both'
                                    ? 'border-blue-500 bg-blue-50 shadow-md'
                                    : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                                    }`}>
                                    <input
                                        type="radio"
                                        name="channelType"
                                        value="both"
                                        checked={settings.channelType === 'both'}
                                        onChange={(e) => setSettings({ ...settings, channelType: e.target.value })}
                                        className="sr-only"
                                    />
                                    <div className="flex items-center space-x-3 w-full">
                                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${settings.channelType === 'both' ? 'border-blue-500' : 'border-gray-400'
                                            }`}>
                                            {settings.channelType === 'both' && (
                                                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                                            )}
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex items-center space-x-2">
                                                <span className="font-semibold text-gray-900">Both Channels</span>
                                                <span className="text-xs bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full">
                                                    Auto
                                                </span>
                                            </div>
                                            <p className="text-xs text-gray-500 mt-1">
                                                Auto-detect based on device (Mobile → SMS, Desktop → Email)
                                            </p>
                                        </div>
                                    </div>
                                </label>

                                {/* Email Only */}
                                <label className={`flex items-center p-4 border-2 rounded-xl cursor-pointer transition-all ${settings.channelType === 'email'
                                    ? 'border-green-500 bg-green-50 shadow-md'
                                    : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                                    }`}>
                                    <input
                                        type="radio"
                                        name="channelType"
                                        value="email"
                                        checked={settings.channelType === 'email'}
                                        onChange={(e) => setSettings({ ...settings, channelType: e.target.value })}
                                        className="sr-only"
                                    />
                                    <div className="flex items-center space-x-3 w-full">
                                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${settings.channelType === 'email' ? 'border-green-500' : 'border-gray-400'
                                            }`}>
                                            {settings.channelType === 'email' && (
                                                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                                            )}
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex items-center space-x-2">
                                                <span className="font-semibold text-gray-900">Email Only</span>
                                                <span className="text-xs bg-green-100 text-green-800 px-2 py-0.5 rounded-full">
                                                    Force
                                                </span>
                                            </div>
                                            <p className="text-xs text-gray-500 mt-1">
                                                Force email client for all users regardless of device
                                            </p>
                                        </div>
                                    </div>
                                </label>

                                {/* SMS Only */}
                                <label className={`flex items-center p-4 border-2 rounded-xl cursor-pointer transition-all ${settings.channelType === 'sms'
                                    ? 'border-purple-500 bg-purple-50 shadow-md'
                                    : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                                    }`}>
                                    <input
                                        type="radio"
                                        name="channelType"
                                        value="sms"
                                        checked={settings.channelType === 'sms'}
                                        onChange={(e) => setSettings({ ...settings, channelType: e.target.value })}
                                        className="sr-only"
                                    />
                                    <div className="flex items-center space-x-3 w-full">
                                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${settings.channelType === 'sms' ? 'border-purple-500' : 'border-gray-400'
                                            }`}>
                                            {settings.channelType === 'sms' && (
                                                <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                                            )}
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex items-center space-x-2">
                                                <span className="font-semibold text-gray-900">SMS Only</span>
                                                <span className="text-xs bg-purple-100 text-purple-800 px-2 py-0.5 rounded-full">
                                                    Force
                                                </span>
                                            </div>
                                            <p className="text-xs text-gray-500 mt-1">
                                                Force SMS for all users (falls back to email if no phone)
                                            </p>
                                        </div>
                                    </div>
                                </label>
                            </div>
                        </div>

                        {/* Time-Based Control */}
                        <div className="bg-gray-50 p-5 rounded-xl border border-gray-200">
                            <div className="flex items-center justify-between mb-4">
                                <div>
                                    <h3 className="font-semibold text-gray-900 flex items-center">
                                        <svg className="w-5 h-5 mr-2 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                        Time-Based Control
                                    </h3>
                                    <p className="text-sm text-gray-500 mt-1">
                                        Override channel selection based on time of day
                                    </p>
                                </div>
                                <label className="relative inline-flex items-center cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={settings.isActive}
                                        onChange={(e) => setSettings({ ...settings, isActive: e.target.checked })}
                                        className="sr-only peer"
                                    />
                                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                                    <span className="ml-3 text-sm font-medium text-gray-900">
                                        {settings.isActive ? 'Active' : 'Inactive'}
                                    </span>
                                </label>
                            </div>

                            {settings.isActive && (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Start Time
                                        </label>
                                        <div className="relative">
                                            <input
                                                type="time"
                                                value={settings.startTime}
                                                onChange={(e) => setSettings({ ...settings, startTime: e.target.value })}
                                                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            End Time
                                        </label>
                                        <div className="relative">
                                            <input
                                                type="time"
                                                value={settings.endTime}
                                                onChange={(e) => setSettings({ ...settings, endTime: e.target.value })}
                                                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            />
                                        </div>
                                    </div>
                                </div>
                            )}

                            {settings.isActive && settings.channelType !== 'both' && (
                                <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                                    <p className="text-sm text-blue-800 flex items-center">
                                        <svg className="w-4 h-4 mr-2 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                        During this time, all users will be forced to use <strong>{settings.channelType === 'email' ? 'Email' : 'SMS'}</strong> regardless of their device.
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* Submit Button */}
                        <div className="flex justify-end pt-4">
                            <button
                                type="submit"
                                disabled={loading}
                                className="px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center space-x-2 shadow-lg"
                            >
                                {loading ? (
                                    <>
                                        <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        <span>Saving...</span>
                                    </>
                                ) : (
                                    <>
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                        </svg>
                                        <span>Save Settings</span>
                                    </>
                                )}
                            </button>
                        </div>
                    </form>

                    {/* History Section */}
                    <div className="border-t border-gray-200">
                        <button
                            onClick={() => setShowHistory(!showHistory)}
                            className="w-full px-6 py-4 flex items-center justify-between text-gray-700 hover:bg-gray-50 transition-colors"
                        >
                            <span className="font-medium flex items-center">
                                <svg className="w-5 h-5 mr-2 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                Settings History
                            </span>
                            <svg className={`w-5 h-5 transform transition-transform ${showHistory ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                            </svg>
                        </button>

                        {showHistory && (
                            <div className="px-6 pb-6">
                                {history.length > 0 ? (
                                    <div className="overflow-x-auto">
                                        <table className="min-w-full divide-y divide-gray-200">
                                            <thead className="bg-gray-50">
                                                <tr>
                                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date & Time</th>
                                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Channel</th>
                                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Time Range</th>
                                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                                </tr>
                                            </thead>
                                            <tbody className="bg-white divide-y divide-gray-200">
                                                {history.map((item, index) => (
                                                    <tr key={item._id || index} className="hover:bg-gray-50">
                                                        <td className="px-4 py-3 text-sm text-gray-900">
                                                            {formatDateTime(item.createdAt)}
                                                        </td>
                                                        <td className="px-4 py-3">
                                                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${item.channelType === 'both' ? 'bg-blue-100 text-blue-800' :
                                                                item.channelType === 'email' ? 'bg-green-100 text-green-800' :
                                                                    'bg-purple-100 text-purple-800'
                                                                }`}>
                                                                {item.channelType === 'both' ? 'Both (Auto)' :
                                                                    item.channelType === 'email' ? 'Email Only' : 'SMS Only'}
                                                            </span>
                                                        </td>
                                                        <td className="px-4 py-3 text-sm text-gray-500">
                                                            {item.startTime && item.endTime ?
                                                                `${item.startTime} - ${item.endTime}` : '—'}
                                                        </td>
                                                        <td className="px-4 py-3">
                                                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${item.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                                                                }`}>
                                                                {item.isActive ? 'Active' : 'Inactive'}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                ) : (
                                    <div className="text-center py-8 text-gray-500">
                                        <svg className="w-12 h-12 mx-auto mb-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                        <p>No history available yet</p>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {/* Info Card */}
                <div className="mt-6 bg-blue-50 rounded-xl p-4 border border-blue-200">
                    <div className="flex items-start space-x-3">
                        <svg className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <div>
                            <h4 className="font-medium text-blue-900">How it works:</h4>
                            <ul className="mt-2 text-sm text-blue-800 space-y-1">
                                <li>• <strong>Both Channels:</strong> Automatically detects device and opens appropriate channel (SMS for mobile, Email for desktop)</li>
                                <li>• <strong>Email Only:</strong> Forces email client for all users regardless of device</li>
                                <li>• <strong>SMS Only:</strong> Forces SMS for all users (falls back to email if phone number is not available)</li>
                                <li>• <strong>Time-Based Control:</strong> When active, forces the selected channel during specified hours</li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ControlLeadsChannel;