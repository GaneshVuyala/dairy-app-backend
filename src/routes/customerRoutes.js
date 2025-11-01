const express = require('express');
const router = express.Router();
const customerController = require('../controllers/customerController');

// Define the delivery-specific route 
router.patch('/delivery/:id', customerController.toggleDeliveryStatus);

// Standard Customer CRUD Routes
router.route('/')
    .get(customerController.getAllCustomers)
    .post(customerController.addCustomer);

// --- NEW ROUTE ---
// NOTE: This MUST be defined *before* the '/:id' route to be matched correctly
router.get('/:id', customerController.getCustomerById);
// --- END OF NEW ROUTE ---

router.route('/:id')
    .put(customerController.updateCustomer)
    .delete(customerController.deleteCustomer);

module.exports = router;
