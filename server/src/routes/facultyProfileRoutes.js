/**
 * Faculty Profile Routes
 * 
 * Access Control Matrix:
 * ┌────────────────────────────────────────────────────────────────────────┐
 * │ Route                          │ Student │ Faculty │ Admin            │
 * ├────────────────────────────────────────────────────────────────────────┤
 * │ GET /api/faculty               │   ✅    │   ✅    │   ✅   (all)     │
 * │ GET /api/faculty/search        │   ✅    │   ✅    │   ✅             │
 * │ GET /api/faculty/profile/me    │   ❌    │   ✅    │   ❌             │
 * │ POST /api/faculty/profile/me   │   ❌    │   ✅    │   ❌             │
 * │ POST /api/faculty/profile/upload│  ❌    │   ✅    │   ❌             │
 * │ GET /api/faculty/profile/:id   │   ✅    │   ✅    │   ✅             │
 * │ POST /api/faculty/profile      │   ❌    │   ❌    │   ✅ (create)    │
 * │ PUT /api/faculty/:id           │   ❌    │   ❌    │   ✅             │
 * │ PATCH /api/faculty/:id/status  │   ❌    │   ❌    │   ✅             │
 * │ DELETE /api/faculty/:id        │   ❌    │   ❌    │   ✅             │
 * └────────────────────────────────────────────────────────────────────────┘
 */

const express = require('express');
const router = express.Router();

// Import controller methods
const {
    getMyProfile,
    createOrUpdateMyProfile,
    uploadProfileImage,
    getFacultyProfileById,
    getAllFacultyProfiles,
    searchFaculty,
    updateFacultyStatus,
    adminUpdateFacultyProfile,
    deleteFacultyProfile,
    adminCreateFacultyProfile
} = require('../controllers/facultyProfileController');

// Import middleware
const { protect, authorize, isFaculty, isAdmin } = require('../middleware/authMiddleware');
const { uploadFacultyImage } = require('../middleware/uploadMiddleware');

// Import validators
const { 
    facultyValidation,
    facultyUpdateValidation
} = require('../middleware/validators');

// ============================================
// PUBLIC ROUTES (All authenticated users)
// ============================================

// @route   GET /api/faculty/search
// @desc    Search faculty by name, department, or courses
// @access  Private (All roles)
router.get('/search', protect, searchFaculty);

// @route   GET /api/faculty
// @desc    Get all faculty profiles
// @access  Private (All roles - students see active only)
router.get('/', protect, getAllFacultyProfiles);

// ============================================
// FACULTY OWN PROFILE ROUTES
// ============================================

// @route   GET /api/faculty/profile/me
// @desc    Get own faculty profile
// @access  Private (Faculty only)
router.get('/profile/me', protect, isFaculty, getMyProfile);

// @route   POST /api/faculty/profile/me
// @desc    Create or update own faculty profile
// @access  Private (Faculty only)
router.post('/profile/me', protect, isFaculty, uploadFacultyImage, facultyValidation, createOrUpdateMyProfile);

// @route   PUT /api/faculty/profile/me
// @desc    Update own faculty profile
// @access  Private (Faculty only)
router.put('/profile/me', protect, isFaculty, uploadFacultyImage, facultyUpdateValidation, createOrUpdateMyProfile);

// @route   POST /api/faculty/profile/upload
// @desc    Upload profile image
// @access  Private (Faculty only - own image)
router.post('/profile/upload', protect, isFaculty, uploadFacultyImage, uploadProfileImage);

// ============================================
// VIEW FACULTY PROFILE (Public to authenticated)
// ============================================

// @route   GET /api/faculty/profile/:id
// @desc    Get faculty profile by ID
// @access  Private (All roles)
router.get('/profile/:id', protect, getFacultyProfileById);

// ============================================
// ADMIN ONLY ROUTES
// ============================================

// @route   POST /api/faculty/profile
// @desc    Admin creates faculty profile for a user
// @access  Private (Admin only)
router.post('/profile', protect, isAdmin, facultyValidation, adminCreateFacultyProfile);

// @route   PUT /api/faculty/:id
// @desc    Admin update any faculty profile
// @access  Private (Admin only)
router.put('/:id', protect, isAdmin, uploadFacultyImage, facultyUpdateValidation, adminUpdateFacultyProfile);

// @route   PATCH /api/faculty/:id/status
// @desc    Update faculty profile status (active/inactive)
// @access  Private (Admin only)
router.patch('/:id/status', protect, isAdmin, updateFacultyStatus);

// @route   DELETE /api/faculty/:id
// @desc    Delete faculty profile
// @access  Private (Admin only)
router.delete('/:id', protect, isAdmin, deleteFacultyProfile);

module.exports = router;
