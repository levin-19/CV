# 🛡️ Validation & Error Handling Guide

This document explains the validation and error handling mechanisms implemented in CourseVault to ensure data integrity and provide meaningful error responses.

---

## 📋 Table of Contents

- [Overview](#overview)
- [Validation Strategy](#validation-strategy)
- [Input Validation](#input-validation)
- [Error Handling Architecture](#error-handling-architecture)
- [HTTP Status Codes](#http-status-codes)
- [Validation Examples](#validation-examples)
- [Error Response Format](#error-response-format)
- [Common Validation Rules](#common-validation-rules)
- [Best Practices](#best-practices)

---

## 🎯 Overview

CourseVault implements **two layers of validation**:

1. **Input Validation**: Using `express-validator` middleware
2. **Schema Validation**: Using Mongoose schema validators

Combined with a **centralized error handler**, this ensures:
- ✅ Clean, validated data reaches controllers
- ✅ Consistent error responses across all endpoints
- ✅ Meaningful error messages for frontend integration
- ✅ Protection against invalid/malicious input

---

## 🔍 Validation Strategy

### **Validation Flow:**

```
┌──────────────────────────────────────────────────────────────┐
│  1. CLIENT REQUEST                                            │
│     POST /api/notes                                           │
│     { "title": "", "content": "abc" }                        │
└──────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌──────────────────────────────────────────────────────────────┐
│  2. EXPRESS-VALIDATOR MIDDLEWARE (validators.js)              │
│     • Check required fields                                   │
│     • Validate data types                                     │
│     • Check format (email, URL, etc.)                         │
│     • Sanitize input                                          │
└──────────────────────────────────────────────────────────────┘
                            │
                 ┌──────────┴──────────┐
                 │                     │
            INVALID                VALID
                 │                     │
                 ▼                     ▼
┌─────────────────────────┐  ┌──────────────────────────────┐
│  3a. VALIDATION ERROR   │  │  3b. CONTROLLER LOGIC        │
│  Return 400 with errors │  │  Process request             │
└─────────────────────────┘  └──────────────────────────────┘
                                          │
                                          ▼
                            ┌──────────────────────────────┐
                            │  4. MONGOOSE VALIDATION      │
                            │  • Schema constraints        │
                            │  • Required fields           │
                            │  • Enum values               │
                            │  • Custom validators         │
                            └──────────────────────────────┘
                                          │
                                ┌─────────┴─────────┐
                                │                   │
                           INVALID              VALID
                                │                   │
                                ▼                   ▼
                    ┌────────────────────┐  ┌──────────────┐
                    │  5a. SCHEMA ERROR  │  │  5b. SUCCESS │
                    │  Return 400        │  │  Return 200  │
                    └────────────────────┘  └──────────────┘
```

---

## 🔒 Input Validation

### **validators.js Middleware:**

Located at: [server/src/middleware/validators.js](server/src/middleware/validators.js)

#### **1. Registration Validation:**

```javascript
const { body, validationResult } = require('express-validator');

exports.validateRegister = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ min: 2, max: 50 }).withMessage('Name must be 2-50 characters'),
  
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please provide a valid email')
    .normalizeEmail(),
  
  body('password')
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  
  body('role')
    .optional()
    .isIn(['student', 'admin']).withMessage('Role must be student or admin'),
  
  // Validation result handler
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    next();
  }
];
```

**Usage in Routes:**
```javascript
router.post('/register', validateRegister, register);
```

#### **2. Login Validation:**

```javascript
exports.validateLogin = [
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please provide a valid email'),
  
  body('password')
    .notEmpty().withMessage('Password is required'),
  
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    next();
  }
];
```

#### **3. Note Validation:**

```javascript
exports.validateNote = [
  body('title')
    .trim()
    .notEmpty().withMessage('Title is required')
    .isLength({ min: 3, max: 200 }).withMessage('Title must be 3-200 characters'),
  
  body('content')
    .trim()
    .notEmpty().withMessage('Content is required')
    .isLength({ min: 10 }).withMessage('Content must be at least 10 characters'),
  
  body('category')
    .optional()
    .isIn(['Class Notes', 'Lecture Summary', 'Study Guide', 'Personal Notes'])
    .withMessage('Invalid category'),
  
  body('tags')
    .optional()
    .isArray().withMessage('Tags must be an array'),
  
  body('isFavorite')
    .optional()
    .isBoolean().withMessage('isFavorite must be a boolean'),
  
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    next();
  }
];
```

#### **4. Assignment Validation:**

```javascript
exports.validateAssignment = [
  body('title')
    .trim()
    .notEmpty().withMessage('Title is required')
    .isLength({ min: 3, max: 200 }).withMessage('Title must be 3-200 characters'),
  
  body('description')
    .trim()
    .notEmpty().withMessage('Description is required'),
  
  body('dueDate')
    .notEmpty().withMessage('Due date is required')
    .isISO8601().withMessage('Due date must be a valid date'),
  
  body('course')
    .trim()
    .notEmpty().withMessage('Course is required'),
  
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high']).withMessage('Priority must be low, medium, or high'),
  
  body('status')
    .optional()
    .isIn(['pending', 'in-progress', 'submitted', 'graded'])
    .withMessage('Invalid status'),
  
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    next();
  }
];
```

#### **5. Resource Validation:**

```javascript
exports.validateResource = [
  body('title')
    .trim()
    .notEmpty().withMessage('Title is required')
    .isLength({ min: 3, max: 200 }).withMessage('Title must be 3-200 characters'),
  
  body('type')
    .notEmpty().withMessage('Type is required')
    .isIn(['Video', 'Article', 'PDF', 'Website', 'Other'])
    .withMessage('Invalid resource type'),
  
  body('url')
    .trim()
    .notEmpty().withMessage('URL is required')
    .isURL().withMessage('Please provide a valid URL'),
  
  body('description')
    .optional()
    .trim(),
  
  body('tags')
    .optional()
    .isArray().withMessage('Tags must be an array'),
  
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    next();
  }
];
```

#### **6. Exam Validation:**

```javascript
exports.validateExam = [
  body('course')
    .trim()
    .notEmpty().withMessage('Course is required'),
  
  body('examDate')
    .notEmpty().withMessage('Exam date is required')
    .isISO8601().withMessage('Exam date must be a valid date'),
  
  body('startTime')
    .notEmpty().withMessage('Start time is required')
    .matches(/^([01]\d|2[0-3]):([0-5]\d)$/).withMessage('Start time must be in HH:MM format'),
  
  body('duration')
    .notEmpty().withMessage('Duration is required')
    .isInt({ min: 30, max: 300 }).withMessage('Duration must be 30-300 minutes'),
  
  body('venue')
    .trim()
    .notEmpty().withMessage('Venue is required'),
  
  body('topics')
    .optional()
    .isArray().withMessage('Topics must be an array'),
  
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    next();
  }
];
```

---

## 🚨 Error Handling Architecture

### **errorHandler.js Middleware:**

Located at: [server/src/middleware/errorHandler.js](server/src/middleware/errorHandler.js)

```javascript
const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  // Log error for debugging
  console.error('Error:', err);

  // Mongoose bad ObjectId
  if (err.name === 'CastError') {
    const message = 'Resource not found';
    error = { message, statusCode: 404 };
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    const message = 'Duplicate field value entered';
    error = { message, statusCode: 400 };
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map(val => val.message).join(', ');
    error = { message, statusCode: 400 };
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    const message = 'Not authorized - Invalid token';
    error = { message, statusCode: 401 };
  }

  if (err.name === 'TokenExpiredError') {
    const message = 'Not authorized - Token expired';
    error = { message, statusCode: 401 };
  }

  // Multer file upload errors
  if (err.code === 'LIMIT_FILE_SIZE') {
    const message = 'File size exceeds 5MB limit';
    error = { message, statusCode: 400 };
  }

  res.status(error.statusCode || 500).json({
    success: false,
    message: error.message || 'Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};

module.exports = errorHandler;
```

**Usage in server.js:**
```javascript
const errorHandler = require('./src/middleware/errorHandler');

// Routes...

// Error handler (must be last middleware)
app.use(errorHandler);
```

---

## 📊 HTTP Status Codes

| Code | Status | Use Case |
|------|--------|----------|
| **200** | OK | Successful GET, PUT, PATCH, DELETE |
| **201** | Created | Successful POST (resource created) |
| **400** | Bad Request | Validation errors, invalid input |
| **401** | Unauthorized | Missing or invalid JWT token |
| **403** | Forbidden | Insufficient permissions (not admin) |
| **404** | Not Found | Resource doesn't exist |
| **500** | Server Error | Unhandled server-side errors |

---

## 🧪 Validation Examples

### **Example 1: Missing Required Field**

**Request:**
```http
POST /api/notes
Authorization: Bearer <token>
Content-Type: application/json

{
  "content": "This is my note content"
}
```

**Response (400):**
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "type": "field",
      "value": "",
      "msg": "Title is required",
      "path": "title",
      "location": "body"
    }
  ]
}
```

---

### **Example 2: Invalid Email Format**

**Request:**
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "invalid-email",
  "password": "password123"
}
```

**Response (400):**
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "type": "field",
      "value": "invalid-email",
      "msg": "Please provide a valid email",
      "path": "email",
      "location": "body"
    }
  ]
}
```

---

### **Example 3: Password Too Short**

**Request:**
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "123"
}
```

**Response (400):**
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "type": "field",
      "value": "123",
      "msg": "Password must be at least 6 characters",
      "path": "password",
      "location": "body"
    }
  ]
}
```

---

### **Example 4: Invalid Enum Value**

**Request:**
```http
POST /api/assignments
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Math Assignment",
  "description": "Solve problems 1-10",
  "dueDate": "2026-01-20",
  "course": "Mathematics",
  "priority": "urgent"
}
```

**Response (400):**
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "type": "field",
      "value": "urgent",
      "msg": "Priority must be low, medium, or high",
      "path": "priority",
      "location": "body"
    }
  ]
}
```

