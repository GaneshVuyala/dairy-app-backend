// Load environment variables from .env file
require('dotenv').config(); 
const cronService = require('./src/services/cronService'); // Import cron service

const express = require('express');
const cors = require('cors');
const connectDB = require('./src/config/db');

// --- Import Routes Here ---
const customerRoutes = require('./src/routes/customerRoutes'); 
const expenseRoutes = require('./src/routes/expenseRoutes'); // <-- NEW: Import expense routes

// --- Configuration ---
const PORT = process.env.PORT || 5000;
const app = express();

// --- Middlewares ---
app.use(cors()); 
app.use(express.json()); 

// --- Database Connection ---
connectDB();

// --- Start Scheduled Jobs ---
cronService.startDailyResetJob(); // Start the daily reset job

// --- Routes Setup ---
app.get('/', (req, res) => {
    res.send('Dairy App API is Running!');
});

// Use the customer routes
app.use('/api/customers', customerRoutes);

// Use the expense routes
app.use('/api/expenses', expenseRoutes); // <-- NEW: Use expense routes

// --- Server Startup ---
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`Access at: http://localhost:${PORT}`);
});

