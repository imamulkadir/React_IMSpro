import React, { useState, useEffect } from 'react';
import { X, Plus, Loader } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import SupplierModal from './SupplierModal';
import toast from 'react-hot-toast';

const ProductModal = ({ isOpen, onClose, onSave, product }) => {
    const { user } = useAuth();
    const [suppliers, setSuppliers] = useState([]);
    const [isSupplierModalOpen, setIsSupplierModalOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    
    const [formData, setFormData] = useState({
        name: '',
        sku: '',
        category: '',
        price: '',
        quantity: '',
        description: '',
        image: '',
        supplier: ''
    });

    // Fetch suppliers when modal opens
    useEffect(() => {
        const fetchSuppliers = async () => {
            try {
                const response = await fetch('/api/suppliers', {
                    headers: { 'Authorization': `Bearer ${user.token}` }
                });
                if (response.ok) {
                    setSuppliers(await response.json());
                }
            } catch (error) {
                console.error('Error fetching suppliers:', error);
                toast.error('Failed to load suppliers');
            }
        };

        if (isOpen) {
            fetchSuppliers();
        }
    }, [isOpen, user.token]);

    // Handle Esc key press
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                onClose();
            }
        };

        if (isOpen) {
            window.addEventListener('keydown', handleKeyDown);
        }
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, onClose]);

    useEffect(() => {
        if (product) {
            // Helper to safely get the supplier ID
            let supplierValue = '';
            if (product.supplier && typeof product.supplier === 'object' && product.supplier._id) {
                supplierValue = product.supplier._id;
            } else if (typeof product.supplier === 'string' && /^[0-9a-fA-F]{24}$/.test(product.supplier)) {
                supplierValue = product.supplier;
            }
            // If it was a legacy name string (e.g. "iStore"), it defaults to '' (forcing re-selection)

            setFormData({
                name: product.name,
                sku: product.sku,
                category: product.category,
                price: product.price,
                quantity: product.quantity,
                description: product.description,
                image: product.image || '',
                supplier: supplierValue
            });
        }
    }, [product]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSupplierQuickAdd = (newSupplier) => {
        setSuppliers(prev => [newSupplier, ...prev]);
        setFormData(prev => ({ ...prev, supplier: newSupplier._id }));
        setIsSupplierModalOpen(false);
        toast.success('Supplier added successfully');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        
        try {
            const url = product 
                ? `/api/products/${product._id}`
                : '/api/products';
            
            const method = product ? 'PATCH' : 'POST';

            // Sanitize payload: convert empty string to null for ObjectId field
            const payload = {
                ...formData,
                supplier: formData.supplier || null
            };

            const response = await fetch(url, {
                method: method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${user.token}`
                },
                body: JSON.stringify(payload)
            });

            const data = await response.json();

            if (response.ok) {
                onSave(data);
                onClose();
                toast.success(product ? 'Product updated successfully' : 'Product created successfully');
            } else {
                toast.error(data.message || 'Error saving product');
            }
        } catch (error) {
            console.error('Error:', error);
            toast.error('An unexpected error occurred');
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-200">
                <div className="flex items-center justify-between p-6 border-b border-gray-100">
                    <h2 className="text-xl font-bold text-gray-800">
                        {product ? 'Edit Product' : 'Add New Product'}
                    </h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                        <X size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Product Name</label>
                            <input 
                                type="text"
                                name="name" 
                                value={formData.name}
                                onChange={handleChange}
                                className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">SKU</label>
                            <input 
                                type="text"
                                name="sku" 
                                value={formData.sku}
                                onChange={handleChange}
                                className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                required
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                            <select 
                                name="category" 
                                value={formData.category}
                                onChange={handleChange}
                                className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                required
                            >
                                <option value="">Select Category</option>
                                <option value="Electronics">Electronics</option>
                                <option value="Clothing">Clothing</option>
                                <option value="Home">Home</option>
                                <option value="Food">Food</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>
                        
                        {/* Supplier Selection with Quick Add */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Supplier</label>
                            <div className="flex gap-2">
                                <select 
                                    name="supplier" 
                                    value={formData.supplier}
                                    onChange={handleChange}
                                    className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                >
                                    <option value="">Select Supplier...</option>
                                    {suppliers.map(s => (
                                        <option key={s._id} value={s._id}>{s.name}</option>
                                    ))}
                                </select>
                                <button 
                                    type="button"
                                    onClick={() => setIsSupplierModalOpen(true)}
                                    className="p-2 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200 transition-colors"
                                    title="Add New Supplier"
                                >
                                    <Plus size={20} />
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Price ($)</label>
                            <input 
                                type="number"
                                name="price" 
                                value={formData.price}
                                onChange={handleChange}
                                className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                min="0"
                                step="0.01"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Quantity</label>
                            <input 
                                type="number"
                                name="quantity" 
                                value={formData.quantity}
                                onChange={handleChange}
                                className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                min="0"
                                required
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Product Image URL</label>
                        <input 
                            type="url"
                            name="image" 
                            value={formData.image}
                            onChange={handleChange}
                            placeholder="https://example.com/image.jpg"
                            className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                        <textarea 
                            name="description" 
                            value={formData.description}
                            onChange={handleChange}
                            rows="3"
                            className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        ></textarea>
                    </div>

                    <div className="flex justify-end gap-3 mt-6">
                        <button 
                            type="button" 
                            onClick={onClose}
                            className="px-4 py-2 text-gray-500 hover:text-gray-700 font-medium"
                        >
                            Cancel
                        </button>
                        <button 
                            type="submit" 
                            disabled={loading}
                            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                        >
                            {loading ? <Loader className="animate-spin" size={20} /> : (product ? 'Update Product' : 'Save Product')}
                        </button>
                    </div>
                </form>
            </div>

            {/* Quick Add Supplier Modal */}
            <SupplierModal 
                isOpen={isSupplierModalOpen} 
                onClose={() => setIsSupplierModalOpen(false)} 
                onSave={handleSupplierQuickAdd} 
            />
        </div>
    );
};

export default ProductModal;
