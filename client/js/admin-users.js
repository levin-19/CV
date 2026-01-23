// Admin Users Management JavaScript
const API_URL = 'http://localhost:5000/api';

// State
let users = [];
let deleteUserId = null;
let lastCreatedCredentials = null;
let resetUserId = null;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    if (!checkAuth()) return;
    loadUsers();
    setupSearchListener();
});

// Load all users
async function loadUsers() {
    try {
        const token = localStorage.getItem('token');
        const roleFilter = document.getElementById('roleFilter').value;
        const statusFilter = document.getElementById('statusFilter').value;

        let url = `${API_URL}/admin/users?`;
        if (roleFilter) url += `role=${roleFilter}&`;
        if (statusFilter) url += `isActive=${statusFilter === 'active'}&`;

        const response = await fetch(url, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (data.success) {
            users = data.data;
            renderUsers(users);
        } else {
            showToast(data.message || 'Failed to load users', 'error');
        }
    } catch (error) {
        console.error('Error loading users:', error);
        showToast('Failed to load users', 'error');
    }
}

// Render users table
function renderUsers(usersToRender) {
    const tbody = document.getElementById('usersTableBody');

    if (usersToRender.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7" class="empty-row">
                    <i class="fas fa-users" style="font-size: 3rem; color: #d1d5db; margin-bottom: 1rem;"></i>
                    <p>No users found</p>
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = usersToRender.map(user => `
        <tr>
            <td>
                <div class="user-info">
                    <div class="user-avatar">${user.name.charAt(0).toUpperCase()}</div>
                    <span>${user.name}</span>
                </div>
            </td>
            <td>${user.email}</td>
            <td><span class="badge badge-${user.role}">${capitalize(user.role)}</span></td>
            <td>
                <label class="toggle-switch">
                    <input type="checkbox" ${user.isActive ? 'checked' : ''} 
                           onchange="toggleUserStatus('${user._id}', this.checked)"
                           ${user.role === 'admin' ? 'disabled' : ''}>
                    <span class="toggle-slider"></span>
                </label>
            </td>
            <td>${user.createdBy?.name || 'System'}</td>
            <td>${formatDate(user.createdAt)}</td>
            <td>
                <div class="action-buttons">
                    ${user.role !== 'admin' ? `
                        <select class="role-select" onchange="changeUserRole('${user._id}', this.value)" data-current="${user.role}">
                            <option value="student" ${user.role === 'student' ? 'selected' : ''}>Student</option>
                            <option value="faculty" ${user.role === 'faculty' ? 'selected' : ''}>Faculty</option>
                        </select>
                        <button class="btn-icon" onclick="openResetPasswordModal('${user._id}', '${user.name}', '${user.email}')" title="Reset Password">
                            <i class="fas fa-key"></i>
                        </button>
                        <button class="btn-icon" onclick="openEditModal('${user._id}')" title="Edit">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn-icon btn-danger" onclick="openDeleteModal('${user._id}', '${user.name}')" title="Delete">
                            <i class="fas fa-trash"></i>
                        </button>
                    ` : `
                        <span class="badge badge-admin">Protected</span>
                    `}
                </div>
            </td>
        </tr>
    `).join('');
}

// Search functionality
function setupSearchListener() {
    const searchInput = document.getElementById('searchInput');
    let searchTimeout;

    searchInput.addEventListener('input', (e) => {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
            const searchTerm = e.target.value.toLowerCase();
            const filtered = users.filter(user =>
                user.name.toLowerCase().includes(searchTerm) ||
                user.email.toLowerCase().includes(searchTerm)
            );
            renderUsers(filtered);
        }, 300);
    });
}

// Create User Modal
function openCreateModal() {
    document.getElementById('createModal').classList.remove('hidden');
    document.getElementById('createForm').reset();
    generatePassword(); // Auto-generate password
}

function closeCreateModal() {
    document.getElementById('createModal').classList.add('hidden');
}

// Generate random password
function generatePassword() {
    const length = 12;
    const charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*';
    let password = '';
    
    // Ensure at least one of each type
    password += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[Math.floor(Math.random() * 26)]; // uppercase
    password += 'abcdefghijklmnopqrstuvwxyz'[Math.floor(Math.random() * 26)]; // lowercase
    password += '0123456789'[Math.floor(Math.random() * 10)]; // number
    password += '!@#$%^&*'[Math.floor(Math.random() * 8)]; // special
    
    // Fill remaining characters
    for (let i = password.length; i < length; i++) {
        password += charset[Math.floor(Math.random() * charset.length)];
    }
    
    // Shuffle password
    password = password.split('').sort(() => Math.random() - 0.5).join('');
    
    document.getElementById('password').value = password;
}

