/**
 * Admin Controller
 * Handles Super Admin operations
 * 
 * RESPONSIBILITIES:
 * 1. User Management (Create, Read, Update, Delete)
 * 2. Role Assignment
 * 3. User Activation/Deactivation
 * 4. Admin Profile Management
 * 5. System Statistics
 * 
 * SECURITY:
 * - All routes require admin role
 * - Admin cannot delete self
 * - Admin cannot downgrade own role
 * - All operations logged for audit
 */

const User = require('../models/User');
const AdminProfile = require('../models/AdminProfile');
const { hashPassword } = require('../utils/passwordHelper');
const { saveFile, deleteFiles } = require('../utils/fileStore');
const { escapeRegex, asText } = require('../utils/request');
const { logAdmin } = require('../utils/activityLogger');

// ============================================
// USER MANAGEMENT
// ============================================

/**
 * @desc    Create new user (student or faculty)
 * @route   POST /api/admin/users
 * @access  Private/Admin
 */
const createUser = async (req, res, next) => {
    try {
        const { name, email, password, role } = req.body;

        // Validation
        if (!name || !email || !password || !role) {
            return res.status(400).json({
                success: false,
                message: 'Please provide all required fields'
            });
        }

        // Validate role
        if (!['student', 'faculty'].includes(role)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid role. Only student or faculty allowed'
            });
        }

        // Check if user exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: 'User already exists with this email'
            });
        }

        // Hash password
        const hashedPassword = await hashPassword(password);

        // Create user
        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            role,
            isActive: true,
            createdBy: req.user.id, // Admin who created this user
            mustChangePassword: true // Force password change on first login
        });

        res.status(201).json({
            success: true,
            message: `${role.charAt(0).toUpperCase() + role.slice(1)} created successfully`,
            data: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                isActive: user.isActive,
                mustChangePassword: user.mustChangePassword,
                createdAt: user.createdAt
            }
        });

    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Get all users with filtering
 * @route   GET /api/admin/users
 * @access  Private/Admin
 */
const getAllUsers = async (req, res, next) => {
    try {
        const role = asText(req.query.role);
        const search = asText(req.query.search);
        // The admin page sends isActive=true/false; status=active/inactive also works
        const status = asText(req.query.status) ||
            { true: 'active', false: 'inactive' }[req.query.isActive];

        // Build query
        let query = {};

        if (role) query.role = role;
        if (status === 'active') query.isActive = true;
        if (status === 'inactive') query.isActive = false;
        if (search) {
            query.$or = [
                { name: { $regex: escapeRegex(search), $options: 'i' } },
                { email: { $regex: escapeRegex(search), $options: 'i' } }
            ];
        }

        const users = await User.find(query)
            .select('-password')
            .populate('createdBy', 'name email')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: users.length,
            data: users
        });

    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Get user by ID
 * @route   GET /api/admin/users/:id
 * @access  Private/Admin
 */
const getUserById = async (req, res, next) => {
    try {
        const user = await User.findById(req.params.id)
            .select('-password')
            .populate('createdBy', 'name email');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.status(200).json({
            success: true,
            data: user
        });

    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Update user details
 * @route   PUT /api/admin/users/:id
 * @access  Private/Admin
 */
const updateUser = async (req, res, next) => {
    try {
        const { name, email, password } = req.body;
        const userId = req.params.id;

        // Prevent admin from editing own role/status through this endpoint
        if (userId === req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Use profile endpoint to update your own information'
            });
        }

        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Update fields
        if (name) user.name = name;
        if (email) user.email = email;
        if (password) {
            user.password = await hashPassword(password);
            user.mustChangePassword = true;
        }

        await user.save();

        res.status(200).json({
            success: true,
            message: 'User updated successfully',
            data: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                isActive: user.isActive
            }
        });

    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Assign or change user role
 * @route   PATCH /api/admin/users/:id/role
 * @access  Private/Admin
 */
const assignRole = async (req, res, next) => {
    try {
        const { role } = req.body;
        const userId = req.params.id;

        // Prevent admin from changing own role
        if (userId === req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Cannot change your own role'
            });
        }

        // Validate role
        if (!['student', 'faculty', 'admin'].includes(role)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid role'
            });
        }

        // Prevent creating multiple admins
        if (role === 'admin') {
            const adminCount = await User.countDocuments({ role: 'admin' });
            if (adminCount >= 1) {
                return res.status(403).json({
                    success: false,
                    message: 'Cannot create multiple admin accounts. System allows only one Super Admin.'
                });
            }
        }

        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        const oldRole = user.role;
        user.role = role;
        await user.save();

        res.status(200).json({
            success: true,
            message: `Role changed from ${oldRole} to ${role}`,
            data: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Activate or deactivate user
 * @route   PATCH /api/admin/users/:id/status
 * @access  Private/Admin
 */
const toggleUserStatus = async (req, res, next) => {
    try {
        const { isActive } = req.body;
        const userId = req.params.id;

        // Prevent admin from deactivating self
        if (userId === req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Cannot deactivate your own account'
            });
        }

        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Prevent deactivating other admins
        if (user.role === 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Cannot deactivate admin account'
            });
        }

        user.isActive = isActive;
        await user.save();

        res.status(200).json({
            success: true,
            message: `User ${isActive ? 'activated' : 'deactivated'} successfully`,
            data: {
                id: user._id,
                name: user.name,
                email: user.email,
                isActive: user.isActive
            }
        });

    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Delete user
 * @route   DELETE /api/admin/users/:id
 * @access  Private/Admin
 */
