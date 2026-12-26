/**
 * Replaces the admin account, for example after losing its password.
 * Usage: set ADMIN_EMAIL and ADMIN_PASSWORD in .env, then: npm run seed:reset-admin
 */
require('dotenv').config({ path: require('path').join(__dirname, '../../../.env') });
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const AdminProfile = require('../models/AdminProfile');
const { hashPassword } = require('../utils/passwordHelper');

const run = async () => {
    const { ADMIN_EMAIL: email = 'admin@coursevault.edu', ADMIN_PASSWORD: password } = process.env;
    if (!password || password.length < 12) {
        throw new Error('Set ADMIN_PASSWORD (12 or more characters) in .env first.');
    }
    await connectDB();

    const holder = await User.findOne({ email: email.toLowerCase() });
    if (holder && holder.role !== 'admin') throw new Error(`${email} already belongs to a ${holder.role} account.`);

    const hashed = await hashPassword(password);
    await User.deleteMany({ role: 'admin' });
    await AdminProfile.deleteMany({});
    await User.create({ name: 'System Administrator', email, password: hashed, role: 'admin', profileCompleted: true });
    console.log(`Admin account reset. Log in as ${email} with ADMIN_PASSWORD.`);
};

run()
    .catch((error) => { console.error(error.message); process.exitCode = 1; })
    .finally(() => mongoose.disconnect());
