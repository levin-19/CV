# CourseVault - Postman Testing Guide

## Overview
This guide walks you through testing all CourseVault APIs using **Postman**, a popular API testing tool.

---

## 🚀 Getting Started

### **Step 1: Install Postman**
Download and install Postman: https://www.postman.com/downloads/

### **Step 2: Start Your Server**
```bash
cd server
npm install
npm run dev
```

Server should be running on: `http://localhost:5000`

### **Step 3: Create Postman Collection**
1. Open Postman
2. Click **New** → **Collection**
3. Name it: "CourseVault API"
4. Add Description: "Testing CourseVault Backend APIs"
5. Click **Create**

---

## 🧪 Testing Workflow

```
1. Register User
2. Login User  
3. Save JWT Token
4. Test Protected Routes (with token)
5. Test CRUD Operations
6. Test File Upload
7. Test Admin Routes
```

---

## 📋 API Tests

### **1️⃣ Register User**

**Request**:
```
Method: POST
URL: http://localhost:5000/api/auth/register
```

**Headers**:
```
Content-Type: application/json
```

**Body** (raw JSON):
```json
{
  "name": "John Doe",
  "email": "john.doe@university.edu",
  "password": "password123"
}
```

**Expected Response** (201 Created):
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "65a7f8b9c1234567890abcde",
      "name": "John Doe",
      "email": "john.doe@university.edu",
      "role": "student"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Action**: Copy the `token` value for future requests

---

### **2️⃣ Login User**

**Request**:
```
Method: POST
URL: http://localhost:5000/api/auth/login
```

**Headers**:
```
Content-Type: application/json
```

**Body** (raw JSON):
```json
{
  "email": "john.doe@university.edu",
  "password": "password123"
}
```

**Expected Response** (200 OK):
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "65a7f8b9c1234567890abcde",
      "name": "John Doe",
      "email": "john.doe@university.edu",
      "role": "student"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Action**: Copy the `token` value

---

### **3️⃣ Set Up Authorization in Postman**

For all protected routes, you need to include the JWT token.

**Method 1: Collection-Level Authorization** (Recommended)
1. Click on "CourseVault API" collection
2. Go to **Authorization** tab
3. Type: Select **Bearer Token**
4. Token: Paste your JWT token
5. Click **Save**

Now all requests in this collection will automatically use this token!

**Method 2: Individual Request Authorization**
For each request:
1. Go to **Authorization** tab
2. Type: Select **Bearer Token**
3. Token: Paste your JWT token

---

### **4️⃣ Get Current User Profile**

**Request**:
```
Method: GET
URL: http://localhost:5000/api/auth/me
```

**Authorization**:
```
Type: Bearer Token
Token: <your_jwt_token>
```

