# CourseVault Database Schema Design

## Overview
CourseVault uses **MongoDB** (NoSQL database) with **Mongoose** (ODM - Object Data Modeling) to define structured schemas for flexible yet validated data storage.

---

## 🎯 Why MongoDB?

| Feature | Benefit |
|---------|---------|
| **Document-Based** | Data stored as JSON-like documents (BSON) |
| **Schema Flexibility** | Easy to add new fields without migrations |
| **Fast Queries** | Optimized for read-heavy operations |
| **Scalability** | Horizontal scaling (sharding) support |
| **JavaScript Integration** | Perfect match with Node.js |
| **No Joins** | Data embedded or referenced |

**Why Mongoose?**  
Mongoose adds structure to MongoDB:
- ✅ Schema validation (type checking, required fields)
- ✅ Middleware (pre/post hooks)
- ✅ Query building
- ✅ Relationships (populate)
- ✅ Virtuals (computed properties)

---

## 📊 Database Collections Overview

CourseVault has **5 main collections**:

```
coursevault (database)
│
├── users         → User accounts (students & admins)
├── notes         → Study notes & lecture summaries
├── assignments   → Assignment tracking
├── resources     → Online learning resources
└── exams         → Exam schedules & routines
```

---

## 1️⃣ Users Collection

**Purpose**: Store user account information with authentication data

### Schema Definition

```javascript
{
  name: String,           // User's full name
  email: String,          // Email (unique, used for login)
  password: String,       // Hashed password (bcrypt)
  role: String,           // "student" or "admin"
  avatar: String,         // Profile picture filename
  isActive: Boolean,      // Account status
  createdAt: Date,        // Auto-generated
  updatedAt: Date         // Auto-generated
}
```

### Detailed Field Explanation

| Field | Type | Required | Validation | Description |
|-------|------|----------|------------|-------------|
| `name` | String | ✅ Yes | Max 50 chars, trimmed | User's full name |
| `email` | String | ✅ Yes | Valid email format, unique, lowercase | Login identifier |
| `password` | String | ✅ Yes | Min 6 chars, bcrypt hashed | Authentication credential |
| `role` | String | No | Enum: ['student', 'admin'] | User role (default: student) |
| `avatar` | String | No | - | Profile picture URL/filename |
| `isActive` | Boolean | No | - | Account status (default: true) |
| `createdAt` | Date | Auto | - | Account creation timestamp |
| `updatedAt` | Date | Auto | - | Last update timestamp |

### Key Features

**Unique Constraint**:
```javascript
email: { unique: true }
```
- Prevents duplicate accounts
- Enforces email-based login

**Password Security**:
```javascript
password: { select: false }
```
- Password NOT returned in queries by default
- Must explicitly request: `User.findOne().select('+password')`

**Email Validation**:
```javascript
match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please provide a valid email']
```

**Index for Performance**:
```javascript
userSchema.index({ email: 1 });
```
- Fast email lookups during login

### Example Document

```json
{
  "_id": "65a7f8b9c1234567890abcde",
  "name": "John Doe",
  "email": "john.doe@university.edu",
  "password": "$2a$10$XYZ...", 
  "role": "student",
  "avatar": "default-avatar.png",
  "isActive": true,
  "createdAt": "2026-01-15T10:30:00.000Z",
  "updatedAt": "2026-01-15T10:30:00.000Z"
}
```

### Design Decisions

**Why not store plain passwords?**  
- ❌ Security risk: Database breach exposes all passwords
- ✅ Bcrypt hashing: Even if database is compromised, passwords are safe

**Why role-based access?**  
- Students: Can only manage their own data
- Admins: Can manage all data and users

**Why isActive field?**  
- Soft delete: Disable account without removing data
- Can be reactivated later

---

## 2️⃣ Notes Collection

**Purpose**: Store class notes, lecture summaries, and study guides

### Schema Definition

```javascript
{
  title: String,          // Note title
  content: String,        // Note content (can be long text)
  category: String,       // Type of note
  subject: String,        // Subject/course name
  tags: [String],         // Search tags
  isFavorite: Boolean,    // Quick access flag
  user: ObjectId,         // Reference to User (owner)
  createdAt: Date,        // Auto-generated
  updatedAt: Date         // Auto-generated
}
```

