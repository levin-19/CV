/**
 * Faculty Profile Controller
 * Handles faculty profile CRUD operations
 * 
 * Access Rules:
 * - Faculty: View & update own profile only
 * - Students: View faculty profiles (read-only)
 * - Admin: Full control (view, update, delete, status change)
 */

const FacultyProfile = require('../models/FacultyProfile');
const User = require('../models/User');
const path = require('path');
const fs = require('fs');

// ============================================
// FACULTY OWN PROFILE OPERATIONS
// ============================================

/**
 * @desc    Get own faculty profile
 * @route   GET /api/faculty/profile/me
 * @access  Private (Faculty only)
 */
const getMyProfile = async (req, res, next) => {
    try {
        const profile = await FacultyProfile.findOne({ userId: req.user._id })
            .populate('userId', 'name email role isActive');

        if (!profile) {
            return res.status(404).json({
                success: false,
                message: 'Profile not found. Please complete your profile.',
                profileCompleted: false
            });
        }

        res.status(200).json({
            success: true,
            data: profile
        });

    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Create or update own faculty profile
 * @route   POST /api/faculty/profile/me
 * @access  Private (Faculty only)
 */
const createOrUpdateMyProfile = async (req, res, next) => {
    try {
        const {
            fullName,
            designation,
            department,
            universityEmail,
            bio,
            coursesTaught,
            officeHours,
            officeLocation,
            phone,
            researchInterests,
            qualifications
        } = req.body;

        // Parse arrays if they're strings
        const parseCourses = typeof coursesTaught === 'string' 
            ? coursesTaught.split(',').map(c => c.trim()).filter(c => c)
            : coursesTaught;
        
        const parseResearch = typeof researchInterests === 'string'
            ? researchInterests.split(',').map(r => r.trim()).filter(r => r)
            : researchInterests;
        
        const parseQualifications = typeof qualifications === 'string'
            ? qualifications.split(',').map(q => q.trim()).filter(q => q)
            : qualifications;

        // Check if profile exists
        let profile = await FacultyProfile.findOne({ userId: req.user._id });

        // Handle profile image
        let profileImage = profile?.profileImage || 'default-faculty.png';
        if (req.file) {
            // Delete old image if not default
            if (profile?.profileImage && profile.profileImage !== 'default-faculty.png') {
                const oldPath = path.join(__dirname, '../../uploads/faculty', profile.profileImage);
                if (fs.existsSync(oldPath)) {
                    fs.unlinkSync(oldPath);
                }
            }
            profileImage = req.file.filename;
        }

        const profileData = {
            userId: req.user._id,
            fullName: fullName || req.user.name,
            designation,
            department,
            universityEmail: universityEmail || req.user.email,
            profileImage,
            bio,
            coursesTaught: parseCourses || [],
            officeHours,
            officeLocation,
            phone,
            researchInterests: parseResearch || [],
            qualifications: parseQualifications || []
        };

        if (profile) {
            // Update existing profile
            Object.assign(profile, profileData);
            await profile.save();
        } else {
            // Create new profile
            profile = await FacultyProfile.create(profileData);
            
            // Mark profile as completed in User model
            await User.findByIdAndUpdate(req.user._id, { profileCompleted: true });
        }

        res.status(profile ? 200 : 201).json({
            success: true,
            message: profile ? 'Profile updated successfully' : 'Profile created successfully',
            data: profile
        });

    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Upload profile image
 * @route   POST /api/faculty/profile/upload
 * @access  Private (Faculty only - own image)
 */
const uploadProfileImage = async (req, res, next) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'Please upload an image file'
            });
        }

        let profile = await FacultyProfile.findOne({ userId: req.user._id });

        if (!profile) {
            return res.status(404).json({
                success: false,
                message: 'Profile not found. Please create your profile first.'
            });
        }

        // Delete old image if not default
        if (profile.profileImage && profile.profileImage !== 'default-faculty.png') {
            const oldPath = path.join(__dirname, '../../uploads/faculty', profile.profileImage);
            if (fs.existsSync(oldPath)) {
                fs.unlinkSync(oldPath);
            }
        }

        profile.profileImage = req.file.filename;
        await profile.save();

        res.status(200).json({
            success: true,
            message: 'Profile image uploaded successfully',
            data: {
                profileImage: profile.profileImage,
                imageUrl: `/uploads/faculty/${profile.profileImage}`
            }
        });

    } catch (error) {
        next(error);
    }
};

