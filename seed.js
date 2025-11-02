const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Customer = require('./src/models/Customer'); // Ensure this path is correct
const connectDB = require('./src/config/db');

dotenv.config();

// Helper function to get a date string X days ago
const getDateAgo = (days) => {
    const date = new Date();
    date.setDate(date.getDate() - days);
    // Using IST (Indian Standard Time)
    const options = { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' };
    const parts = new Intl.DateTimeFormat('en-CA', options).formatToParts(date);
    const { year, month, day } = Object.fromEntries(parts.map(p => [p.type, p.value]));
    return `${year}-${month}-${day}`;
};

// --- DUMMY CUSTOMER DATA (MODIFIED) ---
const dummyCustomers = [
  {
    name: 'Ganesh Kumar',
    contact: '9876543210',
    shift: 'Morning', 
    isWholesale: false, // <-- NEW
    milkPrice: 75,
    dailyQuantity: 2.5,
  },
  {
    name: 'Priya Sharma',
    contact: '9876543211',
    shift: 'Evening', 
    isWholesale: false, // <-- NEW
    milkPrice: 80,
    dailyQuantity: 1.5,
  },
  {
    name: 'Arjun Reddy',
    contact: '9876543212',
    shift: 'Morning', 
    isWholesale: false, // <-- NEW
    milkPrice: 75,
    dailyQuantity: 3,
  },
  {
    name: 'Sita Iyer',
    contact: '9876543213',
    shift: 'Evening', 
    isWholesale: false, // <-- NEW
    milkPrice: 80,
    dailyQuantity: 1,
  },
  {
    name: 'Vikram Singh',
    contact: '9876543214',
    shift: 'Morning', 
    isWholesale: false, // <-- NEW
    milkPrice: 75,
    dailyQuantity: 2,
  },
  // --- Wholesale Customers ---
  {
    name: 'Akshit',
    contact: '9123456780',
    shift: 'Morning', 
    isWholesale: true, // <-- NEW
    milkPrice: 70,
    dailyQuantity: 25,
  },
  {
    name: 'Village counter',
    contact: '9123456781',
    shift: 'Evening', 
    isWholesale: true, // <-- NEW
    milkPrice: 70,
    dailyQuantity: 30,
  },
];
// --- END OF DUMMY DATA ---

// Function to create a realistic delivery history
const createHistory = (dailyQuantity) => {
  const history = [];
  // Create 60 days of history
  for (let i = 0; i < 60; i++) {
    const date = getDateAgo(i);
    // Simulate 90% delivery rate
    const received = Math.random() < 0.9; 
    let quantityDelivered = 0;

    if (received) {
      // Simulate occasional quantity changes (+/- 0.5 Ltr)
      const variance = Math.random() < 0.1 ? (Math.random() > 0.5 ? 0.5 : -0.5) : 0;
      quantityDelivered = dailyQuantity + variance;
      // Ensure quantity is not below 0.5
      if (quantityDelivered < 0.5) quantityDelivered = 0.5;
    }

    history.push({
      date: date,
      received: received,
      quantityDelivered: received ? quantityDelivered : 0,
    });
  }
  return history.reverse(); // Store oldest first
};

const importData = async () => {
  try {
    console.log('Importing data...');
    await connectDB();

    // Clear existing data
    await Customer.deleteMany();
    console.log('Data Destroyed...');

    // Add delivery history to each customer
    const customersWithHistory = dummyCustomers.map(customer => {
      return {
        ...customer,
        deliveryHistory: createHistory(customer.dailyQuantity),
   };
    });

    // Insert into database
    await Customer.insertMany(customersWithHistory);
    console.log('Dummy Data Imported!');
    process.exit();
  } catch (error) {
    console.error(`Error importing data: ${error.message}`);
    process.exit(1);
  }
};

const destroyData = async () => {
  try {
    console.log('Destroying data...');
    await connectDB();
    await Customer.deleteMany();
    console.log('Data Destroyed!');
    process.exit();
  } catch (error) {
    console.error(`Error destroying data: ${error.message}`);
    process.exit(1);
  }
};

// Check for command line arguments
if (process.argv[2] === '-d') {
  destroyData();
} else {
  importData();
}


