
// Get elements
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const showRegisterLink = document.getElementById('showRegister');
const showLoginLink = document.getElementById('showLogin');
const loginContainer = document.getElementById('loginForm');
const registerContainer = document.getElementById('registerForm');
const loginAlert = document.getElementById('login-alert');
const registerAlert = document.getElementById('register-alert');

// Toggle between login and register forms
showRegisterLink.addEventListener('click', (e) => {
    e.preventDefault();
    loginContainer.classList.add('hidden');
    registerContainer.classList.remove('hidden');
    clearAlerts();
});

showLoginLink.addEventListener('click', (e) => {
    e.preventDefault();
    registerContainer.classList.add('hidden');
    loginContainer.classList.remove('hidden');
    clearAlerts();
});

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
                if (data.data.user.mustChangePassword) {
                    window.location.href = 'change-password.html';
                    return;
                }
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

// Handle Register
registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const name = document.getElementById('register-name').value;
    const email = document.getElementById('register-email').value;
    const password = document.getElementById('register-password').value;
    
    try {
        const response = await fetch(`${API_URL}/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name, email, password })
        });
        
        const data = await response.json();
        
        if (data.success) {
            // Show success message
            showAlert(registerAlert, 'Registration successful! Please login.', 'success');
            
            // Switch to login form after 2 seconds
            setTimeout(() => {
                registerContainer.classList.add('hidden');
                loginContainer.classList.remove('hidden');
                registerForm.reset();
                clearAlerts();
            }, 2000);
        } else {
            // Handle validation errors
            if (data.errors && Array.isArray(data.errors)) {
                const errorMessages = data.errors.map(err => err.message).join(', ');
                showAlert(registerAlert, errorMessages, 'error');
            } else {
                showAlert(registerAlert, data.message || 'Registration failed', 'error');
            }
        }
    } catch (error) {
        console.error('Registration error:', error);
        showAlert(registerAlert, 'Network error. Please try again.', 'error');
    }
});

// Show alert function
function showAlert(alertElement, message, type) {
    alertElement.textContent = message;
    alertElement.className = `alert ${type} show`;
}

// Clear alerts
function clearAlerts() {
    loginAlert.className = 'alert';
    registerAlert.className = 'alert';
}

// Check if already logged in
if (localStorage.getItem('token')) {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const userRole = user.role;
    
    if (user.mustChangePassword) {
        window.location.href = 'change-password.html';
    } else if (userRole === 'admin') {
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
