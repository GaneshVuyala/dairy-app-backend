const cron = require('node-cron');
// Use the correct path to your customer model
const Customer = require('../models/Customer'); 

// Helper function to get today's date in YYYY-MM-DD format
const getTodayDate = () => {
  return new Date().toISOString().split('T')[0];
};

/**
 * A scheduled job that runs every day at 4:00 AM.
 * It ensures that every customer has a delivery entry for the current day,
 * marked as 'Not Received' by default.
 */
const startDailyResetJob = () => {
  // Schedule to run every day at 4:00 AM
  cron.schedule('0 4 * * *', async () => {
    const todayDate = getTodayDate();
    console.log(`Running daily reset job for date: ${todayDate}`);

    try {
      // Find all customers
      const customers = await Customer.find({});
      if (!customers) {
        console.log('No customers found, skipping reset job.');
        return;
      }

      let operations = []; // To store bulk write operations

      // Loop through each customer
      for (const customer of customers) {
        // Check if an entry for today already exists
        const todayEntry = customer.deliveryHistory.find(
          (entry) => entry.date === todayDate
        );

        // If no entry exists, prepare an operation to create one
        if (!todayEntry) {
          operations.push({
            updateOne: {
              filter: { _id: customer._id },
              update: {
                $push: {
                  deliveryHistory: {
                    date: todayDate,
                    received: false,
                    quantityDelivered: 0,
                  },
                },
              },
            },
          });
        }
      }

      // If we have operations to perform, execute them in bulk
      if (operations.length > 0) {
        console.log(`Creating ${operations.length} new daily entries...`);
        await Customer.bulkWrite(operations);
        console.log('Daily reset job completed successfully.');
      } else {
        console.log('All customers already have entries for today.');
      }
    } catch (error) {
      console.error('Error during daily reset job:', error);
    }
  }, {
    // Settings to run in your server's timezone
    scheduled: true,
    timezone: "Asia/Kolkata" // Example: Indian Standard Time
  });

  console.log('Daily reset job scheduled to run at 4:00 AM (server time).');
};

// --- This is the most important line ---
// This exports the function so server.js can import and use it.
module.exports = {
  startDailyResetJob
};

