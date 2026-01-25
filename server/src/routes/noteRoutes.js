/**
 * Note Routes
 * Handles all routes for study notes CRUD operations
 */

const express = require('express');
const router = express.Router();

// Import controller methods
const {
    getNotes,
    getNote,
    createNote,
    updateNote,
    deleteNote,
    deleteAllNotes,
    searchNotes,
    toggleFavorite,
    uploadFile
} = require('../controllers/noteController');

// Import middleware
const { protect, authorize } = require('../middleware/authMiddleware');
const { uploadSingle } = require('../middleware/uploadMiddleware');

// All routes below require authentication
router.use(protect);

// Block admin from accessing notes (admin doesn't create academic content)
router.use((req, res, next) => {
    if (req.user.role === 'admin') {
        return res.status(403).json({
            success: false,
            message: 'Admins cannot access academic content. Notes are managed by faculty.'
        });
    }
    next();
});

// ============================================
// NOTE ROUTES
// ============================================

// @route   GET /api/notes/search
// @desc    Search notes by title or content
// @access  Private
router.get('/search', searchNotes);

// @route   GET /api/notes
// @desc    Get all notes for current user
// @access  Private
router.get('/', getNotes);

// @route   POST /api/notes
// @desc    Create a new note
// @access  Private
router.post('/', createNote);

// @route   DELETE /api/notes
// @desc    Delete all notes for current user
// @access  Private
router.delete('/', deleteAllNotes);

// @route   GET /api/notes/:id
// @desc    Get single note by ID
// @access  Private
router.get('/:id', getNote);

// @route   PUT /api/notes/:id
// @desc    Update a note
// @access  Private
router.put('/:id', updateNote);

// @route   PATCH /api/notes/:id/favorite
// @desc    Toggle note favorite status
// @access  Private
router.patch('/:id/favorite', toggleFavorite);

// @route   POST /api/notes/:id/upload
// @desc    Upload file to note
// @access  Private
router.post('/:id/upload', uploadSingle('file'), uploadFile);

// @route   DELETE /api/notes/:id
// @desc    Delete a note
// @access  Private
router.delete('/:id', deleteNote);

module.exports = router;
