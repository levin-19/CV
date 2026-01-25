/**
 * Faculty Dashboard JavaScript
 * Handles faculty profile management for faculty users
 */

const API_URL = 'http://localhost:5000/api';

// Profile state
let currentProfile = null;
let isEditing = false;

// ============================================
// INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', async () => {
    // Check if user is authenticated and is faculty
    if (!isAuthenticated()) {
        window.location.href = 'index.html';
        return;
    }

    const user = getCurrentUser();
    if (user.role !== 'faculty' && user.role !== 'admin') {
        showToast('Access denied. Faculty only.', 'error');
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 2000);
        return;
    }

    // Set user name in navbar
    document.getElementById('userName').textContent = user.name || user.email;

    // Setup bio character counter
    const bioField = document.getElementById('bio');
    if (bioField) {
        bioField.addEventListener('input', updateBioCharCount);
    }

    // Load profile
    await loadMyProfile();
});

// ============================================
// PROFILE LOADING
// ============================================

async function loadMyProfile() {
    showLoadingState();

    try {
        const response = await fetch(`${API_URL}/faculty/profile/me`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${getAuthToken()}`,
                'Content-Type': 'application/json'
            }
        });

        const data = await response.json();

        if (response.ok && data.success) {
            currentProfile = data.data;
            displayProfile(currentProfile);
        } else if (response.status === 404) {
            // No profile exists yet
            showNoProfileState();
        } else {
            throw new Error(data.message || 'Failed to load profile');
        }
    } catch (error) {
        console.error('Error loading profile:', error);
        showAlert('Failed to load your profile. Please try again.', 'error');
        hideLoadingState();
    }
}

function displayProfile(profile) {
    hideLoadingState();
    document.getElementById('noProfileState').style.display = 'none';
    document.getElementById('profileForm').style.display = 'none';
    document.getElementById('profileDisplay').style.display = 'block';

    // Profile header
    document.getElementById('profileImage').src = profile.profileImage 
        ? `http://localhost:5000${profile.profileImage}` 
        : 'https://via.placeholder.com/150?text=No+Photo';
    document.getElementById('displayName').textContent = profile.fullName;
    document.getElementById('displayDesignation').textContent = profile.designation;
    document.getElementById('displayDepartment').textContent = profile.department;
    
    // Status badge
    const statusBadge = document.getElementById('displayStatus');
    statusBadge.innerHTML = `<span class="status-badge ${profile.status}">${profile.status}</span>`;

    // Contact info
    document.getElementById('displayEmail').textContent = profile.universityEmail || '-';
    document.getElementById('displayPersonalEmail').textContent = profile.personalEmail || '-';
    document.getElementById('displayPhone').textContent = profile.phone || '-';
    document.getElementById('displayOffice').textContent = profile.officeLocation || '-';

    // Academic info
    document.getElementById('displaySpecialization').textContent = profile.specialization || '-';
    document.getElementById('displayQualifications').textContent = profile.qualifications || '-';
    document.getElementById('displayExperience').textContent = profile.experience 
        ? `${profile.experience} years` 
        : '-';

    // Courses
    const coursesContainer = document.getElementById('displayCourses');
    if (profile.coursesTaught && profile.coursesTaught.length > 0) {
        coursesContainer.innerHTML = profile.coursesTaught
            .map(course => `<span class="course-tag">${course}</span>`)
            .join('');
    } else {
        coursesContainer.innerHTML = '<span class="no-data">No courses added</span>';
    }

    // Office hours
    const officeHoursContainer = document.getElementById('displayOfficeHours');
    if (profile.officeHours) {
        officeHoursContainer.innerHTML = `<pre class="office-hours-text">${profile.officeHours}</pre>`;
    } else {
        officeHoursContainer.innerHTML = '<span class="no-data">No office hours set</span>';
    }

    // Bio
    document.getElementById('displayBio').textContent = profile.bio || 'No biography added.';
}

// ============================================
// PROFILE FORM
// ============================================

function showProfileForm() {
    document.getElementById('noProfileState').style.display = 'none';
    document.getElementById('profileDisplay').style.display = 'none';
    document.getElementById('profileForm').style.display = 'block';
    document.getElementById('formTitle').textContent = 'Create Faculty Profile';
    isEditing = false;
    
    // Clear form
    document.getElementById('facultyProfileForm').reset();
    clearCourseFields();
    updateBioCharCount();
}

function showEditForm() {
    document.getElementById('profileDisplay').style.display = 'none';
    document.getElementById('profileForm').style.display = 'block';
    document.getElementById('formTitle').textContent = 'Edit Faculty Profile';
    isEditing = true;

    // Populate form with current profile data
    if (currentProfile) {
        document.getElementById('fullName').value = currentProfile.fullName || '';
        document.getElementById('designation').value = currentProfile.designation || '';
        document.getElementById('department').value = currentProfile.department || '';
        document.getElementById('universityEmail').value = currentProfile.universityEmail || '';
        document.getElementById('personalEmail').value = currentProfile.personalEmail || '';
        document.getElementById('phone').value = currentProfile.phone || '';
        document.getElementById('officeLocation').value = currentProfile.officeLocation || '';
        document.getElementById('specialization').value = currentProfile.specialization || '';
        document.getElementById('qualifications').value = currentProfile.qualifications || '';
        document.getElementById('experience').value = currentProfile.experience || '';
        document.getElementById('officeHours').value = currentProfile.officeHours || '';
        document.getElementById('bio').value = currentProfile.bio || '';
        
        // Populate courses
        populateCourseFields(currentProfile.coursesTaught || []);
        updateBioCharCount();
    }
}

function cancelForm() {
    document.getElementById('profileForm').style.display = 'none';
    
    if (currentProfile) {
        document.getElementById('profileDisplay').style.display = 'block';
    } else {
        document.getElementById('noProfileState').style.display = 'block';
    }
}

async function saveProfile(event) {
    event.preventDefault();

    const submitBtn = document.getElementById('submitBtn');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';
    submitBtn.disabled = true;

    try {
        // Gather course data
        const courseInputs = document.querySelectorAll('.course-input');
        const courses = Array.from(courseInputs)
            .map(input => input.value.trim())
            .filter(course => course !== '');

        const profileData = {
            fullName: document.getElementById('fullName').value.trim(),
            designation: document.getElementById('designation').value,
            department: document.getElementById('department').value.trim(),
            universityEmail: document.getElementById('universityEmail').value.trim(),
            personalEmail: document.getElementById('personalEmail').value.trim() || undefined,
            phone: document.getElementById('phone').value.trim() || undefined,
            officeLocation: document.getElementById('officeLocation').value.trim() || undefined,
            specialization: document.getElementById('specialization').value.trim() || undefined,
            qualifications: document.getElementById('qualifications').value.trim() || undefined,
            experience: document.getElementById('experience').value ? parseInt(document.getElementById('experience').value) : undefined,
            officeHours: document.getElementById('officeHours').value.trim() || undefined,
            bio: document.getElementById('bio').value.trim() || undefined,
            coursesTaught: courses.length > 0 ? courses : undefined
        };

        // Remove undefined values
        Object.keys(profileData).forEach(key => {
            if (profileData[key] === undefined) {
                delete profileData[key];
            }
        });

        const response = await fetch(`${API_URL}/faculty/profile/me`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${getAuthToken()}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(profileData)
        });

        const data = await response.json();

        if (response.ok && data.success) {
            currentProfile = data.data;
            showToast(isEditing ? 'Profile updated successfully!' : 'Profile created successfully!', 'success');
            displayProfile(currentProfile);
        } else {
            throw new Error(data.message || 'Failed to save profile');
        }
    } catch (error) {
        console.error('Error saving profile:', error);
        showToast(error.message || 'Failed to save profile', 'error');
    } finally {
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    }
}

// ============================================
// IMAGE UPLOAD
// ============================================

async function uploadImage(event) {
    const file = event.target.files[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/png'];
    if (!allowedTypes.includes(file.type)) {
        showToast('Please select a JPG or PNG image', 'error');
        return;
    }

    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
        showToast('Image size must be less than 5MB', 'error');
        return;
    }

    const formData = new FormData();
    formData.append('profileImage', file);

    try {
        showToast('Uploading image...', 'info');

        const response = await fetch(`${API_URL}/faculty/profile/upload`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${getAuthToken()}`
            },
            body: formData
        });

        const data = await response.json();

        if (response.ok && data.success) {
            currentProfile = data.data;
            document.getElementById('profileImage').src = `http://localhost:5000${data.data.profileImage}?t=${Date.now()}`;
            showToast('Profile image updated!', 'success');
        } else {
            throw new Error(data.message || 'Failed to upload image');
        }
    } catch (error) {
        console.error('Error uploading image:', error);
        showToast(error.message || 'Failed to upload image', 'error');
    }
}

// ============================================
// DYNAMIC COURSE FIELDS
// ============================================

function addCourseField() {
    const container = document.getElementById('coursesContainer');
    const newRow = document.createElement('div');
    newRow.className = 'course-input-row';
    newRow.innerHTML = `
        <input type="text" class="course-input" placeholder="Course name">
        <button type="button" class="btn btn-icon btn-danger" onclick="removeCourseField(this)">
            <i class="fas fa-minus"></i>
        </button>
    `;
    container.appendChild(newRow);
}

function removeCourseField(button) {
    button.parentElement.remove();
}

function clearCourseFields() {
    const container = document.getElementById('coursesContainer');
    container.innerHTML = `
        <div class="course-input-row">
            <input type="text" class="course-input" placeholder="Course name (e.g., Data Structures)">
            <button type="button" class="btn btn-icon" onclick="addCourseField()">
                <i class="fas fa-plus"></i>
            </button>
        </div>
    `;
}

function populateCourseFields(courses) {
    const container = document.getElementById('coursesContainer');
    container.innerHTML = '';

    if (courses.length === 0) {
        clearCourseFields();
        return;
    }

    courses.forEach((course, index) => {
        const row = document.createElement('div');
        row.className = 'course-input-row';
        
        if (index === 0) {
            row.innerHTML = `
                <input type="text" class="course-input" value="${course}" placeholder="Course name">
                <button type="button" class="btn btn-icon" onclick="addCourseField()">
                    <i class="fas fa-plus"></i>
                </button>
            `;
        } else {
            row.innerHTML = `
                <input type="text" class="course-input" value="${course}" placeholder="Course name">
                <button type="button" class="btn btn-icon btn-danger" onclick="removeCourseField(this)">
                    <i class="fas fa-minus"></i>
                </button>
            `;
        }
        container.appendChild(row);
    });
}

// ============================================
// UI HELPERS
// ============================================

function showLoadingState() {
    document.getElementById('loadingState').style.display = 'flex';
    document.getElementById('noProfileState').style.display = 'none';
    document.getElementById('profileDisplay').style.display = 'none';
    document.getElementById('profileForm').style.display = 'none';
}

function hideLoadingState() {
    document.getElementById('loadingState').style.display = 'none';
}

function showNoProfileState() {
    hideLoadingState();
    document.getElementById('noProfileState').style.display = 'block';
    document.getElementById('profileDisplay').style.display = 'none';
    document.getElementById('profileForm').style.display = 'none';
}

function showAlert(message, type) {
    const alert = document.getElementById('profileStatusAlert');
    alert.className = `alert alert-${type}`;
    alert.textContent = message;
    alert.style.display = 'block';
}

function updateBioCharCount() {
    const bio = document.getElementById('bio');
    const count = document.getElementById('bioCharCount');
    if (bio && count) {
        count.textContent = bio.value.length;
    }
}

function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast toast-${type} show`;
    
    setTimeout(() => {
        toast.className = 'toast';
    }, 3000);
}
