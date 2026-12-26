/** Counts each student's questions per day, so one person cannot use up the shared AI quota. */
const mongoose = require('mongoose');

const schema = new mongoose.Schema({
    _id: String, // userId|YYYY-MM-DD
    count: { type: Number, default: 0 },
    expiresAt: { type: Date, required: true }
});
schema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('AiUsage', schema);
