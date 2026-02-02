const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { logActivity } = require('../middleware/activityLogger');
const Product = require('../models/Product');

// @desc    Get all products
// @route   GET /api/products
// @access  Private
router.get('/', protect, async (req, res) => {
    try {
        // Fetch products sorted by creation date (newest first)
        const products = await Product.find({}).populate('supplier', 'name').sort('-createdAt');
        res.status(200).json(products);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Get single product
// @route   GET /api/products/:id
// @access  Private
router.get('/:id', protect, async (req, res) => {
    try {
        const product = await Product.findById(req.params.id).populate('supplier', 'name');
        if (!product) {
            res.status(404);
            throw new Error('Product not found');
        }
        res.status(200).json(product);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Create a product
// @route   POST /api/products
// @access  Private
router.post('/', protect, logActivity('Product'), async (req, res) => {
    const { name, sku, category, quantity, price, description, supplier, image } = req.body;

    // Validation
    if (!name || !category || !quantity || !price || !description) {
        res.status(400).json({ message: 'Please fill in all fields' });
        return;
    }

    try {
        const product = await Product.create({
            user: req.user.id,
            name,
            sku,
            category,
            quantity,
            price,
            description,
            supplier,
            image,
        });
        res.status(201).json(product);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Bulk create products
// @route   POST /api/products/bulk
// @access  Private
router.post('/bulk', protect, logActivity('Product'), async (req, res) => {
    const products = req.body; // Array of products

    if (!Array.isArray(products) || products.length === 0) {
        return res.status(400).json({ message: 'Please provide an array of products' });
    }

    try {
        // Enhance products with user ID
        const productsWithUser = products.map(p => ({
            ...p,
            user: req.user.id
        }));

        const createdProducts = await Product.insertMany(productsWithUser);
        res.status(201).json(createdProducts);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Bulk delete products
// @route   POST /api/products/bulk-delete
// @access  Private
router.post('/bulk-delete', protect, logActivity('Product'), async (req, res) => {
    const { ids } = req.body;

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
        return res.status(400).json({ message: 'Please provide an array of IDs' });
    }

    try {
        await Product.deleteMany({ _id: { $in: ids } });
        res.status(200).json({ message: 'Products deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Delete product
// @route   DELETE /api/products/:id
// @access  Private
router.delete('/:id', protect, logActivity('Product'), async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            res.status(404).json({ message: 'Product not found' });
            return;
        }

        await product.deleteOne();
        res.status(200).json({ message: 'Product deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Update a product
// @route   PUT /api/products/:id
// @access  Private
router.put('/:id', protect, logActivity('Product'), async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            res.status(404).json({ message: 'Product not found' });
            return;
        }

        // Update functionality
        const updatedProduct = await Product.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true,
            }
        );

        res.status(200).json(updatedProduct);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Update product
// @route   PATCH /api/products/:id
// @access  Private
router.patch('/:id', protect, async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            res.status(404).json({ message: 'Product not found' });
            return;
        }

        // Update functionality
        const updatedProduct = await Product.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true,
            }
        );

        res.status(200).json(updatedProduct);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