**Expected Response** (200 OK):
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "65a7f8b9c1234567890abcde",
      "name": "John Doe",
      "email": "john.doe@university.edu",
      "role": "student",
      "createdAt": "2026-01-15T10:30:00.000Z"
    }
  }
}
```

---

### **5️⃣ Create Note**

**Request**:
```
Method: POST
URL: http://localhost:5000/api/notes
```

**Authorization**: Bearer Token (from collection)

**Headers**:
```
Content-Type: application/json
```

**Body** (raw JSON):
```json
{
  "title": "Calculus - Integration Techniques",
  "content": "Integration by parts: ∫u dv = uv - ∫v du...",
  "category": "lecture-summary",
  "subject": "Calculus II",
  "tags": ["calculus", "integration", "math"]
}
```

**Expected Response** (201 Created):
```json
{
  "success": true,
  "message": "Note created successfully",
  "data": {
    "_id": "65a7f8b9c1234567890abcdf",
    "title": "Calculus - Integration Techniques",
    "content": "Integration by parts: ∫u dv = uv - ∫v du...",
    "category": "lecture-summary",
    "subject": "Calculus II",
    "tags": ["calculus", "integration", "math"],
    "isFavorite": false,
    "user": "65a7f8b9c1234567890abcde",
    "createdAt": "2026-01-16T09:15:00.000Z",
    "updatedAt": "2026-01-16T09:15:00.000Z"
  }
}
```

**Action**: Copy the `_id` for update/delete tests

---

### **6️⃣ Get All Notes**

**Request**:
```
Method: GET
URL: http://localhost:5000/api/notes
```

**Authorization**: Bearer Token

**Expected Response** (200 OK):
```json
{
  "success": true,
  "count": 1,
  "data": [
    {
      "_id": "65a7f8b9c1234567890abcdf",
      "title": "Calculus - Integration Techniques",
      "content": "Integration by parts...",
      "category": "lecture-summary",
      "subject": "Calculus II",
      "tags": ["calculus", "integration", "math"],
      "isFavorite": false,
      "user": "65a7f8b9c1234567890abcde",
      "createdAt": "2026-01-16T09:15:00.000Z",
      "updatedAt": "2026-01-16T09:15:00.000Z"
    }
  ]
}
```

---

### **7️⃣ Update Note**

**Request**:
```
Method: PUT
URL: http://localhost:5000/api/notes/65a7f8b9c1234567890abcdf
```
*(Replace ID with actual note ID)*

**Authorization**: Bearer Token

**Headers**:
```
Content-Type: application/json
```

**Body** (raw JSON):
```json
{
  "title": "Calculus - Integration Techniques (Updated)",
  "content": "Updated content with more examples...",
  "category": "study-guide",
  "subject": "Calculus II",
  "tags": ["calculus", "integration", "math", "advanced"]
}
```

**Expected Response** (200 OK):
```json
{
  "success": true,
  "message": "Note updated successfully",
  "data": {
    "_id": "65a7f8b9c1234567890abcdf",
    "title": "Calculus - Integration Techniques (Updated)",
    "content": "Updated content with more examples...",
    "updatedAt": "2026-01-16T10:30:00.000Z"
  }
}
```

---

### **8️⃣ Toggle Note Favorite**

**Request**:
```
Method: PATCH
URL: http://localhost:5000/api/notes/65a7f8b9c1234567890abcdf/favorite
```

**Authorization**: Bearer Token

**Expected Response** (200 OK):
```json
{
  "success": true,
  "message": "Note added to favorites",
  "data": {
    "_id": "65a7f8b9c1234567890abcdf",
    "isFavorite": true,
    "updatedAt": "2026-01-16T11:00:00.000Z"
  }
}
```

---

### **9️⃣ Search Notes**

**Request**:
```
Method: GET
URL: http://localhost:5000/api/notes/search?q=calculus
```

**Authorization**: Bearer Token

**Expected Response** (200 OK):
```json
{
  "success": true,
  "count": 1,
  "query": "calculus",
  "data": [
    {
      "_id": "65a7f8b9c1234567890abcdf",
      "title": "Calculus - Integration Techniques (Updated)",
      "content": "Updated content with more examples..."
    }
  ]
}
```

---

### **🔟 Create Assignment**

**Request**:
```
Method: POST
URL: http://localhost:5000/api/assignments
```

**Authorization**: Bearer Token

**Headers**:
```
Content-Type: application/json
```

**Body** (raw JSON):
```json
{
  "title": "Database Design Project",
  "description": "Design and implement a relational database for a university system",
  "subject": "Database Systems",
  "dueDate": "2026-01-25T23:59:00.000Z",
  "priority": "high",
  "notes": "Need to finalize ER diagram by Friday"
}
```

**Expected Response** (201 Created):
```json
{
  "success": true,
  "message": "Assignment created successfully",
  "data": {
    "_id": "65a7f8b9c1234567890abce2",
    "title": "Database Design Project",
    "description": "Design and implement a relational database...",
    "subject": "Database Systems",
    "dueDate": "2026-01-25T23:59:00.000Z",
    "status": "pending",
    "priority": "high",
    "user": "65a7f8b9c1234567890abcde",
    "createdAt": "2026-01-16T11:30:00.000Z"
  }
}
```

**Action**: Copy the `_id` for file upload test

---

### **1️⃣1️⃣ Upload File to Assignment**

**Request**:
```
Method: POST
URL: http://localhost:5000/api/assignments/65a7f8b9c1234567890abce2/upload
```
*(Replace ID with actual assignment ID)*

**Authorization**: Bearer Token

**Body**:
1. Select **form-data** (not raw)
2. Add key: `file`
3. Change key type to **File** (dropdown next to key name)
4. Click **Select Files** and choose a PDF/DOC file

**Expected Response** (200 OK):
```json
{
  "success": true,
  "message": "File uploaded successfully",
  "data": {
    "assignment": {
      "_id": "65a7f8b9c1234567890abce2",
      "title": "Database Design Project",
      "attachments": [
        {
          "filename": "ER-Diagram.pdf",
          "url": "uploads/assignments/ER-Diagram-1705392000-123456789.pdf"
        }
      ]
    },
    "uploadedFile": {
      "filename": "ER-Diagram.pdf",
      "size": 245678,
      "path": "uploads/assignments/ER-Diagram-1705392000-123456789.pdf"
    }
  }
}
```

---

### **1️⃣2️⃣ Submit Assignment**

**Request**:
```
Method: PUT
URL: http://localhost:5000/api/assignments/65a7f8b9c1234567890abce2/submit
```

**Authorization**: Bearer Token

**Expected Response** (200 OK):
```json
{
  "success": true,
  "message": "Assignment submitted successfully",
  "data": {
    "_id": "65a7f8b9c1234567890abce2",
    "status": "submitted",
    "submittedAt": "2026-01-16T13:45:00.000Z",
    "updatedAt": "2026-01-16T13:45:00.000Z"
  }
}
```

---

### **1️⃣3️⃣ Create Resource**

**Request**:
```
Method: POST
URL: http://localhost:5000/api/resources
```

**Authorization**: Bearer Token

**Headers**:
```
Content-Type: application/json
```

**Body** (raw JSON):
```json
{
  "title": "Khan Academy - Linear Algebra",
  "description": "Complete course on linear algebra with video lectures",
  "url": "https://www.khanacademy.org/math/linear-algebra",
  "type": "video",
  "category": "Mathematics",
  "subject": "Linear Algebra",
  "tags": ["math", "algebra", "vectors", "matrices"]
}
```

**Expected Response** (201 Created):
```json
{
  "success": true,
  "message": "Resource created successfully",
  "data": {
    "_id": "65a7f8b9c1234567890abce5",
    "title": "Khan Academy - Linear Algebra",
    "url": "https://www.khanacademy.org/math/linear-algebra",
    "type": "video",
    "category": "Mathematics",
    "createdBy": "65a7f8b9c1234567890abcde",
    "createdAt": "2026-01-16T14:00:00.000Z"
  }
}
```

---

### **1️⃣4️⃣ Create Exam**

**Request**:
```
Method: POST
URL: http://localhost:5000/api/exams
```

**Authorization**: Bearer Token

**Headers**:
```
Content-Type: application/json
```

**Body** (raw JSON):
```json
{
  "subject": "Data Structures & Algorithms",
  "examType": "midterm",
  "date": "2026-01-25T00:00:00.000Z",
  "time": "2:00 PM",
  "duration": 120,
  "venue": "Main Auditorium",
  "roomNumber": "Room A-101",
  "totalMarks": 50,
  "instructions": "Bring calculator and student ID",
  "syllabus": "Arrays, Linked Lists, Stacks, Queues, Trees",
  "semester": "Spring 2026"
}
```

**Expected Response** (201 Created):
```json
{
  "success": true,
  "message": "Exam created successfully",
  "data": {
    "_id": "65a7f8b9c1234567890abce7",
    "subject": "Data Structures & Algorithms",
    "examType": "midterm",
    "date": "2026-01-25T00:00:00.000Z",
    "time": "2:00 PM",
    "duration": 120,
    "venue": "Main Auditorium",
    "createdBy": "65a7f8b9c1234567890abcde",
    "createdAt": "2026-01-16T15:00:00.000Z"
  }
}
```

---

### **1️⃣5️⃣ Delete Note**

**Request**:
```
Method: DELETE
URL: http://localhost:5000/api/notes/65a7f8b9c1234567890abcdf
```

**Authorization**: Bearer Token

**Expected Response** (200 OK):
```json
{
  "success": true,
  "message": "Note deleted successfully",
  "data": {}
}
```

---

### **1️⃣6️⃣ Logout**

**Request**:
```
Method: POST
URL: http://localhost:5000/api/auth/logout
```

**Authorization**: Bearer Token

**Expected Response** (200 OK):
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

---

## 👤 Testing Admin Routes

### **Step 1: Create Admin User**
You need to manually set a user as admin in MongoDB:

**Using MongoDB Compass**:
1. Open MongoDB Compass
2. Connect to: `mongodb://localhost:27017`
3. Go to: `coursevault` → `users` collection
4. Find your user document
5. Edit: Change `role: "student"` to `role: "admin"`
6. Save

