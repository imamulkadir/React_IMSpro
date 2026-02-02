const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Product = require('../models/Product');

dotenv.config();

const checkStock = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB Connected');

        const products = await Product.find({});
        console.log(`Checking ${products.length} products...`);

        const lowStock = products.filter(item => item.quantity > 0 && item.quantity <= 5);
        const outOfStock = products.filter(item => item.quantity === 0);

        console.log('--- Low Stock Items (Qty 1-5) ---');
        lowStock.forEach(p => console.log(`${p.name}: ${p.quantity}`));

        console.log('\n--- Out of Stock Items (Qty 0) ---');
        outOfStock.forEach(p => console.log(`${p.name}: ${p.quantity}`));

        if (lowStock.length === 0 && outOfStock.length === 0) {
            console.log('\nNo alerts found by backend logic.');
        } else {
            console.log(`\nShould show ${lowStock.length + outOfStock.length} alerts.`);
        }

        process.exit();
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

checkStock();
