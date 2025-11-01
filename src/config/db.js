const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGODB_URI, {
            // Options that prevent deprecation warnings (Mongoose 6+)
            // useNewUrlParser: true,
            // useUnifiedTopology: true,
        });

        console.log(`MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        // --- CRITICAL CHANGE: Print Error and Exit Process ---
        console.error(`\n--- DATABASE CONNECTION ERROR ---\n`);
        console.error(error.message);
        console.error(`\n---------------------------------\n`);
        
        // Exit process with failure code
        process.exit(1); 
    }
};

module.exports = connectDB;