// ============================================
// PUBLIC/SHARED OPERATIONS
// ============================================

/**
 * @desc    Get faculty profile by ID (public view)
 * @route   GET /api/faculty/profile/:id
 * @access  Private (Students & Admin)
 */
const getFacultyProfileById = async (req, res, next) => {
    try {
        const profile = await FacultyProfile.findById(req.params.id)
            .populate('userId', 'name email');

        if (!profile) {
            return res.status(404).json({
                success: false,
                message: 'Faculty profile not found'
            });
        }

        // Students can only see active profiles
        if (req.user.role === 'student' && profile.status !== 'active') {
            return res.status(404).json({
                success: false,
                message: 'Faculty profile not found'
            });
        }

        res.status(200).json({
            success: true,
            data: profile
        });

    } catch (error) {
        next(error);
    }
};

/**
 * @desc    List all faculty profiles
 * @route   GET /api/faculty
 * @access  Private (All authenticated users)
 */
const getAllFacultyProfiles = async (req, res, next) => {
    try {
        const { department, designation, search, page = 1, limit = 10 } = req.query;

        // Build filter
        const filter = {};

        // Students only see active faculty
        if (req.user.role === 'student') {
            filter.status = 'active';
        }

        if (department) {
            filter.department = { $regex: department, $options: 'i' };
        }

        if (designation) {
            filter.designation = designation;
        }

        // Search by name or department
        if (search) {
            filter.$or = [
                { fullName: { $regex: search, $options: 'i' } },
                { department: { $regex: search, $options: 'i' } },
                { coursesTaught: { $regex: search, $options: 'i' } }
            ];
        }

        const skip = (parseInt(page) - 1) * parseInt(limit);

        const profiles = await FacultyProfile.find(filter)
            .populate('userId', 'name email isActive')
            .sort({ fullName: 1 })
            .skip(skip)
            .limit(parseInt(limit));

        const total = await FacultyProfile.countDocuments(filter);

        res.status(200).json({
            success: true,
            count: profiles.length,
            total,
            page: parseInt(page),
            pages: Math.ceil(total / parseInt(limit)),
            data: profiles
        });

    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Search faculty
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

        const filter = {
            $or: [
                { fullName: { $regex: q, $options: 'i' } },
                { department: { $regex: q, $options: 'i' } },
                { coursesTaught: { $regex: q, $options: 'i' } },
                { designation: { $regex: q, $options: 'i' } }
            ]
        };

        // Students only see active faculty
        if (req.user.role === 'student') {
            filter.status = 'active';
        }

        const profiles = await FacultyProfile.find(filter)
            .populate('userId', 'name email')
            .sort({ fullName: 1 })
            .limit(20);

        res.status(200).json({
            success: true,
            count: profiles.length,
            query: q,
            data: profiles
        });

    } catch (error) {
        next(error);
    }
};

// ============================================
// ADMIN OPERATIONS
// ============================================

/**
 * @desc    Update faculty profile status
 * @route   PATCH /api/faculty/:id/status
 * @access  Private (Admin only)
 */
const updateFacultyStatus = async (req, res, next) => {
    try {
        const { status } = req.body;

        if (!['active', 'inactive'].includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Status must be either active or inactive'
            });
        }

        const profile = await FacultyProfile.findById(req.params.id);

        if (!profile) {
            return res.status(404).json({
                success: false,
                message: 'Faculty profile not found'
            });
        }

        profile.status = status;
        await profile.save();

        // Also update user's isActive status
        await User.findByIdAndUpdate(profile.userId, { 
            isActive: status === 'active' 
        });

        res.status(200).json({
            success: true,
            message: `Faculty ${status === 'active' ? 'activated' : 'deactivated'} successfully`,
            data: {
                id: profile._id,
                fullName: profile.fullName,
                status: profile.status
            }
        });

    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Admin update any faculty profile
 * @route   PUT /api/faculty/:id
 * @access  Private (Admin only)
 */
