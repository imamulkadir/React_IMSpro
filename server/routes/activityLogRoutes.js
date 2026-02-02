const express = require('express');
const router = express.Router();
const ActivityLog = require('../models/ActivityLog');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const admin = adminOnly; // Alias for compatibility

// @route   GET /api/logs
// @desc    Get all activity logs (Admin only)
// @access  Private/Admin
router.get('/', protect, admin, async (req, res) => {
    try {
        const {
            page = 1,
            limit = 50,
            startDate,
            endDate,
            action,
            entity,
            user
        } = req.query;

        // Build filter
        const filter = {};

        if (startDate || endDate) {
            filter.createdAt = {};
            if (startDate) {
                filter.createdAt.$gte = new Date(startDate);
            }
            if (endDate) {
                const end = new Date(endDate);
                // Set to end of day to make it inclusive
                end.setHours(23, 59, 59, 999);
                filter.createdAt.$lte = end;
            }
        }

        if (action) filter.action = action;
        if (entity) filter.entity = entity;
        if (user) filter.user = user;

        // Calculate pagination
        const skip = (parseInt(page) - 1) * parseInt(limit);

        // Get logs with pagination
        const logs = await ActivityLog.find(filter)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(parseInt(limit))
            .populate('user', 'name email role');

        // Get total count
        const total = await ActivityLog.countDocuments(filter);

        res.json({
            logs,
            pagination: {
                total,
                page: parseInt(page),
                limit: parseInt(limit),
                pages: Math.ceil(total / parseInt(limit))
            }
        });
    } catch (error) {
        console.error('Error fetching activity logs:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   GET /api/logs/user/:userId
// @desc    Get logs for specific user
// @access  Private
router.get('/user/:userId', protect, async (req, res) => {
    try {
        // Users can only view their own logs unless they're admin
        if (req.user.id !== req.params.userId && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Access denied' });
        }

        const logs = await ActivityLog.find({ user: req.params.userId })
            .sort({ createdAt: -1 })
            .limit(100);

        res.json(logs);
    } catch (error) {
        console.error('Error fetching user logs:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   GET /api/logs/stats
// @desc    Get activity statistics
// @access  Private/Admin
router.get('/stats', protect, admin, async (req, res) => {
    try {
        const stats = await ActivityLog.aggregate([
            {
                $group: {
                    _id: '$action',
                    count: { $sum: 1 }
                }
            }
        ]);

        const entityStats = await ActivityLog.aggregate([
            {
                $group: {
                    _id: '$entity',
                    count: { $sum: 1 }
                }
            }
        ]);

        res.json({ actionStats: stats, entityStats });
    } catch (error) {
        console.error('Error fetching log stats:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   DELETE /api/logs/clear
// @desc    Clear old logs (older than 90 days)
// @access  Private/Admin
router.delete('/clear', protect, admin, async (req, res) => {
    try {
        const ninetyDaysAgo = new Date();
        ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);

        const result = await ActivityLog.deleteMany({
            createdAt: { $lt: ninetyDaysAgo }
        });

        res.json({ message: `Deleted ${result.deletedCount} old logs` });
    } catch (error) {
        console.error('Error clearing logs:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
