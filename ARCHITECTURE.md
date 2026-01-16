# CourseVault System Architecture

## Overview
CourseVault is a **full-stack web application** designed to help university students manage their academic life. It follows a **client-server architecture** with a clear separation between frontend and backend.

---

## 🏗️ Architecture Layers

```
┌─────────────────────────────────────────────────────────┐
│                    CLIENT (Frontend)                     │
│            HTML, CSS, JavaScript (Vanilla)               │
│                                                           │
│  ┌───────────┐  ┌───────────┐  ┌──────────────────┐    │
│  │   Login   │  │ Dashboard │  │  Notes/Resources │    │
│  │   Page    │  │   Page    │  │      Pages       │    │
│  └───────────┘  └───────────┘  └──────────────────┘    │
└─────────────────────────────────────────────────────────┘
                          │
                          │ HTTP Requests (REST API)
                          │ JSON Data + JWT Token
                          ▼
┌─────────────────────────────────────────────────────────┐
│                    SERVER (Backend)                      │
│                Node.js + Express.js                      │
│                                                           │
│  ┌──────────────────────────────────────────────────┐  │
│  │              Middleware Layer                     │  │
│  │  • CORS      • Body Parser   • JWT Verify        │  │
│  │  • Logger    • Validation     • Error Handler    │  │
│  └──────────────────────────────────────────────────┘  │
│                          │                               │
│  ┌──────────────────────────────────────────────────┐  │
│  │              Routes (Endpoints)                   │  │
│  │  /api/auth  /api/notes  /api/assignments         │  │
│  │  /api/resources  /api/exams                       │  │
│  └──────────────────────────────────────────────────┘  │
│                          │                               │
│  ┌──────────────────────────────────────────────────┐  │
│  │              Controllers                          │  │
│  │  Business Logic & Request Handling                │  │
│  └──────────────────────────────────────────────────┘  │
│                          │                               │
│  ┌──────────────────────────────────────────────────┐  │
│  │              Models (Mongoose)                    │  │
│  │  Data Structure & Validation                      │  │
│  └──────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
                          │
                          │ Mongoose ODM
                          ▼
┌─────────────────────────────────────────────────────────┐
│                DATABASE (MongoDB)                        │
│                                                           │
│  ┌──────────┐  ┌──────────┐  ┌─────────────────────┐  │
│  │  Users   │  │  Notes   │  │  Assignments        │  │
│  │Collection│  │Collection│  │  Collection         │  │
│  └──────────┘  └──────────┘  └─────────────────────┘  │
│                                                           │
│  ┌──────────┐  ┌──────────┐                             │
│  │Resources │  │  Exams   │                             │
│  │Collection│  │Collection│                             │
│  └──────────┘  └──────────┘                             │
└─────────────────────────────────────────────────────────┘
```

---

## 🎯 Component Breakdown

### 1. **Frontend (Client)**
**Technology**: HTML, CSS, JavaScript (Vanilla - no frameworks)

**Responsibilities**:
- Render user interface (login forms, dashboards, data tables)
- Capture user input and validate it
- Make HTTP requests to backend API using `fetch()`
- Store JWT token in `localStorage` for authentication
- Display data dynamically from API responses
- Handle user interactions (clicks, form submissions)

**Pages**:
- `index.html` - Login/Register
- `dashboard.html` - Main dashboard after login
- `notes.html` - View and manage notes
- `assignments.html` - Track assignments
- `resources.html` - Access study resources
- `exams.html` - View exam schedules
- `profile.html` - User profile management

**Why this approach?**  
For a university project, vanilla JavaScript demonstrates core web fundamentals without the complexity of React/Vue. It shows you understand HTTP, DOM manipulation, and asynchronous programming.

---

### 2. **Backend (Server)**
**Technology**: Node.js + Express.js

**Responsibilities**:
- Expose RESTful API endpoints
- Authenticate users (register, login)
- Authorize requests (JWT verification)
- Process business logic
- Interact with database (CRUD operations)
- Handle errors and return appropriate HTTP status codes
- Validate incoming data

**Key Files**:
- `server.js` - Main entry point, starts server
- `routes/` - Define API endpoints
- `controllers/` - Handle request logic
- `models/` - Define database schemas
- `middleware/` - JWT auth, validation, error handling
- `utils/` - Helper functions (password hashing, JWT generation)

**Why Express.js?**  
Express is the most popular Node.js framework. It's minimal, flexible, and has excellent documentation. Perfect for building RESTful APIs.

---

### 3. **Database (MongoDB)**
**Technology**: MongoDB (NoSQL) + Mongoose (ODM)

**Responsibilities**:
- Store persistent data (users, notes, assignments, etc.)
- Provide fast queries with indexes
- Handle relationships between collections
- Validate data structure through schemas

**Collections**:
1. **users** - Store user accounts (name, email, password, role)
2. **notes** - Store study notes (title, content, category, user reference)
3. **assignments** - Track assignments (title, due date, status, user reference)
4. **resources** - Store learning resources (name, URL, type, user reference)
5. **exams** - Store exam schedules (title, date, subject, user reference)

**Why MongoDB?**  
- Schema flexibility (easy to add new fields)
- JSON-like documents (matches JavaScript objects)
- Fast read/write operations
- Great with Node.js through Mongoose
- NoSQL is ideal for rapid development

**Why Mongoose?**  
Mongoose provides:
- Schema validation
- Middleware (pre/post hooks)
- Query building
- Relationship management
- Type casting

---

## 🔐 Authentication Flow

