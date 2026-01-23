/**
 * Admin Faculty Management JavaScript
 * Handles CRUD operations for faculty users and profiles
 */

const API_URL = 'http://localhost:5000/api';

// State
let currentPage = 1;
let totalPages = 1;
let facultyList = [];
let editingUserId = null;
let deletingFacultyId = null;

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

    document.getElementById('userName').textContent = user.name || user.email;

    // Setup search
    document.getElementById('searchInput').addEventListener('input', debounce(handleSearch, 500));

    // Load data
    await loadFacultyList();
    await loadStats();
});

// ============================================
// DATA LOADING
// ============================================

async function loadFacultyList() {
    const tbody = document.getElementById('facultyTableBody');
    tbody.innerHTML = '<tr><td colspan="8" class="loading-row"><div class="spinner"></div><p>Loading...</p></td></tr>';

    try {
        const statusFilter = document.getElementById('statusFilter').value;
        const profileFilter = document.getElementById('profileFilter').value;
        
        // Get all users with faculty role
        const usersResponse = await fetch(`${API_URL}/auth/users`, {
            headers: { 'Authorization': `Bearer ${getAuthToken()}` }
        });
        const usersData = await usersResponse.json();
        
        if (!usersResponse.ok) throw new Error(usersData.message);

        // Filter faculty users
        let facultyUsers = usersData.data.filter(u => u.role === 'faculty' || u.role === 'admin');

        // Get all faculty profiles
        const profilesResponse = await fetch(`${API_URL}/faculty?limit=1000`, {
            headers: { 'Authorization': `Bearer ${getAuthToken()}` }
        });
        const profilesData = await profilesResponse.json();
        
        const profiles = profilesResponse.ok ? profilesData.data : [];

        // Merge users with their profiles
        facultyList = facultyUsers.map(user => {
            const profile = profiles.find(p => p.userId === user._id);
            return {
                ...user,
                profile: profile || null,
                hasProfile: !!profile
            };
        });

        // Apply filters
        if (statusFilter) {
            facultyList = facultyList.filter(f => 
                f.profile && f.profile.status === statusFilter
            );
        }

        if (profileFilter === 'complete') {
            facultyList = facultyList.filter(f => f.hasProfile);
        } else if (profileFilter === 'incomplete') {
            facultyList = facultyList.filter(f => !f.hasProfile);
        }

        renderFacultyTable();
        
    } catch (error) {
        console.error('Error loading faculty:', error);
        tbody.innerHTML = `<tr><td colspan="8" class="error-message">Error: ${error.message}</td></tr>`;
    }
}

function renderFacultyTable() {
    const tbody = document.getElementById('facultyTableBody');

    if (facultyList.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="no-data">No faculty members found</td></tr>';
        return;
    }

    tbody.innerHTML = facultyList.map(faculty => {
        const profile = faculty.profile;
        const photoUrl = profile?.profileImage 
            ? `http://localhost:5000${profile.profileImage}`
            : 'https://via.placeholder.com/50?text=No+Photo';

        const statusBadge = profile 
            ? `<span class="status-badge ${profile.status}">${profile.status}</span>`
            : '<span class="status-badge inactive">N/A</span>';

        const profileBadge = faculty.hasProfile
            ? '<span class="badge badge-success">Complete</span>'
            : '<span class="badge badge-warning">Incomplete</span>';

        return `
            <tr>
                <td>
                    <img src="${photoUrl}" alt="${faculty.name}" class="faculty-photo-small">
                </td>
                <td><strong>${faculty.name}</strong></td>
                <td>${faculty.email}</td>
                <td>${profile?.department || '-'}</td>
                <td>${profile?.designation || '-'}</td>
                <td>${statusBadge}</td>
                <td>${profileBadge}</td>
                <td class="action-buttons">
                    <button class="btn-icon-small btn-edit" onclick="editUser('${faculty._id}')" title="Edit User">
                        <i class="fas fa-user-edit"></i>
                    </button>
                    ${faculty.hasProfile ? `
                        <button class="btn-icon-small btn-info" onclick="editProfile('${faculty._id}')" title="Edit Profile">
                            <i class="fas fa-id-card"></i>
                        </button>
                        <button class="btn-icon-small ${profile.status === 'active' ? 'btn-warning' : 'btn-success'}" 
                                onclick="toggleStatus('${faculty._id}', '${profile.status}')" 
                                title="${profile.status === 'active' ? 'Deactivate' : 'Activate'}">
                            <i class="fas fa-${profile.status === 'active' ? 'ban' : 'check'}"></i>
                        </button>
                    ` : `
                        <button class="btn-icon-small btn-primary" onclick="createProfile('${faculty._id}')" title="Create Profile">
                            <i class="fas fa-plus"></i>
                        </button>
                    `}
                    <button class="btn-icon-small btn-danger" onclick="deleteUser('${faculty._id}', '${faculty.name}')" title="Delete">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `;
    }).join('');
}

