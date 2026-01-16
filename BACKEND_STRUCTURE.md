# CourseVault Backend Project Structure

## Overview
This document explains the professional backend structure for CourseVault, following **industry best practices** and **RESTful API design principles**.

---

## 📂 Complete Folder Structure

```
server/
│
├── server.js                    # Main entry point - starts Express server
├── package.json                 # Project dependencies and scripts
├── .env                         # Environment variables (NOT in Git)
├── .gitignore                   # Files to ignore in Git
│
├── src/                         # Source code directory
│   │
│   ├── config/                  # Configuration files
│   │   └── db.js               # MongoDB connection setup
│   │
│   ├── controllers/             # Request handlers (business logic)
│   │   ├── authController.js   # Handle auth operations
│   │   ├── noteController.js   # Handle note operations
│   │   ├── assignmentController.js
│   │   ├── resourceController.js
│   │   └── examController.js
│   │
│   ├── models/                  # Database schemas (Mongoose)
│   │   ├── User.js             # User schema
│   │   ├── Note.js             # Note schema
│   │   ├── Assignment.js       # Assignment schema
│   │   ├── Resource.js         # Resource schema
│   │   └── Exam.js             # Exam schema
│   │
│   ├── routes/                  # API endpoint definitions
│   │   ├── authRoutes.js       # /api/auth/* routes
│   │   ├── noteRoutes.js       # /api/notes/* routes
│   │   ├── assignmentRoutes.js # /api/assignments/* routes
│   │   ├── resourceRoutes.js   # /api/resources/* routes
│   │   └── examRoutes.js       # /api/exams/* routes
│   │
│   ├── middleware/              # Custom middleware functions
│   │   ├── authMiddleware.js   # JWT verification
│   │   ├── validators.js       # Input validation rules
│   │   └── errorHandler.js     # Centralized error handling
│   │
│   └── utils/                   # Helper/utility functions
│       ├── jwtHelper.js        # JWT token generation/verification
│       └── passwordHelper.js   # Password hashing/comparison
│
└── uploads/                     # File upload storage (for Step 6)
    ├── notes/
    ├── assignments/
    └── resources/
```

---

## 📋 File Purpose Explained

### **Root Level Files**

#### `server.js` - Main Application File
**Purpose**: Entry point that starts the Express server

**What it does**:
1. Loads environment variables (`.env`)
2. Imports and configures Express
3. Connects to MongoDB database
4. Sets up middleware (CORS, JSON parser, logger)
5. Registers all API routes
6. Implements error handling
7. Starts the server on a port

**Why it's important**:  
This is the first file that runs when you start the app. It orchestrates everything.

**Example Flow**:
```bash
$ npm start
→ Runs server.js
→ Loads .env variables
→ Connects to MongoDB
→ Server listens on port 5000
```

---

#### `package.json` - Project Metadata
**Purpose**: Defines project dependencies and scripts

**What it contains**:
- **name**: Project name
- **version**: Current version
- **dependencies**: Required npm packages
- **devDependencies**: Development-only packages
- **scripts**: Commands to run (start, dev, test)

**Key Dependencies**:
```json
{
  "express": "Web framework",
  "mongoose": "MongoDB ODM",
  "bcryptjs": "Password hashing",
  "jsonwebtoken": "JWT authentication",
  "dotenv": "Environment variables",
  "cors": "Cross-origin requests",
  "express-validator": "Input validation",
  "morgan": "HTTP request logger"
}
```

**Why it's important**:  
`npm install` reads this file to download all dependencies. Without it, the project won't run.

---

#### `.env` - Environment Variables
**Purpose**: Store sensitive configuration data

**What it contains**:
```env
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb://localhost:27017/coursevault
JWT_SECRET=your_super_secret_key_here_change_in_production
JWT_EXPIRE=30d
CLIENT_URL=http://localhost:3000
```

**Why use .env?**:
- ✅ **Security**: Secrets not in source code
- ✅ **Flexibility**: Different configs for dev/production
- ✅ **Team Work**: Each developer has their own .env
- ✅ **Best Practice**: Industry standard

**❌ NEVER commit .env to Git!**  
Add it to `.gitignore` file.

---

#### `.gitignore` - Git Ignore Rules
**Purpose**: Tell Git which files NOT to track

**Typical content**:
```
node_modules/
.env
uploads/
*.log
.DS_Store
```

**Why it's important**:  
Prevents large files (node_modules) and secrets (.env) from being committed to Git.

---

## 📁 Folder Deep Dive

### **1. src/config/** - Configuration Files

#### `db.js` - Database Connection
**Purpose**: Establish connection to MongoDB

**What it does**:
1. Imports Mongoose
2. Reads `MONGO_URI` from `.env`
3. Connects to MongoDB
4. Logs success/error messages
5. Exports connection function

**Example Code**:
```javascript
const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB Connected:', conn.connection.host);
    } catch (error) {
        console.error('MongoDB Error:', error.message);
        process.exit(1); // Exit if can't connect
    }
};

module.exports = connectDB;
```

**Why separate this?**:  
- Clean separation of concerns
- Easy to add connection options
- Reusable in tests

