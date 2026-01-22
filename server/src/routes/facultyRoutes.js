/**
 * Faculty Routes
 * 
 * Authorization Logic:
 * ┌─────────────────────────────────────────────────────────────┐
 * │ Route                    │ Student │ Admin │ Unauthorized   │
 * ├─────────────────────────────────────────────────────────────┤
 * │ GET /api/faculty         │   ✅    │  ✅   │      ❌        │
 * │ GET /api/faculty/search  │   ✅    │  ✅   │      ❌        │
 * │ GET /api/faculty/:id     │   ✅    │  ✅   │      ❌        │
 * │ POST /api/faculty        │   ❌    │  ✅   │      ❌        │
 * │ PUT /api/faculty/:id     │   ❌    │  ✅   │      ❌        │
 * │ PATCH /api/faculty/:id   │   ❌    │  ✅   │      ❌        │
 * │ DELETE /api/faculty/:id  │   ❌    │  ✅   │      ❌        │
 * │ POST /api/faculty/:id/photo │ ❌   │  ✅   │      ❌        │
 * └─────────────────────────────────────────────────────────────┘
 * 
 * Middleware Flow:
 * Request → protect (JWT verify) → authorize (role check) → controller
 */

const express = require('express');
const router = express.Router();

// Import controller methods
const {
    getAllFaculty,
    getFaculty,
    searchFaculty,
    createFaculty,
    updateFaculty,
    updateFacultyStatus,
    deleteFaculty,
    uploadFacultyPhoto
} = require('../controllers/facultyController');

// Import middleware
const { protect, authorize } = require('../middleware/authMiddleware');
const { uploadFacultyImage } = require('../middleware/uploadMiddleware');

// Import validators
const { 
    facultyValidation,
    facultyUpdateValidation
} = require('../middleware/validators');

// ============================================
// PROTECTED ROUTES (All authenticated users)
// ============================================

// @route   GET /api/faculty/search
// @desc    Search faculty by name, department, or courses
// @access  Private (Students & Admin)
router.get('/search', protect, searchFaculty);

// @route   GET /api/faculty
// @desc    Get all faculty profiles
// @access  Private (Students & Admin)
// @query   department, designation, isActive, page, limit
router.get('/', protect, getAllFaculty);

// @route   GET /api/faculty/:id
// @desc    Get single faculty profile
// @access  Private (Students & Admin)
router.get('/:id', protect, getFaculty);

// ============================================
// ADMIN ONLY ROUTES
// ============================================

// @route   POST /api/faculty
// @desc    Create new faculty profile
// @access  Private (Admin only)
router.post('/', protect, authorize('admin'), uploadFacultyImage, facultyValidation, createFaculty);

// @route   PUT /api/faculty/:id
// @desc    Update faculty profile
// @access  Private (Admin only)
router.put('/:id', protect, authorize('admin'), uploadFacultyImage, facultyUpdateValidation, updateFaculty);

// @route   PATCH /api/faculty/:id/status
// @desc    Update faculty status (active/inactive)
// @access  Private (Admin only)
router.patch('/:id/status', protect, authorize('admin'), updateFacultyStatus);

// @route   DELETE /api/faculty/:id
// @desc    Delete faculty profile
// @access  Private (Admin only)
router.delete('/:id', protect, authorize('admin'), deleteFaculty);

// @route   POST /api/faculty/:id/photo
// @desc    Upload faculty profile photo
// @access  Private (Admin only)
router.post('/:id/photo', protect, authorize('admin'), uploadFacultyImage, uploadFacultyPhoto);

module.exports = router;
