const LoginAttempt = require('../models/LoginAttempt');

const WINDOW_MS = 15 * 60 * 1000;
const MAX_PER_ACCOUNT = 8;  // wrong passwords for one account from one address
const MAX_PER_ADDRESS = 100; // generous, because a whole campus can share one address

const keys = (email, ip) => {
    const window = Math.floor(Date.now() / WINDOW_MS);
    return { account: `a|${email}|${ip}|${window}`, address: `i|${ip}|${window}` };
};

const add = (key) => LoginAttempt.findOneAndUpdate(
    { _id: key },
    { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date(Date.now() + 2 * WINDOW_MS) } },
    { upsert: true, returnDocument: 'after' }
);

/** Counts the attempt before the password is checked, so parallel guesses cannot slip through. */
const isBlocked = async (email, ip) => {
    const { account, address } = keys(email, ip);
    const [current, fromAddress] = await Promise.all([add(account), LoginAttempt.findById(address)]);
    return current.count > MAX_PER_ACCOUNT || (fromAddress?.count || 0) >= MAX_PER_ADDRESS;
};

const recordFailure = (email, ip) => add(keys(email, ip).address);
const recordSuccess = (email, ip) => LoginAttempt.deleteOne({ _id: keys(email, ip).account });

module.exports = { isBlocked, recordFailure, recordSuccess, MAX_PER_ACCOUNT };
