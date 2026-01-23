/**
 * CourseVault Backend Server




















































































































































































































































































































</html></body>    <script src="js/faculty-dashboard.js"></script>    <script src="js/auth.js"></script>    <!-- Scripts -->    <div id="toast" class="toast"></div>    <!-- Toast Notification -->    </main>        </div>            </form>                </div>                    </button>                        <i class="fas fa-save"></i> Save Profile                    <button type="submit" class="btn btn-primary" id="submitBtn">                    <button type="button" class="btn btn-secondary" onclick="cancelForm()">Cancel</button>                <div class="form-actions">                </div>                    </div>                        </div>                            <span class="char-count"><span id="bioCharCount">0</span>/1000</span>                                      placeholder="Write a brief biography about your academic background, research interests, and achievements..."></textarea>                            <textarea id="bio" name="bio" rows="5" maxlength="1000"                            <label for="bio">About You</label>                        <div class="form-group">                                                <h3><i class="fas fa-info-circle"></i> Biography</h3>                    <div class="form-section full-width">                    <!-- Bio -->                    </div>                        </div>                                      placeholder="Monday: 10:00 AM - 12:00 PM&#10;Wednesday: 2:00 PM - 4:00 PM"></textarea>                            <textarea id="officeHours" name="officeHours" rows="3"                            <label for="officeHours">Office Hours Schedule</label>                        <div class="form-group">                                                <h3><i class="fas fa-clock"></i> Office Hours</h3>                    <div class="form-section">                    <!-- Office Hours -->                    </div>                        </div>                            </div>                                </button>                                    <i class="fas fa-plus"></i>                                <button type="button" class="btn btn-icon" onclick="addCourseField()">                                <input type="text" class="course-input" placeholder="Course name (e.g., Data Structures)">                            <div class="course-input-row">                        <div class="dynamic-list" id="coursesContainer">                                                <h3><i class="fas fa-book-open"></i> Courses Taught</h3>                    <div class="form-section">                    <!-- Courses -->                    </div>                        </div>                                   placeholder="10">                            <input type="number" id="experience" name="experience" min="0" max="60"                            <label for="experience">Years of Experience</label>                        <div class="form-group">                        </div>                                   placeholder="Ph.D. in Computer Science, MIT">                            <input type="text" id="qualifications" name="qualifications"                             <label for="qualifications">Qualifications</label>                        <div class="form-group">                        </div>                                   placeholder="Machine Learning, Data Science">                            <input type="text" id="specialization" name="specialization"                             <label for="specialization">Specialization</label>                        <div class="form-group">                                                <h3><i class="fas fa-university"></i> Academic Information</h3>                    <div class="form-section">                    <!-- Academic Information -->                    </div>                        </div>                            </div>                                       placeholder="Room 301, Building A">                                <input type="text" id="officeLocation" name="officeLocation"                                 <label for="officeLocation">Office Location</label>                            <div class="form-group">                            </div>                                       placeholder="+1 (555) 123-4567">                                <input type="tel" id="phone" name="phone"                                 <label for="phone">Phone</label>                            <div class="form-group">                        <div class="form-row">                        </div>                            </div>                                       placeholder="john@gmail.com">                                <input type="email" id="personalEmail" name="personalEmail"                                 <label for="personalEmail">Personal Email</label>                            <div class="form-group">                            </div>                                       placeholder="john.doe@university.edu">                                <input type="email" id="universityEmail" name="universityEmail" required                                 <label for="universityEmail">University Email *</label>                            <div class="form-group">                        <div class="form-row">                                                <h3><i class="fas fa-address-card"></i> Contact Information</h3>                    <div class="form-section">                    <!-- Contact Information -->                    </div>                        </div>                            </div>                                       placeholder="Computer Science" maxlength="100">                                <input type="text" id="department" name="department" required                                 <label for="department">Department *</label>                            <div class="form-group">                            </div>                                </select>                                    <option value="Department Head">Department Head</option>                                    <option value="Adjunct Professor">Adjunct Professor</option>                                    <option value="Visiting Faculty">Visiting Faculty</option>                                    <option value="Professor">Professor</option>                                    <option value="Associate Professor">Associate Professor</option>                                    <option value="Assistant Professor">Assistant Professor</option>                                    <option value="Senior Lecturer">Senior Lecturer</option>                                    <option value="Lecturer">Lecturer</option>                                    <option value="">Select Designation</option>                                <select id="designation" name="designation" required>                                <label for="designation">Designation *</label>                            <div class="form-group">                        <div class="form-row">                        </div>                                   placeholder="Dr. John Doe" minlength="2" maxlength="100">                            <input type="text" id="fullName" name="fullName" required                             <label for="fullName">Full Name *</label>                        <div class="form-group">                                                <h3><i class="fas fa-user"></i> Basic Information</h3>                    <div class="form-section">                    <!-- Basic Information -->                <div class="form-grid">                </div>                    </button>                        <i class="fas fa-times"></i> Cancel                    <button type="button" class="btn btn-text" onclick="cancelForm()">                    <h2 id="formTitle">Create Faculty Profile</h2>                <div class="form-header">            <form id="facultyProfileForm" onsubmit="saveProfile(event)">        <div id="profileForm" class="profile-form-container" style="display: none;">        <!-- Profile Form (Create/Edit) -->        </div>            </div>                </div>                    <p id="displayBio" class="bio-text">No biography added.</p>                    <h3><i class="fas fa-info-circle"></i> Biography</h3>                <div class="detail-card full-width">                <!-- Bio -->                </div>                    </div>                        <span class="no-data">No office hours set</span>                    <div id="displayOfficeHours" class="office-hours-display">                    <h3><i class="fas fa-clock"></i> Office Hours</h3>                <div class="detail-card">                <!-- Office Hours -->                </div>                    </div>                        <span class="no-data">No courses added</span>                    <div id="displayCourses" class="courses-list">                    <h3><i class="fas fa-book-open"></i> Courses Taught</h3>                <div class="detail-card">                <!-- Courses Taught -->                </div>                    </div>                        <span id="displayExperience">-</span>                        <label>Experience</label>                    <div class="detail-item">                    </div>                        <span id="displayQualifications">-</span>                        <label>Qualifications</label>                    <div class="detail-item">                    </div>                        <span id="displaySpecialization">-</span>                        <label>Specialization</label>                    <div class="detail-item">                    <h3><i class="fas fa-university"></i> Academic Information</h3>                <div class="detail-card">                <!-- Academic Information -->                </div>                    </div>                        <span id="displayOffice">-</span>                        <label>Office Location</label>                    <div class="detail-item">                    </div>                        <span id="displayPhone">-</span>                        <label>Phone</label>                    <div class="detail-item">                    </div>                        <span id="displayPersonalEmail">-</span>                        <label>Personal Email</label>                    <div class="detail-item">                    </div>                        <span id="displayEmail">john.doe@university.edu</span>                        <label>University Email</label>                    <div class="detail-item">                    <h3><i class="fas fa-address-card"></i> Contact Information</h3>                <div class="detail-card">                <!-- Contact Information -->            <div class="profile-details-grid">            <!-- Profile Details Cards -->            </div>                </div>                    </button>                        <i class="fas fa-edit"></i> Edit Profile                    <button class="btn btn-secondary" onclick="showEditForm()">                <div class="profile-actions">                </div>                    </div>                        <span class="status-badge active">Active</span>                    <div class="profile-status" id="displayStatus">                    <p class="department" id="displayDepartment">Computer Science Department</p>                    <p class="designation" id="displayDesignation">Associate Professor</p>                    <h2 id="displayName">Dr. John Doe</h2>                <div class="profile-info-section">                </div>                    </div>                        <input type="file" id="imageUpload" accept="image/jpeg,image/png" style="display: none;" onchange="uploadImage(event)">                        </label>                            <span>Change Photo</span>                            <i class="fas fa-camera"></i>                        <label for="imageUpload" class="image-upload-overlay">                        <img id="profileImage" src="" alt="Profile" class="profile-image-large">                    <div class="profile-image-container">                <div class="profile-image-section">            <div class="profile-header-card">        <div id="profileDisplay" class="faculty-profile-display" style="display: none;">        <!-- Profile Display -->        </div>            </button>                <i class="fas fa-plus"></i> Create Profile            <button class="btn btn-primary" onclick="showProfileForm()">            <p>You haven't set up your faculty profile yet. Complete your profile to appear in the faculty directory.</p>            <h3>Create Your Faculty Profile</h3>            <i class="fas fa-user-plus"></i>        <div id="noProfileState" class="empty-state" style="display: none;">        <!-- No Profile State -->        </div>            <p>Loading your profile...</p>            <div class="spinner"></div>        <div id="loadingState" class="loading-container">        <!-- Loading State -->        <div id="profileStatusAlert" class="alert" style="display: none;"></div>        <!-- Profile Status Alert -->        </div>            <p>Manage your faculty profile and information</p>            <h1><i class="fas fa-user-tie"></i> Faculty Profile Dashboard</h1>        <div class="page-header">        <!-- Page Header -->    <main class="container">    <!-- Main Content -->    </nav>        </div>            </button>                <i class="fas fa-sign-out-alt"></i> Logout            <button class="btn btn-logout" onclick="logout()">            <span class="user-name" id="userName"></span>        <div class="nav-actions">        </ul>            <li><a href="faculty-dashboard.html" class="active"><i class="fas fa-user-tie"></i> My Profile</a></li>            <li><a href="faculty.html"><i class="fas fa-chalkboard-teacher"></i> Faculty</a></li>            <li><a href="resources.html"><i class="fas fa-book"></i> Resources</a></li>            <li><a href="exams.html"><i class="fas fa-file-alt"></i> Exams</a></li>            <li><a href="assignments.html"><i class="fas fa-tasks"></i> Assignments</a></li>            <li><a href="notes.html"><i class="fas fa-sticky-note"></i> Notes</a></li>            <li><a href="dashboard.html"><i class="fas fa-home"></i> Dashboard</a></li>        <ul class="nav-links">        </div>            <span>CourseVault</span>            <i class="fas fa-graduation-cap"></i>        <div class="nav-brand">    <nav class="navbar">    <!-- Navigation --><body></head>    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css">    <link rel="stylesheet" href="css/style.css">    <title>Faculty Dashboard - CourseVault</title>    <meta name="viewport" content="width=device-width, initial-scale=1.0">    <meta charset="UTF-8"><head> * Main entry point for the Express.js application
 */

