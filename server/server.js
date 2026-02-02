require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
console.log('Loading Routes...');
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/products', require('./routes/productRoutes'));
app.use('/api/suppliers', require('./routes/supplierRoutes'));
app.use('/api/customers', require('./routes/customerRoutes'));
app.use('/api/transactions', require('./routes/transactionRoutes'));
app.use('/api/stats', require('./routes/statsRoutes'));
app.use('/api/reports', require('./routes/reportRoutes'));
app.use('/api/search', require('./routes/searchRoutes'));
console.log('Registering /api/company...');
app.use('/api/company', require('./routes/companyRoutes'));
app.use('/api/logs', require('./routes/activityLogRoutes'));

// Database Connection
const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB Connected');
        seedAdmin();
    } catch (err) {
        console.error('MongoDB Connection Error:', err.message);
        console.log('Please make sure MongoDB is running locally on port 27017');
        process.exit(1); 
    }
};

connectDB();

const User = require('./models/User');

const seedAdmin = async () => {
    try {
        const adminEmail = process.env.ADMIN_EMAIL || 'admin@mail.com';
        const adminPassword = process.env.ADMIN_PASSWORD || 'admin1234';

        const adminExists = await User.findOne({ email: adminEmail });
        if (!adminExists) {
            const admin = new User({
                name: 'Super Admin',
                email: adminEmail,
                password: adminPassword, // Will be hashed by pre-save hook
                role: 'admin'
            });
            await admin.save();
            console.log(`Super Admin "${adminEmail}" created successfully`);
        } else {
            console.log('Super Admin already exists');
        }
    } catch (error) {
        console.error('Error seeding admin:', error);
    }
};

// Basic Route
app.get('/', (req, res) => {
    res.send('IMS Server is Running');
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    
    // DEBUG: Print all registered routes
    console.log('--- Registerd Routes ---');
    try {
        app._router.stack.forEach(function(r){
            if (r.route && r.route.path){
                console.log(r.route.path.toUpperCase() + ' ' + r.route.path);
            } else if (r.name === 'router'){
                const prefix = r.regexp.source.replace('^\\', '').replace('\\/?(?=\\/|$)', '').replace('(?i)', '');
                console.log('ROUTER: ' + prefix);
            }
        });
    } catch (e) {
        console.log('Error printing routes:', e.message);
    }
    console.log('------------------------');
});
