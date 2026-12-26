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
const { saveFile, deleteFiles } = require('../utils/fileStore');
const { escapeRegex, asText } = require('../utils/request');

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

        const previousImage = profile?.profileImage;
        const profileImage = req.file
            ? (await saveFile(req.file, { kind: 'photo', owner: req.user._id })).url
            : previousImage || 'default-faculty.png';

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
            await User.updateOne({ _id: req.user._id }, { profileCompleted: true });
        }

        if (req.file) await deleteFiles(previousImage);

        res.status(200).json({
            success: true,
            message: 'Profile saved successfully',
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

        const previousImage = profile.profileImage;
        profile.profileImage = (await saveFile(req.file, { kind: 'photo', owner: req.user._id })).url;
        await profile.save();
        await deleteFiles(previousImage);

        res.status(200).json({
            success: true,
            message: 'Profile image uploaded successfully',
            data: {
                profileImage: profile.profileImage,
                imageUrl: profile.profileImage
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
        const department = asText(req.query.department);
        const designation = asText(req.query.designation);
        const search = asText(req.query.search);
        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = Math.min(1000, Math.max(1, parseInt(req.query.limit) || 10));

        // Build filter
        const filter = {};

        // Students only see active faculty
        if (req.user.role === 'student') {
            filter.status = 'active';
        }

        if (department) {
            filter.department = { $regex: escapeRegex(department), $options: 'i' };
        }

        if (designation) {
            filter.designation = designation;
        }

        // Search by name or department
        if (search) {
            filter.$or = [
                { fullName: { $regex: escapeRegex(search), $options: 'i' } },
                { department: { $regex: escapeRegex(search), $options: 'i' } },
                { coursesTaught: { $regex: escapeRegex(search), $options: 'i' } }
            ];
        }

        const skip = (page - 1) * limit;

        const profiles = await FacultyProfile.find(filter)
            .populate('userId', 'name email isActive')
            .sort({ fullName: 1 })
            .skip(skip)
            .limit(limit);

        const total = await FacultyProfile.countDocuments(filter);

        res.status(200).json({
            success: true,
            count: profiles.length,
            total,
            page: page,
            pages: Math.ceil(total / limit),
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
        const q = asText(req.query.q);

        if (!q || q.trim().length < 2) {
            return res.status(400).json({
                success: false,
                message: 'Search query must be at least 2 characters'
            });
        }

        const filter = {
            $or: [
                { fullName: { $regex: escapeRegex(q), $options: 'i' } },
                { department: { $regex: escapeRegex(q), $options: 'i' } },
                { coursesTaught: { $regex: escapeRegex(q), $options: 'i' } },
                { designation: { $regex: escapeRegex(q), $options: 'i' } }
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
        await User.updateOne({ _id: profile.userId }, { 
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

        const previousImage = profile.profileImage;
        if (req.file) {
            profile.profileImage = (await saveFile(req.file, { kind: 'photo', owner: profile.userId })).url;
        }

        await profile.save();
        if (req.file) await deleteFiles(previousImage);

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

        await deleteFiles(profile.profileImage);

        // Get user ID before deleting profile
        const userId = profile.userId;

        await profile.deleteOne();

        // Optionally deactivate the user account (not delete)
        await User.updateOne({ _id: userId }, { 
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
        const { userId, fullName, designation, department, universityEmail, bio, coursesTaught,
            phone, officeLocation, officeHours } = req.body;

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
            phone,
            officeLocation,
            officeHours,
            coursesTaught: parseCourses || []
        });

        // Mark profile as completed
        await User.updateOne({ _id: userId }, { profileCompleted: true });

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
