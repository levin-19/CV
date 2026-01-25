/**
 * Course Model
 * Represents academic courses with faculty assignments
 */

const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
    courseCode: {
        type: String,
        required: [true, 'Course code is required'],
        unique: true,
        uppercase: true,
        trim: true,
        index: true
    },
    courseName: {
        type: String,
        required: [true, 'Course name is required'],
        trim: true
    },
    description: {
        type: String,
        trim: true
    },
    department: {
        type: String,
        required: [true, 'Department is required'],
        trim: true
    },
    credits: {
        type: Number,
        required: [true, 'Credits are required'],
        min: 1,
        max: 10
    },
    semester: {
        type: String,
        enum: ['Fall', 'Spring', 'Summer', 'Winter'],
        required: [true, 'Semester is required']
    },
    year: {
        type: Number,
        required: [true, 'Year is required']
    },
    faculty: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'Faculty assignment is required']
    },
    enrollmentStatus: {
        type: String,
        enum: ['open', 'closed', 'restricted'],
        default: 'open'
    },
    maxStudents: {
        type: Number,
        default: null // null means unlimited
    },
    prerequisites: [{
        type: String,
        trim: true
    }],
    syllabus: {
        type: String,
        trim: true
    },
    isActive: {
        type: Boolean,
        default: true
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, {
    timestamps: true
});

// Indexes
courseSchema.index({ courseCode: 1 });
courseSchema.index({ faculty: 1 });
courseSchema.index({ department: 1 });
courseSchema.index({ enrollmentStatus: 1 });
courseSchema.index({ isActive: 1 });

// Virtual for enrolled students count
courseSchema.virtual('enrolledCount', {
    ref: 'Enrollment',
    localField: '_id',
    foreignField: 'course',
    count: true,
    match: { status: 'approved' }
});

// Instance method to check if enrollment is allowed
courseSchema.methods.canEnroll = function() {
    if (this.enrollmentStatus !== 'open') return false;
    if (!this.isActive) return false;
    // Check max students if set (would need to populate enrolledCount)
    return true;
};

module.exports = mongoose.model('Course', courseSchema);
