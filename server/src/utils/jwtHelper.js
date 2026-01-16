/**
 * JWT Helper
 * Utility functions for JWT token generation and verification
 */

const jwt = require('jsonwebtoken');

/**
 * Generate JWT token
 * @param {String} userId - User ID to encode in token
 * @returns {String} - JWT token
 */
const generateToken = (userId) => {
    return jwt.sign(
        { id: userId },                          // Payload (data to encode)
        process.env.JWT_SECRET,                  // Secret key
        { expiresIn: process.env.JWT_EXPIRE || '30d' } // Token expiration
    );
};

/**
 * Verify JWT token
 * @param {String} token - JWT token to verify
 * @returns {Object} - Decoded token payload
 */
const verifyToken = (token) => {
    try {
        return jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
        throw new Error('Invalid or expired token');
    }
};

module.exports = {
    generateToken,
    verifyToken
};
