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
    deleteResource,
    uploadFile
} = require('../controllers/resourceController');

// Import middleware
const { protect, authorize } = require('../middleware/authMiddleware');
const { uploadSingle } = require('../middleware/uploadMiddleware');

// All routes below require authentication
router.use(protect);

// Block admin from accessing resources (admin doesn't create academic content)
router.use((req, res, next) => {
    if (req.user.role === 'admin') {
        return res.status(403).json({
            success: false,
            message: 'Admins cannot access academic content. Resources are managed by faculty.'
        });
    }
    next();
});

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

// @route   POST /api/resources/:id/upload
// @desc    Upload file to resource
// @access  Private
router.post('/:id/upload', uploadSingle('file'), uploadFile);

module.exports = router;
