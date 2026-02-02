const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const verifyFix = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB Connected to:', process.env.MONGO_URI);

        const collection = mongoose.connection.db.collection('products');
        const products = await collection.find({}).toArray();

        console.log(`Checking ${products.length} products...`);

        let brokenCount = 0;
        for (const product of products) {
            const rawSupplier = product.supplier;
            console.log(`Product: "${product.name}" | Supplier: ${JSON.stringify(rawSupplier)} (${typeof rawSupplier})`);

            if (rawSupplier === 'iStore') {
                console.log('!!! FOUND DATA INCONSISTENCY !!!');
                brokenCount++;
                
                // FORCE FIX AGAIN
                await collection.updateOne(
                    { _id: product._id },
                    { $unset: { supplier: "" } } // Unsetting the field entirely is safer than null sometimes
                );
                console.log('Forced $unset on supplier field.');
            }
        }

        if (brokenCount === 0) {
            console.log('All products appear valid (supplier is not "iStore").');
        } else {
            console.log(`Attempted to fix ${brokenCount} broken records.`);
        }

        process.exit();
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

verifyFix();
