// Load environment variables first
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
app.use(express.static(path.join(__dirname, "..", "client")));

// ============================================
// API ROUTES
// ============================================

// Root route
// app.get('/', (req, res) => {
//     res.sendFile(path.join(__dirname, '../client/index.html'));
// });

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
