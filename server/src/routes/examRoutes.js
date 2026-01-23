/**
 * Exam Routes
 * Handles all routes for exam routines/schedules
 */

const express = require('express');
const router = express.Router();

// Import controller methods
const {
    getExams,
    getExam,
    createExam,
    updateExam,
    deleteExam
} = require('../controllers/examController');

// Import middleware
const { protect, authorize } = require('../middleware/authMiddleware');

// All routes below require authentication
router.use(protect);

// Block admin from accessing exams (admin doesn't create academic content)
router.use((req, res, next) => {
    if (req.user.role === 'admin') {
        return res.status(403).json({
            success: false,
            message: 'Admins cannot access academic content. Exams are managed by faculty.'
        });
    }
    next();
});

// ============================================
// EXAM ROUTES
// ============================================

// @route   GET /api/exams
// @desc    Get all exam routines
// @access  Private
router.get('/', getExams);

// @route   GET /api/exams/:id
// @desc    Get single exam by ID
// @access  Private
router.get('/:id', getExam);

// @route   POST /api/exams
// @desc    Create a new exam routine
// @access  Private
router.post('/', createExam);

// @route   PUT /api/exams/:id
// @desc    Update an exam routine
// @access  Private
router.put('/:id', updateExam);

// @route   DELETE /api/exams/:id
// @desc    Delete an exam routine
// @access  Private
router.delete('/:id', deleteExam);

module.exports = router;
