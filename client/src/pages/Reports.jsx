import React, { useState, useEffect } from 'react';
import { FileText, TrendingUp, ShoppingCart, Package } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Reports = () => {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState('stock');
    const [reportData, setReportData] = useState([]);
    const [loading, setLoading] = useState(false);

    // Date Ranger State
    const [dateRange, setDateRange] = useState({
        startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
        endDate: new Date().toISOString().split('T')[0]
    });

    const fetchReport = async (type) => {
        setLoading(true);
        try {
            // Construct Query Params
            const params = new URLSearchParams();
            if (type !== 'stock') {
                params.append('startDate', dateRange.startDate);
                params.append('endDate', dateRange.endDate);
            }

            const response = await fetch(`/api/reports/${type}?${params.toString()}`, {
                headers: { 'Authorization': `Bearer ${user.token}` }
            });
            const data = await response.json();
            if (response.ok) {
                setReportData(data);
            } else {
                setReportData([]);
            }
        } catch (error) {
            console.error('Error fetching report:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReport(activeTab);
    }, [activeTab, user.token]); // Dependency on activeTab ensures refetch when tab changes

    const handleFilter = () => {
        fetchReport(activeTab);
    };

    const handleReset = () => {
        setDateRange({
            startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
            endDate: new Date().toISOString().split('T')[0]
        });
        // We can trigger fetch immediately or wait for user to click filter. 
        // Let's trigger it for better UX, but we need to ensure state update propagates.
        // Actually, let's just reset state and let user click filter or add a useEffect dependency? 
        // Simplest: just define the values and pass them explicitly to a fetch call, or just update state and let user click filter.
        // Let's update state and auto-fetch via effect if we added dateRange as dependency? No, manual filter is better control.
        // We'll just reset UI state for now.
    };

    const handleExport = () => {
        if (reportData.length === 0) return;

        const headers = activeTab === 'stock' 
            ? ['Product Name', 'SKU', 'Quantity', 'Unit Price', 'Total Value']
            : activeTab === 'sales'
                ? ['Date', 'Customer', 'Product', 'Quantity', 'Total Amount']
                : ['Date', 'Supplier', 'Product', 'Quantity', 'Total Cost'];

        const csvContent = [
            headers.join(','),
            ...reportData.map(item => {
                const row = activeTab === 'stock'
                    ? [
                        `"${item.name}"`, 
                        item.sku, 
                        item.quantity, 
                        item.price, 
                        item.totalValue
                      ]
                    : activeTab === 'sales'
                        ? [
                            new Date(item.createdAt).toLocaleDateString(),
                            `"${item.customer?.name || 'Unknown'}"`,
                            `"${item.product?.name || 'Unknown'}"`,
                            item.quantity,
                            item.totalAmount
                          ]
                        : [
                            new Date(item.createdAt).toLocaleDateString(),
                            `"${item.supplier?.name || 'Unknown'}"`,
                            `"${item.product?.name || 'Unknown'}"`,
                            item.quantity,
                            item.totalAmount
                          ];
                return row.join(',');
            })
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `${activeTab}_report_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handlePrint = () => {
        window.print();
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
    };

    const [companyInfo, setCompanyInfo] = useState(null);

    useEffect(() => {
        const fetchCompany = async () => {
            try {
                const response = await fetch('/api/company', {
                    headers: { 'Authorization': `Bearer ${user.token}` }
                });
                if (response.ok) {
                    const data = await response.json();
                    setCompanyInfo(data);
                }
            } catch (error) {
                console.error('Error fetching company info:', error);
            }
        };
        fetchCompany();
    }, [user.token]);

    return (
        <div className="space-y-6 print:space-y-4 print:p-8">
            {/* Header - Hide on Print */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 print:hidden">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Business Reports</h1>
                    <p className="text-gray-500">View detailed records of your inventory and transactions.</p>
                </div>
                <div className="flex gap-2">
                    <button 
                        onClick={handlePrint}
                        className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors flex items-center gap-2"
                    >
                        <FileText size={18} />
                        Print
                    </button>
                    <button 
                        onClick={handleExport}
                        disabled={reportData.length === 0}
                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <FileText size={18} />
                        Export CSV
                    </button>
                </div>
            </div>

            {/* Print Header - Company Info & Report Title */}
            <div className="hidden print:block mb-8 border-b pb-6">
                <div className="flex justify-between items-start">
                    <div className="flex items-start gap-4">
                        {companyInfo?.logo && (
                            <img 
                                src={companyInfo.logo} 
                                alt="Company Logo" 
                                className="w-16 h-16 object-contain"
                            />
                        )}
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900 mb-2">{companyInfo?.name || 'Your Company'}</h1>
                            <div className="text-sm text-gray-600 space-y-1">
                                {companyInfo?.address && <p>{companyInfo.address}</p>}
                                {companyInfo?.city && <p>{companyInfo.city}, {companyInfo.country}</p>}
                                {companyInfo?.phone && <p>Phone: {companyInfo.phone}</p>}
                                {companyInfo?.email && <p>Email: {companyInfo.email}</p>}
                            </div>
                        </div>
                    </div>
                    <div className="text-right">
                        <h2 className="text-2xl font-bold text-blue-600 uppercase tracking-wide">
                            {activeTab === 'stock' ? 'Inventory Report' : activeTab === 'sales' ? 'Sales Report' : 'Purchase Report'}
                        </h2>
                        <p className="text-sm text-gray-500 mt-1">Generated: {new Date().toLocaleDateString()}</p>
                        {activeTab !== 'stock' && (
                            <p className="text-sm text-gray-500">
                                Range: {new Date(dateRange.startDate).toLocaleDateString()} - {new Date(dateRange.endDate).toLocaleDateString()}
                            </p>
                        )}
                    </div>
                </div>
            </div>

            {/* Tabs - Hide on Print */}
            <div className="flex space-x-4 border-b border-gray-200 print:hidden overflow-x-auto">
                <button 
                    onClick={() => setActiveTab('stock')}
                    className={`pb-3 px-4 flex items-center gap-2 font-medium transition-colors border-b-2 ${activeTab === 'stock' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                >
                    <Package size={18} />
                    Stock Inventory
                </button>
                <button 
                    onClick={() => setActiveTab('sales')}
                    className={`pb-3 px-4 flex items-center gap-2 font-medium transition-colors border-b-2 ${activeTab === 'sales' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                >
                    <TrendingUp size={18} />
                    Sales History
                </button>
                <button 
                    onClick={() => setActiveTab('purchases')}
                    className={`pb-3 px-4 flex items-center gap-2 font-medium transition-colors border-b-2 ${activeTab === 'purchases' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                >
                    <ShoppingCart size={18} />
                    Purchase History
                </button>
            </div>

            {/* Filters - Only show for Sales/Purchases */}
            {activeTab !== 'stock' && (
                <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex flex-col md:flex-row items-end gap-4 print:hidden">
                    <div>
                        <label className="block text-xs font-medium text-gray-500 mb-1">Start Date</label>
                        <input 
                            type="date" 
                            value={dateRange.startDate}
                            onChange={(e) => setDateRange({...dateRange, startDate: e.target.value})}
                            className="px-3 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-gray-500 mb-1">End Date</label>
                        <input 
                            type="date" 
                            value={dateRange.endDate}
                            onChange={(e) => setDateRange({...dateRange, endDate: e.target.value})}
                            className="px-3 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                        />
                    </div>
                    <div className="flex gap-2">
                        <button 
                            onClick={handleFilter}
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium h-[38px] flex items-center"
                        >
                            Apply Filter
                        </button>
                        <button 
                            onClick={handleReset}
                            className="px-4 py-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors text-sm font-medium h-[38px] flex items-center"
                        >
                            Reset
                        </button>
                    </div>
                </div>
            )}

            {/* Content Area */}
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden print:shadow-none print:border-none">
                <div className="overflow-x-auto">
                    {loading ? (
                        <div className="p-8 text-center text-gray-500">Loading report data...</div>
                    ) : (
                        <table className="w-full text-left">
                            <thead className="bg-gray-50 border-b border-gray-100">
                                {activeTab === 'stock' && (
                                    <tr>
                                        <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Product Name</th>
                                        <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">SKU</th>
                                        <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Quantity</th>
                                        <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Unit Price</th>
                                        <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Total Value</th>
                                    </tr>
                                )}
                                {activeTab === 'sales' && (
                                    <tr>
                                        <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Date</th>
                                        <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Customer</th>
                                        <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Product</th>
                                        <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Quantity</th>
                                        <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Total Amount</th>
                                    </tr>
                                )}
                                {activeTab === 'purchases' && (
                                    <tr>
                                        <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Date</th>
                                        <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Supplier</th>
                                        <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Product</th>
                                        <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Quantity</th>
                                        <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Total Cost</th>
                                    </tr>
                                )}
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {reportData.length > 0 ? (
                                    reportData.map((item) => (
                                        <tr key={item._id} className="hover:bg-gray-50 transition-colors">
                                            {activeTab === 'stock' && (
                                                <>
                                                    <td className="px-6 py-4 font-medium text-gray-800">{item.name}</td>
                                                    <td className="px-6 py-4 text-gray-600">{item.sku}</td>
                                                    <td className="px-6 py-4">
                                                        <span className={`px-2 py-1 rounded text-xs font-bold ${item.quantity <= 5 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                                                            {item.quantity}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 text-gray-600">{formatCurrency(item.price)}</td>
                                                    <td className="px-6 py-4 font-bold text-gray-800">{formatCurrency(item.totalValue)}</td>
                                                </>
                                            )}
                                            {activeTab === 'sales' && (
                                                <>
                                                    <td className="px-6 py-4 text-gray-600">{new Date(item.createdAt).toLocaleDateString()}</td>
                                                    <td className="px-6 py-4 font-medium text-gray-800">{item.customer?.name || 'Unknown'}</td>
                                                    <td className="px-6 py-4 text-gray-600">{item.product?.name}</td>
                                                    <td className="px-6 py-4 text-gray-600">{item.quantity}</td>
                                                    <td className="px-6 py-4 font-bold text-green-600">+{formatCurrency(item.totalAmount)}</td>
                                                </>
                                            )}
                                            {activeTab === 'purchases' && (
                                                <>
                                                    <td className="px-6 py-4 text-gray-600">{new Date(item.createdAt).toLocaleDateString()}</td>
                                                    <td className="px-6 py-4 font-medium text-gray-800">{item.supplier?.name || 'Unknown'}</td>
                                                    <td className="px-6 py-4 text-gray-600">{item.product?.name}</td>
                                                    <td className="px-6 py-4 text-gray-600">{item.quantity}</td>
                                                    <td className="px-6 py-4 font-bold text-red-600">-{formatCurrency(item.totalAmount)}</td>
                                                </>
                                            )}
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="5" className="px-6 py-8 text-center text-gray-500">
                                            No records found for this report.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
            
            {/* Quick Summary Footer */}
            {!loading && reportData.length > 0 && (
                 <div className="bg-blue-50 border border-blue-100 p-4 rounded-xl flex flex-col sm:flex-row justify-between items-center text-blue-800 gap-2">
                    <span className="font-medium">Total Records: {reportData.length}</span>
                    <span className="font-bold text-lg">
                        Total Value: {formatCurrency(
                            reportData.reduce((sum, item) => sum + (activeTab === 'stock' ? item.totalValue : item.totalAmount), 0)
                        )}
                    </span>
                 </div>
            )}

            {/* Print Footer - Disclaimer & Thank You */}
            <div className="hidden print:block mt-6 pt-4 border-t border-gray-300">
                <div className="text-xs text-gray-600 space-y-2">
                    <p className="font-semibold">Terms & Conditions:</p>
                    <p>This report is generated for internal use only and contains confidential information. The data presented is accurate as of the date of generation. Any discrepancies should be reported immediately to the management.</p>
                    <p className="mt-4 text-center font-medium text-gray-700">
                        Thank you for your business!
                    </p>
                    <p className="text-center text-gray-500">
                        This is a computer-generated document and does not require a signature.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Reports;
