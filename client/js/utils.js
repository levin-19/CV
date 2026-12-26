/**
 * Shared Utility Functions for CourseVault
 * Provides common authentication, UI, and helper functions
 */

// The API is always on the same address as the website, both locally and on Vercel
const API_BASE = window.location.origin;
const API_URL = API_BASE + '/api';

// ============================================
// AUTHENTICATION UTILITIES
// ============================================

/**
 * Check if user is authenticated
 * @returns {boolean} True if user has valid token
 */
function isAuthenticated() {
    return !!localStorage.getItem('token');
}

/**
 * Get current user from localStorage
 * @returns {Object} User object or empty object
 */
function getCurrentUser() {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : {};
}

/**
 * Get authentication token
 * @returns {string|null} Authentication token
 */
function getAuthToken() {
    return localStorage.getItem('token');
}

/**
 * Check if user is authenticated and has correct role
 * @param {string} requiredRole - Required role (admin, faculty, student)
 * @returns {boolean} True if authenticated and has role
 */
function checkAuth(requiredRole = null) {
    const token = localStorage.getItem('token');
    const userRole = localStorage.getItem('role');

    if (!token) {
        window.location.href = 'index.html';
        return false;
    }

    if (requiredRole && userRole !== requiredRole) {
        window.location.href = 'index.html';
        return false;
    }

    return true;
}

/**
 * Logout user and clear all stored data
 */
