/**
 * Enrollment Routes
 * Handles enrollment management endpoints
 */

const express = require('express');
const router = express.Router();
const {
    enrollInCourse,
    getMyEnrollments,
    getAllEnrollments,
    getCourseEnrollments,
    approveEnrollment,
    rejectEnrollment,
    removeEnrollment,
    getPendingTasks
} = require('../controllers/enrollmentController');

const { protect, authorize } = require('../middleware/authMiddleware');

// All routes require authentication
router.use(protect);

// Student routes
router.post('/', authorize('student'), enrollInCourse);
router.get('/my-enrollments', authorize('student'), getMyEnrollments);
router.get('/pending-tasks', authorize('student'), getPendingTasks);

// Admin routes
router.get('/', authorize('admin'), getAllEnrollments);
router.put('/:id/approve', authorize('admin'), approveEnrollment);
router.put('/:id/reject', authorize('admin'), rejectEnrollment);
router.delete('/:id', authorize('admin'), removeEnrollment);

// Admin and Faculty routes
router.get('/course/:courseId', authorize('admin', 'faculty'), getCourseEnrollments);

module.exports = router;
