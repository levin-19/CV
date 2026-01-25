/**
 * Admin Routes
 * Super Admin operations for user and system management
 * 
 * SECURITY:
 * - All routes require authentication (protect middleware)
 * - All routes require admin role (authorize('admin') middleware)
 * - Admin cannot delete or deactivate self
 * - Admin cannot change own role
 * - Only ONE admin allowed in system
 * 
 * ROUTE ORGANIZATION:
 * /api/admin/users/*     - User management
 * /api/admin/profile/*   - Admin profile
 * /api/admin/stats       - System statistics
 */

const express = require('express');
const router = express.Router();

// Import controllers
const {
    createUser,
    getAllUsers,
    getUserById,
    updateUser,
    assignRole,
    toggleUserStatus,
    deleteUser,
    resetUserPassword,
    getMyProfile,
    updateMyProfile,
    uploadProfileImage,
    getSystemStats
} = require('../controllers/adminController');

// Import middleware
const { protect, authorize } = require('../middleware/authMiddleware');
const { uploadAdminImage } = require('../middleware/uploadMiddleware');

// ============================================
// APPLY MIDDLEWARE TO ALL ROUTES
// All admin routes require authentication and admin role
// ============================================
router.use(protect);
router.use(authorize('admin'));

// ============================================
// USER MANAGEMENT ROUTES
// ============================================

// @route   POST /api/admin/users
// @desc    Create new user (student or faculty)
// @access  Private/Admin
router.post('/users', createUser);

// @route   GET /api/admin/users
// @desc    Get all users with filtering
// @access  Private/Admin
router.get('/users', getAllUsers);

// @route   GET /api/admin/users/:id
// @desc    Get user by ID
// @access  Private/Admin
router.get('/users/:id', getUserById);

// @route   PUT /api/admin/users/:id
// @desc    Update user details (name, email, password)
// @access  Private/Admin
router.put('/users/:id', updateUser);

// @route   PATCH /api/admin/users/:id/role
// @desc    Assign or change user role
// @access  Private/Admin
router.patch('/users/:id/role', assignRole);

// @route   PATCH /api/admin/users/:id/status
// @desc    Activate or deactivate user
// @access  Private/Admin
router.patch('/users/:id/status', toggleUserStatus);

// @route   DELETE /api/admin/users/:id
// @desc    Delete user (cannot delete self or other admins)
// @access  Private/Admin
router.delete('/users/:id', deleteUser);

// @route   POST /api/admin/users/:id/reset-password
// @desc    Reset user password (Admin only)
// @access  Private/Admin
router.post('/users/:id/reset-password', resetUserPassword);

// ============================================
// ADMIN PROFILE ROUTES
// ============================================

// @route   GET /api/admin/profile/me
// @desc    Get admin's own profile
// @access  Private/Admin
router.get('/profile/me', getMyProfile);

// @route   PUT /api/admin/profile/me
// @desc    Update admin's own profile
// @access  Private/Admin
router.put('/profile/me', updateMyProfile);

// @route   POST /api/admin/profile/upload
// @desc    Upload admin profile image
// @access  Private/Admin
router.post('/profile/upload', uploadAdminImage, uploadProfileImage);

// ============================================
// SYSTEM STATISTICS
// ============================================

// @route   GET /api/admin/stats
// @desc    Get system statistics
// @access  Private/Admin
router.get('/stats', getSystemStats);

module.exports = router;
