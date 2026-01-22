# 🎓 CourseVault - University Student Platform

> A full-stack web application for university students to manage notes, assignments, resources, and exam schedules.

![Node.js](https://img.shields.io/badge/Node.js-v18+-green)
![Express](https://img.shields.io/badge/Express-v4.18-blue)
![MongoDB](https://img.shields.io/badge/MongoDB-v6.0-brightgreen)
![License](https://img.shields.io/badge/License-ISC-yellow)

---

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Technologies Used](#technologies-used)
- [System Architecture](#system-architecture)
- [Project Structure](#project-structure)
- [Installation & Setup](#installation--setup)
- [Environment Variables](#environment-variables)
- [API Endpoints](#api-endpoints)
- [Testing with Postman](#testing-with-postman)
- [Frontend Integration](#frontend-integration)
- [Security Features](#security-features)
- [Documentation](#documentation)
- [Contributing](#contributing)
- [License](#license)
- [Author](#author)

---

## 🎯 Overview

**CourseVault** is a comprehensive academic management platform designed to help university students organize their academic life effectively. Students can:

- 📝 Create and manage study notes with categorization
- 📚 Track assignments with status and priority
- 🔗 Access curated online learning resources
- 📅 View exam schedules and routines
- 📤 Upload assignment files
- 🔍 Search notes and resources
- 👤 Manage user profiles with authentication

The platform follows modern web development practices with a **RESTful API backend** built on Node.js/Express and MongoDB database, ready for any frontend framework or vanilla JavaScript integration.

---

## ✨ Features

### **For Students:**
- ✅ User registration and authentication (JWT-based)
- ✅ Create, read, update, and delete notes
- ✅ Organize notes by categories (class notes, lecture summaries, study guides)
- ✅ Mark notes as favorites
- ✅ Search notes by keywords
- ✅ Track assignments with due dates and status
- ✅ Upload files to assignments (PDF, DOC, images)
- ✅ Mark assignments as submitted
- ✅ Access online learning resources (videos, articles, PDFs)
- ✅ View exam schedules with venue and time details
- ✅ Filter assignments by status (pending, in-progress, submitted, graded)
- ✅ Tag-based organization for easy discovery
- ✅ **Browse faculty directory** 👩‍🏫
- ✅ **Search faculty by name, department, or courses** 👩‍🏫
- ✅ **View faculty profiles with contact info** 👩‍🏫

### **For Faculty:** 👩‍🏫 **NEW**
- ✅ **Faculty login with role-based access**
- ✅ **Create and manage own faculty profile**
- ✅ **Upload profile photo (JPG/PNG, 5MB max)**
- ✅ **Add courses taught, office hours, bio**
- ✅ **Update contact information**
- ✅ **Profile separated from authentication (secure architecture)**

### **For Administrators (Super Admin):** 🛡️ **NEW**
- ✅ **Super Admin system authority**
- ✅ **Create all users (students & faculty)**
- ✅ **Assign and modify user roles**
- ✅ **Activate/deactivate user accounts**
- ✅ **Delete any user or profile**
- ✅ **Manage admin profile with photo**
- ✅ **View system statistics (user counts)**
- ✅ **Single admin policy (created via seed script)**
- ✅ **Protected admin account (cannot delete self)**
- ✅ **Track user creation and activity**
- ✅ **Manage faculty profiles (CRUD)** 👩‍🏫
- ✅ **Upload faculty profile photos** 👩‍🏫
- ✅ **Set temporary passwords for new users**
- ✅ **Force password change on first login**

### **Technical Features:**
- ✅ RESTful API design
- ✅ JWT authentication and authorization
- ✅ Password hashing with bcrypt
- ✅ Input validation with express-validator
- ✅ File uploads with Multer
- ✅ MongoDB database with Mongoose ODM
- ✅ CORS enabled for frontend integration
- ✅ Error handling middleware
- ✅ Environment-based configuration
- ✅ Comprehensive API documentation

---

## 🛠️ Technologies Used

### **Backend:**
| Technology | Version | Purpose |
|------------|---------|---------|
| **Node.js** | v18+ | JavaScript runtime |
| **Express.js** | v4.18 | Web framework |
| **MongoDB** | v6.0+ | NoSQL database |
| **Mongoose** | v8.0 | MongoDB ODM |
| **bcryptjs** | v2.4 | Password hashing |
| **jsonwebtoken** | v9.0 | JWT authentication |
| **Multer** | v1.4 | File uploads |
| **express-validator** | v7.0 | Input validation |
| **dotenv** | v16.3 | Environment variables |
| **cors** | v2.8 | Cross-origin requests |
| **morgan** | v1.10 | HTTP request logger |

### **Development Tools:**
- **nodemon** - Auto-restart server on changes
- **Postman** - API testing
- **MongoDB Compass** - Database GUI

### **Frontend:**
- **HTML5** - Semantic markup
- **CSS3** - Modern responsive design
- **Vanilla JavaScript** - No framework dependencies
- **Fetch API** - RESTful API integration
- **LocalStorage** - JWT token management

---

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      CLIENT (Frontend)                       │
│                HTML, CSS, JavaScript / React                 │
│                                                               │
│  ┌───────────┐  ┌───────────┐  ┌──────────────────────┐    │
│  │   Login   │  │ Dashboard │  │  Notes/Assignments   │    │
│  │   Page    │  │   Page    │  │      Pages           │    │
│  └───────────┘  └───────────┘  └──────────────────────┘    │
│  ┌───────────┐  ┌───────────────────────────────────┐       │
│  │   Admin   │  │     Admin User Management         │       │
│  │ Dashboard │  │     (Super Admin Only)            │       │
│  └───────────┘  └───────────────────────────────────┘       │
└─────────────────────────────────────────────────────────────┘
                            │
                            │ HTTP REST API (JSON)
                            │ Authorization: Bearer JWT
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                      SERVER (Backend)                        │
│                   Node.js + Express.js                       │
│                                                               │
│  ┌──────────────────────────────────────────────────────┐  │
│  │                  Middleware Layer                     │  │
│  │  • CORS  • Body Parser  • JWT Auth  • Validation    │  │
│  │  • authorize('admin')  • authorize('faculty')        │  │
│  └──────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────┐  │
│  │                  Routes Layer                         │  │
│  │  /api/auth  /api/notes  /api/assignments            │  │
│  │  /api/admin  /api/faculty  /api/resources           │  │
│  └──────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────┐  │
│  │                Controllers Layer                      │  │
│  │  authController  noteController  adminController     │  │
│  │  facultyController  resourceController               │  │
│  └──────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────┐  │
│  │                  Models Layer                         │  │
│  │  User  Note  Assignment  Resource  Exam              │  │
│  │  FacultyProfile  AdminProfile                        │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                            │
                            │ Mongoose ODM
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                    DATABASE (MongoDB)                        │
│                                                               │
│  ┌──────┐  ┌──────┐  ┌────────────┐  ┌─────────┐  ┌─────┐  │
│  │Users │  │Notes │  │Assignments │  │Resources│  │Exams│  │
│  └──────┘  └──────┘  └────────────┘  └─────────┘  └─────┘  │
│  ┌─────────────────┐  ┌─────────────────┐                   │
│  │FacultyProfiles  │  │  AdminProfile   │                   │
│  └─────────────────┘  └─────────────────┘                   │
└─────────────────────────────────────────────────────────────┘
```

**Role-Based Authorization Hierarchy:**

```
┌─────────────────────────────────────────────────────────────┐
│                        SUPER ADMIN                           │
│                     (Single Account)                         │
│  • Full system access                                        │
│  • Create/delete all users                                   │
│  • Assign/change roles                                       │
│  • Activate/deactivate accounts                              │
│  • Manage all profiles                                       │
│  • Cannot delete self or change own role                     │
└──────────────────────┬───────────────────────────────────────┘
                       │ Creates & Manages
        ┌──────────────┴──────────────┐
        ▼                              ▼
┌───────────────────┐          ┌───────────────────┐
│      FACULTY      │          │      STUDENT      │
│  • View students  │          │  • View own data  │
│  • Manage profile │          │  • Create notes   │
│  • Upload photo   │          │  • Assignments    │
│  • Office hours   │          │  • View resources │
│  • Bio & courses  │          │  • View faculty   │
└───────────────────┘          └───────────────────┘
```

**Key Design Patterns:**
- **MVC Architecture**: Models, Views (frontend), Controllers
- **RESTful API**: Standard HTTP methods and endpoints
- **Middleware Pipeline**: Request → Auth → Validation → Controller → Response
- **JWT Authentication**: Stateless token-based auth
- **Repository Pattern**: Mongoose models as data access layer
- **Role-Based Access Control (RBAC)**: Three-tier authorization
- **Single Admin Pattern**: One super admin created via seed script

---

## 📁 Project Structure

```
coursevault/
│
├── server/                          # Backend application
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js               # MongoDB connection
│   │   ├── controllers/
│   │   │   ├── authController.js   # Auth logic
│   │   │   ├── noteController.js   # Note operations
│   │   │   ├── assignmentController.js
│   │   │   ├── resourceController.js
│   │   │   └── examController.js
│   │   ├── models/
│   │   │   ├── User.js             # User schema
│   │   │   ├── Note.js             # Note schema
│   │   │   ├── Assignment.js
│   │   │   ├── Resource.js
│   │   │   └── Exam.js
│   │   ├── routes/
│   │   │   ├── authRoutes.js       # Auth endpoints
│   │   │   ├── noteRoutes.js
│   │   │   ├── assignmentRoutes.js
│   │   │   ├── resourceRoutes.js
│   │   │   └── examRoutes.js
│   │   ├── middleware/
│   │   │   ├── authMiddleware.js   # JWT verification
│   │   │   ├── uploadMiddleware.js # File uploads
│   │   │   ├── validators.js       # Input validation
│   │   │   └── errorHandler.js     # Error handling
│   │   └── utils/
│   │       ├── jwtHelper.js        # JWT utilities
│   │       └── passwordHelper.js   # Password hashing
│   ├── uploads/                     # File storage
│   │   ├── assignments/
│   │   ├── notes/
│   │   └── resources/
│   ├── .env                         # Environment variables (not in Git)
│   ├── .env.example                 # Environment template
│   ├── .gitignore
│   ├── package.json
│   └── server.js                    # Entry point
│
├── client/                          # Frontend application
│   ├── index.html                   # Login/Register page
│   ├── dashboard.html               # Main dashboard
│   ├── notes.html                   # Notes management
│   ├── assignments.html             # Assignments tracking
│   ├── resources.html               # Learning resources
│   ├── exams.html                   # Exam schedule
│   ├── css/
│   │   └── style.css               # Complete styling
│   └── js/
│       ├── auth.js                  # Authentication logic
│       ├── dashboard.js             # Dashboard functionality
│       ├── notes.js                 # Notes CRUD operations
│       ├── assignments.js           # Assignments & file upload
│       ├── resources.js             # Resources management
│       └── exams.js                 # Exams management
│
├── ARCHITECTURE.md                  # System architecture guide
├── BACKEND_STRUCTURE.md             # Backend structure explained
├── DATABASE_SCHEMA.md               # Database schema documentation
├── AUTHENTICATION.md                # Auth & authorization guide
├── CRUD_APIS.md                     # Complete API reference
├── FILE_UPLOAD.md                   # File upload guide
├── VALIDATION_ERROR_HANDLING.md     # Validation & error handling guide
├── ENVIRONMENT_VARIABLES.md         # Environment variables guide
├── POSTMAN_GUIDE.md                 # Postman testing guide
└── README.md                        # This file
```

---

## 🚀 Installation & Setup

### **Prerequisites:**
- [Node.js](https://nodejs.org/) (v18 or higher)
- [MongoDB](https://www.mongodb.com/try/download/community) (v6.0 or higher)
- [Git](https://git-scm.com/)
- [Postman](https://www.postman.com/) (for API testing)

### **Step 1: Clone Repository**
```bash
git clone <repository-url>
cd coursevault
```

### **Step 2: Install Dependencies**
```bash
cd server
npm install
```

### **Step 3: Setup Environment Variables**
Create `.env` file in `server/` directory:
```bash
cp .env.example .env
```

Edit `.env` file:
```env
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb://localhost:27017/coursevault
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRE=30d
CLIENT_URL=http://localhost:3000
```

**Important**: Generate a strong `JWT_SECRET`:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### **Step 4: Start MongoDB**
Make sure MongoDB is running:
```bash
# Linux/Mac
sudo systemctl start mongod

# Or using MongoDB Compass GUI
```

### **Step 5: Start Development Server**
```bash
npm run dev
```

Server should start at: **http://localhost:5000**

You should see:
```
╔═══════════════════════════════════════════╗
║   🎓 CourseVault Server Started! 🎓      ║
║   Mode: development                       ║
║   Port: 5000                              ║
║   URL:  http://localhost:5000             ║
╚═══════════════════════════════════════════╝

╔═══════════════════════════════════════════╗
║   📦 MongoDB Connected Successfully!      ║
║   Host: localhost                         ║
║   Database: Start Frontend (Optional)**

Open [client/index.html](client/index.html) in your browser:
```bash
# Option 1: Double-click index.html

# Option 2: Use Live Server (VS Code extension)
# Right-click index.html → "Open with Live Server"

# Option 3: Use Python HTTP server
cd client
python -m http.server 3000
# Open http://localhost:3000
```

### **Step 7: coursevault                   ║
╚═══════════════════════════════════════════╝
```

### **Step 6: Create Super Admin Account** 🛡️ **IMPORTANT**

Run the admin seed script **ONE TIME ONLY**:
```bash
cd server
node src/seeds/createAdmin.js
```

You should see:
```
🛡️  ============================================
    CourseVault Admin Seed Script
    ============================================
✅  Admin created successfully!
📧  Email: admin@coursevault.edu
🔑  Password: Admin@2026Secure!
🛡️  Role: Super Admin
⚠️  IMPORTANT: Change password after first login
    This script can only be run once!
```

**Default Admin Credentials:**
- **Email**: `admin@coursevault.edu`
- **Password**: `Admin@2026Secure!`

**Security Notes:**
- ⚠️ Change password immediately after first login
- ⚠️ Only ONE admin can exist in the system
- ⚠️ Admin cannot be created via API endpoints
- ⚠️ Admin account cannot be deleted or deactivated
- ⚠️ If you need to reset admin, manually delete from MongoDB and re-run seed script

### **Step 7: Test API Health**
Open browser or Postman:
```
GET http://localhost:5000/api/health
```

Expected response:
```json
{
  "success": true,
  "message": "CourseVault API is running!",
  "timestamp": "2026-01-16T10:00:00.000Z"
}
```

---

## 🌍 Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `NODE_ENV` | Environment mode | `development` |
| `PORT` | Server port | `5000` |
| `MONGO_URI` | MongoDB connection string | `mongodb://localhost:27017/coursevault` |
| `JWT_SECRET` | JWT signing secret (32+ chars) | `a7f9d3e8b2c1f5a4d6e8b9...` |
| `JWT_EXPIRE` | Token expiration time | `30d` |
| `CLIENT_URL` | Frontend URL (CORS) | `http://localhost:3000` |

📘 **Detailed Guide**: See [ENVIRONMENT_VARIABLES.md](ENVIRONMENT_VARIABLES.md)

---

## 📡 API Endpoints

### **Base URL**: `http://localhost:5000/api`

### **Authentication** (`/auth`)
```
POST   /auth/register           # Register new user
POST   /auth/login              # Login user
GET    /auth/me                 # Get current user profile (Protected)
POST   /auth/logout             # Logout (Protected)
GET    /auth/users              # Get all users (Admin only)
DELETE /auth/user/:id           # Delete user (Admin only)
```

### **Notes** (`/notes`)
```
GET    /notes                   # Get all notes (Protected)
GET    /notes/search?q=query    # Search notes (Protected)
POST   /notes                   # Create note (Protected)
GET    /notes/:id               # Get single note (Protected)
PUT    /notes/:id               # Update note (Protected)
PATCH  /notes/:id/favorite      # Toggle favorite (Protected)
DELETE /notes/:id               # Delete note (Protected)
DELETE /notes                   # Delete all notes (Protected)
```

### **Assignments** (`/assignments`)
```
GET    /assignments             # Get all assignments (Protected)
GET    /assignments?status=pending  # Filter by status (Protected)
POST   /assignments             # Create assignment (Protected)
GET    /assignments/:id         # Get single assignment (Protected)
PUT    /assignments/:id         # Update assignment (Protected)
PUT    /assignments/:id/submit  # Submit assignment (Protected)
POST   /assignments/:id/upload  # Upload file (Protected)
DELETE /assignments/:id         # Delete assignment (Protected)
```

### **Resources** (`/resources`)
```
GET    /resources               # Get all resources (Protected)
GET    /resources?type=video    # Filter by type (Protected)
POST   /resources               # Create resource (Protected)
GET    /resources/:id           # Get single resource (Protected)
PUT    /resources/:id           # Update resource (Protected)
DELETE /resources/:id           # Delete resource (Protected)
```

### **Exams** (`/exams`)
```
GET    /exams                   # Get all exams (Protected)
POST   /exams                   # Create exam (Protected)
GET    /exams/:id               # Get single exam (Protected)
PUT    /exams/:id               # Update exam (Protected)
DELETE /exams/:id               # Delete exam (Protected)
```

### **Faculty Profile** (`/faculty`) 👩‍🏫
```
# Public Routes (All authenticated users)
GET    /faculty                    # Get all faculty profiles (Protected)
GET    /faculty/search?q=query     # Search faculty (Protected)
GET    /faculty/profile/:id        # Get faculty profile by ID (Protected)

# Faculty Own Profile Routes
GET    /faculty/profile/me         # Get own profile (Faculty only)
POST   /faculty/profile/me         # Create/update own profile (Faculty only)
PUT    /faculty/profile/me         # Update own profile (Faculty only)
POST   /faculty/profile/upload     # Upload profile image (Faculty only)

# Admin Routes
POST   /faculty/profile            # Admin creates faculty profile (Admin only)
PUT    /faculty/:id                # Admin update any profile (Admin only)
PATCH  /faculty/:id/status         # Update status (Admin only)
DELETE /faculty/:id                # Delete faculty profile (Admin only)
```

### **Admin System** (`/admin`) 🛡️ **NEW**
```
# User Management
POST   /admin/users                # Create new user (student/faculty) (Admin only)
GET    /admin/users                # Get all users with filters (Admin only)
GET    /admin/users/:id            # Get user by ID (Admin only)
PUT    /admin/users/:id            # Update user details (Admin only)
PATCH  /admin/users/:id/role       # Assign/change user role (Admin only)
PATCH  /admin/users/:id/status     # Activate/deactivate user (Admin only)
DELETE /admin/users/:id            # Delete user (Admin only)

# Admin Profile
GET    /admin/profile/me           # Get admin profile (Admin only)
PUT    /admin/profile/me           # Update admin profile (Admin only)
POST   /admin/profile/upload       # Upload admin profile image (Admin only)

# System Statistics
GET    /admin/stats                # Get system statistics (Admin only)
```

**Admin API Security Rules:**
- ✅ All routes require `Authorization: Bearer <JWT_TOKEN>`
- ✅ All routes require `role: 'admin'` in JWT payload
- ✅ Admin cannot delete or deactivate own account
- ✅ Admin cannot change own role
- ✅ Only ONE admin can exist in the system
- ✅ Cannot create additional admin users via API
- ✅ Temporary passwords must be changed on first login
- ✅ Strong password validation (8+ chars, uppercase, lowercase, number, special char)

**Role-Based Access Control:**
| Route                     | Student | Faculty | Admin |
|---------------------------|:-------:|:-------:|:-----:|
| GET /faculty              |   ✅    |   ✅    |  ✅   |
| GET /faculty/search       |   ✅    |   ✅    |  ✅   |
| GET /faculty/profile/:id  |   ✅    |   ✅    |  ✅   |
| GET /faculty/profile/me   |   ❌    |   ✅    |  ❌   |
| POST /faculty/profile/me  |   ❌    |   ✅    |  ❌   |
| POST /faculty/profile     |   ❌    |   ❌    |  ✅   |
| PUT /faculty/:id          |   ❌    |   ❌    |  ✅   |
| PATCH /faculty/:id/status |   ❌    |   ❌    |  ✅   |
| DELETE /faculty/:id       |   ❌    |   ❌    |  ✅   |
| POST /admin/users         |   ❌    |   ❌    |  ✅   |
| GET /admin/users          |   ❌    |   ❌    |  ✅   |
| PUT /admin/users/:id      |   ❌    |   ❌    |  ✅   |
| DELETE /admin/users/:id   |   ❌    |   ❌    |  ✅   |

📘 **Complete API Documentation**: See [CRUD_APIS.md](CRUD_APIS.md)

---

## 🧪 Testing with Postman

### **Quick Start:**

1. **Import Collection**: Import [CourseVault_API.postman_collection.json](CourseVault_API.postman_collection.json) (if available)

2. **Register User**:
   ```http
   POST http://localhost:5000/api/auth/register
   Content-Type: application/json
   
   {
     "name": "John Doe",
     "email": "john.doe@university.edu",
     "password": "password123"
   }
   ```

3. **Login & Save Token**:
   ```http
   POST http://localhost:5000/api/auth/login
   Content-Type: application/json
   
   {
     "email": "john.doe@university.edu",
     "password": "password123"
   }
   ```
   
   Copy the `token` from response.

4. **Set Authorization** (Collection Level):
   - Click collection → Authorization tab
   - Type: Bearer Token
   - Token: `<paste_token_here>`

5. **Test Protected Routes**:
   ```http
   GET http://localhost:5000/api/notes
   Authorization: Bearer <token>
   ```

📘 **Complete Testing Guide**: See [POSTMAN_GUIDE.md](POSTMAN_GUIDE.md)

---

## 💻 Frontend Integration

### **JavaScript Fetch Example:**

**Login**:
```javascript
const login = async (email, password) => {
    const response = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
    });
    
    const data = await response.json();
    
    if (data.success) {
        localStorage.setItem('token', data.data.token);
        localStorage.setItem('user', JSON.stringify(data.data.user));
        window.location.href = '/dashboard.html';
    }
};
```

**Get Notes**:
```javascript
const getNotes = async () => {
    const token = localStorage.getItem('token');
    
    const response = await fetch('http://localhost:5000/api/notes', {
        headers: { 'Authorization': `Bearer ${token}` }
    });
    
    const data = await response.json();
    return data.data; // Array of notes
};
```

**Create Note**:
```javascript
const createNote = async (noteData) => {
    const token = localStorage.getItem('token');
    
    const response = await fetch('http://localhost:5000/api/notes', {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(noteData)
    });
    
    return await response.json();
};
```

**Upload File**:
```javascript
const uploadFile = async (assignmentId, file) => {
    const token = localStorage.getItem('token');
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await fetch(`http://localhost:5000/api/assignments/${assignmentId}/upload`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
    });
    
    return await response.json();
};
```

---

---

## 🛡️ Admin System Usage Guide

### **1. Initial Admin Setup**

**Create Admin Account (ONE TIME ONLY):**
```bash
cd server
node src/seeds/createAdmin.js
```

**Login as Admin:**
```bash
# Use these credentials:
Email: admin@coursevault.edu
Password: Admin@2026Secure!

# ⚠️ Change password immediately after first login
```

### **2. Admin Dashboard**

Access the admin dashboard at: `http://localhost:3000/admin-dashboard.html`

**Dashboard Features:**
- 📊 System statistics (total users, students, faculty, active users)
- 👤 Admin profile management
- 📸 Upload admin profile photo (JPG/PNG, 5MB max)
- 🔗 Quick actions: Create users, manage users/faculty
- 📋 System information and role hierarchy

### **3. User Management**

**Create Student Account:**
```javascript
POST /api/admin/users
{
    "name": "John Doe",
    "email": "john.doe@university.edu",
    "password": "TempPass@2026",
    "role": "student"
}
```

**Create Faculty Account:**
```javascript
POST /api/admin/users
{
    "name": "Dr. Jane Smith",
    "email": "jane.smith@university.edu",
    "password": "TempPass@2026",
    "role": "faculty"
}
```

**Filter Users:**
```bash
# Get all students
GET /api/admin/users?role=student

# Get active users only
GET /api/admin/users?isActive=true

# Search by name or email
GET /api/admin/users?search=john
```

**Change User Role:**
```javascript
PATCH /api/admin/users/{userId}/role
{
    "role": "faculty"  // or "student"
}
```

**Activate/Deactivate User:**
```javascript
PATCH /api/admin/users/{userId}/status
{
    "isActive": false  // or true
}
```

**Delete User:**
```javascript
DELETE /api/admin/users/{userId}
// ⚠️ Cannot delete admin account
// ⚠️ This action cannot be undone
```

### **4. Admin Security Rules**

**What Admin CAN Do:**
- ✅ Create unlimited student and faculty accounts
- ✅ Assign or change user roles (student ↔ faculty)
- ✅ Activate or deactivate any user account
- ✅ Delete any user or profile (except admin)
- ✅ View all system data and statistics
- ✅ Update admin profile and upload photo
- ✅ Set temporary passwords for new users

**What Admin CANNOT Do:**
- ❌ Delete own admin account
- ❌ Deactivate own admin account
- ❌ Change own role from admin
- ❌ Create additional admin users via API
- ❌ Bypass password validation rules

### **5. Password Requirements**

All user passwords must meet these criteria:
- Minimum 8 characters
- At least one uppercase letter (A-Z)
- At least one lowercase letter (a-z)
- At least one number (0-9)
- At least one special character (@$!%*?&#)

Example valid passwords:
- `Student@2026`
- `Faculty#Pass123`
- `SecurePass$456`

### **6. Admin Frontend Pages**

| Page | URL | Purpose |
|------|-----|---------|
| **Admin Dashboard** | `/admin-dashboard.html` | System overview and stats |
| **User Management** | `/admin-users.html` | Create, edit, delete users |
| **Faculty Management** | `/admin-faculty.html` | Manage faculty profiles |

### **7. Admin Workflow Example**

**Scenario: Onboard a New Faculty Member**

```bash
# Step 1: Create faculty user account
POST /api/admin/users
{
    "name": "Prof. Alice Johnson",
    "email": "alice.johnson@university.edu",
    "password": "Welcome@2026",
    "role": "faculty"
}

# Step 2: Faculty receives credentials and logs in
# Password must be changed on first login

# Step 3: Faculty creates own profile
POST /api/faculty/profile/me
{
    "department": "Computer Science",
    "designation": "Associate Professor",
    "officeLocation": "Building A, Room 301",
    "contactNumber": "+1-555-0100",
    ...
}

# Step 4: Faculty uploads profile photo
POST /api/faculty/profile/upload
[FormData with image file]
```

### **8. Admin API Quick Reference**

```bash
# Authentication
POST /api/auth/login
Header: { "Content-Type": "application/json" }
Body: { "email": "admin@coursevault.edu", "password": "..." }
Response: { "token": "eyJhbGc...", "user": {...} }

# Get all users
GET /api/admin/users
Header: { "Authorization": "Bearer <token>" }

# Create user
POST /api/admin/users
Header: { "Authorization": "Bearer <token>", "Content-Type": "application/json" }
Body: { "name": "...", "email": "...", "password": "...", "role": "student" }

# System statistics
GET /api/admin/stats
Header: { "Authorization": "Bearer <token>" }
Response: {
    "totalUsers": 150,
    "totalStudents": 130,
    "totalFaculty": 19,
    "totalAdmins": 1,
    "activeUsers": 145
}
```

### **9. Troubleshooting Admin Issues**

**Problem: Cannot login as admin**
```bash
# Solution 1: Check credentials
Email: admin@coursevault.edu (exact match)
Password: Admin@2026Secure! (case-sensitive)

# Solution 2: Reset admin account
# Delete from MongoDB and re-run seed script
mongo coursevault
db.users.deleteOne({ email: "admin@coursevault.edu" })
db.adminprofiles.deleteMany({})
# Then run: node src/seeds/createAdmin.js
```

**Problem: "Admin already exists" error**
```bash
# Check MongoDB
mongo coursevault
db.users.findOne({ role: "admin" })

# If admin exists but you can't login, reset password manually
db.users.updateOne(
    { role: "admin" },
    { $set: { password: "<bcrypt-hash>" } }
)
```

**Problem: Cannot create additional admin**
```
This is by design. Only ONE admin can exist.
Use role assignment to give admin privileges if needed (not recommended).
```

**Problem: Token expired**
```bash
# Solution: Login again to get new token
POST /api/auth/login
# Tokens expire after 30 days (configurable in .env)
```

---

## 🔒 Security Features

| Feature | Implementation |
|---------|----------------|
| **Password Security** | bcrypt hashing (10 rounds) |
| **Authentication** | JWT token-based (stateless) |
| **Authorization** | Role-based access control (student/faculty/admin) 🛡️ |
| **Input Validation** | express-validator on all input (50+ endpoints) |
| **Single Admin Policy** | Only one admin account (seed script) 🛡️ |
| **Admin Protection** | Cannot delete/deactivate self 🛡️ |
| **Password Validation** | Strong password requirements (8+ chars, mixed case, numbers, special) 🛡️ |
| **Account Status** | Inactive users cannot login 🛡️ |
| **Token Tracking** | lastLogin timestamp for all users 🛡️ |
| **Sensitive Data** | Passwords excluded from all responses |
| **CORS Protection** | Restricted to configured CLIENT_URL |
| **Environment Secrets** | Sensitive data in .env (not in Git) |
| **Error Handling** | Centralized error middleware |
| **Token Expiration** | Configurable JWT expiration (default: 30d) |

---

## 📚 Documentation

Complete documentation available:

- [ARCHITECTURE.md](ARCHITECTURE.md) - System architecture and design
- [BACKEND_STRUCTURE.md](BACKEND_STRUCTURE.md) - Backend folder structure explained
- [DATABASE_SCHEMA.md](DATABASE_SCHEMA.md) - MongoDB schema design
- [AUTHENTICATION.md](AUTHENTICATION.md) - JWT authentication & authorization
- [CRUD_APIS.md](CRUD_APIS.md) - Complete API reference
- [FILE_UPLOAD.md](FILE_UPLOAD.md) - File upload implementation
- [✅ Project Completion Status

All 12 steps completed successfully! 🎉

- ✅ **Step 1**: System architecture explained and documented
- ✅ **Step 2**: Backend project setup and structure documented
- ✅ **Step 3**: Database design with MongoDB schemas
- ✅ **Step 4**: Authentication & authorization with JWT
- ✅ **Step 5**: CRUD APIs for all features (40+ endpoints)
- ✅ **Step 6**: File upload with Multer (5MB limit)
- ✅ **Step 7**: Validation & error handling middleware
- ✅ **Step 8**: Frontend pages (HTML, CSS, JavaScript)
- ✅ **Step 9**: Frontend connected to backend APIs
- ✅ **Step 10**: Postman testing guide
- ✅ **Step 11**: Environment variables & security
- ✅ **Step 12**: Comprehensive README documentation

---

## 🚧 Future Enhancements

- [ ] Email verification on registration
- [ ] Password reset functionality
- [ ] Real-time notifications (Socket.io)
- [ ] Study group collaboration features
- [ ] Calendar integration for exam schedules
- [ ] Mobile app (React Native)
- [ ] AI-powered study recommendations
- [ ] Export notes as PDF
- [ ] Dark mode support
- [ ] Multi-language support
- [ ] Offline mode with service workers
- [ ] Profile picture upload
- [ ] GPA calculator
- [ ] Study timer/pomodoro trackerI design
- ✅ JWT authentication implementation
- ✅ File upload handling
- ✅🎨 Frontend Usage

### **Getting Started:**

1. **Register an Account**:
   - Open [client/index.html](client/index.html) in browser
   - Click "Register here"
   - Fill in name, email, password, and role
   - Click "Register"

2. **Login**:
   - Enter your email and password
   - Click "Login"
   - You'll be redirected to the dashboard

3. **Dashboard**:
   - View statistics (notes, assignments, resources, exams count)
   - Quick access to all sections
   - Recent activity overview

4. **Manage Notes**:
   - Click "Notes" in navigation
   - Create notes with title, content, category
   - Add tags for organization
   - Mark favorites with ⭐
   - Search notes by keywords
   - Filter by category

5. **Track Assignments**:
   - Click "Assignments" in navigation
   - Create assignments with due dates
   - Set priority (low, medium, high)
   - Upload files (PDF, DOC, images)
   - Mark as submitted
   - Filter by status (pending, in-progress, submitted, graded)

6. **Save Resources**:
   - Click "Resources" in navigation
   - Add learning materials (videos, articles, PDFs, websites)
   - Organize with tags
   - Filter by type

7. **Schedule Exams**:
   - Click "Exams" in navigation
   - Add exam date, time, venue
   - Set duration and topics
   - View upcoming exams highlighted

### **Features Overview:**

| Feature | Description |
|---------|-------------|
| **Authentication** | Secure login with JWT tokens stored in localStorage |
| **Auto-redirect** | Logged-in users redirected to dashboard, guests to login |
| **Real-time Stats** | Dashboard shows live counts of all items |
| **CRUD Operations** | Create, Read, Update, Delete for all entities |
| **Search & Filter** | Find notes quickly, filter assignments by status |
| **File Upload** | Upload assignment files with progress bar |
| **Responsive Design** | Works on desktop, tablet, and mobile |
| **User Feedback** | Success/error alerts for all actions |

---

## 🐛 Troubleshooting

### **CORS Error (Frontend)**
```
Access to fetch at 'http://localhost:5000/api' from origin 'http://localhost:3000' has been blocked by CORS policy
```
**Solution**: Make sure `CLIENT_URL` in `.env` matches your frontend URL and server is running.esign

---

## 🚧 Future Enhancements

- [ ] Email verification on registration
- [ ] Password reset functionality
- [ ] Real-time notifications (Socket.io)
- [ ] Study group collaboration features
- [ ] Calendar integration for exam schedules
- [ ] Mobile app (React Native)
- [ ] AI-powered study recommendations
- [ ] Export notes as PDF
- [ ] Dark mode support
- [ ] Multi-language support

---

## 🐛 Troubleshooting

### **MongoDB Connection Error**
```
Error: MongoDB Connection Error
```
**Solution**: Make sure MongoDB is running:
```bash
sudo systemctl start mongod
# Or start MongoDB Compass
```

### **JWT Token Expired**
```
{"success": false, "message": "Not authorized - Token expired"}
```
**Solution**: Login again to get a new token.

### **Port Already in Use**
```
Error: listen EADDRINUSE: address already in use :::5000
```
**Solution**: Change port in `.env` or kill process:
```bash
# Find process
lsof -i :5000

# Kill process
kill -9 <PID>
```

### **File Upload Error**
```
{"success": false, "message": "File type .exe is not supported"}
```
**Solution**: Only upload PDF, DOC, DOCX, TXT, JPG, PNG, GIF, ZIP, RAR files.

---

## 📝 License

This project is licensed under the **ISC License**.

---

## 👨‍💻 Author

**CourseVault Team**

- GitHub: [Your GitHub Profile]
- Email: your.email@university.edu
- University: [Your University Name]
- Course: [Course Code & Name]
- Semester: Spring 2026

---

## 🙏 Acknowledgments

- [Express.js](https://expressjs.com/) - Web framework
- [MongoDB](https://www.mongodb.com/) - Database
- [Mongoose](https://mongoosejs.com/) - ODM
- [JWT](https://jwt.io/) - Authentication
- [Multer](https://github.com/expressjs/multer) - File uploads
- [Khan Academy](https://www.khanacademy.org/) - Inspiration for educational platform

---

## 📧 Support

For questions or issues:
1. Check [Documentation](#documentation)
2. Review [Troubleshooting](#troubleshooting)
3. Create an issue on GitHub
4. Contact: your.email@university.edu

---

## ⭐ Star This Repo

If you found this project helpful, please give it a ⭐️ on GitHub!

---

<div align="center">
  
**Made with ❤️ for university students**

[Documentation](ARCHITECTURE.md) • [API Reference](CRUD_APIS.md) • [Testing Guide](POSTMAN_GUIDE.md)

</div>
