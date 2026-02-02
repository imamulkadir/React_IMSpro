import React, { useState, useEffect } from 'react';
import { X, Plus, Loader } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ProductModal from './ProductModal';
import SupplierModal from './SupplierModal';
import CustomerModal from './CustomerModal';
import toast from 'react-hot-toast';

import ConfirmationModal from './ConfirmationModal';

const TransactionModal = ({ isOpen, onClose, onSave }) => {
    const { user } = useAuth();
    const [products, setProducts] = useState([]);
    const [suppliers, setSuppliers] = useState([]);
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [quickAddModal, setQuickAddModal] = useState(null); // 'product', 'supplier', 'customer'
    
    // Confirmation State
    const [confirmModal, setConfirmModal] = useState(false);

    const [formData, setFormData] = useState({
        product: '',
        type: 'IN', // Default to Stock In
        quantity: '',
        price: '',
        party: '', // Supplier ID or Customer ID
        description: ''
    });

    // Fetch dependent data
    useEffect(() => {
        const fetchData = async () => {
            try {
                const headers = { 'Authorization': `Bearer ${user.token}` };
                
                const [prodRes, suppRes, custRes] = await Promise.all([
                    fetch('/api/products', { headers }),
                    fetch('/api/suppliers', { headers }),
                    fetch('/api/customers', { headers })
                ]);

                if (prodRes.ok) setProducts(await prodRes.json());
                if (suppRes.ok) setSuppliers(await suppRes.json());
                if (custRes.ok) setCustomers(await custRes.json());

            } catch (error) {
                console.error('Error fetching data:', error);
                toast.error('Failed to load transaction data');
            }
        };

        if (isOpen) {
            fetchData();
        }
    }, [isOpen, user.token]);

    // Handle Esc key press
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Escape' && !confirmModal && !quickAddModal) {
                onClose();
            }
        };

        if (isOpen) {
            window.addEventListener('keydown', handleKeyDown);
        }
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, onClose, confirmModal, quickAddModal]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        
        // Auto-fill price if product changes
        if (e.target.name === 'product') {
            const prod = products.find(p => p._id === e.target.value);
            if (prod) {
                setFormData(prev => ({ ...prev, price: prod.price, product: e.target.value }));
            }
        }
    };

    const handleQuickAddSuccess = (newItem) => {
        if (quickAddModal === 'product') {
            setProducts(prev => [newItem, ...prev]);
            setFormData(prev => ({ 
                ...prev, 
                product: newItem._id, 
                price: newItem.price || prev.price 
            }));
        } else if (quickAddModal === 'supplier') {
            setSuppliers(prev => [newItem, ...prev]);
            setFormData(prev => ({ ...prev, party: newItem._id }));
        } else if (quickAddModal === 'customer') {
            setCustomers(prev => [newItem, ...prev]);
            setFormData(prev => ({ ...prev, party: newItem._id }));
        }
        setQuickAddModal(null);
        toast.success(`${quickAddModal.charAt(0).toUpperCase() + quickAddModal.slice(1)} added via Quick Add`);
    };

    const handlePreSubmit = (e) => {
        e.preventDefault();
        setConfirmModal(true);
    };

    const handleConfirmSubmit = async () => {
        setLoading(true);
        
        const payload = {
            product: formData.product,
            type: formData.type,
            quantity: formData.quantity,
            price: formData.price,
            description: formData.description,
            supplier: formData.type === 'IN' ? formData.party : null,
            customer: formData.type === 'OUT' ? formData.party : null
        };

        try {
            const response = await fetch('/api/transactions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${user.token}`
                },
                body: JSON.stringify(payload)
            });

            const data = await response.json();

            if (response.ok) {
                onSave();
                onClose();
                toast.success('Transaction record created');
            } else {
                toast.error(data.message || 'Error creating transaction');
            }
        } catch (error) {
            console.error('Error:', error);
            toast.error('An unexpected error occurred');
        } finally {
            setLoading(false);
            setConfirmModal(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className={`bg-white rounded-xl shadow-xl w-full max-w-lg overflow-y-auto max-h-[90vh] animate-in fade-in zoom-in-95 duration-200 ${confirmModal ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
                <div className="flex items-center justify-between p-6 border-b border-gray-100">
                    <h2 className="text-xl font-bold text-gray-800">New Transaction</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                        <X size={24} />
                    </button>
                </div>

                <form onSubmit={handlePreSubmit} className="p-6 space-y-4">
                    {/* Transaction Type */}
                    <div className="flex gap-4">
                        <label className={`flex-1 cursor-pointer p-4 rounded-lg border-2 text-center transition-all ${formData.type === 'IN' ? 'border-green-500 bg-green-50 text-green-700 font-bold' : 'border-gray-200 text-gray-500'}`}>
                            <input 
                                type="radio" 
                                name="type" 
                                value="IN" 
                                checked={formData.type === 'IN'} 
                                onChange={handleChange} 
                                className="hidden"
                            />
                            Stock In (Buys)
                        </label>
                        <label className={`flex-1 cursor-pointer p-4 rounded-lg border-2 text-center transition-all ${formData.type === 'OUT' ? 'border-red-500 bg-red-50 text-red-700 font-bold' : 'border-gray-200 text-gray-500'}`}>
                            <input 
                                type="radio" 
                                name="type" 
                                value="OUT" 
                                checked={formData.type === 'OUT'} 
                                onChange={handleChange} 
                                className="hidden"
                            />
                            Stock Out (Sales)
                        </label>
                    </div>

                    {/* Product Selection with Quick Add */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Product</label>
                        <div className="flex gap-2">
                            <select 
                                name="product" 
                                value={formData.product} 
                                onChange={handleChange}
                                className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                required
                            >
                                <option value="">Select Product...</option>
                                {products.map(p => (
                                    <option key={p._id} value={p._id}>{p.name} (Stock: {p.quantity})</option>
                                ))}
                            </select>
                            <button 
                                type="button"
                                onClick={() => setQuickAddModal('product')}
                                className="p-2 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200 transition-colors"
                                title="Add New Product"
                            >
                                <Plus size={20} />
                            </button>
                        </div>
                    </div>

                    {/* Party Selection (Supplier/Customer) with Quick Add */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            {formData.type === 'IN' ? 'Supplier' : 'Customer'}
                        </label>
                        <div className="flex gap-2">
                            <select 
                                name="party" 
                                value={formData.party} 
                                onChange={handleChange}
                                className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                                <option value="">Select {formData.type === 'IN' ? 'Supplier' : 'Customer'}...</option>
                                {formData.type === 'IN' ? (
                                    suppliers.map(s => <option key={s._id} value={s._id}>{s.name}</option>)
                                ) : (
                                    customers.map(c => <option key={c._id} value={c._id}>{c.name}</option>)
                                )}
                            </select>
                            <button 
                                type="button"
                                onClick={() => setQuickAddModal(formData.type === 'IN' ? 'supplier' : 'customer')}
                                className="p-2 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200 transition-colors"
                                title={`Add New ${formData.type === 'IN' ? 'Supplier' : 'Customer'}`}
                            >
                                <Plus size={20} />
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Quantity</label>
                            <input 
                                type="number" 
                                name="quantity"
                                value={formData.quantity}
                                onChange={handleChange}
                                className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                required
                                min="1"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Unit Price ($)</label>
                            <input 
                                type="number" 
                                name="price"
                                value={formData.price}
                                onChange={handleChange}
                                className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                required
                                min="0"
                                step="0.01"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Description (Optional)</label>
                        <input 
                            type="text" 
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <div className="flex justify-end gap-3 mt-6">
                        <button type="button" onClick={onClose} className="px-4 py-2 text-gray-500 hover:text-gray-700 font-medium">Cancel</button>
                        <button 
                            type="submit" 
                            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors"
                        >
                            Proceed
                        </button>
                    </div>
                </form>
            </div>

            {/* Confirmation Modal */}
            <ConfirmationModal 
                isOpen={confirmModal} 
                onClose={() => setConfirmModal(false)}
                onConfirm={handleConfirmSubmit}
                title={formData.type === 'IN' ? 'Confirm Purchase' : 'Confirm Sale'}
                message={`Are you sure you want to ${formData.type === 'IN' ? 'Stock In' : 'Stock Out'} this product? This will update the inventory count.`}
                confirmText="Confirm Transaction"
                confirmColor="bg-blue-600"
                isLoading={loading}
            />

            {/* Nested Modals */}
            {quickAddModal === 'product' && (
                <ProductModal 
                    isOpen={true} 
                    onClose={() => setQuickAddModal(null)} 
                    onSave={handleQuickAddSuccess} 
                />
            )}
            {quickAddModal === 'supplier' && (
                <SupplierModal 
                    isOpen={true} 
                    onClose={() => setQuickAddModal(null)} 
                    onSave={handleQuickAddSuccess} 
                />
            )}
            {quickAddModal === 'customer' && (
                <CustomerModal 
                    isOpen={true} 
                    onClose={() => setQuickAddModal(null)} 
                    onSave={handleQuickAddSuccess} 
                />
            )}
        </div>
    );
};

export default TransactionModal;
