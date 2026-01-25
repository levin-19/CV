/**
 * Exam Controller
 * Handles operations for exam routines/schedules
 */

const Exam = require('../models/Exam');

/**
 * @desc    Get all exam routines
 * @route   GET /api/exams
 * @access  Private
 */
const getExams = async (req, res, next) => {
    try {
        // Optional: filter by upcoming exams
        const { upcoming } = req.query;
        const filter = {};
        
        if (upcoming === 'true') {
            filter.date = { $gte: new Date() };
        }

        const exams = await Exam.find(filter)
            .sort({ date: 1, time: 1 }); // Sort by date and time

        res.status(200).json({
            success: true,
            count: exams.length,
            data: exams
        });

    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Get single exam by ID
 * @route   GET /api/exams/:id
 * @access  Private
 */
const getExam = async (req, res, next) => {
    try {
        const exam = await Exam.findById(req.params.id);

        if (!exam) {
            return res.status(404).json({
                success: false,
                message: 'Exam not found'
            });
        }

        res.status(200).json({
            success: true,
            data: exam
        });

    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Create a new exam routine
 * @route   POST /api/exams
 * @access  Private (Faculty only)
 */
const createExam = async (req, res, next) => {
    try {
        // Only faculty can create exams
        if (req.user.role !== 'faculty') {
            return res.status(403).json({
                success: false,
                message: 'Only faculty members can create exams'
            });
        }

        req.body.createdBy = req.user.id;

        const exam = await Exam.create(req.body);

        res.status(201).json({
            success: true,
            message: 'Exam routine created successfully',
            data: exam
        });

    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Update an exam routine
 * @route   PUT /api/exams/:id
 * @access  Private (Faculty only)
 */
const updateExam = async (req, res, next) => {
    try {
        // Only faculty can update exams
        if (req.user.role !== 'faculty') {
            return res.status(403).json({
                success: false,
                message: 'Only faculty members can update exams'
            });
        }

        let exam = await Exam.findById(req.params.id);

        if (!exam) {
            return res.status(404).json({
                success: false,
                message: 'Exam not found'
            });
        }

        exam = await Exam.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        res.status(200).json({
            success: true,
            message: 'Exam routine updated successfully',
            data: exam
        });

    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Delete an exam routine
 * @route   DELETE /api/exams/:id
 * @access  Private (Faculty only)
 */
const deleteExam = async (req, res, next) => {
    try {
        // Only faculty can delete exams
        if (req.user.role !== 'faculty') {
            return res.status(403).json({
                success: false,
                message: 'Only faculty members can delete exams'
            });
        }

        const exam = await Exam.findById(req.params.id);

        if (!exam) {
            return res.status(404).json({
                success: false,
                message: 'Exam not found'
            });
        }

        await exam.deleteOne();

        res.status(200).json({
            success: true,
            message: 'Exam routine deleted successfully',
            data: {}
        });

    } catch (error) {
        next(error);
    }
};

module.exports = {
    getExams,
    getExam,
    createExam,
    updateExam,
    deleteExam
};
