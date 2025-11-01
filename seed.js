// Load .env variables
require('dotenv').config();

const mongoose = require('mongoose');
const connectDB = require('./src/config/db');
const Customer = require('./src/models/Customer');

// --- Configuration ---

// 1. Define Dummy Customers
const dummyCustomers = [
  {
    name: 'Ganesh Kumar',
    contact: '9876543210',
    milkPrice: 58,
    dailyQuantity: 1.5,
  },
  {
    name: 'Priya Sharma',
    contact: '9123456789',
    milkPrice: 60,
    dailyQuantity: 1.0,
  },
  {
    name: 'Deepak Singh',
    contact: '9988776655',
    milkPrice: 58,
    dailyQuantity: 2.0,
  },
  {
    name: 'Anjali Rao',
    contact: '9001122334',
    milkPrice: 58,
    dailyQuantity: 0.5,
  },
  {
    name: 'Vikram Reddy',
    contact: '9550055001',
    milkPrice: 60,
    dailyQuantity: 1.0,
  },
];

// 2. Helper function to get a date string (YYYY-MM-DD)
const getFormattedDate = (date) => {
  return date.toISOString().split('T')[0];
};

// 3. Helper function to generate a random delivery history
const generateDummyHistory = (dailyQuantity) => {
  const history = [];
  const today = new Date();
  const daysToGenerate = 60; // Generate data for the last 60 days

  for (let i = 0; i <= daysToGenerate; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() - i);
    const dateString = getFormattedDate(date);

    // Simulate random deliveries (approx. 90% received)
    const received = Math.random() < 0.9; 
    
    history.push({
      date: dateString,
      received: received,
      quantityDelivered: received ? dailyQuantity : 0,
    });
  }
  return history;
};


// --- Seeder Functions ---

// Function to IMPORT data
const importData = async () => {
  try {
    // 1. Clear existing data
    await Customer.deleteMany();
    console.log('Data Destroyed...');

    // 2. Prepare new data with history
    const customersWithHistory = dummyCustomers.map(customer => {
      return {
        ...customer,
        deliveryHistory: generateDummyHistory(customer.dailyQuantity)
      };
    });

    // 3. Insert new data
    await Customer.insertMany(customersWithHistory);
    console.log('Dummy Data Imported!');
    process.exit();
  } catch (error) {
    console.error(`Error importing data: ${error.message}`);
    process.exit(1);
  }
};

// Function to DESTROY data
const deleteData = async () => {
  try {
    await Customer.deleteMany();
    console.log('Data Destroyed!');
    process.exit();
  } catch (error) {
    console.error(`Error deleting data: ${error.message}`);
    process.exit(1);
  }
};

// --- Execution Logic ---

// Connect to DB
connectDB();

// Check command-line arguments to decide whether to import or destroy
if (process.argv[2] === '-d') {
  console.log('Destroying data...');
  deleteData();
} else {
  console.log('Importing data...');
  importData();
}