### Detailed Field Explanation

| Field | Type | Required | Validation | Description |
|-------|------|----------|------------|-------------|
| `title` | String | ✅ Yes | Max 100 chars, trimmed | Note title/heading |
| `content` | String | ✅ Yes | - | Main note content |
| `category` | String | No | Enum: ['class-notes', 'lecture-summary', 'study-guide', 'other'] | Note type |
| `subject` | String | No | Max 50 chars | Course/subject name |
| `tags` | Array | No | Array of strings | Searchable keywords |
| `isFavorite` | Boolean | No | - | Mark important notes |
| `user` | ObjectId | ✅ Yes | Ref: 'User' | Note owner |

### Key Features

**Category Enum**:
```javascript
category: {
  type: String,
  enum: ['class-notes', 'lecture-summary', 'study-guide', 'other'],
  default: 'class-notes'
}
```
- Ensures consistent categorization
- Easy filtering by type

**User Relationship**:
```javascript
user: {
  type: mongoose.Schema.Types.ObjectId,
  ref: 'User',
  required: true
}
```
- Links note to owner
- Enables filtering: "Show only MY notes"

**Text Search Index**:
```javascript
noteSchema.index({ title: 'text', content: 'text' });
```
- Enables full-text search
- Search across title and content simultaneously

**Query Optimization Index**:
```javascript
noteSchema.index({ user: 1, createdAt: -1 });
```
- Fast retrieval of user's notes sorted by newest first

### Example Document

```json
{
  "_id": "65a7f8b9c1234567890abcdf",
  "title": "Calculus - Integration Techniques",
  "content": "Integration by parts formula: ∫u dv = uv - ∫v du...",
  "category": "lecture-summary",
  "subject": "Calculus II",
  "tags": ["calculus", "integration", "math"],
  "isFavorite": true,
  "user": "65a7f8b9c1234567890abcde",
  "createdAt": "2026-01-15T14:20:00.000Z",
  "updatedAt": "2026-01-15T14:20:00.000Z"
}
```

### Design Decisions

**Why reference User instead of embedding?**  
- ✅ One-to-many relationship: User has many notes
- ✅ User data doesn't duplicate in every note
- ✅ Easy to query: "Get all notes by user X"

**Why tags array?**  
- ✅ Multiple keywords per note
- ✅ Flexible categorization
- ✅ Better search capabilities

---

## 3️⃣ Assignments Collection

**Purpose**: Track assignments with status, due dates, and submissions

### Schema Definition

```javascript
{
  title: String,          // Assignment name
  description: String,    // Assignment details
  subject: String,        // Course name
  dueDate: Date,          // Submission deadline
  status: String,         // Assignment progress
  priority: String,       // Importance level
  grade: String,          // Final grade (if graded)
  submittedAt: Date,      // Submission timestamp
  attachments: [Object],  // Uploaded files
  notes: String,          // Personal notes
  user: ObjectId,         // Reference to User
  createdAt: Date,
  updatedAt: Date
}
```

### Detailed Field Explanation

| Field | Type | Required | Validation | Description |
|-------|------|----------|------------|-------------|
| `title` | String | ✅ Yes | Max 100 chars | Assignment name |
| `description` | String | No | - | Assignment instructions |
| `subject` | String | ✅ Yes | Max 50 chars | Course name |
| `dueDate` | Date | ✅ Yes | - | Submission deadline |
| `status` | String | No | Enum: ['pending', 'in-progress', 'submitted', 'graded'] | Progress status |
| `priority` | String | No | Enum: ['low', 'medium', 'high'] | Urgency level |
| `grade` | String | No | - | Final score/grade |
| `submittedAt` | Date | No | - | When submitted |
| `attachments` | Array | No | Array of {filename, url} | Uploaded files |
| `notes` | String | No | - | Personal notes |
| `user` | ObjectId | ✅ Yes | Ref: 'User' | Assignment owner |