**Using MongoDB Shell**:
```javascript
use coursevault
db.users.updateOne(
    { email: "john.doe@university.edu" },
    { $set: { role: "admin" } }
)
```

### **Step 2: Login as Admin**
Login again to get a new token with admin role.

### **Step 3: Test Admin-Only Routes**

#### **Get All Users** (Admin Only)
```
Method: GET
URL: http://localhost:5000/api/auth/users
Authorization: Bearer <admin_token>
```

**Expected Response** (200 OK):
```json
{
  "success": true,
  "count": 2,
  "data": [
    {
      "_id": "65a7f8b9c1234567890abcde",
      "name": "John Doe",
      "email": "john.doe@university.edu",
      "role": "admin",
      "isActive": true
    },
    {
      "_id": "65a7f8b9c1234567890abcdf",
      "name": "Jane Smith",
      "email": "jane.smith@university.edu",
      "role": "student",
      "isActive": true
    }
  ]
}
```

#### **Delete User** (Admin Only)
```
Method: DELETE
URL: http://localhost:5000/api/auth/user/65a7f8b9c1234567890abcdf
Authorization: Bearer <admin_token>
```

**Expected Response** (200 OK):
```json
{
  "success": true,
  "message": "User deleted successfully",
  "data": {
    "id": "65a7f8b9c1234567890abcdf",
    "name": "Jane Smith",
    "email": "jane.smith@university.edu"
  }
}
```

