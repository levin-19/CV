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