---

### **Example 5: Mongoose Validation Error**

**Request:**
```http
POST /api/exams
Authorization: Bearer <token>
Content-Type: application/json

{
  "course": "Physics",
  "examDate": "2026-01-25",
  "startTime": "09:00",
  "duration": 500,
  "venue": "Hall A"
}
```

**Response (400):**
```json
{
  "success": false,
  "message": "Duration must be between 30 and 300 minutes"
}
```

---

### **Example 6: Unauthorized (Missing Token)**

**Request:**
```http
GET /api/notes
```

**Response (401):**
```json
{
  "success": false,
  "message": "Not authorized - No token provided"
}
```

---

### **Example 7: Forbidden (Insufficient Permissions)**

**Request:**
```http
DELETE /api/auth/user/507f1f77bcf86cd799439011
Authorization: Bearer <student_token>
```

**Response (403):**
```json
{
  "success": false,
  "message": "Not authorized - Admin access required"
}
```

---

### **Example 8: Resource Not Found**

**Request:**
```http
GET /api/notes/invalidObjectId123
Authorization: Bearer <token>
```

**Response (404):**
```json
{
  "success": false,
  "message": "Resource not found"
}
```

---

### **Example 9: File Upload Error (Size Limit)**

**Request:**
```http
POST /api/assignments/507f1f77bcf86cd799439011/upload
Authorization: Bearer <token>
Content-Type: multipart/form-data

file: [10MB_file.pdf]
```

