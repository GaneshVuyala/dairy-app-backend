const mongoose = require('mongoose');

// --- 1. Embedded Schema for Daily Delivery Status ---
const deliverySchema = new mongoose.Schema({
    // Store the date as a String (YYYY-MM-DD)
    date: {
        type: String, 
        required: true,
        //
        // --- THIS IS THE FIX ---
        // The 'unique: true' line that was here has been REMOVED.
        // This line was causing the E11000 error because it
        // tried to make the date unique across ALL customers,
        // not just for one customer's history.
        // Our controller logic already prevents duplicate date
        // entries for a single customer, so this is safe to remove.
        //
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
    // Milk price per liter for this specific customer (allows for custom rates)
    milkPrice: {
        type: Number,
        required: [true, 'Milk price is required'],
        min: [1, 'Price must be greater than 0'],
    },
    // Default quantity (in litres) to be delivered daily
    dailyQuantity: {
        type: Number,
        required: [true, 'Daily quantity is required'],
        min: [0.5, 'Quantity must be at least 0.5 liters'],
    },
    // The embedded array for tracking deliveries
    deliveryHistory: [deliverySchema],
}, {
    timestamps: true // Adds createdAt and updatedAt fields
});

// --- 3. Model Creation and Export ---
const Customer = mongoose.model('Customer', customerSchema);

module.exports = Customer;