### Key Features

**Status Tracking**:
```javascript
status: {
  type: String,
  enum: ['pending', 'in-progress', 'submitted', 'graded'],
  default: 'pending'
}
```
- Track assignment lifecycle
- Filter by status: "Show pending assignments"

**Priority System**:
```javascript
priority: {
  type: String,
  enum: ['low', 'medium', 'high'],
  default: 'medium'
}
```
- Helps prioritize work
- Visual indicators in UI (red = high, yellow = medium)

**Virtual Field - isOverdue**:
```javascript
assignmentSchema.virtual('isOverdue').get(function() {
  return this.status === 'pending' && this.dueDate < new Date();
});
```
- Computed property (not stored in DB)
- Automatically checks if assignment is late

**Indexes for Performance**:
```javascript
assignmentSchema.index({ user: 1, dueDate: 1 });   // Sort by due date
assignmentSchema.index({ user: 1, status: 1 });     // Filter by status
```

### Example Document

```json
{
  "_id": "65a7f8b9c1234567890abce0",
  "title": "Database Design Project",
  "description": "Design and implement a relational database...",
  "subject": "Database Systems",
  "dueDate": "2026-01-20T23:59:00.000Z",
  "status": "in-progress",
  "priority": "high",
  "grade": null,
  "submittedAt": null,
  "attachments": [],
  "notes": "Need to finalize ER diagram by Friday",
  "user": "65a7f8b9c1234567890abcde",
  "createdAt": "2026-01-10T09:00:00.000Z",
  "updatedAt": "2026-01-15T16:30:00.000Z"
}
```

### Design Decisions

**Why separate status and priority?**  
- **Status**: Where you are (pending → in-progress → submitted)
- **Priority**: How urgent it is (low → medium → high)
- Different concepts, different purposes

**Why store submittedAt separately?**  
- Track actual submission time
- Compare with dueDate for late submissions
- Useful for analytics

**Why attachments as array of objects?**  
```javascript
attachments: [{ filename: "report.pdf", url: "/uploads/..." }]
```
- Store multiple files per assignment
- Track filename and storage path

---

## 4️⃣ Resources Collection

**Purpose**: Store online learning resources (videos, articles, PDFs, websites)

### Schema Definition

```javascript
{
  title: String,          // Resource title
  description: String,    // Brief description
  url: String,            // Resource link
  type: String,           // Resource type
  category: String,       // Subject category
  subject: String,        // Specific subject
  tags: [String],         // Search tags
  thumbnail: String,      // Preview image
  isFeatured: Boolean,    // Highlight important resources
  createdBy: ObjectId,    // Reference to User (uploader)
  createdAt: Date,
  updatedAt: Date
}
```

### Detailed Field Explanation

| Field | Type | Required | Validation | Description |
|-------|------|----------|------------|-------------|
| `title` | String | ✅ Yes | Max 100 chars | Resource name |
| `description` | String | No | Max 500 chars | Brief summary |
| `url` | String | ✅ Yes | - | Resource link/path |
| `type` | String | No | Enum: ['video', 'article', 'pdf', 'website', 'tutorial', 'other'] | Resource format |
| `category` | String | ✅ Yes | - | Subject category |
| `subject` | String | No | - | Specific course |
| `tags` | Array | No | - | Search keywords |
| `thumbnail` | String | No | - | Preview image URL |
| `isFeatured` | Boolean | No | - | Highlight on dashboard |
| `createdBy` | ObjectId | ✅ Yes | Ref: 'User' | Resource uploader |

### Key Features

**Type Classification**:
```javascript
type: {
  type: String,
  enum: ['video', 'article', 'pdf', 'website', 'tutorial', 'other']
}
```
- Easy filtering by format
- Different icons in UI

**Text Search**:
```javascript
resourceSchema.index({ title: 'text', description: 'text' });
```
- Search across title and description

**Category Index**:
```javascript
resourceSchema.index({ category: 1, type: 1 });
```
- Fast filtering: "Show all videos in Math category"

### Example Document