// Load environment variables first (must be at the top)
require('dotenv').config();

// Import dependencies
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
const connectDB = require('./src/config/db');

// Import routes
const authRoutes = require('./src/routes/authRoutes');
const noteRoutes = require('./src/routes/noteRoutes');
const assignmentRoutes = require('./src/routes/assignmentRoutes');
const resourceRoutes = require('./src/routes/resourceRoutes');
const examRoutes = require('./src/routes/examRoutes');
const facultyProfileRoutes = require('./src/routes/facultyProfileRoutes');
const adminRoutes = require('./src/routes/adminRoutes');
const activityRoutes = require('./src/routes/activityRoutes');
const courseRoutes = require('./src/routes/courseRoutes');
const enrollmentRoutes = require('./src/routes/enrollmentRoutes');

// Initialize Express app
const app = express();

// Connect to Database
connectDB();

// ============================================
// MIDDLEWARE
// ============================================

// Enable CORS - allows frontend to communicate with backend
app.use(cors({
    origin: function(origin, callback) {
        // Allow requests with no origin (like mobile apps, Postman, or file://)
        if (!origin) return callback(null, true);
        
        const allowedOrigins = [
            process.env.CLIENT_URL || 'http://localhost:3000',
            'http://localhost:5500', // Live Server default port
            'http://127.0.0.1:5500',
            'http://localhost:3000',
            'null' // file:// protocol
        ];
        
        if (allowedOrigins.indexOf(origin) !== -1 || origin === 'null') {
            callback(null, true);
        } else {
            callback(null, true); // Allow all origins in development
        }
    },
    credentials: true
}));

