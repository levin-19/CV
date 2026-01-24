/**
 * Admin Dashboard JavaScript
 * Super Admin control panel functionality
 * 
 * Dependencies: utils.js (must be loaded first)
 */

// ============================================
// INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', async () => {
    // Check if user is admin
    if (!checkAuth('admin')) {
        return;
    }

    const user = getCurrentUser();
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
        const stats = await apiCall(`${API_URL}/admin/stats`);
        
        document.getElementById('totalUsers').textContent = stats.totalUsers || 0;
        document.getElementById('totalStudents').textContent = stats.students || 0;
        document.getElementById('totalFaculty').textContent = stats.faculty || 0;
        document.getElementById('activeUsers').textContent = stats.activeUsers || 0;
    } catch (error) {
        console.error('Error loading stats:', error);
        showToast('Failed to load system statistics', 'error');
        
        // Set default values on error
        document.getElementById('totalUsers').textContent = 'N/A';
        document.getElementById('totalStudents').textContent = 'N/A';
        document.getElementById('totalFaculty').textContent = 'N/A';
        document.getElementById('activeUsers').textContent = 'N/A';
    }
}

// ============================================
// ADMIN PROFILE
// ============================================

async function loadAdminProfile() {
    const profileContent = document.getElementById('profileContent');
    
    try {
        const profile = await apiCall(`${API_URL}/admin/profile/me`);
        
        if (profile) {
            displayProfile(profile);
        } else {
            throw new Error('Profile data not available');
        }
    } catch (error) {
        console.error('Error loading profile:', error);
        profileContent.innerHTML = `<p class="error-message">Error loading profile: ${escapeHtml(error.message)}</p>`;
        showToast('Failed to load admin profile', 'error');
    }
}

function displayProfile(profile) {
    if (!profile) {
        console.error('Profile is null or undefined');
        return;
    }
    
    const profileContent = document.getElementById('profileContent');
    
    // Safely construct photo URL with proper escaping
    const photoUrl = profile.profileImage 
        ? `${API_BASE}${escapeHtml(profile.profileImage)}`
        : 'https://via.placeholder.com/120?text=Admin';

    profileContent.innerHTML = `
        <div class="admin-profile-display">
            <div class="profile-avatar">
                <img src="${photoUrl}" alt="${escapeHtml(profile.fullName)}">
                <label for="imageUpload" class="avatar-upload-btn">
                    <i class="fas fa-camera"></i>
                </label>
                <input type="file" id="imageUpload" accept="image/*" style="display: none;" onchange="uploadImage(event)">
            </div>
            <div class="profile-details">
                <h3>${escapeHtml(profile.fullName)}</h3>
                <p class="role-badge"><i class="fas fa-shield-alt"></i> Super Administrator</p>
                <div class="detail-item">
                    <label><i class="fas fa-envelope"></i> Email</label>
                    <span>${escapeHtml(profile.email)}</span>
                </div>
                <div class="detail-item">
                    <label><i class="fas fa-phone"></i> Contact</label>
                    <span>${escapeHtml(profile.contactNumber || 'Not provided')}</span>
                </div>
                <div class="detail-item">
                    <label><i class="fas fa-building"></i> Department</label>
                    <span>${escapeHtml(profile.department || 'IT Administration')}</span>
                </div>
                <div class="detail-item">
                    <label><i class="fas fa-briefcase"></i> Designation</label>
                    <span>${escapeHtml(profile.designation || 'System Administrator')}</span>
                </div>
                ${profile.bio ? `
                <div class="detail-item full-width">
                    <label><i class="fas fa-info-circle"></i> Bio</label>
                    <span>${escapeHtml(profile.bio)}</span>
                </div>
                ` : ''}
            </div>
        </div>
    `;
}

async function openProfileModal() {
    try {
        const profile = await apiCall(`${API_URL}/admin/profile/me`);
        
        document.getElementById('fullName').value = profile.fullName || '';
        document.getElementById('contactNumber').value = profile.contactNumber || '';
        document.getElementById('department').value = profile.department || '';
        document.getElementById('designation').value = profile.designation || '';
        document.getElementById('bio').value = profile.bio || '';
        
        document.getElementById('profileModal').classList.remove('hidden');
    } catch (error) {
        console.error('Error loading profile:', error);
        showToast('Error loading profile', 'error');
    }
}

function closeProfileModal() {
    document.getElementById('profileModal').classList.add('hidden');
}

async function saveProfile(event) {
    event.preventDefault();

    const submitBtn = document.getElementById('submitBtn');
    const originalText = submitBtn.innerHTML;
    
    // Validation
    const fullName = document.getElementById('fullName').value.trim();
    if (!fullName) {
        showToast('Full Name is required', 'error');
        return;
    }

    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';
    submitBtn.disabled = true;

    try {
        const profileData = {
            fullName: fullName,
            contactNumber: document.getElementById('contactNumber').value.trim(),
            department: document.getElementById('department').value.trim(),
            designation: document.getElementById('designation').value.trim(),
            bio: document.getElementById('bio').value.trim()
        };

        await apiCall(`${API_URL}/admin/profile/me`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(profileData)
        });

        showToast('Profile updated successfully!', 'success');
        closeProfileModal();
        await loadAdminProfile();
    } catch (error) {
        console.error('Error saving profile:', error);
        showToast(error.message || 'Failed to update profile', 'error');
    } finally {
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    }
}

async function uploadImage(event) {
    const file = event.target.files[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/png'];
    if (!allowedTypes.includes(file.type)) {
        showToast('Only JPG and PNG images are allowed', 'error');
        event.target.value = ''; // Reset file input
        return;
    }

    // Validate file size
    if (file.size > 5 * 1024 * 1024) {
        showToast('Image must be less than 5MB', 'error');
        event.target.value = ''; // Reset file input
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

        if (!response.ok || !data.success) {
            throw new Error(data.message || 'Failed to upload image');
        }

        showToast('Profile image updated!', 'success');
        await loadAdminProfile();
    } catch (error) {
        console.error('Error uploading image:', error);
        showToast(error.message || 'Failed to upload image', 'error');
    } finally {
        event.target.value = ''; // Reset file input
    }
}

// ============================================
// UTILITY FUNCTIONS
// ============================================
// Note: Main utility functions are now in utils.js