const adminUpdateFacultyProfile = async (req, res, next) => {
    try {
        const profile = await FacultyProfile.findById(req.params.id);

        if (!profile) {
            return res.status(404).json({
                success: false,
                message: 'Faculty profile not found'
            });
        }

        const {
            fullName,
            designation,
            department,
            universityEmail,
            bio,
            coursesTaught,
            officeHours,
            officeLocation,
            phone,
            status
        } = req.body;

        // Parse arrays
        const parseCourses = typeof coursesTaught === 'string' 
            ? coursesTaught.split(',').map(c => c.trim()).filter(c => c)
            : coursesTaught;

        // Update fields
        if (fullName) profile.fullName = fullName;
        if (designation) profile.designation = designation;
        if (department) profile.department = department;
        if (universityEmail) profile.universityEmail = universityEmail;
        if (bio !== undefined) profile.bio = bio;
        if (parseCourses) profile.coursesTaught = parseCourses;
        if (officeHours !== undefined) profile.officeHours = officeHours;
        if (officeLocation !== undefined) profile.officeLocation = officeLocation;
        if (phone !== undefined) profile.phone = phone;
        if (status) profile.status = status;

        // Handle image upload
        if (req.file) {
            if (profile.profileImage && profile.profileImage !== 'default-faculty.png') {
                const oldPath = path.join(__dirname, '../../uploads/faculty', profile.profileImage);
                if (fs.existsSync(oldPath)) {
                    fs.unlinkSync(oldPath);
                }
            }
            profile.profileImage = req.file.filename;
        }

        await profile.save();

        res.status(200).json({
            success: true,
            message: 'Faculty profile updated successfully',
            data: profile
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
const deleteFacultyProfile = async (req, res, next) => {
    try {
        const profile = await FacultyProfile.findById(req.params.id);

        if (!profile) {
            return res.status(404).json({
                success: false,
                message: 'Faculty profile not found'
            });
        }

        // Delete profile image
        if (profile.profileImage && profile.profileImage !== 'default-faculty.png') {
            const imagePath = path.join(__dirname, '../../uploads/faculty', profile.profileImage);
            if (fs.existsSync(imagePath)) {
                fs.unlinkSync(imagePath);
            }
        }

        // Get user ID before deleting profile
        const userId = profile.userId;

        await profile.deleteOne();

        // Optionally deactivate the user account (not delete)
        await User.findByIdAndUpdate(userId, { 
            isActive: false,
            profileCompleted: false 
        });

        res.status(200).json({
            success: true,
            message: 'Faculty profile deleted successfully',
            data: {
                id: profile._id,
                fullName: profile.fullName
            }
        });

    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Admin creates faculty profile for a user
 * @route   POST /api/faculty/profile
 * @access  Private (Admin only)
 */
const adminCreateFacultyProfile = async (req, res, next) => {
    try {
        const { userId, fullName, designation, department, universityEmail, bio, coursesTaught } = req.body;

        // Verify user exists and is faculty
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        if (user.role !== 'faculty') {
            return res.status(400).json({
                success: false,
                message: 'User must have faculty role'
            });
        }

        // Check if profile already exists
        const existingProfile = await FacultyProfile.findOne({ userId });
        if (existingProfile) {
            return res.status(400).json({
                success: false,
                message: 'Faculty profile already exists for this user'
            });
        }

        // Parse courses
        const parseCourses = typeof coursesTaught === 'string' 
            ? coursesTaught.split(',').map(c => c.trim()).filter(c => c)
            : coursesTaught;

        const profile = await FacultyProfile.create({
            userId,
            fullName: fullName || user.name,
            designation,
            department,
            universityEmail: universityEmail || user.email,
            bio,
            coursesTaught: parseCourses || []
        });

        // Mark profile as completed
        await User.findByIdAndUpdate(userId, { profileCompleted: true });

        res.status(201).json({
            success: true,
            message: 'Faculty profile created successfully',
            data: profile
        });

    } catch (error) {
        next(error);
    }
};

module.exports = {
    // Faculty own profile
    getMyProfile,
    createOrUpdateMyProfile,
    uploadProfileImage,
    
    // Public/Shared
    getFacultyProfileById,
    getAllFacultyProfiles,
    searchFaculty,
    
    // Admin operations
    updateFacultyStatus,
    adminUpdateFacultyProfile,
    deleteFacultyProfile,
    adminCreateFacultyProfile
};
