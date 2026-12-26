/**
 * Express application. Used by the local server (server/server.js),
 * by Vercel (api/index.js) and by the tests.
 */
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
const connectDB = require('./src/config/db');
const { notFound, errorHandler } = require('./src/middleware/errorHandler');

const app = express();
app.disable('x-powered-by');

// Vercel sets X-Forwarded-For itself. Elsewhere the header can be forged, so it is ignored.
app.set('trust proxy', process.env.VERCEL ? 1 : false);

app.use((req, res, next) => {
    res.set('X-Content-Type-Options', 'nosniff');
    next();
});

// The website and API share one address, so cross-origin access is off unless CLIENT_URL is set.
app.use('/api', cors({ origin: process.env.CLIENT_URL || false }));

app.use(express.json({ limit: '1mb' }));

if (process.env.NODE_ENV === 'development') app.use(morgan('dev'));

// On Vercel the client folder is served by the CDN and never reaches this line.
app.use(express.static(path.join(__dirname, '..', 'client')));

app.use('/api', async (req, res, next) => {
    try {
        if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is not set');
        await connectDB();
        next();
    } catch (error) {
        console.error('Startup problem:', error.message);
        res.status(503).json({
            success: false,
            message: 'The server is not ready. Check the database connection and environment variables.'
        });
    }
});

app.get('/api/health', (req, res) => {
    res.json({ success: true, message: 'CourseVault API is running', timestamp: new Date().toISOString() });
});

app.use('/api/auth', require('./src/routes/authRoutes'));
app.use('/api/files', require('./src/routes/fileRoutes'));
app.use('/api/assistant', require('./src/routes/assistantRoutes'));
app.use('/api/notes', require('./src/routes/noteRoutes'));
app.use('/api/assignments', require('./src/routes/assignmentRoutes'));
app.use('/api/resources', require('./src/routes/resourceRoutes'));
app.use('/api/exams', require('./src/routes/examRoutes'));
app.use('/api/faculty', require('./src/routes/facultyProfileRoutes'));
app.use('/api/admin/activity', require('./src/routes/activityRoutes'));
app.use('/api/admin', require('./src/routes/adminRoutes'));
app.use('/api/courses', require('./src/routes/courseRoutes'));
app.use('/api/enrollments', require('./src/routes/enrollmentRoutes'));

app.use(notFound);
app.use(errorHandler);

module.exports = app;
