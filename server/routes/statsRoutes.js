const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const Product = require('../models/Product');
const Transaction = require('../models/Transaction');

const Customer = require('../models/Customer');
const Supplier = require('../models/Supplier');

// @desc    Get dashboard summary stats
// @route   GET /api/stats/summary
// @access  Private
router.get('/summary', protect, async (req, res) => {
    try {
        const products = await Product.find({});
        const totalCustomers = await Customer.countDocuments({});
        const totalSuppliers = await Supplier.countDocuments({});
        
        // Calculate stats
        const totalStoreValue = products.reduce((acc, item) => {
            return acc + (item.price * item.quantity);
        }, 0);

        const outOfStock = products.filter(item => item.quantity === 0).length;
        
        const lowStock = products.filter(item => item.quantity > 0 && item.quantity <= 10).length;

        const totalCategories = [...new Set(products.map(p => p.category))];

        // Calculate Revenue and Expenses
        const revenueResult = await Transaction.aggregate([
            { $match: { type: 'OUT' } },
            { $group: { _id: null, total: { $sum: '$totalAmount' } } }
        ]);

        const expenseResult = await Transaction.aggregate([
            { $match: { type: 'IN' } },
            { $group: { _id: null, total: { $sum: '$totalAmount' } } }
        ]);

        const totalRevenue = revenueResult[0]?.total || 0;
        const totalExpenses = expenseResult[0]?.total || 0;
        const netProfit = totalRevenue - totalExpenses;

        res.status(200).json({
            totalStoreValue,
            outOfStock,
            lowStock,
            totalProducts: products.length,
            totalCustomers,
            totalSuppliers,
            categoryCount: totalCategories.length,
            totalRevenue,
            totalExpenses,
            netProfit
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Get inventory alerts
// @route   GET /api/stats/alerts
// @access  Private
router.get('/alerts', protect, async (req, res) => {
    try {
        const products = await Product.find({});

        const outOfStockItems = products
            .filter(item => item.quantity === 0)
            .map(item => ({
                _id: item._id,
                name: item.name,
                quantity: item.quantity,
                type: 'OUT_OF_STOCK'
            }));
        
        const lowStockItems = products
            .filter(item => item.quantity > 0 && item.quantity <= 10)
            .map(item => ({
                _id: item._id,
                name: item.name,
                quantity: item.quantity,
                type: 'LOW_STOCK'
            }));

        res.status(200).json([...outOfStockItems, ...lowStockItems]);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