// Create user
async function createUser(event) {
    event.preventDefault();
    
    const btn = document.getElementById('createBtn');
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Creating...';

    try {
        const token = localStorage.getItem('token');
        const userData = {
            name: document.getElementById('name').value.trim(),
            email: document.getElementById('email').value.trim().toLowerCase(),
            password: document.getElementById('password').value,
            role: document.getElementById('role').value
        };

        // Validate email format
        if (!isValidEmail(userData.email)) {
            showToast('Please enter a valid email address', 'error');
            btn.disabled = false;
            btn.innerHTML = '<i class="fas fa-user-plus"></i> Create User';
            return;
        }

        // Validate password strength
        if (!isStrongPassword(userData.password)) {
            showToast('Password must be at least 8 characters with uppercase, lowercase, number, and special character', 'error');
            btn.disabled = false;
            btn.innerHTML = '<i class="fas fa-user-plus"></i> Create User';
            return;
        }

        // Store credentials for display
        lastCreatedCredentials = {
            name: userData.name,
            email: userData.email,
            password: userData.password,
            role: userData.role
        };

        const response = await fetch(`${API_URL}/admin/users`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(userData)
        });

        const data = await response.json();

        if (data.success) {
            showToast(`User ${userData.name} created successfully`, 'success');
            closeCreateModal();
            loadUsers();
            // Show credentials modal
            showCredentialsModal();
        } else {
            showToast(data.message || 'Failed to create user', 'error');
        }
    } catch (error) {
        console.error('Error creating user:', error);
        showToast('Failed to create user', 'error');
    } finally {
        btn.disabled = false;
        btn.innerHTML = '<i class="fas fa-user-plus"></i> Create User';
    }
}

// Edit User Modal
function openEditModal(userId) {
    const user = users.find(u => u._id === userId);
    if (!user) return;

    document.getElementById('editUserId').value = user._id;
    document.getElementById('editName').value = user.name;
    document.getElementById('editEmail').value = user.email;
    document.getElementById('editPassword').value = '';
    document.getElementById('editModal').classList.remove('hidden');
}

function closeEditModal() {
    document.getElementById('editModal').classList.add('hidden');
}

