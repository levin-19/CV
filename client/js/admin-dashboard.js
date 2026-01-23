/**
 * Admin Dashboard JavaScript
 * Super Admin control panel functionality
 */

const API_URL = 'http://localhost:5000/api';

// ============================================
// INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', async () => {
    // Check if user is admin
    if (!isAuthenticated()) {
        window.location.href = 'index.html';
        return;
    }

    const user = getCurrentUser();
    if (user.role !== 'admin') {
        showToast('Access denied. Admin only.', 'error');
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 2000);
        return;
    }

    document.getElementById('userName').textContent = user.name || 'Admin';

    // Load data
    await loadSystemStats();
    await loadAdminProfile();
});

// ============================================
// SYSTEM STATISTICS
// ============================================

async function loadSystemStats() {
    try {
        const response = await fetch(`${API_URL}/admin/stats`, {
            headers: {
                'Authorization': `Bearer ${getAuthToken()}`
            }
        });

        const data = await response.json();

        if (response.ok && data.success) {
            const stats = data.data;
            document.getElementById('totalUsers').textContent = stats.totalUsers;
            document.getElementById('totalStudents').textContent = stats.students;
            document.getElementById('totalFaculty').textContent = stats.faculty;
            document.getElementById('activeUsers').textContent = stats.activeUsers;
        }
    } catch (error) {
        console.error('Error loading stats:', error);
    }
}

// ============================================
// ADMIN PROFILE
// ============================================

async function loadAdminProfile() {
    const profileContent = document.getElementById('profileContent');
    
    try {
        const response = await fetch(`${API_URL}/admin/profile/me`, {
            headers: {
                'Authorization': `Bearer ${getAuthToken()}`
            }
        });

        const data = await response.json();

        if (response.ok && data.success) {
            const profile = data.data;
            displayProfile(profile);
        } else {
            throw new Error(data.message);
        }
    } catch (error) {
        console.error('Error loading profile:', error);
        profileContent.innerHTML = `<p class="error-message">Error loading profile: ${error.message}</p>`;
    }
}

function displayProfile(profile) {
    const profileContent = document.getElementById('profileContent');
    
    const photoUrl = profile.profileImage 
        ? `http://localhost:5000${profile.profileImage}`
        : 'https://via.placeholder.com/120?text=Admin';

    profileContent.innerHTML = `
        <div class="admin-profile-display">
            <div class="profile-avatar">
                <img src="${photoUrl}" alt="${profile.fullName}">
                <label for="imageUpload" class="avatar-upload-btn">
                    <i class="fas fa-camera"></i>
                </label>
                <input type="file" id="imageUpload" accept="image/*" style="display: none;" onchange="uploadImage(event)">
            </div>
            <div class="profile-details">
                <h3>${profile.fullName}</h3>
                <p class="role-badge"><i class="fas fa-shield-alt"></i> Super Administrator</p>
                <div class="detail-item">
                    <label><i class="fas fa-envelope"></i> Email</label>
                    <span>${profile.email}</span>
                </div>
                <div class="detail-item">
                    <label><i class="fas fa-phone"></i> Contact</label>
                    <span>${profile.contactNumber || 'Not provided'}</span>
                </div>
                <div class="detail-item">
                    <label><i class="fas fa-building"></i> Department</label>
                    <span>${profile.department || 'IT Administration'}</span>
                </div>
                <div class="detail-item">
                    <label><i class="fas fa-briefcase"></i> Designation</label>
                    <span>${profile.designation || 'System Administrator'}</span>
                </div>
                ${profile.bio ? `
                <div class="detail-item full-width">
                    <label><i class="fas fa-info-circle"></i> Bio</label>
                    <span>${profile.bio}</span>
                </div>
                ` : ''}
            </div>
        </div>
    `;
}

function openProfileModal() {
    fetch(`${API_URL}/admin/profile/me`, {
        headers: { 'Authorization': `Bearer ${getAuthToken()}` }
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            const profile = data.data;
            document.getElementById('fullName').value = profile.fullName || '';
            document.getElementById('contactNumber').value = profile.contactNumber || '';
            document.getElementById('department').value = profile.department || '';
            document.getElementById('designation').value = profile.designation || '';
            document.getElementById('bio').value = profile.bio || '';
            
            document.getElementById('profileModal').classList.remove('hidden');
        }
    })
    .catch(error => {
        console.error('Error loading profile:', error);
        showToast('Error loading profile', 'error');
    });
}

function closeProfileModal() {
    document.getElementById('profileModal').classList.add('hidden');
}

async function saveProfile(event) {
    event.preventDefault();

    const submitBtn = document.getElementById('submitBtn');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';
    submitBtn.disabled = true;

    try {
        const profileData = {
            fullName: document.getElementById('fullName').value,
            contactNumber: document.getElementById('contactNumber').value,
            department: document.getElementById('department').value,
            designation: document.getElementById('designation').value,
            bio: document.getElementById('bio').value
        };

        const response = await fetch(`${API_URL}/admin/profile/me`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${getAuthToken()}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(profileData)
        });

        const data = await response.json();

        if (response.ok && data.success) {
            showToast('Profile updated successfully!', 'success');
            closeProfileModal();
            await loadAdminProfile();
        } else {
            throw new Error(data.message);
        }
    } catch (error) {
        console.error('Error saving profile:', error);
        showToast(error.message, 'error');
    } finally {
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    }
}

async function uploadImage(event) {
    const file = event.target.files[0];
    if (!file) return;

    // Validate
    const allowedTypes = ['image/jpeg', 'image/png'];
    if (!allowedTypes.includes(file.type)) {
        showToast('Only JPG and PNG images are allowed', 'error');
        return;
    }

    if (file.size > 5 * 1024 * 1024) {
        showToast('Image must be less than 5MB', 'error');
        return;
    }

    const formData = new FormData();
    formData.append('profileImage', file);

    try {
        showToast('Uploading image...', 'info');

        const response = await fetch(`${API_URL}/admin/profile/upload`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${getAuthToken()}`
            },
            body: formData
        });

        const data = await response.json();

        if (response.ok && data.success) {
            showToast('Profile image updated!', 'success');
            await loadAdminProfile();
        } else {
            throw new Error(data.message);
        }
    } catch (error) {
        console.error('Error uploading image:', error);
        showToast(error.message, 'error');
    }
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('role');
    localStorage.removeItem('userName');
    localStorage.removeItem('userEmail');
    window.location.href = 'index.html';
}

function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast toast-${type} show`;
    
    setTimeout(() => {
        toast.className = 'toast';
    }, 3000);
}