async function loadStats() {
    try {
        const response = await fetch(`${API_URL}/faculty?limit=1000`, {
            headers: { 'Authorization': `Bearer ${getAuthToken()}` }
        });
        const data = await response.json();

        if (response.ok) {
            const profiles = data.data;
            const active = profiles.filter(p => p.status === 'active').length;
            const inactive = profiles.filter(p => p.status === 'inactive').length;

            document.getElementById('totalFaculty').textContent = profiles.length;
            document.getElementById('activeFaculty').textContent = active;
            document.getElementById('inactiveFaculty').textContent = inactive;
        }

        // Count faculty users without profiles
        const usersResponse = await fetch(`${API_URL}/auth/users`, {
            headers: { 'Authorization': `Bearer ${getAuthToken()}` }
        });
        const usersData = await usersResponse.json();
        
        if (usersResponse.ok) {
            const facultyUsers = usersData.data.filter(u => u.role === 'faculty').length;
            const noProfile = facultyUsers - (response.ok ? data.data.length : 0);
            document.getElementById('noProfileFaculty').textContent = Math.max(0, noProfile);
        }

    } catch (error) {
        console.error('Error loading stats:', error);
    }
}

function handleSearch() {
    const query = document.getElementById('searchInput').value.toLowerCase();
    
    if (!query) {
        renderFacultyTable();
        return;
    }

    const filtered = facultyList.filter(f => 
        f.name.toLowerCase().includes(query) ||
        f.email.toLowerCase().includes(query) ||
        (f.profile?.department && f.profile.department.toLowerCase().includes(query)) ||
        (f.profile?.designation && f.profile.designation.toLowerCase().includes(query))
    );

    const tbody = document.getElementById('facultyTableBody');
    facultyList = filtered;
    renderFacultyTable();
}

// ============================================
// USER MANAGEMENT
// ============================================

function openCreateModal() {
    editingUserId = null;
    document.getElementById('modalTitle').textContent = 'Add Faculty User';
    document.getElementById('facultyForm').reset();
    document.getElementById('passwordGroup').querySelector('small').style.display = 'none';
    document.getElementById('password').required = true;
    document.getElementById('facultyModal').classList.remove('hidden');
}

async function editUser(userId) {
    editingUserId = userId;
    const faculty = facultyList.find(f => f._id === userId);
    
    if (!faculty) return;

    document.getElementById('modalTitle').textContent = 'Edit Faculty User';
    document.getElementById('name').value = faculty.name;
    document.getElementById('email').value = faculty.email;
    document.getElementById('role').value = faculty.role;
    document.getElementById('password').value = '';
    document.getElementById('password').required = false;
    document.getElementById('passwordGroup').querySelector('small').style.display = 'block';
    
    document.getElementById('facultyModal').classList.remove('hidden');
}

async function saveFaculty(event) {
    event.preventDefault();

    const submitBtn = document.getElementById('submitBtn');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';
    submitBtn.disabled = true;

    try {
        const userData = {
            name: document.getElementById('name').value,
            email: document.getElementById('email').value,
            role: document.getElementById('role').value
        };

        const password = document.getElementById('password').value;
        if (password) {
            userData.password = password;
        }

        let response;
        if (editingUserId) {
            // Update user
            response = await fetch(`${API_URL}/auth/user/${editingUserId}`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${getAuthToken()}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(userData)
            });
        } else {
            // Create new user
            response = await fetch(`${API_URL}/auth/register`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${getAuthToken()}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(userData)
            });
        }

        const data = await response.json();

        if (!response.ok) throw new Error(data.message);

        showToast(editingUserId ? 'User updated successfully!' : 'User created successfully!', 'success');
        closeModal();
        await loadFacultyList();
        await loadStats();

    } catch (error) {
        console.error('Error saving user:', error);
        showToast(error.message, 'error');
    } finally {
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    }
}

function closeModal() {
    document.getElementById('facultyModal').classList.add('hidden');
    editingUserId = null;
}

// ============================================
// PROFILE MANAGEMENT
// ============================================

async function createProfile(userId) {
    const faculty = facultyList.find(f => f._id === userId);
    if (!faculty) return;

    // Pre-fill with user data
    document.getElementById('profileFacultyId').value = userId;
    document.getElementById('profileFullName').value = faculty.name;
    document.getElementById('profileEmail').value = faculty.email;
    document.getElementById('profileDesignation').value = '';
    document.getElementById('profileDepartment').value = '';
    document.getElementById('profilePhone').value = '';
    document.getElementById('profileOffice').value = '';
    document.getElementById('profileBio').value = '';
    document.getElementById('profileOfficeHours').value = '';

    document.getElementById('profileModal').classList.remove('hidden');
}

