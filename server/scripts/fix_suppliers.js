const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const fixSuppliers = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB Connected');

        // Access native collection to bypass Mongoose schema casting
        const collection = mongoose.connection.db.collection('products');
        const products = await collection.find({}).toArray();

        console.log(`Found ${products.length} products (raw).`);

        let count = 0;
        for (const product of products) {
            const rawSupplier = product.supplier;
            console.log(`Product: ${product.name}, Supplier: ${rawSupplier} (${typeof rawSupplier})`);

            // Check if it's a string and NOT a valid ObjectId (24 char hex)
            const isInvalid = typeof rawSupplier === 'string' && !/^[0-9a-fA-F]{24}$/.test(rawSupplier);

            if (isInvalid) {
                console.log(`Fixing legacy supplier: "${rawSupplier}" -> null`);
                
                await collection.updateOne(
                    { _id: product._id },
                    { $set: { supplier: null } }
                );
                count++;
            }
        }

        console.log(`Fixed ${count} products.`);
        process.exit();

    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

fixSuppliers();
