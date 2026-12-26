/**
 * Authentication Controller
 * Handles user registration, login, and profile operations
 */

const User = require('../models/User');
const { generateToken } = require('../utils/jwtHelper');
const { hashPassword, comparePassword } = require('../utils/passwordHelper');
const { logAuth } = require('../utils/activityLogger');
const limiter = require('../utils/loginLimiter');
const { FILE_COOKIE } = require('../middleware/authMiddleware');
const { fail } = require('../utils/request');

const cookieOptions = {
    httpOnly: true,
    sameSite: 'strict',
    secure: Boolean(process.env.VERCEL),
    path: '/api/files'
};

const startSession = (res, token) => {
    const { exp } = require('jsonwebtoken').decode(token);
    res.cookie(FILE_COOKIE, token, { ...cookieOptions, expires: new Date(exp * 1000) });
};

/**
 * @desc    Register a new user
 * @route   POST /api/auth/register
 * @access  Public
 */
const register = async (req, res, next) => {
    try {
        const { name, email, password } = req.body;

        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: 'User already exists with this email'
            });
        }

        // Hash password
        const hashedPassword = await hashPassword(password);

        // Create new user
        const user = await User.create({
            name,
            email,
            password: hashedPassword
        });

        const token = generateToken(user._id);
        startSession(res, token);

        res.status(201).json({
            success: true,
            message: 'User registered successfully',
            data: {
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    role: user.role
                },
                token
            }
        });

    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Login user
 * @route   POST /api/auth/login
 * @access  Public
 */
const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        if (await limiter.isBlocked(email, req.ip)) {
            return fail(res, 429, 'Too many failed logins. Please wait 15 minutes and try again.');
        }

        // Check if user exists
        const user = await User.findOne({ email }).select('+password');
        if (!user) {
            // Log failed login attempt
            await limiter.recordFailure(email, req.ip);
            await logAuth.loginFailed(email, req);
            
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        // Check password
        const isMatch = await comparePassword(password, user.password);
        if (!isMatch) {
            // Log failed login attempt
            await limiter.recordFailure(email, req.ip);
            await logAuth.loginFailed(email, req);
            
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        await limiter.recordSuccess(email, req.ip);

        // Check if account is active
        if (!user.isActive) {
            return res.status(403).json({
                success: false,
                message: 'Account has been deactivated. Please contact administrator.'
            });
        }

        // Update last login
        user.lastLogin = new Date();
        await user.save();

        // Log successful login
        await logAuth.loginSuccess(user._id, user.role, req);

        const token = generateToken(user._id);
        startSession(res, token);

        res.status(200).json({
            success: true,
            message: 'Login successful',
            data: {
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                    mustChangePassword: user.mustChangePassword || false
                },
                token
            }
        });

    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Get current logged in user
 * @route   GET /api/auth/me
 * @access  Private
 */
const getMe = async (req, res, next) => {
    try {
        const user = await User.findById(req.user.id);

        res.status(200).json({
            success: true,
            data: {
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                    createdAt: user.createdAt
                }
            }
        });

    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Logout user (client-side token removal)
 * @route   POST /api/auth/logout
 * @access  Private
 */
const logout = async (req, res, next) => {
    try {
        res.clearCookie(FILE_COOKIE, cookieOptions);
        res.status(200).json({
            success: true,
            message: 'Logged out successfully'
        });

    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Delete user by ID (Admin only)
 * @route   DELETE /api/auth/user/:id
 * @access  Private/Admin
 */
const deleteUser = async (req, res, next) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Prevent deleting yourself
        if (user._id.toString() === req.user.id) {
            return res.status(400).json({
                success: false,
                message: 'You cannot delete your own account'
            });
        }

        await user.deleteOne();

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

/**
 * @desc    Get all users (Admin only)
 * @route   GET /api/auth/users
 * @access  Private/Admin
 */
const getAllUsers = async (req, res, next) => {
    try {
        const users = await User.find().select('-password');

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
 * @desc    Update user status or role (Admin only)
 * @route   PATCH /api/auth/user/:id/status
 * @access  Private/Admin
 */
const updateUserStatus = async (req, res, next) => {
    try {
        const { role, isActive } = req.body;

        // Find user
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Prevent admin from modifying their own role/status
        if (user._id.toString() === req.user._id.toString()) {
            return res.status(400).json({
                success: false,
                message: 'You cannot modify your own status or role'
            });
        }

        // Update fields if provided
        if (role !== undefined) {
            if (!['student', 'admin'].includes(role)) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid role. Must be student or admin'
                });
            }
            user.role = role;
        }

        if (isActive !== undefined) {
            if (typeof isActive !== 'boolean') {
                return res.status(400).json({
                    success: false,
                    message: 'isActive must be a boolean'
                });
            }
            user.isActive = isActive;
        }

        await user.save();

        res.status(200).json({
            success: true,
            message: 'User status updated successfully',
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
 * @desc    Update user details (Admin only)
 * @route   PUT /api/auth/user/:id
 * @access  Private (Admin only)
 */
const updateUser = async (req, res, next) => {
    try {
        const { name, email, role, password } = req.body;
        const userId = req.params.id;

        // Find user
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
        if (role) user.role = role;
        
        // Update password if provided
        if (password) {
            const { hashPassword } = require('../utils/passwordHelper');
            user.password = await hashPassword(password);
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
 * @desc    Change own password (also used to replace a temporary password)
 * @route   POST /api/auth/change-password
 * @access  Private
 */
const changePassword = async (req, res, next) => {
    try {
        const { currentPassword, newPassword } = req.body;
        if (typeof currentPassword !== 'string' || typeof newPassword !== 'string') {
            return fail(res, 400, 'Current and new password are required');
        }
        if (newPassword.length < 8 || newPassword.length > 72 || !/\d/.test(newPassword)) {
            return fail(res, 400, 'New password must be 8 to 72 characters and contain a number');
        }
        if (newPassword === currentPassword) {
            return fail(res, 400, 'New password must be different from the current one');
        }

        const user = await User.findById(req.user._id).select('+password');
        if (await limiter.isBlocked(user.email, req.ip)) {
            return fail(res, 429, 'Too many failed attempts. Please wait 15 minutes and try again.');
        }
        if (!(await comparePassword(currentPassword, user.password))) {
            return fail(res, 400, 'Current password is wrong');
        }
        await limiter.recordSuccess(user.email, req.ip);

        user.password = await hashPassword(newPassword);
        user.mustChangePassword = false;
        await user.save();
        await logAuth.passwordChanged(user._id, user.role, req);

        res.json({ success: true, message: 'Password changed successfully' });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    changePassword,
    register,
    login,
    getMe,
    logout,
    deleteUser,
    getAllUsers,
    updateUserStatus,
    updateUser
};
