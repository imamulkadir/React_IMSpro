const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const Product = require('../models/Product');
const Transaction = require('../models/Transaction');

// @desc    Get Stock Report (Current Inventory Status)
// @route   GET /api/reports/stock
// @access  Private
router.get('/stock', protect, async (req, res) => {
    try {
        const products = await Product.find({}).sort('name');
        
        // Enhance product data with calculated value
        const stockReport = products.map(p => ({
            _id: p._id,
            name: p.name,
            sku: p.sku,
            category: p.category,
            quantity: p.quantity,
            price: p.price,
            totalValue: p.price * p.quantity
        }));

        res.status(200).json(stockReport);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Get Sales Report (Outbound Transactions)
// @route   GET /api/reports/sales
// @access  Private
router.get('/sales', protect, async (req, res) => {
    try {
        const { startDate, endDate } = req.query;
        let query = { type: 'OUT' };

        if (startDate && endDate) {
            query.createdAt = {
                $gte: new Date(startDate),
                $lte: new Date(new Date(endDate).setHours(23, 59, 59, 999))
            };
        }

        const sales = await Transaction.find(query)
            .populate('product', 'name sku')
            .populate('customer', 'name email')
            .sort('-createdAt');

        res.status(200).json(sales);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Get Purchase Report (Inbound Transactions)
// @route   GET /api/reports/purchases
// @access  Private
router.get('/purchases', protect, async (req, res) => {
    try {
        const { startDate, endDate } = req.query;
        let query = { type: 'IN' };

        if (startDate && endDate) {
            query.createdAt = {
                $gte: new Date(startDate),
                $lte: new Date(new Date(endDate).setHours(23, 59, 59, 999))
            };
        }

        const purchases = await Transaction.find(query)
            .populate('product', 'name sku')
            .populate('supplier', 'name email')
            .sort('-createdAt');

        res.status(200).json(purchases);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
