/**
 * Authentication Middleware
 * Protects routes and verifies JWT tokens
 * 
 * Role Hierarchy:
 * - admin: Full system access, can manage all users and content
 * - faculty: Can manage own profile, view students
 * - student: Can manage own content, view faculty
 */

const jwt = require('jsonwebtoken');
const User = require('../models/User');

const FILE_COOKIE = 'cv_file_access';

const readCookie = (req, name) => {
    const match = (req.headers.cookie || '').split(/;\s*/).find((part) => part.startsWith(`${name}=`));
    return match ? decodeURIComponent(match.slice(name.length + 1)) : null;
};

const bearerToken = (req) => {
    const [scheme, token] = (req.headers.authorization || '').split(' ');
    return scheme === 'Bearer' ? token : null;
};

const authenticate = (getToken) => async (req, res, next) => {
    const deny = (message) => res.status(401).json({ success: false, message: `Not authorized - ${message}` });
    try {
        const token = getToken(req);
        if (!token) return deny('No token provided');

        let decoded;
        try {
            decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
        } catch (error) {
            return deny(error.name === 'TokenExpiredError' ? 'Token expired' : 'Invalid token');
        }

        const user = await User.findById(decoded.id);
        if (!user) return deny('User not found');
        if (!user.isActive) return deny('Account is deactivated');

        // A temporary password only allows choosing a new one
        const allowed = ['/api/auth/change-password', '/api/auth/me', '/api/auth/logout'];
        if (user.mustChangePassword && !allowed.includes(req.originalUrl.split('?')[0])) {
            return res.status(403).json({
                success: false,
                message: 'Please change your temporary password first',
                mustChangePassword: true
            });
        }

        req.user = user;
        next();
    } catch (error) {
        next(error);
    }
};

/** Every normal route: the token must be in the Authorization header. */
const protect = authenticate(bearerToken);

/**
 * File downloads only. Links and <img> tags cannot send a header, so login also sets
 * an HttpOnly cookie that the browser sends to /api/files and nowhere else.
 */
const protectFile = authenticate((req) => bearerToken(req) || readCookie(req, FILE_COOKIE));

/**
 * Authorize by role - Check if user has required role
 * Must be used AFTER protect middleware
 * 
 * Role Responsibilities:
 * - admin: Manage users, faculty, all content, system settings
 * - faculty: Manage own profile, view student directory
 * - student: Manage own notes/assignments, view faculty directory
 * 
 * @param  {...string} roles - Allowed roles (e.g., 'admin', 'faculty', 'student')
 */
const authorize = (...roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: `Access denied. Required role: ${roles.join(' or ')}`
            });
        }
        next();
    };
};

/**
 * Check if user is faculty - specific middleware for faculty routes
 */
const isFaculty = (req, res, next) => {
    if (req.user.role !== 'faculty') {
        return res.status(403).json({
            success: false,
            message: 'Access denied. Faculty only.'
        });
    }
    next();
};

/**
 * Check if user is admin - specific middleware for admin routes
 */
const isAdmin = (req, res, next) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({
            success: false,
            message: 'Access denied. Admin only.'
        });
    }
    next();
};

/**
 * Check if user can view faculty profiles
 * Students, faculty, and admin can all view
 */
const canViewFaculty = (req, res, next) => {
    const allowedRoles = ['student', 'faculty', 'admin'];
    if (!allowedRoles.includes(req.user.role)) {
        return res.status(403).json({
            success: false,
            message: 'Access denied.'
        });
    }
    next();
};

module.exports = {
    FILE_COOKIE,
    protect,
    protectFile,
    authorize,
    isFaculty,
    isAdmin,
    canViewFaculty
};
