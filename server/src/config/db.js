/**
 * Database connection.
 *
 * Serverless functions reuse a warm process between requests, so the connection
 * promise is cached and shared. A failed attempt is cleared so the next request retries.
 */
const mongoose = require('mongoose');

let pending = null;

const getMongoUri = () => process.env.MONGO_URI || process.env.MONGODB_URI;

const connectDB = async () => {
    if (mongoose.connection.readyState === 1) return mongoose.connection;
    if (!pending) {
        const uri = getMongoUri();
        if (!uri) throw new Error('MONGO_URI is not set');
        pending = mongoose
            .connect(uri, { serverSelectionTimeoutMS: 8000, maxPoolSize: 10 })
            .finally(() => { pending = null; });
    }
    await pending;
    return mongoose.connection;
};

module.exports = connectDB;
module.exports.getMongoUri = getMongoUri;