```json
{
  "_id": "65a7f8b9c1234567890abce1",
  "title": "Khan Academy - Linear Algebra",
  "description": "Complete course on linear algebra with video lectures",
  "url": "https://www.khanacademy.org/math/linear-algebra",
  "type": "video",
  "category": "Mathematics",
  "subject": "Linear Algebra",
  "tags": ["math", "algebra", "vectors", "matrices"],
  "thumbnail": "linear-algebra-thumb.jpg",
  "isFeatured": true,
  "createdBy": "65a7f8b9c1234567890abcde",
  "createdAt": "2026-01-12T11:00:00.000Z",
  "updatedAt": "2026-01-12T11:00:00.000Z"
}
```

### Design Decisions

**Why URL field?**  
- Can store external links (YouTube, Medium, etc.)
- Can store internal file paths (/uploads/document.pdf)
- Flexible for any resource type

**Why isFeatured?**  
- Admins can highlight best resources
- Show featured resources on dashboard
- Quality control mechanism

---

## 5️⃣ Exams Collection

**Purpose**: Store exam schedules, routines, and details

### Schema Definition

```javascript
{
  subject: String,        // Exam subject
  examType: String,       // Type of exam
  date: Date,             // Exam date
  time: String,           // Exam time
  duration: Number,       // Duration in minutes
  venue: String,          // Exam location
  roomNumber: String,     // Specific room
  totalMarks: Number,     // Maximum marks
  instructions: String,   // Special instructions
  syllabus: String,       // Exam syllabus
  semester: String,       // Academic semester
  createdBy: ObjectId,    // Reference to User (admin)
  createdAt: Date,
  updatedAt: Date
}
```

### Detailed Field Explanation

| Field | Type | Required | Validation | Description |
|-------|------|----------|------------|-------------|
| `subject` | String | ✅ Yes | Max 100 chars | Exam subject name |
| `examType` | String | No | Enum: ['midterm', 'final', 'quiz', 'practical', 'viva', 'other'] | Exam category |
| `date` | Date | ✅ Yes | - | Exam date |
| `time` | String | ✅ Yes | - | Exam time (e.g., "10:00 AM") |
| `duration` | Number | ✅ Yes | - | Exam length in minutes |
| `venue` | String | ✅ Yes | Max 100 chars | Exam location |
| `roomNumber` | String | No | - | Specific room |
| `totalMarks` | Number | No | - | Maximum score |
| `instructions` | String | No | - | Special notes |
| `syllabus` | String | No | - | Topics covered |
| `semester` | String | No | - | Academic term |
| `createdBy` | ObjectId | ✅ Yes | Ref: 'User' | Schedule creator (usually admin) |

### Key Features

**Exam Type Classification**:
```javascript
examType: {
  type: String,
  enum: ['midterm', 'final', 'quiz', 'practical', 'viva', 'other']
}
```
- Different preparation strategies per type
- Easy filtering in calendar view

**Virtual Field - isUpcoming**:
```javascript
examSchema.virtual('isUpcoming').get(function() {
  return this.date >= new Date();
});
```
- Check if exam is in the future
- Filter upcoming vs past exams

**Indexes**:
```javascript
examSchema.index({ date: 1, time: 1 });  // Sort by chronological order
examSchema.index({ subject: 1 });        // Filter by subject
```

### Example Document

```json
{
  "_id": "65a7f8b9c1234567890abce2",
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
  "semester": "Spring 2026",
  "createdBy": "65a7f8b9c1234567890abcde",
  "createdAt": "2026-01-10T08:00:00.000Z",
  "updatedAt": "2026-01-10T08:00:00.000Z"
}
```

### Design Decisions

**Why store time as String?**  
- Flexible format ("2:00 PM", "14:00", "Morning Session")
- No timezone complexity
- Display as-is in UI

**Why duration in minutes?**  
- Standardized unit
- Easy calculations (120 min = 2 hours)
- Can convert to hours in frontend

---

## 🔗 Relationships Between Collections

### Relationship Diagram

