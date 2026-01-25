/**
 * Activity Controller
 * Admin-only endpoints for viewing user activity logs
 */

const ActivityLog = require('../models/ActivityLog');
const User = require('../models/User');

/**
 * @desc    Get all activity logs with filters and pagination
 * @route   GET /api/admin/activity
 * @access  Private/Admin
 */
exports.getAllActivity = async (req, res) => {
    try {
        const { 
            role, 
            action, 
            userId, 
            from, 
            to, 
            page = 1, 
            limit = 50,
            search 
        } = req.query;

        // Build filter query
        const filter = {};

        if (role) filter.userRole = role;
        if (action) filter.actionType = action;
        if (userId) filter.userId = userId;

        // Date range filter
        if (from || to) {
            filter.createdAt = {};
            if (from) filter.createdAt.$gte = new Date(from);
            if (to) filter.createdAt.$lte = new Date(to);
        }

        // Search by user name or email
        if (search) {
            const users = await User.find({
                $or: [
                    { name: { $regex: search, $options: 'i' } },
                    { email: { $regex: search, $options: 'i' } }
                ]
            }).select('_id');
            
            filter.userId = { $in: users.map(u => u._id) };
        }

        // Pagination
        const skip = (parseInt(page) - 1) * parseInt(limit);

        // Get total count
        const total = await ActivityLog.countDocuments(filter);

        // Get logs with user details
        const logs = await ActivityLog.find(filter)
            .populate('userId', 'name email role')
            .sort({ createdAt: -1 })
            .limit(parseInt(limit))
            .skip(skip);

        res.status(200).json({
            success: true,
            count: logs.length,
            total,
            page: parseInt(page),
            pages: Math.ceil(total / parseInt(limit)),
            data: logs
        });
    } catch (error) {
        console.error('Get activity logs error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to retrieve activity logs',
            error: error.message
        });
    }
};

/**
 * @desc    Get activity logs for specific user
 * @route   GET /api/admin/activity/user/:userId
 * @access  Private/Admin
 */
exports.getUserActivity = async (req, res) => {
    try {
        const { userId } = req.params;
        const { page = 1, limit = 50 } = req.query;

        // Check if user exists
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Pagination
        const skip = (parseInt(page) - 1) * parseInt(limit);
        const total = await ActivityLog.countDocuments({ userId });

        // Get user's activity logs
        const logs = await ActivityLog.find({ userId })
            .sort({ createdAt: -1 })
            .limit(parseInt(limit))
            .skip(skip);

        res.status(200).json({
            success: true,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            },
            count: logs.length,
            total,
            page: parseInt(page),
            pages: Math.ceil(total / parseInt(limit)),
            data: logs
        });
    } catch (error) {
        console.error('Get user activity error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to retrieve user activity',
            error: error.message
        });
    }
};

/**
 * @desc    Get activity statistics
 * @route   GET /api/admin/activity/stats
 * @access  Private/Admin
 */
exports.getActivityStats = async (req, res) => {
    try {
        const { from, to } = req.query;

        // Build date filter
        const dateFilter = {};
        if (from || to) {
            dateFilter.createdAt = {};
            if (from) dateFilter.createdAt.$gte = new Date(from);
            if (to) dateFilter.createdAt.$lte = new Date(to);
        }

        // Get activity stats
        const [
            totalActivities,
            loginCount,
            failedLoginCount,
            noteActivities,
            assignmentActivities,
            adminActions,
            activityByRole,
            recentActivity
        ] = await Promise.all([
            ActivityLog.countDocuments(dateFilter),
            ActivityLog.countDocuments({ ...dateFilter, actionType: 'LOGIN_SUCCESS' }),
            ActivityLog.countDocuments({ ...dateFilter, actionType: 'LOGIN_FAILED' }),
            ActivityLog.countDocuments({ 
                ...dateFilter, 
                actionType: { $in: ['NOTE_CREATED', 'NOTE_UPDATED', 'NOTE_DELETED'] } 
            }),
            ActivityLog.countDocuments({ 
                ...dateFilter, 
                actionType: { $in: ['ASSIGNMENT_CREATED', 'ASSIGNMENT_SUBMITTED'] } 
            }),
            ActivityLog.countDocuments({ 
                ...dateFilter, 
                actionType: { $regex: 'ADMIN', $options: 'i' } 
            }),
            ActivityLog.aggregate([
                { $match: dateFilter },
                { $group: { _id: '$userRole', count: { $sum: 1 } } }
            ]),
            ActivityLog.find(dateFilter)
                .populate('userId', 'name email')
                .sort({ createdAt: -1 })
                .limit(10)
        ]);

        res.status(200).json({
            success: true,
            data: {
                totalActivities,
                logins: {
                    successful: loginCount,
                    failed: failedLoginCount
                },
                contentActivity: {
                    notes: noteActivities,
                    assignments: assignmentActivities
                },
                adminActions,
                activityByRole: activityByRole.reduce((acc, item) => {
                    acc[item._id] = item.count;
                    return acc;
                }, {}),
                recentActivity
            }
        });
    } catch (error) {
        console.error('Get activity stats error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to retrieve activity statistics',
            error: error.message
        });
    }
};

/**
 * @desc    Get unique action types for filtering
 * @route   GET /api/admin/activity/actions
 * @access  Private/Admin
 */
exports.getActionTypes = async (req, res) => {
    try {
        const actionTypes = await ActivityLog.distinct('actionType');
        
        res.status(200).json({
            success: true,
            data: actionTypes.sort()
        });
    } catch (error) {
        console.error('Get action types error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to retrieve action types',
            error: error.message
        });
    }
};
