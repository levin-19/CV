/**
 * Activity Routes
 * Admin-only routes for viewing user activity logs
 */

const express = require('express');
const router = express.Router();

const {
    getAllActivity,
    getUserActivity,
    getActivityStats,
    getActionTypes
} = require('../controllers/activityController');

const { protect, authorize } = require('../middleware/authMiddleware');

// Apply protection and admin authorization to all routes
router.use(protect);
router.use(authorize('admin'));

// @route   GET /api/admin/activity
// @desc    Get all activity logs with filters
// @access  Private/Admin
router.get('/', getAllActivity);

// @route   GET /api/admin/activity/stats
// @desc    Get activity statistics
// @access  Private/Admin
router.get('/stats', getActivityStats);

// @route   GET /api/admin/activity/actions
// @desc    Get available action types
// @access  Private/Admin
router.get('/actions', getActionTypes);

// @route   GET /api/admin/activity/user/:userId
// @desc    Get activity logs for specific user
// @access  Private/Admin
router.get('/user/:userId', getUserActivity);

module.exports = router;
