# Course Enrollment System - Implementation Guide

## Overview
The CourseVault system now includes a comprehensive course enrollment system with student-initiated enrollment and admin approval workflow.

## System Architecture

### Backend Components

#### 1. Models

**Course Model** (`server/src/models/Course.js`)
- Stores course information (code, name, description, department, credits)
- Faculty assignment
- Enrollment status (open/closed/restricted)
- Semester, year, and prerequisites
- Max students limit (optional)

**Enrollment Model** (`server/src/models/Enrollment.js`)
- Links students to courses
- Status: pending, approved, rejected
- Approval workflow with admin tracking
- Rejection reason (optional)
- Grade and attendance fields for future use

#### 2. Controllers

**Course Controller** (`server/src/controllers/courseController.js`)
- `createCourse`: Admin creates new courses
- `getAllCourses`: Lists courses (with enrollment status for students)
- `getCourse`: Get single course details
- `updateCourse`: Admin updates course info
- `deleteCourse`: Admin deletes courses (checks for active enrollments)
- `getCoursesByFaculty`: Faculty views their assigned courses

**Enrollment Controller** (`server/src/controllers/enrollmentController.js`)
- `enrollInCourse`: Students submit enrollment requests
- `getMyEnrollments`: Students view their enrollment status
- `getAllEnrollments`: Admin views all enrollments
- `getCourseEnrollments`: View enrollments for specific course
- `approveEnrollment`: Admin approves student enrollment
- `rejectEnrollment`: Admin rejects with reason
- `removeEnrollment`: Admin removes student from course
- `getPendingTasks`: Get student's pending assignments/exams

#### 3. Routes

**Course Routes** (`server/src/routes/courseRoutes.js`)
```
POST   /api/courses              - Create course (Admin)
GET    /api/courses              - List all courses (All)
GET    /api/courses/:id          - Get course details (All)
PUT    /api/courses/:id          - Update course (Admin)
DELETE /api/courses/:id          - Delete course (Admin)
GET    /api/courses/faculty/:id  - Get faculty courses (Admin/Faculty)
```

**Enrollment Routes** (`server/src/routes/enrollmentRoutes.js`)
```
POST   /api/enrollments                    - Enroll in course (Student)
GET    /api/enrollments/my-enrollments     - My enrollments (Student)
GET    /api/enrollments/pending-tasks      - Pending tasks (Student)
GET    /api/enrollments                    - All enrollments (Admin)
GET    /api/enrollments/course/:courseId   - Course enrollments (Admin/Faculty)
PUT    /api/enrollments/:id/approve        - Approve enrollment (Admin)
PUT    /api/enrollments/:id/reject         - Reject enrollment (Admin)
DELETE /api/enrollments/:id                - Remove enrollment (Admin)
```

#### 4. Middleware

**Enrollment Middleware** (`server/src/middleware/enrollmentMiddleware.js`)
- `checkEnrollment`: Verifies student enrollment before content access
- `filterByEnrollment`: Filters content list by enrolled courses

### Frontend Components

#### 1. Admin Pages

**admin-courses.html** - Course Management
- Create/edit/delete courses
- Assign faculty to courses
- Set enrollment status (open/closed/restricted)
- View enrolled student count
- Navigate to enrollments

**admin-enrollments.html** - Enrollment Management
- View all enrollment requests
- Filter by status (pending/approved/rejected)
- Filter by course
- Approve/reject enrollments
- Remove students from courses
- View rejection reasons

**JavaScript Files:**
- `admin-courses.js`: Course CRUD operations
- `admin-enrollments.js`: Enrollment approval workflow

#### 2. Student Pages

**student-courses.html** - Course Enrollment
- Browse available courses
- Search and filter courses
- Enroll in open courses
- View enrollment status (pending/approved/rejected)
- See rejection reasons
- My Enrollments tab

**JavaScript Files:**
- `student-courses.js`: Course browsing and enrollment

### Updated Models

All content models (Note, Assignment, Exam, Resource) now include optional `course` field for linking content to specific courses.

## Enrollment Flow

### 1. Course Creation (Admin)
1. Admin logs in
2. Navigates to Courses page
3. Clicks "Create Course"
4. Fills in course details:
   - Course code (e.g., CS101)
   - Course name
   - Description
   - Department
   - Assign faculty
   - Semester and year
   - Credits
   - Enrollment status
   - Max students (optional)
   - Prerequisites (optional)
5. Saves course

### 2. Student Enrollment
1. Student logs in
2. Navigates to Courses page
3. Browses "Available Courses" tab
4. Views course details
5. Clicks "Enroll Now"
6. Enrollment request submitted (status: pending)

