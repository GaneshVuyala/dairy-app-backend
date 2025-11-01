const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema({
  date: {
    type: Date,
    required: true,
    default: Date.now
  },
  // MODIFIED: Added 'Akshit' and 'Village counter'
  category: {
    type: String,
    required: [true, 'Expense category is required'],
    trim: true,
    enum: [
      'Petrol',
      'Cattle feed',
      'Labour',
      'Medicine',
      'Doctor fees',
      'Dry feed',
      'Akshit', // <-- NEW
      'Village counter', // <-- NEW
      'Other'
    ]
  },
  // REMOVED: The 'payee' field is no longer needed
  // payee: { ... }

  amount: {
    type: Number,
    required: [true, 'Expense amount is required'],
    min: [0, 'Amount cannot be negative']
  },
  
  // MODIFIED: This will now store the name for the 'Other' category
  description: {
    type: String,
    trim: true,
    // Make description required only if category is 'Other'
    required: function() { 
      return this.category === 'Other'; 
    },
    default: ''
  }
}, {
  timestamps: true // Adds createdAt and updatedAt
});

// Create the model, it will create a collection named 'expenses'
const Expense = mongoose.model('Expense', expenseSchema);

module.exports = Expense;