function logout() {
    if (!isAuthenticated()) return;
    // Clears the cookie that lets the browser open uploaded files
    fetch(`${API_URL}/auth/logout`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${getAuthToken()}` },
        keepalive: true
    }).catch(() => {});
    ['token', 'user', 'role', 'userName', 'userEmail'].forEach(key => localStorage.removeItem(key));
    window.location.href = 'index.html';
}

// ============================================
// UI UTILITIES
// ============================================

/**
 * Show toast notification
 * @param {string} message - Message to display
 * @param {string} type - Type of toast (success, error, warning, info)
 */
function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    if (!toast) {
        console.warn('Toast element not found');
        return;
    }
    toast.textContent = message;
    toast.className = `toast toast-${type} show`;
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// ============================================
// SECURITY UTILITIES
// ============================================

/**
 * Escape HTML to prevent XSS attacks
 * @param {string} text - Text to escape
 * @returns {string} Escaped text
 */
function escapeHtml(text) {
    if (text === null || text === undefined) return '';
    
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    
    return String(text).replace(/[&<>"']/g, m => map[m]);
}

/**
 * Make a value safe inside an inline handler, e.g. onclick="remove(${jsArg(name)})".
 * escapeHtml alone is not enough there: the browser decodes it before running the code.
 */
function jsArg(value) {
    return escapeHtml(JSON.stringify(String(value ?? '')));
}

/** Only allow web links, never javascript: or data: */
function safeUrl(url) {
    return /^https?:\/\//i.test(url || '') ? escapeHtml(url) : '#';
}

const AVATAR_PLACEHOLDER = 'data:image/svg+xml,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect width="24" height="24" fill="#dbe4ea"/>' +
    '<circle cx="12" cy="9" r="4" fill="#8ba0ad"/><path d="M4 22c0-5 3.5-8 8-8s8 3 8 8z" fill="#8ba0ad"/></svg>');

function photoUrl(path) {
    return path && path.startsWith('/api/files/') ? escapeHtml(path) : AVATAR_PLACEHOLDER;
}

function attachmentLinks(files) {
    return (files || []).map(file => `
        <a href="${escapeHtml(file.url)}" target="_blank" rel="noopener" class="attachment-link">${escapeHtml(file.filename)}</a>
    `).join(' | ');
}

// ============================================
// API UTILITIES
// ============================================

/**
 * Make API call with consistent error handling
 * @param {string} url - API endpoint URL
 * @param {Object} options - Fetch options
 * @returns {Promise} Response data
 */
async function apiCall(url, options = {}) {
    try {
        // Add auth token if not already present
        if (!options.headers) {
            options.headers = {};
        }
        
        if (!options.headers['Authorization'] && getAuthToken()) {
            options.headers['Authorization'] = `Bearer ${getAuthToken()}`;
        }

        const response = await fetch(url, options);
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || `HTTP ${response.status}`);
        }

        if (!data.success) {
            throw new Error(data.message || 'Request failed');
        }

        return data.data;
    } catch (error) {
        console.error('API call failed:', error);
        throw error;
    }
}

// ============================================
// FORMATTING UTILITIES
// ============================================

/**
 * Capitalize first letter of string
 * @param {string} str - String to capitalize
 * @returns {string} Capitalized string
 */
function capitalize(str) {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Format date string to readable format
 * @param {string} dateString - Date string to format
 * @returns {string} Formatted date
 */
function formatDate(dateString) {
    if (!dateString) return 'N/A';
    
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return 'Invalid Date';
    
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

/**
 * Format date and time string
 * @param {string} dateString - Date string to format
 * @returns {string} Formatted date and time
 */
function formatDateTime(dateString) {
    if (!dateString) return 'N/A';
    
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return 'Invalid Date';
    
    return date.toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// ============================================
// VALIDATION UTILITIES
// ============================================

/**
 * Validate email format
 * @param {string} email - Email to validate
 * @returns {boolean} True if valid email
 */
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

/**
 * Validate password strength
 * @param {string} password - Password to validate
 * @returns {Object} Validation result with isValid and message
 */
function validatePassword(password) {
    if (!password || password.length < 8) {
        return {
            isValid: false,
            message: 'Password must be at least 8 characters long'
        };
    }
    
    return {
        isValid: true,
        message: 'Password is valid'
    };
}

// ============================================
// SHARED NAVIGATION
// ============================================

const NAV_LINKS = {
    student: [
        ['student-dashboard.html', 'Dashboard', 'house'],
        ['student-courses.html', 'Courses', 'book-open'],
        ['assignments.html', 'Assignments', 'list-check'],
        ['exams.html', 'Exams', 'calendar-day'],
        ['notes.html', 'Notes', 'note-sticky'],
        ['resources.html', 'Resources', 'link'],
        ['assistant.html', 'AI Assistant', 'comments'],
        ['faculty.html', 'Faculty', 'chalkboard-user']
    ],
    faculty: [
        ['faculty-dashboard.html', 'Dashboard', 'house'],
        ['assignments.html', 'Assignments', 'list-check'],
        ['exams.html', 'Exams', 'calendar-day'],
        ['notes.html', 'Notes', 'note-sticky'],
        ['resources.html', 'Resources', 'link'],
        ['faculty.html', 'Faculty', 'chalkboard-user']
    ],
    admin: [
        ['admin-dashboard.html', 'Dashboard', 'house'],
        ['admin-users.html', 'Users', 'users'],
        ['admin-faculty.html', 'Faculty', 'chalkboard-user'],
        ['admin-courses.html', 'Courses', 'book-open'],
        ['admin-enrollments.html', 'Enrollments', 'user-check'],
        ['admin-activity.html', 'Activity', 'clock-rotate-left']
    ]
};

/** Runs before the page's own script, which fills in the name and connects the logout button. */
(function buildNavigation() {
    const nav = document.querySelector('.navbar');
    if (!nav) return;
    const links = NAV_LINKS[getCurrentUser().role] || [];
    const page = window.location.pathname.split('/').pop().replace(/(\.html)?$/, '.html');
    const isAdminPage = page.startsWith('admin-');
    nav.innerHTML = `
        <a class="brand" href="${links[0]?.[0] || 'index.html'}">CourseVault</a>
        <button type="button" class="menu-button" aria-expanded="false" aria-controls="nav-menu">Menu</button>
        <ul class="nav-menu" id="nav-menu">${links.map(([href, label, icon]) => `
            <li><a href="${href}"${href === page ? ' class="active" aria-current="page"' : ''}><i class="fas fa-${icon}" aria-hidden="true"></i>${label}</a></li>`).join('')}
        </ul>
        <div class="nav-user">
            <span id="${isAdminPage ? 'userName' : 'user-name'}"></span>
            <div>
                <a href="change-password.html">Password</a>
                <button type="button" id="logout-btn">Log out</button>
            </div>
        </div>`;
    nav.querySelector('.nav-user span').textContent = getCurrentUser().name || '';
    if (isAdminPage) document.getElementById('logout-btn').addEventListener('click', logout);

    const button = nav.querySelector('.menu-button');
    button.addEventListener('click', () => button.setAttribute('aria-expanded', String(nav.classList.toggle('open'))));
})();

// Escape or a click outside closes the open dialog, through its own close button so forms reset
document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    document.querySelector('.modal:not(.hidden) :is(.close, .close-btn, .modal-close)')?.click();
});

// ============================================
// DATES IN THE MARGIN
// ============================================

/** Deadlines and exam days are stored as midnight UTC, so read them back in UTC. */
function dayParts(dateString) {
    const date = new Date(dateString);
    const part = (options) => new Intl.DateTimeFormat('en-GB', { ...options, timeZone: 'UTC' }).format(date);
    const now = new Date();
    const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    const days = Math.round((Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) - today) / 864e5);
    return { day: part({ day: 'numeric' }), month: part({ month: 'short' }), full: part({ dateStyle: 'full' }), days };
}

function marginDate(dateString) {
    const { day, month, full } = dayParts(dateString);
    return `<time class="ruled-date" datetime="${escapeHtml(String(dateString).slice(0, 10))}" title="${full}"><b>${day}</b>${month}</time>`;
}

function daysAway(days) {
    if (days === 0) return 'today';
    if (days === 1) return 'tomorrow';
    if (days > 1) return `in ${days} days`;
    return days === -1 ? 'yesterday' : `${-days} days ago`;
}

/** Fill a <select> with the courses this faculty member teaches */
async function loadTaughtCourses(select) {
    const courses = await apiCall(`${API_URL}/courses/faculty/${getCurrentUser().id}`);
    select.innerHTML = '<option value="">No course</option>' + courses.map(course =>
        `<option value="${escapeHtml(course._id)}">${escapeHtml(course.courseCode)} - ${escapeHtml(course.courseName)}</option>`
    ).join('');
}