async function editProfile(userId) {
    const faculty = facultyList.find(f => f._id === userId);
    if (!faculty || !faculty.profile) return;

    const profile = faculty.profile;
    
    document.getElementById('profileFacultyId').value = userId;
    document.getElementById('profileFullName').value = profile.fullName;
    document.getElementById('profileEmail').value = profile.universityEmail;
    document.getElementById('profileDesignation').value = profile.designation;
    document.getElementById('profileDepartment').value = profile.department;
    document.getElementById('profilePhone').value = profile.phone || '';
    document.getElementById('profileOffice').value = profile.officeLocation || '';
    document.getElementById('profileBio').value = profile.bio || '';
    document.getElementById('profileOfficeHours').value = profile.officeHours || '';

    document.getElementById('profileModal').classList.remove('hidden');
}

async function saveProfile(event) {
    event.preventDefault();

    const submitBtn = document.getElementById('profileSubmitBtn');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';
    submitBtn.disabled = true;

    try {
        const userId = document.getElementById('profileFacultyId').value;
        const faculty = facultyList.find(f => f._id === userId);

        const profileData = {
            userId: userId,
            fullName: document.getElementById('profileFullName').value,
            designation: document.getElementById('profileDesignation').value,
            department: document.getElementById('profileDepartment').value,
            universityEmail: document.getElementById('profileEmail').value,
            phone: document.getElementById('profilePhone').value || undefined,
            officeLocation: document.getElementById('profileOffice').value || undefined,
            bio: document.getElementById('profileBio').value || undefined,
            officeHours: document.getElementById('profileOfficeHours').value || undefined
        };

        // Remove undefined values
        Object.keys(profileData).forEach(key => {
            if (profileData[key] === undefined) delete profileData[key];
        });

        let response;
        if (faculty.hasProfile) {
            // Update existing profile
            response = await fetch(`${API_URL}/faculty/${faculty.profile._id}`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${getAuthToken()}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(profileData)
            });
        } else {
            // Create new profile
            response = await fetch(`${API_URL}/faculty/profile`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${getAuthToken()}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(profileData)
            });
        }

        const data = await response.json();

        if (!response.ok) throw new Error(data.message);

        showToast('Profile saved successfully!', 'success');
        closeProfileModal();
        await loadFacultyList();
        await loadStats();

    } catch (error) {
        console.error('Error saving profile:', error);
        showToast(error.message, 'error');
    } finally {
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    }
}

function closeProfileModal() {
    document.getElementById('profileModal').classList.add('hidden');
}

// ============================================
// STATUS MANAGEMENT
// ============================================

async function toggleStatus(userId, currentStatus) {
    const faculty = facultyList.find(f => f._id === userId);
    if (!faculty || !faculty.profile) return;

    const newStatus = currentStatus === 'active' ? 'inactive' : 'active';

    try {
        const response = await fetch(`${API_URL}/faculty/${faculty.profile._id}/status`, {
            method: 'PATCH',
            headers: {
                'Authorization': `Bearer ${getAuthToken()}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ status: newStatus })
        });

        const data = await response.json();

        if (!response.ok) throw new Error(data.message);

        showToast(`Status updated to ${newStatus}`, 'success');
        await loadFacultyList();
        await loadStats();

    } catch (error) {
        console.error('Error updating status:', error);
        showToast(error.message, 'error');
    }
}

// ============================================
// DELETE MANAGEMENT
// ============================================

function deleteUser(userId, userName) {
    deletingFacultyId = userId;
    document.getElementById('deleteFacultyName').textContent = userName;
    document.getElementById('deleteModal').classList.remove('hidden');
}

async function confirmDelete() {
    if (!deletingFacultyId) return;

    try {
        const faculty = facultyList.find(f => f._id === deletingFacultyId);
        
        // Delete profile if exists
        if (faculty.hasProfile) {
            await fetch(`${API_URL}/faculty/${faculty.profile._id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${getAuthToken()}` }
            });
        }

        // Delete user
        const response = await fetch(`${API_URL}/auth/user/${deletingFacultyId}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${getAuthToken()}` }
        });

        const data = await response.json();

        if (!response.ok) throw new Error(data.message);

        showToast('Faculty deleted successfully', 'success');
        closeDeleteModal();
        await loadFacultyList();
        await loadStats();

    } catch (error) {
        console.error('Error deleting faculty:', error);
        showToast(error.message, 'error');
    }
}

function closeDeleteModal() {
    document.getElementById('deleteModal').classList.add('hidden');
    deletingFacultyId = null;
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

function changePage(direction) {
    currentPage += direction;
    if (currentPage < 1) currentPage = 1;
    if (currentPage > totalPages) currentPage = totalPages;
    loadFacultyList();
}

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