```
┌─────────────┐
│    Users    │ 1
└──────┬──────┘
       │ has many
       ├──────────────────┬──────────────────┬─────────────────┐
       │                  │                  │                 │
       ▼ many             ▼ many             ▼ many            ▼ many
┌────────────┐     ┌──────────────┐   ┌────────────┐   ┌───────────┐
│   Notes    │     │ Assignments  │   │ Resources  │   │   Exams   │
└────────────┘     └──────────────┘   └────────────┘   └───────────┘
```

**All relationships are ONE-TO-MANY**:
- One User → Many Notes
- One User → Many Assignments
- One User → Many Resources (created)
- One User → Many Exams (created)

### How Relationships Work

**1. Storing Reference (Foreign Key)**:
```javascript
// In Note model
user: {
  type: mongoose.Schema.Types.ObjectId,
  ref: 'User'
}
```

**2. Querying Related Data**:
```javascript
// Get all notes by specific user
const notes = await Note.find({ user: userId });

// Get note with user details (populate)
const note = await Note.findById(noteId).populate('user', 'name email');
```

**3. Populate Example**:
```javascript
// Without populate
{
  "_id": "...",
  "title": "Calculus Notes",
  "user": "65a7f8b9c1234567890abcde"  // Just ID
}

// With populate
{
  "_id": "...",
  "title": "Calculus Notes",
  "user": {                             // Full user object
    "_id": "65a7f8b9c1234567890abcde",
    "name": "John Doe",
    "email": "john@university.edu"
  }
}
```

---

## ⚡ Performance Optimizations

### 1. **Indexes**

**What are indexes?**  
Indexes are like a book's index - they help find data quickly without scanning every document.

**Where we use them**:
```javascript
// User - Fast login queries
userSchema.index({ email: 1 });

// Note - Fast user-specific queries
noteSchema.index({ user: 1, createdAt: -1 });

// Assignment - Multiple query patterns
assignmentSchema.index({ user: 1, dueDate: 1 });
assignmentSchema.index({ user: 1, status: 1 });

// Text search indexes
noteSchema.index({ title: 'text', content: 'text' });
resourceSchema.index({ title: 'text', description: 'text' });
```

**Impact**:
- ❌ Without index: Query scans ALL documents (slow)
- ✅ With index: Query jumps directly to relevant documents (fast)

### 2. **Virtual Fields**

**What are virtuals?**  
Computed properties that don't take up database space.

```javascript
// Assignment virtual
assignmentSchema.virtual('isOverdue').get(function() {
  return this.status === 'pending' && this.dueDate < new Date();
});

// Usage
const assignment = await Assignment.findById(id);
console.log(assignment.isOverdue); // true/false (not stored in DB)
```

**Benefits**:
- ✅ No database storage needed
- ✅ Always up-to-date (computed on-the-fly)
- ✅ Cleaner code

### 3. **Timestamps**

**Automatic Fields**:
```javascript
{
  timestamps: true  // Adds createdAt and updatedAt automatically
}
```

**Benefits**:
- ✅ Audit trail (when created, when modified)
- ✅ Sort by newest/oldest
- ✅ Track data age

---

## 🎯 Schema Design Best Practices Applied

| Principle | How We Applied It |
|-----------|-------------------|
| **Validation** | Required fields, max lengths, enum constraints |
| **Consistency** | All schemas have timestamps, consistent naming |
| **Performance** | Strategic indexes on frequently queried fields |
| **Security** | password field has `select: false` |
| **Flexibility** | Arrays for tags, optional fields for extensibility |
| **Relationships** | References (ObjectId) instead of duplication |
| **Data Integrity** | Required fields prevent incomplete data |

---

## 📝 Summary

**5 Collections**:
1. **users** - Authentication & user profiles
2. **notes** - Study materials
3. **assignments** - Task tracking
4. **resources** - Learning materials
5. **exams** - Exam schedules

**Key Features**:
- ✅ Strong validation rules
- ✅ Relationships via ObjectId references
- ✅ Performance indexes
- ✅ Virtual computed fields
- ✅ Automatic timestamps
- ✅ Text search capabilities

This schema design is **production-ready** and follows **MongoDB best practices**!