// Update user
async function updateUser(event) {
    event.preventDefault();
    
    const btn = document.getElementById('editBtn');
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Updating...';

    try {
        const token = localStorage.getItem('token');
        const userId = document.getElementById('editUserId').value;
        const password = document.getElementById('editPassword').value;
        
        const userData = {
            name: document.getElementById('editName').value.trim(),
            email: document.getElementById('editEmail').value.trim().toLowerCase()
        };

        // Add password if provided
        if (password) {
            if (!isStrongPassword(password)) {
                showToast('Password must be at least 8 characters with uppercase, lowercase, number, and special character', 'error');
                return;
            }
            userData.password = password;
        }

        const response = await fetch(`${API_URL}/admin/users/${userId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(userData)
        });

        const data = await response.json();

        if (data.success) {
            showToast('User updated successfully', 'success');
            closeEditModal();
            loadUsers();
        } else {
            showToast(data.message || 'Failed to update user', 'error');
        }
    } catch (error) {
        console.error('Error updating user:', error);
        showToast('Failed to update user', 'error');
    } finally {
        btn.disabled = false;
        btn.innerHTML = '<i class="fas fa-save"></i> Update User';
    }
}

// Change user role
async function changeUserRole(userId, newRole) {
    const select = event.target;
    const oldRole = select.getAttribute('data-current');

    if (newRole === oldRole) return;

    try {
        const token = localStorage.getItem('token');

        const response = await fetch(`${API_URL}/admin/users/${userId}/role`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ role: newRole })
        });

        const data = await response.json();

        if (data.success) {
            showToast(`Role changed to ${newRole}`, 'success');
            select.setAttribute('data-current', newRole);
            loadUsers();
        } else {
            showToast(data.message || 'Failed to change role', 'error');
            select.value = oldRole; // Revert
        }
    } catch (error) {
        console.error('Error changing role:', error);
        showToast('Failed to change role', 'error');
        select.value = oldRole; // Revert
    }
}

// Toggle user status
async function toggleUserStatus(userId, isActive) {
    try {
        const token = localStorage.getItem('token');

        const response = await fetch(`${API_URL}/admin/users/${userId}/status`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ isActive })
        });

        const data = await response.json();

        if (data.success) {
            showToast(`User ${isActive ? 'activated' : 'deactivated'}`, 'success');
            loadUsers();
        } else {
            showToast(data.message || 'Failed to update status', 'error');
            loadUsers(); // Reload to revert UI
        }
    } catch (error) {
        console.error('Error toggling status:', error);
        showToast('Failed to update status', 'error');
        loadUsers(); // Reload to revert UI
    }
}

// Delete User Modal
function openDeleteModal(userId, userName) {
    deleteUserId = userId;
    document.getElementById('deleteUserName').textContent = userName;
    document.getElementById('deleteModal').classList.remove('hidden');
}

function closeDeleteModal() {
    deleteUserId = null;
    document.getElementById('deleteModal').classList.add('hidden');
}

async function confirmDelete() {
    if (!deleteUserId) return;

    try {
        const token = localStorage.getItem('token');

        const response = await fetch(`${API_URL}/admin/users/${deleteUserId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (data.success) {
            showToast('User deleted successfully', 'success');
            closeDeleteModal();
            loadUsers();
        } else {
            showToast(data.message || 'Failed to delete user', 'error');
        }
    } catch (error) {
        console.error('Error deleting user:', error);
        showToast('Failed to delete user', 'error');
    }
}

// Validation functions
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function isStrongPassword(password) {
    // At least 8 characters, one uppercase, one lowercase, one number, one special character
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]{8,}$/;
    return passwordRegex.test(password);
}

// Utility functions
function capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

// Toast notification
function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast toast-${type} show`;

    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Auth check
function checkAuth() {
    const token = localStorage.getItem('token');
    const userRole = localStorage.getItem('role');

    if (!token || userRole !== 'admin') {
        window.location.href = 'index.html';
        return false;
    }
    return true;
}

function logout() {
    localStorage.clear();
    window.location.href = 'index.html';
}

// Credentials Modal Functions
function showCredentialsModal() {
    if (!lastCreatedCredentials) return;

    document.getElementById('credName').textContent = lastCreatedCredentials.name;
    document.getElementById('credEmail').textContent = lastCreatedCredentials.email;
    document.getElementById('credPassword').textContent = lastCreatedCredentials.password;
    document.getElementById('credRole').textContent = capitalize(lastCreatedCredentials.role);
    
    document.getElementById('credentialsModal').classList.remove('hidden');
}

function closeCredentialsModal() {
    document.getElementById('credentialsModal').classList.add('hidden');
    lastCreatedCredentials = null;
}

function copyToClipboard(elementId) {
    const element = document.getElementById(elementId);
    const text = element.textContent;
    
    navigator.clipboard.writeText(text).then(() => {
        showToast('Copied to clipboard!', 'success');
    }).catch(err => {
        console.error('Failed to copy:', err);
        showToast('Failed to copy', 'error');
    });
}

function copyAllCredentials() {
    if (!lastCreatedCredentials) return;

    const credentialsText = `
CourseVault User Credentials
============================

Name: ${lastCreatedCredentials.name}
Email (Username): ${lastCreatedCredentials.email}
Temporary Password: ${lastCreatedCredentials.password}
Role: ${capitalize(lastCreatedCredentials.role)}

IMPORTANT: You must change your password on first login.

Login URL: ${window.location.origin}/index.html
    `.trim();

    navigator.clipboard.writeText(credentialsText).then(() => {
        showToast('All credentials copied to clipboard!', 'success');
    }).catch(err => {
        console.error('Failed to copy:', err);
        showToast('Failed to copy', 'error');
    });
}

// Reset Password Functions
function openResetPasswordModal(userId, userName, userEmail) {
    resetUserId = userId;
    document.getElementById('resetUserId').value = userId;
    document.getElementById('resetUserInfo').textContent = `${userName} (${userEmail})`;
    document.getElementById('newPassword').value = '';
    document.getElementById('resetPasswordModal').classList.remove('hidden');
}

function closeResetPasswordModal() {
    resetUserId = null;
    document.getElementById('resetPasswordModal').classList.add('hidden');
}

function generateResetPassword() {
    const length = 12;
    const charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*';
    let password = '';
    
    // Ensure at least one of each type
    password += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[Math.floor(Math.random() * 26)];
    password += 'abcdefghijklmnopqrstuvwxyz'[Math.floor(Math.random() * 26)];
    password += '0123456789'[Math.floor(Math.random() * 10)];
    password += '!@#$%^&*'[Math.floor(Math.random() * 8)];
    
    // Fill remaining characters
    for (let i = password.length; i < length; i++) {
        password += charset[Math.floor(Math.random() * charset.length)];
    }
    
    // Shuffle password
    password = password.split('').sort(() => Math.random() - 0.5).join('');
    
    document.getElementById('newPassword').value = password;
}

async function resetUserPassword(event) {
    event.preventDefault();
    
    const btn = document.getElementById('resetPasswordBtn');
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Resetting...';

    try {
        const token = localStorage.getItem('token');
        const userId = document.getElementById('resetUserId').value;
        const newPassword = document.getElementById('newPassword').value;

        // Validate password strength
        if (!isStrongPassword(newPassword)) {
            showToast('Password must be at least 8 characters with uppercase, lowercase, number, and special character', 'error');
            btn.disabled = false;
            btn.innerHTML = '<i class="fas fa-key"></i> Reset Password';
            return;
        }

        const response = await fetch(`${API_URL}/admin/users/${userId}/reset-password`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ newPassword })
        });

        const data = await response.json();

        if (data.success) {
            // Show credentials in a modal
            const user = users.find(u => u._id === userId);
            lastCreatedCredentials = {
                name: user.name,
                email: user.email,
                password: newPassword,
                role: user.role
            };
            
            showToast('Password reset successfully!', 'success');
            closeResetPasswordModal();
            showCredentialsModal();
            loadUsers();
        } else {
            showToast(data.message || 'Failed to reset password', 'error');
        }
    } catch (error) {
        console.error('Error resetting password:', error);
        showToast('Failed to reset password', 'error');
    } finally {
        btn.disabled = false;
        btn.innerHTML = '<i class="fas fa-key"></i> Reset Password';
    }
}
