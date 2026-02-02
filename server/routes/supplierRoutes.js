const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { logActivity } = require('../middleware/activityLogger');
const Supplier = require('../models/Supplier');

// @desc    Get all suppliers
// @route   GET /api/suppliers
// @access  Private
router.get('/', protect, async (req, res) => {
    try {
        const suppliers = await Supplier.find({}).sort('-createdAt');
        res.status(200).json(suppliers);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Get single supplier
// @route   GET /api/suppliers/:id
// @access  Private
router.get('/:id', protect, async (req, res) => {
    try {
        const supplier = await Supplier.findById(req.params.id);
        if (!supplier) {
            res.status(404);
            throw new Error('Supplier not found');
        }
        res.status(200).json(supplier);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Create a supplier
// @route   POST /api/suppliers
// @access  Private
router.post('/', protect, logActivity('Supplier'), async (req, res) => {
    const { name, email, phone, address } = req.body;

    if (!name || !email || !phone || !address) {
        res.status(400).json({ message: 'Please fill in all fields' });
        return;
    }

    try {
        const supplier = await Supplier.create({
            user: req.user.id,
            name,
            email,
            phone,
            address,
        });
        res.status(201).json(supplier);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Delete supplier
// @route   DELETE /api/suppliers/:id
// @access  Private
router.delete('/:id', protect, logActivity('Supplier'), async (req, res) => {
    try {
        const supplier = await Supplier.findById(req.params.id);

        if (!supplier) {
            res.status(404).json({ message: 'Supplier not found' });
            return;
        }

        await supplier.deleteOne();
        res.status(200).json({ message: 'Supplier deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Update supplier
// @route   PUT /api/suppliers/:id
// @access  Private
router.put('/:id', protect, logActivity('Supplier'), async (req, res) => {
    try {
        const supplier = await Supplier.findById(req.params.id);

        if (!supplier) {
            res.status(404).json({ message: 'Supplier not found' });
            return;
        }

        const updatedSupplier = await Supplier.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true,
            }
        );

        res.status(200).json(updatedSupplier);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Update supplier (PATCH for backward compatibility)
// @route   PATCH /api/suppliers/:id
// @access  Private
router.patch('/:id', protect, logActivity('Supplier'), async (req, res) => {
    try {
        const supplier = await Supplier.findById(req.params.id);

        if (!supplier) {
            res.status(404).json({ message: 'Supplier not found' });
            return;
        }

        const updatedSupplier = await Supplier.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        res.status(200).json(updatedSupplier);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
