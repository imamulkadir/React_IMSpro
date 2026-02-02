const express = require('express');
const router = express.Router();
const Company = require('../models/Company');
const { protect, adminOnly } = require('../middleware/authMiddleware');

// @desc    Get company profile
// @route   GET /api/company
// @access  Private
router.get('/', protect, async (req, res) => {
    try {
        // Return the first (and likely only) company document, or default
        let company = await Company.findOne();
        if (!company) {
            company = await Company.create({ name: 'My Company' });
        }
        res.json(company);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Update company profile
// @route   PUT /api/company
// @access  Private/Admin
router.put('/', protect, adminOnly, async (req, res) => {
    try {
        let company = await Company.findOne();
        
        if (!company) {
            company = new Company(req.body);
        } else {
            company.name = req.body.name || company.name;
            company.address = req.body.address || company.address;
            company.city = req.body.city || company.city;
            company.country = req.body.country || company.country;
            company.phone = req.body.phone || company.phone;
            company.email = req.body.email || company.email;
            company.website = req.body.website || company.website;
            company.logoUrl = req.body.logoUrl || company.logoUrl;
            company.tagline = req.body.tagline || company.tagline;
        }

        const updatedCompany = await company.save();
        res.json(updatedCompany);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
