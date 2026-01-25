/**
 * Assignment Routes
 * Handles all routes for assignment management
 */

const express = require('express');
const router = express.Router();

// Import controller methods
const {
    getAssignments,
    getAssignment,
    createAssignment,
    updateAssignment,
    deleteAssignment,
    submitAssignment,
    uploadFile
} = require('../controllers/assignmentController');

// Import middleware
const { protect, authorize } = require('../middleware/authMiddleware');
const { uploadSingle } = require('../middleware/uploadMiddleware');

// All routes below require authentication
router.use(protect);

// Block admin from accessing assignments (admin doesn't create academic content)
router.use((req, res, next) => {
    if (req.user.role === 'admin') {
        return res.status(403).json({
            success: false,
            message: 'Admins cannot access academic content. Assignments are managed by faculty.'
        });
    }
    next();
});

// ============================================
// ASSIGNMENT ROUTES
// ============================================

// @route   GET /api/assignments
// @desc    Get all assignments for current user
// @access  Private
router.get('/', getAssignments);

// @route   POST /api/assignments
// @desc    Create a new assignment
// @access  Private
router.post('/', createAssignment);

// @route   GET /api/assignments/:id
// @desc    Get single assignment by ID
// @access  Private
router.get('/:id', getAssignment);

// @route   PUT /api/assignments/:id
// @desc    Update an assignment
// @access  Private
router.put('/:id', updateAssignment);

// @route   DELETE /api/assignments/:id
// @desc    Delete an assignment
// @access  Private
router.delete('/:id', deleteAssignment);

// @route   PUT /api/assignments/:id/submit
// @desc    Mark assignment as submitted
// @access  Private
router.put('/:id/submit', submitAssignment);

// @route   POST /api/assignments/:id/upload
// @desc    Upload file to assignment
// @access  Private
router.post('/:id/upload', uploadSingle('file'), uploadFile);

module.exports = router;
