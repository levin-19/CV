/**
 * Database Configuration
 * Handles MongoDB connection using Mongoose
 */

const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        // MongoDB connection options
        const options = {
            // These options are no longer needed in Mongoose 6+
            // but included for compatibility with older versions
        };

        // Connect to MongoDB
        const conn = await mongoose.connect(process.env.MONGO_URI, options);

        console.log(`
    ╔═══════════════════════════════════════════╗
    ║   📦 MongoDB Connected Successfully!      ║
    ║   Host: ${conn.connection.host}                    
    ║   Database: ${conn.connection.name}                
    ╚═══════════════════════════════════════════╝
        `);

    } catch (error) {
        console.error('❌ MongoDB Connection Error:', error.message);
        
        // Exit process with failure
        process.exit(1);
    }
};

// Handle connection events
mongoose.connection.on('disconnected', () => {
    console.log('⚠️  MongoDB disconnected');
});

mongoose.connection.on('reconnected', () => {
    console.log('✅ MongoDB reconnected');
});

module.exports = connectDB;
