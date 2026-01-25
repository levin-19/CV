/**
 * Enrollment Controller
 * Handles student enrollment operations and admin approval workflow
 */

const Enrollment = require('../models/Enrollment');
const Course = require('../models/Course');
const Assignment = require('../models/Assignment');
const Exam = require('../models/Exam');

// @desc    Student enrolls in a course
// @route   POST /api/enrollments
// @access  Student only
exports.enrollInCourse = async (req, res) => {
    try {
        const { courseId } = req.body;
        const studentId = req.user._id;

        // Verify course exists
        const course = await Course.findById(courseId);
        if (!course) {
            return res.status(404).json({
                success: false,
                message: 'Course not found'
            });
        }

        // Check if course is active and open for enrollment
        if (!course.isActive) {
            return res.status(400).json({
                success: false,
                message: 'Course is not active'
            });
        }

        if (course.enrollmentStatus === 'closed') {
            return res.status(400).json({
                success: false,
                message: 'Course enrollment is closed'
            });
        }

        // Check if student is already enrolled
        const existingEnrollment = await Enrollment.findOne({
            student: studentId,
            course: courseId
        });

        if (existingEnrollment) {
            return res.status(400).json({
                success: false,
                message: `You are already enrolled with status: ${existingEnrollment.status}`
            });
        }

        // Check max students limit
        if (course.maxStudents) {
            const approvedCount = await Enrollment.countDocuments({
                course: courseId,
                status: 'approved'
            });

            if (approvedCount >= course.maxStudents) {
                return res.status(400).json({
                    success: false,
                    message: 'Course has reached maximum enrollment capacity'
                });
            }
        }

        // Create enrollment
        const enrollment = await Enrollment.create({
            student: studentId,
            course: courseId,
            status: 'pending'
        });

        await enrollment.populate([
            { path: 'course', select: 'courseCode courseName department' },
            { path: 'student', select: 'name email' }
        ]);

        res.status(201).json({
            success: true,
            message: 'Enrollment request submitted successfully. Awaiting admin approval.',
            data: enrollment
        });
    } catch (error) {
        console.error('Enroll in course error:', error);
        
        // Handle duplicate enrollment error
        if (error.code === 11000) {
            return res.status(400).json({
                success: false,
                message: 'You are already enrolled in this course'
            });
        }

        res.status(500).json({
            success: false,
            message: error.message || 'Server error'
        });
    }
};

// @desc    Get student's enrollments
// @route   GET /api/enrollments/my-enrollments
// @access  Student only
exports.getMyEnrollments = async (req, res) => {
    try {
        const { status } = req.query;
        const filter = { student: req.user._id };
        
        if (status) filter.status = status;

        const enrollments = await Enrollment.find(filter)
            .populate('course')
            .populate('approvedBy', 'name')
            .sort({ enrollmentDate: -1 });

        res.json({
            success: true,
            count: enrollments.length,
            data: enrollments
        });
    } catch (error) {
        console.error('Get my enrollments error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Server error'
        });
    }
};

// @desc    Get all enrollments (admin view)
// @route   GET /api/enrollments
// @access  Admin only
exports.getAllEnrollments = async (req, res) => {
    try {
        const { status, courseId, studentId } = req.query;
        const filter = {};

        if (status) filter.status = status;
        if (courseId) filter.course = courseId;
        if (studentId) filter.student = studentId;

        const enrollments = await Enrollment.find(filter)
            .populate('student', 'name email rollNumber')
            .populate('course', 'courseCode courseName department semester year')
            .populate('approvedBy', 'name')
            .sort({ enrollmentDate: -1 });

        res.json({
            success: true,
            count: enrollments.length,
            data: enrollments
        });
    } catch (error) {
        console.error('Get all enrollments error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Server error'
        });
    }
};

// @desc    Get enrollments for a specific course
// @route   GET /api/enrollments/course/:courseId
// @access  Admin, Faculty (own courses only)
exports.getCourseEnrollments = async (req, res) => {
    try {
        const { courseId } = req.params;
        const { status } = req.query;

        // Verify course exists
        const course = await Course.findById(courseId);
        if (!course) {
            return res.status(404).json({
                success: false,
                message: 'Course not found'
            });
        }

        // Faculty can only view their own course enrollments
        if (req.user.role === 'faculty' && course.faculty.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'Access denied'
            });
        }

        const filter = { course: courseId };
        if (status) filter.status = status;

        const enrollments = await Enrollment.find(filter)
            .populate('student', 'name email rollNumber')
            .populate('approvedBy', 'name')
            .sort({ enrollmentDate: -1 });

        res.json({
            success: true,
            count: enrollments.length,
            data: enrollments
        });
    } catch (error) {
        console.error('Get course enrollments error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Server error'
        });
    }
};

