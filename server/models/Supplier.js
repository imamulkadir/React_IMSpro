const mongoose = require('mongoose');

const supplierSchema = mongoose.Schema(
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
        email: {
            type: String,
            required: [true, 'Please add an email'],
            unique: true,
            trim: true,
        },
        phone: {
            type: String,
            required: [true, 'Please add a phone number'],
            default: '',
        },
        address: {
            type: String,
            required: [true, 'Please add an address'],
            default: '',
        },
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model('Supplier', supplierSchema);
