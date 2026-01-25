// API Configuration
const API_URL = 'http://localhost:5000/api';

// Get elements
const loginForm = document.getElementById('login-form');
const loginAlert = document.getElementById('login-alert');
// Registration removed: Only admin-created users can access the system

// Handle Login
loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    
    try {
        const response = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password })
        });
        
        const data = await response.json();
        
        if (data.success) {
            // Save token and user info
            localStorage.setItem('token', data.data.token);
            localStorage.setItem('user', JSON.stringify(data.data.user));
            localStorage.setItem('role', data.data.user.role);
            localStorage.setItem('userName', data.data.user.name);
            localStorage.setItem('userEmail', data.data.user.email);
            
            // Show success message
            showAlert(loginAlert, 'Login successful! Redirecting...', 'success');
            
            // Role-based redirect
            setTimeout(() => {
                const userRole = data.data.user.role;
                if (userRole === 'admin') {
                    window.location.href = 'admin-dashboard.html';
                } else if (userRole === 'faculty') {
                    window.location.href = 'faculty-dashboard.html';
                } else {
                    window.location.href = 'student-dashboard.html';
                }
            }, 1000);
        } else {
            showAlert(loginAlert, data.message || 'Login failed', 'error');
        }
    } catch (error) {
        console.error('Login error:', error);
        showAlert(loginAlert, 'Network error. Please try again.', 'error');
    }
});

// Show alert function
function showAlert(alertElement, message, type) {
    alertElement.textContent = message;
    alertElement.className = `alert ${type} show`;
}

// Registration removed: Only admin-created users can access the system

// Check if already logged in
if (localStorage.getItem('token')) {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const userRole = user.role;
    
    if (userRole === 'admin') {
        window.location.href = 'admin-dashboard.html';
    } else if (userRole === 'faculty') {
        window.location.href = 'faculty-dashboard.html';
    } else if (userRole === 'student') {
        window.location.href = 'student-dashboard.html';
    } else {
        // If role is undefined or invalid, redirect to student dashboard as default
        window.location.href = 'student-dashboard.html';
    }
}
