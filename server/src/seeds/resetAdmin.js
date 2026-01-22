/**
 * Reset Admin Script
 * Deletes existing admin and creates a new one
 */

require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
const mongoose = require('mongoose');
const User = require('../models/User');
const AdminProfile = require('../models/AdminProfile');

const resetAdmin = async () => {
    try {
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ MongoDB Connected\n');

        console.log('🔄 Resetting Admin Account...\n');
        console.log('═══════════════════════════════════════\n');

        // Delete existing admin user
        const deletedUser = await User.deleteMany({ role: 'admin' });
        console.log(`🗑️  Deleted ${deletedUser.deletedCount} admin user(s)`);

        // Delete existing admin profiles
        const deletedProfiles = await AdminProfile.deleteMany({});
        console.log(`🗑️  Deleted ${deletedProfiles.deletedCount} admin profile(s)\n`);

        // Create new admin
        const admin = await User.create({
            name: 'Admin User',
            email: 'admin@coursevault.edu',
            password: 'Admin@2026Secure!',
            role: 'admin',
            isActive: true
        });

        console.log('✅ New Admin Created Successfully!\n');
        console.log('═══════════════════════════════════════\n');
        console.log('📧 Email: admin@coursevault.edu');
        console.log('🔑 Password: Admin@2026Secure!');
        console.log('🛡️  Role: Super Admin\n');
        console.log('⚠️  IMPORTANT: Change password after first login\n');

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

resetAdmin();
