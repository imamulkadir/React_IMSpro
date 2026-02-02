const mongoose = require('mongoose');

const productSchema = mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: 'User',
        },
        name: {
            type: String,
            required: [true, 'Please add a name'],
            trim: true,
        },
        sku: {
            type: String,
            required: true,
            default: 'SKU',
            trim: true,
        },
        category: {
            type: String,
            required: [true, 'Please add a category'],
            trim: true,
        },
        quantity: {
            type: Number,
            required: [true, 'Please add a quantity'],
            default: 0,
        },
        price: {
            type: Number,
            required: [true, 'Please add a price'],
            default: 0,
        },
        description: {
            type: String,
            required: [true, 'Please add a description'],
            default: '',
        },
        image: {
            type: String,
            required: false,
            default: '',
        },
        supplier: {
            type: mongoose.Schema.Types.ObjectId,
            required: false,
            ref: 'Supplier',
        },
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model('Product', productSchema);
