const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { logActivity } = require('../middleware/activityLogger');
const Transaction = require('../models/Transaction');
const Product = require('../models/Product');

// @desc    Get all transactions
// @route   GET /api/transactions
// @access  Private
router.get('/', protect, async (req, res) => {
    try {
        const limit = req.query.limit ? parseInt(req.query.limit) : 0;
        const query = Transaction.find({})
            .populate('product', 'name sku')
            .populate('supplier', 'name email phone address')
            .populate('customer', 'name email phone address')
            .sort('-createdAt');
        
        if (limit > 0) {
            query.limit(limit);
        }

        const transactions = await query;
        res.status(200).json(transactions);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: error.message });
    }
});

// @desc    Create a transaction (Stock In / Out)
// @route   POST /api/transactions
// @access  Private
router.post('/', protect, logActivity('Transaction'), async (req, res) => {
    const { product: productId, type, quantity, price, supplier, customer, description } = req.body;

    if (!productId || !type || !quantity || !price) {
        res.status(400).json({ message: 'Please fill in required fields' });
        return;
    }

    try {
        // 1. Find the product
        const product = await Product.findById(productId);
        if (!product) {
            res.status(404).json({ message: 'Product not found' });
            return;
        }

        const qty = Number(quantity);
        const unitPrice = Number(price);

        // 2. Validate Stock for OUT transactions
        if (type === 'OUT') {
            if (product.quantity < qty) {
                res.status(400).json({ message: `Insufficient stock! Only ${product.quantity} items remaining.` });
                return;
            }
        }

        // 3. Create Transaction
        const transaction = await Transaction.create({
            user: req.user.id,
            product: productId,
            type,
            quantity: qty,
            price: unitPrice,
            totalAmount: qty * unitPrice,
            supplier: type === 'IN' ? supplier : null,
            customer: type === 'OUT' ? customer : null,
            description,
        });

        // 4. Update Product Stock
        if (type === 'IN') {
            product.quantity += qty;
        } else {
            product.quantity -= qty;
        }
        await product.save();

        res.status(201).json(transaction);

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