### Registration Flow:
```
1. User fills registration form → Frontend
2. Frontend sends POST /api/auth/register with { name, email, password }
3. Backend validates input
4. Backend hashes password using bcrypt
5. Backend saves user to MongoDB
6. Backend generates JWT token
7. Backend returns { success: true, token, user }
8. Frontend stores token in localStorage
9. Frontend redirects to dashboard
```

### Login Flow:
```
1. User fills login form → Frontend
2. Frontend sends POST /api/auth/login with { email, password }
3. Backend finds user by email
4. Backend compares password hash using bcrypt
5. If valid, backend generates JWT token
6. Backend returns { success: true, token, user }
7. Frontend stores token in localStorage
8. Frontend redirects to dashboard
```

### Protected Request Flow:
```
1. User visits notes page → Frontend
2. Frontend reads token from localStorage
3. Frontend sends GET /api/notes with header:
   Authorization: Bearer <token>
4. Backend middleware verifies JWT token
5. Backend decodes token to get user ID
6. Backend fetches notes for that user
7. Backend returns { success: true, data: [...notes] }
8. Frontend displays notes
```

### JWT (JSON Web Token) Explained:

**What is JWT?**  
A JWT is a secure token that contains user information. It's like a digital ID card.

**Structure**:
```
header.payload.signature
eyJhbGci...  .eyJ1c2VySWQ...  .SflKxwRJ...
```

**Parts**:
1. **Header**: Algorithm used (HS256)
2. **Payload**: User data (user ID, role)
3. **Signature**: Encrypted hash (prevents tampering)

**Why JWT?**  
- **Stateless**: Server doesn't need to store sessions
- **Secure**: Can't be tampered with (signature verification)
- **Portable**: Works across multiple servers
- **Self-contained**: Contains all needed user info

---

## 📡 Request/Response Flow Example

**Creating a Note:**

```
Frontend (notes.html):
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
User clicks "Add Note" button
JavaScript captures form data:
  title: "Calculus Lecture 5"
  content: "Integration by parts..."
  category: "lecture-summary"

fetch('http://localhost:5000/api/notes', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer <token>'
  },
  body: JSON.stringify({ title, content, category })
})

          │
          │ HTTP POST Request
          ▼

Backend (noteController.js):
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
1. Request hits /api/notes route
2. authMiddleware verifies JWT token
3. Controller receives validated request
4. Controller creates note in database:
   Note.create({ title, content, category, user: userId })
5. MongoDB saves the note
6. Controller returns response:
   {
     success: true,
     message: "Note created successfully",
     data: { _id, title, content, ... }
   }

          │
          │ HTTP Response (201 Created)
          ▼

Frontend receives response:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
- Display success message
- Add note to UI dynamically
- Clear form fields
```

---

## 🔒 Security Measures

1. **Password Security**:
   - Passwords are **never** stored in plain text
   - `bcrypt` hashes passwords with salt (10 rounds)
   - Hash example: `$2a$10$N9qo...` (60 characters)

2. **Authentication**:
   - JWT tokens expire after 30 days
   - Tokens stored in localStorage (client-side)
   - Every protected route verifies token

3. **Authorization**:
   - Role-based access (student vs admin)
   - Admins can delete any user
   - Students can only access their own data

4. **Input Validation**:
   - `express-validator` validates all inputs
   - Prevents SQL injection, XSS attacks
   - Returns clear error messages

5. **CORS**:
   - Configured to only allow requests from frontend URL
   - Prevents unauthorized cross-origin requests

6. **Environment Variables**:
   - Sensitive data (JWT secret, DB URI) in `.env`
   - Never committed to Git

---

## 🚀 Data Flow Summary

**Create Operation (POST)**:
```
User Input → Frontend Validation → API Request (+ JWT) → 
Backend Validation → Database Insert → Success Response → UI Update
```

**Read Operation (GET)**:
```
Page Load → API Request (+ JWT) → Backend Verification → 
Database Query → Data Response → Render in UI
```

**Update Operation (PUT/PATCH)**:
```
User Edit → API Request (+ JWT) → Backend Validation → 
Database Update → Success Response → UI Update
```

**Delete Operation (DELETE)**:
```
User Confirmation → API Request (+ JWT) → Backend Verification → 
Database Delete → Success Response → Remove from UI
```

---

## 🎓 Why This Architecture?

1. **Separation of Concerns**: Frontend handles UI, backend handles logic, database handles storage
2. **Scalability**: Can add more features easily (file uploads, notifications, etc.)
3. **Security**: Authentication layer protects all sensitive data
4. **RESTful**: Standard API design that's industry-standard
5. **Maintainability**: Clear folder structure makes code easy to understand
6. **Academic**: Perfect for university projects - shows understanding of full-stack development

---

## 🌐 Technology Justification

| Technology | Why We Use It |
|------------|---------------|
| **Node.js** | JavaScript on server - same language as frontend |
| **Express.js** | Minimal, flexible web framework - industry standard |
| **MongoDB** | NoSQL flexibility, JSON documents, fast for prototypes |
| **Mongoose** | Schema validation, easier MongoDB interaction |
| **JWT** | Stateless authentication, secure, scalable |
| **bcrypt** | Industry-standard password hashing |
| **Vanilla JS** | Shows core understanding, no framework overhead |

---

This architecture follows **MVC-like pattern**:
- **Models**: Define data structure (Mongoose schemas)
- **Views**: HTML pages (frontend)
- **Controllers**: Handle business logic (Express controllers)

The system is **production-ready** and follows **industry best practices**!
