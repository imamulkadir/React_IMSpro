import React, { useState, useEffect } from 'react';
import { Plus, Search, Edit, Trash2, Package, Upload, CheckSquare, Square, X, Download } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ProductModal from '../components/ProductModal';
import Loading from '../components/Loading';
import Pagination from '../components/Pagination';
import DeleteConfirmationModal from '../components/DeleteConfirmationModal';

const ProductList = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterCategory, setFilterCategory] = useState({ value: 'all', label: 'All Categories' });
    const [sortBy, setSortBy] = useState({ value: 'name', label: 'Name' });
    const [selectedProducts, setSelectedProducts] = useState(new Set());
    const fileInputRef = React.useRef(null);
    
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [currentProduct, setCurrentProduct] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);
    const { user } = useAuth();

    const fetchProducts = async () => {
        try {
            const response = await fetch('/api/products', {
                headers: {
                    'Authorization': `Bearer ${user.token}`
                }
            });
            const data = await response.json();
            if (response.ok) {
                setProducts(data);
            }
        } catch (error) {
            console.error('Error fetching products:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProducts();
    }, [user.token]);

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this product?')) {
            try {
                await fetch(`/api/products/${id}`, {
                    method: 'DELETE',
                    headers: {
                        'Authorization': `Bearer ${user.token}`
                    }
                });
                fetchProducts(); // Refresh list
            } catch (error) {
                console.error('Error deleting product:', error);
            }
        }
    };

    const handleEdit = (product) => {
        setCurrentProduct(product);
        setIsModalOpen(true);
    };

    const handleAdd = () => {
        setCurrentProduct(null);
        setIsModalOpen(true);
    };

    const handleModalClose = () => {
        setIsModalOpen(false);
        fetchProducts(); // Refresh list on close (if saved)
    };

    // Bulk Actions
    const handleSelectAll = (e) => {
        if (e.target.checked) {
            setSelectedProducts(new Set(currentItems.map(p => p._id)));
        } else {
            setSelectedProducts(new Set());
        }
    };

    const handleSelectProduct = (id) => {
        const newSelected = new Set(selectedProducts);
        if (newSelected.has(id)) {
            newSelected.delete(id);
        } else {
            newSelected.add(id);
        }
        setSelectedProducts(newSelected);
    };

    const confirmBulkDelete = async () => {
        try {
            const response = await fetch('/api/products/bulk-delete', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${user.token}`
                },
                body: JSON.stringify({ ids: Array.from(selectedProducts) })
            });

            if (response.ok) {
                setProducts(products.filter(p => !selectedProducts.has(p._id)));
                setSelectedProducts(new Set());
            }
        } catch (error) {
            console.error('Bulk delete failed:', error);
        }
    };

    const handleBulkDeleteClick = () => {
        setIsDeleteModalOpen(true);
    };

    const handleDownloadTemplate = () => {
        const headers = ['name', 'sku', 'category', 'price', 'quantity', 'description'];
        const sampleRow = ['Sample Product', 'SKU-12345', 'Electronics', '99.99', '100', 'A description of the product'];
        const csvContent = "data:text/csv;charset=utf-8," 
            + headers.join(",") + "\n" 
            + sampleRow.join(",");
        
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "product_import_template.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleImportCSV = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = async (event) => {
            const text = event.target.result;
            const lines = text.split('\n');
            const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
            
            const newProducts = [];
            for (let i = 1; i < lines.length; i++) {
                if (!lines[i].trim()) continue;
                const values = lines[i].split(',');
                const product = {};
                headers.forEach((header, index) => {
                    let value = values[index]?.trim();
                    if (header === 'price' || header === 'quantity') value = Number(value);
                    product[header] = value;
                });
                // Basic validation
                if (product.name && product.price) {
                    newProducts.push(product);
                }
            }

            if (newProducts.length > 0) {
                try {
                    setLoading(true);
                    const response = await fetch('/api/products/bulk', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'Authorization': `Bearer ${user.token}`
                        },
                        body: JSON.stringify(newProducts)
                    });
                    
                    if (response.ok) {
                        fetchProducts();
                        alert(`Successfully imported ${newProducts.length} products`);
                    }
                } catch (error) {
                    console.error('Import failed:', error);
                    alert('Import failed');
                } finally {
                    setLoading(false);
                    e.target.value = null; // Reset input
                }
            }
        };
        reader.readAsText(file);
    };

    // Get Unique Categories
    const categories = ['all', ...new Set(products.map(p => p.category).filter(Boolean))];

    const filteredProducts = products.filter(product => {
        const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            product.category.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory = filterCategory.value === 'all' || product.category === filterCategory.value;
        return matchesSearch && matchesCategory;
    }).sort((a, b) => {
        if (sortBy.value === 'price-high') return b.price - a.price;
        if (sortBy.value === 'price-low') return a.price - b.price;
        if (sortBy.value === 'quantity-high') return b.quantity - a.quantity;
        if (sortBy.value === 'quantity-low') return a.quantity - b.quantity;
        if (sortBy.value === 'name') return a.name.localeCompare(b.name);
        return 0;
    });

    // Pagination Logic
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentItems = filteredProducts.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);

    const paginate = (pageNumber) => setCurrentPage(pageNumber);

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Inventory</h1>
                    <p className="text-gray-500">Manage your products and stock levels</p>
                </div>
                <div className="flex gap-3">
                    <input 
                        type="file" 
                        accept=".csv" 
                        ref={fileInputRef}
                        className="hidden" 
                        onChange={handleImportCSV} 
                    />
                    
                    {selectedProducts.size > 0 ? (
                        <button 
                            onClick={handleBulkDeleteClick}
                            className="flex items-center gap-2 bg-red-100 text-red-600 px-4 py-2 rounded-lg hover:bg-red-200 transition-colors"
                        >
                            <Trash2 size={20} />
                            <span>Delete ({selectedProducts.size})</span>
                        </button>
                    ) : (
                        <>
                            <button 
                                onClick={handleDownloadTemplate}
                                className="flex items-center gap-2 bg-white border border-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors"
                                title="Download CSV Template"
                            >
                                <Download size={20} />
                                <span className="hidden md:inline">Template</span>
                            </button>
                            <button 
                                onClick={() => fileInputRef.current.click()}
                                className="flex items-center gap-2 bg-white border border-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors"
                            >
                                <Upload size={20} />
                                <span>Import CSV</span>
                            </button>
                        </>
                    )}

                    <button 
                        onClick={handleAdd}
                        className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                    >
                        <Plus size={20} />
                        <span>Add Product</span>
                    </button>
                </div>
            </div>

            {/* Search and Filter */}
            <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex flex-col md:flex-row items-center gap-4">
                {/* Search */}
                <div className="relative flex-1 w-full md:w-auto">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                    <input 
                        type="text" 
                        placeholder="Search products..." 
                        className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        value={searchTerm}
                        onChange={(e) => {
                            setSearchTerm(e.target.value);
                            setCurrentPage(1);
                        }}
                    />
                </div>

                {/* Filters */}
                <div className="flex gap-2 w-full md:w-auto">
                    <select
                        value={filterCategory.value}
                        onChange={(e) => setFilterCategory({ value: e.target.value, label: e.target.value })}
                        className="w-full md:w-auto px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                    >
                        <option value="all">All Categories</option>
                        {categories.filter(c => c !== 'all').map(c => (
                            <option key={c} value={c}>{c}</option>
                        ))}
                    </select>

                    <select
                        value={sortBy.value}
                        onChange={(e) => setSortBy({ value: e.target.value, label: e.target.options[e.target.selectedIndex].text })}
                        className="w-full md:w-auto px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                    >
                        <option value="name">Name (A-Z)</option>
                        <option value="price-high">Price (High-Low)</option>
                        <option value="price-low">Price (Low-High)</option>
                        <option value="quantity-high">Quantity (High-Low)</option>
                        <option value="quantity-low">Quantity (Low-High)</option>
                    </select>
                </div>

                <div className="ml-auto text-sm text-gray-500 hidden md:block">
                    (<span className="font-medium text-gray-900">{currentItems.length}</span>/<span className="font-medium text-gray-900">{filteredProducts.length}</span>)
                </div>
            </div>

            {/* Product Table */}
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 border-b border-gray-100">
                            <tr>
                                <th className="px-6 py-4 w-10">
                                    <div className="flex items-center">
                                        <input 
                                            type="checkbox"
                                            className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                                            onChange={handleSelectAll}
                                            checked={currentItems.length > 0 && selectedProducts.size === currentItems.length}
                                        />
                                    </div>
                                </th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Product</th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Category</th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">SKU</th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Price</th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Quantity</th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Status</th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase text-right">Actions</th>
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
                                currentItems.map((product) => (
                                    <tr key={product._id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4">
                                            <input 
                                                type="checkbox"
                                                className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                                                checked={selectedProducts.has(product._id)}
                                                onChange={() => handleSelectProduct(product._id)}
                                            />
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center text-gray-500 overflow-hidden">
                                                    {product.image ? (
                                                        <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                                                    ) : (
                                                        <Package size={20} />
                                                    )}
                                                </div>
                                                <div>
                                                    <p className="font-medium text-gray-800">{product.name}</p>
                                                    <p className="text-xs text-gray-500 truncate max-w-[150px]">{product.description}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-600">{product.category}</td>
                                        <td className="px-6 py-4 text-sm text-gray-600">{product.sku}</td>
                                        <td className="px-6 py-4 text-sm font-medium text-gray-800">${product.price}</td>
                                        <td className="px-6 py-4 text-sm text-gray-600">{product.quantity}</td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                                product.quantity > 10 
                                                ? 'bg-green-100 text-green-700' 
                                                : product.quantity > 0 
                                                ? 'bg-orange-100 text-orange-700' 
                                                : 'bg-red-100 text-red-700'
                                            }`}>
                                                {product.quantity > 10 ? 'In Stock' : product.quantity > 0 ? 'Low Stock' : 'Out of Stock'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <button 
                                                    onClick={() => handleEdit(product)}
                                                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                                >
                                                    <Edit size={16} />
                                                </button>
                                                <button 
                                                    onClick={() => handleDelete(product._id)}
                                                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="7" className="px-6 py-8 text-center text-gray-500">
                                        No products found. Add some products to get started.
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
                    totalItems={filteredProducts.length}
                    itemsPerPage={itemsPerPage}
                    onItemsPerPageChange={setItemsPerPage}
                    indexOfFirstItem={indexOfFirstItem}
                    indexOfLastItem={indexOfLastItem}
                />
            )}

            {/* Modal */}
            {isModalOpen && (
                <ProductModal 
                    isOpen={isModalOpen} 
                    onClose={() => setIsModalOpen(false)} 
                    onSave={handleModalClose}
                    product={currentProduct}
                />
            )}

            <DeleteConfirmationModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={confirmBulkDelete}
                itemCount={selectedProducts.size}
            />
        </div>
    );
};

export default ProductList;