**Response (400):**
```json
{
  "success": false,
  "message": "File size exceeds 5MB limit"
}
```

---

### **Example 10: File Upload Error (Invalid Type)**

**Request:**
```http
POST /api/assignments/507f1f77bcf86cd799439011/upload
Authorization: Bearer <token>
Content-Type: multipart/form-data

file: [virus.exe]
```

**Response (400):**
```json
{
  "success": false,
  "message": "File type .exe is not supported"
}
```

---

## 📝 Error Response Format

All errors follow a **consistent JSON format**:

```javascript
{
  "success": false,           // Always false for errors
  "message": "Error message",  // Human-readable error
  "errors": [...]              // Optional: array of validation errors
}
```

**Development Mode** (includes stack trace):
```javascript
{
  "success": false,
  "message": "Server Error",
  "stack": "Error: ...\n    at ..."
}
```

---

## 📋 Common Validation Rules

### **String Validation:**
```javascript
body('fieldName')
  .trim()                                    // Remove whitespace
  .notEmpty().withMessage('Required')        // Not empty
  .isLength({ min: 3, max: 100 })           // Length range
  .matches(/^[a-zA-Z\s]+$/)                 // Regex pattern
  .escape()                                  // Escape HTML characters
```

### **Email Validation:**
```javascript
body('email')
  .trim()
  .notEmpty().withMessage('Email is required')
  .isEmail().withMessage('Invalid email')
  .normalizeEmail()                          // Lowercase, remove dots
```

### **URL Validation:**
```javascript
body('url')
  .trim()
  .notEmpty().withMessage('URL is required')
  .isURL().withMessage('Invalid URL')
```

