/**
 * Course Routes
 * Handles course management endpoints
 */

const express = require('express');
const router = express.Router();
const {
    createCourse,
    getAllCourses,
    getCourse,
    updateCourse,
    deleteCourse,
    getCoursesByFaculty
} = require('../controllers/courseController');

const { protect, authorize } = require('../middleware/authMiddleware');

// All routes require authentication
router.use(protect);

// Admin only routes
router.post('/', authorize('admin'), createCourse);
router.put('/:id', authorize('admin'), updateCourse);
router.delete('/:id', authorize('admin'), deleteCourse);

// All authenticated users can view courses
router.get('/', getAllCourses);
router.get('/:id', getCourse);

// Faculty can view their own courses, admin can view any
router.get('/faculty/:facultyId', authorize('admin', 'faculty'), getCoursesByFaculty);

module.exports = router;
