import React, { useState, useEffect, useRef } from 'react';
import { Plus, Search, ArrowUpRight, ArrowDownLeft, FileText } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import TransactionModal from '../components/TransactionModal';
import InvoiceTemplate from '../components/InvoiceTemplate';
import Loading from '../components/Loading';
import Pagination from '../components/Pagination';

const TransactionList = () => {
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterType, setFilterType] = useState('all');
    const [sortBy, setSortBy] = useState('date-new');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);
    const { user } = useAuth();
    
    // Invoice State
    const [printingTransaction, setPrintingTransaction] = useState(null);
    const [companyInfo, setCompanyInfo] = useState(null);
    const invoiceRef = useRef();

    const fetchTransactions = async () => {
        try {
            const response = await fetch('/api/transactions', {
                headers: { 'Authorization': `Bearer ${user.token}` }
            });
            const data = await response.json();
            if (response.ok) {
                setTransactions(data);
            }
        } catch (error) {
            console.error('Error fetching transactions:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchCompanyInfo = async () => {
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

    useEffect(() => {
        fetchTransactions();
        fetchCompanyInfo();
    }, [user.token]);

    const handleSuccess = () => {
        fetchTransactions(); 
    };
    
    const handlePrintInvoice = (transaction) => {
        setPrintingTransaction(transaction);
        // Small timeout to allow render, then print
        setTimeout(() => {
            window.print();
            // Optional: reset after print
            // setPrintingTransaction(null); 
        }, 300);
    };

    // Filter by Product Name, Supplier, or Customer
    // Filter by Product Name, Supplier, or Customer
    const filteredTransactions = transactions.filter(t => {
        const matchesSearch = t.product?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            t.supplier?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            t.customer?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            t.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
            t._id.toLowerCase().includes(searchTerm.toLowerCase()) ||
            t.quantity.toString().includes(searchTerm) ||
            t.totalAmount.toString().includes(searchTerm);
        
        const matchesType = filterType === 'all' || t.type === filterType;

        return matchesSearch && matchesType;
    }).sort((a, b) => {
        if (sortBy === 'date-new') return new Date(b.createdAt) - new Date(a.createdAt);
        if (sortBy === 'date-old') return new Date(a.createdAt) - new Date(b.createdAt);
        if (sortBy === 'amount-high') return b.totalAmount - a.totalAmount;
        if (sortBy === 'amount-low') return a.totalAmount - b.totalAmount;
        return 0;
    });

    // Pagination Logic
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentItems = filteredTransactions.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(filteredTransactions.length / itemsPerPage);

    const paginate = (pageNumber) => setCurrentPage(pageNumber);

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Transactions</h1>
                    <p className="text-gray-500">Track stock in (purchases) and stock out (sales)</p>
                </div>
                <button 
                    onClick={() => setIsModalOpen(true)}
                    className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                >
                    <Plus size={20} />
                    <span>New Transaction</span>
                </button>
            </div>

            {/* Search and Filters */}
            <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex flex-col md:flex-row items-center gap-4">
                <div className="relative flex-1 w-full md:w-auto">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                    <input 
                        type="text" 
                        placeholder="Search by ID, Product, Party..." 
                        className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        value={searchTerm}
                        onChange={(e) => {
                            setSearchTerm(e.target.value);
                            setCurrentPage(1);
                        }}
                    />
                </div>

                <div className="flex gap-2 w-full md:w-auto">
                    <select
                        value={filterType}
                        onChange={(e) => setFilterType(e.target.value)}
                        className="w-full md:w-auto px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                    >
                        <option value="all">All Types</option>
                        <option value="IN">Stock In (Purchase)</option>
                        <option value="OUT">Stock Out (Sale)</option>
                    </select>

                    <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        className="w-full md:w-auto px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                    >
                        <option value="date-new">Date (Newest)</option>
                        <option value="date-old">Date (Oldest)</option>
                        <option value="amount-high">Amount (Highest)</option>
                        <option value="amount-low">Amount (Lowest)</option>
                    </select>
                </div>

                <div className="ml-auto text-sm text-gray-500 hidden md:block">
                    (<span className="font-medium text-gray-900">{currentItems.length}</span>/<span className="font-medium text-gray-900">{filteredTransactions.length}</span>)
                </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 border-b border-gray-100">
                            <tr>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Invoice ID</th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Product</th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Quantity</th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Total Amount</th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Party</th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Date</th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {loading ? (
                                <tr>
                                    <td colSpan="7">
                                        <Loading />
                                    </td>
                                </tr>
                            ) : currentItems.length > 0 ? (
                                currentItems.map((t) => (
                                    <tr key={t._id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                                t.type === 'IN' 
                                                ? 'bg-green-100 text-green-700' 
                                                : 'bg-red-100 text-red-700'
                                            }`}>
                                                {t.type === 'IN' ? <ArrowDownLeft size={14} /> : <ArrowUpRight size={14} />}
                                                #{t._id.slice(-6).toUpperCase()}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 font-medium text-gray-800">
                                            {t.product?.name || 'Unknown Item'}
                                        </td>
                                        <td className="px-6 py-4 text-gray-600">
                                            {t.quantity}
                                        </td>
                                        <td className="px-6 py-4 font-medium text-gray-800">
                                            ${t.totalAmount?.toFixed(2)}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-500">
                                            {t.type === 'IN' 
                                                ? (t.supplier?.name || '-') 
                                                : (t.customer?.name || '-')
                                            }
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-400">
                                            {new Date(t.createdAt).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4">
                                            <button 
                                                onClick={() => handlePrintInvoice(t)}
                                                className="text-gray-500 hover:text-blue-600 transition-colors p-2 rounded-lg hover:bg-blue-50"
                                                title="Print Invoice"
                                            >
                                                <FileText size={18} />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="7" className="px-6 py-8 text-center text-gray-500">
                                        No transactions found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Pagination */}
            {!loading && (
                <Pagination 
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={paginate}
                    totalItems={filteredTransactions.length}
                    itemsPerPage={itemsPerPage}
                    onItemsPerPageChange={setItemsPerPage}
                    indexOfFirstItem={indexOfFirstItem}
                    indexOfLastItem={indexOfLastItem}
                />
            )}

            {isModalOpen && (
                <TransactionModal 
                    isOpen={isModalOpen} 
                    onClose={() => setIsModalOpen(false)} 
                    onSave={handleSuccess}
                />
            )}
            
            {/* Hidden Invoice Template for Printing */}
            <div id="invoice-print-container" className="hidden print:block fixed top-0 left-0 w-full h-full bg-white z-[9999]">
                 {printingTransaction && (
                    <InvoiceTemplate 
                        ref={invoiceRef} 
                        transaction={printingTransaction} 
                        user={user}
                        company={companyInfo || {
                            name: 'Company Name',
                            address: 'Address Line 1',
                            city: 'City',
                            country: 'Country',
                            phone: '000-000-0000',
                            email: 'email@example.com',
                            website: 'www.example.com'
                        }} 
                    />
                 )}
            </div>
        </div>
    );
};

export default TransactionList;
