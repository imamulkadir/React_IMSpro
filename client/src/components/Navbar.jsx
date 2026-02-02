import React, { useState, useEffect, useRef } from 'react';
import { Search, Bell, User, Menu } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import ProductModal from './ProductModal';

const Navbar = ({ onMenuClick }) => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [alerts, setAlerts] = useState([]);
    const [showNotifications, setShowNotifications] = useState(false);
    const [filterType, setFilterType] = useState('ALL'); // 'ALL', 'LOW_STOCK', 'OUT_OF_STOCK'
    const [hasUnread, setHasUnread] = useState(false);
    
    // Global Search State
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState(null);
    const [showSearch, setShowSearch] = useState(false);
    const [companyInfo, setCompanyInfo] = useState(null);

    // Modal State
    const [isProductModalOpen, setIsProductModalOpen] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState(null);
    
    const dropdownRef = useRef(null);
    const searchRef = useRef(null);

    const fetchAlerts = async () => {
        try {
            const response = await fetch('/api/stats/alerts', {
                headers: { 'Authorization': `Bearer ${user.token}` }
            });
            if (response.ok) {
                const data = await response.json();
                setAlerts(data);
                if (data.length > 0 && !showNotifications) {
                    setHasUnread(true);
                }
            }
        } catch (error) {
            console.error('Error fetching alerts:', error);
        }
    };

    // Initial fetch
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

        if (user) {
            fetchAlerts();
            fetchCompany();
        }
    }, [user]);

    // Global Search Effect
    useEffect(() => {
        const fetchSearch = async () => {
            if (!searchQuery.trim()) {
                setSearchResults(null);
                return;
            }
            try {
                const response = await fetch(`/api/search?q=${encodeURIComponent(searchQuery)}`, {
                    headers: { 'Authorization': `Bearer ${user.token}` }
                });
                if (response.ok) {
                    setSearchResults(await response.json());
                }
            } catch (error) {
                console.error('Search error:', error);
            }
        };

        const timeoutId = setTimeout(fetchSearch, 300);
        return () => clearTimeout(timeoutId);
    }, [searchQuery, user.token]);

    // Handle click outside for search
    useEffect(() => {
        const handleClickOutsideSearch = (event) => {
            if (searchRef.current && !searchRef.current.contains(event.target)) {
                setShowSearch(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutsideSearch);
        return () => document.removeEventListener('mousedown', handleClickOutsideSearch);
    }, []);

    // Handle click outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setShowNotifications(false);
            }
        };

        if (showNotifications) {
            document.addEventListener('mousedown', handleClickOutside);
        }
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [showNotifications]);

    // Refresh alerts when opening dropdown
    const toggleNotifications = () => {
        if (!showNotifications) {
            fetchAlerts(); // Refresh data when opening
        }
        setShowNotifications(!showNotifications);
    };

    const handleAlertClick = async (alertId) => {
        try {
            const response = await fetch(`/api/products/${alertId}`, {
                headers: { 'Authorization': `Bearer ${user.token}` }
            });
            if (response.ok) {
                const productData = await response.json();
                setSelectedProduct(productData);
                setIsProductModalOpen(true);
                setShowNotifications(false);
            }
        } catch (error) {
            console.error('Error fetching product for modal:', error);
            navigate('/products'); // Fallback
        }
    };

    const handleModalClose = () => {
        setIsProductModalOpen(false);
        setSelectedProduct(null);
        fetchAlerts(); // Refresh alerts after potential update
    };

    const handleMarkAllRead = () => {
        setHasUnread(false);
    };

    const filteredAlerts = alerts.filter(alert => {
        if (filterType === 'ALL') return true;
        return alert.type === filterType;
    });

    return (
        <>
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 md:px-6 sticky top-0 z-10 w-full gap-4">
            {/* Mobile Menu Button */}
            <button 
                onClick={onMenuClick}
                className="md:hidden p-2 text-gray-500 hover:bg-gray-100 rounded-lg transition-colors"
            >
                <Menu size={24} />
            </button>

            {/* Search Bar */}
            <div className="flex-1 max-w-sm hidden md:block">
                <div className="relative" ref={searchRef}>
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                    <input 
                        type="text" 
                        placeholder="Search products, suppliers..." 
                        className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all text-sm"
                        value={searchQuery}
                        onChange={(e) => {
                            setSearchQuery(e.target.value);
                            setShowSearch(true);
                        }}
                        onFocus={() => setShowSearch(true)}
                    />
                    
                    {/* Search Results Dropdown */}
                    {showSearch && searchResults && (searchQuery.trim().length > 0) && (
                        <div className="absolute top-full left-0 w-full mt-2 bg-white rounded-xl shadow-lg border border-gray-100 max-h-96 overflow-y-auto z-50">
                             {/* Products */}
                            {searchResults.products?.length > 0 && (
                                <div className="p-2">
                                    <h4 className="text-xs font-semibold text-gray-500 uppercase px-2 mb-1">Products</h4>
                                    {searchResults.products.map(p => (
                                        <div 
                                            key={p._id} 
                                            onClick={() => { navigate('/products'); setShowSearch(false); }}
                                            className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-lg cursor-pointer"
                                        >
                                            <div className="w-8 h-8 rounded bg-blue-50 flex items-center justify-center text-blue-600 overflow-hidden">
                                                {p.image ? (
                                                    <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                                                ) : (
                                                    <span className="text-xs font-bold">{p.name.charAt(0)}</span>
                                                )}
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-gray-800">{p.name}</p>
                                                <p className="text-xs text-gray-500">Qty: {p.quantity}</p>
                                            </div>
                                            <div className="ml-auto text-sm font-medium text-gray-700">
                                                ${p.price}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                            
                            {/* Customers */}
                            {searchResults.customers?.length > 0 && (
                                <div className="p-2 border-t border-gray-50">
                                    <h4 className="text-xs font-semibold text-gray-500 uppercase px-2 mb-1">Customers</h4>
                                    {searchResults.customers.map(c => (
                                        <div 
                                            key={c._id} 
                                            onClick={() => { navigate('/customers'); setShowSearch(false); }}
                                            className="p-2 hover:bg-gray-50 rounded-lg cursor-pointer"
                                        >
                                            <p className="text-sm font-medium text-gray-800">{c.name}</p>
                                            <p className="text-xs text-gray-500">{c.email}</p>
                                        </div>
                                    ))}
                                </div>
                            )}

                             {/* Suppliers */}
                             {searchResults.suppliers?.length > 0 && (
                                <div className="p-2 border-t border-gray-50">
                                    <h4 className="text-xs font-semibold text-gray-500 uppercase px-2 mb-1">Suppliers</h4>
                                    {searchResults.suppliers.map(s => (
                                        <div 
                                            key={s._id} 
                                            onClick={() => { navigate('/suppliers'); setShowSearch(false); }}
                                            className="p-2 hover:bg-gray-50 rounded-lg cursor-pointer"
                                        >
                                            <p className="text-sm font-medium text-gray-800">{s.name}</p>
                                            <p className="text-xs text-gray-500">{s.email}</p>
                                        </div>
                                    ))}
                                </div>
                            )}
                            
                            {/* Transactions */}
                             {searchResults.transactions?.length > 0 && (
                                <div className="p-2 border-t border-gray-50">
                                    <h4 className="text-xs font-semibold text-gray-500 uppercase px-2 mb-1">Transactions</h4>
                                    {searchResults.transactions.map(t => (
                                        <div 
                                            key={t._id} 
                                            onClick={() => { navigate('/transactions'); setShowSearch(false); }}
                                            className="p-2 hover:bg-gray-50 rounded-lg cursor-pointer"
                                        >
                                            <p className="text-sm font-medium text-gray-800">
                                                {t.type === 'IN' ? 'Stock In' : 'Stock Out'} - #{t._id.slice(-6).toUpperCase()}
                                            </p>
                                            <p className="text-xs text-gray-500">
                                                {t.product?.name || 'Unknown Item'}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* No Results */}
                            {(!searchResults.products?.length && !searchResults.customers?.length && !searchResults.suppliers?.length && !searchResults.transactions?.length) && (
                                <div className="p-8 text-center text-gray-500 text-sm">
                                    No matches found
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* Company Name (Centered) */}
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 hidden lg:block pointer-events-none">
                <span className="font-bold text-slate-900 text-2xl truncate max-w-[400px] pointer-events-auto px-4 py-1">
                    {companyInfo?.name}
                </span>
            </div>

            {/* Right Side Actions */}
            <div className="flex items-center gap-4">
                <div className="relative" ref={dropdownRef}>
                    <button 
                        onClick={toggleNotifications}
                        className={`p-2 rounded-full relative transition-colors ${showNotifications ? 'bg-blue-100 text-blue-600' : 'text-gray-500 hover:bg-gray-100'}`}
                    >
                        <Bell size={20} />
                        {hasUnread && alerts.length > 0 && (
                            <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border border-white"></span>
                        )}
                    </button>

                    {/* Notifications Dropdown */}
                    {showNotifications && (
                        <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-lg border border-gray-100 py-2 z-50 animate-in fade-in zoom-in-95 duration-200 text-left">
                            <div className="px-4 py-3 border-b border-gray-50 flex flex-col gap-3">
                                <div className="flex justify-between items-center">
                                    <div className="flex items-center gap-2">
                                        <h3 className="font-semibold text-gray-800">Notifications</h3>
                                        {alerts.length > 0 && <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full">{alerts.length}</span>}
                                    </div>
                                    <button 
                                        onClick={handleMarkAllRead}
                                        className="text-xs text-blue-600 hover:text-blue-800 font-medium"
                                    >
                                        Mark all as read
                                    </button>
                                </div>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => setFilterType(filterType === 'LOW_STOCK' ? 'ALL' : 'LOW_STOCK')}
                                        className={`px-3 py-1 rounded-full text-xs font-medium transition-colors border ${
                                            filterType === 'LOW_STOCK' 
                                            ? 'bg-orange-100 text-orange-700 border-orange-200' 
                                            : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                                        }`}
                                    >
                                        Low Stock
                                    </button>
                                    <button
                                        onClick={() => setFilterType(filterType === 'OUT_OF_STOCK' ? 'ALL' : 'OUT_OF_STOCK')}
                                        className={`px-3 py-1 rounded-full text-xs font-medium transition-colors border ${
                                            filterType === 'OUT_OF_STOCK' 
                                            ? 'bg-red-100 text-red-700 border-red-200' 
                                            : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                                        }`}
                                    >
                                        Out of Stock
                                    </button>
                                </div>
                            </div>
                            <div className="max-h-96 overflow-y-auto">
                                {filteredAlerts.length > 0 ? (
                                    filteredAlerts.map((alert) => (
                                        <div 
                                            key={alert._id} 
                                            onClick={() => handleAlertClick(alert._id)}
                                            className="px-4 py-3 hover:bg-gray-50 transition-colors border-b border-gray-50 last:border-0 cursor-pointer text-left"
                                        >
                                            <div className="flex items-start gap-3">
                                                <div className={`mt-0.5 w-2 h-2 rounded-full ${alert.type === 'OUT_OF_STOCK' ? 'bg-red-500' : 'bg-orange-500'}`}></div>
                                                <div>
                                                    <p className="text-sm font-medium text-gray-800">{alert.name}</p>
                                                    <p className="text-xs text-gray-500">
                                                        {alert.type === 'OUT_OF_STOCK' ? 'Out of stock' : `Low stock: ${alert.quantity} remaining`}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="px-4 py-8 text-center text-gray-500 text-sm">
                                        No new notifications
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
                
                <div className="flex items-center gap-3 pl-4 border-l border-gray-200 cursor-pointer group">
                    <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 group-hover:bg-blue-200 transition-colors overflow-hidden border border-gray-100">
                        {user?.avatar ? (
                            <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                        ) : (
                            <User size={18} />
                        )}
                    </div>
                    <div className="hidden md:block text-sm">
                        <p className="font-medium text-gray-700">{user?.name || 'User'}</p>
                        <p className="text-xs text-gray-500 capitalize">{user?.role || 'Staff'}</p>
                    </div>
                </div>
            </div>
        </header>
        {isProductModalOpen && (
            <ProductModal 
                isOpen={isProductModalOpen}
                onClose={() => setIsProductModalOpen(false)}
                onSave={handleModalClose}
                product={selectedProduct}
            />
        )}
    </>
    );
};

export default Navbar;