const deleteUser = async (req, res, next) => {
    try {
        const userId = req.params.id;

        // Prevent admin from deleting self
        if (userId === req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Cannot delete your own account'
            });
        }

        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Prevent deleting admin accounts
        if (user.role === 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Cannot delete admin account through API. Manual database action required.'
            });
        }

        await User.findByIdAndDelete(userId);

        res.status(200).json({
            success: true,
            message: 'User deleted successfully',
            data: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        next(error);
    }
};

// ============================================
// ADMIN PROFILE MANAGEMENT
// ============================================

/**
 * @desc    Get admin's own profile
 * @route   GET /api/admin/profile/me
 * @access  Private/Admin
 */
const getMyProfile = async (req, res, next) => {
    try {
        let profile = await AdminProfile.findOne({ userId: req.user.id })
            .populate('userId', 'name email role isActive createdAt lastLogin');

        // If no profile exists, create one
        if (!profile) {
            const user = await User.findById(req.user.id);
            profile = await AdminProfile.create({
                userId: req.user.id,
                fullName: user.name,
                email: user.email
            });
            profile = await AdminProfile.findById(profile._id)
                .populate('userId', 'name email role isActive createdAt lastLogin');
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
 * @desc    Update admin's own profile
 * @route   PUT /api/admin/profile/me
 * @access  Private/Admin
 */
const updateMyProfile = async (req, res, next) => {
    try {
        const { fullName, contactNumber, department, designation, bio } = req.body;

        let profile = await AdminProfile.findOne({ userId: req.user.id });

        if (!profile) {
            // Create if doesn't exist
            const user = await User.findById(req.user.id);
            profile = await AdminProfile.create({
                userId: req.user.id,
                fullName: fullName || user.name,
                email: user.email,
                contactNumber,
                department,
                designation,
                bio
            });
        } else {
            // Update existing
            if (fullName) profile.fullName = fullName;
            if (contactNumber) profile.contactNumber = contactNumber;
            if (department) profile.department = department;
            if (designation) profile.designation = designation;
            if (bio) profile.bio = bio;

            await profile.save();
        }

        profile = await AdminProfile.findById(profile._id)
            .populate('userId', 'name email role');

        res.status(200).json({
            success: true,
            message: 'Profile updated successfully',
            data: profile
        });

    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Upload admin profile image
 * @route   POST /api/admin/profile/upload
 * @access  Private/Admin
 */
const uploadProfileImage = async (req, res, next) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'Please upload an image'
            });
        }

        const { url } = await saveFile(req.file, { kind: 'photo', owner: req.user._id });
        let profile = await AdminProfile.findOne({ userId: req.user.id });
        if (!profile) {
            profile = new AdminProfile({ userId: req.user.id, fullName: req.user.name, email: req.user.email });
        }
        const previous = profile.profileImage;
        profile.profileImage = url;
        await profile.save();
        await deleteFiles(previous);

        res.status(200).json({
            success: true,
            message: 'Profile image uploaded successfully',
            data: {
                profileImage: profile.profileImage
            }
        });

    } catch (error) {
        next(error);
    }
};

// ============================================
// SYSTEM STATISTICS
// ============================================

/**
 * @desc    Get system statistics
 * @route   GET /api/admin/stats
 * @access  Private/Admin
 */
const getSystemStats = async (req, res, next) => {
    try {
        const totalUsers = await User.countDocuments();
        const students = await User.countDocuments({ role: 'student' });
        const faculty = await User.countDocuments({ role: 'faculty' });
        const admins = await User.countDocuments({ role: 'admin' });
        const activeUsers = await User.countDocuments({ isActive: true });
        const inactiveUsers = await User.countDocuments({ isActive: false });

        res.status(200).json({
            success: true,
            data: {
                totalUsers,
                students,
                faculty,
                admins,
                activeUsers,
                inactiveUsers,
                lastUpdated: new Date()
            }
        });

    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Reset user password (Admin only)
 * @route   POST /api/admin/users/:id/reset-password
 * @access  Private/Admin
 */
const resetUserPassword = async (req, res, next) => {
    try {
        const { newPassword } = req.body;
        const userId = req.params.id;

        // Validate password
        if (!newPassword || newPassword.length < 8) {
            return res.status(400).json({
                success: false,
                message: 'Password must be at least 8 characters long'
            });
        }

        // Prevent admin from resetting own password through this endpoint
        if (userId === req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Use profile settings to change your own password'
            });
        }

        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Prevent resetting other admin passwords
        if (user.role === 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Cannot reset another admin\'s password'
            });
        }

        // Hash and update password
        user.password = await hashPassword(newPassword);
        user.mustChangePassword = true; // Force user to change password on next login
        await user.save();

        // Log activity
        await logAdmin.passwordReset(req.user.id, user, req);

        res.status(200).json({
            success: true,
            message: 'Password reset successfully. User must change password on next login.',
            data: {
                userId: user._id,
                email: user.email,
                mustChangePassword: user.mustChangePassword
            }
        });

    } catch (error) {
        next(error);
    }
};

module.exports = {
    // User Management
    createUser,
    getAllUsers,
    getUserById,
    updateUser,
    assignRole,
    toggleUserStatus,
    deleteUser,
    resetUserPassword,
    
    // Profile Management
    getMyProfile,
    updateMyProfile,
    uploadProfileImage,
    
    // Statistics
    getSystemStats
};
