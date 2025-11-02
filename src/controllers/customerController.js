const Customer = require('../models/Customer'); // Corrected path to customerModel.js

// Helper function to get today's date in YYYY-MM-DD format
const getTodayDate = () => {
    // Using IST (Indian Standard Time) for reliable daily reset/tracking
    const options = { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' };
    const parts = new Intl.DateTimeFormat('en-CA', options).formatToParts(new Date());
    const { year, month, day } = Object.fromEntries(parts.map(p => [p.type, p.value]));
    return `${year}-${month}-${day}`;
};

// @route   POST /api/customers
// @desc    Add a new customer
exports.addCustomer = async (req, res) => {
    try {
        // MODIFIED: Added 'isWholesale'
        const { name, contact, shift, isWholesale, milkPrice, dailyQuantity } = req.body;

        const newCustomer = new Customer({
            name,
            contact,
            shift,
            isWholesale: isWholesale || false, // <-- NEW (default to false if not provided)
            milkPrice,
            dailyQuantity,
            deliveryHistory: [{
                date: getTodayDate(),
                received: false,
                quantityDelivered: 0
            }]
        });

        const customer = await newCustomer.save();
        res.status(201).json(customer);
    } catch (error) {
        console.error("Error adding customer:", error);
        res.status(400).json({ message: 'Failed to add customer', error: error.message });
    }
};

// @route   GET /api/customers
// @desc    Get all customers and ensure today's record exists
exports.getAllCustomers = async (req, res) => {
    try {
        const customers = await Customer.find().sort({ name: 1 });

        const todayDate = getTodayDate();
        let bulkOps = [];

        for (const customer of customers) {
            let todayEntry = customer.deliveryHistory.find(entry => entry.date === todayDate);
            if (!todayEntry) {
                bulkOps.push({
                    updateOne: {
                        filter: { _id: customer._id, 'deliveryHistory.date': { $ne: todayDate } },
                        update: {
                            $push: {
                                deliveryHistory: {
                                    date: todayDate,
                                    received: false,
                                    quantityDelivered: 0
                                }
                            }
                        }
                    }
                });
                // Also update the customer object in memory
                customer.deliveryHistory.push({ date: todayDate, received: false, quantityDelivered: 0 });
            }
        }

        if (bulkOps.length > 0) {
            await Customer.bulkWrite(bulkOps);
        }
        res.status(200).json(customers);
    } catch (error) {
        console.error("Error fetching all customers:", error);
        res.status(500).json({ message: 'Server Error fetching customers' });
    }
};

// @route   GET /api/customers/:id
// @desc    Get a single customer by their ID
exports.getCustomerById = async (req, res) => {
    try {
        const { id } = req.params;
        const customer = await Customer.findById(id);

        if (!customer) {
            return res.status(404).json({ message: 'Customer not found' });
        }
        
        const todayDate = getTodayDate();
        let todayEntry = customer.deliveryHistory.find(
            (entry) => entry.date === todayDate
        );

      if (!todayEntry) {
            // We push it to the object to be returned, but don't save here.
            customer.deliveryHistory.push({
                date: todayDate,
                received: false,
                quantityDelivered: 0
            });
        }

        res.status(200).json(customer);

source } catch (error) {
        console.error("Error fetching customer by ID:", error);
        res.status(500).json({ message: 'Server Error fetching customer' });
    }
};

// @route   PUT /api/customers/:id
// @desc    Update a customer's details
exports.updateCustomer = async (req, res) => {
    try {
        const { id } = req.params;
        const updates = req.body;

        // Ensure only allowed fields are updated
        // MODIFIED: Added 'isWholesale'
        const allowedUpdates = ['name', 'contact', 'milkPrice', 'dailyQuantity', 'shift', 'isWholesale'];
        const finalUpdates = {};
        allowedUpdates.forEach(key => {
            if (updates[key] !== undefined) {
                finalUpdates[key] = updates[key];
            }
        });

        // Handle 'isWholesale' checkbox (if it's not sent, it should be false)
     if (updates.isWholesale === undefined) {
            finalUpdates.isWholesale = false;
        }

        const customer = await Customer.findByIdAndUpdate(
            id,
            { $set: finalUpdates },
       { new: true, runValidators: true }
        );

        if (!customer) {
            return res.status(404).json({ message: 'Customer not found' });
        }

        res.status(200).json(customer);
    } catch (error) {
        console.error("Error updating customer:", error);
        res.status(400).json({ message: 'Failed to update customer', error: error.message });
    }
};

// @route   DELETE /api/customers/:id
// @desc    Delete a customer
exports.deleteCustomer = async (req, res) => {
    try {
        const { id } = req.params;
        const customer = await Customer.findByIdAndDelete(id);

        if (!customer) {
            return res.status(404).json({ message: 'Customer not found' });
        }

        res.status(200).json({ message: 'Customer deleted successfully' });
    } catch (error) {
        console.error("Error deleting customer:", error);
        res.status(500).json({ message: 'Server Error deleting customer' });
s }
};

// @route   PATCH /api/customers/delivery/:id
// @desc    Toggle the 'received' status for a customer's current day delivery
exports.toggleDeliveryStatus = async (req, res) => {
    try {
        const { id } = req.params;
        // MODIFIED: Get quantityDelivered from body
        const { received, quantityDelivered } = req.body; 
        const todayDate = getTodayDate();

        const customer = await Customer.findById(id);
        if (!customer) {
            return res.status(404).json({ message: 'Customer not found' });
        }

        let updatedEntry;

        // MODIFIED: Determine the final quantity
        const finalQuantity = received 
          ? (quantityDelivered !== undefined ? Number(quantityDelivered) : customer.dailyQuantity) 
          : 0;

        // Find existing entry index
        const todayEntryIndex = customer.deliveryHistory.findIndex(entry => entry.date === todayDate);

     if (todayEntryIndex > -1) {
            // Entry exists, update it
            customer.deliveryHistory[todayEntryIndex].received = received;
            customer.deliveryHistory[todayEntryIndex].quantityDelivered = finalQuantity;
            updatedEntry = customer.deliveryHistory[todayEntryIndex];
   } else {
            // Create new entry if it somehow doesn't exist
            updatedEntry = {
                date: todayDate,
                received: received,
                quantityDelivered: finalQuantity
         };
            customer.deliveryHistory.push(updatedEntry);
        }

        // Explicitly mark the array as modified for Mongoose to save changes to the array
        customer.markModified('deliveryHistory');
        await customer.save();

        res.status(200).json({
            message: 'Delivery status updated successfully',
            deliveryStatus: updatedEntry
        });

    } catch (error) {
      console.error("Error toggling delivery status:", error);
        res.status(500).json({ message: 'Server Error updating delivery status' });
    }
};

