/**
 * Resource Routes
 * Handles all routes for online learning resources
 */

const express = require('express');
const router = express.Router();

// Import controller methods
const {
    getResources,
    getResource,
    createResource,
    updateResource,
    deleteResource
} = require('../controllers/resourceController');

// Import middleware
const { protect, authorize } = require('../middleware/authMiddleware');

// All routes below require authentication
router.use(protect);

// ============================================
// RESOURCE ROUTES
// ============================================

// @route   GET /api/resources
// @desc    Get all resources
// @access  Private
router.get('/', getResources);

// @route   GET /api/resources/:id
// @desc    Get single resource by ID
// @access  Private
router.get('/:id', getResource);

// @route   POST /api/resources
// @desc    Create a new resource
// @access  Private
router.post('/', createResource);

// @route   PUT /api/resources/:id
// @desc    Update a resource
// @access  Private
router.put('/:id', updateResource);

// @route   DELETE /api/resources/:id
// @desc    Delete a resource
// @access  Private
router.delete('/:id', deleteResource);

module.exports = router;
