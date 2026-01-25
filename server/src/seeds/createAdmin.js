/**
 * Admin Seed Script
 * Creates the initial Super Admin account
 * 
 * SECURITY PRINCIPLES:
 * 1. Only ONE admin exists in the system
 * 2. Admin is created manually via this script (not through API)
 * 3. No public admin registration endpoint
 * 4. Admin credentials stored with strongest hashing
 * 5. Admin account cannot be deleted through normal APIs
 * 
 * WHY THIS APPROACH:
 * - Prevents unauthorized admin creation
 * - Ensures system always has one authority figure
 * - Matches real-world university IT administration
 * - Admin creation is a privileged, one-time operation
 * 
 * USAGE:
 * node src/seeds/createAdmin.js
 */

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../../.env') });
const mongoose = require('mongoose');
const User = require('../models/User');
const { hashPassword } = require('../utils/passwordHelper');

/**
 * Admin Configuration
 * CHANGE THESE VALUES BEFORE FIRST RUN
 */
const ADMIN_CONFIG = {
    name: 'System Administrator',
    email: 'admin@coursevault.edu',
    password: '123456', // Must be changed after first login
    role: 'admin'
};

/**
 * Connect to MongoDB
 */
const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ MongoDB Connected');
    } catch (error) {
        console.error('❌ MongoDB Connection Failed:', error.message);
        process.exit(1);
    }
};

/**
 * Create Admin User
 */
const createAdmin = async () => {
    try {
        console.log('\n🔐 CourseVault Admin Creation Script\n');
        console.log('═══════════════════════════════════════\n');

        // Check if admin already exists
        const existingAdmin = await User.findOne({ role: 'admin' });
        
        if (existingAdmin) {
            console.log('⚠️  Admin already exists:');
            console.log(`   Name: ${existingAdmin.name}`);
            console.log(`   Email: ${existingAdmin.email}`);
            console.log(`   Created: ${existingAdmin.createdAt}\n`);
            console.log('❌ Cannot create multiple admins.');
            console.log('💡 To reset admin, manually delete from database first.\n');
            return;
        }

        // Hash password
        const hashedPassword = await hashPassword(ADMIN_CONFIG.password);

        // Create admin user
        const admin = await User.create({
            name: ADMIN_CONFIG.name,
            email: ADMIN_CONFIG.email,
            password: hashedPassword,
            role: 'admin',
            isActive: true,
            profileCompleted: true
        });

        console.log('✅ Admin Created Successfully!\n');
        console.log('═══════════════════════════════════════\n');
        console.log('Admin Details:');
        console.log(`   ID: ${admin._id}`);
        console.log(`   Name: ${admin.name}`);
        console.log(`   Email: ${admin.email}`);
        console.log(`   Role: ${admin.role}`);
        console.log(`   Status: ${admin.isActive ? 'Active' : 'Inactive'}`);
        console.log(`   Created: ${admin.createdAt}\n`);
        console.log('═══════════════════════════════════════\n');
        console.log('🔑 Login Credentials:');
        console.log(`   Email: ${ADMIN_CONFIG.email}`);
        console.log(`   Password: ${ADMIN_CONFIG.password}\n`);
        console.log('⚠️  IMPORTANT SECURITY NOTES:');
        console.log('   1. Change password immediately after first login');
        console.log('   2. Store credentials securely');
        console.log('   3. Never share admin access');
        console.log('   4. This is the ONLY admin account\n');

    } catch (error) {
        console.error('❌ Error creating admin:', error.message);
        
        if (error.code === 11000) {
            console.log('\n💡 Email already exists. Use a different email or delete existing user.\n');
        }
    }
};

/**
 * Main execution
 */
const run = async () => {
    await connectDB();
    await createAdmin();
    await mongoose.connection.close();
    console.log('🔌 Database connection closed\n');
};

// Execute script
run();
