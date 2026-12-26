/**
 * Validation Middleware
 * Uses express-validator to validate request data
 */

const { body, validationResult } = require('express-validator');

/**
 * Handle validation errors
 * Returns 400 with error messages if validation fails
 */
const handleValidationErrors = (req, res, next) => {
    const errors = validationResult(req);
    
    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            message: 'Validation failed',
            errors: errors.array().map(err => ({
                field: err.path,
                message: err.msg
            }))
        });
    }
    
    next();
};

/**
 * Registration validation rules
 */
const registerValidation = [
    body('name')
        .trim()
        .notEmpty()
        .withMessage('Name is required')
        .isLength({ min: 2, max: 50 })
        .withMessage('Name must be between 2 and 50 characters'),
    
    body('email')
        .trim()
        .notEmpty()
        .withMessage('Email is required')
        .isEmail()
        .withMessage('Please provide a valid email')
        .normalizeEmail(),
    
    body('password')
        .notEmpty()
        .withMessage('Password is required')
        .isLength({ min: 8, max: 72 })
        .withMessage('Password must be 8 to 72 characters')
        .matches(/\d/)
        .withMessage('Password must contain at least one number'),
    
    handleValidationErrors
];

/**
 * Login validation rules
 */
const loginValidation = [
    body('email')
        .trim()
        .notEmpty()
        .withMessage('Email is required')
        .isEmail()
        .withMessage('Please provide a valid email')
        .normalizeEmail(),
    
    body('password')
        .notEmpty()
        .withMessage('Password is required'),
    
    handleValidationErrors
];

/**
 * Note validation rules
 */
const noteValidation = [
    body('title')
        .trim()
        .notEmpty()
        .withMessage('Title is required')
        .isLength({ max: 100 })
        .withMessage('Title cannot exceed 100 characters'),
    
    body('content')
        .notEmpty()
        .withMessage('Content is required'),
    
    body('category')
        .optional()
        .isIn(['class-notes', 'lecture-summary', 'study-guide', 'other'])
        .withMessage('Invalid category'),
    
    handleValidationErrors
];

/**
 * Assignment validation rules
 */
const assignmentValidation = [
    body('title')
        .trim()
        .notEmpty()
        .withMessage('Title is required')
        .isLength({ max: 100 })
        .withMessage('Title cannot exceed 100 characters'),
    
    body('subject')
        .trim()
        .notEmpty()
        .withMessage('Subject is required'),
    
    body('dueDate')
        .notEmpty()
        .withMessage('Due date is required')
        .isISO8601()
        .withMessage('Invalid date format'),
    
    body('status')
        .optional()
        .isIn(['pending', 'in-progress', 'submitted', 'graded'])
        .withMessage('Invalid status'),
    
    body('priority')
        .optional()
        .isIn(['low', 'medium', 'high'])
        .withMessage('Invalid priority'),
    
    handleValidationErrors
];

/**
 * Faculty validation rules (for create)
 */
const facultyValidation = [
    body('fullName')
        .trim()
        .notEmpty()
        .withMessage('Full name is required')
        .isLength({ min: 2, max: 100 })
        .withMessage('Full name must be between 2 and 100 characters'),
    
    body('designation')
        .trim()
        .notEmpty()
        .withMessage('Designation is required')
        .isIn([
            'Lecturer',
            'Senior Lecturer',
            'Assistant Professor',
            'Associate Professor',
            'Professor',
            'Visiting Faculty',
            'Adjunct Professor',
            'Department Head'
        ])
        .withMessage('Invalid designation'),
    
    body('department')
        .trim()
        .notEmpty()
        .withMessage('Department is required')
        .isLength({ max: 100 })
        .withMessage('Department cannot exceed 100 characters'),
    
    body('universityEmail')
        .trim()
        .notEmpty()
        .withMessage('Email is required')
        .isEmail()
        .withMessage('Please provide a valid email')
        .normalizeEmail(),
    
    body('bio')
        .optional()
        .isLength({ max: 1000 })
        .withMessage('Bio cannot exceed 1000 characters'),
    
    body('phone')
        .optional()
        .matches(/^[\d\s\-\+\(\)]+$/)
        .withMessage('Please provide a valid phone number'),
    
    handleValidationErrors
];

/**
 * Faculty update validation rules (all fields optional)
 */
const facultyUpdateValidation = [
    body('fullName')
        .optional()
        .trim()
        .isLength({ min: 2, max: 100 })
        .withMessage('Full name must be between 2 and 100 characters'),
    
    body('designation')
        .optional()
        .trim()
        .isIn([
            'Lecturer',
            'Senior Lecturer',
            'Assistant Professor',
            'Associate Professor',
            'Professor',
            'Visiting Faculty',
            'Adjunct Professor',
            'Department Head'
        ])
        .withMessage('Invalid designation'),
    
    body('department')
        .optional()
        .trim()
        .isLength({ max: 100 })
        .withMessage('Department cannot exceed 100 characters'),
    
    body('universityEmail')
        .optional()
        .trim()
        .isEmail()
        .withMessage('Please provide a valid email')
        .normalizeEmail(),
    
    body('bio')
        .optional()
        .isLength({ max: 1000 })
        .withMessage('Bio cannot exceed 1000 characters'),
    
    body('phone')
        .optional()
        .matches(/^[\d\s\-\+\(\)]+$/)
        .withMessage('Please provide a valid phone number'),
    
    handleValidationErrors
];

module.exports = {
    registerValidation,
    loginValidation,
    noteValidation,
    assignmentValidation,
    facultyValidation,
    facultyUpdateValidation,
    handleValidationErrors
};