### 3. Admin Approval
1. Admin navigates to Enrollments page
2. Views pending enrollments
3. Reviews student and course information
4. Either:
   - **Approve**: Student gains access to course content
   - **Reject**: Provides reason, student notified

### 4. Content Access Control
- Students can only access content from approved enrollments
- Faculty can view enrolled students in their courses
- Notes, assignments, exams, resources filtered by enrollment

## Access Control Rules

### Admin
✅ Create/edit/delete courses
✅ Assign faculty to courses
✅ Approve/reject enrollments
✅ Remove students from courses
✅ View all enrollments
❌ Cannot access course content (academic materials)

### Faculty
✅ View assigned courses
✅ View enrolled students (approved only)
✅ Create content for assigned courses
❌ Cannot approve enrollments
❌ Cannot see pending/rejected students

### Student
✅ Browse open courses
✅ Enroll in courses
✅ View enrollment status
✅ Access content from approved enrollments only
❌ Cannot create content
❌ Cannot edit course details
❌ Cannot access unenrolled course content

## API Response Examples

### Enroll in Course (Student)
**Request:**
```json
POST /api/enrollments
{
  "courseId": "65a1b2c3d4e5f6g7h8i9j0k1"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Enrollment request submitted successfully. Awaiting admin approval.",
  "data": {
    "_id": "65a1b2c3d4e5f6g7h8i9j0k2",
    "student": { "name": "John Doe", "email": "john@university.edu" },
    "course": { "courseCode": "CS101", "courseName": "Intro to Programming" },
    "status": "pending",
    "enrollmentDate": "2024-01-23T10:30:00.000Z"
  }
}
```

### Approve Enrollment (Admin)
**Request:**
```json
PUT /api/enrollments/65a1b2c3d4e5f6g7h8i9j0k2/approve
```

**Response:**
```json
{
  "success": true,
  "message": "Enrollment approved successfully",
  "data": {
    "_id": "65a1b2c3d4e5f6g7h8i9j0k2",
    "status": "approved",
    "approvedBy": { "name": "Admin User" },
    "approvalDate": "2024-01-23T11:00:00.000Z"
  }
}
```

## Security Features

1. **Authentication Required**: All endpoints require valid JWT token
2. **Role-Based Access**: Middleware enforces role permissions
3. **Enrollment Verification**: Middleware checks enrollment before content access
4. **Duplicate Prevention**: Unique index on student+course combination
5. **Approval Tracking**: Records who approved/rejected and when
6. **Soft Deletion**: Prevents course deletion with active enrollments

## Navigation Updates

All admin pages now include:
- Courses link in navigation
- Enrollments link in navigation

Students have new:
- Courses page for enrollment

## Database Indexes

### Course Model
- courseCode (unique)
- faculty
- department
- enrollmentStatus
- isActive

### Enrollment Model
- (student, course) - compound unique index
- (student, status)
- (course, status)
- enrollmentDate

## Testing Credentials

**Admin:**
- Email: admin@coursevault.com
- Password: Admin@123

**Faculty:**
- Email: faculty.sample@university.edu
- Password: Faculty@123

**Student:**
- Email: student.sample@university.edu
- Password: Student@123

## Future Enhancements

1. **Submission Tracking**: Create Submission model for assignments
2. **Grade Management**: Extend enrollment with grading features
3. **Attendance Tracking**: Implement attendance records
4. **Course Prerequisites**: Automatic prerequisite validation
5. **Waitlist System**: Queue students when course is full
6. **Email Notifications**: Notify students of enrollment status
7. **Course Reviews**: Allow students to rate courses
8. **Academic Calendar**: Semester/term management

## Important Notes

⚠️ **Backward Compatibility**: The `course` field in content models (Note, Assignment, Exam, Resource) is optional (default: null) to maintain compatibility with existing data.

⚠️ **Enrollment Enforcement**: Frontend checks alone are NOT sufficient. Backend middleware enforces enrollment requirements at the API level.

⚠️ **Deletion Protection**: Courses with approved enrollments cannot be deleted. Use "deactivate" instead.

## Troubleshooting

**Issue**: Student can't see enrolled course content
- Check enrollment status is "approved"
- Verify content has correct course ID
- Check JWT token is valid

**Issue**: Course enrollment fails
- Verify course is active and open
- Check if student is already enrolled
- Verify max students limit not reached

**Issue**: Faculty can't see students
- Check students have "approved" status
- Verify faculty is assigned to the course
- Refresh the enrollment list

## Support

For issues or questions about the enrollment system, check:
1. Browser console for JavaScript errors
2. Server logs for API errors
3. Database enrollment status
4. User role and permissions