#### **Test Forbidden Access** (Student token on admin route)
```
Method: GET
URL: http://localhost:5000/api/auth/users
Authorization: Bearer <student_token>
```

**Expected Response** (403 Forbidden):
```json
{
  "success": false,
  "message": "Access denied. Required role: admin"
}
```

---

## ❌ Error Testing

### **1. Test Without Token**
```
Method: GET
URL: http://localhost:5000/api/notes
Authorization: (Remove/Don't set)
```

**Expected Response** (401 Unauthorized):
```json
{
  "success": false,
  "message": "Not authorized - No token provided"
}
```

### **2. Test Invalid Token**
```
Method: GET
URL: http://localhost:5000/api/notes
Authorization: Bearer invalid_token_here
```

**Expected Response** (401 Unauthorized):
```json
{
  "success": false,
  "message": "Not authorized - Invalid token"
}
```

### **3. Test Validation Error**
```
Method: POST
URL: http://localhost:5000/api/notes
Authorization: Bearer <token>
Body: {
  "title": "",
  "content": ""
}
```

**Expected Response** (400 Bad Request):
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "title",
      "message": "Title is required"
    },
    {
      "field": "content",
      "message": "Content is required"
    }
  ]
}
```

### **4. Test Not Found**
```
Method: GET
URL: http://localhost:5000/api/notes/invalid_id_123
Authorization: Bearer <token>
```

**Expected Response** (404 Not Found):
```json
{
  "success": false,
  "message": "Note not found"
}
```

---

## 💾 Save Postman Collection

### **Export Collection**:
1. Click on "CourseVault API" collection
2. Click **⋯** (three dots) → **Export**
3. Select **Collection v2.1** (recommended)
4. Click **Export**
5. Save as: `CourseVault_API.postman_collection.json`

### **Share Collection**:
You can now share this JSON file with teammates or for university submission.

---

## 📊 Complete Test Checklist

Authentication:
- ✅ Register user
- ✅ Login user
- ✅ Get profile
- ✅ Logout

Notes CRUD:
- ✅ Create note
- ✅ Get all notes
- ✅ Get single note
- ✅ Update note
- ✅ Toggle favorite
- ✅ Search notes
- ✅ Delete note
- ✅ Delete all notes

Assignments:
- ✅ Create assignment
- ✅ Get all assignments
- ✅ Get single assignment
- ✅ Update assignment
- ✅ Submit assignment
- ✅ Upload file to assignment
- ✅ Delete assignment

Resources:
- ✅ Create resource
- ✅ Get all resources
- ✅ Get single resource
- ✅ Update resource
- ✅ Delete resource

Exams:
- ✅ Create exam
- ✅ Get all exams
- ✅ Get single exam
- ✅ Update exam
- ✅ Delete exam

Admin:
- ✅ Get all users
- ✅ Delete user
- ✅ Test forbidden access (student → admin route)

Error Handling:
- ✅ No token (401)
- ✅ Invalid token (401)
- ✅ Validation errors (400)
- ✅ Not found (404)
- ✅ Forbidden (403)

---

## 🎯 Expected HTTP Status Codes

| Operation | Success | Error |
|-----------|---------|-------|
| **Create** (POST) | 201 Created | 400, 401, 403 |
| **Read** (GET) | 200 OK | 401, 404 |
| **Update** (PUT/PATCH) | 200 OK | 400, 401, 403, 404 |
| **Delete** (DELETE) | 200 OK | 401, 403, 404 |
| **Login/Register** | 200/201 | 400, 401 |

---

This Postman guide covers **all 40+ API endpoints** in CourseVault!

---

## 🛡️ Admin System Testing (NEW)

### **Import Ready-Made Collection**

We've created a complete Postman collection with all admin tests!

**File**: `CourseVault_Admin_API.postman_collection.json` (in project root)

**Import Steps**:
1. Open Postman
2. Click **Import** → Select File
3. Upload `CourseVault_Admin_API.postman_collection.json`
4. Collection includes:
   - Admin login with auto-save token
   - All user management operations
   - Admin profile management
   - System statistics
   - Security validation tests
   - Automated test assertions

### **Admin Testing Quick Start**

**1. Create Admin** (one-time setup):
```bash
cd server
node src/seeds/createAdmin.js
```

**2. Login as Admin** in Postman:
```
POST http://localhost:5000/api/auth/login
Body: {
  "email": "admin@coursevault.edu",
  "password": "Admin@2026Secure!"
}
```

**3. Save token** from response to use in all admin requests

**4. Test Admin Routes**:
- Create users: `POST /api/admin/users`
- Manage users: `GET/PUT/PATCH/DELETE /api/admin/users`
- View stats: `GET /api/admin/stats`
- Manage profile: `GET/PUT /api/admin/profile/me`

### **Admin Test Scenarios**

**Scenario 1: Onboard New Student**
1. Create student via `POST /api/admin/users` with role: "student"
2. Verify student appears in `GET /api/admin/users?role=student`
3. Test student login with temporary password
4. Student must change password on first login

**Scenario 2: Role Change**
1. Create user as student
2. Change role to faculty via `PATCH /api/admin/users/{id}/role`
3. Verify role changed in `GET /api/admin/users/{id}`
4. User now has faculty permissions

**Scenario 3: Deactivate Account**
1. Deactivate user via `PATCH /api/admin/users/{id}/status` with isActive: false
2. Try to login as that user → Should fail with 403
3. Reactivate user → Login succeeds

**Scenario 4: Security Tests**
1. Try to create admin via API → Should fail
2. Try weak password → Should fail validation
3. Login as student → Try admin route → Should get 403
4. Try to delete admin account → Should fail

### **Admin API Quick Reference**

```
# Create Student
POST /api/admin/users
Authorization: Bearer {ADMIN_TOKEN}
Body: { "name": "...", "email": "...", "password": "Strong@123", "role": "student" }