---

### **2. src/models/** - Database Schemas

**Purpose**: Define the structure of data stored in MongoDB

**What models do**:
1. Define fields (name, email, password, etc.)
2. Set data types (String, Number, Date, Boolean)
3. Add validation rules (required, min/max length)
4. Create relationships (user owns notes)
5. Add indexes for faster queries

**Example Model Structure**:
```javascript
// User.js
const userSchema = new mongoose.Schema({
    name: {
        type: String,           // Data type
        required: true,         // Validation
        trim: true              // Remove whitespace
    },
    email: {
        type: String,
        required: true,
        unique: true,           // No duplicates
        lowercase: true
    },
    password: {
        type: String,
        required: true,
        minlength: 6,
        select: false           // Don't return in queries
    },
    role: {
        type: String,
        enum: ['student', 'admin'], // Only these values allowed
        default: 'student'
    }
}, {
    timestamps: true            // Adds createdAt, updatedAt
});
```

**Why use schemas?**:
- ✅ **Data Consistency**: All users have same structure
- ✅ **Validation**: Invalid data is rejected
- ✅ **Type Safety**: Numbers are numbers, strings are strings
- ✅ **Documentation**: Schema IS documentation

**Model Files in CourseVault**:
- `User.js` - User accounts
- `Note.js` - Study notes
- `Assignment.js` - Assignments
- `Resource.js` - Learning resources
- `Exam.js` - Exam schedules

---

### **3. src/controllers/** - Business Logic

**Purpose**: Handle the actual work when an API is called

**What controllers do**:
1. Receive request from route
2. Extract data from `req.body`, `req.params`, `req.query`
3. Validate data
4. Interact with database (CRUD)
5. Return JSON response

**Example Controller Function**:
```javascript
// noteController.js
const createNote = async (req, res) => {
    try {
        // 1. Get data from request
        const { title, content, category } = req.body;
        
        // 2. Get user from JWT (added by middleware)
        const userId = req.user.id;
        
        // 3. Create note in database
        const note = await Note.create({
            title,
            content,
            category,
            user: userId
        });
        
        // 4. Return success response
        res.status(201).json({
            success: true,
            message: 'Note created successfully',
            data: note
        });
    } catch (error) {
        // 5. Handle errors
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
```

**Why separate controllers?**:
- ✅ **Clean Routes**: Routes just map URLs to functions
- ✅ **Testable**: Easy to unit test
- ✅ **Reusable**: Same logic can be called from multiple routes
- ✅ **Readable**: Business logic in one place

**Controller Files**:
- `authController.js` - Register, login, profile, delete user
- `noteController.js` - CRUD for notes
- `assignmentController.js` - CRUD for assignments
- `resourceController.js` - CRUD for resources
- `examController.js` - CRUD for exams

---

### **4. src/routes/** - API Endpoints

**Purpose**: Define what URLs the API responds to

**What routes do**:
1. Map HTTP method + URL to controller function
2. Apply middleware (auth, validation)
3. Define which routes need authentication
4. Define which routes need specific roles

**Example Route File**:
```javascript
// noteRoutes.js
const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
    createNote,
    getNotes,
    getNote,
    updateNote,
    deleteNote
} = require('../controllers/noteController');

// All routes need authentication
router.use(protect);

// POST /api/notes - Create note
router.post('/', createNote);

// GET /api/notes - Get all notes
router.get('/', getNotes);

// GET /api/notes/:id - Get single note
router.get('/:id', getNote);

// PUT /api/notes/:id - Update note
router.put('/:id', updateNote);

// DELETE /api/notes/:id - Delete note
router.delete('/:id', deleteNote);

module.exports = router;
```

**Why separate routes?**:
- ✅ **Organization**: All note endpoints in one file
- ✅ **Clarity**: Easy to see all available endpoints
- ✅ **Modularity**: Routes mounted in `server.js`

**Route Structure Pattern**:
```
GET    /api/resource        → Get all
POST   /api/resource        → Create one
GET    /api/resource/:id    → Get one by ID
PUT    /api/resource/:id    → Update one by ID
PATCH  /api/resource/:id    → Partial update
DELETE /api/resource/:id    → Delete one by ID
```

This is called **RESTful routing**.

---

### **5. src/middleware/** - Request Processors

**Purpose**: Functions that run BEFORE controllers

**What middleware does**:
1. Modify request/response objects
2. Verify authentication (JWT)
3. Validate input data
4. Handle errors
5. Log requests

**Types of Middleware in CourseVault**:

#### A. **authMiddleware.js** - JWT Verification
```javascript
const protect = async (req, res, next) => {
    let token;
    
    // 1. Get token from header
    if (req.headers.authorization?.startsWith('Bearer')) {
        token = req.headers.authorization.split(' ')[1];
    }
    
    // 2. Check if token exists
    if (!token) {
        return res.status(401).json({
            success: false,
            message: 'Not authorized, no token'
        });
    }
    
    try {
        // 3. Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        // 4. Get user from database
        req.user = await User.findById(decoded.id);
        
        // 5. Continue to controller
        next();
    } catch (error) {
        res.status(401).json({
            success: false,
            message: 'Not authorized, invalid token'
        });
    }
};
```

