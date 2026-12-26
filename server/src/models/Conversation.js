/** One student's chat with the assistant. Only its owner can ever read it. */
const mongoose = require('mongoose');

const conversationSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, maxlength: 80 },
    messages: [{
        _id: false,
        role: { type: String, enum: ['user', 'assistant'], required: true },
        content: { type: String, required: true },
        sources: [{ _id: false, n: Number, label: String, url: String }],
        createdAt: { type: Date, default: Date.now }
    }]
}, { timestamps: true });

conversationSchema.index({ user: 1, updatedAt: -1 });

module.exports = mongoose.model('Conversation', conversationSchema);
