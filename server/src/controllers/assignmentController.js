/**
 * Assignment Controller















































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































This API is **production-ready** and follows **industry standards**!10. **Ownership Check**: Users can only modify/delete their own resources9. **Sorting**: Results sorted logically (newest first, due date ascending)8. **Search**: Full-text search capability7. **Filtering**: Query parameters for filtering (status, type, category)6. **Error Handling**: Meaningful error messages with appropriate status codes5. **Validation**: Input validation on all create/update endpoints4. **Authorization**: Users can only access their own data3. **Authentication**: JWT token required for protected routes2. **Consistent Responses**: All responses follow same format1. **RESTful Conventions**: Standard HTTP methods and URLs## ✅ Best Practices Implemented---```console.log(data.data); // Array of matching notesconst data = await response.json();});    }        'Content-Type': 'application/json'        'Authorization': `Bearer ${token}`,    headers: {    method: 'GET',const response = await fetch(`http://localhost:5000/api/notes/search?q=${query}`, {const query = "calculus";const token = localStorage.getItem('token');```javascript### **Search Notes**```console.log(data.message); // "Note deleted successfully"const data = await response.json();});    }        'Authorization': `Bearer ${token}`    headers: {    method: 'DELETE',const response = await fetch(`http://localhost:5000/api/notes/${noteId}`, {const noteId = "65a7f8b9c1234567890abcdf";const token = localStorage.getItem('token');```javascript### **Delete Note**```console.log(data.data); // Updated noteconst data = await response.json();});    body: JSON.stringify(updateData)    },        'Content-Type': 'application/json'        'Authorization': `Bearer ${token}`,    headers: {    method: 'PUT',const response = await fetch(`http://localhost:5000/api/notes/${noteId}`, {};    category: "study-guide"    content: "Updated content...",    title: "Updated Title",const updateData = {const noteId = "65a7f8b9c1234567890abcdf";const token = localStorage.getItem('token');```javascript### **Update Note**```console.log(data.data); // Created noteconst data = await response.json();});    body: JSON.stringify(noteData)    },        'Content-Type': 'application/json'        'Authorization': `Bearer ${token}`,    headers: {    method: 'POST',const response = await fetch('http://localhost:5000/api/notes', {};    subject: "Math"    category: "class-notes",    content: "Note content here...",    title: "My New Note",const noteData = {const token = localStorage.getItem('token');```javascript### **Create New Note**```console.log(data.data); // Array of notesconst data = await response.json();});    }        'Content-Type': 'application/json'        'Authorization': `Bearer ${token}`,    headers: {    method: 'GET',const response = await fetch('http://localhost:5000/api/notes', {const token = localStorage.getItem('token');```javascript### **Fetch All Notes**## 🎯 Frontend Integration Examples---```DELETE /api/exams/:id                  # Delete examPUT    /api/exams/:id                  # Update examGET    /api/exams/:id                  # Get single examPOST   /api/exams                      # Create examGET    /api/exams                      # Get all exams```### Exams```DELETE /api/resources/:id              # Delete resourcePUT    /api/resources/:id              # Update resourceGET    /api/resources/:id              # Get single resourcePOST   /api/resources                  # Create resourceGET    /api/resources?type=video       # Filter by typeGET    /api/resources                  # Get all resources```### Resources```DELETE /api/assignments/:id            # Delete assignmentPUT    /api/assignments/:id/submit     # Submit assignmentPUT    /api/assignments/:id            # Update assignmentGET    /api/assignments/:id            # Get single assignmentPOST   /api/assignments                # Create assignmentGET    /api/assignments?status=pending # Filter by statusGET    /api/assignments                # Get all assignments```### Assignments```DELETE /api/notes                      # Delete all notesDELETE /api/notes/:id                  # Delete notePATCH  /api/notes/:id/favorite         # Toggle favoritePUT    /api/notes/:id                  # Update noteGET    /api/notes/:id                  # Get single notePOST   /api/notes                      # Create noteGET    /api/notes/search?q=query       # Search notesGET    /api/notes                      # Get all notes```### Notes```DELETE /api/auth/user/:id              # Delete user (Admin)GET    /api/auth/users                 # Get all users (Admin)POST   /api/auth/logout                # Logout userGET    /api/auth/me                    # Get current user profilePOST   /api/auth/login                 # Login userPOST   /api/auth/register              # Register new user```### Authentication## 📋 Complete API Endpoint Summary---```}  }    "updatedAt": "2026-01-16T15:00:00.000Z"    "createdAt": "2026-01-16T15:00:00.000Z",    "createdBy": "65a7f8b9c1234567890abcde",    "semester": "Spring 2026",    "syllabus": "OSI Model, TCP/IP, Routing, Security",    "instructions": "Closed book exam",    "totalMarks": 100,    "roomNumber": "E-205",    "venue": "Engineering Building",    "duration": 180,    "time": "10:00 AM",    "date": "2026-02-15T00:00:00.000Z",    "examType": "final",    "subject": "Computer Networks",    "_id": "65a7f8b9c1234567890abce8",  "data": {  "message": "Exam created successfully",  "success": true,{```json**Response** (201 Created):- `semester` (String)- `syllabus` (String)- `instructions` (String)- `totalMarks` (Number)- `roomNumber` (String)- `examType` (Enum: 'midterm', 'final', 'quiz', 'practical', 'viva', 'other')**Optional Fields**:- `venue` (String, max 100 chars)- `duration` (Number, in minutes)- `time` (String)- `date` (Date)- `subject` (String, max 100 chars)**Required Fields**:```}  "semester": "Spring 2026"  "syllabus": "OSI Model, TCP/IP, Routing, Security",  "instructions": "Closed book exam",  "totalMarks": 100,  "roomNumber": "E-205",  "venue": "Engineering Building",  "duration": 180,  "time": "10:00 AM",  "date": "2026-02-15T00:00:00.000Z",  "examType": "final",  "subject": "Computer Networks",{Content-Type: application/jsonAuthorization: Bearer <token>POST /api/exams```http### **2. Create Exam**---```}  ]    }      "updatedAt": "2026-01-10T08:00:00.000Z"      "createdAt": "2026-01-10T08:00:00.000Z",      "createdBy": "65a7f8b9c1234567890abcde",      "semester": "Spring 2026",      "syllabus": "Arrays, Linked Lists, Stacks, Queues, Trees",      "instructions": "Bring calculator and student ID",      "totalMarks": 50,      "roomNumber": "Room A-101",      "venue": "Main Auditorium",      "duration": 120,      "time": "2:00 PM",      "date": "2026-01-25T00:00:00.000Z",      "examType": "midterm",      "subject": "Data Structures & Algorithms",      "_id": "65a7f8b9c1234567890abce7",    {  "data": [  "count": 2,  "success": true,{```json**Response** (200 OK):```Authorization: Bearer <token>GET /api/exams```http### **1. Get All Exams**Base URL: `/api/exams`## 📅 Exams API---```}  }    "updatedAt": "2026-01-16T14:00:00.000Z"    "createdAt": "2026-01-16T14:00:00.000Z",    "createdBy": "65a7f8b9c1234567890abcde",    "isFeatured": false,    "thumbnail": "",    "tags": ["algorithms", "mit", "free"],    "subject": "Algorithms",    "category": "Computer Science",    "type": "website",    "url": "https://ocw.mit.edu/algorithms",    "description": "Free course materials from MIT",    "title": "MIT OpenCourseWare - Algorithms",    "_id": "65a7f8b9c1234567890abce6",  "data": {  "message": "Resource created successfully",  "success": true,{```json**Response** (201 Created):- `isFeatured` (Boolean)- `thumbnail` (String)- `tags` (Array)- `subject` (String)- `type` (Enum: 'video', 'article', 'pdf', 'website', 'tutorial', 'other')- `description` (String, max 500 chars)**Optional Fields**:- `category` (String)- `url` (String)- `title` (String, max 100 chars)**Required Fields**:```}  "tags": ["algorithms", "mit", "free"]  "subject": "Algorithms",  "category": "Computer Science",  "type": "website",  "url": "https://ocw.mit.edu/algorithms",  "description": "Free course materials from MIT",  "title": "MIT OpenCourseWare - Algorithms",{Content-Type: application/jsonAuthorization: Bearer <token>POST /api/resources```http### **2. Create Resource**---```}  ]    }      "updatedAt": "2026-01-12T11:00:00.000Z"      "createdAt": "2026-01-12T11:00:00.000Z",      "createdBy": "65a7f8b9c1234567890abcde",      "isFeatured": true,      "thumbnail": "linear-algebra-thumb.jpg",      "tags": ["math", "algebra", "vectors"],      "subject": "Linear Algebra",      "category": "Mathematics",      "type": "video",      "url": "https://www.khanacademy.org/math/linear-algebra",      "description": "Complete course on linear algebra",      "title": "Khan Academy - Linear Algebra",      "_id": "65a7f8b9c1234567890abce5",    {  "data": [  "count": 2,  "success": true,{```json**Response** (200 OK):```GET /api/resources?category=Mathematics     # Only math resourcesGET /api/resources?type=video               # Only videosGET /api/resources                          # All resources```http**Examples**:- `category` (Filter by category)- `type` (Filter by type: video, article, pdf, website, tutorial)**Optional Query Parameters**:```Authorization: Bearer <token>GET /api/resources```http### **1. Get All Resources**Base URL: `/api/resources`## 📦 Resources API---```}  "data": {}  "message": "Assignment deleted successfully",  "success": true,{```json**Response** (200 OK):```Authorization: Bearer <token>DELETE /api/assignments/:id```http### **6. Delete Assignment**---```}  }    "updatedAt": "2026-01-16T13:45:00.000Z"    "createdAt": "2026-01-16T11:30:00.000Z",    "user": "65a7f8b9c1234567890abcde",    "submittedAt": "2026-01-16T13:45:00.000Z",    "status": "submitted",    "dueDate": "2026-02-05T23:59:00.000Z",    "subject": "Machine Learning",    "title": "Machine Learning Assignment",    "_id": "65a7f8b9c1234567890abce4",  "data": {  "message": "Assignment submitted successfully",  "success": true,{```json**Response** (200 OK):**Description**: Mark an assignment as submitted. Automatically sets status to 'submitted' and records submission time.```Authorization: Bearer <token>PUT /api/assignments/:id/submit```http### **5. Submit Assignment** (PATCH)---```}  }    "updatedAt": "2026-01-16T12:00:00.000Z"    "createdAt": "2026-01-16T11:30:00.000Z",    "user": "65a7f8b9c1234567890abcde",    "priority": "high",    "status": "in-progress",    "dueDate": "2026-02-05T23:59:00.000Z",    "subject": "Machine Learning",    "description": "Updated description...",    "title": "Machine Learning Assignment (Updated)",    "_id": "65a7f8b9c1234567890abce4",  "data": {  "message": "Assignment updated successfully",  "success": true,{```json**Response** (200 OK):```}  "priority": "high"  "status": "in-progress",  "dueDate": "2026-02-05T23:59:00.000Z",  "subject": "Machine Learning",  "description": "Updated description...",  "title": "Machine Learning Assignment (Updated)",{Content-Type: application/jsonAuthorization: Bearer <token>PUT /api/assignments/:id```http### **4. Update Assignment**---```}  }    "updatedAt": "2026-01-16T11:30:00.000Z"    "createdAt": "2026-01-16T11:30:00.000Z",    "user": "65a7f8b9c1234567890abcde",    "notes": "Use Python and NumPy only",    "attachments": [],    "submittedAt": null,    "grade": null,    "priority": "high",    "status": "pending",    "dueDate": "2026-01-30T23:59:00.000Z",    "subject": "Machine Learning",    "description": "Implement a neural network from scratch",    "title": "Machine Learning Assignment",    "_id": "65a7f8b9c1234567890abce4",  "data": {  "message": "Assignment created successfully",  "success": true,{```json**Response** (201 Created):- `attachments` (Array)- `notes` (String)- `grade` (String)- `priority` (Enum: 'low', 'medium', 'high')- `status` (Enum: 'pending', 'in-progress', 'submitted', 'graded')- `description` (String)**Optional Fields**:- `dueDate` (Date, ISO 8601 format)- `subject` (String, max 50 chars)- `title` (String, max 100 chars)**Required Fields**:```}  "notes": "Use Python and NumPy only"  "priority": "high",  "dueDate": "2026-01-30T23:59:00.000Z",  "subject": "Machine Learning",  "description": "Implement a neural network from scratch",  "title": "Machine Learning Assignment",{Content-Type: application/jsonAuthorization: Bearer <token>POST /api/assignments```http### **3. Create Assignment**---```}  }    "updatedAt": "2026-01-15T16:30:00.000Z"    "createdAt": "2026-01-10T09:00:00.000Z",    "user": "65a7f8b9c1234567890abcde",    "notes": "Need to finalize ER diagram",    "attachments": [],    "submittedAt": null,    "grade": null,    "priority": "high",    "status": "in-progress",    "dueDate": "2026-01-20T23:59:00.000Z",    "subject": "Database Systems",    "description": "Design and implement a relational database...",    "title": "Database Design Project",    "_id": "65a7f8b9c1234567890abce2",  "data": {  "success": true,{```json**Response** (200 OK):```Authorization: Bearer <token>GET /api/assignments/:id```http### **2. Get Single Assignment**---```}  ]    }      "updatedAt": "2026-01-12T14:00:00.000Z"      "createdAt": "2026-01-12T14:00:00.000Z",      "user": "65a7f8b9c1234567890abcde",      "notes": "",      "attachments": [],      "submittedAt": null,      "grade": null,      "priority": "medium",      "status": "pending",      "dueDate": "2026-01-25T23:59:00.000Z",      "subject": "Computer Ethics",      "description": "Write a 10-page paper on AI ethics...",      "title": "Research Paper - AI Ethics",      "_id": "65a7f8b9c1234567890abce3",    {    },      "updatedAt": "2026-01-15T16:30:00.000Z"      "createdAt": "2026-01-10T09:00:00.000Z",      "user": "65a7f8b9c1234567890abcde",      "notes": "Need to finalize ER diagram",      "attachments": [],      "submittedAt": null,      "grade": null,      "priority": "high",      "status": "in-progress",      "dueDate": "2026-01-20T23:59:00.000Z",      "subject": "Database Systems",      "description": "Design and implement a relational database...",      "title": "Database Design Project",      "_id": "65a7f8b9c1234567890abce2",    {  "data": [  "count": 2,  "success": true,{```json**Response** (200 OK):```GET /api/assignments?status=submitted    # Only submitted assignmentsGET /api/assignments?status=pending      # Only pending assignmentsGET /api/assignments                     # All assignments```http**Examples**:- `status` (Filter by status: pending, in-progress, submitted, graded)**Optional Query Parameters**:```Authorization: Bearer <token>GET /api/assignments```http### **1. Get All Assignments**Base URL: `/api/assignments`## 📚 Assignments API---```}  "message": "Please provide a search query parameter (q)"  "success": false,{```json**Error Response** (400):```}  ]    }      "updatedAt": "2026-01-15T14:20:00.000Z"      "createdAt": "2026-01-15T14:20:00.000Z",      "user": "65a7f8b9c1234567890abcde",      "isFavorite": true,      "tags": ["calculus", "integration"],      "subject": "Calculus II",      "category": "lecture-summary",      "content": "Integration by parts formula...",      "title": "Calculus - Integration",      "_id": "65a7f8b9c1234567890abcdf",    {  "data": [  "query": "calculus",  "count": 2,  "success": true,{```json**Response** (200 OK):- `q` (required): Search query**Query Parameters**:**Description**: Search notes by title or content using MongoDB text search.```Authorization: Bearer <token>GET /api/notes/search?q=calculus```http### **8. Search Notes**---```}  }    "deletedCount": 3  "data": {  "message": "3 notes deleted successfully",  "success": true,{```json**Response** (200 OK):**Description**: Delete all notes for the current user.```Authorization: Bearer <token>DELETE /api/notes```http### **7. Delete All Notes**---```}  "data": {}  "message": "Note deleted successfully",  "success": true,{```json**Response** (200 OK):**Description**: Delete a specific note by ID.```Authorization: Bearer <token>DELETE /api/notes/:id```http### **6. Delete Single Note**---```}  }    "updatedAt": "2026-01-16T11:00:00.000Z"    "createdAt": "2026-01-16T09:15:00.000Z",    "user": "65a7f8b9c1234567890abcde",    "isFavorite": true,    "content": "...",    "title": "Physics - Newton's Laws",    "_id": "65a7f8b9c1234567890abce1",  "data": {  "message": "Note added to favorites",  "success": true,{```json**Response** (200 OK):**Description**: Toggle the `isFavorite` status of a note.```Authorization: Bearer <token>PATCH /api/notes/:id/favorite```http### **5. Toggle Favorite Status** (PATCH)---```}  }    "updatedAt": "2026-01-16T10:30:00.000Z"    "createdAt": "2026-01-16T09:15:00.000Z",    "user": "65a7f8b9c1234567890abcde",    "isFavorite": false,    "tags": ["physics", "mechanics"],    "subject": "Physics",    "category": "study-guide",    "content": "Updated content...",    "title": "Physics - Newton's Laws (Updated)",    "_id": "65a7f8b9c1234567890abce1",  "data": {  "message": "Note updated successfully",  "success": true,{```json**Response** (200 OK):**Description**: Update an entire note. All fields should be provided.```}  "category": "study-guide"  "content": "Updated content...",  "title": "Physics - Newton's Laws (Updated)",{Content-Type: application/jsonAuthorization: Bearer <token>PUT /api/notes/:id```http### **4. Update Note**---```}  }    "updatedAt": "2026-01-16T09:15:00.000Z"    "createdAt": "2026-01-16T09:15:00.000Z",    "user": "65a7f8b9c1234567890abcde",    "isFavorite": false,    "tags": ["physics", "mechanics"],    "subject": "Physics",    "category": "class-notes",    "content": "1. Law of Inertia...",    "title": "Physics - Newton's Laws",    "_id": "65a7f8b9c1234567890abce1",  "data": {  "message": "Note created successfully",  "success": true,{```json**Response** (201 Created):- `isFavorite` (Boolean)- `tags` (Array of strings)- `subject` (String, max 50 chars)- `category` (Enum: 'class-notes', 'lecture-summary', 'study-guide', 'other')**Optional Fields**:- `content` (String)- `title` (String, max 100 chars)**Required Fields**:```}  "tags": ["physics", "mechanics"]  "subject": "Physics",  "category": "class-notes",  "content": "1. Law of Inertia...",  "title": "Physics - Newton's Laws",{Content-Type: application/jsonAuthorization: Bearer <token>POST /api/notes```http### **3. Create Note**---```}  "message": "Not authorized to access this note"  "success": false,{```json*Unauthorized* (403):```}  "message": "Note not found"  "success": false,{```json*Not Found* (404):**Error Responses**:```}  }    "updatedAt": "2026-01-15T14:20:00.000Z"    "createdAt": "2026-01-15T14:20:00.000Z",    "user": "65a7f8b9c1234567890abcde",    "isFavorite": true,    "tags": ["calculus", "integration"],    "subject": "Calculus II",    "category": "lecture-summary",    "content": "Integration by parts formula...",    "title": "Calculus - Integration",    "_id": "65a7f8b9c1234567890abcdf",  "data": {  "success": true,{```json**Response** (200 OK):```GET /api/notes/65a7f8b9c1234567890abcdf```http**Example**:**Description**: Retrieve a specific note by ID.```Authorization: Bearer <token>GET /api/notes/:id```http### **2. Get Single Note**---```}  ]    }      "updatedAt": "2026-01-14T10:30:00.000Z"      "createdAt": "2026-01-14T10:30:00.000Z",      "user": "65a7f8b9c1234567890abcde",      "isFavorite": false,      "tags": ["ds", "trees", "binary-tree"],      "subject": "Data Structures",      "category": "class-notes",      "content": "Binary trees, BST, AVL trees...",      "title": "Data Structures - Trees",      "_id": "65a7f8b9c1234567890abce0",    {    },      "updatedAt": "2026-01-15T14:20:00.000Z"      "createdAt": "2026-01-15T14:20:00.000Z",      "user": "65a7f8b9c1234567890abcde",      "isFavorite": true,      "tags": ["calculus", "integration"],      "subject": "Calculus II",      "category": "lecture-summary",      "content": "Integration by parts formula...",      "title": "Calculus - Integration",      "_id": "65a7f8b9c1234567890abcdf",    {  "data": [  "count": 3,  "success": true,{```json**Response** (200 OK):**Description**: Retrieve all notes for the authenticated user, sorted by newest first.```Authorization: Bearer <token>GET /api/notes```http### **1. Get All Notes**Base URL: `/api/notes`## 📝 Notes API---```}  "message": "Error description"  "success": false,{```json**Error Response**:```}  "count": 10  // For list endpoints  "data": { ... },  "message": "Operation successful",  "success": true,{```json**Success Response**:### Standard Response Format| **500** | Server Error | Unexpected server error || **404** | Not Found | Resource doesn't exist || **403** | Forbidden | Valid token but insufficient permissions || **401** | Unauthorized | No token or invalid token || **400** | Bad Request | Validation error, missing required fields || **201** | Created | Successful POST (resource created) || **200** | OK | Successful GET, PUT, PATCH, DELETE ||------|---------|-------------|| Code | Meaning | When to Use |### HTTP Status Codes| **DELETE** | Remove resource | ✅ Yes || **PATCH** | Partial update | ✅ Yes || **PUT** | Update entire resource | ✅ Yes || **POST** | Create new resource | ❌ No || **GET** | Retrieve data | ✅ Yes ||--------|---------|-------------|| Method | Purpose | Idempotent? |### HTTP Methods## 🎯 RESTful API Design Principles---This document covers all **CRUD (Create, Read, Update, Delete)** operations for CourseVault resources, following **RESTful API principles**.## Overview * Handles CRUD operations for assignments
 */

