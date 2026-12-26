/** One student's work for one course assignment. */
const mongoose = require('mongoose');

const submissionSchema = new mongoose.Schema({
    assignment: { type: mongoose.Schema.Types.ObjectId, ref: 'Assignment', required: true },
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    status: { type: String, enum: ['in-progress', 'submitted', 'graded'], default: 'in-progress' },
    attachments: [{ filename: String, url: String }],
    submittedAt: Date,
    grade: { type: String, trim: true, maxlength: 20 },
    feedback: { type: String, trim: true, maxlength: 2000 },
    gradedAt: Date
}, { timestamps: true });

submissionSchema.index({ assignment: 1, student: 1 }, { unique: true });
submissionSchema.index({ student: 1 });

module.exports = mongoose.model('Submission', submissionSchema);