# Get All Users
GET /api/admin/users
Authorization: Bearer {ADMIN_TOKEN}

# Filter Students
GET /api/admin/users?role=student

# Update User
PUT /api/admin/users/{id}
Body: { "name": "New Name", "email": "new@email.com" }

# Change Role
PATCH /api/admin/users/{id}/role
Body: { "role": "faculty" }

# Deactivate
PATCH /api/admin/users/{id}/status
Body: { "isActive": false }

# Delete User
DELETE /api/admin/users/{id}

# System Stats
GET /api/admin/stats

# Admin Profile
GET /api/admin/profile/me
PUT /api/admin/profile/me
POST /api/admin/profile/upload (form-data with 'image' file)
```

### **Password Requirements for Admin-Created Users**

All passwords must contain:
- Minimum 8 characters
- At least 1 uppercase letter (A-Z)
- At least 1 lowercase letter (a-z)
- At least 1 number (0-9)
- At least 1 special character (@$!%*?&#)

Valid examples:
- `Student@2026`
- `Faculty#Pass123`
- `TempPass$456`

Invalid examples:
- `password` (no uppercase, number, special)
- `Pass123` (no special character)
- `Pass@` (less than 8 characters)

### **Complete Admin Test Checklist**

Admin Authentication:
- ✅ Login as admin
- ✅ Get admin profile (auth/me)
- ✅ Verify admin role in JWT