**What it does**:  
Checks if user is logged in. If yes, adds user to `req.user`. If no, returns 401 error.

#### B. **validators.js** - Input Validation
```javascript
const { body } = require('express-validator');

const registerValidator = [
    body('name')
        .trim()
        .notEmpty().withMessage('Name is required')
        .isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
    body('email')
        .trim()
        .isEmail().withMessage('Please provide valid email'),
    body('password')
        .isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
];
```

**What it does**:  
Validates user input before it reaches controller. Prevents bad data.

#### C. **errorHandler.js** - Centralized Error Handling
```javascript
const errorHandler = (err, req, res, next) => {
    console.error(err.stack);
    
    res.status(err.statusCode || 500).json({
        success: false,
        message: err.message || 'Server Error',
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    });
};
```

**What it does**:  
Catches all errors in the app and returns consistent error responses.

**Why use middleware?**:
- ✅ **DRY Principle**: Don't repeat auth logic in every controller
- ✅ **Security**: Centralized authentication
- ✅ **Validation**: Catch bad data early
- ✅ **Error Handling**: Consistent error responses

---

### **6. src/utils/** - Helper Functions

**Purpose**: Reusable utility functions

#### A. **jwtHelper.js** - JWT Operations
```javascript
const jwt = require('jsonwebtoken');

// Generate JWT token
const generateToken = (userId) => {
    return jwt.sign(
        { id: userId },                    // Payload
        process.env.JWT_SECRET,            // Secret key
        { expiresIn: process.env.JWT_EXPIRE } // Expiration
    );
};

// Verify JWT token
const verifyToken = (token) => {
    return jwt.verify(token, process.env.JWT_SECRET);
};

module.exports = { generateToken, verifyToken };
```

#### B. **passwordHelper.js** - Password Operations
```javascript
const bcrypt = require('bcryptjs');

// Hash password
const hashPassword = async (password) => {
    const salt = await bcrypt.genSalt(10); // Generate salt
    return await bcrypt.hash(password, salt);
};

// Compare passwords
const comparePassword = async (enteredPassword, hashedPassword) => {
    return await bcrypt.compare(enteredPassword, hashedPassword);
};

module.exports = { hashPassword, comparePassword };
```

**Why separate utilities?**:
- ✅ **Reusability**: Used in multiple controllers
- ✅ **Testability**: Easy to test in isolation
- ✅ **Clarity**: Cleaner controller code

---

## 🎯 Request Flow Through Structure

**Example: User creates a note**

```
1. User sends: POST /api/notes
   Body: { title: "Math Notes", content: "..." }
   Header: Authorization: Bearer <token>

2. server.js routes request to noteRoutes

3. noteRoutes.js:
   - Applies protect middleware
   - Routes to createNote controller

4. authMiddleware.js (protect):
   - Extracts token from header
   - Verifies token
   - Gets user from database
   - Adds user to req.user
   - Calls next()

5. noteController.js (createNote):
   - Gets data from req.body
   - Gets user ID from req.user
   - Creates note in database using Note model
   - Returns JSON response

6. Response sent back to user:
   {
     success: true,
     message: "Note created",
     data: { _id, title, content, ... }
   }
```

---

## 📦 Dependencies Explained

| Package | Purpose | Why We Need It |
|---------|---------|----------------|
| **express** | Web framework | Handle HTTP requests, routing |
| **mongoose** | MongoDB ODM | Schema definition, queries |
| **bcryptjs** | Password hashing | Secure password storage |
| **jsonwebtoken** | JWT auth | Stateless authentication |
| **dotenv** | Environment vars | Load .env file |
| **cors** | Cross-origin | Allow frontend to call API |
| **express-validator** | Validation | Validate user input |
| **morgan** | HTTP logger | Log requests in development |
| **nodemon** (dev) | Auto-restart | Restart server on file changes |

---

## 🚀 npm Scripts Explained

```json
{
  "scripts": {
    "start": "node server.js",           // Production
    "dev": "nodemon server.js",          // Development (auto-restart)
    "test": "echo \"Error: no test specified\" && exit 1"
  }
}
```

**Usage**:
```bash
npm start      # Production mode (manual restart needed)
npm run dev    # Development mode (auto-restart on file save)
```

---

## ✅ Why This Structure?

1. **Separation of Concerns**: Each folder has ONE responsibility
2. **Scalability**: Easy to add new features (just add new model, controller, route)
3. **Maintainability**: Easy to find and fix bugs
4. **Team Collaboration**: Clear structure, everyone knows where things go
5. **Industry Standard**: This is how real companies structure Node.js apps
6. **Best Practices**: Follows Express.js community conventions

---

## 📚 Additional Files (Optional but Recommended)

```
server/
├── README.md           # Project documentation
├── .env.example        # Example .env (safe to commit)
├── .prettierrc         # Code formatting rules
├── .eslintrc.json      # Code linting rules
└── tests/              # Test files
    ├── auth.test.js
    ├── notes.test.js
    └── ...
```

---

This structure is **production-ready** and follows **Node.js best practices**!
