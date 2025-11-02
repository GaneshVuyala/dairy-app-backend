const mongoose = require('mongoose');

// --- 1. Embedded Schema for Daily Delivery Status ---
const deliverySchema = new mongoose.Schema({
    // Store the date as a String (YYYY-MM-DD)
    date: {
        type: String, 
        required: true,
    },
    // The core tracking status: true = Received, false = Not Received
    received: {
        type: Boolean,
        required: true,
        default: false,
    },
    // Optional: To log the quantity delivered on that specific day
    quantityDelivered: {
        type: Number,
        default: 0,
    }
}, { _id: false }); // We don't need Mongoose IDs for every daily entry

// --- 2. Main Customer Schema ---
const customerSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Customer name is required'],
        trim: true,
    },
    contact: {
        type: String,
        required: false, // Optional, but useful
        trim: true,
    },
    shift: {
        type: String,
        required: [true, 'Shift (Morning/Evening) is required'],
        enum: ['Morning', 'Evening']
    },
    // --- NEW FIELD ---
    isWholesale: {
      type: Boolean,
      default: false
    },
    // --- END OF NEW FIELD ---
    milkPrice: {
        type: Number,
        required: [true, 'Milk price is required'],
        min: [1, 'Price must be greater than 0'],
    },
    dailyQuantity: {
        type: Number,
        required: [true, 'Daily quantity is required'],
        min: [0.5, 'Quantity must be at least 0.5 liters'],
    },
    deliveryHistory: [deliverySchema],
}, {
    timestamps: true // Adds createdAt and updatedAt fields
});

// --- 3. Model Creation and Export ---
// Use 'dairycustomers' as the collection name
const Customer = mongoose.model('Customer', customerSchema, 'dairycustomers');

module.exports = Customer;

