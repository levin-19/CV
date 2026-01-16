/**
 * Password Helper
 * Utility functions for password hashing and comparison
 */

const bcrypt = require('bcryptjs');

/**
 * Hash a plain text password
 * @param {String} password - Plain text password
 * @returns {String} - Hashed password
 */
const hashPassword = async (password) => {
    // Generate salt (random data added to password before hashing)
    const salt = await bcrypt.genSalt(10);
    
    // Hash the password with the salt
    return await bcrypt.hash(password, salt);
};

/**
 * Compare plain text password with hashed password
 * @param {String} enteredPassword - Plain text password from user
 * @param {String} hashedPassword - Hashed password from database
 * @returns {Boolean} - True if passwords match, false otherwise
 */
const comparePassword = async (enteredPassword, hashedPassword) => {
    return await bcrypt.compare(enteredPassword, hashedPassword);
};

module.exports = {
    hashPassword,
    comparePassword
};