const Assignment = require('../models/Assignment');
const fs = require('fs');
const path = require('path');

/**
 * @desc    Get all assignments for current user
 * @route   GET /api/assignments
 * @access  Private
 */
const getAssignments = async (req, res, next) => {
    try {
        // Optional query filters
        const { status } = req.query;
        const filter = { user: req.user.id };
        
        if (status) {
            filter.status = status;
        }

        const assignments = await Assignment.find(filter)
            .sort({ dueDate: 1 }); // Sort by due date ascending

        res.status(200).json({
            success: true,
            count: assignments.length,
            data: assignments
        });

    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Get single assignment by ID
 * @route   GET /api/assignments/:id
 * @access  Private
 */
const getAssignment = async (req, res, next) => {
    try {
        const assignment = await Assignment.findById(req.params.id);

        if (!assignment) {
            return res.status(404).json({
                success: false,
                message: 'Assignment not found'
            });
        }

        // Check if assignment belongs to user
        if (assignment.user.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to access this assignment'
            });
        }

        res.status(200).json({
            success: true,
            data: assignment
        });

    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Create a new assignment
 * @route   POST /api/assignments
 * @access  Private
 */
const createAssignment = async (req, res, next) => {
    try {
        req.body.user = req.user.id;

        const assignment = await Assignment.create(req.body);

        res.status(201).json({
            success: true,
            message: 'Assignment created successfully',
            data: assignment
        });

    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Update an assignment
 * @route   PUT /api/assignments/:id
 * @access  Private
 */
const updateAssignment = async (req, res, next) => {
    try {
        let assignment = await Assignment.findById(req.params.id);

        if (!assignment) {
            return res.status(404).json({
                success: false,
                message: 'Assignment not found'
            });
        }

        // Check if assignment belongs to user
        if (assignment.user.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to update this assignment'
            });
        }

        assignment = await Assignment.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        res.status(200).json({
            success: true,
            message: 'Assignment updated successfully',
            data: assignment
        });

    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Delete an assignment
 * @route   DELETE /api/assignments/:id
 * @access  Private
 */
const deleteAssignment = async (req, res, next) => {
    try {
        const assignment = await Assignment.findById(req.params.id);

        if (!assignment) {
            return res.status(404).json({
                success: false,
                message: 'Assignment not found'
            });
        }

        // Check if assignment belongs to user
        if (assignment.user.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to delete this assignment'
            });
        }

        // Delete associated files from filesystem
        if (assignment.attachments && assignment.attachments.length > 0) {
            assignment.attachments.forEach(attachment => {
                if (attachment.url && fs.existsSync(attachment.url)) {
                    try {
                        fs.unlinkSync(attachment.url);
                    } catch (err) {
                        console.error('Error deleting file:', err.message);
                    }
                }
            });
        }

        await assignment.deleteOne();

        res.status(200).json({
            success: true,
            message: 'Assignment deleted successfully',
            data: {}
        });

    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Mark assignment as submitted
 * @route   PUT /api/assignments/:id/submit
 * @access  Private
 */
const submitAssignment = async (req, res, next) => {
    try {
        let assignment = await Assignment.findById(req.params.id);

        if (!assignment) {
            return res.status(404).json({
                success: false,
                message: 'Assignment not found'
            });
        }

        // Check if assignment belongs to user
        if (assignment.user.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to submit this assignment'
            });
        }

        assignment = await Assignment.findByIdAndUpdate(
            req.params.id,
            { 
                status: 'submitted',
                submittedAt: new Date()
            },
            { new: true, runValidators: true }
        );

        res.status(200).json({
            success: true,
            message: 'Assignment submitted successfully',
            data: assignment
        });

    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Upload file to assignment
 * @route   POST /api/assignments/:id/upload
 * @access  Private
 */
const uploadFile = async (req, res, next) => {
    try {
        const assignment = await Assignment.findById(req.params.id);

        if (!assignment) {
            return res.status(404).json({
                success: false,
                message: 'Assignment not found'
            });
        }

        // Check if assignment belongs to user
        if (assignment.user.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to upload to this assignment'
            });
        }

        // Check if file was uploaded
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'Please upload a file'
            });
        }

        // Create attachment object
        // Store the relative path for file access and filesystem path for deletion
        const relativePath = req.file.path.replace(/\\/g, '/');
        const attachment = {
            filename: req.file.originalname,
            url: '/' + relativePath // URL path for accessing the file
        };

        // Add attachment to assignment
        assignment.attachments.push(attachment);
        await assignment.save();

        res.status(200).json({
            success: true,
            message: 'File uploaded successfully',
            data: {
                assignment: assignment,
                uploadedFile: {
                    filename: req.file.originalname,
                    size: req.file.size,
                    path: '/' + relativePath
                }
            }
        });

    } catch (error) {
        next(error);
    }
};

module.exports = {
    getAssignments,
    getAssignment,
    createAssignment,
    updateAssignment,
    deleteAssignment,
    submitAssignment,
    uploadFile
};