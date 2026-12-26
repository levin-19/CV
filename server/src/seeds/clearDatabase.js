/**
 * Clear Database Script
 * Deletes all data from the database
 */

require('dotenv').config({ path: require('path').join(__dirname, '../../../.env') });
const mongoose = require('mongoose');

// Your .env may point at the live database, so this needs an explicit flag
if (!process.argv.includes('--yes-delete-everything')) {
    console.error('This deletes ALL data in the database set by MONGO_URI. To continue, add --yes-delete-everything');
    process.exit(1);
}

const clearDatabase = async () => {
    try {
        // Connect to MongoDB
        await mongoose.connect(require('../config/db').getMongoUri());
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
