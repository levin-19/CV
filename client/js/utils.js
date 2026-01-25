/**
 * Shared Utility Functions for CourseVault
 * Provides common authentication, UI, and helper functions
 */

// API Configuration
// Note: In production, use environment variables or dynamic port detection
const API_PORT = window.location.port || '5000';
const API_BASE = window.location.protocol + '//' + window.location.hostname + (API_PORT ? ':' + API_PORT : ':5000');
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
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('role');
    localStorage.removeItem('userName');
    localStorage.removeItem('userEmail');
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