### **Date Validation:**
```javascript
body('date')
  .notEmpty().withMessage('Date is required')
  .isISO8601().withMessage('Invalid date format')  // YYYY-MM-DD
```

### **Number Validation:**
```javascript
body('age')
  .notEmpty().withMessage('Age is required')
  .isInt({ min: 18, max: 100 }).withMessage('Age must be 18-100')
```

### **Enum Validation:**
```javascript
body('status')
  .isIn(['pending', 'approved', 'rejected'])
  .withMessage('Invalid status')
```

### **Array Validation:**
```javascript
body('tags')
  .optional()
  .isArray().withMessage('Tags must be an array')
  .custom((tags) => tags.every(tag => typeof tag === 'string'))
  .withMessage('All tags must be strings')
```

### **Boolean Validation:**
```javascript
body('isActive')
  .optional()
  .isBoolean().withMessage('Must be true or false')
```

---

## ✅ Best Practices

### **1. Validate Early**
- Apply validation middleware **before** controller functions
- Fail fast to reduce processing

### **2. Sanitize Input**
```javascript
body('name')
  .trim()           // Remove whitespace
  .escape()         // Escape HTML characters
  .normalizeEmail() // Normalize emails
```

### **3. Use Specific Error Messages**
```javascript
// ❌ Bad
.notEmpty().withMessage('Invalid')

// ✅ Good
.notEmpty().withMessage('Title is required')
```

### **4. Chain Validators**
```javascript
body('email')
  .trim()
  .notEmpty().withMessage('Email is required')
  .isEmail().withMessage('Please provide a valid email')
  .normalizeEmail()
```

### **5. Optional Fields**
```javascript
body('bio')
  .optional()                              // Allow undefined
  .isLength({ max: 500 })                 // But if provided, validate
```

### **6. Custom Validators**
```javascript
body('password')
  .custom((value, { req }) => {
    if (value !== req.body.confirmPassword) {
      throw new Error('Passwords do not match');
    }
    return true;
  })
```

### **7. Conditional Validation**
```javascript
body('studentId')
  .if(body('role').equals('student'))      // Only validate if student
  .notEmpty().withMessage('Student ID required for students')
```

### **8. Database-Level Validation**
Use Mongoose schemas for **schema constraints**:
```javascript
const noteSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    minlength: [3, 'Title must be at least 3 characters'],
    maxlength: [200, 'Title cannot exceed 200 characters']
  }
});
```

### **9. Centralized Error Handling**
- Use a **single error handler** at the end of middleware chain
- Handle all error types in one place
- Consistent error format across all endpoints

### **10. Log Errors in Development**
```javascript
if (process.env.NODE_ENV === 'development') {
  console.error('Error:', err);
}
```

---

## 🔍 Testing Validation

### **Test Case 1: Valid Input**
```javascript
// Should pass validation
POST /api/notes
{
  "title": "My Study Notes",
  "content": "This is the content of my notes...",
  "category": "Class Notes",
  "tags": ["math", "calculus"]
}
// Expected: 201 Created
```

### **Test Case 2: Missing Required Field**
```javascript
// Should fail validation
POST /api/notes
{
  "content": "Content without title"
}
// Expected: 400 Bad Request with error message
```

### **Test Case 3: Invalid Data Type**
```javascript
// Should fail validation
POST /api/exams
{
  "course": "Math",
  "examDate": "not-a-date",
  "startTime": "09:00",
  "duration": 120,
  "venue": "Hall A"
}
// Expected: 400 Bad Request
```

---

## 🎓 Summary

CourseVault's validation and error handling system ensures:

1. ✅ **Data Integrity**: All input is validated before processing
2. ✅ **Security**: Protection against XSS, SQL injection, invalid input
3. ✅ **User Experience**: Clear, actionable error messages
4. ✅ **Consistency**: Standard error format across all endpoints
5. ✅ **Debugging**: Stack traces in development mode
6. ✅ **Maintainability**: Centralized error handling logic

---

## 📚 Related Documentation

- [CRUD_APIS.md](CRUD_APIS.md) - API endpoint documentation
- [AUTHENTICATION.md](AUTHENTICATION.md) - JWT authentication guide
- [POSTMAN_GUIDE.md](POSTMAN_GUIDE.md) - API testing guide
- [BACKEND_STRUCTURE.md](BACKEND_STRUCTURE.md) - Backend architecture

---

**Made with ❤️ for data integrity and security**