// @desc    Approve enrollment
// @route   PUT /api/enrollments/:id/approve
// @access  Admin only
exports.approveEnrollment = async (req, res) => {
    try {
        const enrollment = await Enrollment.findById(req.params.id);

        if (!enrollment) {
            return res.status(404).json({
                success: false,
                message: 'Enrollment not found'
            });
        }

        if (enrollment.status === 'approved') {
            return res.status(400).json({
                success: false,
                message: 'Enrollment is already approved'
            });
        }

        // Attempt to approve - will check seat availability
        await enrollment.approve(req.user._id);
        await enrollment.populate([
            { path: 'student', select: 'name email' },
            { path: 'course', select: 'courseCode courseName' },
            { path: 'approvedBy', select: 'name' }
        ]);

        res.json({
            success: true,
            message: 'Enrollment approved successfully',
            data: enrollment
        });
    } catch (error) {
        console.error('Approve enrollment error:', error);
        
        // Return specific error message for seat availability issues
        if (error.message.includes('capacity')) {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }
        
        res.status(500).json({
            success: false,
            message: error.message || 'Server error'
        });
    }
};

// @desc    Reject enrollment
// @route   PUT /api/enrollments/:id/reject
// @access  Admin only
exports.rejectEnrollment = async (req, res) => {
    try {
        const { reason } = req.body;
        const enrollment = await Enrollment.findById(req.params.id);

        if (!enrollment) {
            return res.status(404).json({
                success: false,
                message: 'Enrollment not found'
            });
        }

        if (enrollment.status === 'rejected') {
            return res.status(400).json({
                success: false,
                message: 'Enrollment is already rejected'
            });
        }

        await enrollment.reject(req.user._id, reason);
        await enrollment.populate([
            { path: 'student', select: 'name email' },
            { path: 'course', select: 'courseCode courseName' },
            { path: 'approvedBy', select: 'name' }
        ]);

        res.json({
            success: true,
            message: 'Enrollment rejected',
            data: enrollment
        });
    } catch (error) {
        console.error('Reject enrollment error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Server error'
        });
    }
};

// @desc    Remove student from course
// @route   DELETE /api/enrollments/:id
// @access  Admin only
exports.removeEnrollment = async (req, res) => {
    try {
        const enrollment = await Enrollment.findById(req.params.id);

        if (!enrollment) {
            return res.status(404).json({
                success: false,
                message: 'Enrollment not found'
            });
        }

        await enrollment.deleteOne();

        res.json({
            success: true,
            message: 'Student removed from course successfully'
        });
    } catch (error) {
        console.error('Remove enrollment error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Server error'
        });
    }
};

// @desc    Get pending tasks for student
// @route   GET /api/enrollments/pending-tasks
// @access  Student only
exports.getPendingTasks = async (req, res) => {
    try {
        // Get approved enrollments
        const approvedEnrollments = await Enrollment.find({
            student: req.user._id,
            status: 'approved'
        }).select('course');

        const courseIds = approvedEnrollments.map(e => e.course);

        if (courseIds.length === 0) {
            return res.json({
                success: true,
                data: {
                    assignments: [],
                    exams: [],
                    totalPending: 0
                }
            });
        }

        // Get pending assignments (not submitted)
        const assignments = await Assignment.find({
            course: { $in: courseIds },
            dueDate: { $gte: new Date() }
        })
        .populate('course', 'courseCode courseName')
        .sort({ dueDate: 1 })
        .limit(10);

        // Filter out submitted assignments
        // Note: You might want to add a Submission model to track this properly
        const pendingAssignments = assignments.map(a => ({
            _id: a._id,
            title: a.title,
            course: a.course,
            dueDate: a.dueDate,
            type: 'assignment'
        }));

        // Get upcoming exams
        const exams = await Exam.find({
            course: { $in: courseIds },
            examDate: { $gte: new Date() }
        })
        .populate('course', 'courseCode courseName')
        .sort({ examDate: 1 })
        .limit(10);

        const upcomingExams = exams.map(e => ({
            _id: e._id,
            title: e.title,
            course: e.course,
            examDate: e.examDate,
            type: 'exam'
        }));

        res.json({
            success: true,
            data: {
                assignments: pendingAssignments,
                exams: upcomingExams,
                totalPending: pendingAssignments.length + upcomingExams.length
            }
        });
    } catch (error) {
        console.error('Get pending tasks error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Server error'
        });
    }
};

module.exports = exports;
