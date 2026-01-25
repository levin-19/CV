/**
 * Clear Database Script
 * Deletes all data from the database
 */

require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
const mongoose = require('mongoose');

const clearDatabase = async () => {
    try {
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ MongoDB Connected\n');

        console.log('🗑️  Clearing Database...\n');
        console.log('═══════════════════════════════════════\n');

        // Drop all collections
        const collections = await mongoose.connection.db.collections();
        
        for (let collection of collections) {
            await collection.drop();
            console.log(`✅ Dropped collection: ${collection.collectionName}`);
        }

        console.log('\n✅ Database cleared successfully!\n');

        // Close connection
        await mongoose.connection.close();
        console.log('🔌 Database connection closed');
        process.exit(0);

    } catch (error) {
        console.error('❌ Error:', error.message);
        await mongoose.connection.close();
        process.exit(1);
    }
};

clearDatabase();
