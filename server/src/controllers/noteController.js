/**
 * Notes Controller
 * Handles CRUD operations for study notes
 */

const Note = require('../models/Note');
const { pick, asText } = require('../utils/request');
const { saveFile, deleteFiles } = require('../utils/fileStore');

const FIELDS = ['title', 'content', 'category', 'subject', 'tags', 'isFavorite'];

/**
 * @desc    Get all notes for current user
 * @route   GET /api/notes
 * @access  Private
 */
const getNotes = async (req, res, next) => {
    try {
        const notes = await Note.find({ user: req.user.id })
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: notes.length,
            data: notes
        });

    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Get single note by ID
 * @route   GET /api/notes/:id
 * @access  Private
 */
const getNote = async (req, res, next) => {
    try {
        const note = await Note.findById(req.params.id);

        if (!note) {
            return res.status(404).json({
                success: false,
                message: 'Note not found'
            });
        }

        // Check if note belongs to user
        if (note.user.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to access this note'
            });
        }

        res.status(200).json({
            success: true,
            data: note
        });

    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Create a new note
 * @route   POST /api/notes
 * @access  Private
 */
const createNote = async (req, res, next) => {
    try {
        const note = await Note.create({ ...pick(req.body, FIELDS), user: req.user._id });

        res.status(201).json({
            success: true,
            message: 'Note created successfully',
            data: note
        });

    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Update a note
 * @route   PUT /api/notes/:id
 * @access  Private
 */
const updateNote = async (req, res, next) => {
    try {
        let note = await Note.findById(req.params.id);

        if (!note) {
            return res.status(404).json({
                success: false,
                message: 'Note not found'
            });
        }

        // Check if note belongs to user
        if (note.user.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to update this note'
            });
        }

        note = await Note.findByIdAndUpdate(
            req.params.id,
            pick(req.body, FIELDS),
            { returnDocument: 'after', runValidators: true }
        );

        res.status(200).json({
            success: true,
            message: 'Note updated successfully',
            data: note
        });

    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Delete a note
 * @route   DELETE /api/notes/:id
 * @access  Private
 */
const deleteNote = async (req, res, next) => {
    try {
        const note = await Note.findById(req.params.id);

        if (!note) {
            return res.status(404).json({
                success: false,
                message: 'Note not found'
            });
        }

        // Check if note belongs to user
        if (note.user.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to delete this note'
            });
        }

        await note.deleteOne();
        await deleteFiles(note.attachments.map((a) => a.url));

        res.status(200).json({
            success: true,
            message: 'Note deleted successfully',
            data: {}
        });

    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Delete all notes for current user
 * @route   DELETE /api/notes
 * @access  Private
 */
const deleteAllNotes = async (req, res, next) => {
    try {
        const notes = await Note.find({ user: req.user.id }).select('attachments');
        const result = await Note.deleteMany({ user: req.user.id });
        await deleteFiles(notes.flatMap((n) => n.attachments.map((a) => a.url)));

        res.status(200).json({
            success: true,
            message: `${result.deletedCount} notes deleted successfully`,
            data: {
                deletedCount: result.deletedCount
            }
        });

    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Search notes by title or content
 * @route   GET /api/notes/search
 * @access  Private
 */
const searchNotes = async (req, res, next) => {
    try {
        const q = asText(req.query.q);

        if (!q) {
            return res.status(400).json({
                success: false,
                message: 'Please provide a search query parameter (q)'
            });
        }

        // Text search using MongoDB text index
        const notes = await Note.find({
            user: req.user.id,
            $text: { $search: q }
        })
        .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: notes.length,
            query: q,
            data: notes
        });

    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Update note favorite status
 * @route   PATCH /api/notes/:id/favorite
 * @access  Private
 */
const toggleFavorite = async (req, res, next) => {
    try {
        let note = await Note.findById(req.params.id);

        if (!note) {
            return res.status(404).json({
                success: false,
                message: 'Note not found'
            });
        }

        // Check if note belongs to user
        if (note.user.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to update this note'
            });
        }

        // Toggle favorite status
        note.isFavorite = !note.isFavorite;
        await note.save();

        res.status(200).json({
            success: true,
            message: `Note ${note.isFavorite ? 'added to' : 'removed from'} favorites`,
            data: note
        });

    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Upload file to note
 * @route   POST /api/notes/:id/upload
 * @access  Private
 */
const uploadFile = async (req, res, next) => {
    try {
        const note = await Note.findById(req.params.id);

        if (!note) {
            return res.status(404).json({
                success: false,
                message: 'Note not found'
            });
        }

        // Check if note belongs to user
        if (note.user.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to upload to this note'
            });
        }

        // Check if file was uploaded
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'Please upload a file'
            });
        }

        const saved = await saveFile(req.file, { kind: 'note', owner: req.user._id, parent: note._id });
        note.attachments.push(saved);
        await note.save();

        res.status(200).json({
            success: true,
            message: 'File uploaded successfully',
            data: {
                note: note,
                uploadedFile: saved
            }
        });

    } catch (error) {
        next(error);
    }
};

module.exports = {
    getNotes,
    getNote,
    createNote,
    updateNote,
    deleteNote,
    deleteAllNotes,
    searchNotes,
    toggleFavorite,
    uploadFile
};
