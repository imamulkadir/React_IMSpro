const ActivityLog = require('../models/ActivityLog');

// Helper function to create activity log
const createLog = async (req, action, entity, entityId = null, entityName = '', details = {}) => {
    try {
        const ipAddress = req.ip || req.connection.remoteAddress || '';
        const userAgent = req.get('user-agent') || '';

        await ActivityLog.create({
            user: req.user.id,
            userName: req.user.name,
            action,
            entity,
            entityId,
            entityName,
            details,
            ipAddress,
            userAgent
        });
    } catch (error) {
        console.error('Error creating activity log:', error);
        // Don't throw error - logging should not break the main operation
    }
};

// Middleware to automatically log actions
const logActivity = (entity) => {
    return async (req, res, next) => {
        // Store original json method
        const originalJson = res.json.bind(res);

        // Override json method to capture response
        res.json = function(data) {
            // Only log successful operations (2xx status codes)
            if (res.statusCode >= 200 && res.statusCode < 300) {
                let action = 'VIEW';
                let entityId = null;
                let entityName = '';
                let details = {};

                // Determine action based on HTTP method
                switch (req.method) {
                    case 'POST':
                        action = 'CREATE';
                        entityId = data._id || data.id;
                        entityName = data.name || data.email || '';
                        break;
                    case 'PUT':
                    case 'PATCH':
                        action = 'UPDATE';
                        entityId = req.params.id || data._id;
                        entityName = data.name || data.email || '';
                        break;
                    case 'DELETE':
                        action = 'DELETE';
                        entityId = req.params.id;
                        entityName = req.body.name || '';
                        break;
                }

                // Create log asynchronously (don't wait)
                if (req.user) {
                    createLog(req, action, entity, entityId, entityName, details);
                }
            }

            // Call original json method
            return originalJson(data);
        };

        next();
    };
};

module.exports = { createLog, logActivity };
