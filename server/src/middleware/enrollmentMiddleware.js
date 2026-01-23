/**
 * Enrollment Middleware
 * Checks if student is enrolled and approved for course content access
 */

const Enrollment = require('../models/Enrollment');
const Course = require('../models/Course');
const Note = require('../models/Note');
const Assignment = require('../models/Assignment');
const Exam = require('../models/Exam');
const Resource = require('../models/Resource');

/**
 * Middleware to check if student is enrolled in a course before accessing content
 * This should be used AFTER protect and authorize middlewares
 */
exports.checkEnrollment = (Model) => {
    return async (req, res, next) => {
        try {
            // Only apply to students
            if (req.user.role !== 'student') {
                return next();
            }

            // For GET requests (viewing content)
            if (req.method === 'GET') {
                // If accessing a specific item
                if (req.params.id) {
                    const item = await Model.findById(req.params.id);
                    
                    if (!item) {
                        return res.status(404).json({
                            success: false,
                            message: 'Content not found'
                        });
                    }

                    // If item has a course, check enrollment
                    if (item.course) {
                        const enrollment = await Enrollment.findOne({
                            student: req.user._id,
                            course: item.course,
                            status: 'approved'
                        });

                        if (!enrollment) {
                            return res.status(403).json({
                                success: false,
                                message: 'You must be enrolled in this course to access this content',
                                requiresEnrollment: true
                            });
                        }
                    }
                }
            }

            // For POST requests (should not be allowed for students anyway, but extra check)
            if (req.method === 'POST' && req.body.course) {
                const enrollment = await Enrollment.findOne({
                    student: req.user._id,
                    course: req.body.course,
                    status: 'approved'
                });

                if (!enrollment) {
                    return res.status(403).json({
                        success: false,
                        message: 'You must be enrolled in this course',
                        requiresEnrollment: true
                    });
                }
            }

            next();
        } catch (error) {
            console.error('Enrollment check error:', error);
            res.status(500).json({
                success: false,
                message: 'Error checking enrollment status'
            });
        }
    };
};

/**
 * Filter content list to only show items from enrolled courses
 */
exports.filterByEnrollment = async (req, res, next) => {
    try {
        // Only apply to students
        if (req.user.role !== 'student') {
            return next();
        }

        // Get student's approved courses
        const enrollments = await Enrollment.find({
            student: req.user._id,
            status: 'approved'
        }).select('course');

        const enrolledCourseIds = enrollments.map(e => e.course);
        
        // Add to request for use in controller
        req.enrolledCourses = enrolledCourseIds;
        
        next();
    } catch (error) {
        console.error('Filter by enrollment error:', error);
        res.status(500).json({
            success: false,
            message: 'Error filtering content'
        });
    }
};

module.exports = exports;
