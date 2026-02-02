const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const Customer = require('../models/Customer');
const Supplier = require('../models/Supplier');
const Transaction = require('../models/Transaction');
const { protect } = require('../middleware/authMiddleware');

// @desc    Global search across all entities
// @route   GET /api/search
// @access  Private
router.get('/', protect, async (req, res) => {
    const { q } = req.query;

    if (!q) {
        return res.json({ products: [], customers: [], suppliers: [], transactions: [] });
    }

    try {
        const query = new RegExp(q, 'i'); // Case-insensitive regex

        // Parallel execution for better performance
        const [products, customers, suppliers, transactions] = await Promise.all([
            Product.find({ 
                $or: [{ name: query }, { sku: query }, { category: query }] 
            }).limit(5),
            
            Customer.find({ 
                $or: [{ name: query }, { email: query }, { phone: query }] 
            }).limit(5),
            
            Supplier.find({ 
                $or: [{ name: query }, { email: query }, { phone: query }] 
            }).limit(5),

            // For transactions, we might search by ID or product name?
            // Searching by ObjectId usually requires exact match or aggregation.
            // Let's search by ID (if valid ObjectId) or find transactions linked to matching products?
            // For simplicity, let's just search if 'q' looks like an ID, OR if 'type' matches.
            // Actually, user might search for "Stock In".
            // Let's keep it simple: search by type or (if implemented) invoice ID string?
            // Since we don't have a separate string "invoiceId" field (using _id), we can try to match _id if valid.
            // Or easier: fetch transactions where populated product name matches? That's harder with simple find.
            // Let's just limit to simple matches for now.
            // Update: Search by _id if 'q' is hex and length 24.
            (q.match(/^[0-9a-fA-F]{24}$/) 
                ? Transaction.find({ _id: q }).populate('product', 'name').limit(5)
                : Transaction.find({ type: query }).populate('product', 'name').limit(5))
        ]);

        res.json({
            products,
            customers,
            suppliers,
            transactions
        });
    } catch (error) {
        console.error('Search error:', error);
        res.status(500).json({ message: 'Server Error' });
    }
});

module.exports = router;
