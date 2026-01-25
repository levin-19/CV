/**
 * Faculty Controller
 * Handles CRUD operations for faculty profiles
 * 
 * Authorization:
 * - Students: Read only (getAllFaculty, getFaculty, searchFaculty)
 * - Admin: Full CRUD (create, update, delete, updateStatus)
 * - Unauthorized: No access
 */

const Faculty = require('../models/Faculty');
const path = require('path');
const fs = require('fs');

/**
 * @desc    Get all faculty profiles
 * @route   GET /api/faculty
 * @access  Private (All authenticated users)
 */
const getAllFaculty = async (req, res, next) => {
    try {
        const { department, designation, isActive, page = 1, limit = 10 } = req.query;
        
        // Build filter object
        const filter = {};
        
        if (department) {
            filter.department = { $regex: department, $options: 'i' };
        }
        
        if (designation) {
            filter.designation = designation;
        }
        
        // Students can only see active faculty
        if (req.user.role === 'student') {
            filter.isActive = true;
        } else if (isActive !== undefined) {
            filter.isActive = isActive === 'true';
        }
        
        // Pagination
        const skip = (parseInt(page) - 1) * parseInt(limit);
        
        const faculty = await Faculty.find(filter)
            .sort({ fullName: 1 })
            .skip(skip)
            .limit(parseInt(limit));
        
        const total = await Faculty.countDocuments(filter);
        
        res.status(200).json({
            success: true,
            count: faculty.length,
            total,
            page: parseInt(page),
            pages: Math.ceil(total / parseInt(limit)),
            data: faculty
        });
        
    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Get single faculty profile
 * @route   GET /api/faculty/:id
 * @access  Private (All authenticated users)
 */
const getFaculty = async (req, res, next) => {
    try {
        const faculty = await Faculty.findById(req.params.id);
        
        if (!faculty) {
            return res.status(404).json({
                success: false,
                message: 'Faculty not found'
            });
        }
        
        // Students can only view active faculty
        if (req.user.role === 'student' && !faculty.isActive) {
            return res.status(404).json({
                success: false,
                message: 'Faculty not found'
            });
        }
        
        res.status(200).json({
            success: true,
            data: faculty
        });
        
    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Search faculty by name or department
 * @route   GET /api/faculty/search
 * @access  Private (All authenticated users)
 */
const searchFaculty = async (req, res, next) => {
    try {
        const { q } = req.query;
        
        if (!q || q.trim().length < 2) {
            return res.status(400).json({
                success: false,
                message: 'Search query must be at least 2 characters'
            });
        }
        
        // Build search filter
        const filter = {
            $or: [
                { fullName: { $regex: q, $options: 'i' } },
                { department: { $regex: q, $options: 'i' } },
                { coursesTaught: { $regex: q, $options: 'i' } }
            ]
        };
        
        // Students can only see active faculty
        if (req.user.role === 'student') {
            filter.isActive = true;
        }
        
        const faculty = await Faculty.find(filter)
            .sort({ fullName: 1 })
            .limit(20);
        
        res.status(200).json({
            success: true,
            count: faculty.length,
            query: q,
            data: faculty
        });
        
    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Create new faculty profile
 * @route   POST /api/faculty
 * @access  Private (Admin only)
 */
const createFaculty = async (req, res, next) => {
    try {
        const {
            fullName,
            designation,
            department,
            email,
            bio,
            coursesTaught,
            officeLocation,
            officeHours,
            phone
        } = req.body;
        
        // Check if faculty with email already exists
        const existingFaculty = await Faculty.findOne({ email });
        if (existingFaculty) {
            return res.status(400).json({
                success: false,
                message: 'Faculty with this email already exists'
            });
        }
        
        // Handle profile photo if uploaded
        let profilePhoto = 'default-faculty.png';
        if (req.file) {
            profilePhoto = req.file.filename;
        }
        
        // Parse coursesTaught if it's a string
        let courses = coursesTaught;
        if (typeof coursesTaught === 'string') {
            courses = coursesTaught.split(',').map(c => c.trim()).filter(c => c);
        }
        
        const faculty = await Faculty.create({
            fullName,
            designation,
            department,
            email,
            profilePhoto,
            bio,
            coursesTaught: courses || [],
            officeLocation,
            officeHours,
            phone,
            createdBy: req.user._id
        });
        
        res.status(201).json({
            success: true,
            message: 'Faculty profile created successfully',
            data: faculty
        });
        
    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Update faculty profile
 * @route   PUT /api/faculty/:id
 * @access  Private (Admin only)
 */
const updateFaculty = async (req, res, next) => {
    try {
        let faculty = await Faculty.findById(req.params.id);
        
        if (!faculty) {
            return res.status(404).json({
                success: false,
                message: 'Faculty not found'
            });
        }
        
        const {
            fullName,
            designation,
            department,
            email,
            bio,
            coursesTaught,
            officeLocation,
            officeHours,
            phone
        } = req.body;
        
        // Check for duplicate email (if email is being changed)
        if (email && email !== faculty.email) {
            const existingFaculty = await Faculty.findOne({ email });
            if (existingFaculty) {
                return res.status(400).json({
                    success: false,
                    message: 'Another faculty with this email already exists'
                });
            }
        }
        
        // Handle profile photo update
        if (req.file) {
            // Delete old photo if it's not the default
            if (faculty.profilePhoto && faculty.profilePhoto !== 'default-faculty.png') {
                const oldPhotoPath = path.join(__dirname, '../../uploads/faculty', faculty.profilePhoto);
                if (fs.existsSync(oldPhotoPath)) {
                    fs.unlinkSync(oldPhotoPath);
                }
            }
            faculty.profilePhoto = req.file.filename;
        }
        
        // Parse coursesTaught if it's a string
        let courses = coursesTaught;
        if (typeof coursesTaught === 'string') {
            courses = coursesTaught.split(',').map(c => c.trim()).filter(c => c);
        }
        
        // Update fields
        if (fullName) faculty.fullName = fullName;
        if (designation) faculty.designation = designation;
        if (department) faculty.department = department;
        if (email) faculty.email = email;
        if (bio !== undefined) faculty.bio = bio;
        if (courses) faculty.coursesTaught = courses;
        if (officeLocation !== undefined) faculty.officeLocation = officeLocation;
        if (officeHours !== undefined) faculty.officeHours = officeHours;
        if (phone !== undefined) faculty.phone = phone;
        
        await faculty.save();
        
        res.status(200).json({
            success: true,
            message: 'Faculty profile updated successfully',
            data: faculty
        });
        
    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Update faculty status (active/inactive)
 * @route   PATCH /api/faculty/:id/status
 * @access  Private (Admin only)
 */
const updateFacultyStatus = async (req, res, next) => {
    try {
        const { isActive } = req.body;
        
        if (typeof isActive !== 'boolean') {
            return res.status(400).json({
                success: false,
                message: 'isActive must be a boolean value'
            });
        }
        
        const faculty = await Faculty.findById(req.params.id);
        
        if (!faculty) {
            return res.status(404).json({
                success: false,
                message: 'Faculty not found'
            });
        }
        
        faculty.isActive = isActive;
        await faculty.save();
        
        res.status(200).json({
            success: true,
            message: `Faculty ${isActive ? 'activated' : 'deactivated'} successfully`,
            data: {
                id: faculty._id,
                fullName: faculty.fullName,
                isActive: faculty.isActive
            }
        });
        
    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Delete faculty profile
 * @route   DELETE /api/faculty/:id
 * @access  Private (Admin only)
 */
const deleteFaculty = async (req, res, next) => {
    try {
        const faculty = await Faculty.findById(req.params.id);
        
        if (!faculty) {
            return res.status(404).json({
                success: false,
                message: 'Faculty not found'
            });
        }
        
        // Delete profile photo if it's not the default
        if (faculty.profilePhoto && faculty.profilePhoto !== 'default-faculty.png') {
            const photoPath = path.join(__dirname, '../../uploads/faculty', faculty.profilePhoto);
            if (fs.existsSync(photoPath)) {
                fs.unlinkSync(photoPath);
            }
        }
        
        await faculty.deleteOne();
        
        res.status(200).json({
            success: true,
            message: 'Faculty profile deleted successfully',
            data: {
                id: faculty._id,
                fullName: faculty.fullName
            }
        });
        
    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Upload faculty profile photo
 * @route   POST /api/faculty/:id/photo
 * @access  Private (Admin only)
 */
const uploadFacultyPhoto = async (req, res, next) => {
    try {
        const faculty = await Faculty.findById(req.params.id);
        
        if (!faculty) {
            return res.status(404).json({
                success: false,
                message: 'Faculty not found'
            });
        }
        
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'Please upload an image file'
            });
        }
        
        // Delete old photo if it's not the default
        if (faculty.profilePhoto && faculty.profilePhoto !== 'default-faculty.png') {
            const oldPhotoPath = path.join(__dirname, '../../uploads/faculty', faculty.profilePhoto);
            if (fs.existsSync(oldPhotoPath)) {
                fs.unlinkSync(oldPhotoPath);
            }
        }
        
        faculty.profilePhoto = req.file.filename;
        await faculty.save();
        
        res.status(200).json({
            success: true,
            message: 'Faculty photo uploaded successfully',
            data: {
                id: faculty._id,
                profilePhoto: faculty.profilePhoto,
                photoUrl: `/uploads/faculty/${faculty.profilePhoto}`
            }
        });
        
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getAllFaculty,
    getFaculty,
    searchFaculty,
    createFaculty,
    updateFaculty,
    updateFacultyStatus,
    deleteFaculty,
    uploadFacultyPhoto
};
