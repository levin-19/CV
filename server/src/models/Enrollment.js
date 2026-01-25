/**
 * Enrollment Model
 * Manages student course enrollments with approval workflow
 */

const mongoose = require('mongoose');

const enrollmentSchema = new mongoose.Schema({
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'Student is required']
    },
    course: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Course',
        required: [true, 'Course is required']
    },
    status: {
        type: String,
        enum: ['pending', 'approved', 'rejected'],
        default: 'pending'
    },
    enrollmentDate: {
        type: Date,
        default: Date.now
    },
    approvedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
    },
    approvalDate: {
        type: Date,
        default: null
    },
    rejectionReason: {
        type: String,
        trim: true,
        default: null
    },
    grade: {
        type: String,
        enum: ['A+', 'A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'C-', 'D', 'F', 'I', 'W', null],
        default: null
    },
    attendance: {
        type: Number,
        min: 0,
        max: 100,
        default: 0
    }
}, {
    timestamps: true
});

// Compound index to prevent duplicate enrollments
enrollmentSchema.index({ student: 1, course: 1 }, { unique: true });

// Indexes for queries
enrollmentSchema.index({ student: 1, status: 1 });
enrollmentSchema.index({ course: 1, status: 1 });
enrollmentSchema.index({ status: 1 });
enrollmentSchema.index({ enrollmentDate: -1 });

// Instance method to approve enrollment
enrollmentSchema.methods.approve = async function(adminId) {
    // Check seat availability before approval
    const Course = mongoose.model('Course');
    const course = await Course.findById(this.course);
    
    if (!course) {
        throw new Error('Course not found');
    }
    
    // Check if course has reached capacity
    if (course.capacity || course.maxStudents) {
        const maxStudents = course.capacity || course.maxStudents;
        const approvedCount = await this.constructor.countDocuments({
            course: this.course,
            status: 'approved'
        });
        
        if (approvedCount >= maxStudents) {
            throw new Error('Course has reached maximum enrollment capacity. Cannot approve enrollment.');
        }
    }
    
    this.status = 'approved';
    this.approvedBy = adminId;
    this.approvalDate = new Date();
    this.rejectionReason = null;
    return this.save();
};

// Instance method to reject enrollment
enrollmentSchema.methods.reject = function(adminId, reason) {
    this.status = 'rejected';
    this.approvedBy = adminId;
    this.approvalDate = new Date();
    this.rejectionReason = reason;
    return this.save();
};

// Static method to get student's approved courses
enrollmentSchema.statics.getApprovedCourses = function(studentId) {
    return this.find({ student: studentId, status: 'approved' })
        .populate('course')
        .sort({ enrollmentDate: -1 });
};

// Static method to get course enrollments
enrollmentSchema.statics.getCourseEnrollments = function(courseId, status = null) {
    const query = { course: courseId };
    if (status) query.status = status;
    
    return this.find(query)
        .populate('student', 'name email')
        .sort({ enrollmentDate: -1 });
};

module.exports = mongoose.model('Enrollment', enrollmentSchema);
