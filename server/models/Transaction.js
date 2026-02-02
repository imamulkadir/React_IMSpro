const mongoose = require('mongoose');

const transactionSchema = mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: 'User',
        },
        product: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: 'Product',
        },
        type: {
            type: String,
            required: [true, 'Please add a transaction type'],
            enum: ['IN', 'OUT'], // IN = Stock In (Purchase), OUT = Stock Out (Sale)
        },
        quantity: {
            type: Number,
            required: [true, 'Please add a quantity'],
            min: [1, 'Quantity must be at least 1'],
        },
        price: {
            type: Number,
            required: [true, 'Please add a price'], // Unit price at the time of transaction
        },
        totalAmount: {
            type: Number,
            required: true,
        },
        supplier: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Supplier',
            // Only required if type is IN? logic can handle this validation if needed
        },
        customer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Customer',
            // Only required if type is OUT?
        },
        description: {
            type: String,
            default: '',
        },
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model('Transaction', transactionSchema);