User Management:
- ✅ Create student account
- ✅ Create faculty account
- ✅ Get all users
- ✅ Filter by role (student/faculty)
- ✅ Filter by status (active/inactive)
- ✅ Get user by ID
- ✅ Update user details
- ✅ Change user role
- ✅ Activate user
- ✅ Deactivate user
- ✅ Delete user

Admin Profile:
- ✅ Get admin profile
- ✅ Update admin profile
- ✅ Upload admin photo (JPG/PNG, 5MB max)

System Stats:
- ✅ Get user statistics
- ✅ Verify totalAdmins = 1
- ✅ Verify counts match

Security Tests:
- ✅ Cannot create admin via API
- ✅ Weak password rejected
- ✅ Invalid email rejected
- ✅ Student cannot access admin routes (403)
- ✅ Inactive user cannot login (403)
- ✅ Admin cannot delete self (403)
- ✅ Unauthorized requests blocked (401)

### **Expected Admin Responses**

**Success Responses**:
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { ... }
}
```

**Error Responses**:
```json
{
  "success": false,
  "message": "Error description"
}
```

**Status Codes**:
- 200: Success (GET, PUT, PATCH, DELETE)
- 201: Created (POST)
- 400: Validation error
- 401: Unauthorized (no/invalid token)
- 403: Forbidden (wrong role or restricted action)
- 404: Not found

---

This guide now covers **ALL 60+ API endpoints** including the complete Admin System! 🛡️
