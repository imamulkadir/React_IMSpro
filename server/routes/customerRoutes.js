const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { logActivity } = require('../middleware/activityLogger');
const Customer = require('../models/Customer');

// @desc    Get all customers
// @route   GET /api/customers
// @access  Private
router.get('/', protect, async (req, res) => {
    try {
        const customers = await Customer.find({}).sort('-createdAt');
        res.status(200).json(customers);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Get single customer
// @route   GET /api/customers/:id
// @access  Private
router.get('/:id', protect, async (req, res) => {
    try {
        const customer = await Customer.findById(req.params.id);
        if (!customer) {
            res.status(404);
            throw new Error('Customer not found');
        }
        res.status(200).json(customer);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Create a customer
// @route   POST /api/customers
// @access  Private
router.post('/', protect, logActivity('Customer'), async (req, res) => {
    const { name, email, phone, address } = req.body;

    if (!name || !email || !phone || !address) {
        res.status(400).json({ message: 'Please fill in all fields' });
        return;
    }

    try {
        const customer = await Customer.create({
            user: req.user.id,
            name,
            email,
            phone,
            address,
        });
        res.status(201).json(customer);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Delete customer
// @route   DELETE /api/customers/:id
// @access  Private
router.delete('/:id', protect, logActivity('Customer'), async (req, res) => {
    try {
        const customer = await Customer.findById(req.params.id);

        if (!customer) {
            res.status(404).json({ message: 'Customer not found' });
            return;
        }

        await customer.deleteOne();
        res.status(200).json({ message: 'Customer deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Update customer
// @route   PUT /api/customers/:id
// @access  Private
router.put('/:id', protect, logActivity('Customer'), async (req, res) => {
    try {
        const customer = await Customer.findById(req.params.id);

        if (!customer) {
            res.status(404).json({ message: 'Customer not found' });
            return;
        }

        const updatedCustomer = await Customer.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true,
            }
        );

        res.status(200).json(updatedCustomer);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Update customer (PATCH for backward compatibility)
// @route   PATCH /api/customers/:id
// @access  Private
router.patch('/:id', protect, logActivity('Customer'), async (req, res) => {
    try {
        const customer = await Customer.findById(req.params.id);

        if (!customer) {
            res.status(404).json({ message: 'Customer not found' });
            return;
        }

        const updatedCustomer = await Customer.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        res.status(200).json(updatedCustomer);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