// Parse JSON request bodies
app.use(express.json());

// Parse URL-encoded request bodies
app.use(express.urlencoded({ extended: true }));

// HTTP request logger (only in development)
if (process.env.NODE_ENV === 'development') {
    app.use(morgan('dev'));
}

// Serve uploaded files statically
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Serve client files statically
app.use(express.static(path.join(__dirname, '../client')));

// ============================================
// API ROUTES
// ============================================

// Root route
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../client/index.html'));
});

// Health check route
app.get('/api/health', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'CourseVault API is running!',
        timestamp: new Date().toISOString()
    });
});

// Mount route modules
app.use('/api/auth', authRoutes);
app.use('/api/notes', noteRoutes);
app.use('/api/assignments', assignmentRoutes);
app.use('/api/resources', resourceRoutes);
app.use('/api/exams', examRoutes);
app.use('/api/faculty', facultyProfileRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/admin/activity', activityRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/enrollments', enrollmentRoutes);

// ============================================
// ERROR HANDLING
// ============================================

// 404 Handler - Route not found
app.use((req, res, next) => {
    res.status(404).json({
        success: false,
        message: `Route ${req.originalUrl} not found`
    });
});

// Global Error Handler
app.use((err, req, res, next) => {
    console.error('Error:', err.stack);
    
    res.status(err.statusCode || 500).json({
        success: false,
        message: err.message || 'Internal Server Error',
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    });
});

// ============================================
// START SERVER
// ============================================

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`
    ╔═══════════════════════════════════════════╗
    ║                                           ║
    ║   🎓 CourseVault Server Started! 🎓      ║
    ║                                           ║
    ║   Mode: ${process.env.NODE_ENV || 'development'}                       ║
    ║   Port: ${PORT}                              ║
    ║   URL:  http://localhost:${PORT}             ║
    ║                                           ║
    ╚═══════════════════════════════════════════╝
    `);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err, promise) => {
    console.error('Unhandled Rejection:', err.message);
    // Close server & exit process
    // server.close(() => process.exit(1));
});

module.exports = app;
